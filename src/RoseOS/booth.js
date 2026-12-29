/** The photo booth of the first event: the machine, its print, and the drawings on the photos. Sizes are in pixels of the drawing. */
import { blob, box, HEARTY, rows } from "./kit.js";

const TINY = [".#.#.", "#####", "#####", ".###.", "..#.."];
const CHECK = (c, w, h) => { for (let y = 0; y < h; y += 6) for (let x = 0; x < w; x += 6) { const a = (x / 6) % 2, b = (y / 6) % 2; if (a || b) box(c, x, y, 6, 6, a && b ? "#f4668f" : "#ff8fb4"); } };
/** The paper of the print. foot: the height of the band for the date. */
export function paper(c, w, h, foot) {
  blob(c, 0, 0, w, h, 3, "#a81d52"); c.save(); c.beginPath(); c.rect(1, 1, w - 2, h - 2); c.clip(); box(c, 0, 0, w, h, "#ffb3cb"); CHECK(c, w, h); c.restore();
  blob(c, 5, h - foot - 1, w - 10, foot - 3, 3, "#a81d52"); blob(c, 6, h - foot, w - 12, foot - 5, 2, "#fff6ee");
}
/** Little drawings in two corners of a photo, away from the face. */
export function doodle(c, w, h, n) {
  const flip = n % 2, put = (l, a, b, tones, s = 1) => { const lw = l[0].length * s; c.save(); c.translate(Math.round(flip ? w - a - lw : a), b); c.scale(s, s); for (const [p, q] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) rows(c, p, q, l, Object.fromEntries(Object.keys(tones).map((k) => [k, "#fff"]))); rows(c, 0, 0, l, tones); c.restore(); };
  put(HEARTY, 3, h - 18, { "#": "#f4538a" }, 2); put(HEARTY, 19, h - 9, { "#": "#ff8fb3" }); put(TINY, w - 9, 4, { "#": "#f4538a" });
}
/** The front of the machine above the picture, with the slot at its lower edge. */
export function machine(c, w, h) {
  box(c, 0, 0, w, h, "#a81d52"); box(c, 0, 0, w, h - 5, "#e23a72"); box(c, 0, h - 17, w, 1, "#ff8fb3"); box(c, 0, h - 16, w, 11, "#c92a63"); blob(c, 8, h - 5, w - 16, 4, 2, "#5a0f2f"); box(c, 0, h - 1, w, 1, "#7a1a43");
}
/** The lamps. */
export function lamps(c, w) { const n = Math.round(w / 12), s = w / n; for (let i = 0; i < n; i++) { const x = Math.round((i + 0.5) * s) - 3; blob(c, x - 1, 0, 8, 8, 4, "#ffe08a66"); blob(c, x, 1, 6, 6, 3, "#fff0b8"); box(c, x + 1, 2, 2, 2, "#fff"); } }
