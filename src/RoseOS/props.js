/** The things the special days are shown in: a letter, a stage, a cloud over the hills. Sizes are in pixels of the drawing. */
import { blob, box, rows } from "./kit.js";
import { rose } from "./pixels.js";

const LINE = "#a81d52", TINY = [".#.#.", "#####", "#####", ".###.", "..#.."];
const slope = (w, dip) => (x) => Math.round(dip * (1 - Math.abs((x + 0.5) / w - 0.5) * 2));
export function dots(c, w, h, tint) { for (let y = 5, r = 0; y < h; y += 19, r++) for (let x = r % 2 ? 15 : 3; x < w; x += 25) rows(c, x, y, TINY, { "#": tint }); }
/** The envelope from behind, with its lining. */
export function inside(c, w, h) { blob(c, 0, 0, w, h, 4, LINE); blob(c, 1, 1, w - 2, h - 2, 3, "#e23a72"); }
/** The flap: up when open, down when closed. */
export function flap(c, w, h, open) { const f = slope(w, h - 1); for (let x = 1; x < w - 1; x++) { const d = f(x); if (open) { box(c, x, h - d - 1, 1, d + 1, LINE); box(c, x, h - d + 1, 1, Math.max(0, d - 1), (x + ((h - d) >> 9)) % 12 < 6 ? "#f4668f" : "#ff8fb4"); } else { box(c, x, 0, 1, d + 1, LINE); box(c, x, 1, 1, Math.max(0, d - 2), "#ff9dbd"); } } }
/** The pocket in front; its edge dips in the middle. */
export function pocket(c, w, h, dip) {
  const f = slope(w, dip); for (let x = 0; x < w; x++) { const d = f(x), e = x < 3 || x > w - 4 ? 3 - Math.min(x, w - 1 - x) : 0; box(c, x, d, 1, h - d - e, LINE); if (x && x < w - 1) box(c, x, d + 2, 1, h - d - 3 - e, "#ffc4d6"); if (x > 1 && x < w - 2) box(c, x, d + 2, 1, 1, "#fff"); }
  for (const d of [0, 1]) for (let i = 0; i < 34; i++) box(c, d ? w - 4 - i : 3 + i, h - 5 - Math.round(i * 0.72), 1, 1, "#ff8fb4"); box(c, 4, h - 3, w - 8, 1, "#ff9dbd");
}
/** A card with room for a photo. */
export function sheet2(c, w, h) { blob(c, 0, 0, w, h, 3, LINE); blob(c, 1, 1, w - 2, h - 2, 2, "#fff"); }

/* ---- the stage ---- */
const FOLD = ["#c92a5c", "#e23a72", "#f4538a", "#e23a72", "#c92a5c", "#a81d52"], fold = (c, x, y, h, i) => box(c, x, y, 1, h, FOLD[Math.floor(i / 2) % 6]);
export function curtain(c, w, h) { for (let x = 0; x < w; x++) fold(c, x, 0, h - 3 - (Math.floor(x / 2) % 6 > 3 ? 1 : 0), x); for (let x = 0; x < w; x += 2) box(c, x, h - 6, 1, 4, "#ffe08a"); box(c, 0, h - 8, w, 2, "#ffd56e"); }
export function valance(c, w, h) { const n = 5, s = w / n; for (let i = 0; i < n; i++) for (let x = Math.round(i * s); x < Math.round((i + 1) * s); x++) { const p = ((x + 0.5 - i * s) / s) * 2 - 1, d = Math.round(h - 14 + 10 * Math.sqrt(1 - p * p)); fold(c, x, 0, d, x); box(c, x, d, 1, 2, "#ffd56e"); if (x % 2) box(c, x, d + 2, 1, 2, "#ffe08a"); } for (let i = 1; i < n; i++) { const r = rose(6); c.drawImage(r, Math.round(i * s - r.width / 2), h - 20); } }
export function board(c, w, h) { box(c, 0, 0, w, h, LINE); box(c, 0, 1, w, 6, "#ffc4d6"); box(c, 0, 1, w, 1, "#fff"); box(c, 0, 8, w, h - 9, "#8f1d4b"); for (let x = 4; x < w - 3; x += 9) { box(c, x, 3, 3, 3, "#fff0b8"); box(c, x + 1, 3, 1, 1, "#fff"); } }

/* ---- the park behind the signpost ---- */
/** A rose hedge behind a white fence, all the way across, and the lawn in front of it. */
export function park(c, w, h) {
  const top = (x) => 7 + Math.round(3 * Math.sin(x / 9) + 2 * Math.sin(x / 4.1 + 1)), lawn = h - 36, r = [rose(6), rose(5)];
  for (let x = 0; x < w; x++) { const y = top(x); box(c, x, y, 1, lawn - y, "#5da57e"); box(c, x, y + 1, 1, lawn - y, "#8fcda3"); box(c, x, y + 1, 1, 2, "#b9e6c3"); box(c, x, y + 24, 1, lawn - y - 24, "#79bb92"); }
  for (let y = 12, j = 0; y < lawn - 4; y += 7, j++) for (let x = (j % 2) * 6 + 2; x < w; x += 12) { box(c, x, y, 3, 1, "#b9e6c3"); box(c, x + 5, y + 3, 3, 1, "#6db388"); }
  for (let x = 5, i = 0; x < w + 8; x += 17, i++) { const f = r[i % 2], y = i % 2 ? 26 : 15; c.drawImage(f, x - (f.width >> 1), y - (f.height >> 1)); }
  const f = lawn - 25; for (const y of [f + 7, f + 17]) { box(c, 0, y, w, 5, "#f0a3bd"); box(c, 0, y + 1, w, 3, "#fff"); }
  for (let x = -3; x < w; x += 13) { rows(c, x, f, ["..###..", ".#ooo#.", "#ooooo#"], { "#": "#f0a3bd", o: "#fff" }); box(c, x, f + 3, 7, 24, "#f0a3bd"); box(c, x + 1, f + 3, 5, 23, "#fff"); box(c, x + 5, f + 3, 1, 23, "#ffe1ea"); }
  box(c, 0, lawn, w, h, "#bfe5c4"); box(c, 0, lawn, w, 2, "#8fcda3"); for (let y = lawn + 7, j = 0; y < h; y += 8, j++) for (let x = (j % 2) * 11 + 4; x < w; x += 22) { box(c, x, y, 1, 2, "#8fcda3"); box(c, x + 2, y - 1, 1, 3, "#8fcda3"); box(c, x + 4, y, 1, 2, "#8fcda3"); }
}
/** The post; it stands in the grass. */
export function post(c, w, h) {
  const x = (w >> 1) - 4; blob(c, x - 6, h - 5, 20, 5, 2, "#8fcda3"); box(c, x, 0, 8, h - 2, LINE); box(c, x + 1, 1, 6, h - 3, "#ffa9c4"); box(c, x + 1, 1, 2, h - 3, "#ffd3e0"); for (const [a, k] of [[-4, 4], [-2, 6], [1, 4], [4, 5], [7, 4], [9, 6], [11, 3]]) box(c, x + a, h - k, 1, k, "#5da57e");
}
/** The edge of the sticker table in the picture to share. */
export function scallop(c, y, w, h, fill, edge = "#ff8fb4") { const n = 13, s = w / n; for (const [d, f] of [[-1, edge], [0, fill]]) for (let i = 0; i < n; i++) { const a = Math.round(i * s), z = Math.round((i + 1) * s); blob(c, a, y - 6 + d, z - a, 14, 6, f); } box(c, 0, y, w, h, fill); for (let i = 0; i < n; i++) box(c, Math.round((i + 0.5) * s) - 1, y - 2, 2, 2, edge); }
/** Hardly seen hearts on the table. */
export function dots2(c, y, w, h) { for (let b = y, r = 0; b < h - 8; b += 16, r++) for (let x = r % 2 ? 14 : 4; x < w; x += 22) rows(c, x, b, TINY, { "#": "#ffe3ea" }); }
