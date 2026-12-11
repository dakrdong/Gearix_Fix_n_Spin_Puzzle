// Self-check for worker.js against a tiny D1 stand-in on node:sqlite: node server/worker.test.mjs
import assert from 'node:assert/strict';
import worker from './worker.js';
import {sqliteEnv} from './d1-sqlite.mjs';

const {sqlite, env} = sqliteEnv();
const call = async (method, path, body) => {
  const res = await worker.fetch(new Request('https://x' + path, {method, body: body && JSON.stringify(body)}), env);
  return {status: res.status, body: await res.json()};
};

const code = 'G1.' + Buffer.from(JSON.stringify({v: 1, title: '첫 레벨', flag: 'KR', parts: [{kind: 'motor'}]})).toString('base64url');
const a = 'device-aaaa1111', b = 'device-bbbb2222';

assert.equal((await call('POST', '/levels', {code: 'nope', device: a})).status, 400);
assert.equal((await call('POST', '/levels', {code, device: 'x'})).status, 400);
const {key} = (await call('POST', '/levels', {code, device: a})).body;
assert.match(key, /^[0-9a-f]{16}$/);
assert.equal((await call('POST', '/levels', {code, device: b})).body.key, key, 'same code, same key, no duplicate');

await call('POST', '/plays', {key, device: a});
await call('POST', '/plays', {key, device: a}); // same day: not counted again
await call('POST', '/plays', {key, device: b});
await call('POST', '/hearts', {key, device: a, on: true});
await call('POST', '/hearts', {key, device: a, on: true}); // double tap: still one
await call('POST', '/hearts', {key, device: b, on: true});
await call('POST', '/hearts', {key, device: b, on: false});
await call('POST', '/plays', {key: '0000000000000000', device: a}); // unknown level: ignored

const {levels} = (await call('GET', '/levels')).body;
assert.equal(levels.length, 1);
assert.deepEqual({plays: levels[0].plays, hearts: levels[0].hearts, recent: levels[0].recent, code: levels[0].code}, {plays: 2, hearts: 1, recent: 2, code});
assert.equal(sqlite.prepare('SELECT title, flag FROM levels').get().title, '첫 레벨');

for (let i = 0; i < 25; i++) {
  const c = 'G1.' + Buffer.from(JSON.stringify({v: 1, title: 't' + i, parts: [{kind: 'motor'}]})).toString('base64url');
  const r = await call('POST', '/levels', {code: c, device: b});
  assert.equal(r.status, i < 20 ? 200 : 429, `upload ${i}`);
}
sqlite.exec('UPDATE levels SET hidden = 1 WHERE title = \'t0\'');
assert.equal((await call('GET', '/levels')).body.levels.length, 20, '21 uploaded, 1 hidden');
console.log('worker ok');

// Analytics
const session = '11111111-2222-3333-4444-555555555555';
const ev = events => call('POST', '/events', {device: a, session, events});
assert.equal((await call('POST', '/events', {device: a, session: 'x', events: []})).status, 400);
await ev([{t: 'open', store: 'itchio', os: 'ios', browser: 'safari', mobile: true, screen: '390x844', lang: 'ko-KR', tz: 'Asia/Seoul', embedded: true}]);
await ev([{t: 'open', store: 'itchio'}]); // same session twice: one row, device sessions counted again
await ev([
  {t: 'level', ref: 'c:7', kind: 'campaign', ms: 42000, moves: 9, fake: 1, gear: 0, cleared: true},
  {t: 'level', ref: 'bad ref', kind: 'campaign', ms: 1},
  {t: 'level', ref: 'i:hard:12', kind: 'infinite', ms: 1e12, moves: -3, fake: 0, gear: 2, cleared: false},
  {t: 'ping', active: 61000},
  {t: 'ping', active: 30000}, // older ping never lowers active time
]);
const s1 = sqlite.prepare('SELECT * FROM sessions').all();
assert.equal(s1.length, 1);
assert.deepEqual({store: s1[0].store, os: s1[0].os, mobile: s1[0].mobile, active: s1[0].active, embedded: s1[0].embedded}, {store: 'itchio', os: 'ios', mobile: 1, active: 61000, embedded: 1});
const runs = sqlite.prepare('SELECT ref, ms, moves, fake, gear, cleared FROM runs ORDER BY ref').all().map(r => ({...r}));
assert.deepEqual(runs, [
  {ref: 'c:7', ms: 42000, moves: 9, fake: 1, gear: 0, cleared: 1},
  {ref: 'i:hard:12', ms: 864e5, moves: 0, fake: 0, gear: 2, cleared: 0},
]);
assert.equal(sqlite.prepare('SELECT sessions FROM devices WHERE device = ?').get(a).sessions, 2);
console.log('events ok');

// ONE store purchases against a fake ONE store server API
const store = new Map([['SANDBOX1', {purchaseState: 0, consumptionState: 0, developerPayload: a, purchaseId: 'SANDBOX1'}]]);
const hits = [];
globalThis.fetch = async (url, init = {}) => {
  hits.push(url);
  if (url.endsWith('/oauth/token')) return Response.json({access_token: 't', expires_in: 3600});
  const [, product, token, consume] = url.match(/products\/([^/]+)\/([^/]+)(\/consume)?$/);
  const p = store.get(token);
  if (!p) return new Response('{}', {status: 404});
  if (consume) { if (p.failConsume) return new Response('{}', {status: 503}); p.consumptionState = 1; return Response.json({result: {code: 'Success'}}); }
  return Response.json(p);
};
Object.assign(env, {ONESTORE_CLIENT_ID: 'gearix', ONESTORE_CLIENT_SECRET: 's'});
const claim = (device, purchases) => call('POST', '/onestore/claim', {device, purchases});
assert.deepEqual((await claim(a, [{purchaseId: 'SANDBOX1', productId: 'gems_35', purchaseToken: 'SANDBOX1'}])).body.purchases, [{purchaseId: 'SANDBOX1', gems: 35}]);
assert.equal(store.get('SANDBOX1').consumptionState, 1, 'consumed');
assert.ok(hits.every(u => u.startsWith('https://sbpp.onestore.net')), 'sandbox purchases go to the sandbox host');
assert.deepEqual((await claim(b, [{purchaseId: 'SANDBOX1', productId: 'gems_35', purchaseToken: 'SANDBOX1'}])).body.purchases, [], 'another device cannot claim it');
assert.deepEqual((await claim(a, [{purchaseId: 'FAKE1', productId: 'gems_80', purchaseToken: 'FAKE1'}])).body.purchases.length, 1, 'forged token ignored');
store.set('SANDBOX2', {purchaseState: 0, consumptionState: 0, developerPayload: a, purchaseId: 'SANDBOX2'});
await call('POST', '/onestore/pns', {purchaseState: 'COMPLETED', purchaseId: 'SANDBOX2', productId: 'gems_10', purchaseToken: 'SANDBOX2', marketCode: 'MKT_ONE'});
assert.deepEqual((await claim(a)).body.purchases.map(p => p.gems).sort(), [10, 35], 'PNS purchase restored without the game seeing it');
// Consume failed: the buy stays unconsumed and blocks the account (already_owned) until a claim names the product.
store.set('SANDBOX3', {purchaseState: 0, consumptionState: 0, developerPayload: a, purchaseId: 'SANDBOX3', failConsume: true});
await claim(a, [{purchaseId: 'SANDBOX3', productId: 'gems_80', purchaseToken: 'SANDBOX3'}]);
assert.equal(store.get('SANDBOX3').consumptionState, 0, 'consume failed');
delete store.get('SANDBOX3').failConsume;
assert.deepEqual((await call('POST', '/onestore/claim', {device: b, owned: 'gems_80'})).body.purchases, [], 'gems stay with the payer');
assert.equal(store.get('SANDBOX3').consumptionState, 1, 'already_owned claim consumes the stuck buy');
assert.ok((await claim(a)).body.purchases.some(p => p.purchaseId === 'SANDBOX3' && p.gems === 80), 'payer still gets the gems');
console.log('onestore ok');

// Rewarded-ad SSV callback (ONE store signs timestamp + "\n" + raw body with the API key)
{
  const {createHmac} = await import('node:crypto');
  const adEnv = {...env, ONESTORE_AD_KEY: 'test_key-123'};
  const body = '{"requestId":"dev-tx-88214","status":"SUCCESS","reason":""}';
  const ad = (headers, b = body) => worker.fetch(new Request('https://x/onestore/ad-reward', {method: 'POST', headers, body: b}), adEnv).then(r => r.status);
  const signed = (ts, key = 'test_key-123', b = body) => ({'x-API-KEY': key, 'x-TIMESTAMP': String(ts), 'x-SIGNATURE': createHmac('sha256', key).update(ts + '\n' + b).digest('hex')});
  const now = Date.now();
  assert.equal(await ad(signed(now)), 200);
  assert.equal(await ad(signed(1700000000000)), 401, 'stale timestamp');
  assert.equal(await ad(signed(now), body.replace('88214', '1')), 401, 'body changed after signing');
  assert.equal(await ad(signed(now, 'other_key')), 401, 'wrong key');
  assert.equal(await worker.fetch(new Request('https://x/onestore/ad-reward', {method: 'POST', headers: signed(now), body}), env).then(r => r.status), 401, 'no secret set');
  console.log('ad-reward ok');
}
