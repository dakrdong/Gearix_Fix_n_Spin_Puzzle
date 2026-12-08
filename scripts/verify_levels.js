// Level builder & physics verifier for Fix it: Gear Puzzle
// Gear pitch radii: S=24 (8T), M=36 (12T), L=48 (16T), XL=60 (20T)
// Board logical space: 380 x 430 (usable safe box x: [28..352], y: [30..400])

const RAD = { S: 24, M: 36, L: 48, XL: 60 };
const TEETH = { S: 8, M: 12, L: 16, XL: 20 };
const TOL = 4.0;
const CENTER_ROUNDING_TOLERANCE = 0.15;
const BOARD_W = 380;
const BOARD_H = 430;

function polar(origin, rSum, deg) {
  const rad = (deg * Math.PI) / 180;
  return {
    x: Math.round((origin.x + rSum * Math.cos(rad)) * 10) / 10,
    y: Math.round((origin.y + rSum * Math.sin(rad)) * 10) / 10,
  };
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// Compute intersection of two circles (for triangulating exact gear positions)
function trilaterate(p1, r1, p2, r2, pick = 1) {
  const d = dist(p1, p2);
  if (d > r1 + r2 || d < Math.abs(r1 - r2) || d === 0) {
    throw new Error(`Cannot trilaterate d=${d}, r1=${r1}, r2=${r2}`);
  }
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const xm = p1.x + (a * (p2.x - p1.x)) / d;
  const ym = p1.y + (a * (p2.y - p1.y)) / d;
  const rx = -(p2.y - p1.y) * (h / d);
  const ry = (p2.x - p1.x) * (h / d);
  return {
    x: Math.round((xm + pick * rx) * 10) / 10,
    y: Math.round((ym + pick * ry) * 10) / 10,
  };
}

function centerLevel(level) {
  // Auto-center all nodes inside the 380x430 board
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of level.pegs) {
    const r = p.fixed ? RAD[p.fixed.size] : 40;
    minX = Math.min(minX, p.x - r);
    maxX = Math.max(maxX, p.x + r);
    minY = Math.min(minY, p.y - r);
    maxY = Math.max(maxY, p.y + r);
  }
  for (const s of level.solution) {
    const p = level.pegs[s.peg];
    const r = RAD[s.size];
    minX = Math.min(minX, p.x - r);
    maxX = Math.max(maxX, p.x + r);
    minY = Math.min(minY, p.y - r);
    maxY = Math.max(maxY, p.y + r);
  }
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const dx = Math.round((BOARD_W / 2 - cx) * 10) / 10;
  const dy = Math.round((BOARD_H / 2 - cy) * 10) / 10;
  level.pegs.forEach(p => {
    p.x = Math.round((p.x + dx) * 10) / 10;
    p.y = Math.round((p.y + dy) * 10) / 10;
  });
  return level;
}

function buildLevels() {
  const levels = [];

  // =====================================================
  // CHAPTER 1: PLANE (Levels 1 - 6)
  // =====================================================

  // Lv 1: First Mesh (Simple 3-gear bridge)
  {
    const p0 = { x: 100, y: 215 };
    const p1 = polar(p0, RAD.M + RAD.M, 0);
    const p2 = polar(p1, RAD.M + RAD.M, 0);
    levels.push(centerLevel({
      id: 1, chapter: 'Plane', title: '첫 번째 맞물림',
      pegs: [
        { x: p0.x, y: p0.y, fixed: { type: 'motor', size: 'M', dir: 1 } },
        { x: p1.x, y: p1.y },
        { x: p2.x, y: p2.y, fixed: { type: 'target', size: 'M' } },
      ],
      tray: ['M'],
      solution: [{ peg: 1, size: 'M' }],
    }));
  }

  // Lv 2: Size Matters (S vs L choice)
  {
    const p0 = { x: 90, y: 215 };
    const p1 = polar(p0, RAD.M + RAD.S, -25);
    const p2 = polar(p1, RAD.S + RAD.L, 20);
    const p3 = polar(p2, RAD.L + RAD.M, -25);
    levels.push(centerLevel({
      id: 2, chapter: 'Plane', title: '크기를 맞춰라',
      pegs: [
        { x: p0.x, y: p0.y, fixed: { type: 'motor', size: 'M', dir: 1 } },
        { x: p1.x, y: p1.y },
        { x: p2.x, y: p2.y },
        { x: p3.x, y: p3.y, fixed: { type: 'target', size: 'M' } },
      ],
      tray: ['L', 'S'],
      preset: [{ peg: 2, size: 'S' }],
      solution: [{ peg: 1, size: 'S' }, { peg: 2, size: 'L' }],
    }));
  }

  // Lv 3: Twin Lamps (Branching Y-split)
  {
    const p0 = { x: 190, y: 310 };
    const p1 = polar(p0, RAD.M + RAD.L, -90);
    const p2 = polar(p1, RAD.L + RAD.S, -145);
    const p3 = polar(p2, RAD.S + RAD.M, -110);
    const p4 = polar(p1, RAD.L + RAD.M, -35);
    const p5 = polar(p4, RAD.M + RAD.S, -70);
    levels.push(centerLevel({
      id: 3, chapter: 'Plane', title: '쌍둥이 전구',
      pegs: [
        { x: p0.x, y: p0.y, fixed: { type: 'motor', size: 'M', dir: 1 } },
        { x: p1.x, y: p1.y },
        { x: p2.x, y: p2.y },
        { x: p3.x, y: p3.y, fixed: { type: 'target', size: 'M' } },
        { x: p4.x, y: p4.y },
        { x: p5.x, y: p5.y, fixed: { type: 'target', size: 'S' } },
      ],
      tray: ['M', 'L', 'S'],
      solution: [{ peg: 1, size: 'L' }, { peg: 2, size: 'S' }, { peg: 4, size: 'M' }],
    }));
  }

  // Lv 4: Cat Face (Homage to Plane Lv.21 Cat silhouette!)
  {
    const nose = { x: 190, y: 235 }; // Center L gear
    const leftEye = polar(nose, RAD.L + RAD.M, -142);
    const rightEye = polar(nose, RAD.L + RAD.M, -38);
    const leftEar = polar(leftEye, RAD.M + RAD.S, -108);
    const rightEar = polar(rightEye, RAD.M + RAD.S, -72);
    const chin = polar(nose, RAD.L + RAD.M, 90);
    const leftCheek = polar(nose, RAD.L + RAD.S, 155);
    const rightCheek = polar(nose, RAD.L + RAD.S, 25);
    levels.push(centerLevel({
      id: 4, chapter: 'Plane', title: '공방 고양이',
      pegs: [
        { x: chin.x, y: chin.y, fixed: { type: 'motor', size: 'M', dir: 1 } }, // 0: chin motor
        { x: nose.x, y: nose.y }, // 1: nose L
        { x: leftEye.x, y: leftEye.y }, // 2: left eye M
        { x: rightEye.x, y: rightEye.y }, // 3: right eye M
        { x: leftEar.x, y: leftEar.y, fixed: { type: 'target', size: 'S' } }, // 4: left ear target
        { x: rightEar.x, y: rightEar.y, fixed: { type: 'target', size: 'S' } }, // 5: right ear target
        { x: leftCheek.x, y: leftCheek.y, fixed: { type: 'fixed', size: 'S' } }, // 6: decorative whisker gear
        { x: rightCheek.x, y: rightCheek.y, fixed: { type: 'fixed', size: 'S' } }, // 7: decorative whisker gear
      ],
      tray: ['M', 'L', 'M'],
      solution: [{ peg: 1, size: 'L' }, { peg: 2, size: 'M' }, { peg: 3, size: 'M' }],
    }));
  }

  // Lv 5: Tight Squeeze (Space constraint - L can't fit near fixed gear)
  {
    const p0 = { x: 90, y: 280 };
    const p1 = polar(p0, RAD.M + RAD.S, -60);
    const p2 = polar(p1, RAD.S + RAD.M, 0);
    const p3 = polar(p2, RAD.M + RAD.L, 55);
    const p4 = polar(p3, RAD.L + RAD.S, -20);
    // Decoy peg near p1 that tempts putting L
    const decoy = polar(p0, RAD.M + RAD.M, 15);
    levels.push(centerLevel({
      id: 5, chapter: 'Plane', title: '좁은 틈새',
      pegs: [
        { x: p0.x, y: p0.y, fixed: { type: 'motor', size: 'M', dir: 1 } },
        { x: p1.x, y: p1.y },
        { x: p2.x, y: p2.y },
        { x: p3.x, y: p3.y },
        { x: p4.x, y: p4.y, fixed: { type: 'target', size: 'S' } },
        { x: decoy.x, y: decoy.y }, // decoy peg
      ],
      tray: ['L', 'S', 'M'],
      solution: [{ peg: 1, size: 'S' }, { peg: 2, size: 'M' }, { peg: 3, size: 'L' }],
    }));
  }

  // Lv 6: Plane Finale (4-gear S/M/L combo with two targets & swap trap: 72 = S+L or M+M)
  {
    const p0 = { x: 100, y: 310 }; // Motor S
    const p1 = polar(p0, RAD.S + RAD.L, -65); // L
    const p2 = polar(p1, RAD.L + RAD.S, 10);  // S
    const p3 = polar(p2, RAD.S + RAD.M, -75); // M (target 1)
    const p4 = polar(p2, RAD.S + RAD.L, 70);  // L
    const p5 = polar(p4, RAD.L + RAD.M, 15);  // M (target 2)
    levels.push(centerLevel({
      id: 6, chapter: 'Plane', title: '대패 작업대',
      pegs: [
        { x: p0.x, y: p0.y, fixed: { type: 'motor', size: 'S', dir: 1 } },
        { x: p1.x, y: p1.y },
        { x: p2.x, y: p2.y },
        { x: p3.x, y: p3.y, fixed: { type: 'target', size: 'M' } },
        { x: p4.x, y: p4.y },
        { x: p5.x, y: p5.y, fixed: { type: 'target', size: 'M' } },
      ],
      tray: ['S', 'L', 'L'],
      solution: [{ peg: 1, size: 'L' }, { peg: 2, size: 'S' }, { peg: 4, size: 'L' }],
    }));
  }

  // =====================================================
  // CHAPTER 2: HAMMER (Levels 7 - 13) - variable gear, XL gears, Fixed Relays, 3 Targets
  // =====================================================

  // Lv 7: Shifting Gear (variable fixed gear intro; verified at its answer size L, the game starts it at S)
  {
    const p0 = { x: 90, y: 215 };
    const p1 = polar(p0, RAD.S + RAD.M, -30);
    const p2 = polar(p1, RAD.M + RAD.L, 30);
    const p3 = polar(p2, RAD.L + RAD.S, -30);
    levels.push(centerLevel({
      id: 7, chapter: 'Hammer', title: '변신 톱니',
      pegs: [
        { x: p0.x, y: p0.y, fixed: { type: 'motor', size: 'S', dir: 1 } },
        { x: p1.x, y: p1.y },
        { x: p2.x, y: p2.y, fixed: { type: 'fixed', size: 'L' } },
        { x: p3.x, y: p3.y, fixed: { type: 'target', size: 'S' } },
      ],
      tray: ['S', 'M'],
      solution: [{ peg: 1, size: 'M' }],
    }));
  }

  // Lv 7: Giant Wheel (Intro to XL gear)
  {
    const p0 = { x: 190, y: 340 }; // Motor S
    const p1 = polar(p0, RAD.S + RAD.XL, -90); // Center XL!
    const p2 = polar(p1, RAD.XL + RAD.M, -150); // M
    const p3 = polar(p1, RAD.XL + RAD.S, -30); // S
    const p4 = polar(p2, RAD.M + RAD.S, -90); // Target 1
    const p5 = polar(p3, RAD.S + RAD.M, -90); // Target 2
    levels.push(centerLevel({
      id: 7, chapter: 'Hammer', title: '거대한 톱니',
      pegs: [
        { x: p0.x, y: p0.y, fixed: { type: 'motor', size: 'S', dir: 1 } },
        { x: p1.x, y: p1.y },
        { x: p2.x, y: p2.y },
        { x: p3.x, y: p3.y },
        { x: p4.x, y: p4.y, fixed: { type: 'target', size: 'S' } },
        { x: p5.x, y: p5.y, fixed: { type: 'target', size: 'M' } },
      ],
      tray: ['M', 'XL', 'S'],
      solution: [{ peg: 1, size: 'XL' }, { peg: 2, size: 'M' }, { peg: 3, size: 'S' }],
    }));
  }

  // Lv 8: Fixed Relay (Using fixed relay gear in the center)
  {
    const relay = { x: 190, y: 215 }; // Fixed M
    const p0 = polar(relay, RAD.M + RAD.L, 155); // L
    const motor = polar(p0, RAD.L + RAD.S, 100); // Motor S
    const p1 = polar(relay, RAD.M + RAD.S, -45); // S
    const t1 = polar(p1, RAD.S + RAD.L, -100); // Target L
    const p2 = polar(relay, RAD.M + RAD.M, 45); // M
    const t2 = polar(p2, RAD.M + RAD.S, 95); // Target S
    const decoy = polar(relay, RAD.M + RAD.M, -135);
    levels.push(centerLevel({
      id: 8, chapter: 'Hammer', title: '중계축 연결',
      pegs: [
        { x: motor.x, y: motor.y, fixed: { type: 'motor', size: 'S', dir: 1 } },
        { x: p0.x, y: p0.y },
        { x: relay.x, y: relay.y, fixed: { type: 'fixed', size: 'M' } },
        { x: p1.x, y: p1.y },
        { x: t1.x, y: t1.y, fixed: { type: 'target', size: 'L' } },
        { x: p2.x, y: p2.y },
        { x: t2.x, y: t2.y, fixed: { type: 'target', size: 'S' } },
        { x: decoy.x, y: decoy.y },
      ],
      tray: ['S', 'M', 'L'],
      solution: [{ peg: 1, size: 'L' }, { peg: 3, size: 'S' }, { peg: 5, size: 'M' }],
    }));
  }

  // Lv 9: Three-Star Lamp (3 Targets from a hub)
  {
    const hub = { x: 190, y: 225 }; // XL
    const motor = polar(hub, RAD.XL + RAD.M, 90);
    const a = polar(hub, RAD.XL + RAD.S, -90);
    const ta = polar(a, RAD.S + RAD.M, -90);
    const b = polar(hub, RAD.XL + RAD.M, -165);
    const tb = polar(b, RAD.M + RAD.S, -110);
    const c = polar(hub, RAD.XL + RAD.L, -15);
    const tc = polar(c, RAD.L + RAD.S, -70);
    levels.push(centerLevel({
      id: 9, chapter: 'Hammer', title: '삼중 전구탑',
      pegs: [
        { x: motor.x, y: motor.y, fixed: { type: 'motor', size: 'M', dir: 1 } },
        { x: hub.x, y: hub.y },
        { x: a.x, y: a.y },
        { x: ta.x, y: ta.y, fixed: { type: 'target', size: 'M' } },
        { x: b.x, y: b.y },
        { x: tb.x, y: tb.y, fixed: { type: 'target', size: 'S' } },
        { x: c.x, y: c.y },
        { x: tc.x, y: tc.y, fixed: { type: 'target', size: 'S' } },
      ],
      tray: ['L', 'S', 'XL', 'M'],
      solution: [
        { peg: 1, size: 'XL' },
        { peg: 2, size: 'S' },
        { peg: 4, size: 'M' },
        { peg: 6, size: 'L' },
      ],
    }));
  }

  // Lv 10: Decoy Pegs (Choose the right path among 7 empty pegs with 4 gears)
  {
    const motor = { x: 80, y: 330 }; // M
    const p1 = polar(motor, RAD.M + RAD.L, -55); // L
    const p2 = polar(p1, RAD.L + RAD.S, 15); // S
    const p3 = polar(p2, RAD.S + RAD.XL, -60); // XL
    const p4 = polar(p3, RAD.XL + RAD.S, -150); // S
    const t1 = polar(p4, RAD.S + RAD.M, -100); // Target M
    const t2 = polar(p3, RAD.XL + RAD.M, 35); // Target M
    const d1 = polar(motor, RAD.M + RAD.M, 5); // decoy
    const d2 = polar(p1, RAD.L + RAD.M, -125); // decoy
    levels.push(centerLevel({
      id: 10, chapter: 'Hammer', title: '숨은 경로',
      pegs: [
        { x: motor.x, y: motor.y, fixed: { type: 'motor', size: 'M', dir: 1 } },
        { x: p1.x, y: p1.y },
        { x: p2.x, y: p2.y },
        { x: p3.x, y: p3.y },
        { x: p4.x, y: p4.y },
        { x: t1.x, y: t1.y, fixed: { type: 'target', size: 'M' } },
        { x: t2.x, y: t2.y, fixed: { type: 'target', size: 'M' } },
        { x: d1.x, y: d1.y },
        { x: d2.x, y: d2.y },
      ],
      tray: ['XL', 'S', 'L', 'S'],
      solution: [
        { peg: 1, size: 'L' },
        { peg: 2, size: 'S' },
        { peg: 3, size: 'XL' },
        { peg: 4, size: 'S' },
      ],
    }));
  }

  // Lv 11: Butterfly Symmetry (4-gear + 2 fixed + 2 targets)
  {
    const body = { x: 190, y: 220 }; // Fixed S
    const motor = polar(body, RAD.S + RAD.M, 90); // Motor M
    const lWing = polar(body, RAD.S + RAD.XL, -165); // XL
    const rWing = polar(body, RAD.S + RAD.XL, -15);  // XL
    const lTop = polar(lWing, RAD.XL + RAD.S, -70);  // Target S
    const rTop = polar(rWing, RAD.XL + RAD.S, -110); // Target S
    const lBot = polar(lWing, RAD.XL + RAD.M, 95);   // M
    const rBot = polar(rWing, RAD.XL + RAD.M, 85);   // M
    const lTail = polar(lBot, RAD.M + RAD.S, 140);   // Target S
    const rTail = polar(rBot, RAD.M + RAD.S, 40);    // Target S
    levels.push(centerLevel({
      id: 11, chapter: 'Hammer', title: '나비 태엽',
      pegs: [
        { x: motor.x, y: motor.y, fixed: { type: 'motor', size: 'M', dir: 1 } },
        { x: body.x, y: body.y, fixed: { type: 'fixed', size: 'S' } },
        { x: lWing.x, y: lWing.y },
        { x: rWing.x, y: rWing.y },
        { x: lTop.x, y: lTop.y, fixed: { type: 'target', size: 'S' } },
        { x: rTop.x, y: rTop.y, fixed: { type: 'target', size: 'S' } },
        { x: lBot.x, y: lBot.y },
        { x: rBot.x, y: rBot.y },
        { x: lTail.x, y: lTail.y, fixed: { type: 'target', size: 'S' } },
        { x: rTail.x, y: rTail.y, fixed: { type: 'target', size: 'S' } },
      ],
      tray: ['M', 'XL', 'M', 'XL'],
      solution: [
        { peg: 2, size: 'XL' },
        { peg: 3, size: 'XL' },
        { peg: 6, size: 'M' },
        { peg: 7, size: 'M' },
      ],
    }));
  }

  // Lv 12: Hammer Boss (Snake chain with 5 gears S,M,L,XL,M)
  {
    const motor = { x: 80, y: 350 }; // M
    const p1 = polar(motor, RAD.M + RAD.L, -75); // L
    const p2 = polar(p1, RAD.L + RAD.S, -10); // S
    const p3 = polar(p2, RAD.S + RAD.XL, 50); // XL
    const p4 = polar(p3, RAD.XL + RAD.M, -45); // M
    const p5 = polar(p4, RAD.M + RAD.L, -135); // L
    const t1 = polar(p5, RAD.L + RAD.S, -170); // Target S
    const t2 = polar(p3, RAD.XL + RAD.S, 110); // Target S
    const decoy = polar(p1, RAD.L + RAD.M, -145);
    levels.push(centerLevel({
      id: 12, chapter: 'Hammer', title: '망치 공방의 심장',
      pegs: [
        { x: motor.x, y: motor.y, fixed: { type: 'motor', size: 'M', dir: 1 } },
        { x: p1.x, y: p1.y },
        { x: p2.x, y: p2.y },
        { x: p3.x, y: p3.y },
        { x: p4.x, y: p4.y },
        { x: p5.x, y: p5.y },
        { x: t1.x, y: t1.y, fixed: { type: 'target', size: 'S' } },
        { x: t2.x, y: t2.y, fixed: { type: 'target', size: 'S' } },
        { x: decoy.x, y: decoy.y },
      ],
      tray: ['M', 'XL', 'L', 'S', 'L'],
      solution: [
        { peg: 1, size: 'L' },
        { peg: 2, size: 'S' },
        { peg: 3, size: 'XL' },
        { peg: 4, size: 'M' },
        { peg: 5, size: 'L' },
      ],
    }));
  }

  // =====================================================
  // =====================================================

  {
    const motor = { x: 100, y: 290 }; // M
    const p1 = polar(motor, RAD.M + RAD.S, -70); // S
    const p2 = polar(p1, RAD.S + RAD.L, -10); // L
    const p3 = polar(p2, RAD.L + RAD.M, 65); // M
    const target = polar(p3, RAD.M + RAD.M, 0); // Target M
    levels.push(centerLevel({
      id: 13, chapter: 'Saw', title: '철공 작업대',
      pegs: [
        { x: motor.x, y: motor.y, fixed: { type: 'motor', size: 'M', dir: 1 } },
        { x: p1.x, y: p1.y },
        { x: p2.x, y: p2.y },
        { x: p3.x, y: p3.y },
        { x: target.x, y: target.y, fixed: { type: 'target', size: 'M' } },
      ],
      tray: ['L', 'M', 'S'],
      solution: [{ peg: 1, size: 'S' }, { peg: 2, size: 'L' }, { peg: 3, size: 'M' }],
    }));
  }

  // Lv 14: Triangle Jam Trap! (Placing S on trapPeg closes odd 3-cycle with motor & fixed1 -> JAM!)
  {
    const motor = { x: 120, y: 290 }; // M
    const fixed1 = polar(motor, RAD.M + RAD.M, -35); // Fixed M (always meshes with motor!)
    // Trap peg meshes with BOTH motor(M) & fixed1(M) when S is placed (d=36+24=60) -> ODD LOOP JAM!
    const trapPeg = trilaterate(motor, RAD.M + RAD.S, fixed1, RAD.M + RAD.S, -1);
    const p2 = polar(fixed1, RAD.M + RAD.L, -85); // L
    const p3 = polar(p2, RAD.L + RAD.S, 15); // S
    const target = polar(p3, RAD.S + RAD.M, 75); // Target M
    const p4 = polar(motor, RAD.M + RAD.S, 55); // S
    const t2 = polar(p4, RAD.S + RAD.M, 5); // Target 2 M
    levels.push(centerLevel({
      id: 14, chapter: 'Saw', title: '삼각 걸림 함정',
      pegs: [
        { x: motor.x, y: motor.y, fixed: { type: 'motor', size: 'M', dir: 1 } },
        { x: fixed1.x, y: fixed1.y, fixed: { type: 'fixed', size: 'M' } },
        { x: trapPeg.x, y: trapPeg.y }, // Odd-cycle trap if S placed!
        { x: p2.x, y: p2.y },
        { x: p3.x, y: p3.y },
        { x: target.x, y: target.y, fixed: { type: 'target', size: 'M' } },
        { x: p4.x, y: p4.y },
        { x: t2.x, y: t2.y, fixed: { type: 'target', size: 'M' } },
      ],
      tray: ['S', 'L', 'S'],
      solution: [
        { peg: 3, size: 'L' },
        { peg: 4, size: 'S' },
        { peg: 6, size: 'S' },
      ],
    }));
  }

  // Lv 15: Even Loop Square (4-gear loop works smoothly without jamming!)
  {
    const motor = { x: 130, y: 270 };
    const p1 = { x: motor.x + 84, y: motor.y }; // L
    const p3 = { x: motor.x, y: motor.y - 84 }; // L
    const p2 = { x: motor.x + 84, y: motor.y - 84 }; // M
    const t1 = polar(p2, RAD.M + RAD.S, -45); // Target S
    const p4 = polar(p3, RAD.L + RAD.S, -145); // S
    const t2 = polar(p4, RAD.S + RAD.M, -85); // Target M
    levels.push(centerLevel({
      id: 15, chapter: 'Saw', title: '사각 순환로',
      pegs: [
        { x: motor.x, y: motor.y, fixed: { type: 'motor', size: 'M', dir: 1 } },
        { x: p1.x, y: p1.y },
        { x: p2.x, y: p2.y },
        { x: p3.x, y: p3.y },
        { x: t1.x, y: t1.y, fixed: { type: 'target', size: 'S' } },
        { x: p4.x, y: p4.y },
        { x: t2.x, y: t2.y, fixed: { type: 'target', size: 'M' } },
      ],
      tray: ['L', 'S', 'M', 'L'],
      solution: [
        { peg: 1, size: 'L' },
        { peg: 2, size: 'M' },
        { peg: 3, size: 'L' },
        { peg: 5, size: 'S' },
      ],
    }));
  }

  // Lv 16: Rivet Corridor (Navigating through multiple steel bolts)
  {
    const motor = { x: 85, y: 340 }; // S
    const p1 = polar(motor, RAD.S + RAD.M, -75); // M
    const p2 = polar(p1, RAD.M + RAD.S, -5); // S
    const p3 = polar(p2, RAD.S + RAD.XL, -65); // XL
    const p4 = polar(p3, RAD.XL + RAD.S, 20); // S
    const t1 = polar(p4, RAD.S + RAD.M, 85); // Target M
    const t2 = polar(p3, RAD.XL + RAD.M, -155); // Target M
    levels.push(centerLevel({
      id: 16, chapter: 'Saw', title: '볼트 회랑',
      pegs: [
        { x: motor.x, y: motor.y, fixed: { type: 'motor', size: 'S', dir: 1 } },
        { x: p1.x, y: p1.y },
        { x: p2.x, y: p2.y },
        { x: p3.x, y: p3.y },
        { x: p4.x, y: p4.y },
        { x: t1.x, y: t1.y, fixed: { type: 'target', size: 'M' } },
        { x: t2.x, y: t2.y, fixed: { type: 'target', size: 'M' } },
      ],
      tray: ['S', 'XL', 'M', 'S'],
      solution: [
        { peg: 1, size: 'M' },
        { peg: 2, size: 'S' },
        { peg: 3, size: 'XL' },
        { peg: 4, size: 'S' },
      ],
    }));
  }

  // Lv 17: Sawtooth Ridge (Alternating S/L chain + 3 targets)
  {
    const motor = { x: 70, y: 225 }; // M
    const p1 = polar(motor, RAD.M + RAD.S, -42); // S
    const p2 = polar(p1, RAD.S + RAD.L, 38); // L
    const p3 = polar(p2, RAD.L + RAD.S, -42); // S
    const p4 = polar(p3, RAD.S + RAD.L, 42); // L
    const t1 = polar(p2, RAD.L + RAD.M, 115); // Target M
    const t2 = polar(p3, RAD.S + RAD.M, -105); // Target M
    const t3 = polar(p4, RAD.L + RAD.S, -15); // Target S
    levels.push(centerLevel({
      id: 17, chapter: 'Saw', title: '톱날 능선',
      pegs: [
        { x: motor.x, y: motor.y, fixed: { type: 'motor', size: 'M', dir: 1 } },
        { x: p1.x, y: p1.y },
        { x: p2.x, y: p2.y },
        { x: p3.x, y: p3.y },
        { x: p4.x, y: p4.y },
        { x: t1.x, y: t1.y, fixed: { type: 'target', size: 'M' } },
        { x: t2.x, y: t2.y, fixed: { type: 'target', size: 'M' } },
        { x: t3.x, y: t3.y, fixed: { type: 'target', size: 'S' } },
      ],
      tray: ['L', 'S', 'L', 'S'],
      solution: [
        { peg: 1, size: 'S' },
        { peg: 2, size: 'L' },
        { peg: 3, size: 'S' },
        { peg: 4, size: 'L' },
      ],
    }));
  }

  // Lv 18: Saw Finale (Fixed center + decoy + 5 movable gears)
  {
    const hub = { x: 190, y: 225 }; // Fixed L
    const p1 = polar(hub, RAD.L + RAD.S, 145); // S
    const motor = polar(p1, RAD.S + RAD.M, 100); // Motor M
    const p2 = polar(hub, RAD.L + RAD.M, -125); // M
    const t1 = polar(p2, RAD.M + RAD.S, -165); // Target S
    const p3 = polar(hub, RAD.L + RAD.S, -30); // S
    const p4 = polar(p3, RAD.S + RAD.L, -85); // L
    const t2 = polar(p4, RAD.L + RAD.S, -15); // Target S
    const p5 = polar(hub, RAD.L + RAD.M, 55); // M
    const t3 = polar(p5, RAD.M + RAD.L, 10); // Target L
    levels.push(centerLevel({
      id: 18, chapter: 'Saw', title: '톱니 제재소',
      pegs: [
        { x: motor.x, y: motor.y, fixed: { type: 'motor', size: 'M', dir: 1 } },
        { x: p1.x, y: p1.y },
        { x: hub.x, y: hub.y, fixed: { type: 'fixed', size: 'L' } },
        { x: p2.x, y: p2.y },
        { x: t1.x, y: t1.y, fixed: { type: 'target', size: 'S' } },
        { x: p3.x, y: p3.y },
        { x: p4.x, y: p4.y },
        { x: t2.x, y: t2.y, fixed: { type: 'target', size: 'S' } },
        { x: p5.x, y: p5.y },
        { x: t3.x, y: t3.y, fixed: { type: 'target', size: 'L' } },
      ],
      tray: ['M', 'L', 'S', 'M', 'S'],
      solution: [
        { peg: 1, size: 'S' },
        { peg: 3, size: 'M' },
        { peg: 5, size: 'S' },
        { peg: 6, size: 'L' },
        { peg: 8, size: 'M' },
      ],
    }));
  }

  // =====================================================
  // CHAPTER 4: SPANNER (Levels 19 - 24) - Direction Targets (CW/CCW) & Dual Motors!
  // =====================================================

  // Lv 19: Right Spin (Intro to Required Direction: choose 2-gear path vs 1-gear path!)
  {
    const motor = { x: 95, y: 220 }; // CW (+1)
    // Upper 1-gear path (motor -> p1(XL) -> target): motor(+1) -> p1(-1) -> target(+1 CW)
    // Lower 2-gear path (motor -> p2(M) -> p3(M) -> target): motor(+1) -> p2(-1) -> p3(+1) -> target(-1 CCW!)
    // Let's place target at distance 168 to the right of motor!
    // Wait: Motor(M=36), Target(M=36).
    // Upper single gear XL(60): dist(motor, p1) = 36+60=96, dist(p1, target) = 60+36=96.
    // Lower two gears S(24)+L(48) or M(36)+M(36):
    // Let target be at motor.x + 180.
    // Upper path: trilaterate(motor, 96, target, 96, -1) -> single XL gear! Gives target dir = +1 (CW).
    // Lower path: motor -> p2(S, 36+24=60) -> p3(L, 24+48=72) -> target(48+36=84).
    const target = { x: motor.x + 178, y: motor.y };
    const pTop = trilaterate(motor, RAD.M + RAD.XL, target, RAD.XL + RAD.M, -1); // 1 gear -> target CW (+1)
    const pBot1 = polar(motor, RAD.M + RAD.S, 42); // S
    // Check dist(pBot1, target): let's compute exact trilateration for pBot2!
    const pBot2 = trilaterate(pBot1, RAD.S + RAD.L, target, RAD.L + RAD.M, 1); // L -> target CCW (-1)!
    levels.push(centerLevel({
      id: 19, chapter: 'Spanner', title: '회전 방향 맞추기',
      pegs: [
        { x: motor.x, y: motor.y, fixed: { type: 'motor', size: 'M', dir: 1 } },
        { x: pTop.x, y: pTop.y }, // If XL used -> CW (+1), wrong!
        { x: pBot1.x, y: pBot1.y }, // S
        { x: pBot2.x, y: pBot2.y }, // L
        { x: target.x, y: target.y, fixed: { type: 'target', size: 'M', reqDir: -1 } }, // Needs CCW (-1)!
      ],
      tray: ['XL', 'S', 'L'],
      solution: [{ peg: 2, size: 'S' }, { peg: 3, size: 'L' }],
    }));
  }

  // Lv 20: Counter-Spin Twins (Two targets needing opposite directions)
  {
    const motor = { x: 190, y: 340 }; // M, CW (+1)
    const hub = polar(motor, RAD.M + RAD.L, -90); // L, CCW (-1)
    // Left branch: 1 gear M -> t1 needs CCW (-1): hub(-1) -> pL(+1) -> t1(-1)!
    const pL = polar(hub, RAD.L + RAD.M, -145);
    const t1 = polar(pL, RAD.M + RAD.M, -95); // reqDir: -1 (CCW)
    // Right branch: 2 gears S -> M -> t2 needs CW (+1): hub(-1) -> pR1(+1) -> pR2(-1) -> t2(+1)!
    const pR1 = polar(hub, RAD.L + RAD.S, -35);
    const pR2 = polar(pR1, RAD.S + RAD.M, -80);
    const t2 = polar(pR2, RAD.M + RAD.S, -15); // reqDir: +1 (CW)
    // Decoy shortcut on right (using XL: 48+60=108, 60+24=84 => 108+84=192 > 172.2!)
    const pRShort = trilaterate(hub, RAD.L + RAD.XL, t2, RAD.XL + RAD.S, 1);
    levels.push(centerLevel({
      id: 20, chapter: 'Spanner', title: '엇갈린 회전',
      pegs: [
        { x: motor.x, y: motor.y, fixed: { type: 'motor', size: 'M', dir: 1 } },
        { x: hub.x, y: hub.y }, // L
        { x: pL.x, y: pL.y }, // M
        { x: t1.x, y: t1.y, fixed: { type: 'target', size: 'M', reqDir: -1 } },
        { x: pR1.x, y: pR1.y }, // S
        { x: pR2.x, y: pR2.y }, // M
        { x: t2.x, y: t2.y, fixed: { type: 'target', size: 'S', reqDir: 1 } },
        { x: pRShort.x, y: pRShort.y }, // decoy shortcut
      ],
      tray: ['M', 'S', 'L', 'M', 'XL'],
      solution: [
        { peg: 1, size: 'L' },
        { peg: 2, size: 'M' },
        { peg: 4, size: 'S' },
        { peg: 5, size: 'M' },
      ],
    }));
  }

  // Lv 21: Dual Motors Sync (Two motors! Must bridge without clashing their rotation directions!)
  {
    const motorA = { x: 85, y: 235 }; // M, CW (+1)
    const p1 = polar(motorA, RAD.M + RAD.L, -28); // L (-1)
    const p2 = polar(p1, RAD.L + RAD.S, 28); // S (+1)
    const motorB = polar(p2, RAD.S + RAD.M, -20); // M, CCW (-1) -> SYNC!
    const t1 = polar(p1, RAD.L + RAD.M, -105); // Target M (+1 CW)
    const t2 = polar(p2, RAD.S + RAD.L, 100);  // Target L (-1 CCW)
    const decoy = polar(motorA, RAD.M + RAD.M, 55);
    const wrongWay = trilaterate(motorB, RAD.M + RAD.XL, t1, RAD.M + RAD.XL, 1);
    levels.push(centerLevel({
      id: 21, chapter: 'Spanner', title: '쌍동력 동기화',
      pegs: [
        { x: motorA.x, y: motorA.y, fixed: { type: 'motor', size: 'M', dir: 1 } },
        { x: p1.x, y: p1.y },
        { x: p2.x, y: p2.y },
        { x: motorB.x, y: motorB.y, fixed: { type: 'motor', size: 'M', dir: -1 } },
        { x: t1.x, y: t1.y, fixed: { type: 'target', size: 'M', reqDir: 1 } },
        { x: t2.x, y: t2.y, fixed: { type: 'target', size: 'L', reqDir: -1 } },
        { x: decoy.x, y: decoy.y },
        { x: wrongWay.x, y: wrongWay.y },
      ],
      tray: ['S', 'L', 'XL', 'M'],
      solution: [{ peg: 1, size: 'L' }, { peg: 2, size: 'S' }],
    }));
  }

  // Lv 22: Separate Circuits (Two motors with opposite spins; don't let the two chains jam each other!)
  {
    const mA = { x: 85, y: 330 }; // S, CW (+1)
    const a1 = polar(mA, RAD.S + RAD.L, -75); // L (-1)
    const a2 = polar(a1, RAD.L + RAD.S, -10); // S (+1)
    const tA = polar(a2, RAD.S + RAD.M, -80); // Target M (-1 CCW)

    const mB = { x: 285, y: 330 }; // S, CW (+1)
    const b1 = polar(mB, RAD.S + RAD.M, -105); // M (-1)
    const b2 = polar(b1, RAD.M + RAD.L, -55); // L (+1)
    const bridge = trilaterate(b2, RAD.L + RAD.M, tA, RAD.M + RAD.M, -1);
    const tB = polar(b2, RAD.L + RAD.S, -110); // Target S (-1 CCW)
    levels.push(centerLevel({
      id: 22, chapter: 'Spanner', title: '독립 회로',
      pegs: [
        { x: mA.x, y: mA.y, fixed: { type: 'motor', size: 'S', dir: 1 } },
        { x: a1.x, y: a1.y },
        { x: a2.x, y: a2.y },
        { x: tA.x, y: tA.y, fixed: { type: 'target', size: 'M', reqDir: -1 } },
        { x: mB.x, y: mB.y, fixed: { type: 'motor', size: 'S', dir: 1 } },
        { x: b1.x, y: b1.y },
        { x: b2.x, y: b2.y },
        { x: tB.x, y: tB.y, fixed: { type: 'target', size: 'S', reqDir: -1 } },
        { x: bridge.x, y: bridge.y },
      ],
      tray: ['L', 'M', 'S', 'L', 'M'],
      solution: [
        { peg: 1, size: 'L' },
        { peg: 2, size: 'S' },
        { peg: 5, size: 'M' },
        { peg: 6, size: 'L' },
      ],
    }));
  }

  // Lv 23: Clockwork Crown (3 directional targets + XL + fixed relay)
  {
    const motor = { x: 190, y: 350 }; // M, CW (+1)
    const p1 = polar(motor, RAD.M + RAD.XL, -90); // XL (-1)
    const p2 = polar(p1, RAD.XL + RAD.S, -155); // S (+1)
    const t1 = polar(p2, RAD.S + RAD.M, -100); // Target M (-1 CCW)
    const p3 = polar(p1, RAD.XL + RAD.S, -25); // S (+1)
    const t2 = polar(p3, RAD.S + RAD.M, -80); // Target M (-1 CCW)
    const relay = polar(p1, RAD.XL + RAD.M, -90); // Fixed M (+1)
    const p4 = polar(relay, RAD.M + RAD.S, -90); // S (-1)
    const t3 = polar(p4, RAD.S + RAD.S, -90); // Target S (+1 CW)
    const crossL = trilaterate(t1, RAD.M + RAD.L, t3, RAD.S + RAD.L, -1);
    const crossR = trilaterate(t2, RAD.M + RAD.L, t3, RAD.S + RAD.L, 1);
    levels.push(centerLevel({
      id: 23, chapter: 'Spanner', title: '시계탑 왕관',
      pegs: [
        { x: motor.x, y: motor.y, fixed: { type: 'motor', size: 'M', dir: 1 } },
        { x: p1.x, y: p1.y }, // XL
        { x: p2.x, y: p2.y }, // S
        { x: t1.x, y: t1.y, fixed: { type: 'target', size: 'M', reqDir: -1 } },
        { x: p3.x, y: p3.y }, // S
        { x: t2.x, y: t2.y, fixed: { type: 'target', size: 'M', reqDir: -1 } },
        { x: relay.x, y: relay.y, fixed: { type: 'fixed', size: 'M' } },
        { x: p4.x, y: p4.y }, // S
        { x: t3.x, y: t3.y, fixed: { type: 'target', size: 'S', reqDir: 1 } },
        { x: crossL.x, y: crossL.y },
        { x: crossR.x, y: crossR.y },
      ],
      tray: ['S', 'XL', 'S', 'S', 'L'],
      solution: [
        { peg: 1, size: 'XL' },
        { peg: 2, size: 'S' },
        { peg: 4, size: 'S' },
        { peg: 7, size: 'S' },
      ],
    }));
  }

  {
    // Even cycle + dual motors + 3 targets
    const m1 = { x: 80, y: 310 }; // S, CW (+1)
    const p1 = polar(m1, RAD.S + RAD.L, -65); // L (-1)
    const p2 = polar(p1, RAD.L + RAD.M + 14, 5); // M (+1)
    const p3 = polar(p2, RAD.M + RAD.S, -70); // S (-1)
    const p4 = polar(p2, RAD.M + RAD.L, 65); // L (-1)
    const m2 = polar(p4, RAD.L + RAD.S, 10); // S, CW (+1) -> matches p4(-1) <-> m2(+1)!
    const t1 = polar(p1, RAD.L + RAD.M, -135); // Target M (+1 CW)
    const t2 = polar(p3, RAD.S + RAD.L, -10);  // Target L (+1 CW)
    const p5 = polar(p3, RAD.S + RAD.M, -140); // M (+1)
    const t3 = polar(p5, RAD.M + RAD.S, -75);  // Target S (-1 CCW)
    const jamLink = trilaterate(p1, RAD.L + RAD.S, p2, RAD.M + RAD.S, 1);
    const wrongWay = trilaterate(t2, RAD.L + RAD.M, t3, RAD.S + RAD.M, 1);
    levels.push(centerLevel({
      id: 24, chapter: 'Spanner', title: '마스터 클락워크',
      pegs: [
        { x: m1.x, y: m1.y, fixed: { type: 'motor', size: 'S', dir: 1 } },
        { x: p1.x, y: p1.y }, // L
        { x: p2.x, y: p2.y }, // M
        { x: p3.x, y: p3.y }, // S
        { x: p4.x, y: p4.y }, // L
        { x: m2.x, y: m2.y, fixed: { type: 'motor', size: 'S', dir: 1 } },
        { x: t1.x, y: t1.y, fixed: { type: 'target', size: 'M', reqDir: 1 } },
        { x: t2.x, y: t2.y, fixed: { type: 'target', size: 'L', reqDir: 1 } },
        { x: p5.x, y: p5.y }, // M
        { x: t3.x, y: t3.y, fixed: { type: 'target', size: 'S', reqDir: -1 } },
        { x: jamLink.x, y: jamLink.y },
        { x: wrongWay.x, y: wrongWay.y },
      ],
      tray: ['M', 'L', 'S', 'L', 'M', 'S'],
      solution: [
        { peg: 1, size: 'L' },
        { peg: 2, size: 'M' },
        { peg: 3, size: 'S' },
        { peg: 4, size: 'L' },
        { peg: 8, size: 'M' },
      ],
    }));
  }

  levels.forEach((level, i) => { level.id = i + 1; }); // ids follow list order
  // Variable fixed gears (verified at their answer size; the game starts them smaller).
  for (const [id, peg] of [[15, 3], [18, 4], [21, 1], [24, 1]]) {
    const level = levels[id - 1];
    level.pegs[peg].fixed = { type: 'fixed', size: level.solution.find(step => step.peg === peg).size };
    level.solution = level.solution.filter(step => step.peg !== peg);
  }
  return levels;
}

function simulate(level, placements) {
  // Build active gears array
  const gears = [];
  level.pegs.forEach((p, idx) => {
    if (p.fixed) {
      gears.push({
        peg: idx, x: p.x, y: p.y,
        size: p.fixed.size, r: RAD[p.fixed.size], teeth: TEETH[p.fixed.size],
        type: p.fixed.type, dir: p.fixed.dir || 0, reqDir: p.fixed.reqDir || 0,
      });
    } else if (placements[idx]) {
      const sz = placements[idx];
      gears.push({
        peg: idx, x: p.x, y: p.y,
        size: sz, r: RAD[sz], teeth: TEETH[sz],
        type: 'player', dir: 0, reqDir: 0,
      });
    }
  });

  // Check overlaps & bounds
  const overlaps = [];
  const outOfBounds = [];
  for (let i = 0; i < gears.length; i++) {
    const g = gears[i];
    if (g.x - g.r < 6 || g.x + g.r > BOARD_W - 6 || g.y - g.r < 6 || g.y + g.r > BOARD_H - 6) {
      outOfBounds.push(g);
    }

    for (let j = i + 1; j < gears.length; j++) {
      const g2 = gears[j];
      const d = dist(g, g2);
      const sum = g.r + g2.r;
      if (d < sum - CENTER_ROUNDING_TOLERANCE) {
        overlaps.push(`peg ${g.peg}(${g.size}) & peg ${g2.peg}(${g2.size}) overlap: d=${d.toFixed(1)} < ${sum - CENTER_ROUNDING_TOLERANCE}`);
      }
    }
  }

  // Build mesh graph
  const adj = gears.map(() => []);
  for (let i = 0; i < gears.length; i++) {
    for (let j = i + 1; j < gears.length; j++) {
      const d = dist(gears[i], gears[j]);
      const sum = gears[i].r + gears[j].r;
      if (Math.abs(d - sum) <= TOL) {
        adj[i].push(j);
        adj[j].push(i);
      }
    }
  }

  // BFS from all motors; detect jam per connected component
  const visitedComp = new Array(gears.length).fill(-1);
  let compId = 0;
  let anyJam = false;
  const poweredDir = new Array(gears.length).fill(0);

  for (let i = 0; i < gears.length; i++) {
    if (visitedComp[i] !== -1) continue;
    // Collect component
    const comp = [];
    const q = [i];
    visitedComp[i] = compId;
    while (q.length) {
      const u = q.shift();
      comp.push(u);
      for (const v of adj[u]) {
        if (visitedComp[v] === -1) {
          visitedComp[v] = compId;
          q.push(v);
        }
      }
    }
    compId++;

    const motors = comp.filter(idx => gears[idx].type === 'motor');
    if (motors.length === 0) continue;

    // Assign directions from motors
    const dirMap = new Map();
    const bfs = [];
    let jammed = false;
    for (const m of motors) {
      dirMap.set(m, gears[m].dir);
      bfs.push(m);
    }
    while (bfs.length && !jammed) {
      const u = bfs.shift();
      const du = dirMap.get(u);
      for (const v of adj[u]) {
        const expected = -du;
        if (!dirMap.has(v)) {
          dirMap.set(v, expected);
          bfs.push(v);
        } else if (dirMap.get(v) !== expected) {
          jammed = true;
          break;
        }
      }
    }
    if (jammed) {
      anyJam = true;
    } else {
      for (const [idx, d] of dirMap.entries()) {
        poweredDir[idx] = d;
      }
    }
  }

  // Check targets
  const targets = gears.filter(g => g.type === 'target');
  let litCount = 0;
  for (let i = 0; i < gears.length; i++) {
    if (gears[i].type === 'target') {
      const d = poweredDir[i];
      if (d !== 0 && (gears[i].reqDir === 0 || gears[i].reqDir === d)) {
        litCount++;
      }
    }
  }

  return {
    overlaps,
    outOfBounds,
    anyJam,
    targetsTotal: targets.length,
    targetsLit: litCount,
    solved: overlaps.length === 0 && !anyJam && targets.length > 0 && litCount === targets.length,
  };
}

const levels = buildLevels();
let allOk = true;
for (const lv of levels) {
  const initRes = simulate(lv, {});
  const solMap = {};
  for (const s of lv.solution) solMap[s.peg] = s.size;
  const solRes = simulate(lv, solMap);

  const ok = !initRes.solved && initRes.overlaps.length === 0 && !initRes.anyJam &&
             solRes.solved && solRes.outOfBounds.length === 0 && solRes.overlaps.length === 0;
  if (!ok) allOk = false;
  console.log(
    `Lv.${String(lv.id).padStart(2, '0')} [${lv.chapter.padEnd(7)}] ${lv.title.padEnd(12)} | ` +
    `init(ov=${initRes.overlaps.length},lit=${initRes.targetsLit}/${initRes.targetsTotal}) | ` +
    `sol(ok=${solRes.solved},ov=${solRes.overlaps.length},oob=${solRes.outOfBounds.length},jam=${solRes.anyJam},lit=${solRes.targetsLit}/${solRes.targetsTotal}) ` +
    `${ok ? 'PASS' : 'FAIL'}`
  );
  if (!ok) {
    if (initRes.overlaps.length) console.log('  INIT OVERLAPS:', initRes.overlaps);
    if (solRes.overlaps.length) console.log('  SOL OVERLAPS:', solRes.overlaps);
    if (solRes.outOfBounds.length) console.log('  SOL OOB:', solRes.outOfBounds.map(g => `peg ${g.peg} (${g.x},${g.y}) r=${g.r}`));
  }
}
console.log('\nALL LEVELS VALID:', allOk);
if (allOk) {
  const fs = require('fs');
  const path = require('path');
  const outputPath = path.join(__dirname, '..', 'levels_verified.json');
  fs.writeFileSync(outputPath, JSON.stringify(levels, null, 2));
  console.log('Saved', outputPath);
}
