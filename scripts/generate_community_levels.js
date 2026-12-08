// Builds the 500 built-in user levels (assets/community-levels.js).
// Physics and placement checks are taken verbatim from index.html, and the workshop rules (fits, normalize,
// inspect) verbatim from assets/editor.js, so every level obeys exactly what the game and the editor enforce.
// Run: node scripts/generate_community_levels.js
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const game = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const editorSrc = fs.readFileSync(path.join(root, 'assets/editor.js'), 'utf8');

function grab(src, head) {
  const start = src.indexOf(head);
  if (start < 0) throw new Error(`missing ${head}`);
  let depth = 0;
  for (let i = src.indexOf('{', start); i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}' && --depth === 0) return src.slice(start, i + 1);
  }
  throw new Error(`unbalanced ${head}`);
}
const constant = name => game.match(new RegExp(`const ${name} = [^;]+;`))[0];

const engine = new Function(`
  ${['LOGICAL_W', 'BOARD_H', 'RAD', 'TEETH', 'TOL', 'CENTER_ROUNDING_TOLERANCE', 'BASE_LINEAR_SPEED'].map(constant).join('\n')}
  ${['function gearOuterRadius', 'function polar', 'function dist', 'function evaluatePhysics',
    'function checkPlacementValid', 'function randomPinLayouts'].map(h => grab(game, h)).join('\n')}
  return {LOGICAL_W, BOARD_H, RAD, evaluatePhysics, checkPlacementValid, randomPinLayouts, polar, dist};
`)();
const {LOGICAL_W: W, BOARD_H: H, RAD, evaluatePhysics, polar, dist} = engine;

const rules = new Function('game', `
  const {width, height, radii, randomPinLayouts, tr, simulate, checkPlacementValid} = game;
  ${editorSrc.match(/const SOLID_GEARS = [^;]+;/)[0]}
  const PIECES = [...SOLID_GEARS, 'peg'];
  const SIZES = ['S', 'M', 'L', 'XL'];
  ${editorSrc.match(/const MAX_PARTS = [^;]+;/)[0]}
  ${editorSrc.slice(editorSrc.indexOf('  function tidyTitle'), editorSrc.indexOf('  function encode'))}
  return {normalize, inspect, makeLevel};
`)({
  width: W, height: H, radii: RAD, randomPinLayouts: engine.randomPinLayouts, tr: k => k,
  simulate: evaluatePhysics, checkPlacementValid: engine.checkPlacementValid,
});

// ---------------------------------------------------------------------------
// Layout builder: nodes mesh only with the parent they were grown from.
const SIZES = ['S', 'M', 'L', 'XL'];
let rng = Math.random;
const rand = (a, b) => a + Math.floor(rng() * (b - a + 1));
const pick = list => list[Math.floor(rng() * list.length)];
const chance = p => rng() < p;

class Layout {
  constructor() { this.nodes = []; this.edges = []; this.pegs = []; }
  inside(p, r) { const m = r + 6; return p.x >= m && p.x <= W - m && p.y >= m && p.y <= H - m; }
  clear(p, r, ignore = []) {
    return this.nodes.every((n, i) => ignore.includes(i) || dist(p, n) >= r + RAD[n.size] + 8)
      && this.pegs.every(q => dist(p, q) >= r + 14);
  }
  add(node, parent = null) {
    this.nodes.push(node);
    if (parent !== null) this.edges.push([parent, this.nodes.length - 1]);
    return this.nodes.length - 1;
  }
  // Grows a node of `size` meshing with node `parent`, at a free angle (optionally near `aim` degrees).
  grow(parent, size, kind, extra = {}, aim = null, spread = 360) {
    const from = this.nodes[parent];
    for (let t = 0; t < 40; t++) {
      const deg = aim === null ? rng() * 360 : aim + (rng() - 0.5) * spread;
      const p = polar(from, RAD[from.size] + RAD[size], deg);
      if (this.inside(p, RAD[size]) && this.clear(p, RAD[size], [parent])) return this.add({...p, size, kind, ...extra}, parent);
    }
    return -1;
  }
  depth(i) { // edges from the nearest motor
    const seen = new Map([[i, 0]]), queue = [i];
    while (queue.length) {
      const u = queue.shift();
      if (this.nodes[u].kind === 'motor') return seen.get(u);
      for (const [a, b] of this.edges) for (const [x, y] of [[a, b], [b, a]]) {
        if (x === u && !seen.has(y)) { seen.set(y, seen.get(u) + 1); queue.push(y); }
      }
    }
    return -1;
  }
}

// Empty decoy pins: a gear of some size there would mesh a real node, so the board offers a false lead.
function addDecoys(L, count) {
  for (let k = 0; k < count; k++) {
    for (let t = 0; t < 40; t++) {
      const anchor = pick(L.nodes);
      const size = pick(SIZES);
      const p = polar(anchor, RAD[anchor.size] + RAD[size], rng() * 360);
      if (!L.inside(p, 24)) continue;
      if (!L.nodes.every(n => n === anchor || dist(p, n) >= RAD[n.size] + 14)) continue;
      if (!L.pegs.every(q => dist(p, q) >= 44)) continue;
      L.pegs.push({x: Math.round(p.x), y: Math.round(p.y)});
      break;
    }
  }
}

// A pin that closes an odd loop: filling it with the matching size jams the whole train.
function addLoopTrap(L) {
  const gears = L.nodes.map((n, i) => i).filter(i => L.nodes[i].kind === 'gear');
  for (let t = 0; t < 60; t++) {
    const a = pick(gears), b = pick(L.nodes.map((n, i) => i));
    if (a === b) continue;
    const s = pick(SIZES), A = L.nodes[a], B = L.nodes[b];
    const r1 = RAD[A.size] + RAD[s], r2 = RAD[B.size] + RAD[s], d = dist(A, B);
    if (d > r1 + r2 || d < Math.abs(r1 - r2)) continue;
    const m = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r1 * r1 - m * m));
    const side = chance(0.5) ? 1 : -1;
    const p = {
      x: Math.round((A.x + m * (B.x - A.x) / d - side * h * (B.y - A.y) / d) * 10) / 10,
      y: Math.round((A.y + m * (B.y - A.y) / d + side * h * (B.x - A.x) / d) * 10) / 10,
    };
    if (!L.inside(p, RAD[s]) || !L.clear(p, RAD[s], [a, b])) continue;
    if ((L.depth(a) + L.depth(b)) % 2 === 0) continue; // same spin on both sides: an odd loop with the pin
    L.pegs.push(p);
    return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Archetypes. Each returns {layout, settings} or null.
const motor = (x, y, size = pick(['S', 'M']), dir = pick([1, -1])) => ({x, y, size, kind: 'motor', dir});

function chain(L, from, steps, opts = {}) {
  let at = from, aim = opts.aim ?? null;
  for (let s = 0; s < steps; s++) {
    const fixed = opts.relays && s > 0 && s < steps - 1 && chance(0.5);
    const next = L.grow(at, pick(opts.sizes || SIZES), fixed ? 'fixed' : 'gear', {}, aim, opts.spread ?? 140);
    if (next < 0) return -1;
    if (aim !== null) aim += (rng() - 0.5) * 60;
    at = next;
  }
  return at;
}
const target = (L, from, reqDir = 0, aim = null) => L.grow(from, pick(['S', 'M']), 'target', {reqDir}, aim, 120);

const ARCHETYPES = {
  // A long winding drive with fixed relay gears along the way.
  relay(L) {
    const m = L.add(motor(rand(60, 110), rand(60, 370)));
    const end = chain(L, m, rand(3, 5), {aim: 0, relays: true, spread: 120});
    if (end < 0 || target(L, end, 0, 0) < 0) return false;
    const middle = L.nodes.filter(n => n.kind === 'gear').slice(0, -1);
    if (!L.nodes.some(n => n.kind === 'fixed') && middle.length) pick(middle).kind = 'fixed';
    return L.nodes.some(n => n.kind === 'fixed');
  },
  // One motor fans out to two or three bulbs.
  branches(L) {
    const m = L.add(motor(rand(150, 230), rand(170, 260)));
    const arms = rand(2, 3);
    for (let a = 0; a < arms; a++) {
      const aim = (360 / arms) * a + rng() * 40;
      const end = chain(L, m, rand(1, 2), {aim, spread: 70});
      if (end < 0 || target(L, end, 0, aim) < 0) return false;
    }
    return true;
  },
  // Two motors run their own circuits; a bridge pin tempts the player to join them.
  twinMotors(L) {
    const m1 = L.add(motor(rand(60, 120), rand(60, 160)));
    const m2 = L.add(motor(rand(260, 320), rand(270, 370)));
    const e1 = chain(L, m1, rand(1, 3), {aim: 90, spread: 90});
    const e2 = chain(L, m2, rand(1, 3), {aim: 270, spread: 90});
    if (e1 < 0 || e2 < 0 || target(L, e1, 0) < 0 || target(L, e2, 0) < 0) return false;
    addLoopTrap(L);
    return true;
  },
  // Bulbs that must turn a given way: the parity of the gear train matters.
  direction(L) {
    const m = L.add(motor(rand(120, 260), rand(150, 280)));
    const bulbs = rand(1, 3);
    for (let b = 0; b < bulbs; b++) {
      const end = chain(L, m, rand(1, 3), {aim: rng() * 360, spread: 100});
      if (end < 0) return false;
      const t = target(L, end, 1);
      if (t < 0) return false;
      L.nodes[t].wantsDir = true; // reqDir is set from the real spin in assignSpins
    }
    return true;
  },
  // A variable fixed gear sits in the drive train: tap it to the right size.
  variable(L) {
    const m = L.add(motor(rand(60, 120), rand(80, 350)));
    const before = chain(L, m, rand(0, 2), {aim: 0, spread: 100});
    if (before < 0) return false;
    const v = L.grow(before, pick(['M', 'L', 'XL']), 'variable', {}, 0, 100);
    if (v < 0) return false;
    const after = chain(L, v, rand(1, 2), {aim: 0, spread: 100});
    if (after < 0 || target(L, after, 0, 0) < 0) return false;
    if (chance(0.4)) {
      const extra = chain(L, v, 1, {aim: pick([90, 270]), spread: 60});
      if (extra >= 0) target(L, extra, 0);
    }
    return true;
  },
  // Mirror-image wings around a centre motor.
  mirror(L) {
    const cx = 190, m = L.add(motor(cx, rand(120, 300)));
    const steps = rand(1, 3), sizes = Array.from({length: steps}, () => pick(SIZES));
    const aims = [rand(-60, 60)];
    let left = m, right = m;
    for (let s = 0; s <= steps; s++) {
      const size = s === steps ? pick(['S', 'M']) : sizes[s];
      const from = L.nodes[left];
      let placed = false;
      for (let t = 0; t < 40 && !placed; t++) {
        const deg = aims[0] + (rng() - 0.5) * 80;
        const p = polar(from, RAD[from.size] + RAD[size], deg);
        const q = {x: Math.round((2 * cx - p.x) * 10) / 10, y: p.y};
        if (!L.inside(p, RAD[size]) || !L.clear(p, RAD[size], [left, right]) || dist(p, q) < 2 * RAD[size] + 8) continue;
        const kind = s === steps ? 'target' : 'gear';
        left = L.add({...p, size, kind, reqDir: 0}, left);
        if (!L.clear(q, RAD[size], [right, left])) return false;
        right = L.add({...q, size, kind, reqDir: 0}, right);
        placed = true;
      }
      if (!placed) return false;
    }
    return true;
  },
  // A compact tree with a pin that would close an odd loop and jam everything.
  jamTrap(L) {
    const m = L.add(motor(rand(140, 240), rand(140, 290)));
    for (let k = 0; k < rand(3, 4); k++) {
      const gears = L.nodes.map((n, i) => i).filter(i => L.nodes[i].kind !== 'target');
      if (L.grow(pick(gears), pick(SIZES), 'gear') < 0) return false;
    }
    const leaves = L.nodes.map((n, i) => i).filter(i => L.nodes[i].kind === 'gear');
    for (let t = 0; t < rand(1, 2); t++) if (target(L, pick(leaves)) < 0) return false;
    return addLoopTrap(L);
  },
};

// Spin of every node from the motors, for direction bulbs.
function assignSpins(L) {
  const queue = [];
  L.nodes.forEach((n, i) => { n.spin = n.kind === 'motor' ? n.dir : 0; if (n.spin) queue.push(i); });
  while (queue.length) {
    const u = queue.shift();
    for (const [a, b] of L.edges) for (const [x, y] of [[a, b], [b, a]]) {
      if (x === u && !L.nodes[y].spin) { L.nodes[y].spin = -L.nodes[u].spin; queue.push(y); }
    }
  }
  for (const n of L.nodes) if (n.wantsDir) n.reqDir = n.spin;
}

function toData(L, title, settings) {
  const parts = [];
  for (const n of L.nodes) {
    const base = {x: n.x, y: n.y, size: n.size};
    if (n.kind === 'motor') parts.push({kind: 'motor', ...base, dir: n.dir});
    else if (n.kind === 'target') parts.push({kind: 'target', ...base, dir: n.reqDir || 0});
    else if (n.kind === 'fixed') parts.push({kind: 'fixed', ...base});
    else if (n.kind === 'variable') parts.push({kind: 'fixed', ...base, sizes: n.sizes});
    else parts.push({kind: 'gear', ...base});
  }
  for (const p of L.pegs) parts.push({kind: 'peg', x: p.x, y: p.y});
  return {v: 1, title, parts, ...settings};
}

// Extra checks on top of the editor's: every movable gear is needed, and a variable gear at any wrong size
// leaves the machine unsolved (otherwise tapping it would be pointless).
function meaningful(data) {
  const {level, placed} = rules.inspect(data);
  for (const step of level.solution) {
    const without = {...placed};
    delete without[step.peg];
    if (evaluatePhysics(level, without).solved) return false;
  }
  for (const [i, peg] of level.pegs.entries()) {
    const f = peg.fixed;
    if (!f?.sizes) continue;
    for (const size of f.sizes) {
      if (size === f.answer) continue;
      const pegs = level.pegs.map((p, k) => (k === i ? {...p, fixed: {...f, size}} : p));
      if (evaluatePhysics({...level, pegs}, {}).solved || evaluatePhysics({...level, pegs}, placed).solved) return false;
    }
  }
  return true;
}

function build(kind, seed) {
  rng = mulberry(seed);
  const L = new Layout();
  if (!ARCHETYPES[kind](L)) return null;
  // Mix devices across archetypes: sometimes a direction bulb or a variable gear in the train.
  for (const n of L.nodes) if (n.kind === 'target' && chance(0.2)) n.wantsDir = true;
  if (kind !== 'variable' && chance(0.2)) {
    const inner = L.nodes.filter((n, i) => n.kind === 'gear' && n.size !== 'S' && L.edges.filter(e => e.includes(i)).length > 1);
    if (inner.length) pick(inner).kind = 'variable';
  }
  assignSpins(L);
  for (const n of L.nodes) {
    if (n.kind !== 'variable') continue;
    const ai = SIZES.indexOf(n.size);
    n.sizes = SIZES.slice(Math.max(0, ai - rand(1, 2)), ai + 1);
  }
  const gears = L.nodes.filter(n => n.kind === 'gear').length;
  if (gears < 1 || gears > 8) return null;
  const tier = rand(0, 2); // 0 easy, 1 normal, 2 hard
  addDecoys(L, [0, rand(1, 2), rand(2, 4)][tier]);
  const settings = {};
  if (tier > 0 && chance(0.45)) settings.randomGears = rand(1, tier + 1);
  if (tier === 2 && chance(0.35)) settings.randomPins = rand(1, 3);
  const data = rules.normalize(toData(L, '', settings));
  if (!data || rules.inspect(data).issue || !meaningful(data)) return null;
  const pins = data.parts.filter(p => p.kind === 'peg').length;
  // No-choice boards (one gear, one pin, nothing else to decide) are not puzzles.
  if (gears + pins + (settings.randomGears || 0) < 2 && !data.parts.some(p => p.sizes)) return null;
  const score = gears * 2 + pins * 1.5 + (settings.randomGears || 0) + (settings.randomPins || 0)
    + data.parts.filter(p => p.kind === 'target').length + data.parts.filter(p => p.kind === 'target' && p.dir).length * 2
    + data.parts.filter(p => p.sizes).length * 2 + data.parts.filter(p => p.kind === 'motor').length - 1;
  const shape = data.parts.map(p => p.kind[0] + (p.size || '') + (p.dir || '') + (p.sizes ? p.sizes.join('') : '')).sort().join('');
  return {kind, data, score, signature: `${kind}:${shape}:${data.randomPins || 0}:${data.randomGears || 0}`};
}

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------------------
// Generate, deduplicate, then pick an even spread of difficulty from every archetype.
const NAMES = {
  relay: ['긴 송전로', '중계탑 행진', '구불길 전동', '세 갈래 중계', '고정축 다리', '먼 전구', '공방 복도', '굽은 동력선', '쇠기둥 릴레이', '태엽 우체국', '느린 컨베이어', '돌림 계단', '중계 정거장', '먼지 낀 축', '건너편 등불'],
  branches: ['세 갈래 등불', '부채꼴 공방', '꽃잎 회로', '갈래길 전구', '나뭇가지 톱니', '불꽃놀이 축', '사방 조명', '분수 태엽', '우산살 기어', '별빛 분기점', '가지치기', '등대 갈래', '세 줄기 빛', '바람개비 회로', '두 갈래 축'],
  twinMotors: ['쌍둥이 엔진', '두 심장', '나란한 동력', '엇갈린 발전기', '이웃 공방', '두 개의 태엽', '형제 모터', '마주 보는 축', '평행 회로', '두 마을 등불', '쌍발 기관', '갈라진 전선', '좌우 발전소', '두 박자', '이중 동력'],
  direction: ['시계 방향', '거꾸로 도는 등', '방향 표지판', '왼쪽 오른쪽', '돌림 방향 퀴즈', '반대편 전구', '홀짝 톱니', '정방향 등불', '역방향 함정', '화살표 공방', '나침반 축', '방향 맞추기', '뒤집힌 회전', '짝수 홀수', '바른 회전'],
  variable: ['자라는 톱니', '크기 바꾸기', '변신 축', '맞춤 기어', '늘었다 줄었다', '버튼 톱니', '빨간 단추', '딱 맞는 크기', '조절 나사', '고무 톱니', '크기 퍼즐', '마법 기어', '스위치 축', '눌러 맞추기', '변덕쟁이 톱니'],
  mirror: ['나비 날개', '거울 공방', '대칭 시계', '좌우 등불', '쌍날개 축', '데칼코마니', '천칭 회로', '두 귀 고양이', '양팔 저울', '나비 넥타이', '거울 속 톱니', '대칭 분수', '쌍둥이 날개', '균형 잡기', '반쪽 맞추기'],
  jamTrap: ['걸림 주의', '함정 핀', '엉킨 고리', '멈춤 함정', '빈 핀의 유혹', '꽉 막힌 고리', '세 톱니 매듭', '삐걱 함정', '덫 놓인 공방', '잠긴 회로', '돌지 않는 고리', '고리 조심', '유혹의 핀', '맞물림 함정', '걸쇠 퍼즐'],
};
const QUOTA = {relay: 72, branches: 72, twinMotors: 71, direction: 71, variable: 72, mirror: 71, jamTrap: 71};
// 15 names per archetype x 5 modifiers = 75 unique titles each.
const MODIFIERS = ['', '작은 ', '오래된 ', '비밀의 ', '빛나는 '];

const pool = Object.fromEntries(Object.keys(ARCHETYPES).map(k => [k, []]));
const seen = new Set();
for (let seed = 1; seed < 600000; seed++) {
  const kind = Object.keys(ARCHETYPES)[seed % 7];
  if (pool[kind].length >= 400) continue;
  const level = build(kind, seed * 7919);
  if (!level || seen.has(level.signature)) continue;
  seen.add(level.signature);
  pool[kind].push(level);
}

const chosen = [];
for (const [kind, count] of Object.entries(QUOTA)) {
  const list = pool[kind].sort((a, b) => a.score - b.score);
  if (list.length < count) throw new Error(`${kind}: only ${list.length} candidates`);
  for (let i = 0; i < count; i++) {
    const level = list[Math.round((i * (list.length - 1)) / (count - 1))];
    level.data.title = MODIFIERS[Math.floor(i / 15)] + NAMES[kind][i % 15];
    chosen.push(level);
  }
}
chosen.sort((a, b) => a.score - b.score);
// Creator flags: fixed country mix, shuffled with a seeded RNG so reruns stay stable.
const FLAGS = Object.entries({KR: 150, CN: 100, JP: 50, US: 100, AU: 50, GB: 50}).flatMap(([code, n]) => Array(n).fill(code));
if (FLAGS.length !== chosen.length) throw new Error("flag mix must cover every level");
const flagRng = mulberry(20261208);
for (let i = FLAGS.length - 1; i > 0; i--) { const j = Math.floor(flagRng() * (i + 1)); [FLAGS[i], FLAGS[j]] = [FLAGS[j], FLAGS[i]]; }
// Titles follow the creator flag language and stay untranslated (KR keeps the archetype-based Korean title).
const WORDS = {
 "zh": [["小", "旧", "秘密", "闪亮", "铜", "铁", "静静的", "转动的", "双子", "迷宫", "黄金", "午夜"], ["齿轮", "工坊", "链条", "钟楼", "风车", "水车", "轴心", "传动", "机关", "发条", "灯塔", "桥梁"]],
 "ja": [["小さな", "古い", "秘密の", "光る", "銅の", "鉄の", "静かな", "回る", "双子の", "迷いの"], ["歯車", "工房", "時計塔", "風車", "水車", "からくり", "ぜんまい", "灯台", "鎖", "軸"]],
 "en": [["Tiny", "Rusty", "Secret", "Shiny", "Copper", "Iron", "Quiet", "Spinning", "Twin", "Winding", "Golden", "Midnight", "Lucky", "Busy", "Hidden", "Crooked", "Brass", "Little", "Clever", "Lazy"], ["Cog", "Workshop", "Clock Tower", "Windmill", "Waterwheel", "Gearbox", "Spring", "Lighthouse", "Chain", "Axle", "Engine", "Relay", "Crank", "Pulley", "Bridge", "Mill", "Junction", "Loop", "Switch", "Ratchet"]]
};
const LANG = {CN: "zh", JP: "ja", US: "en", AU: "en", GB: "en"};
const pools = Object.fromEntries(Object.entries(WORDS).map(([lang, [adj, noun]]) => {
  const all = adj.flatMap(a => noun.map(n => lang === "en" ? a + " " + n : a + n));
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(flagRng() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  return [lang, all];
}));
chosen.forEach((level, i) => {
  level.data.flag = FLAGS[i];
  const lang = LANG[FLAGS[i]];
  if (lang) level.data.title = pools[lang].pop();
});

const out = `// Generated by scripts/generate_community_levels.js: 500 built-in user levels in workshop format.
window.GearixCommunityLevels = ${JSON.stringify(chosen.map(c => c.data))};
`;
fs.writeFileSync(path.join(root, 'assets/community-levels.js'), out);
const stats = Object.fromEntries(Object.keys(QUOTA).map(k => [k, `${pool[k].length} candidates`]));
console.log(stats);
const scores = chosen.map(c => c.score);
console.log(`wrote ${chosen.length} levels, score ${Math.min(...scores)}-${Math.max(...scores)}`);
for (const kind of Object.keys(QUOTA)) {
  const c = chosen.filter(x => x.kind === kind).map(x => x.data);
  console.log(kind.padEnd(11), 'gears', c.map(d => d.parts.filter(p => p.kind === 'gear').length).join(''),
    '| pins', c.map(d => d.parts.filter(p => p.kind === 'peg').length).join(''),
    '| motors', c.map(d => d.parts.filter(p => p.kind === 'motor').length).join(''));
}
