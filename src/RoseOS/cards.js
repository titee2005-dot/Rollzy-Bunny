/** The Rose cards: one card for every fan, drawn once. More events give better odds for a rare one, and every fan can be lucky. Sizes are in pixels of the drawing. */
import { current, EVENTS, update } from "./data.js";
import { blob, box, rows } from "./kit.js";
import { canvas, photo } from "./paint.js";
import { rose, sprites } from "./pixels.js";

export const CARD = [120, 168];
/** foil: the stripes of the edge. line: its dark partner. glow: the light behind the card. */
export const TIERS = {
  R: { name: "กุหลาบชมพู", foil: ["#ffd9e4", "#ffb3cb", "#ff8fb4", "#ffb3cb"], line: "#a81d52", glow: "#ff9dbd", hearts: 1 },
  SR: { name: "กุหลาบเงิน", foil: ["#ffffff", "#dcd8f2", "#b3aeda", "#dcd8f2"], line: "#4d4286", glow: "#d9d4ff", hearts: 2 },
  SSR: { name: "กุหลาบทอง", foil: ["#fff6cf", "#ffdc7a", "#eeae38", "#ffdc7a"], line: "#8a4210", glow: "#ffd56e", hearts: 3 },
  UR: { name: "กุหลาบรุ้ง", foil: ["#ffa9c8", "#ffcf9a", "#fff2a0", "#aeeac4", "#a4d6fb", "#cbb6fa"], line: "#5b2487", glow: "#ffc6f0", hearts: 4 },
};
const card = (id, tier) => ({ id, tier, img: `/rose-recap/shots/card-${id}.jpg`, at: [0.5, 0.3, 1] });
/** Photos that are used nowhere else on the page. A new card is one more line; the ids stay, because the fans' devices keep them. */
export const CARDS = [
  card("01", "R"), card("02", "R"), card("03", "R"), card("04", "R"),
  card("05", "SR"), card("06", "SR"), card("07", "SR"),
  card("08", "SSR"), card("09", "SSR"), card("10", "SSR"),
  card("11", "UR"), card("12", "UR"),
];
export const cardOf = (id) => CARDS.find((c) => c.id === id);

/** The odds of every tier after n events. */
export function odds(n) { const t = Math.min(1, Math.max(0, n - 1) / 19) ** 0.8, UR = 0.03 + 0.15 * t, SSR = 0.1 + 0.27 * t, SR = 0.27 + 0.13 * t; return { UR, SSR, SR, R: 1 - UR - SSR - SR }; }
let kept = null; // for a device that cannot store anything
/** The fan's card. It is drawn the first time and stays the same from then on. */
export function claim() {
  const s = current(), had = cardOf(s.card) || kept; if (had) return had;
  const p = odds(EVENTS.filter((e) => s.got[e.id]).length); let r = Math.random(), tier = "R"; for (const t of ["UR", "SSR", "SR"]) { if (r < p[t]) { tier = t; break; } r -= p[t]; }
  const pool = CARDS.filter((c) => c.tier === tier); kept = pool[Math.floor(Math.random() * pool.length)]; update({ card: kept.id }); return kept;
}

const TINY = [".#.#.", "#####", "#####", ".###.", "..#.."], STAR = ["..#..", "..#..", "##.##", "..#..", "..#.."];
const foil = (c, w, h, b, tones, step = 5) => { for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { if (x >= b && x < w - b && y >= b && y < h - b) { x = w - b - 1; continue; } const m = Math.min(x, w - 1 - x) + Math.min(y, h - 1 - y); if (m > 3) box(c, x, y, 1, 1, tones[Math.floor((x + y) / step) % tones.length]); } };
const fit = (c, s, x, y, px, fill, left = true) => { c.font = `700 ${px}px Silkscreen, monospace`; c.fillStyle = fill; c.textAlign = left ? "left" : "center"; c.fillText(s, x, y); const w = c.measureText(s).width; c.textAlign = "left"; return w; };

/** The front, with its photo im. */
export function front(c, im, { tier, id, at }) {
  const [w, h] = CARD, t = TIERS[tier], b = 7, no = String(CARDS.findIndex((x) => x.id === id) + 1).padStart(2, "0"), put = (cv, x, y) => c.drawImage(cv, Math.round(x - cv.width / 2), Math.round(y - cv.height / 2));
  blob(c, 0, 0, w, h, 6, t.line); foil(c, w, h, b, t.foil); blob(c, b - 1, b - 1, w - 2 * b + 2, h - 2 * b + 2, 4, t.line);
  c.save(); c.beginPath(); c.rect(b + 1, b, w - 2 * b - 2, h - 2 * b); c.rect(b, b + 1, w - 2 * b, h - 2 * b - 2); c.clip(); photo(c, im, { at }, b, b, w - 2 * b, h - 2 * b);
  const g = c.createLinearGradient(0, h - 66, 0, h - b); g.addColorStop(0, `${t.line}00`); g.addColorStop(0.55, `${t.line}99`); g.addColorStop(1, `${t.line}f2`); c.fillStyle = g; c.fillRect(b, h - 66, w - 2 * b, 66 - b); c.restore(); c.imageSmoothingEnabled = false;
  // the name, with a rose for the O
  const y = h - 24, r = rose(8), x = b + 6 + fit(c, "R", b + 6, y, 16, "#fff6ee"); c.drawImage(r, x - 0.5, y - 12, 13, (13 * r.height) / r.width); fit(c, "SE", x + 13, y, 16, "#fff6ee"); fit(c, `BNK48  NO.${no}`, b + 7, h - 14, 6.6, t.foil[0]);
  for (let i = 0; i < t.hearts; i++) rows(c, w - b - 11 - i * 7, h - 19, TINY, { "#": t.foil[i % 2 ? 1 : 0] });
  // the tier on a label above the hearts, where it never lies on her
  c.font = "700 10px Silkscreen, monospace"; const tw = Math.ceil(c.measureText(tier).width) + 7; const lx = w - b - 5 - tw, ly = h - 37; box(c, lx, ly, tw, 14, t.line); box(c, lx + 1, ly + 1, tw - 2, 12, t.glow); box(c, lx + 2, ly + 2, 1, 8, "#fff"); fit(c, tier, lx + tw / 2 + 0.5, ly + 10.5, 10, t.line, false);
  if (tier === "R") return;
  const { leafR } = sprites(), leaf = (px, py, a) => { c.save(); c.translate(px, py); c.rotate(a); c.scale(1.4, 1.4); c.drawImage(leafR, -1, -leafR.height / 2); c.restore(); }, bunch = (px, py, d, big) => { leaf(px, py, d > 0 ? 2.5 : 0.6); leaf(px, py, d > 0 ? -2.3 : -0.8); if (big) { put(rose(6), px - d * 9, py + 4); put(rose(6), px + d * 1, py + 10); } put(rose(big ? 9 : 7), px, py); };
  bunch(w - 9, 11, 1, tier !== "SR"); if (tier === "UR") for (const [a, d] of [[13, 44], [104, 62], [18, 78], [98, 104], [30, 26]]) rows(c, a, d, STAR, { "#": "#fff" });
}
/** The back: the same for every card, so that nothing is given away. */
export function back(c) {
  const [w, h] = CARD, t = TIERS.R, r = rose(27), s = rose(7); blob(c, 0, 0, w, h, 6, t.line); foil(c, w, h, 7, ["#fff6ee", "#ffd0df", "#ffb3cb", "#ffd0df"]); blob(c, 6, 6, w - 12, h - 12, 4, t.line); blob(c, 7, 7, w - 14, h - 14, 3, "#e23a72");
  for (let y = 0; y < 14; y++) for (let x = 0; x < 10; x++) if ((x + y) % 2) rows(c, 11 + x * 10.4 | 0, 12 + y * 10.8 | 0, TINY, { "#": "#ee5486" });
  blob(c, w / 2 - 38, h / 2 - 47, 76, 76, 37, t.line); blob(c, w / 2 - 37, h / 2 - 46, 74, 74, 36, "#fff6ee"); blob(c, w / 2 - 34, h / 2 - 43, 68, 68, 33, "#ffc4d3"); c.drawImage(r, Math.round(w / 2 - r.width / 2), Math.round(h / 2 - 9 - r.height / 2));
  box(c, 18, h - 42, w - 36, 20, t.line); box(c, 19, h - 41, w - 38, 18, "#fff6ee"); fit(c, "ROSE 2026", w / 2 + 0.5, h - 28.5, 9.6, "#a81d52", false); for (const [x, y] of [[8, 9], [w - 8, 9], [8, h - 9], [w - 8, h - 9]]) c.drawImage(s, Math.round(x - s.width / 2), Math.round(y - s.height / 2));
}
export const letters = () => document.fonts.load("700 20px Silkscreen", "ROSE").catch(() => {});
/** The front on a canvas of its own, m screen pixels for one of the drawing. */
export function sheet(im, one, m) { const [cv, c] = canvas(CARD[0] * m, CARD[1] * m); c.scale(m, m); c.imageSmoothingEnabled = false; front(c, im, one); return cv; }
