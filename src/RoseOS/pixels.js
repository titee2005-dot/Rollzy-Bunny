/** The pixel art of Rose OS. Everything is painted by code, one pixel at a time. */
export const C = {
  k: "#8b2950", w: "#ffffff", s: "#ffe1ea", p: "#ffa9c2", b: "#ff8fb0",
  l: "#ffbdd0", r: "#ff86aa", d: "#f4538a", D: "#c92a63", g: "#63c08a", G: "#3f9a6b", m: "#a9e3bb",
  y: "#ffd970", Y: "#f3a93c", c: "#fff4e6", v: "#8fc7f2", V: "#d6eefd", n: "#b9745f",
};

const make = (w, h) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; return cv; };

/** Turn rows of letters into a small canvas. A dot is empty. */
export function sprite(rows, swap = {}) {
  const cv = make(rows[0].length, rows.length), ctx = cv.getContext("2d");
  rows.forEach((row, y) => [...row].forEach((ch, x) => { const f = swap[ch] || C[ch]; if (f) { ctx.fillStyle = f; ctx.fillRect(x, y, 1, 1); } }));
  return cv;
}

const HEAD = [
  "...kkk......kkk...",
  "..kwwwk....kwwwk..",
  "..kwpwk....kwpwk..",
  "..kwpwk....kwpwk..",
  "..kwppk....kppwk..",
  "..kwppwk..kwppwk..",
  "...kwwwkkkkwwwk...",
  "..kwwwwwwwwwwwwk..",
  ".kwwwwwwwwwwwwwwk.",
  "kwwwwwwwwwwwwwwwwk",
  "kwwwwwwwwwwwwwwwwk",
  "kwwwwwwwwwwwwwwwwk",
  "kwwwwwwwwwwwwwwwwk",
  "kswwwwwwwwwwwwwwsk",
  ".kswwwwwwwwwwwwsk.",
  "..kksssssssssskk..",
];
const BODY = [
  "..kwwwwwwwwwwk..",
  ".kwwwwwwwwwwwwk.",
  ".kwkwwwwwwwwkwk.",
  ".kwkwwwwwwwwkwk.",
  ".kkwwwwwwwwwwkk.",
  "..kwwwwwwwwwwk..",
  "..kswwwwwwwwsk..",
];
const FOOT = [".kkkk.", "kwwwwk", "kswwsk", ".kkkk."];
const FACE = {
  open: ["..kw........wk..", "..kk........kk..", "..kk........kk..", "bb...k.kk.k...bb", "bb....k..k....bb"],
  blink: ["................", "................", "..kk........kk..", "bb...k.kk.k...bb", "bb....k..k....bb"],
  happy: ["................", "..kk........kk..", ".k..k......k..k.", "bb....kkkk....bb", "bb....kddk....bb"],
  dizzy: [".k.k........k.k.", "..k..........k..", ".k.k........k.k.", "bb....kkkk....bb", "bb...k....k...bb"],
  sleep: ["................", "................", ".kkk........kkk.", "bb.....kk.....bb", "bb............bb"],
  eat: ["................", "..kk........kk..", "..kk........kk..", "bb....kkkk....bb", "bb....kkkk....bb"],
};
const BOW = ["kk...kk", "kdkkkdk", "kddkddk", "kdkkkdk", "kk...kk"];

let art;
/** Every sprite, painted once on first use. */
export function sprites() {
  if (art) return art;
  const S = (rows, swap) => sprite(rows, swap);
  art = {
    head: S(HEAD), body: S(BODY), foot: S(FOOT), bow: S(BOW),
    face: Object.fromEntries(Object.entries(FACE).map(([k, v]) => [k, S(v)])),
    leafR: S([".....kkk.", "...kkmmgk", "..kmmmggk", ".kmmgggk.", ".kmggGk..", "..kkkk..."]),
    sepal: S(["k.....k", "gk...kg", "ggkkkgg", ".ggggg."]),
    hollow: S([".rr.rr.", "rwwrwwr", "rwwwwwr", "rwwwwwr", ".rwwwr.", "..rwr..", "...r..."]),
    heart: S([".kk.kk.", "krrkrrk", "krwrrrk", "krrrrdk", ".krrdk.", "..kdk..", "...k..."]),
    tiny: S(["d.d", "ddd", ".d."]),
    star: S(["..y..", "..y..", "yywyy", "..y..", "..y.."]),
    note: S(["..kkk", "..k.k", "..k..", "kkk..", "kkk.."]),
    zed: S(["kkkk", "..k.", ".k..", "kkkk"]),
    petal: S([".dd", "dld", "dd."]),
    can: S(["..kkkk......", ".k....k.....", ".kkkkkk...kk", "kvVVvvk..kvk", "kvVvvvkkkvk.", "kvvvvvvvvk..", "kvvvvvkkk...", ".kkkkkk....."]),
    drop: S(["v", "v"]),
    crown: S(["y...y...y", "yy.yyy.yy", "yyyyyyyyy", "YYdYYYdYY"]),
    cloud: S(["....wwww....", "..wwwwwwww..", ".wwwwwwwwwww", "wwwwwwwwwwww"]),
    bud: S(["...kkk...", "..krrdk..", ".krlrrdk.", "krlrrkrdk", "krlrkrrdk", "krrkrrrdk", ".krkrrdk.", "gGkkkkkGg", ".gGgggGg.", "...gGg..."]),
  };
  return art;
}

/** A front-facing rose of any radius, as a small canvas centred on its middle. */
const roses = new Map();
export function rose(R, { hole = 0 } = {}) {
  const key = `${R}/${hole}`;
  if (roses.has(key)) return roses.get(key);
  const pad = 2, n = R * 2 + 1 + pad * 2, o = R + pad, px = new Array(n * n).fill(null);
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < n && y < n) px[y * n + x] = c; };
  const disc = (cx, cy, q, tones, line) => {
    const [hi, mid, lo] = tones, a = Math.atan2(cy, cx);
    for (let y = Math.floor(cy - q - 1); y <= cy + q + 1; y++) for (let x = Math.floor(cx - q - 1); x <= cx + q + 1; x++) {
      const u = x - cx, v = y - cy, e = Math.hypot(u, v);
      if (e > q + 0.35) continue;
      const out = (u * Math.cos(a) + v * Math.sin(a)) / q; // 1 at the outer lip of the petal
      let c = mid;
      if (out > 0.42 && e < q - 0.7) c = hi;
      if (out < -0.2) c = lo;
      if (e > q - 0.62) c = line;
      put(x + o, y + o, c);
    }
  };
  const ring = (count, dist, q, off, tones, line) => {
    for (let i = 0; i < count; i++) { const t = off + (i / count) * Math.PI * 2; disc(Math.cos(t) * dist, Math.sin(t) * dist * 0.96, q, tones, line); }
  };
  const T = [[C.l, C.r, C.d], [C.r, C.d, C.D], ["#ffd2df", C.l, C.r]];
  if (R >= 20) {
    ring(7, R * 0.62, R * 0.38, -1.57, [C.r, C.d, C.D], C.D);
    ring(6, R * 0.5, R * 0.42, -1.1, T[0], C.D);
    ring(5, R * 0.36, R * 0.38, -1.75, T[2], C.D);
    ring(4, R * 0.22, R * 0.3, -1.2, T[0], C.D);
  } else if (R >= 6) {
    ring(5, R * 0.5, R * 0.5, -1.57, [C.l, C.r, C.d], C.D);
    ring(5, R * 0.34, R * 0.42, -0.94, T[2], C.D);
    if (R >= 10) ring(4, R * 0.2, R * 0.32, -1.3, T[0], C.D);
  } else disc(0, 0.01, R, T[0], C.D);
  // the curled heart of the flower
  const core = R * (R >= 10 ? 0.3 : 0.42);
  for (let y = -Math.ceil(core); y <= core; y++) for (let x = -Math.ceil(core); x <= core; x++) {
    const e = Math.hypot(x, y); if (e > core + 0.3) continue;
    const step = Math.max(2.2, core / 2.4), t = (Math.atan2(y, x) + Math.PI) / (Math.PI * 2);
    const band = ((e / step - t) % 1 + 1) % 1;
    put(x + o, y + o, e > core - 0.6 ? C.D : band < 0.42 && e > 0.6 ? C.D : e < core * 0.45 ? C.d : C.r);
  }
  const cv = make(n, n), ctx = cv.getContext("2d");
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let c = px[y * n + x];
    if (!c && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => px[(y + b) * n + x + a] && x + a >= 0 && x + a < n)) c = C.k;
    if (hole && Math.hypot(x - o, y - o) < hole) c = null;
    if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
  roses.set(key, cv);
  return cv;
}

/** The bunny. x,y is the middle of its feet. */
export function bunny(ctx, x, y, { face = "open", bob = 0, step = 0, squash = 0, flip = false, bow = true } = {}) {
  const a = sprites(); x = Math.round(x); y = Math.round(y);
  ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(a.foot, -7, -4 - (step === 1 ? 1 : 0)); ctx.drawImage(a.foot, 1, -4 - (step === 2 ? 1 : 0));
  ctx.drawImage(a.body, -8, -9 + squash);
  const hy = -24 + bob + squash;
  ctx.drawImage(a.head, -9, hy); ctx.drawImage(a.face[face], -8, hy + 9);
  if (bow) ctx.drawImage(a.bow, 1, hy + 4);
  ctx.restore();
}

const GLYPH = {
  0: ["###", "#.#", "#.#", "#.#", "###"], 1: [".#.", "##.", ".#.", ".#.", "###"], 2: ["###", "..#", "###", "#..", "###"], 3: ["###", "..#", ".##", "..#", "###"], 4: ["#.#", "#.#", "###", "..#", "..#"],
  5: ["###", "#..", "###", "..#", "###"], 6: ["###", "#..", "###", "#.#", "###"], 7: ["###", "..#", ".#.", ".#.", ".#."], 8: ["###", "#.#", "###", "#.#", "###"], 9: ["###", "#.#", "###", "..#", "###"],
  L: ["#..", "#..", "#..", "#..", "###"], V: ["#.#", "#.#", "#.#", "#.#", ".#."], "/": ["..#", "..#", ".#.", "#..", "#.."],
};
export function text(ctx, str, x, y, color = C.k) {
  ctx.fillStyle = color;
  for (const ch of String(str)) { (GLYPH[ch] || []).forEach((r, j) => [...r].forEach((c, i) => c === "#" && ctx.fillRect(x + i, y + j, 1, 1))); x += ch === " " ? 2 : 4; }
}

/** The plant: grows with every event, but even one event already gives a flower bud. */
export function plant(ctx, x, y, level, { sway = 0, pop = 0 } = {}) {
  const a = sprites();
  ctx.fillStyle = C.k; ctx.fillRect(x - 9, y - 1, 19, 4); ctx.fillRect(x - 7, y - 3, 15, 2); ctx.fillStyle = C.n; ctx.fillRect(x - 8, y - 1, 17, 3); ctx.fillRect(x - 6, y - 2, 13, 2);
  if (!level) { ctx.drawImage(a.heart, x - 3, y - 7); return { x, y: y - 6, r: 4 }; }
  const tall = Math.round(11 + Math.min(level, 15) * 1.25), R = level < 3 ? 0 : Math.round(6 + (level - 3) * 0.72), top = y - tall;
  const at = (k) => Math.round(sway * k * k);
  for (let i = 0; i <= tall; i++) { const cx = x + at(i / tall); ctx.fillStyle = C.k; ctx.fillRect(cx - 1, y - 2 - i, 4, 1); ctx.fillStyle = C.G; ctx.fillRect(cx, y - 2 - i, 2, 1); ctx.fillStyle = C.g; ctx.fillRect(cx, y - 2 - i, 1, 1); }
  const leaves = Math.min(4, 1 + Math.floor(level / 3)), room = tall - (R ? R * 0.7 : 4);
  for (let i = 0; i < leaves; i++) {
    const k = (i + 0.55) / (leaves + 0.3), ly = Math.round(y - 4 - room * k), lx = x + at(k * room / tall);
    ctx.save(); ctx.translate(i % 2 ? lx + 2 : lx, ly); if (!(i % 2)) ctx.scale(-1, 1); ctx.drawImage(a.leafR, 0, -5); ctx.restore();
  }
  const fx = x + at(1) + 1, fy = top - (R ? Math.round(R * 0.55) : 6);
  if (!R) ctx.drawImage(a.bud, fx - 5, fy - (level > 1 ? 4 : 2) + 1);
  else { const f = rose(R + pop); ctx.drawImage(f, fx - (f.width >> 1), fy - (f.height >> 1)); if (level >= 15) ctx.drawImage(a.crown, fx - 4, fy - R - 5); }
  return { x: fx, y: fy, r: R || 5 };
}

/** Garden behind the plant. */
export function garden(ctx, W, H, t, night) {
  const a = sprites(), sky = night ? ["#a24a86", "#c5679a", "#e58bb0"] : ["#ffe9f0", "#ffdde8", "#ffd0df"];
  ctx.fillStyle = sky[0]; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = sky[1]; ctx.fillRect(0, Math.round(H * 0.3), W, H);
  ctx.fillStyle = sky[2]; ctx.fillRect(0, Math.round(H * 0.48), W, H);
  if (night) { ctx.fillStyle = "#ffe9a8"; [[9, 17], [26, 11], [44, 19], [63, 9], [71, 25]].forEach(([x, y], i) => (Math.floor(t * 1.5 + i) % 4 ? ctx.fillRect(x, y, 1, 1) : ctx.fillRect(x - 1, y, 3, 1))); }
  ctx.globalAlpha = night ? 0.35 : 1;
  ctx.drawImage(a.cloud, Math.round(((t * 1.6) % (W + 24)) - 14), 13); ctx.drawImage(a.cloud, Math.round(((t * 1.1 + 50) % (W + 24)) - 14), 24);
  ctx.globalAlpha = 1;
  const g = Math.round(H * 0.74);
  ctx.fillStyle = night ? "#d9739f" : "#ffb9cd"; for (let x = 0; x < W; x++) { const h = Math.round(5 + 3 * Math.sin(x * 0.11 + 1) + 2 * Math.sin(x * 0.05)); ctx.fillRect(x, g - h - 4, 1, h + 6); }
  ctx.fillStyle = "#fff"; for (let x = 2; x < W; x += 7) { ctx.fillRect(x, g - 8, 4, 10); ctx.fillRect(x + 1, g - 9, 2, 1); } ctx.fillRect(0, g - 5, W, 2);
  ctx.fillStyle = "#ffdbe6"; for (let x = 2; x < W; x += 7) ctx.fillRect(x + 3, g - 8, 1, 10); ctx.fillRect(0, g - 4, W, 1);
  ctx.fillStyle = night ? "#c95e8d" : "#ff9fbc"; ctx.fillRect(0, g, W, H - g);
  ctx.fillStyle = night ? "#d56e9a" : "#ffafc8"; for (let y = g + 1, j = 0; y < H; y += 4, j++) for (let x = (j % 2) * 5 - 2; x < W; x += 10) ctx.fillRect(x, y, 5, 4);
  ctx.fillStyle = night ? "#b04b7c" : "#ff87ab"; for (let x = 0; x < W; x++) if ((x * 7) % 5 < 3) ctx.fillRect(x, g, 1, 1);
}

const NUMERALS = [
  ".####.|##..##|##..##|##..##|##..##|##..##|##..##|.####.", "..##..|.###..|####..|..##..|..##..|..##..|..##..|######", ".####.|##..##|....##|...###|..###.|.###..|##....|######", ".####.|##..##|....##|..###.|....##|....##|##..##|.####.", "...##.|..###.|.####.|##.##.|##.##.|######|...##.|...##.",
  "######|##....|#####.|....##|....##|....##|##..##|.####.", ".####.|##..##|##....|#####.|##..##|##..##|##..##|.####.", "######|....##|....##|...##.|...##.|..##..|..##..|..##..", ".####.|##..##|##..##|.####.|##..##|##..##|##..##|.####.", ".####.|##..##|##..##|##..##|.#####|....##|##..##|.####.",
];
const figures = [];
/** One white digit, 6 by 8 pixels, drawn to be read at a glance. */
export function numeral(d) {
  if (figures[d]) return figures[d]; const cv = document.createElement("canvas"); cv.width = 6; cv.height = 8; const c = cv.getContext("2d"); c.fillStyle = "#fff";
  NUMERALS[d].split("|").forEach((r, y) => [...r].forEach((p, x) => p === "#" && c.fillRect(x, y, 1, 1))); return (figures[d] = cv);
}
