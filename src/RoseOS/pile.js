/** Stickers that fall from above, bounce and come to rest on each other. Sizes are in pixels of the drawing. */
import { thing } from "./things.js";

export class Pile {
  constructor(cv, ids, { W, H, k, s, floor, x0 = 0, x1 = W, from = -60, calm, met }) {
    const d = Math.min(2, devicePixelRatio || 1), R = 17 * s; cv.width = Math.round(W * k * d); cv.height = Math.round(H * k * d);
    Object.assign(this, { cv, c: cv.getContext("2d"), z: k * d, k, W, H, s, R, floor, x0, x1, met, down: 0, t: 0, last: 0, still: 0, at: null });
    const gap = Math.min(0.3, 2.3 / ids.length); this.balls = ids.map((id, i) => ({ im: thing(id, true), x: W * (0.5 + (((i * 0.618 + 0.5) % 1) - 0.5) * Math.min(0.62, 260 / W)), y: from, vx: ((i * 37) % 19) * 4 - 36, vy: 60, a: (((i * 53) % 17) - 8) / 14, w: 0, t: 0.7 + i * gap, met: false }));
    if (calm) { for (let i = 0; i < 1100; i++) this.move(1 / 120); this.draw(); } else this.raf = requestAnimationFrame(this.step);
  }
  step = (now) => {
    const dt = Math.min(0.04, (now - (this.last || now)) / 1000); this.last = now; this.left = (this.left || 0) + dt; while (this.left > 1 / 120) { this.move(1 / 120); this.left -= 1 / 120; }
    this.draw(); if (this.still < 90 || this.at) this.raf = requestAnimationFrame(this.step); else { this.raf = 0; this.last = 0; }
  };
  /** The pointer nudges the stickers away; null when it has left. */
  poke(p) { this.at = p; this.still = 0; if (!this.raf && this.last === 0) this.raf = requestAnimationFrame(this.step); }
  /** Everything jumps, as when the jar is shaken. */
  hop() { this.balls.forEach((b, i) => { b.vy = -150 - ((i * 71) % 130); b.vx = ((i * 47) % 160) - 80; b.w = ((i * 31) % 9) - 4; }); this.still = 0; if (!this.raf && this.last === 0) this.raf = requestAnimationFrame(this.step); }
  move(dt) {
    this.t += dt; const { x0, x1, R, floor } = this, on = this.balls.filter((b) => b.t < this.t); let busy = on.length < this.balls.length;
    for (const b of on) { b.vy += 760 * dt; if (this.at) { const dx = b.x - this.at[0], dy = b.y - this.at[1], far = Math.hypot(dx, dy) || 1; if (far < R + 12) { b.vx += (dx / far) * 900 * dt; b.vy += (dy / far) * 1500 * dt; } } b.x += b.vx * dt; b.y += b.vy * dt; b.w += (b.vx / R - b.a * 34 - b.w * 5) * dt; b.a += b.w * dt; }
    for (let r = 0; r < 4; r++) {
      for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) {
        const a = on[i], b = on[j], dx = b.x - a.x, dy = b.y - a.y, far = Math.hypot(dx, dy) || 1, deep = R * 2 - far; if (deep <= 0) continue;
        const nx = dx / far, ny = dy / far, v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; a.x -= nx * deep * 0.4; a.y -= ny * deep * 0.4; b.x += nx * deep * 0.4; b.y += ny * deep * 0.4;
        if (v < 0) { const p = v * (v < -40 ? 0.62 : 0.5); a.vx += nx * p; a.vy += ny * p; b.vx -= nx * p; b.vy -= ny * p; }
      }
      for (const b of on) { if (b.x < x0 + R) { b.x = x0 + R; b.vx = Math.abs(b.vx) * 0.4; } if (b.x > x1 - R) { b.x = x1 - R; b.vx = -Math.abs(b.vx) * 0.4; } if (b.y > floor - R) { b.y = floor - R; b.vy = b.vy > 70 ? -b.vy * 0.36 : 0; b.vx *= 0.97; } }
    }
    for (const b of on) if (!b.met && b.t < this.t - 0.55) { b.met = true; this.met?.(++this.down); }
    for (const b of on) { b.vx *= 0.996; b.vy *= 0.999; if (Math.hypot(b.vx, b.vy) > 14) busy = true; } this.still = busy ? 0 : this.still + 1;
  }
  draw() {
    const { c, z, s } = this; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height); c.imageSmoothingEnabled = false;
    for (const b of this.balls) if (b.t < this.t) { c.setTransform(z, 0, 0, z, b.x * z, b.y * z); c.rotate(b.a); c.drawImage(b.im, -20 * s, -20 * s, 40 * s, 40 * s); }
  }
  stop() { cancelAnimationFrame(this.raf); }
}
