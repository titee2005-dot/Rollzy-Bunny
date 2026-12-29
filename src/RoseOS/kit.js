/** Pixel drawing shared by the whole inside page: shapes with an outline, shades and small patterns. */
export const K = "#b8275c", INK = "#6d1f3f";
export const box = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
/** A filled shape with round pixel corners. */
export function blob(c, x, y, w, h, r, fill) { c.fillStyle = fill; for (let j = 0; j < h; j++) { const d = Math.max(r - j - .5, r - (h - j) + .5, 0), cut = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0; c.fillRect(x + cut, y + j, w - cut * 2, 1); } }
export const edged = (c, x, y, w, h, r, fill, line = K) => { blob(c, x, y, w, h, r, line); blob(c, x + 1, y + 1, w - 2, h - 2, Math.max(1, r - 1), fill); };
/** Any shape, given as a test per pixel, with a lit upper left, a shaded lower right and an outline. */
export function solid(c, test, f, hi, lo, line = K, deep = 2) { for (let y = -1; y < 36; y++) for (let x = -1; x < 36; x++) { if (test(x, y)) { const up = !test(x, y - 1) || !test(x - 1, y), dn = !test(x, y + deep) || !test(x + deep - 1, y + 1); box(c, x, y, 1, 1, dn ? lo : up ? hi : f); } else if (line && (test(x + 1, y) || test(x - 1, y) || test(x, y + 1) || test(x, y - 1))) box(c, x, y, 1, 1, line); } }
export const oval = (a, b, r, s = r) => (x, y) => ((x - a) / (r + .35)) ** 2 + ((y - b) / (s + .35)) ** 2 <= 1, rect = (a, b, w, h) => (x, y) => x >= a && x < a + w && y >= b && y < b + h, taper = (y0, y1, a0, b0, a1, b1) => (x, y) => { if (y < y0 || y > y1) return false; const t = (y - y0) / (y1 - y0); return x >= Math.round(a0 + (a1 - a0) * t) && x <= Math.round(b0 + (b1 - b0) * t); };
export const both = (...t) => (x, y) => t.some((f) => f(x, y)), and = (...t) => (x, y) => t.every((f) => f(x, y));
export const PINK = ["#ff9dbd", "#ffd0df", "#f27ba4"], WHITE = ["#ffffff", "#ffffff", "#ffdce7"], GOLD = ["#ffd56e", "#fff0b8", "#f0a63f"], MINT = ["#a5d79a", "#d3f0c6", "#79b87a"], BLUE = ["#9fcff5", "#d8eefe", "#6fa9de"], LILAC = ["#c3aef0", "#e5dbfd", "#9c82d6"], RED = ["#ff8a78", "#ffc0b0", "#e2604f"], HOT = ["#f4538a", "#ff8fb3", "#c92a63"];
/** Rows of letters, painted with a colour for each letter. */
export const rows = (c, x, y, list, tones) => list.forEach((s, j) => [...s].forEach((p, i) => tones[p] && box(c, x + i, y + j, 1, 1, tones[p])));
export const HEARTY = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];
export const heart = (c, x, y, f = "#f4538a") => { rows(c, x, y, HEARTY, { "#": f }); box(c, x + 1, y + 1, 1, 1, "#fff"); };
