/** The bunny in a basket that hangs on the stickers of the year. Sizes are in pixels of the drawing. */
import { blob, box, heart } from "./kit.js";
import { rose, sprites } from "./pixels.js";

/** Where the stickers float: rows that take turns in length, so that nothing touches. edge: the rim of the basket. */
export function float(n, w, h) {
  const edge = h - 25, room = edge - 71; let top = null;
  for (let long = 1; long < 8; long++) for (const first of [0, 1]) { const sizes = []; let sum = 0; while (sum < n) { const c = Math.max(1, long - ((sizes.length + first) % 2)); sizes.push(c); sum += c; } const p = Math.min((w - 10) / long, room / (1 + (sizes.length - 1) * 0.88), 72) - (sum - n) * 0.15; if (!top || p >= top.p) top = { p, sizes, over: sum - n }; }
  const { sizes, over } = top, p = top.p + over * 0.15; for (let i = 0, end = 0; i < over; i++) { const j = end ? sizes.length - 1 : 0; if (sizes[j] > 1) sizes[j]--; else sizes[0]--; end = 1 - end; }
  const live = sizes.filter(Boolean), step = p * 0.88, tall = step * (live.length - 1), y0 = p / 2 + Math.max(0, (room - tall - p) / 2), spots = [];
  live.forEach((c, r) => { for (let i = 0; i < c; i++) spots.push({ x: Math.round(w / 2 + (i - (c - 1) / 2) * p), y: Math.round(y0 + r * step), low: r >= live.length - 2 || i === 0 || i === c - 1 }); });
  return { spots, s: Math.min(1.7, p / 34), edge };
}
/** The strings, behind the stickers and the bunny. */
export function strings(c, w, h, { spots, edge, s }) {
  spots.forEach((p) => { if (!p.low) return; const x1 = w / 2 + Math.max(-28, Math.min(28, (p.x - w / 2) * 0.42)), y0 = p.y + 12 * s, n = Math.ceil(edge + 2 - y0); for (let i = 0; i <= n; i++) { const t = i / n; box(c, Math.round(p.x + (x1 - p.x) * t + Math.sin(t * Math.PI) * (p.x - w / 2) * 0.06), Math.round(y0 + i), 1, 1, "#d9799b"); } });
}
/** The basket. */
export function basket(c, w, h, { edge }) {
  const x = Math.round(w / 2) - 33, y = edge, line = "#a8522a", { leafR } = sprites();
  blob(c, x + 2, y, 62, 25, 8, line); blob(c, x + 3, y, 60, 24, 7, "#f7b27c"); for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) { box(c, x + 5 + i * 6.4 + (j % 2) * 3 | 0, y + 5 + j * 5, 4, 3, "#ffcf9f"); box(c, x + 5 + i * 6.4 + (j % 2) * 3 | 0, y + 8 + j * 5, 4, 1, "#dd8a55"); }
  blob(c, x - 1, y - 1, 68, 7, 3, line); blob(c, x, y, 66, 5, 2, "#ffcf9f"); box(c, x + 2, y + 1, 62, 1, "#ffe6c8");
  for (const [a, b, r] of [[-15, 9, 5], [15, 9, 5], [0, 12, 7]]) { for (const d of [-1, 1]) { c.save(); c.translate(w / 2 + a, y + b); c.scale(d * 1.3, 1.3); c.rotate(0.3); c.drawImage(leafR, 2, -leafR.height / 2); c.restore(); } const f = rose(r); c.drawImage(f, Math.round(w / 2 + a - f.width / 2), Math.round(y + b - f.height / 2)); }
  heart(c, x + 5, y + 14, "#fff6ee"); heart(c, x + 54, y + 14, "#fff6ee");
}
export function cloud(c, w, h) { for (const [f, d] of [["#ffc0ac", 2], ["#fff8f2", 0]]) { blob(c, 0, h - 11 + d, w, 9, 4, f); blob(c, w * 0.16 | 0, h - 18 + d, w * 0.4 | 0, 15, 7, f); blob(c, w * 0.42 | 0, h - 23 + d, w * 0.36 | 0, 20, 9, f); } }
