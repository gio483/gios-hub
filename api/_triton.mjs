// Cloud sync for Triton Pitching Lab (triton-pitching-lab.html).
// Served through /api/lifeos?ns=triton (underscore file = not its own function,
// which keeps the hub under the Hobby plan's 12-function limit).
//
// Data: { "<YYYY-MM-DD>" | "ex:<id>" | "cfg:<name>": { u: <ms timestamp>, rec: {...} | null } }
// POST { action: 'classify', ... } is AI exercise classification (see _triton-classify.mjs).
// Newest `u` wins per day, so devices editing different days never clash.
//
// Since 2026-12-08 the data is one file in the Cloudflare store (./_store.mjs).
// The store merges each save in one safe step, so the old trick of writing a
// new Blob snapshot per save (to dodge stale reads) is no longer needed.
import { getJSON, mergeJSON } from './_store.mjs';

const DOC = 'triton-lab/data.json';
const KEY_OK = /^(\d{4}-\d{2}-\d{2}|ex:[a-z0-9-]{1,64}|cfg:[a-z0-9-]{1,32})$/;

function send(res, code, obj) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Hub-Store', 'cloudflare-d1');
  res.end(JSON.stringify(obj));
}

export default async function handler(req, res) {
  const host = req.headers.host || '';
  const ref = req.headers.referer || req.headers.origin || '';
  if (ref && !ref.includes(host) && !ref.includes('.vercel.app')) return send(res, 403, { error: 'forbidden' });

  try {
    if (req.method === 'GET') {
      return send(res, 200, { data: (await getJSON(DOC)) || {} });
    }
    if (req.method === 'POST') {
      let body = req.body;
      if (!body || typeof body === 'string') {
        const chunks = [];
        for await (const c of req) chunks.push(c);
        try { body = JSON.parse(Buffer.concat(chunks).toString() || (typeof req.body === 'string' ? req.body : '') || '{}'); } catch { body = {}; }
      }
      if (body && body.action === 'classify') {
        const { classify } = await import('./_triton-classify.mjs');
        const out = await classify(body);
        return send(res, out.status, out.json);
      }
      const incoming = (body && body.data) || {};
      const clean = {};
      for (const [d, v] of Object.entries(incoming)) {
        // days (YYYY-MM-DD), exercise records (ex:<id>) and settings (cfg:<name>)
        if (!KEY_OK.test(d) || !v || typeof v !== 'object' || !(Number(v.u) > 0)) continue;
        clean[d] = { u: Number(v.u), rec: v.rec || null };
      }
      // 'gt': a record only replaces the saved one when its `u` is strictly newer
      const changed = Object.keys(clean).length ? (await mergeJSON(DOC, clean, 'gt')).changed : 0;
      return send(res, 200, { ok: true, changed });
    }
    return send(res, 405, { error: 'method not allowed' });
  } catch (e) {
    return send(res, 500, { error: e.message });
  }
}
