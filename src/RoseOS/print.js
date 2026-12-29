/** The pictures to share: the Rose card, a large photo, the computer of Rose OS, and the photos of the events. Every one of them says how often the fan went to see Rose, and shows the sticker of every event. Drawn on a sheet 180 wide, in pixels of the drawing. */
import { dots, dots2, scallop } from "./props.js";
import { CARD, cardOf, letters, sheet, TIERS } from "./cards.js";
import { held, picture, small, tight } from "./data.js";
import { peek, sign as sign2 } from "./draw.js";
import { blob, box, heart, INK } from "./kit.js";
import { canvas, fonts, photo } from "./paint.js";
import { rose } from "./pixels.js";
import { thing } from "./things.js";

const W = 180, HIGH = { story: 320, post: 225 }, LINE = "#a81d52", DEEP = "#5a0f2f", HOT = "#e23a72";
const STAR = [[0, -3, 1, 7], [-3, 0, 7, 1], [-1, -1, 3, 3]], star = (c, x, y, f = "#fff") => STAR.forEach(([a, b, w, h]) => box(c, x + a, y + b, w, h, f));

/** A long name without spaces breaks at a capital letter or a number, or else in the middle. */
const pieces = (p, most, wide) => { if (wide(p) <= most || !/^[!-~]+$/.test(p)) return [p]; const at = p.split(/(?<=[a-z])(?=[A-Z0-9])/); if (at.length > 1) return at.flatMap((q) => pieces(q, most, wide)); const m = p.length >> 1; return m ? [...pieces(p.slice(0, m), most, wide), ...pieces(p.slice(m), most, wide)] : [p]; };
/** Break words into at most three lines, also between Thai words. */
function split(s, most, wide) {
  if (!s) return []; const parts = Intl.Segmenter ? [...new Intl.Segmenter("th", { granularity: "word" }).segment(s)].map((x) => x.segment).flatMap((p) => pieces(p, most, wide)) : [...s], out = [""];
  for (const p of parts) { if (out.length < 3 && out.at(-1) && wide(out.at(-1) + p) > most) out.push(""); out[out.length - 1] += p; } return out.map((l) => l.trim()).filter(Boolean);
}

const face = (px) => `700 ${px}px "Playpen Sans Thai", "Noto Sans Thai", sans-serif`, grids = new Map();
/** The pixels of a line of letters `e` pixels high, as [x, y, own colour]. Only an emoji has a colour of its own. They are kept, because every card shows the same few lines. */
function grid(s, e, w) {
  const key = [s, e, w].join("|"); if (grids.has(key)) return grids.get(key); if (grids.size > 80) grids.clear();
  const Z = 3, up = Math.ceil(e * 1.3), h = up + Math.ceil(e * 0.5), W3 = w * Z, m = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), own = /\p{Extended_Pictographic}/u.test(s), on = [];
  m.canvas.width = W3; m.canvas.height = h * Z; m.font = face(e * Z); m.fillText(s, Z, up * Z); const d = m.getImageData(0, 0, W3, h * Z).data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = (y * W3 + x) * Z * 4; let a = 0; for (let j = 0; j < Z; j++) for (let i = 0; i < Z; i++) a += d[o + (j * W3 + i) * 4 + 3]; if (a <= 0.46 * 255 * Z * Z) continue;
    const t = [0, 0, 0]; if (own) for (let j = 0; j < Z; j++) for (let i = 0; i < Z; i++) { const k = o + (j * W3 + i) * 4; for (let z = 0; z < 3; z++) t[z] += d[k + z] * d[k + 3]; }
    on.push([x, y - up, own && Math.max(...t) / a > 24 ? `rgb(${t.map((v) => Math.round(v / a))})` : ""]);
  }
  grids.set(key, on); return on;
}

export async function make({ style, size, pic, os, ev, note = "", scale = 2 }) {
  const list = held(os), n = list.length, H = HIGH[size], tall = size === "story", light = scale < 1, name = os.name.trim(), u = scale * 3, [cv, c] = canvas(W * u, H * u);
  const [, photos] = await Promise.all([Promise.all([fonts(), letters()]), Promise.all((style === "album" ? list : style === "card" ? [cardOf(os.card)] : [pic]).map((e) => picture(light ? small(e.img) : e.img)))]);
  c.scale(u, u); c.imageSmoothingEnabled = false;
  const font = (s, w = 700) => { c.font = `${w} ${s}px "Playpen Sans Thai", "Noto Sans Thai", sans-serif`; };
  const text = (s, x, y, px, { fill = INK, mid = true, max = 999, w = 700, under = "" } = {}) => { font(px, w); const k = Math.min(1, max / c.measureText(s).width); font(px * k, w); c.textAlign = mid ? "center" : "left"; if (under) { c.fillStyle = under; c.fillText(s, x, y + 1); } c.fillStyle = fill; c.fillText(s, x, y); c.textAlign = "left"; return px * k; };
  const word = (s, x, y, px, fill = LINE, { mid = true, max = 999, under = "", gap = 0 } = {}) => { const face = (p) => { c.font = `700 ${p}px Silkscreen, monospace`; }; c.letterSpacing = `${gap}px`; face(px); face(px * Math.min(1, max / c.measureText(s).width)); c.textAlign = mid ? "center" : "left"; if (under) { c.fillStyle = under; c.fillText(s, x + gap / 2, y + 1.4); } c.fillStyle = fill; c.fillText(s, x + gap / 2, y); c.textAlign = "left"; c.letterSpacing = "0px"; };
  const shot = (im, e, x, y, w, h) => { c.save(); c.beginPath(); c.rect(x + 1, y, w - 2, h); c.rect(x, y + 1, w, h - 2); c.clip(); photo(c, im, e, x, y, w, h); c.restore(); c.imageSmoothingEnabled = false; };
  const sign = (fill = "#b8406c") => word("ROLLZYBUNNY", W / 2, H - 7, 6.4, fill, { gap: 1 });
  const many = `${n} ครั้ง`;
  /** The place a line of pixel letters takes: 16 `q` high, and smaller only when it is longer than `max`. Each letter pixel is a whole number of dots of the picture, about half a `q`: no gaps, and small enough for the loops of the Thai letters. */
  const span = (s, q, max = 150) => { c.font = face(100); const wide = c.measureText(s).width / 100, size = Math.min(16 * q, max / wide), p = Math.max(1, Math.round(size * u / 32)) / u, e = size / p, w = Math.ceil(wide * e) + 2; return { q: p, e, w: w * p }; };
  const press = (s, q, max) => { const p = span(s, q, max); return { ...p, on: grid(s, p.e, Math.round(p.w / p.q)) }; };
  const lay = ({ on, q }, x, y, fill, grow = 0) => { const g = (v) => Math.round(v * u) / u; x = g(x); y = g(y); for (const [a, b, own] of on) { const l = g(x + (a - grow) * q), t = g(y + (b - grow) * q); c.fillStyle = (!grow && own) || fill; c.fillRect(l, t, g(x + (a + 1 + grow) * q) - l, g(y + (b + 1 + grow) * q) - t); } };
  /** One line of such letters. Gives back its width. */
  const line = (s, x, y, q, { fill = HOT, mid = true, max = 150, edge = "", drop = "" } = {}) => { const p = press(s, q, max), l = mid ? x - p.w / 2 : x; if (drop) lay(p, l, y + p.q, drop, 1); if (edge) lay(p, l, y, edge, 1); lay(p, l, y, fill); return p.w; };
  /** "ไปหาโรส 27 ครั้ง" with the number in its own colour. */
  const count = (x, y, q, { fill = DEEP, num = HOT, mid = true, max = 150 } = {}) => { const parts = [["ไปหาโรส", fill], [String(n), num], ["ครั้ง", fill]], set = (z) => { const all = parts.map(([t]) => press(t, z)), gap = 5 * z; return { all, gap, sum: all.reduce((a, p) => a + p.w, gap * 2) }; }; let { all, gap, sum } = set(q); if (sum > max) ({ all, gap, sum } = set(q * max / sum)); let at = mid ? x - sum / 2 : x; all.forEach((p, i) => { lay(p, at, y, parts[i][1]); at += p.w + gap; }); return sum; };
  /** A white plate with a pixel edge. */
  const plate = (x, y, w, h, { fill = "#fff", edge = LINE, drop = "#e88aa8", r = 4 } = {}) => { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); blob(c, x, y + 3, w, h, r, drop); blob(c, x, y, w, h, r, edge); blob(c, x + 1, y + 1, w - 2, h - 2, r - 1, fill); };
  /** The plate with the name and how often, around its middle. */
  const named = (x, y, { most = 156, fill = "#fff", ink = HOT, says = DEEP, num = HOT, love = "#ff8fb1" } = {}) => { const a = name ? span(name, 1, most - 26).w : 0, b = span(`ไปหาโรส ${n} ครั้ง`, name ? 2 / 3 : 5 / 6, most - 26).w + (name ? 24 : 0), w = Math.max(a, b, 84) + 24, h = name ? 48 : 33; plate(x - w / 2, y, w, h, { fill }); if (name) { line(name, x, y + 20, 1, { max: most - 26, fill: ink }); const cw = count(x, y + 39, 2 / 3, { fill: says, num }); for (const d of [-1, 1]) heart(c, Math.round(x + d * (cw / 2 + 8) - 3.5), y + 32, love); } else count(x, y + 21.5, 5 / 6, { max: most - 20, fill: says, num }); return h; };
  /** All the stickers, between two heights. */
  const table = (from, end = H - 18, across = 164, left = 0) => {
    const room = end - from, plan = [1.5, 1.35, 1.2, 1.1, 1, 0.9, 0.8, 0.75, 0.7, 0.65, 0.6, 0.55, 0.5, 0.46, 0.42].map((s) => ({ s, cols: Math.floor(across / (36 * s)) })).find(({ s, cols }) => Math.ceil(n / cols) * 36 * s <= room) || { s: 0.38, cols: 12 };
    const rows = Math.ceil(n / plan.cols), cols = Math.ceil(n / rows), s = plan.s, cw = Math.min(across / cols, 43 * s), rh = Math.min(41 * s, room / rows), y0 = from + (room - rh * rows) / 2;
    list.forEach((e, i) => { const r = Math.floor(i / cols), row = Math.min(cols, n - r * cols); c.drawImage(thing(e.id, true), (left ? left + (i % cols + 0.5) * cw : W / 2 + ((i % cols) - (row - 1) / 2) * cw) - 20 * s, y0 + (r + 0.5) * rh - 20 * s, 40 * s, 40 * s); });
  };
  const stripes = (a = "#ffc9d7", b = "#ffbccf") => { box(c, 0, 0, W, H, a); for (let i = 0; i < W; i += 20) box(c, i, 0, 10, H, b); };
  /** Light that comes from behind, in steps of whole pixels. */
  const shine = (x, y, r, tint) => { for (const [k, a] of [[1, 0.28], [0.86, 0.32], [0.72, 0.4], [0.58, 0.55]]) { c.globalAlpha = a; const q = Math.round(r * k); blob(c, Math.round(x - q), Math.round(y - q), q * 2, q * 2, q, tint); } c.globalAlpha = 1; };

  if (style === "card") { // the card in a clear case, and the stickers all around it
    const one = cardOf(os.card), t = TIERS[one.tier], few = n < 5, top = tall ? 41 : 17, end = tall ? 231 : 147, l = 18, r = W - l, side = (r - l) * 2 + (end - top) * 2, step = side / n, mx = W / 2, my = few ? (tall ? 113 : 70) : (top + end) / 2, z = few ? (tall ? 1.02 : 0.68) : Math.min((r - l - 45) / CARD[0], (end - top - 45) / CARD[1]), w = CARD[0] * z, h = CARD[1] * z, x = mx - w / 2, y = my - h / 2;
    stripes(); shine(mx, my, tall ? 112 : 92, one.tier === "R" ? "#ffe9f0" : t.glow); if (tall) word("ROSE RECAP 2026", mx, 17, 10, LINE, { max: 150, under: "#fff" });
    blob(c, Math.round(x - 5), Math.round(y - 2), Math.round(w + 10), Math.round(h + 10), 4, "#d9608a"); blob(c, Math.round(x - 5), Math.round(y - 5), Math.round(w + 10), Math.round(h + 10), 4, LINE); blob(c, Math.round(x - 4), Math.round(y - 4), Math.round(w + 8), Math.round(h + 8), 3, "#fff6fa"); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high"; c.drawImage(sheet(photos[0], one, Math.ceil(z * u)), x, y, w, h); c.imageSmoothingEnabled = false;
    /* Few stickers stand in a row under the card, some go around it, and many make a frame with a sticker on each corner. */
    const row = (k, x0, x1, y) => Array.from({ length: k }, (_, i) => [k === 1 ? (x0 + x1) / 2 : x0 + (i * (x1 - x0)) / (k - 1), y]); let spots, gap = step;
    const way = (d) => { d = ((d % side) + side) % side; const a = (r - l) / 2, v = end - top; if (d < a) return [mx + d, end]; d -= a; if (d < v) return [r, end - d]; d -= v; if (d < a * 2) return [r - d, top]; d -= a * 2; if (d < v) return [l, top + d]; return [l + d - v, end]; };
    if (few) spots = row(n, mx - (n - 1) * 19, mx + (n - 1) * 19, tall ? 224 : 147.5); else if (n < 8) spots = list.map((_, i) => way(-(i - (n - 1) / 2) * step));
    else { let best = null; for (let v = 0; v < n / 2; v++) for (const t of [Math.floor((n - v * 2) / 2), Math.ceil((n - v * 2) / 2)]) { const low = n - v * 2 - t; if (t < 2 || low < 2) continue; const room = Math.min((r - l) / (Math.max(t, low) - 1), (end - top) / (v + 1)); if (!best || room > best.room) best = { v, t, low, room }; } const { v, t, low, room } = best; gap = room; const sides = Array.from({ length: v }, (_, i) => top + ((i + 1) * (end - top)) / (v + 1)); spots = [...row(t, l, r, top), ...sides.flatMap((y) => [[l, y], [r, y]]), ...row(low, l, r, end)]; }
    const s = Math.min(tall ? (few ? 30 : 31) : 25, gap * 0.92) / 36; list.forEach((e, i) => { const [a, b] = spots[i]; c.drawImage(thing(e.id, true), a - 20 * s, b - 20 * s, 40 * s, 40 * s); });
    named(mx, tall ? (name ? 250 : 258) : name ? 163 : 171); if (tall) sign(LINE); else word("ROLLZYBUNNY", mx, H - 4, 5.4, LINE, { gap: 1 });
  }
  if (style === "big") { // one photo over the whole picture, with the box of words of a game, and the stickers in the slots below
    shot(photos[0], { ...pic, at: [pic.at[0], pic.at[1], 1, 0, tall ? 0.16 : 0.06] }, -1, -1, W + 2, H + 2); const cols = n > 27 ? 10 : tall ? (n > 18 ? 9 : n > 12 ? Math.ceil(n / 2) : n > 6 ? Math.ceil(n / 2) : n) : n > 20 ? 9 : n > 9 ? Math.ceil(n / 2) : n, rows = Math.ceil(n / cols), a = Math.min(tall ? 23 : n > 20 ? 14 : 19, Math.floor(163 / cols) - 1), foot = H - 17, low = foot - rows * (a + 1) - 5, v = c.createLinearGradient(0, low - 70, 0, H); [[0, "#7d124000"], [0.6, "#7d1240a0"], [1, "#6a0c34"]].forEach(([p, f]) => v.addColorStop(p, f)); c.fillStyle = v; c.fillRect(0, low - 70, W, H);
    if (tall) { plate(9, 9, 82, 14, { drop: "#7d124066" }); word("ROSE RECAP", 50, 18.4, 6.6, HOT); } else { plate(6, 6, 38, 13, { drop: "#7d124066" }); word("ROSE", 25, 14.8, 6.6, HOT); } const [yx, yy] = tall ? [W - 47, 9] : [W - 44, 6]; plate(yx, yy, 38, tall ? 14 : 13, { fill: "#ffe08a", drop: "#7d124066" }); word("2026", yx + 19, yy + (tall ? 9.4 : 8.8), 6.6, DEEP);
    const dh = tall ? 32 : 29, dy = low - dh - 5; plate(9, dy, 162, dh, { drop: "#4d072688" }); box(c, 12, dy + 3, 156, 1, "#ffd3e0"); box(c, 12, dy + dh - 4, 156, 1, "#ffd3e0"); count(18, dy + (name ? (tall ? 23 : 21.5) : tall ? 21.5 : 20), 5 / 6, { mid: false, max: 128 }); [7, 5, 3, 1].forEach((k, i) => box(c, 157 - (k >> 1), dy + 19 + i, k, 1, HOT));
    if (name) { const nw = Math.max(40, span(name, 2 / 3, 120).w + 16); plate(15, dy - 14, nw, 18, { fill: HOT, drop: "#4d072600" }); line(name, 15 + nw / 2, dy - 1.4, 2 / 3, { fill: "#fff", max: 120 }); }
    list.forEach((e, i) => { const rw = Math.floor(i / cols), row = Math.min(cols, n - rw * cols), x = Math.round(W / 2 - (row * (a + 1) - 1) / 2 + (i % cols) * (a + 1)), y = low + rw * (a + 1); blob(c, x, y, a, a, 2, LINE); blob(c, x + 1, y + 1, a - 2, a - 2, 1, "#fff4f7"); const d = a * 1.02; c.drawImage(thing(e.id), x + a / 2 - d / 2, y + a / 2 - d / 2, d, d); }); word("ROLLZYBUNNY", W / 2, H - 7, 6.4, "#ffd3e0", { gap: 1 });
  }
  if (style === "screen") { // the desktop of Rose OS: her photo in a window with the bunny on top, a message, and a folder with the stickers
    [["#d9ccff", 0], ["#e3d3ff", 0.2], ["#eedaff", 0.38], ["#f9dcf6", 0.55], ["#ffdbea", 0.72], ["#ffd0e0", 0.88]].forEach(([f, a]) => box(c, 0, Math.round(H * a), W, H, f)); for (let y = 24, r = 0; y < H; y += 26, r++) for (let x = r % 2 ? 24 : 6; x < W; x += 36) heart(c, x, y, "#ffffff70");
    const cloud = (x, y, s) => { for (const [a, b, w, h] of [[0, 7, 34, 9], [5, 2, 13, 13], [15, 0, 14, 14]]) blob(c, Math.round(x + a * s), Math.round(y + b * s), Math.round(w * s), Math.round(h * s), Math.round(Math.min(w, h) * s * 0.48), "#fff"); };
    const pane = (x, y, w, h, bar, title, keys = true) => { blob(c, x + 2, y + 3, w, h, 3, "#a86aa455"); blob(c, x, y, w, h, 3, LINE); blob(c, x + 1, y + 1, w - 2, h - 2, 2, "#fff"); blob(c, x + 1, y + 1, w - 2, 11, 2, bar); box(c, x + 1, y + 8, w - 2, 4, bar); box(c, x + 3, y + 1, w - 6, 1, "#ffffffb0"); box(c, x + 1, y + 12, w - 2, 1, LINE); word(title, x + 6, y + 9, 6.4, DEEP, { mid: false }); if (keys) ["#ff7fa6", "#ffe08a", "#a9e0c0"].forEach((f, i) => { blob(c, x + w - 11 - i * 8, y + 3, 7, 7, 2, LINE); blob(c, x + w - 10 - i * 8, y + 4, 5, 5, 1, f); }); };
    const [x, y, w, h] = tall ? [31, 45, 118, 105] : [7, 42, 98, 95], mx = tall ? 91 : 81, low = tall ? 222 : 143, foot = H - 15; cloud(tall ? 4 : 1, tall ? 24 : 19, 1); cloud(tall ? 134 : 128, tall ? 19 : 17, 1.15); star(c, tall ? 46 : 46, 22); star(c, tall ? 124 : 118, 34); star(c, W - 7, tall ? 180 : 38);
    box(c, 0, 0, W, 14, "#fff"); box(c, 0, 13, W, 1, LINE); const r = rose(5); c.drawImage(r, 10 - (r.width >> 1), 7 - (r.height >> 1)); word("ROSE OS", 19, 9.4, 7.2, HOT, { mid: false }); word("2026", W - 30, 9.4, 7.2, LINE, { mid: false }); heart(c, W - 41, 4, "#ff7fa6");
    peek(c, mx, y + 1, { wide: 18 }); pane(x, y, w, h, "#ffb3cb", "ROSE", tall); box(c, x + 3, y + 15, w - 6, h - 18, LINE); shot(photos[0], pic, x + 4, y + 16, w - 8, h - 20); c.save(); c.beginPath(); c.rect(0, y - 6, W, 13); c.clip(); peek(c, mx, y + 1, { wide: 18, low: 90 }); c.restore();
    const buddy = (a, b) => { blob(c, a, b, 26, 26, 6, LINE); blob(c, a + 1, b + 1, 24, 24, 5, "#ffd3e0"); c.save(); c.beginPath(); c.rect(a + 2, b + 2, 22, 22); c.clip(); c.translate(a + 5, b + 5); sign2(c, 0); c.restore(); };
    const dots = (a, b, y) => { for (let i = a; i < b; i += 4) box(c, i, y, 2, 1, "#ffb3cb"); }, q = 2 / 3;
    if (tall) { pane(15, 154, 150, 61, "#ffe08a", "MESSAGE"); buddy(23, 178); if (name) { line(name, 58, 185, q, { mid: false, max: 100 }); dots(58, 156, 191); count(58, 207, q, { mid: false, max: 100 }); } else count(58, 195.5, 5 / 6, { mid: false, max: 100 }); }
    else { // the words stand apart from each other: the name, a dotted line, and how often
      pane(111, 42, 62, 95, "#ffe08a", "NOTE", false); let two = [name]; for (let m = 52; name && span(name, q, 999).w > 52 && m < 68 && (two.length !== 2); m += 4) two = split(name, m, (t) => span(t, q, 999).w).slice(0, 3); const k = two.length;
      if (name) two.forEach((t, i) => line(t, 142, [75, 71, 69][k - 1] + i * (k > 2 ? 12.5 : 14.5), q, { max: 54 })); else buddy(129, 62); const base = name ? [82, 91.5, 99][k - 1] : 0; if (name) dots(118, 167, base);
      const a = name ? [101, 108, 113][k - 1] : 106; line("ไปหาโรส", 142, a, q, { fill: DEEP, max: 52 }); line(many, 142, a + [18, 16, 14.5][k - 1] , q, { max: 52 });
    }
    pane(7, low, 166, foot - low - 5, "#bfe8d0", `EVENTS (${n})`); table(low + 14, foot - 7, 156); box(c, 0, foot, W, 15, "#ffb3cb"); box(c, 0, foot, W, 1, LINE); box(c, 0, foot + 1, W, 1, "#ffe3ec"); word("ROLLZYBUNNY", W / 2, foot + 10, 6.4, LINE, { gap: 1 });
    const px = x + w - 15, py = y + h - 15; ["#.......", "##......", "#o#.....", "#oo#....", "#ooo#...", "#oooo#..", "#ooooo#.", "#ooo###.", "#o#oo#..", "##.#oo#.", "....##.."].forEach((s, j) => [...s].forEach((p, i) => p !== "." && box(c, px + i, py + j, 1, 1, p === "#" ? DEEP : "#fff")));
  }
  if (style === "album") { // a little stall: the name on its sign, and every photo with its own sticker under it
    box(c, 0, 0, W, H, "#fff"); for (let x = 0; x < W; x += 20) box(c, x, 0, 10, H, "#ffb3c980"); for (let y = 0; y < H; y += 20) box(c, 0, y, W, 10, "#ffb3c980");
    const roof = tall ? 22 : 13; for (let i = 0; i < 10; i++) { const f = i % 2 ? "#fff" : "#f4628f"; blob(c, i * 18 - 1, -8, 20, roof + 17, 7, LINE); blob(c, i * 18, -8, 18, roof + 16, 6, f); box(c, i * 18, roof, 18, 2, i % 2 ? "#ffd3e0" : "#d93d73"); }
    const y0 = tall ? 39 : 28, high = named(W / 2, y0, { fill: HOT, ink: "#fff", says: "#fff", num: "#ffe08a", love: "#ffb3cb" }), from = y0 + high + (tall ? 11 : 9), room = H - 20 - from, wide2 = 164;
    const best = Array.from({ length: n }, (_, i) => i + 1).map((cols) => { const rows = Math.ceil(n / cols), w = Math.min(wide2 / cols, 130), h = room / rows, tag = Math.min(w * 0.8, h * 0.34, 32); return { cols, rows, w, h, tag, bad: Math.abs(Math.log((h - tag) / w / 1.12)) + (Math.ceil(n / rows) < cols ? 9 : 0) }; }).sort((a, b) => a.bad - b.bad)[0], { rows, h, tag } = best, w = Math.min(best.w, h * 0.95), ph = Math.min(h - tag - 5, w * 1.4);
    const sizes = Array.from({ length: rows }, (_, i) => Math.floor(n / rows) + (i < n % rows ? 1 : 0)), seats = sizes.flatMap((row, r) => Array.from({ length: row }, (_, k) => [r, k, row]));
    list.forEach((e, i) => { const [r, k, row] = seats[i], x = Math.round(W / 2 - row * w / 2 + k * w + 1), W2 = Math.round(w - 2), y = Math.round(from + r * h + (room / rows - ph - tag - 5) / 2), H2 = Math.round(ph + tag + 3); blob(c, x + 1, y + 2, W2, H2, 2, "#e88aa8"); blob(c, x, y, W2, H2, 2, LINE); blob(c, x + 1, y + 1, W2 - 2, H2 - 2, 1, "#fff"); shot(photos[i], { ...e, at: [e.at[0], e.at[1], 1] }, x + 2, y + 2, W2 - 4, Math.round(ph) - 2); const d = tag * 1.08; c.drawImage(thing(e.id), x + W2 / 2 - d / 2, y + ph + (H2 - ph) / 2 - d / 2, d, d); });
    blob(c, W / 2 - 42, H - 16, 84, 12, 4, "#fff"); word("ROLLZYBUNNY", W / 2, H - 7.6, 6.4, LINE, { gap: 1 });
  }
  if (style === "event") { // one event: its photo as a print, its sticker, its name, day and place
    await letters(); const ink = "#a81d52", low = 238, [x, y, w, h] = [19, 36, 142, 190]; c.fillStyle = "#ffc4d3"; c.fillRect(0, 0, W, H); c.fillStyle = "#ffb6cb"; for (let i = 0; i < W; i += 20) c.fillRect(i, 0, 10, H); dots(c, W, H, "#ffd9e4"); scallop(c, low, W, H - low, "#fff6ee"); dots2(c, low + 6, W, H);
    blob(c, 34, 8, 112, 20, 5, ink); blob(c, 35, 9, 110, 18, 4, "#fff"); blob(c, 37, 11, 106, 14, 3, "#ffe3ec"); c.font = "700 12px Silkscreen, monospace"; c.fillStyle = ink; c.textAlign = "center"; c.fillText("ROSE 2026", W / 2 + 0.5, 22.4); c.textAlign = "left";
    const lines = split(note.trim(), 88, (s) => { font(9, 600); return c.measureText(s).width; }), chin = lines.length ? 9 + lines.length * 13 : 7;
    c.fillStyle = "#e26c93"; c.fillRect(x + 4, y + 5, w - 2, h - 2); blob(c, x, y, w, h, 3, ink); blob(c, x + 1, y + 1, w - 2, h - 2, 2, "#fff"); shot(photos[0], pic, x + 7, y + 7, w - 14, h - 7 - chin);
    lines.forEach((s, i) => text(s, x + 10, y + h - chin + 13 + i * 13, 9, { fill: "#7d1240", mid: false, w: 600, max: 88 })); const st = lines.length ? 50 : 60; c.drawImage(thing(ev.id, true), W - 10 - st, low + 6 - st, st, st);
    const cut = (m) => split(ev.name, m, (s) => span(s, 2 / 3, 999).w); let title = cut(152); const two = title.length > 1; for (let m = 144; two && m > 80 && cut(m).length === title.length; m -= 8) title = cut(m); title.forEach((s, i) => line(s, W / 2, (two ? 261 : 267) + i * 14.5, 2 / 3, { max: 160 })); text(`${tight(ev.date)} · ${ev.place}`, W / 2, two ? 294 : 286, 9.4, { fill: DEEP, max: 160, w: 600 }); sign();
  }
  return cv;
}
