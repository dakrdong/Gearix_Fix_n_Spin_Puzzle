// Gearix shared user levels API (Cloudflare Worker + D1, binding DB).
//   GET  /levels                 -> {levels:[{key, code, created, plays, hearts, recent}]} newest/hot/popular/hearted, 100 each
//   POST /levels {code, device}  -> {key}   upload (max 20 per device per day)
//   POST /plays  {key, device}   -> {ok}    one counted play per device per level per day
//   POST /hearts {key, device, on} -> {ok}
//   POST /events {device, session, events:[open|ping|level]} -> {ok}   analytics (see schema.sql)
// Devices are anonymous random ids from the game; nothing personal is stored.
const DAY = 864e5;
const LIST = 100;
const MAX_CODE = 6000;
const UPLOADS_PER_DAY = 20;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};
const json = (value, status = 200, extra = {}) =>
  new Response(JSON.stringify(value), {status, headers: {'Content-Type': 'application/json', ...cors, ...extra}});

// Title and flag are read from the code itself so a level cannot be listed under another name.
export function decodeCode(code) {
  if (typeof code !== 'string' || code.length > MAX_CODE || !/^G1\.[A-Za-z0-9_-]+$/.test(code)) return null;
  try {
    const bytes = Uint8Array.from(atob(code.slice(3).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const data = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes));
    if (data?.v !== 1 || !Array.isArray(data.parts) || !data.parts.length) return null;
    return {title: String(data.title ?? '').slice(0, 48), flag: /^[A-Z]{2}$/.test(data.flag) ? data.flag : ''};
  } catch (_) {
    return null;
  }
}

async function sha(code) {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code)));
  return [...hash.slice(0, 8)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function list(db, now) {
  const recent = new Map((await db.prepare('SELECT key, COUNT(*) AS n FROM plays WHERE time > ? GROUP BY key').bind(now - DAY).all()).results.map(r => [r.key, r.n]));
  const pick = new Map();
  const add = rows => { for (const r of rows) pick.set(r.key, {...r, recent: recent.get(r.key) || 0}); };
  for (const order of ['created', 'plays', 'hearts']) {
    add((await db.prepare(`SELECT key, code, created, plays, hearts FROM levels WHERE hidden = 0 ORDER BY ${order} DESC LIMIT ?`).bind(LIST).all()).results);
  }
  const hot = [...recent].sort((a, b) => b[1] - a[1]).slice(0, LIST).map(([key]) => key).filter(key => !pick.has(key));
  for (const key of hot) add((await db.prepare('SELECT key, code, created, plays, hearts FROM levels WHERE key = ? AND hidden = 0').bind(key).all()).results);
  return [...pick.values()];
}

async function upload(db, body, now) {
  const info = decodeCode(body.code);
  if (!info) return json({error: 'bad_code'}, 400);
  const key = await sha(body.code);
  if (await db.prepare('SELECT 1 FROM levels WHERE key = ?').bind(key).first()) return json({key});
  const used = await db.prepare('SELECT COUNT(*) AS n FROM levels WHERE device = ? AND created > ?').bind(body.device, now - DAY).first();
  if (used.n >= UPLOADS_PER_DAY) return json({error: 'too_many'}, 429);
  await db.batch([
    db.prepare('INSERT INTO levels (key, code, title, flag, device, created) VALUES (?, ?, ?, ?, ?, ?)').bind(key, body.code, info.title, info.flag, body.device, now),
    db.prepare('DELETE FROM plays WHERE time < ?').bind(now - 2 * DAY),
  ]);
  return json({key});
}

async function play(db, body, now) {
  const added = await db.prepare('INSERT OR IGNORE INTO plays (key, device, day, time) SELECT key, ?, ?, ? FROM levels WHERE key = ?')
    .bind(body.device, Math.floor(now / DAY), now, body.key).run();
  if (added.meta.changes) await db.prepare('UPDATE levels SET plays = plays + 1 WHERE key = ?').bind(body.key).run();
  return json({ok: true});
}

async function heart(db, body) {
  const change = body.on === true
    ? await db.prepare('INSERT OR IGNORE INTO hearts (key, device) SELECT key, ? FROM levels WHERE key = ?').bind(body.device, body.key).run()
    : await db.prepare('DELETE FROM hearts WHERE key = ? AND device = ?').bind(body.key, body.device).run();
  if (change.meta.changes) await db.prepare('UPDATE levels SET hearts = MAX(0, hearts + ?) WHERE key = ?').bind(body.on === true ? 1 : -1, body.key).run();
  return json({ok: true});
}

const text = (v, n) => String(v ?? '').slice(0, n);
const int = (v, max) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));

// Analytics batch. Country is Cloudflare's geo lookup; the IP itself is never stored.
async function events(db, body, country, now) {
  if (typeof body.session !== 'string' || !/^[0-9a-f-]{36}$/.test(body.session)) return json({error: 'bad_session'}, 400);
  const {device, session} = body;
  const list = Array.isArray(body.events) ? body.events.slice(0, 50) : [];
  const batch = [];
  for (const e of list) {
    if (e?.t === 'open') {
      batch.push(
        db.prepare(`INSERT OR IGNORE INTO sessions (id, device, started, last, country, store, os, browser, mobile, screen, lang, tz, embedded)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
          .bind(session, device, now, now, country, text(e.store, 16), text(e.os, 16), text(e.browser, 16), e.mobile ? 1 : 0, text(e.screen, 16), text(e.lang, 16), text(e.tz, 40), e.embedded ? 1 : 0),
        db.prepare(`INSERT INTO devices (device, first_seen, last_seen, country, sessions) VALUES (?, ?, ?, ?, 1)
          ON CONFLICT(device) DO UPDATE SET last_seen = excluded.last_seen, country = excluded.country, sessions = sessions + 1`)
          .bind(device, now, now, country),
      );
    } else if (e?.t === 'ping') {
      batch.push(db.prepare('UPDATE sessions SET last = ?, active = MAX(active, ?) WHERE id = ? AND device = ?').bind(now, int(e.active, 864e5), session, device));
    } else if (e?.t === 'level' && /^(c|i|s|u):[\w:-]{1,40}$/.test(e.ref) && ['campaign', 'infinite', 'user'].includes(e.kind)) {
      batch.push(db.prepare('INSERT INTO runs (session, device, at, ref, kind, ms, moves, fake, gear, cleared) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(session, device, now, e.ref, e.kind, int(e.ms, 864e5), int(e.moves, 1e5), int(e.fake, 1e3), int(e.gear, 1e3), e.cleared ? 1 : 0));
    }
  }
  if (batch.length) await db.batch(batch);
  return json({ok: true});
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, {headers: cors});
    const {pathname} = new URL(request.url);
    const now = Date.now();
    try {
      if (request.method === 'GET' && pathname === '/levels') return json({levels: await list(env.DB, now)}, 200, {'Cache-Control': 'public, max-age=60'});
      if (request.method !== 'POST') return json({error: 'not_found'}, 404);
      const body = await request.json().catch(() => null);
      if (!body || typeof body.device !== 'string' || !/^[\w-]{8,40}$/.test(body.device)) return json({error: 'bad_device'}, 400);
      if (pathname === '/levels') return upload(env.DB, body, now);
      if (pathname === '/events') return events(env.DB, body, text(request.cf?.country, 2), now);
      if (typeof body.key !== 'string' || !/^[0-9a-f]{16}$/.test(body.key)) return json({error: 'bad_key'}, 400);
      if (pathname === '/plays') return play(env.DB, body, now);
      if (pathname === '/hearts') return heart(env.DB, body);
      return json({error: 'not_found'}, 404);
    } catch (error) {
      return json({error: 'server', detail: String(error.message || error)}, 500);
    }
  },
};
