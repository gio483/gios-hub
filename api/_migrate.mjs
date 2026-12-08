// One-time move of the hub's OLD saved data out of Vercel Blob and into the
// Cloudflare store (./_store.mjs).
//
// Why it waits: on 2026-12-07 Vercel locked the Blob store for 30 days (the
// free allowance ran out), so the old files can't be read until it unlocks.
// The hub's scheduled run (twice a day, see vercel.json) calls this; it does
// nothing until the old files answer again, then copies them over once.
//
// It can only ADD, never remove or replace newer work:
//   - every old file is first saved untouched under blob-import/<its old path>
//   - Dock, BNI and Triton: a record comes over only if it is missing here or
//     strictly newer than the copy here (the same rule a phone that had been
//     offline for a month would sync by)
//   - LifeOS: only days that are not here yet
//   - The Making of a Man: each person's progress is merged item by item
//     (newest wins, the copy here wins ties); notification sign-ups come over
//     only where there is none here
// Progress is saved after each step in system/blob-import.json, so a run that
// is cut short picks up where it stopped. When it says done, this never runs again.
import { list } from '@vercel/blob';
import { getJSON, putJSON, mergeJSON } from './_store.mjs';
import { merge as momMerge } from './_momlib.mjs';

const FLAG = 'system/blob-import.json';
const ARCHIVE = 'blob-import/';
const GIVE_UP_AFTER = Date.UTC(2027, 3, 1); // stop checking on 2027-04-01
const isMap = (x) => !!x && typeof x === 'object' && !Array.isArray(x);

// The old store's public address, worked out from what Vercel already gives
// the function (nothing about it is written in this public repo).
function blobBase() {
  let id = String(process.env.BLOB_STORE_ID || '');
  if (!id) {
    const m = /^vercel_blob_rw_([A-Za-z0-9]+)_/.exec(process.env.BLOB_READ_WRITE_TOKEN || '');
    if (m) id = m[1];
  }
  id = id.replace(/^store_/, '').toLowerCase();
  return id ? `https://${id}.public.blob.vercel-storage.com/` : '';
}
async function readOld(url) {
  const r = await fetch(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout(10000) });
  if (r.status === 404) return { status: 404 };
  if (!r.ok) return { status: r.status };
  try { return { status: 200, data: JSON.parse(await r.text()) }; } catch { return { status: 200, bad: true }; }
}
async function listAll(prefix, listFn) {
  const out = [];
  let cursor;
  do {
    const r = await listFn({ prefix, cursor, limit: 1000 });
    out.push(...(r.blobs || []));
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}

// Where the import stands, for /api/lifeos?ns=import. Counts only, nothing private.
export async function importStatus() {
  const flag = (await getJSON(FLAG)) || {};
  if (flag.done) return { done: true, at: flag.at, log: flag.log || [] };
  const base = blobBase();
  if (!base) return { done: false, oldStore: 'unknown' };
  let s = 0;
  try { s = (await fetch(base + 'dock/data.json?t=' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout(10000) })).status; } catch {}
  const oldStore = s === 403 ? 'locked' : s === 200 || s === 404 ? 'readable (the next scheduled run copies it over)' : 'no answer';
  return { done: false, oldStore, stepsDone: Object.keys(flag.steps || {}), log: flag.log || [] };
}

// opts are for tests only: { base, list, budgetMs, now }
export async function importOldBlobData(opts = {}) {
  const started = Date.now();
  if ((opts.now || started) > GIVE_UP_AFTER) return { skipped: 'stopped checking' };
  const base = opts.base || blobBase();
  if (!base) return { skipped: 'no old store' };

  const flag = (await getJSON(FLAG)) || {};
  if (flag.done) return { skipped: 'already done' };

  // While the store is locked every file answers 403. 200 = readable, 404 = readable but no such file.
  const probe = await fetch(base + 'dock/data.json?t=' + started, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
  if (probe.status !== 200 && probe.status !== 404) return { skipped: 'old store still locked (' + probe.status + ')' };

  const listFn = opts.list || ((o) => list({ ...o, token: process.env.BLOB_READ_WRITE_TOKEN }));
  const steps = flag.steps || {};
  const log = flag.log || [];
  const deadline = started + (opts.budgetMs || 30000);
  const save = (extra = {}) => putJSON(FLAG, { ...flag, steps, log, ...extra, u: Date.now() });
  const outOfTime = () => Date.now() > deadline;

  // Read one old file and keep an untouched copy of it before anything else.
  async function old(pathname, url) {
    const r = await readOld(url || base + pathname);
    if (r.status === 404) return null;
    if (r.status !== 200) throw new Error(`could not read old ${pathname} (${r.status})`);
    if (r.bad) { log.push(`${pathname}: not readable as JSON, left alone`); return null; }
    await putJSON(ARCHIVE + pathname, r.data, { ifAbsent: true });
    return r.data;
  }

  // 1. Dock edits, BNI outreach, LifeOS
  for (const p of ['dock/data.json', 'sdlr-bni/outreach.json', 'lifeos/data.json']) {
    if (steps[p]) continue;
    const data = await old(p);
    const added = isMap(data) ? (await mergeJSON(p, data, 'fill')).changed : 0;
    steps[p] = true;
    log.push(`${p}: ${data === null ? 'no old file' : 'brought over ' + added}`);
    await save();
    if (outOfTime()) return { partial: true, log };
  }

  // 2. Triton Pitching Lab: the newest of its old snapshot files
  if (!steps.triton) {
    const snaps = (await listAll('triton-lab/snap/', listFn)).sort((a, b) => (a.pathname < b.pathname ? -1 : 1));
    const newest = snaps[snaps.length - 1];
    const data = newest ? await old(newest.pathname, newest.url) : null;
    const added = isMap(data) ? (await mergeJSON('triton-lab/data.json', data, 'fill')).changed : 0;
    steps.triton = true;
    log.push(`triton: ${newest ? 'brought over ' + added : 'no old file'}`);
    await save();
    if (outOfTime()) return { partial: true, log };
  }

  // 3. The Making of a Man: each person's progress
  if (!steps.momUsers) {
    let people = 0;
    for (const b of await listAll('mom/u/', listFn)) {
      const data = await old(b.pathname, b.url);
      if (!isMap(data)) continue;
      const cur = await getJSON(b.pathname);
      let wrote = false;
      if (!cur) wrote = (await putJSON(b.pathname, data, { ifAbsent: true })).written;
      if (cur || !wrote) {
        const here = cur || (await getJSON(b.pathname)) || {};
        const m = momMerge(data, here); // old copy first, so the copy here wins ties
        const next = { ...data, ...here, done: m.done, j: m.j, vm: m.vm, u: Date.now() };
        if (Number(data.created) > 0 && !(Number(here.created) > 0 && Number(here.created) < Number(data.created))) next.created = data.created;
        delete next.push;
        await putJSON(b.pathname, next);
      }
      people++;
    }
    steps.momUsers = true;
    log.push(`mom progress: ${people} people`);
    await save();
    if (outOfTime()) return { partial: true, log };
  }

  // 4. The Making of a Man: notification sign-ups (only where there is none here)
  if (!steps.momPush) {
    let subs = 0;
    for (const b of await listAll('mom/p/', listFn)) {
      const data = await old(b.pathname, b.url);
      if (isMap(data) && (await putJSON(b.pathname, data, { ifAbsent: true })).written) subs++;
    }
    steps.momPush = true;
    log.push(`mom notifications: ${subs} brought over`);
  }

  await save({ done: true, at: new Date().toISOString() });
  return { done: true, log };
}
