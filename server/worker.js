// Gearix shared user levels API (Cloudflare Worker + D1, binding DB).
//   GET  /levels                 -> {levels:[{key, code, created, plays, hearts, recent}]} newest/hot/popular/hearted, 100 each
//   POST /levels {code, device}  -> {key}   upload (max 20 per device per day)
//   POST /plays  {key, device}   -> {ok}    one counted play per device per level per day
//   POST /hearts {key, device, on} -> {ok}
//   POST /events {device, session, events:[open|ping|level]} -> {ok}   analytics (see schema.sql)
//   POST /onestore/claim {device, purchases?} -> {purchases:[{purchaseId, gems}]}   ONE store gem packs
//   POST /onestore/pns   (ONE store payment notification)
//   POST /onestore/ad-reward   (ONE store rewarded-ad SSV callback; secret ONESTORE_AD_KEY)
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

// ONE store gem packs. Secrets ONESTORE_CLIENT_ID / ONESTORE_CLIENT_SECRET come from ONEconsole (라이선스 관리).
// A purchase is trusted only after the ONE store server API confirms it; developerPayload carries the device id.
const ONESTORE_GEMS = {gems_10: 10, gems_35: 35, gems_80: 80};
const oneTokens = new Map();
const oneHost = purchaseId => (String(purchaseId).startsWith('SANDBOX') ? 'https://sbpp.onestore.net' : 'https://iap-apis.onestore.net');

async function oneToken(env, host, market) {
  const cached = oneTokens.get(host + market);
  if (cached?.until > Date.now()) return cached.token;
  const res = await fetch(host + '/v7/oauth/token', {
    method: 'POST',
    headers: {'Content-Type': 'application/x-www-form-urlencoded', 'x-market-code': market},
    body: new URLSearchParams({grant_type: 'client_credentials', client_id: env.ONESTORE_CLIENT_ID, client_secret: env.ONESTORE_CLIENT_SECRET}),
  });
  const data = await res.json().catch(() => ({}));
  if (!data.access_token) throw new Error('onestore_auth ' + res.status);
  oneTokens.set(host + market, {token: data.access_token, until: Date.now() + (data.expires_in - 600) * 1000});
  return data.access_token;
}

// Verify one purchase with ONE store, consume it (so it can be bought again) and record it. Returns false if not a real purchase.
async function oneRecord(env, p, now) {
  if (!ONESTORE_GEMS[p.productId] || !/^[\w-]{1,40}$/.test(p.purchaseToken) || !/^\w{1,40}$/.test(p.purchaseId)) return false;
  const market = p.market === 'MKT_GLB' ? 'MKT_GLB' : 'MKT_ONE';
  const known = await env.DB.prepare('SELECT consumed FROM onestore_purchases WHERE purchase_id = ?').bind(p.purchaseId).first();
  if (known?.consumed) return true;
  const host = oneHost(p.purchaseId);
  const url = `${host}/v7/apps/${encodeURIComponent(env.ONESTORE_CLIENT_ID)}/purchases/inapp/products/${encodeURIComponent(p.productId)}/${encodeURIComponent(p.purchaseToken)}`;
  const headers = {Authorization: 'Bearer ' + await oneToken(env, host, market), 'Content-Type': 'application/json', 'x-market-code': market};
  const res = await fetch(url, {headers});
  if (res.status >= 500) throw new Error('onestore_api ' + res.status);
  const detail = await res.json().catch(() => ({}));
  const device = detail.developerPayload;
  if (!res.ok || detail.purchaseState !== 0 || detail.purchaseId !== p.purchaseId || !/^[\w-]{8,40}$/.test(device ?? '')) return false;
  const consumed = detail.consumptionState === 1 || (await fetch(url + '/consume', {method: 'POST', headers, body: JSON.stringify({developerPayload: device})})).ok;
  await env.DB.prepare(`INSERT INTO onestore_purchases (purchase_id, device, product, token, market, consumed, created) VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(purchase_id) DO UPDATE SET consumed = excluded.consumed`)
    .bind(p.purchaseId, device, p.productId, p.purchaseToken, market, consumed ? 1 : 0, now).run();
  return true;
}

// Payment notification (PNS URL in ONEconsole): record even when the game never got the purchase result.
async function onePns(env, body, now) {
  if (body?.purchaseState === 'COMPLETED') await oneRecord(env, {...body, market: body.marketCode}, now);
  return json({ok: true});
}

// Game: hand in fresh purchases (optional), get every verified purchase of this device. The game dedups by purchaseId,
// so a lost response or a wiped save just restores the gems.
async function oneClaim(env, body, now) {
  for (const p of Array.isArray(body.purchases) ? body.purchases.slice(0, 10) : []) {
    if (p && typeof p === 'object') await oneRecord(env, p, now);
  }
  const rows = (await env.DB.prepare('SELECT purchase_id, product, token, market, consumed FROM onestore_purchases WHERE device = ?').bind(body.device).all()).results;
  // already_owned: an unconsumed buy of this product blocks the next one, even one made under another device id
  // (wiped storage). Consuming it unblocks the account; its gems still go to the device that paid.
  const stuck = ONESTORE_GEMS[body.owned] ? (await env.DB.prepare('SELECT purchase_id, product, token, market FROM onestore_purchases WHERE product = ? AND consumed = 0 AND device != ? LIMIT 5')
    .bind(body.owned, body.device).all()).results : [];
  for (const r of [...rows.filter(r => !r.consumed), ...stuck]) await oneRecord(env, {purchaseId: r.purchase_id, productId: r.product, purchaseToken: r.token, market: r.market}, now);
  return json({purchases: rows.map(r => ({purchaseId: r.purchase_id, gems: ONESTORE_GEMS[r.product] || 0}))});
}

// Rewarded-ad SSV callback: x-API-KEY must match, x-TIMESTAMP within 5 min, x-SIGNATURE = hex HMAC-SHA256(key, timestamp + "\n" + rawBody).
// ponytail: verified and acknowledged only; the game grants hints from the SDK result. Store requestIds here if ads ever grant gems.
export async function adReward(env, headers, raw, now) {
  const key = env.ONESTORE_AD_KEY;
  const ts = headers.get('x-TIMESTAMP') || '';
  if (!key || headers.get('x-API-KEY') !== key || !/^\d{13}$/.test(ts) || Math.abs(now - Number(ts)) > 3e5) return json({error: 'unauthorized'}, 401);
  const hmac = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), {name: 'HMAC', hash: 'SHA-256'}, false, ['verify']);
  const sig = (headers.get('x-SIGNATURE') || '').match(/^[0-9a-f]{64}$/i)?.[0];
  const ok = sig && await crypto.subtle.verify('HMAC', hmac, Uint8Array.from(sig.match(/../g), h => parseInt(h, 16)), new TextEncoder().encode(ts + '\n' + raw));
  return ok ? json({ok: true}) : json({error: 'unauthorized'}, 401);
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, {headers: cors});
    const {pathname} = new URL(request.url);
    const now = Date.now();
    try {
      if (request.method === 'GET' && pathname === '/levels') return json({levels: await list(env.DB, now)}, 200, {'Cache-Control': 'public, max-age=60'});
      if (request.method !== 'POST') return json({error: 'not_found'}, 404);
      if (pathname === '/onestore/ad-reward') return await adReward(env, request.headers, await request.text(), now);
      const body = await request.json().catch(() => null);
      if (pathname === '/onestore/pns') return await onePns(env, body, now);
      if (!body || typeof body.device !== 'string' || !/^[\w-]{8,40}$/.test(body.device)) return json({error: 'bad_device'}, 400);
      if (pathname === '/levels') return upload(env.DB, body, now);
      if (pathname === '/events') return events(env.DB, body, text(request.cf?.country, 2), now);
      if (pathname === '/onestore/claim') return await oneClaim(env, body, now);
      if (typeof body.key !== 'string' || !/^[0-9a-f]{16}$/.test(body.key)) return json({error: 'bad_key'}, 400);
      if (pathname === '/plays') return play(env.DB, body, now);
      if (pathname === '/hearts') return heart(env.DB, body);
      return json({error: 'not_found'}, 404);
    } catch (error) {
      return json({error: 'server', detail: String(error.message || error)}, 500);
    }
  },
};
