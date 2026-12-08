// Where the hub keeps its saved data (Dock edits, BNI outreach, LifeOS, Triton,
// The Making of a Man): a small Cloudflare worker called "hub-store" with a D1
// database behind it. Until 2026-12-08 this was Vercel Blob, but the free plan
// allows only 2,000 Blob operations per 30 days and Vercel locked the store
// twice. Cloudflare's free plan allows 100,000 saves and 5,000,000 reads a DAY.
//
// Underscore file = not its own function (the Hobby plan allows 12).
//
// The key. This repo is public, so no key is written here. The hub works its
// key out from a secret Vercel already holds (CRON_SECRET), and the store only
// ever learns that key's SHA-256, once, when its owner opens a short "pairing"
// window. If HUB_STORE_TOKEN is ever set in Vercel, that is used instead.
import { createHmac } from 'crypto';

const BASE = (process.env.HUB_STORE_URL || 'https://hub-store.shiftvisionphotos.workers.dev').replace(/\/+$/, '');
const PREFIX = process.env.HUB_STORE_PREFIX || ''; // tests only: keeps test files apart from real ones

function key() {
  const set = (process.env.HUB_STORE_TOKEN || '').trim();
  if (set) return set;
  const secret = process.env.CRON_SECRET;
  if (!secret) throw new Error('The hub has no key for its data store.');
  return createHmac('sha256', secret).update('hub-store-v1').digest('hex');
}

async function call(method, route, body, paired) {
  const auth = { authorization: 'Bearer ' + key() };
  const r = await fetch(BASE + route, {
    method,
    headers: body === undefined ? auth : { ...auth, 'content-type': 'application/json' },
    body,
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
  });
  if (r.status === 401 && !paired) {
    // First contact, or the key changed: ask the store to register this key.
    // That only works while its owner has the pairing window open.
    const p = await fetch(BASE + '/pair', { method: 'POST', headers: auth, signal: AbortSignal.timeout(15000) });
    if (p.ok) return call(method, route, body, true);
    throw new Error('The data store does not recognise the hub. It needs pairing again.');
  }
  return r;
}
async function fail(r, what) {
  let m = '';
  try { m = (await r.json()).error || ''; } catch {}
  throw new Error(`Data store ${what} failed (${r.status}${m ? ': ' + m : ''})`);
}
const q = (p) => encodeURIComponent(PREFIX + p);

// The saved JSON at this path, or null if nothing is saved there yet.
export async function getJSON(path) {
  const r = await call('GET', '/obj?path=' + q(path));
  if (r.status === 404) return null;
  if (!r.ok) await fail(r, 'read');
  return await r.json().catch(() => null);
}
// Save (replace) the JSON at this path. ifAbsent: only if nothing is there yet.
export async function putJSON(path, obj, { ifAbsent = false } = {}) {
  const r = await call('PUT', '/obj?path=' + q(path) + (ifAbsent ? '&ifabsent=1' : ''), JSON.stringify(obj));
  if (!r.ok) await fail(r, 'save');
  return await r.json(); // { ok, size, written }
}
// Merge a { key: value } map into the saved map, safely even when two devices
// save at the same moment. cmp: 'gte' newest `u` wins (ties take the new one),
// 'gt' ties keep the saved one, 'fill' only adds what is missing or newer.
export async function mergeJSON(path, map, cmp = 'gte') {
  for (let i = 0; ; i++) {
    const r = await call('POST', '/merge?path=' + q(path) + '&cmp=' + cmp, JSON.stringify(map || {}));
    if (r.status === 409 && i < 2) continue; // very busy: go again
    if (!r.ok) await fail(r, 'save');
    return await r.json(); // { ok, changed }
  }
}
// Every saved path that starts with this prefix.
export async function listPaths(prefix) {
  const r = await call('GET', '/list?prefix=' + q(prefix));
  if (!r.ok) await fail(r, 'list');
  const j = await r.json();
  return (j.items || []).map((x) => String(x.path).slice(PREFIX.length));
}
