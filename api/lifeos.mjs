// Cloud sync for the hub: /api/lifeos (LifeOS), ?ns=dock (Dock edits and prices),
// ?ns=bni (SDLR BNI outreach), ?ns=fbg (SDLR Facebook Groups check offs), ?ns=triton, ?ns=mom, ?ns=sdlrads.
//
// Since 2026-12-08 the data lives in Cloudflare D1 (see ./_store.mjs), not
// Vercel Blob: the free Blob allowance (2,000 operations per 30 days) ran out
// twice and Vercel locked the store each time. The old Blob data is copied
// over by ./_migrate.mjs the first day Vercel unlocks it.
import { createHash } from 'crypto';
import momHandler, { isMomCron } from './_mom.mjs';
import tritonHandler from './_triton.mjs';
import { getJSON, putJSON, mergeJSON } from './_store.mjs';
import { importOldBlobData, importStatus } from './_migrate.mjs';

const PATHS = { lifeos: 'lifeos/data.json', bni: 'sdlr-bni/outreach.json', dock: 'dock/data.json', fbg: 'sdlr-fbg/posted.json' };
function nsOf(req) {
  try { return new URL(req.url, 'http://x').searchParams.get('ns') || 'lifeos'; }
  catch (e) { return 'lifeos'; }
}
function send(res, code, obj) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Hub-Store', 'cloudflare-d1');
  return res.end(JSON.stringify(obj));
}
// A LifeOS day with nothing filled in (ignoring its `u` stamp).
function blankDay(v) {
  return !Object.entries(v).some(([k, x]) =>
    k !== 'u' && (Array.isArray(x) ? x.some(Boolean) : x && typeof x === 'object' ? Object.keys(x).length > 0 : !!x));
}
async function readBody(req) {
  let body = req.body;
  if (!body || typeof body === 'string') {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    try { body = JSON.parse(Buffer.concat(chunks).toString() || (typeof req.body === 'string' ? req.body : '') || '{}'); } catch { body = {}; }
  }
  return body;
}

// --- SDLR Google Ads live dashboard (added 2026-11-12) -------------------
// RETIRED 2026-11-30: the feed moved to the Cloudflare Worker sdlr-ads-feed
// (~/Projects/sdlr-ads-feed). Kept only as a fallback.
// Both directions need a key in the x-key header; only the SHA-256 hashes
// live here because this repo is public.
const SDLRADS_PATH = 'sdlr-ads/data.json';
const SDLRADS_VIEW_SHA = '2545aa8767e33116d248e8f9ae6eb6d61d767d2f5504e9f4175d620eea33e032';
const SDLRADS_WRITE_SHA = 'e05631f7bd18e86858bed6f7e5dbdfc485f5ef6a15f498ed120c9554e6551062';
function sha256(s) { return createHash('sha256').update(String(s || '')).digest('hex'); }
async function sdlrAdsHandler(req, res) {
  const k = sha256(req.headers['x-key']);
  const canWrite = k === SDLRADS_WRITE_SHA;
  const canRead = canWrite || k === SDLRADS_VIEW_SHA;
  try {
    if (req.method === 'GET') {
      if (!canRead) return send(res, 401, { error: 'passcode' });
      return send(res, 200, { data: (await getJSON(SDLRADS_PATH)) || {} });
    }
    if (req.method === 'POST') {
      if (!canWrite) return send(res, 401, { error: 'key' });
      const body = await readBody(req);
      const payload = body && body.data !== undefined ? body.data : (body || {});
      await putJSON(SDLRADS_PATH, payload);
      return send(res, 200, { ok: true });
    }
    return send(res, 405, { error: 'method' });
  } catch (e) { return send(res, 500, { error: e.message }); }
}

export default async function handler(req, res) {
  const NS = nsOf(req);
  if (isMomCron(req)) {
    // Twice a day, on the scheduled run: see if the old Blob data can be read yet.
    try {
      const r = await importOldBlobData();
      if (!r.skipped) console.log('blob import:', JSON.stringify(r));
    } catch (e) { console.error('blob import failed:', e && e.message); }
  }
  if (NS === 'mom' || isMomCron(req)) return momHandler(req, res);
  if (NS === 'triton') return tritonHandler(req, res); // Triton Pitching Lab sync (see _triton.mjs)
  if (NS === 'sdlrads') return sdlrAdsHandler(req, res); // SDLR Google Ads dashboard (key-protected)
  const PATH = PATHS[NS] || PATHS.lifeos;
  const host = req.headers.host || '';
  const ref = req.headers.referer || req.headers.origin || '';
  if (ref && !ref.includes(host) && !ref.includes('.vercel.app')) return send(res, 403, { error: 'forbidden' });

  if (NS === 'import') {
    // Has the old Blob data been copied over yet? (read-only; see _migrate.mjs)
    try { return send(res, 200, { import: await importStatus() }); }
    catch (e) { return send(res, 500, { error: e.message }); }
  }

  if (req.method === 'GET') {
    try { return send(res, 200, { data: (await getJSON(PATH)) || {} }); }
    catch (e) { return send(res, 500, { error: e.message }); }
  }
  if (req.method === 'POST') {
    const body = await readBody(req);
    const payload = body && body.data !== undefined ? body.data : (body || {});
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return send(res, 400, { error: 'data must be an object' });
    try {
      // Every save is merged record by record: the newest `u` wins, so two
      // devices never wipe each other's changes and nothing is ever dropped.
      if (NS === 'bni' || NS === 'dock' || NS === 'fbg') await mergeJSON(PATH, payload, 'gte');
      else {
        // LifeOS: one record per day. A save only touches the days it carries.
        // The page sends just the days that changed, each stamped with `u`.
        // An older page still sends every day it has, unstamped; from those an
        // empty day (made just by looking at it) must never replace a filled one.
        const days = {};
        for (const [d, v] of Object.entries(payload)) {
          if (!v || typeof v !== 'object' || Array.isArray(v)) continue;
          if (!(Number(v.u) > 0) && blankDay(v)) continue;
          days[d] = v;
        }
        if (Object.keys(days).length) await mergeJSON(PATH, days, 'gte');
      }
      return send(res, 200, { ok: true });
    } catch (e) { return send(res, 500, { error: e.message }); }
  }
  res.statusCode = 405;
  res.end('Method not allowed');
}
