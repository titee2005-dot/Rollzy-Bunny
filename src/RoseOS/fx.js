/** Pixel petals and little hearts that fly up when something happens. One canvas over the page, asleep when nothing moves. */
import { PINK } from "./art.js";
import { HEARTY, rows } from "./kit.js";
const CALM = matchMedia("(prefers-reduced-motion: reduce)");
let cv, c, raf = 0, last = 0, bits = [];

export function mount(el) { cv = el; c = el?.getContext("2d"); bits = []; if (!el) { cancelAnimationFrame(raf); raf = 0; } }
const PETAL = [".bb", "bab", "bb."];
function step(now) {
  const dt = Math.min(0.034, (now - (last || now)) / 1000), d = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight; last = now;
  if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
  for (const b of bits) {
    b.t += dt; if (b.t < 0) continue; const drag = Math.exp(-dt * b.drag); b.vx *= drag; b.vy = b.vy * drag + b.g * dt; b.x += (b.vx + Math.sin(b.t * 3.1 + b.a) * b.sway) * dt; b.y += b.vy * dt; b.r += b.w * dt;
    c.save(); c.globalAlpha = Math.min(1, b.t * 9, (b.life - b.t) * 2.4) || 0; c.translate(b.x, b.y); c.rotate(b.r);
    const k = (b.s / 3) * Math.min(1, b.t * 6); if (b.kind === "heart") { c.scale(k, k); rows(c, -3.5, -3, HEARTY, { "#": "#fff" }); c.scale(0.8, 0.8); rows(c, -3.5, -3, HEARTY, { "#": b.col[1] }); } else { c.scale(k * 1.3, k * (0.45 + 0.85 * Math.abs(Math.cos(b.t * b.spin + b.a)))); rows(c, -1.5, -1.5, PETAL, { a: b.col[0], b: b.col[1] }); }
    c.restore();
  }
  bits = bits.filter((b) => b.t < b.life && b.y < H + 40); if (bits.length) raf = requestAnimationFrame(step); else { raf = 0; last = 0; c.clearRect(0, 0, W, H); }
}
const add = (list) => { if (!cv || CALM.matches) return; bits.push(...list); if (bits.length > 220) bits.splice(0, bits.length - 220); if (!raf) raf = requestAnimationFrame(step); };
const rnd = (a, b) => a + Math.random() * (b - a), any = (list) => list[Math.floor(Math.random() * list.length)];
/** Petals and hearts burst out of a point. */
export function burst(x, y, { n = 16, hearts = 4, col = PINK, speed = 330, size = 9 } = {}) {
  add(Array.from({ length: n + hearts }, (_, i) => { const a = rnd(-Math.PI, 0) + rnd(-0.35, 0.35), v = speed * rnd(0.45, 1); return { kind: i < n ? "petal" : "heart", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 330, drag: 1.7, sway: 34, r: rnd(0, 6), w: i < n ? rnd(-4, 4) : rnd(-0.6, 0.6), a: rnd(0, 6), spin: rnd(2, 5), s: size * rnd(0.7, 1.25), t: -rnd(0, 0.06), life: rnd(1.3, 2), col: any([col, col, PINK]) }; }));
}
/** Petals rain over the whole page once. */
export function shower(n = 46) {
  add(Array.from({ length: n }, () => ({ kind: Math.random() < 0.82 ? "petal" : "heart", x: rnd(0, innerWidth), y: rnd(-80, -20), vx: rnd(-20, 20), vy: rnd(90, 190), g: 46, drag: 0.35, sway: 46, r: rnd(0, 6), w: rnd(-2, 2), a: rnd(0, 6), spin: rnd(1.5, 3.5), s: rnd(7, 13), t: -rnd(0, 1.3), life: rnd(3.4, 5), col: PINK })));
}
/** A sticker, drawn on a canvas, flies in an arc from one box to another. Resolves when it lands. */
export function fly(cut, from, to) {
  if (CALM.matches || !from?.width || !to?.width) return Promise.resolve();
  const im = Object.assign(document.createElement("canvas"), { width: cut.width, height: cut.height, className: "flying" }), w = from.width, x0 = from.left, y0 = from.top, x1 = to.left + to.width / 2 - w / 2, y1 = to.top + to.height / 2 - w / 2, far = Math.hypot(x1 - x0, y1 - y0), up = Math.min(150, 40 + far * 0.2), k = to.width / w, side = Math.sign(x1 - x0) || 1;
  im.style.width = `${w}px`; im.getContext("2d").drawImage(cut, 0, 0); document.body.append(im); const steps = 14;
  const frames = Array.from({ length: steps + 1 }, (_, i) => { const p = i / steps, e = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2; return { offset: p, transform: `translate(${x0 + (x1 - x0) * e}px, ${y0 + (y1 - y0) * e - Math.sin(e * Math.PI) * up}px) rotate(${side * e * 360}deg) scale(${(1 + (k - 1) * e) * (1 + 0.28 * Math.sin(e * Math.PI))})` }; });
  return im.animate(frames, { duration: Math.min(1000, 620 + far * 0.35), easing: "linear" }).finished.catch(() => {}).then(() => im.remove());
}
