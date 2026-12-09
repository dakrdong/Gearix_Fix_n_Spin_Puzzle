// Fills store/web-status-dashboard.html with live numbers (D1 + endpoint checks) → dist/dashboard/index.html.
// Usage: node scripts/dashboard.js   (needs wrangler logged in to the gearix account)
const {execFileSync} = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
// Our own dev/test devices (dev Mac Chrome profiles and the ONE store sandbox-purchase phone), left out of every play stat.
// Rows stay in D1; add an id here when a new test browser or phone shows up. Purchases are not filtered (sandbox rows are tests anyway).
const TEST_DEVICES = [
  '21c34d1f-03df-47e3-afef-336dda0f984c', '2267d0da-55a2-4ee8-885f-06bf8e581721', '629ea210-f255-43fa-9e9f-ba91e94a7350',
  '95058715-af49-4c28-88d1-ad02c0960bce', 'aaf0ffac-7725-446c-be4c-950e742c263a', 'b4110b05-b8d7-4b64-b0aa-37bd603c6f78',
  'ce85c085-1645-4b69-935f-a50f183cf127', 'dc1e6b87-8927-432e-bb23-68af1747f0a5',
];
const real = `device NOT IN (${TEST_DEVICES.map(d => `'${d}'`).join(',')})`;
const queries = {
  stores: `SELECT store, COUNT(*) s, COUNT(DISTINCT device) d, ROUND(AVG(active)/60000.0,1) m FROM sessions WHERE ${real} GROUP BY store ORDER BY s DESC`,
  days: `SELECT date(started/1000,'unixepoch','+9 hours') day, store, COUNT(*) s FROM sessions WHERE ${real} GROUP BY day, store ORDER BY day`,
  os: `SELECT os, browser, COUNT(*) s FROM sessions WHERE ${real} GROUP BY os, browser ORDER BY s DESC LIMIT 6`,
  country: `SELECT country, COUNT(DISTINCT device) d FROM sessions WHERE ${real} GROUP BY country ORDER BY d DESC LIMIT 6`,
  runs: `SELECT kind, COUNT(*) n, SUM(cleared) c, ROUND(AVG(ms)/1000.0) sec FROM runs WHERE ${real} GROUP BY kind`,
  funnel: `SELECT CAST(substr(ref,3) AS INTEGER) lv, COUNT(DISTINCT device) d, COUNT(DISTINCT CASE WHEN cleared THEN device END) c FROM runs WHERE kind='campaign' AND ${real} GROUP BY lv ORDER BY lv`,
  buys: "SELECT COALESCE(SUM(purchase_id NOT LIKE 'SANDBOX%'),0) real, COALESCE(SUM(purchase_id LIKE 'SANDBOX%'),0) sandbox, COALESCE(SUM(purchase_id LIKE 'SANDBOX%' AND consumed=1),0) sandboxConsumed FROM onestore_purchases",
  devices: `SELECT COUNT(*) total, COALESCE(SUM(sessions>1),0) multi FROM devices WHERE ${real}`,
  avgSession: `SELECT ROUND(AVG(active)/1000.0) sec FROM sessions WHERE ${real}`,
};
const keys = Object.keys(queries);
const out = execFileSync('npx', ['wrangler@4', 'd1', 'execute', 'gearix-levels', '--remote', '--json', '--command', keys.map(k => queries[k]).join(';\n')],
  {cwd: path.join(root, 'server'), encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit']});
const rows = Object.fromEntries(JSON.parse(out).map((r, i) => [keys[i], r.results]));

async function check(name, url, init) {
  const t = Date.now();
  try {
    const res = await fetch(url, {...init, signal: AbortSignal.timeout(10000)});
    await res.arrayBuffer();
    return [[name, res.status, Math.round((Date.now() - t) / 10) / 100], res];
  } catch (_) {
    return [[name, 0, null], null];
  }
}

(async () => {
  const pns = {method: 'POST', headers: {'Content-Type': 'application/json'}, body: '{}'};
  const checks = await Promise.all([
    check('원스토어 게임 페이지', 'https://gearix.gearix.workers.dev/'),
    check('원스토어 에셋(gears.webp)', 'https://gearix.gearix.workers.dev/assets/gears.webp'),
    check('레벨 서버 /levels', 'https://gearix-levels.gearix.workers.dev/levels'),
    check('원스토어 결제 알림(PNS)', 'https://gearix-levels.gearix.workers.dev/onestore/pns', pns),
    check('itch.io 게임 페이지', 'https://gearix-puzzle.itch.io/gearix'),
    check('네코랜드 게임 페이지', 'https://nekoland.net/games/gearix'),
  ]);
  const frame = checks[0][1]?.headers.get('content-security-policy') || '';
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const runs = Object.fromEntries(rows.runs.map(r => [r.kind, {n: r.n, c: r.c, sec: r.sec}]));
  const data = {
    asOf: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`,
    campaignTotal: 25,
    status: checks.map(c => c[0]),
    frameOk: frame.includes('onestore.co.kr') && frame.includes('onestore.net'),
    stores: rows.stores,
    days: rows.days,
    os: rows.os,
    country: rows.country,
    funnel: rows.funnel.filter(r => r.lv > 0).map(r => [r.lv, r.d, r.c]),
    runs,
    buys: rows.buys[0],
    devices: rows.devices[0],
    avgSessionSec: rows.avgSession[0]?.sec ?? null,
    testDevices: TEST_DEVICES.length,
  };
  const tpl = fs.readFileSync(path.join(root, 'store/web-status-dashboard.html'), 'utf8');
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  const html = tpl.replace(/(<script id="data" type="application\/json">)[\s\S]*?(<\/script>)/, (_, a, b) => a + json + b);
  if (html === tpl && !tpl.includes(json)) throw new Error('data block not found');
  const dest = path.join(root, 'dist/dashboard/index.html');
  fs.mkdirSync(path.dirname(dest), {recursive: true});
  fs.writeFileSync(dest, html);
  console.log(dest, data.asOf, `status ${data.status.filter(s => s[1] === 200).length}/${data.status.length}`, `devices ${data.devices.total}`);
})();
