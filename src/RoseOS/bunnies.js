/** The bunnies of the recap. Each part is a small pixel picture with its own light and shade; the parts turn and glide between pixels, so that the movement stays smooth. */
import { blob, box, edged, HEARTY, INK, K, rows } from "./kit.js";
import { canvas } from "./paint.js";
import { rose, sprites } from "./pixels.js";

/** For each bunny its canvas and the point it stands on: width, height, x, y. */
export const ROOM = { pilot: [104, 100, 52, 86], bye: [120, 120, 66, 112] };
const FUR = { white: ["#fff", "#ffeaf1", "#ffd0de", "#ffa9c4"], pink: ["#ffdbe6", "#ffc4d6", "#ff9fbe", "#f4668f"], cream: ["#fff3df", "#fbe3c6", "#efc59f", "#ffb59c"], lilac: ["#f1eafd", "#ded2f8", "#c2adef", "#ffa9c4"] };
const made = {}, once = (key, f) => (made[key] ||= f());
/** A round shape with a line around it and the light from the upper left. Where two shades meet, their pixels mix. */
const round = (w, h, [a, b, d], { n = 2.4, from = 0.44, line = K } = {}) => once(["round", w, h, a, n, from, line].join(), () => {
  const [cv, c] = canvas(w, h), inn = (x, y) => Math.abs((x + 0.5 - w / 2) / (w / 2)) ** n + Math.abs((y + 0.5 - h / 2) / (h / 2)) ** n <= 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!inn(x, y)) continue; if (!inn(x - 1, y) || !inn(x + 1, y) || !inn(x, y - 1) || !inn(x, y + 1)) { box(c, x, y, 1, 1, line); continue; } const l = ((x + 0.5) / w - 0.5) * 0.7 + ((y + 0.5) / h - 0.5) * 1.5 + ((x + y) % 2 ? 0.035 : -0.035); box(c, x, y, 1, 1, l > from + 0.24 ? d : l > from ? b : a); }
  return cv;
});
const put = (c, cv, x, y, turn = 0, ox = cv.width / 2, oy = cv.height / 2) => { c.save(); c.translate(x, y); if (turn) c.rotate(turn); c.drawImage(cv, -Math.round(ox), -Math.round(oy)); c.restore(); };
/** An ear, held at its foot. behind: seen from the back. */
const ear = (fur, w = 13, h = 34, behind = false) => once(["ear", fur[0], w, h, behind].join(), () => {
  const [cv, c] = canvas(w, h); c.drawImage(round(w, h, fur, { n: 2.2, from: 0.5 }), 0, 0); if (behind) { box(c, w >> 1, 6, 1, h - 16, fur[1]); return cv; }
  const g = w - 8; blob(c, 4, 5, g, h - 11, g / 2, fur[3]); box(c, 4, 9, 1, h - 20, "#ff8fb3"); box(c, 4 + g - 1, 9, 1, h - 20, "#ffc4d6"); return cv;
});
const paw = (fur) => once(`paw${fur[0]}`, () => { const [cv, c] = canvas(15, 12); c.drawImage(round(15, 12, fur, { n: 2.6 }), 0, 0); for (const x of [5, 9]) box(c, x, 6, 1, 4, fur[2]); return cv; });
/** An arm with its paw, held at the shoulder and hanging down. */
const arm = (fur) => once(`arm${fur[0]}`, () => { const [cv, c] = canvas(13, 25); c.drawImage(round(11, 22, fur, { n: 2.6, from: 0.6 }), 1, 0); c.drawImage(round(13, 12, fur, { n: 2.4, from: 0.6 }), 0, 13); box(c, 2, 11, 9, 5, fur[0]); box(c, 10, 11, 1, 4, fur[1]); for (const x of [4, 8]) box(c, x, 20, 1, 3, fur[2]); return cv; });
const foot = (fur) => once(`foot${fur[0]}`, () => { const [cv, c] = canvas(18, 13); c.drawImage(round(18, 13, fur, { n: 2.5 }), 0, 0); blob(c, 6, 6, 6, 4, 2, fur[3]); for (const x of [4, 8, 12]) box(c, x, 3, 2, 2, fur[3]); return cv; });
/** The head without its face: round cheeks, and a tuft on top. */
const head = (fur) => once(`head${fur[0]}`, () => { const [cv, c] = canvas(48, 45); c.drawImage(round(48, 42, fur, { n: 2.35, from: 0.47 }), 0, 3); box(c, 20, 1, 9, 5, fur[0]); rows(c, 19, 0, ["..#...##..", ".#.#.#..#.", "#...#....#"], { "#": K }); for (const [x, y] of [[4, 29], [5, 31], [43, 27], [42, 29]]) box(c, x, y, 2, 1, fur[2]); return cv; });
const bow = (f = "#f4538a", lit = "#ff8fb3", low = "#d12f69") => once(`bow${f}`, () => { const [cv, c] = canvas(27, 16); for (const s of [0, 1]) { c.save(); if (s) { c.translate(27, 0); c.scale(-1, 1); } edged(c, 4, 8, 6, 8, 2, low); edged(c, 0, 0, 13, 11, 4, f); box(c, 3, 2, 6, 1, lit); box(c, 2, 3, 2, 3, lit); box(c, 7, 5, 5, 1, low); box(c, 3, 8, 8, 1, low); c.restore(); } edged(c, 10, 2, 7, 8, 3, lit); box(c, 12, 4, 2, 1, "#fff"); return cv; });
const wing = (c, x, y, a) => { const { leafR } = sprites(); put(c, leafR, x, y, a, 2); };
/** The rose on the ear, with two leaves. */
const bloom = (c, x, y, r = 8) => { wing(c, x + 4, y + 4, 0.5); wing(c, x + 3, y - 5, -0.7); const f = rose(r); put(c, f, x, y); };

const EYE = [".###.", "#oo##", "#oo##", "#####", "####p", "###p#", ".###."], GLAD = ["..#..", ".###.", "##.##", "#...#"], SHUT = ["#...#", ".###."];
const face = (c, mood, [lx, ly]) => {
  for (const s of [-11, 11]) { const x = s + lx - 2, y = ly; if (mood === "glad") rows(c, x, y - 1, GLAD, { "#": INK }); else if (mood === "shut") rows(c, x, y + 1, SHUT, { "#": INK }); else rows(c, x, y - 3, EYE, { "#": INK, o: "#fff", p: "#b4517c" }); }
  for (const s of [-1, 1]) { const x = s * 17 + lx * 0.8; blob(c, x - 4, ly + 5, 8, 4, 2, "#ffc0d3"); box(c, x - 2, ly + 6, 4, 2, "#ff9fbe"); }
  const x = lx * 1.15, y = ly * 1.15 + 3; rows(c, x - 1.5, y, ["nnn", ".n."], { n: "#f4538a" }); if (mood === "glad") { rows(c, x - 3.5, y + 2, ["#..#..#", ".#####.", "..ttt..", "..ttt..", "...t..."], { "#": K, t: "#ff7fa6" }); } else rows(c, x - 3.5, y + 2, ["#..#..#", ".##.##."], { "#": K });
};
/** When it blinks: two quick ones now and then. */
const blinks = (t) => { const a = t % 3.9; return (a > 2.4 && a < 2.52) || (a > 2.68 && a < 2.78); };
/** A greeting that comes and goes: 1 while it waves, and it settles in between. */
const greets = (t, every = 3.6, long = 2.3) => { const a = t % every, s = (v) => { const x = Math.max(0, Math.min(1, v)); return x * x * (3 - 2 * x); }; return s(a / 0.35) * (1 - s((a - long) / 0.45)); };
const half = (v) => Math.round(v * 2) / 2;

/** The right paw of the pilot: on the rim while it rests; it lets go, comes up with its arm behind it, and waves. */
const grip = (c, f, hi, wave) => {
  if (hi < 0.08) { put(c, paw(f), 23, 1 - hi * 40); return; } const x = 23 + hi * 6 + wave * 14, y = -2 - hi * 25; c.save(); c.beginPath(); c.rect(-60, -100, 120, 101); c.clip(); put(c, arm(f), x, y, Math.atan2(x - 15, 6 - y) + Math.PI, 6, 19); c.restore();
};

const KINDS = {
  /** The pilot of the balloon behind the rim of the basket, which is at 0. It looks at the sticker that has just come. */
  pilot(c, t, look) {
    const f = FUR.white, hi = greets(t), sway = Math.sin(t * 1.4) * 0.03, up = half(Math.sin(t * 2.8) * 0.8), wave = Math.sin(t * 9) * 0.24 * hi;
    c.save(); c.beginPath(); c.rect(-60, -100, 120, 100); c.clip(); c.translate(0, up); c.rotate(sway);
    for (let i = 0; i < 25; i++) { const a = i / 24, y = half(-11 - a * 5 + Math.sin(i / 3.4 - t * 6) * 2.4 * a), x = -14 - i; box(c, x, y, 1, 9, K); box(c, x, y + 1, 1, 7, i === 24 ? K : i % 8 > 5 ? "#fff" : "#f4538a"); if (i < 24 && i % 8 < 6) box(c, x, y + 6, 1, 2, "#d12f69"); }
    put(c, round(34, 30, f), 0, 4); put(c, ear(f), -12, -39, -0.2 + Math.sin(t * 1.4 - 0.7) * 0.05, 6, 31); put(c, ear(f), 12, -39, 0.22 + Math.sin(t * 1.4 - 1) * 0.06 + wave * 0.12, 6, 31);
    edged(c, -17, -9, 34, 10, 4, "#f4538a"); box(c, -14, -3, 28, 2, "#d12f69"); for (const x of [-10, 2, 13]) box(c, x - 1, -8, 2, 8, "#fff");
    c.save(); c.translate(0, -26); c.rotate(Math.sin(t * 1.4 - 0.4) * 0.025 + look[0] * 0.012); put(c, head(f), 0, 0); face(c, hi > 0.5 && !look[2] ? "glad" : blinks(t) ? "shut" : "open", [look[0], 3 + look[1]]);
    box(c, -21, -12, 42, 3, "#a8522a"); box(c, -21, -12, 42, 1, "#d98a52"); for (const s of [-1, 1]) { const x = s < 0 ? -16 : 1; edged(c, x, -17, 15, 12, 5, "#ffd56e", "#8a4210"); blob(c, x + 2, -15, 11, 8, 3, "#a9d6f8"); blob(c, x + 2, -15, 11, 5, 3, "#d4edff"); const g = (t * 5) % 26; if (g < 9) { box(c, x + 2 + g, -14, 2, 3, "#fff"); box(c, x + 1 + g, -11, 2, 3, "#fff"); } box(c, x + 4, -14, 2, 2, "#fff"); }
    bloom(c, 19, -17, 7); c.restore();
    c.restore(); put(c, paw(f), -23, 1); grip(c, f, hi, wave);
  },
  /** Says good-bye next to its suitcase; it stands at 0. */
  bye(c, t) {
    const f = FUR.white, hi = greets(t + 0.6, 4.4, 3.2), b = Math.sin(t * 2.6), up = half(b * 0.7), wave = Math.sin(t * 8.5) * 0.3 * hi, lean = Math.sin(t * 1.3) * 0.022;
    c.globalAlpha = 0.22; blob(c, -52, -4, 82, 7, 3, K); c.globalAlpha = 1; put(c, bag(), -37, 0, 0, 16, 32);
    put(c, foot(f), -10, -5); put(c, foot(f), 10, -5); c.save(); c.rotate(lean); put(c, round(35, 34 + (b > 0.3 ? 1 : 0), f, { from: 0.5 }), 0, 0, 0, 17, 38 + (b > 0.3 ? 1 : 0)); c.translate(0, -up);
    put(c, arm(f), -14, -28, 0.55 + b * 0.02, 6, 4);
    c.translate(0, -52); c.rotate(Math.sin(t * 1.3 - 0.5) * 0.045); put(c, ear(f), -12, -14, -0.18 + Math.sin(t * 1.3 - 1) * 0.07 - wave * 0.08, 6, 31); put(c, ear(f), 12, -14, 0.24 + Math.sin(t * 1.3 - 1.3) * 0.08 + wave * 0.14, 6, 31); put(c, head(f), 0, 0); face(c, hi > 0.5 ? "glad" : blinks(t) ? "shut" : "open", [0, 3]); bloom(c, 17, -17, 8); put(c, bow(), 0, 22); c.restore();
    c.save(); c.rotate(lean); c.translate(0, -up); put(c, arm(f), 16, -28, -0.45 - 2.05 * hi + wave, 6, 4); c.restore();
  },
};
/** The suitcase: straps with buckles, corners, and a heart on it. */
const bag = () => once("bag", () => {
  const [cv, c] = canvas(33, 33), line = "#8a4210"; edged(c, 10, 0, 13, 9, 4, "#ffc9da", line); c.clearRect(13, 3, 7, 5); edged(c, 0, 6, 33, 25, 4, "#ffd98a", line); blob(c, 2, 22, 29, 8, 3, "#f5bd63"); box(c, 3, 8, 26, 1, "#fff0c8"); box(c, 1, 17, 31, 1, "#e0a04a");
  for (const x of [5, 24]) { box(c, x, 7, 4, 23, "#c26a3a"); box(c, x, 7, 1, 23, "#e09560"); edged(c, x - 1, 14, 6, 6, 1, "#ffeeb8", line); } for (const x of [3, 25]) { box(c, x, 31, 5, 2, line); } rows(c, 13, 20, HEARTY, { "#": "#f4538a" }); box(c, 14, 21, 1, 1, "#fff"); return cv;
});
/** Draw a bunny at the time t, in seconds. look: where its eyes go, and 1 while there is something to see. */
export function friend(c, kind, t, look) { const [w, h, x, y] = ROOM[kind]; c.clearRect(0, 0, w, h); c.save(); c.imageSmoothingEnabled = false; c.translate(x, y); KINDS[kind](c, t, look); c.restore(); }

/** One of the crowd, from behind. */
export function crowd(c, w, h, i) {
  const n = i % 4, f = FUR[["white", "pink", "cream", "lilac"][n]], hang = n === 2; if (!hang) { put(c, ear(f, 13, 32, true), 22, 26, -0.18, 6, 28); put(c, ear(f, 13, 32, true), 42, 26, 0.2, 6, 28); }
  put(c, round(50, 44, f, { n: 2.6, from: 0.5 }), 32, 78); put(c, head(f), 32, 40); if (hang) for (const d of [-1, 1]) put(c, ear(f, 13, 34, true), 32 + d * 17, 26, d < 0 ? 3.5 : -3.5, 6, 31);
  for (const [x, y] of [[26, 34], [36, 38], [29, 47], [40, 49]]) rows(c, x, y, ["#.#", ".#."], { "#": f[2] }); if (n === 1) put(c, bow("#fff", "#fff", "#ffd0de"), 32, 58); else if (n === 3) put(c, bow(), 32, 58); else bloom(c, n ? 20 : 43, 25, 6);
}
/** A light stick in a paw. */
export function stick(c, w, h, tint) { for (const [a, d] of [[0.16, 0], [0.24, 2]]) { c.globalAlpha = a; blob(c, d, d, 18 - d * 2, 27 - d * 2, 8 - d, tint); } c.globalAlpha = 1; edged(c, 5, 3, 8, 21, 4, tint, "#fff"); box(c, 7, 6, 2, 12, "#fff"); box(c, 10, 8, 1, 12, "#ffffff88"); edged(c, 5, 22, 8, 12, 2, "#fff", K); box(c, 6, 24, 6, 1, "#ffa9c4"); put(c, paw(FUR.white), 9, 31); }
