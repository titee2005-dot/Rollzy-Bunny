/** The furniture of the bunny's room. Every size here is in pixels of the drawing, never in pixels of the screen. */
import { blob, box, edged, HEARTY, INK, K, rows } from "./kit.js";
import { canvas } from "./paint.js";
import { rose, sprites } from "./pixels.js";

/** The colours of a page. line: outlines, on: the chosen tab, frame: light, main and shade of a photo frame. */
const tone = (wall, stripe, floor, tile, frame, line, on) => ({ wall, stripe, floor, tile, frame, line, on });
const ROSE = tone("#ffeaf1", "#ffe1eb", "#ffd0de", "#ffc3d5", ["#ffd8e4", "#ffabc6", "#f27ba4"], K, "#d92f66");
export const TONES = [ROSE, ROSE,
  tone("#fff5dc", "#ffefcb", "#ffe3a6", "#ffd98c", ["#fff3cf", "#ffd97e", "#eeb04a"], "#9c5714", "#a8621b"),
  tone("#eaf5ff", "#dceeff", "#c6e1fa", "#b3d5f5", ["#e2f1ff", "#a9d2f5", "#74aee3"], "#2c6399", "#3672ab"),
  tone("#f3edff", "#ebe2ff", "#dccffa", "#cfbff5", ["#f0e8ff", "#c9b6f5", "#a58ce0"], "#6a4bb0", "#7a58c4"),
  tone("#fff1e9", "#ffe7db", "#ffd9c8", "#ffcab5", ["#ffece2", "#ffc4aa", "#ee9774"], "#a5492e", "#c65f41")];

/** Tiles that grow towards the front. They only lighten the floor, so its colour can change softly. */
export function tiles(c, w, h) { for (let y = 0, s = 6, i = 0; y < h; y += s, s += 3, i++) for (let x = -20 - (i % 2) * 14; x < w; x += 28) box(c, x, y, 14, s, "#ffffff4d"); }
export function room(c, w, h, floor, t) {
  box(c, 0, 0, w, h, t.wall); for (let x = -4; x < w; x += 22) box(c, x, 0, 11, floor, t.stripe);
  box(c, 0, floor - 5, w, 4, "#fff"); box(c, 0, floor - 1, w, 1, t.frame[1]); box(c, 0, floor, w, h - floor, t.tile); c.save(); c.translate(0, floor); tiles(c, w, h - floor); c.restore();
}

/** A white panel with an outline and a soft step below. */
export function panel(c, w, h, line = K, shade = "#ffc3d5", r = 7) { if (shade) blob(c, 1, 3, w, h, r, shade); edged(c, 0, 0, w, h, r, "#fff", line); }
/** A small white key. */
export function key(c, w, h, line, shade) { edged(c, 0, 0, w, h, 4, shade, line); blob(c, 1, 1, w - 2, h - 3, 3, "#fff"); }
/** The one hot button of a page. */
export function hot(c, w, h) { blob(c, 0, 0, w, h, 4, K); blob(c, 1, 1, w - 2, h - 2, 3, "#a81d52"); blob(c, 1, 1, w - 2, h - 5, 3, "#e23a72"); box(c, 4, 2, w - 8, 1, "#ff8fb3"); }
export const slab = (c, w, h, fill, r = 5) => blob(c, 0, 0, w, h, r, fill);

/** What the bunny says. tail: the side it points to, l, r, u or d. */
export function bubble(c, w, h, tail, shade = "#ffc3d5", line = K) {
  panel(c, w, h, line, shade, 8); const m = h >> 1, a = (w >> 1) - 5;
  if (tail === "l" || tail === "r") { c.save(); if (tail === "r") { c.translate(w - 1, 0); c.scale(-1, 1); } for (let i = 1; i < 9; i++) { box(c, -i, m - 1 + i, 1, 10 - i, line); if (i < 8) box(c, -i, m + i, 1, 8 - i, "#fff"); } box(c, 0, m, 1, 8, "#fff"); c.restore(); }
  if (tail === "u") for (let i = 0; i < 6; i++) { box(c, a + i, -i, 11 - 2 * i, 1, line); if (i < 5) box(c, a + i + 1, -i, 9 - 2 * i, 1, "#fff"); }
  if (tail === "d") for (let i = 0; i < 6; i++) { box(c, a + i, h - 1 + i, 11 - 2 * i, 1, line); if (i < 5) box(c, a + i + 1, h - 1 + i, 9 - 2 * i, 1, "#fff"); }
}

/** A photo frame. b: thickness, chin: the part below the photo that holds the words. The photo goes over the middle: hole(). */
export function frame(c, w, h, chin, on, { frame: [f1, f2, f3], line, tile }, b = 5) {
  blob(c, 2, 3, w, h, 6, tile); edged(c, 0, 0, w, h, 6, on ? f3 : f2, on ? line : f3); blob(c, 1, 1, w - 2, h - 4, 5, on ? f1 : "#fff"); blob(c, 2, 2, w - 4, h - 5, 4, on ? f2 : f1); box(c, b - 1, b - 1, w - 2 * b + 2, h - 2 * b - chin + 2, on ? line : f3);
}
export const hole = (w, h, chin, b = 5) => [b, b, w - 2 * b, h - 2 * b - chin];
/** The clip that holds a photo on its cord. */
export function peg(c, line, tint) { edged(c, 0, 0, 7, 13, 2, "#fff", line); box(c, 1, 5, 5, 1, line); box(c, 2, 2, 3, 2, tint); }
/** The heart to tap on an event. */
export function like(c, tint, edge) { edged(c, 0, 0, 23, 23, 11, "#fff", edge); rows(c, 7, 8, [".##...##.", "####.####", "#########", "#########", ".#######.", "..#####..", "...###...", "....#...."], { "#": tint }); }
export function roses(c, x, y, big = 9) {
  const r = rose(big), s = rose(6), { leafR } = sprites(); c.save(); c.translate(x, y); c.drawImage(leafR, 6, -9); c.scale(-1, 1); c.drawImage(leafR, 5, -9); c.restore();
  c.drawImage(s, x + 9 - (s.width >> 1), y + 3 - (s.height >> 1)); c.drawImage(r, x - (r.width >> 1), y - (r.height >> 1));
}
const FLOWER = ["....KKKKK....", "..KKlpppmKK..", ".KwkplllpklK.", "KwlkplpmpkmmK", "KllkpmppmkmmK", "KlllkkkkkmmmK", "KllllmmmmmmdK", ".KllmmmmmmdK.", "..KmmmmmddK..", "...KKKKKKK...", "...ggGGGgg...", ".....ggg....."];
const BUD = ["..K..", ".KlK.", "KwlmK", "KlmmK", "KmmdK", ".ggg.", "..g.."], LEAF = [".ggg.", "gGGGg", ".gggg"], GREEN = { g: "#4f9d66", G: "#a5d79a" };
const PETAL = [{ K, w: "#fff0f5", l: "#ffc2d5", k: "#d9557f", p: "#e85f8b", m: "#ff9dbb", d: "#f27ba4" }, { K: "#c4507a", w: "#fff", l: "#fff3f5", k: "#f58fab", p: "#ff9db4", m: "#ffd9e0", d: "#ffbccb" }];
/** A little pot with one or two open flowers and a bud, with air between them, for a shelf that is still free. x, y: the middle of its foot. */
export function pot(c, x, y, kind = 0) {
  const stem = (a, from, to) => box(c, a, from, 1, to - from, GREEN.g), leaf = (a, b, flip) => { c.save(); c.translate(a, b); if (flip) c.scale(-1, 1); rows(c, 0, 0, LEAF, GREEN); c.restore(); }, bloom = (a, b, tint) => rows(c, a - 6, b, FLOWER, { ...PETAL[tint], ...GREEN }), bud = (a, b, tint) => rows(c, a - 2, b, BUD, { ...PETAL[tint], ...GREEN });
  if (kind % 3 === 0) { stem(x, y - 17, y - 9); leaf(x + 1, y - 14); leaf(x, y - 12, true); bloom(x, y - 27, 0); }
  if (kind % 3 === 1) { stem(x - 4, y - 18, y - 9); stem(x + 6, y - 14, y - 9); leaf(x - 4, y - 13, true); bloom(x - 4, y - 27, 1); bud(x + 6, y - 20, 0); }
  if (kind % 3 === 2) { stem(x + 4, y - 17, y - 9); stem(x - 6, y - 14, y - 9); leaf(x + 5, y - 13); bloom(x + 4, y - 27, 0); bud(x - 6, y - 20, 1); }
  const white = kind % 2; edged(c, x - 7, y - 8, 14, 8, 3, white ? "#fff" : "#ffc3d5"); edged(c, x - 9, y - 11, 18, 5, 2, white ? "#ffe3ec" : "#fff"); rows(c, x - 2, y - 5, ["#.#", "###", ".#."], { "#": white ? "#f4668f" : "#fff" });
}

/* ---- the string of lights ---- */
const GLOW = ["#ffd56e", "#ff8fb3", "#9fcff5", "#c3aef0", "#a5d79a"];
export const SAG = 3;
/** It hangs lowest at every photo. gap: from photo to photo, first: the middle of the first one. part: "cord" for the string with its hearts, 0 or 1 for the light of every second heart. */
export function lights(c, w, gap, first, line, part) {
  const sag = (x) => { const p = ((((x - first) / gap + 0.5) % 1) + 1) % 1; return Math.round(SAG * Math.sin(Math.PI * p)); };
  if (part === "cord") for (let x = 0; x < w; x++) box(c, x, 4 + sag(x), 1, 1, line);
  const start = first - gap / 2 - Math.ceil(first / gap + 1) * gap; let i = 0;
  for (let x0 = start + gap / 8; x0 < w + 8; x0 += gap / 4, i++) {
    const x = Math.round(x0), y = 4 + sag(x), col = GLOW[i % 5];
    if (part === "cord") { box(c, x, y + 1, 1, 2, line); rows(c, x - 3, y + 3, HEARTY, { "#": col }); box(c, x - 2, y + 4, 1, 1, "#fff"); }
    else if (i % 2 === part) { c.globalAlpha = 0.28; blob(c, x - 6, y, 13, 12, 6, col); c.globalAlpha = 1; rows(c, x - 3, y + 3, HEARTY, { "#": "#fff" }); rows(c, x - 2, y + 4, ["##.##", "#####", ".###.", "..#.."], { "#": col }); }
  }
}

/* ---- the show case ---- */
/** Where the boards and the things of a case are. aw: depth of the awning, band: height of a board with its dates, s: the size of the things. */
export function shelves(n, w, h, { cols, min = 1, aw = 17, band = 10, foot = 5, s = 1 }) {
  const count = Math.max(min, Math.ceil(n / cols)), high = (h - aw - foot) / count, cell = (w - 16) / cols, boards = Array.from({ length: count }, (_, r) => Math.round(aw + high * (r + 1) - band));
  const spots = Array.from({ length: n }, (_, i) => { const r = Math.floor(i / cols), row = Math.min(cols, n - r * cols); return { x: Math.round(8 + (w - 16) / 2 + ((i % cols) - (row - 1) / 2) * cell), y: boards[r] }; });
  return { boards, spots, cell, band, aw, s, free: boards.slice(Math.ceil(n / cols)) };
}
export function showcase(c, w, h, { boards, spots, band, aw, free, s: size }, pots = 3) {
  const last = boards.at(-1), n = Math.round(w / 15) | 1, s = w / n, half = Math.round(13 * Math.min(1, size));
  box(c, 3, h, w - 2, 3, "#ffc3d5"); edged(c, 3, 6, w - 6, h - 6, 3, "#ffabc6"); box(c, 4, 8, 2, h - 10, "#ffd8e4"); box(c, w - 6, 8, 2, h - 10, "#f27ba4"); box(c, 7, 8, w - 14, last - 6, K); box(c, 8, 9, w - 16, last - 8, "#fff8f2"); box(c, 8, aw, w - 16, 5, "#ffe6dd");
  for (const b of boards) { box(c, 7, b, w - 14, band, K); box(c, 7, b + 1, w - 14, band - 2, "#ff9dbd"); box(c, 7, b + 1, w - 14, 1, "#ffd8e4"); if (b !== last) box(c, 8, b + band, w - 16, 3, "#ffe6dd"); }
  for (const p of spots) box(c, p.x - half, p.y - 1, half * 2, 1, "#f3d3cf");
  for (const b of free) for (let i = 0; i < pots; i++) pot(c, Math.round((w * (i + 0.5)) / pots), b, i);
  const cut = (i) => [Math.round(s * i), Math.round(s * (i + 1))]; for (let i = 0; i < n; i++) { const [a, z] = cut(i); blob(c, a - 1, 0, z - a + 2, aw + 1, 5, K); }
  for (let i = 0; i < n; i++) { const [a, z] = cut(i), white = i % 2; blob(c, a, 0, z - a, aw, 5, white ? "#fff" : "#f4668f"); box(c, a, 1, z - a, aw - 6, white ? "#fff" : "#f4668f"); box(c, a, aw - 9, z - a, 1, white ? "#ffdce7" : "#d8456f"); }
  box(c, 0, 0, w, 1, K); box(c, -1, 1, 1, aw - 5, K); box(c, w, 1, 1, aw - 5, K);
}

/* ---- the bunny ---- */
const put = (c, cv, ox, oy, x, y, turn = 0) => { c.save(); c.translate(x, y); c.rotate(turn); c.drawImage(cv, -ox, -oy); c.restore(); };
let parts;
const bits = () => (parts ||= (() => {
  const make = (w, h, ox, oy, f) => { const [cv, c] = canvas(w, h); c.translate(ox, oy); f(c); return cv; };
  return { head: make(58, 44, 29, 29, (h) => { blob(h, -24, -25, 48, 44, 21, K); blob(h, -23, -24, 46, 42, 20, "#ffdce7"); blob(h, -23, -24, 45, 38, 20, "#fff"); }), ear: make(15, 38, 7, 36, (h) => { edged(h, -7, -36, 14, 38, 7, "#fff"); blob(h, -3, -30, 6, 26, 3, "#ffa9c4"); }) };
})());
/** The bunny of the entrance behind an edge at y, holding on. low hides more of it, ears spreads them, tap lifts a paw. */
export function peek(c, x, y, { low = 0, mood = "open", look = [0, 0], wide = 32, ears = 0, tap = 0 } = {}) {
  const { head, ear } = bits(), r = rose(7), [ex, ey] = look;
  c.save(); c.beginPath(); c.rect(x - 60, y - 200, 120, 200); c.clip(); c.translate(x, y - 6 + low); put(c, ear, 7, 36, -11, -19, -0.13 - ears); put(c, ear, 7, 36, 11, -19, 0.16 + ears); put(c, head, 29, 29, 0, 0);
  for (const s of [-10, 10]) {
    const a = s + ex, b = -10 + ey; if (mood === "shut") box(c, a - 2, b + 2, 5, 1, INK);
    else if (mood === "happy") { box(c, a - 2, b + 1, 1, 2, INK); box(c, a - 1, b, 1, 1, INK); box(c, a, b - 1, 1, 1, INK); box(c, a + 1, b, 1, 1, INK); box(c, a + 2, b + 1, 1, 2, INK); } else { box(c, a - 1, b - 2, 3, 6, INK); box(c, a - 2, b - 1, 5, 4, INK); box(c, a - 1, b - 1, 1, 2, "#fff"); }
  }
  for (const a of [-18, 14]) { box(c, a + ex, -5 + ey, 5, 2, "#ffb3ca"); box(c, a + 1 + ex, -6 + ey, 3, 4, "#ffb3ca"); } for (const [a, b, w] of [[-1, -7, 3], [0, -6, 1], [-2, -5, 2], [1, -5, 2], [-3, -6, 1], [3, -6, 1]]) box(c, a + ex, b + ey, w, 1, K);
  put(c, r, r.width / 2, r.height / 2, 17, -21, 0.2); c.restore();
  for (const s of [-1, 1]) { c.save(); c.translate(x + s * wide, y + 1 - (s > 0 ? tap : 0)); c.scale(-s, 1); edged(c, -8, -5, 15, 11, 5, "#fff"); box(c, -3, 1, 1, 4, "#ffc3d6"); box(c, 1, 1, 1, 4, "#ffc3d6"); c.restore(); }
}

/* ---- small signs ---- */
const HUE = { k: K, y: "#ffd56e", r: "#ff7f6e", w: "#fff", p: "#ffa9c4", g: "#93d096", v: "#7a58c4" };
const BUN = ["..kkk...kkk..", "..kwk...kwk..", "..kpk...kpk..", "..kpk...kpk..", "..kwkkkkkwk..", ".kwwwwwwwwwk.", "kwwwwwwwwwwwk", "kwwkwwwwwkwwk", "kwpwwwkwwwpwk", ".kwwwwwwwwwk.", "..kkkkkkkkk.."], SUN = ["......k......", ".k...kkk...k.", "...kkyyykk...", "...kyyyyyk...", ".kkyyyyyyykk.", "kkkyyyyyyykkk", ".kkyyyyyyykk.", "...kyyyyyk...", "...kkyyykk...", ".k...kkk...k.", "......k......"], LAN = ["....kkkkk....", "..kkrrrrrkk..", ".krrrrrrrrrk.", "kyyyyyyyyyyyk", "krrrrrrrrrrrk", "kyyyyyyyyyyyk", ".krrrrrrrrrk.", "..kkrrrrrkk..", "....kkkkk....", ".....y.y.....", ".....y.y....."], GHO = ["....vvvvv....", "...vwwwwwv...", "..vwwwwwwwv..", "..vwkwwwkwv..", "..vwkwwwkwv..", "..vpwwkwwpv..", ".vwwwwwwwwwv.", ".vwwwwwwwwwv.", "..vwwwwwwwv..", "..vwvwwvwwv..", "..vv.vv.vvv.."], TREE = ["......y......", ".....yyy.....", ".....kgk.....", "....kgggk....", "...kgrgggk...", "....kgggk....", "...kgggygk...", "..kgpgggggk..", ".kgggggrgggk.", ".kkkkkkkkkkk.", ".....kkk....."];
/** The sign of a page, in the middle of a field 17 by 17. */
export function sign(c, i) { if (i === 1) { const r = rose(6); c.drawImage(r, 8 - (r.width >> 1), 8 - (r.height >> 1)); } else { const l = [BUN, 0, SUN, LAN, GHO, TREE][i]; rows(c, 2, 8 - (l.length >> 1), l, HUE); } }
const LINES = { cam: ["....#####....", "...#######...", "#############", "####.....####", "###..###..###", "###.#####.###", "###.#####.###", "###..###..###", "####.....####", "#############"], bin: ["....###....", "###########", "...........", ".#########.", ".##.#.#.##.", ".##.#.#.##.", ".##.#.#.##.", ".##.#.#.##.", ".##.#.#.##.", ".#########.", "..#######.."], pen: [".......##..", "......####.", ".....#.####", "....###.##.", "...#####...", "..#####....", ".#####.....", "#.###......", "##.#.......", "###........"], small: ["#...#", ".#.#.", "..#..", ".#.#.", "#...#"], send: [".....#.....", "....###....", "...#####...", "..#######..", "....###....", "....###....", "##..###..##", "##..###..##", "##.......##", "###########", "###########"], save: ["....###....", "....###....", "....###....", "..#######..", "...#####...", "....###....", "##...#...##", "##.......##", "##.......##", "###########", "###########"], check: [".........##", "........###", ".......###.", "##....###..", "###..###...", ".######....", "..####.....", "...##......"], back: ["....##", "...##.", "..##..", ".##...", "..##..", "...##.", "....##"], cross: ["##...##", ".##.##.", "..###..", "...#...", "..###..", ".##.##.", "##...##"], next: ["##....", ".##...", "..##..", "...##.", "..##..", ".##...", "##...."], pause: ["##..##", "##..##", "##..##", "##..##", "##..##", "##..##", "##..##"], play: ["##....", "####..", "######", "######", "####..", "##...."], swap: ["..####...", ".#....#..", "#......#.", "#.....###", "###.....#", ".#......#", "..#....#.", "...####.."] };
export const mark = (c, w, h, name, tint) => { const l = LINES[name]; rows(c, Math.floor((w - l[0].length) / 2) - (name === "back" ? 1 : 0), Math.floor((h - l.length) / 2) - 1, l, { "#": tint }); };

