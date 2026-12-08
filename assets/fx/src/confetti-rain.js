// Paper confetti fluttering down from above the frame, endlessly: a swing that slows at its ends, a tilt that
// follows it and a card flip that shows the darker back, after the confetti effect's flutter.
import { fit, rand, wrap, mix, scale, TAU, WHITE } from "../../core/index.js";
import { clip, trips } from "../weather/_lib.js";

export const meta = {
  name: "Confetti rain",
  desc: "A celebration that keeps going: paper confetti in party colours drifts down from the top, swinging, tilting and flipping to flash in the light, and slips out at the bottom.",
  tags: ["ui", "celebration", "confetti", "party", "reward", "ambient", "loop"],
  size: [190, 300],
  origin: [95, 0],
  duration: 6,
  loop: true,
  fps: 15,
  bg: "dark",
  options: { palette: ["#ff4a5a", "#ff9a2a", "#ffe03c", "#5ad84a", "#3cc8ff", "#7a6cff", "#f53cd1"], seed: 5 },
};

const D = 6;

export function draw(p, t, o) {
  const q = clip(p, meta), S = o.seed, C = fit(o.palette, 7);
  trips(t, D, 58, S, 1, 2, (u, k, m, i) => {
    const j = wrap(k, m), R = (c) => rand(S, i, j, c), dur = D / m, a = u * dur;
    const near = R(9) > 0.6, w = near ? 3 : 2, h = near ? 4.6 : 3.2;
    const x0 = -102 + R(1) * 204, y = -10 + u * 320, sw = (near ? 9 : 6) + R(2) * 6, fw = 1.6 + R(3) * 1.6, ph = R(4) * TAU;
    const x = x0 + Math.sin(a * fw + ph) * sw, ang = Math.cos(a * fw + ph) * 0.9 + R(5) - 0.5;
    const flip = Math.cos(R(6) * TAU + a * (5 + R(7) * 7)), col = C[Math.floor(R(8) * C.length)];
    card(q, x, y, w, h, ang, flip, col);
    if (Math.abs(flip) > 0.96) q.glow(x, y, near ? 6 : 4, mix(col, WHITE, 0.5), near ? 0.4 : 0.25);
  });
}

// a little card turned by its tilt, its width by its flip; the back side shows darker, the lit edge white
function card(q, x, y, w0, h, ang, flip, col) {
  const w = Math.max(0.5, Math.abs(flip) * w0), ca = Math.cos(ang), sa = Math.sin(ang), c = flip >= 0 ? col : scale(col, 0.62);
  q.shade(x - 4, y - 4, x + 4, y + 4, (px, py, out) => {
    const dx = px - x, dy = py - y, uu = dx * ca + dy * sa, v = -dx * sa + dy * ca;
    if (Math.abs(uu) > w / 2 + 0.2 || Math.abs(v) > h / 2) return;
    out.a = 1;
    return Math.abs(flip) > 0.92 && v < -h / 2 + 1 ? WHITE : c;
  });
}
