/** The sweet jar that collects the stickers of the year. Sizes are in pixels of the drawing. */
import { blob, box, HEARTY, rows } from "./kit.js";
import { rose, sprites } from "./pixels.js";

const LINE = "#a81d52", TINY = [".#.#.", "#####", "#####", ".###.", "..#.."];
/** A cloth with small checks. */
const check = (c, x, y, w, h, base, one, two, s = 4) => { box(c, x, y, w, h, base); for (let j = 0; j * s < h; j++) for (let i = 0; i * s < w; i++) { const a = i % 2, b = j % 2; if (a || b) box(c, x + i * s, y + j * s, Math.min(s, w - i * s), Math.min(s, h - j * s), a && b ? two : one); } };

/** The wall: hearts that are hardly seen. */
export function hearts(c, w, h) { for (let y = 6, r = 0; y < h; y += 17, r++) for (let x = r % 2 ? 14 : 2; x < w; x += 24) rows(c, x, y, TINY, { "#": "#f8749d" }); }
/** The lace below the photo. */
export function lace(c, w) {
  const n = Math.round(w / 13), s = w / n; for (const [d, f] of [[3, "#d93d73"], [0, "#fff"]]) for (let i = 0; i < n; i++) { const a = Math.round(i * s), z = Math.round((i + 1) * s); blob(c, a, -8 + d, z - a, 16, 6, f); }
  box(c, 0, 0, w, 3, "#fff"); box(c, 0, 0, w, 1, "#ffb3cb"); for (let i = 0; i < n; i++) { const x = Math.round((i + 0.5) * s); box(c, x - 1, 3, 2, 2, "#ff8fb4"); box(c, x - 4, 2, 1, 1, "#ffb3cb"); box(c, x + 3, 2, 1, 1, "#ffb3cb"); }
}
/** How big n stickers can be in a jar w wide with room for them. */
export const fill = (n, w, room) => [2, 1.75, 1.5, 1.3, 1.15, 1, 0.9, 0.82, 0.76, 0.7, 0.64].find((s) => { const per = Math.floor(w / (34 * s)); return 34 * s + (Math.ceil(n / Math.max(1, per - 0.5)) - 1) * 30 * s <= room; }) || 0.58;

export function glass(c, w, h) {
  blob(c, 2, h - 6, w - 4, 9, 4, "#c22f66"); blob(c, 12, 0, w - 24, 16, 4, LINE); blob(c, 13, 1, w - 26, 16, 3, "#ffdce7"); blob(c, 0, 7, w, h - 7, 15, LINE); blob(c, 1, 8, w - 2, h - 9, 14, "#fff"); blob(c, 3, 10, w - 6, h - 13, 12, "#ffc9da"); blob(c, 3, 10, w - 6, h - 17, 12, "#ffdbe6");
}
/** What lies in front of the stickers: light on the glass, and the ribbon. */
export function shine(c, w, h) {
  c.globalAlpha = 0.8; blob(c, 7, 30, 4, h - 56, 2, "#fff"); box(c, 7, h - 22, 4, 4, "#fff"); box(c, w - 10, h - 34, 2, 14, "#fff"); c.globalAlpha = 1;
  c.save(); c.translate(0, 8); box(c, 1, 9, w - 2, 7, LINE); box(c, 1, 10, w - 2, 5, "#f4538a"); box(c, 1, 10, w - 2, 1, "#ff9dbd"); const m = Math.round(w / 2), { leafR } = sprites(), r = rose(10);
  for (const d of [-1, 1]) { blob(c, m + (d > 0 ? 6 : -26), 4, 20, 16, 6, LINE); blob(c, m + (d > 0 ? 7 : -25), 5, 18, 14, 5, "#f4538a"); blob(c, m + (d > 0 ? 13 : -21), 9, 8, 6, 3, "#c92a63"); for (let i = 0; i < 15; i++) { box(c, m + d * (5 + (i >> 1)) - 3, 14 + i, 7, 1, LINE); box(c, m + d * (5 + (i >> 1)) - 2, 14 + i, 5, 1, i > 11 ? "#c92a63" : "#f4538a"); } c.save(); c.translate(m, 12); c.scale(d, 1); c.rotate(0.5); c.scale(1.3, 1.3); c.drawImage(leafR, 5, -leafR.height / 2); c.restore(); }
  c.drawImage(r, Math.round(m - r.width / 2), Math.round(12 - r.height / 2)); c.restore();
}
/** The cloth over the jar. */
export function lid(c, w, h) {
  const n = 9, s = (w - 4) / n; blob(c, 6, 0, w - 12, h, 6, LINE); for (let i = 0; i < n; i++) { const a = Math.round(2 + i * s), z = Math.round(2 + (i + 1) * s); blob(c, a - 1, h - 13, z - a + 2, 13, 5, LINE); }
  c.save(); c.beginPath(); for (let y = 1; y < 7; y++) c.rect(7 + Math.max(0, 5 - y), y, w - 14 - 2 * Math.max(0, 5 - y), 1); c.rect(7, 7, w - 14, h - 13); for (let i = 0; i < n; i++) { const a = Math.round(2 + i * s), z = Math.round(2 + (i + 1) * s); c.rect(a, h - 12, z - a, 8); c.rect(a + 1, h - 4, z - a - 2, 1); c.rect(a + 3, h - 3, z - a - 6, 1); } c.clip(); check(c, 0, 0, w, h, "#fff", "#ffc0d3", "#f4668f"); c.restore();
  rows(c, Math.round(w / 2) - 3, 5, HEARTY, { "#": LINE });
}
/** The table under the jar. */
export function table(c, w, h) { check(c, 0, 0, w, h, "#ffe3ec", "#ff9dbd", "#e23a72", 6); box(c, 0, 0, w, 1, LINE); box(c, 0, 1, w, 1, "#fff"); }
