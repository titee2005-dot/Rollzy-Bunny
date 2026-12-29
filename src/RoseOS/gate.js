import { crop, fine, picture, PORTRAITS, small } from "./data.js";
import { canvas } from "./paint.js";
import { rose, sprites } from "./pixels.js";

/** The entrance: a little pink computer showing Rose, and a white bunny holding on from behind. */

const K = "#b8275c", BACK = "#ffeaf1", FLOOR = "#ffd3e0";
const SCREEN = [-30, 8, 60, 48]; // the glass, in pixels of the drawing
const clamp = (v) => Math.min(1, Math.max(0, v)), lerp = (a, b, t) => a + (b - a) * t;
const back = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, out = (t) => 1 - (1 - t) ** 3, both = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/** A filled shape with round pixel corners. */
function blob(c, x, y, w, h, r, fill) {
  c.fillStyle = fill;
  for (let j = 0; j < h; j++) { const d = Math.max(r - j - 0.5, r - (h - j) + 0.5, 0), cut = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0; c.fillRect(x + cut, y + j, w - cut * 2, 1); }
}
const edged = (c, x, y, w, h, r, fill, line = K) => { blob(c, x, y, w, h, r, line); blob(c, x + 1, y + 1, w - 2, h - 2, Math.max(1, r - 1), fill); };
/** Draw one part of the scene on its own small canvas. ox, oy is where its zero point sits. */
const part = (w, h, ox, oy, draw) => { const [cv, c] = canvas(w, h); c.translate(ox, oy); draw(c); return { cv, ox, oy }; };

const computer = () => part(84, 92, 42, 4, (c) => {
  edged(c, -30, 74, 60, 9, 3, "#ff9dbd"); c.fillStyle = "#ffd0df"; c.fillRect(-27, 75, 54, 1); c.fillStyle = "#f27ba4"; c.fillRect(-28, 80, 56, 2);
  c.fillStyle = K; c.fillRect(-17, 68, 34, 7); c.fillStyle = "#f27ba4"; c.fillRect(-16, 68, 32, 6);
  edged(c, -39, 0, 78, 71, 8, "#f27ba4"); blob(c, -38, 1, 76, 66, 7, "#ffd8e4"); blob(c, -37, 3, 75, 64, 6, "#ffabc6");
  edged(c, -33, 5, 66, 54, 6, "#ff8db1"); blob(c, SCREEN[0] - 1, SCREEN[1] - 1, SCREEN[2] + 2, SCREEN[3] + 2, 5, K);
  const [cv, h] = canvas(84, 92); h.translate(42, 4); blob(h, ...SCREEN, 4, "#000"); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "destination-out"; c.drawImage(cv, 0, 0); c.restore();
  c.fillStyle = K; c.fillRect(-29, 62, 17, 2); c.fillStyle = "#ffd8e4"; c.fillRect(-29, 64, 17, 1);
});
const head = () => part(58, 44, 29, 29, (c) => {
  blob(c, -24, -25, 48, 44, 21, K); blob(c, -23, -24, 46, 42, 20, "#ffdce7"); blob(c, -23, -24, 45, 38, 20, "#fff");
});
const ear = () => part(15, 38, 7, 36, (c) => { edged(c, -7, -36, 14, 38, 7, "#fff"); blob(c, -3, -30, 6, 26, 3, "#ffa9c4"); });
const paw = () => part(16, 12, 8, 5, (c) => { edged(c, -8, -5, 15, 11, 5, "#fff"); c.fillStyle = "#ffc3d6"; c.fillRect(-3, 1, 1, 4); c.fillRect(1, 1, 1, 4); });
/** Draw one eye: open, closed or smiling. */
function eye(c, x, y, mood) {
  c.fillStyle = "#6d1f3f";
  if (mood === "shut") c.fillRect(x - 2, y + 2, 5, 1);
  else if (mood === "happy") { c.fillRect(x - 2, y + 1, 1, 2); c.fillRect(x - 1, y, 1, 1); c.fillRect(x, y - 1, 1, 1); c.fillRect(x + 1, y, 1, 1); c.fillRect(x + 2, y + 1, 1, 2); }
  else { c.fillRect(x - 1, y - 2, 3, 6); c.fillRect(x - 2, y - 1, 5, 4); c.fillStyle = "#fff"; c.fillRect(x - 1, y - 1, 1, 2); }
}

export class Door {
  constructor(cv, hole, calm) {
    Object.assign(this, { cv, hole, calm, c: cv.getContext("2d"), t: calm ? 9 : 0, last: 0, leave: 0, aim: [0, 0], look: [0, 0], bits: [], face: 0, shown: 0, duck: 9, joy: 9 });
    this.art = { box: computer(), head: head(), ear: ear(), paw: paw(), rose: { cv: rose(7), ox: rose(7).width / 2, oy: rose(7).height / 2 } };
    this.pics = []; this.load(0);
    this.move = (e) => { this.aim = [clamp(0.5 + (e.clientX - this.x) / 600) - 0.5, clamp(0.5 + (e.clientY - this.y) / 600) - 0.5]; };
    this.tap = (e) => this.touch((e.clientX - this.x) / this.k, (e.clientY - this.y) / this.k);
    this.size(); this.watch = new ResizeObserver(() => this.size()); this.watch.observe(hole); this.watch.observe(cv.parentElement); addEventListener("pointermove", this.move); cv.addEventListener("pointerdown", this.tap);
    const loop = (now) => { this.raf = requestAnimationFrame(loop); const dt = Math.min(0.04, (now - (this.last || now)) / 1000); this.last = now; this.step(dt); this.paint(); }; this.raf = requestAnimationFrame(loop);
  }
  /** The photos for the glass come one after the other, so the first one and the letters are not kept waiting by the rest. */
  async load(i) { for (const big = fine(); i < PORTRAITS.length && !this.over; i++) this.pics[i] = await picture(big ? PORTRAITS[i].img : small(PORTRAITS[i].img)).catch(() => null); }
  stop() { this.over = true; cancelAnimationFrame(this.raf); this.watch.disconnect(); removeEventListener("pointermove", this.move); this.cv.removeEventListener("pointerdown", this.tap); }
  size() {
    const W = innerWidth, H = innerHeight, dpr = Math.min(3, devicePixelRatio || 1), r = this.hole.getBoundingClientRect(), key = [W, H, Math.round(r.height), Math.round(r.width)].join(); if (key === this.key) return; this.key = key;
    this.cv.width = W * dpr; this.cv.height = H * dpr; this.cv.style.width = `${W}px`; this.cv.style.height = `${H}px`;
    // the drawing is 84 wide and 146 high, ears included; top has no transform yet when the page opens
    const k = Math.max(1, Math.floor(Math.min(r.width / 84, r.height / 148) * dpr) / dpr); Object.assign(this, { W, H, dpr, k, x: Math.round(this.hole.offsetLeft + r.width / 2), y: Math.round(this.hole.offsetTop + r.height - 88 * k), shots: [] });
    this.petals ||= Array.from({ length: 9 }, (_, i) => ({ x: Math.random(), y: i / 9, v: 0.035 + Math.random() * 0.03, a: i, w: 0.4 + Math.random() }));
  }
  touch(x, y) {
    if (this.leave || this.t < 1.4) return; const [sx, sy, sw, sh] = SCREEN;
    if (x > sx && x < sx + sw && y > sy && y < sy + sh) this.next(); else if (Math.abs(x) < 26 && y < 6 && y > -62) { this.duck = 0; this.said = false; this.onPoke?.(); }
  }
  next() { for (let i = 1; i <= PORTRAITS.length; i++) { const n = (this.face + i) % PORTRAITS.length; if (this.pics[n]) { this.old = this.face; this.face = n; this.shown = this.t; return; } } }
  /** The bunny looks down at the name and nods while the fan types. */
  watchName(on) { this.reading = on; } nod() { this.nodding = this.t; }
  hearts(n) { for (let i = 0; i < n; i++) this.bits.push({ x: this.x + (Math.random() - 0.5) * 44 * this.k, y: this.y - 26 * this.k, u: (Math.random() - 0.5) * 130, v: -110 - Math.random() * 110, t: -i * 0.04, s: 0.75 + Math.random() * 0.5 }); }
  /** Go through the screen. onOpen runs once the glass is white, onGone at the end. */
  go(onOpen, onGone) { if (this.leave) return; this.leave = 0.0001; this.joy = 0; this.hearts(6); Object.assign(this, { onOpen, onGone }); }
  step(dt) {
    this.t += dt; this.duck += dt; this.joy += dt; const eyes = this.reading ? [0, 0.5] : this.aim; this.look = this.look.map((v, i) => v + (eyes[i] - v) * Math.min(1, dt * 7));
    if (this.duck > 0.62 && !this.said) { this.said = true; if (this.duck < 2) { this.joy = 0; this.hearts(5); } }
    if (!this.leave && this.t - this.shown > 5.5) this.next();
    for (const p of this.petals) { p.y += p.v * dt; p.x += Math.sin(this.t * 0.7 + p.a) * 0.012 * dt; p.a += p.w * dt; if (p.y > 1.05) { p.y = -0.05; p.x = Math.random(); } }
    for (const b of this.bits) { b.t += dt; if (b.t > 0) { b.x += b.u * dt; b.y += b.v * dt; b.v += 90 * dt; } } this.bits = this.bits.filter((b) => b.t < 1.4);
    if (this.leave) { this.leave += dt; if (this.leave > 0.42 && this.onOpen) { const f = this.onOpen; this.onOpen = null; this.open = true; f(); } if (this.leave > 1.75 && this.onGone) { const f = this.onGone; this.onGone = null; f(); } }
  }
  shot(i) { // the photo at the size of the glass, made once
    if (!this.pics[i]) return null; if (this.shots[i]) return this.shots[i]; const [, , w, h] = SCREEN, [cv, c] = canvas(Math.round(w * this.k * this.dpr), Math.round(h * this.k * this.dpr)); c.imageSmoothingQuality = "high"; c.drawImage(this.pics[i], ...crop(this.pics[i], PORTRAITS[i].at, w / h), 0, 0, cv.width, cv.height); return (this.shots[i] = cv);
  }
  put(p, x, y, turn = 0, sx = 1, sy = 1) { const { c } = this; c.save(); c.translate(x, y); if (turn) c.rotate(turn); c.scale(sx, sy); c.drawImage(p.cv, -p.ox, -p.oy); c.restore(); }
  paint() {
    const { c, W, H, dpr, t, k } = this, [, sy, sw, sh] = SCREEN, a = sprites(), go = this.calm ? (this.leave > 0.42 ? 1 : 0) : both(clamp((this.leave - 0.5) / 1.2));
    // the camera: at the end the glass is a little larger than the window
    const far = Math.max(W / (sw * k), H / (sh * k)) * 1.12, z = far ** go, cy = this.y + (sy + sh / 2) * k, mx = lerp(this.x, W / 2, go), my = lerp(cy, H / 2, go), q = k * z, ox = mx, oy = my - (sy + sh / 2) * q;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.imageSmoothingEnabled = false; const floor = oy + 73 * q; c.fillStyle = BACK; c.fillRect(0, 0, W, H); c.fillStyle = FLOOR; if (floor < H) c.fillRect(0, floor, W, H - floor);
    for (const p of this.petals) { const s = 1.1 * Math.min(4, k), py = p.y * H; c.save(); c.globalAlpha = clamp(t) * (1 - go); c.translate(p.x * W, py); c.rotate(p.a); c.drawImage(a.petal, -1.5 * s, -1.5 * s, 3 * s, 3 * s * (0.6 + 0.4 * Math.abs(Math.sin(p.a * 1.7)))); c.restore(); }
    const land = clamp((t - 0.1) / 0.6), up = back(land), squash = 1 + 0.07 * Math.sin(clamp((t - 0.55) / 0.35) * Math.PI);
    c.save(); c.globalAlpha = clamp(t / 0.25); c.translate(ox, oy + (1 - up) * 60 * q); c.scale(q, q); c.fillStyle = "#f7b3c8"; blobShadow(c, up);
    this.bunny(t); c.translate(0, 83); c.scale(squash, 2 - squash); c.translate(0, -83);
    this.glass(t); this.put(this.art.box, 0, 0); const led = this.reading ? 0.6 + 0.4 * Math.sin(t * 9) : 0.75 + 0.25 * Math.sin(t * 2.4); c.globalAlpha = led; c.drawImage(a.heart, 22, 60.5, 7, 6); c.globalAlpha = 1; this.paws(t); c.restore();
    c.globalAlpha = 1; for (const b of this.bits) if (b.t > 0) { const s = 3.4 * Math.min(4, k) * b.s * back(clamp(b.t / 0.25)); c.globalAlpha = clamp((1.4 - b.t) * 2.2); c.drawImage(a.heart, b.x - s * 1.1, b.y - s, s * 2.2, s * 2); } c.globalAlpha = 1;
    if (this.calm && this.open) c.clearRect(0, 0, W, H);
  }
  /** How far the bunny is hidden behind the computer: 0 up, 1 down. */
  hide(t) { const rise = 1 - back(clamp((t - 0.85) / 0.55)), d = this.duck; return rise + (d < 0.2 ? out(d / 0.2) : d < 0.6 ? 1 : 1 - back(clamp((d - 0.6) / 0.4))) * (d < 1 ? 1 : 0); }
  bunny(t) {
    const { c, look } = this, down = this.hide(t), joy = this.joy < 1.7, nod = Math.max(0, 1 - (t - (this.nodding ?? -9)) / 0.25), y = -6 + down * 58 + Math.sin(t * 2.1) * 0.5 + nod * 2 - (joy ? Math.abs(Math.sin(this.joy * 9)) * 4 * clamp(1.7 - this.joy) : 0), tilt = Math.sin(t * 0.8) * 0.018 + look[0] * 0.1;
    if (down > 0.98) return; const flick = Math.max(0, Math.sin(t * 1.3) - 0.93) * 3.2;
    c.save(); c.beginPath(); c.rect(-60, -120, 120, 160); c.clip(); c.translate(look[0] * 4, y); c.rotate(tilt);
    this.put(this.art.ear, -11, -19, -0.13 + Math.sin(t * 1.7) * 0.03 - flick, 1, 1); this.put(this.art.ear, 11, -19, 0.16 + Math.sin(t * 1.7 + 1) * 0.04 + (joy ? Math.sin(this.joy * 14) * 0.08 : 0), 1, 1); this.put(this.art.head, 0, 0);
    const ex = Math.round(look[0] * 5), ey = Math.round(look[1] * 4), blink = t % 3.7 < 0.13 || (t % 7.4 > 0.26 && t % 7.4 < 0.38), mood = joy ? "happy" : blink ? "shut" : "open"; eye(c, -10 + ex, -10 + ey, mood); eye(c, 10 + ex, -10 + ey, mood);
    c.fillStyle = "#ffb3ca"; c.fillRect(-18 + ex, -5 + ey, 5, 2); c.fillRect(-17 + ex, -6 + ey, 3, 4); c.fillRect(14 + ex, -5 + ey, 5, 2); c.fillRect(15 + ex, -6 + ey, 3, 4);
    c.fillStyle = K; c.fillRect(-1 + ex, -7 + ey, 3, 1); c.fillRect(ex, -6 + ey, 1, 1); c.fillRect(-2 + ex, -5 + ey, 2, 1); c.fillRect(1 + ex, -5 + ey, 2, 1); c.fillRect(-3 + ex, -6 + ey, 1, 1); c.fillRect(3 + ex, -6 + ey, 1, 1);
    this.put(this.art.rose, 17, -21, 0.2); c.restore();
  }
  paws(t) { const d = this.hide(t); if (d > 0.7) return; const lift = Math.min(0, -d * 4), y = 1 + Math.max(0, d) * 12, wave = this.joy < 1.7 ? Math.abs(Math.sin(this.joy * 9)) * 3 * clamp(1.7 - this.joy) : 0; this.c.save(); this.c.beginPath(); this.c.rect(-60, -40, 120, 46); this.c.clip(); this.put(this.art.paw, -27, y + lift - wave); this.put(this.art.paw, 28, y + lift - wave, 0, -1, 1); this.c.restore(); }
  glass(t) {
    const { c } = this, [x, y, w, h] = SCREEN, on = clamp((t - 0.62) / 0.3), white = clamp(this.leave / 0.35);
    if (this.open) { const [cv, m] = (this.mask ||= canvas(w, h)); if (!this.cut) { blob(m, 0, 0, w, h, 4, "#fff"); this.cut = true; } c.save(); c.globalCompositeOperation = "destination-out"; c.drawImage(cv, x, y); c.restore(); c.save(); c.globalAlpha = 1 - clamp((this.leave - 0.5) / 0.55); c.drawImage(cv, x, y); c.restore(); return; }
    c.fillStyle = "#8d2350"; c.fillRect(x, y, w, h); if (!on) return;
    const hh = h * out(clamp((on - 0.35) / 0.65)) || 1; c.save(); c.beginPath(); c.rect(x, y + (h - hh) / 2, w * 1, hh); c.clip(); c.fillStyle = "#ffe3ec"; c.fillRect(x, y, w, h);
    const now = this.shot(this.face), was = this.old !== undefined && this.shot(this.old), mix = clamp((t - this.shown) / 0.45); if (was && mix < 1) c.drawImage(was, x, y, w, h); if (now) { c.globalAlpha = was ? mix : 1; c.drawImage(now, x, y, w, h); }
    c.globalAlpha = Math.max(white, 1 - clamp((t - 0.8) / 0.5)); c.fillStyle = "#fff"; c.fillRect(x, y, w, h); c.restore();
  }
}
function blobShadow(c, k) { const w = 40 * k; for (let j = -3; j <= 3; j++) { const s = w * Math.sqrt(1 - (j / 3.6) ** 2); c.fillRect(-s, 83 + j, s * 2, 1.05); } }
