import { useEffect, useRef } from "react";
import { journey } from "../engine/store.js";
import { PROJECT } from "../data/project.js";
import { frame } from "../scene/frame.js";
import { STOPS } from "../data/stations.js";

/**
 * Seasonal Cinema Atmospheric FX Canvas:
 *   spring (sakura) : fluttering cherry blossom petals
 *   summer (sun)    : golden sun-motes & warm lens glints
 *   rain            : Shinkai-style silver-cyan rain streaks + soft bokeh drops on glass
 *   autumn          : tumbling copper, amber & crimson autumn leaves
 *   winter (snow)   : gently drifting luminous snowflakes + shooting stars + 2027 heart fireworks
 *   bloom (rose)    : swirling deep crimson & blush rose petals
 */
const rand = (a, b) => a + Math.random() * (b - a);
const SAKURA = ["#ffd2e3", "#ffb3cd", "#fff0f5", "#f78fb3"];
const AUTUMN = ["#f29a52", "#e06040", "#f5c26b", "#c43c3c"];
const ROSE = ["#ff7aa2", "#e83b6d", "#ffc2d4", "#ff4d7d"];
const FIRE = ["#f9cb5c", "#ff8fab", "#a8e6ff", "#fff0d6", "#ffc6ff"];

function readAnchor(name) {
  const el = document.querySelector(`[data-fx-anchor="${name}"]`);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

export default function FxCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    const g = cv.getContext("2d");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, dpr = 1;
    const anchors = { stack: null, wheel: null };
    const measureAnchors = () => {
      anchors.stack = readAnchor("stack");
      anchors.wheel = readAnchor("wheel");
    };
    const resize = () => {
      dpr = Math.min(1.5, devicePixelRatio || 1);
      W = cv.width = innerWidth * dpr;
      H = cv.height = innerHeight * dpr;
      requestAnimationFrame(measureAnchors);
    };
    resize();
    addEventListener("resize", resize);

    const anchor = (name) => anchors[name] ?? (anchors[name] = readAnchor(name));

    const ps = [];
    const add = (p) => ps.length < 280 && ps.push(p);
    let steamT = 0, fireT = 0, starT = 0, seasonT = 0, bokehT = 0;

    const paletteFor = () => {
      if (frame.particle === "autumn") return AUTUMN;
      if (frame.particle === "rose") return ROSE;
      if (frame.particle === "sun") return ["#ffdf85", "#fff2cc", "#f7c454", "#8cd4f5"];
      if (frame.particle === "rain") return ["#9cebf7", "#d8f8fc", "#6bc5de"];
      if (frame.particle === "snow") return ["#eef5ff", "#cfe3ff", "#f7e9c4"];
      return SAKURA;
    };

    const burstSeason = (x, y, n = 26) => {
      const pal = paletteFor();
      for (let i = 0; i < n; i++) {
        if (frame.particle === "snow" || frame.particle === "sun") {
          add({
            k: "mote",
            x,
            y,
            vx: rand(-160, 160),
            vy: rand(-180, 60),
            life: rand(1.2, 2.2),
            age: 0,
            r: rand(2, 4.5),
            c: pal[i % pal.length],
          });
        } else {
          add({
            k: "petal",
            x,
            y,
            vx: rand(-210, 210),
            vy: rand(-280, -30),
            life: rand(1.4, 2.5),
            age: 0,
            r: rand(4.5, 9),
            rot: rand(0, 6),
            vr: rand(-5, 5),
            c: pal[i % pal.length],
          });
        }
      }
    };

    const firework = (forceHeart = false, bx, by) => {
      const x = bx ?? rand(innerWidth * 0.18, innerWidth * 0.82);
      const y = by ?? rand(innerHeight * 0.14, innerHeight * 0.44);
      const c = FIRE[(Math.random() * FIRE.length) | 0];
      const n = 56;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const sp = rand(100, 240);
        add({ k: "spark", x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(1.1, 1.75), age: 0, c, g: 105 });
      }
      if (forceHeart || Math.random() < 0.35) {
        for (let i = 0; i < 44; i++) {
          const t = (i / 44) * Math.PI * 2;
          const hx = 16 * Math.sin(t) ** 3;
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          add({ k: "spark", x, y, px: x, py: y, vx: hx * 8, vy: hy * 8, life: 1.65, age: 0, c: "#ff6b93", g: 32 });
        }
      }
    };

    const offs = [
      journey.on("stamp", ({ x, y } = {}) => {
        if (reduce) return;
        const sx = x ?? innerWidth * 0.6;
        const sy = y ?? innerHeight * 0.34;
        burstSeason(sx, sy, 28);
        add({ k: "ripple", x: sx, y: sy, vx: 0, vy: 0, life: 0.75, age: 0, r: 10, c: paletteFor()[0] });
      }),
      journey.on("workArrive", ({ variant } = {}) => {
        if (reduce) return;
        // Graceful upward seasonal sparkle fountain rising from the train roofline
        const pal = paletteFor();
        const count = variant === "arch" || variant === "finale" ? 20 : 12;
        const baseX = innerWidth * (variant === "mirrored" ? 0.65 : variant === "finale" ? 0.5 : 0.36);
        const baseY = innerHeight * 0.62;
        for (let i = 0; i < count; i++) {
          add({
            k: "mote",
            x: baseX + rand(-110, 110),
            y: baseY + rand(-18, 22),
            vx: rand(-34, 34),
            vy: rand(-145, -55),
            life: rand(1.1, 2.0),
            age: 0,
            r: rand(1.8, 4.2),
            c: pal[i % pal.length],
          });
        }
      }),
      journey.on("burst", ({ x, y }) => {
        if (reduce) return;
        burstSeason(x, y, 24);
        add({ k: "ripple", x, y, vx: 0, vy: 0, life: 0.68, age: 0, r: 8, c: paletteFor()[0] });
        if (frame.particle === "snow" && frame.night > 0.5) firework(false, x, y);
      }),
      journey.on("celebrate", () => {
        if (reduce) return;
        firework(true);
        setTimeout(() => firework(false), 360);
        setTimeout(() => firework(true), 760);
      }),
      journey.on("horn", () => {
        if (reduce) return;
        const a = anchor("stack");
        const x = a?.x ?? innerWidth * 0.4;
        const y = a?.y ?? innerHeight * 0.65;
        for (let i = 0; i < 12; i++)
          add({ k: "steam", x, y, vx: rand(-35, 35), vy: rand(-150, -70), life: rand(1.2, 2.1), age: 0, r: rand(6, 13) });
        add({ k: "ring", x, y: y - 10, vx: -30, vy: -85, life: 1.2, age: 0, r: 9 });
      }),
    ];

    const offFrame = journey.onFrame((s, dt) => {
      const v = Math.min(1.5, Math.abs(s.velocity) / PROJECT.maxSpeed);
      const dir = Math.sign(s.velocity) || 1;
      const night = Math.max(frame.night, frame.tunnel);
      const isTerminus = s.activeStopIdx === STOPS.length - 1;
      const mode = frame.particle;

      if (!reduce) {
        // 1. Seasonal ambient particles across the full cinema stage
        seasonT += dt;
        if (mode === "sakura" || mode === "rose" || mode === "autumn") {
          if (seasonT > (mode === "rose" ? 0.14 : 0.22)) {
            seasonT = 0;
            const pal = mode === "autumn" ? AUTUMN : mode === "rose" ? ROSE : SAKURA;
            add({
              k: mode === "autumn" ? "leaf" : "petal",
              x: rand(-40, innerWidth + 120),
              y: -16,
              vx: rand(-75, -20) - s.velocity * 0.12,
              vy: rand(35, 85),
              life: rand(6, 10),
              age: 0,
              r: mode === "autumn" ? rand(6.5, 11) : rand(4.5, 8.5),
              rot: rand(0, 6),
              vr: rand(-2.8, 2.8),
              sway: rand(0.8, 2.2),
              c: pal[(Math.random() * pal.length) | 0],
            });
          }
        } else if (mode === "rain") {
          // Crisp Shinkai-style silver-cyan rain streaks
          if (seasonT > 0.024) {
            seasonT = 0;
            for (let k = 0; k < 2; k++) {
              add({
                k: "rain",
                x: rand(0, innerWidth + 220),
                y: -30,
                vx: -260 - s.velocity * 0.18,
                vy: rand(880, 1280),
                life: 1.1,
                age: 0,
                len: rand(22, 44),
              });
            }
          }
          // Soft glowing out-of-focus bokeh raindrops clinging to the cinema glass + rail splashes
          bokehT += dt;
          if (bokehT > 0.24) {
            bokehT = 0;
            add({
              k: "bokeh",
              x: rand(40, innerWidth - 40),
              y: rand(40, innerHeight - 80),
              vx: 0,
              vy: rand(4, 14),
              life: rand(2.4, 4.4),
              age: 0,
              r: rand(4, 13),
            });
            add({
              k: "splash",
              x: rand(20, innerWidth - 20),
              y: innerHeight * 0.84 + rand(-4, 6),
              vx: -s.velocity * 0.35,
              vy: 0,
              life: 0.42,
              age: 0,
              r: rand(5, 11),
            });
          }
        } else if (mode === "sun") {
          // Radiant golden summer dust motes & lazy warm lens bokeh orbs
          if (seasonT > 0.16) {
            seasonT = 0;
            add({
              k: "mote",
              x: rand(0, innerWidth),
              y: rand(innerHeight * 0.08, innerHeight * 0.84),
              vx: rand(-22, 18) - s.velocity * 0.08,
              vy: rand(-22, -4),
              life: rand(3, 5.5),
              age: 0,
              r: rand(1.6, 3.8),
              c: Math.random() < 0.7 ? "#ffdf85" : "#fff4d1",
            });
          }
          bokehT += dt;
          if (bokehT > 0.85) {
            bokehT = 0;
            add({
              k: "sunbokeh",
              x: rand(40, innerWidth - 40),
              y: rand(innerHeight * 0.1, innerHeight * 0.72),
              vx: rand(-14, 10),
              vy: rand(-10, -2),
              life: rand(4.5, 7.5),
              age: 0,
              r: rand(14, 34),
            });
          }
        } else if (mode === "snow") {
          // Luminous winter snowflakes drifting gently
          if (seasonT > 0.12) {
            seasonT = 0;
            add({
              k: "snow",
              x: rand(-20, innerWidth + 80),
              y: -12,
              vx: rand(-34, 14) - s.velocity * 0.1,
              vy: rand(28, 66),
              life: rand(7, 11),
              age: 0,
              r: rand(1.6, 4.2),
              sway: rand(1, 2.5),
            });
          }
        }

        // 2. Horizontal rail speed streaks while scrolling fast
        if (v > 0.18 && Math.random() < Math.min(0.85, v * 0.9)) {
          add({
            k: "streak",
            x: dir > 0 ? innerWidth + 40 : -40,
            y: rand(innerHeight * 0.12, innerHeight * 0.88),
            vx: -dir * (1100 + v * 1600),
            vy: 0,
            life: rand(0.32, 0.56),
            age: 0,
            len: rand(70, 230),
            c: mode === "rain" ? "#8ce8f5" : mode === "spring" ? "#ffd2e3" : "#f9cb5c",
          });
        }

        // 3. Locomotive exhaust when scenic train is visible
        steamT += dt * (1.4 + v * 10);
        if (steamT > 1) {
          steamT = 0;
          const a = anchor("stack");
          if (a)
            add({
              k: "steam",
              x: a.x,
              y: a.y,
              vx: -s.velocity * 0.2 + rand(-14, 14),
              vy: rand(-85, -45),
              life: rand(1.3, 2.2),
              age: 0,
              r: rand(5, 11),
            });
        }

        // 3b. Golden wheel rail sparks when train accelerates or cruises fast
        if (v > 0.45 && Math.random() < Math.min(0.65, v * 0.55)) {
          const w = anchor("wheel");
          if (w) {
            add({
              k: "spark",
              x: w.x,
              y: w.y + 8,
              vx: -dir * rand(110, 260),
              vy: rand(-90, -25),
              life: rand(0.28, 0.52),
              age: 0,
              c: "#ffd97d",
              g: 320,
            });
          }
        }

        // 4. Shooting stars in winter/night skies
        starT += dt;
        if (frame.night > 0.55 && frame.tunnel < 0.1 && starT > 3.2 && Math.random() < 0.03) {
          starT = 0;
          add({
            k: "star",
            x: rand(innerWidth * 0.35, innerWidth * 0.92),
            y: rand(30, innerHeight * 0.28),
            vx: rand(-700, -480),
            vy: rand(140, 240),
            life: 0.9,
            age: 0,
          });
        }

        // 5. Terminus 2027 fireworks
        if (isTerminus) {
          fireT += dt;
          if (fireT > 1.05) {
            fireT = 0;
            firework();
          }
        }
      }

      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.age += dt;
        if (p.age > p.life || p.y > innerHeight + 40) {
          ps.splice(i, 1);
          continue;
        }
        const t = p.age / p.life;
        p.px = p.x;
        p.py = p.y;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        if (p.k === "petal" || p.k === "leaf") {
          if (p.sway) p.x += Math.sin(p.age * p.sway) * 26 * dt;
          else p.vy += 190 * dt;
          p.rot += p.vr * dt;
          g.save();
          g.translate(p.x, p.y);
          g.rotate(p.rot);
          g.globalAlpha = Math.sin(t * Math.PI) * 0.8;
          g.fillStyle = p.c;
          g.beginPath();
          if (p.k === "leaf") {
            g.moveTo(0, -p.r);
            g.quadraticCurveTo(p.r * 0.85, -p.r * 0.2, 0, p.r);
            g.quadraticCurveTo(-p.r * 0.85, -p.r * 0.2, 0, -p.r);
          } else {
            g.ellipse(0, 0, p.r, p.r * 0.54, 0, 0, Math.PI * 2);
          }
          g.fill();
          g.restore();
        } else if (p.k === "rain") {
          g.globalAlpha = 0.34 * (1 - t);
          g.strokeStyle = "#b8f1fa";
          g.lineWidth = 1.25;
          g.beginPath();
          g.moveTo(p.x, p.y);
          g.lineTo(p.x - p.vx * 0.025, p.y - p.len);
          g.stroke();
        } else if (p.k === "bokeh") {
          const alpha = Math.sin(t * Math.PI) * 0.22;
          const grd = g.createRadialGradient(p.x - p.r * 0.25, p.y - p.r * 0.25, 0, p.x, p.y, p.r);
          grd.addColorStop(0, `rgba(215, 248, 255, ${alpha * 1.4})`);
          grd.addColorStop(0.75, `rgba(124, 224, 240, ${alpha * 0.5})`);
          grd.addColorStop(1, "rgba(124, 224, 240, 0)");
          g.fillStyle = grd;
          g.beginPath();
          g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          g.fill();
        } else if (p.k === "splash") {
          g.globalAlpha = (1 - t) * 0.48;
          g.strokeStyle = "#c4f3fc";
          g.lineWidth = 1.1;
          g.beginPath();
          g.ellipse(p.x, p.y, p.r * (0.4 + t * 1.4), p.r * (0.14 + t * 0.32), 0, 0, Math.PI * 2);
          g.stroke();
        } else if (p.k === "sunbokeh") {
          const alpha = Math.sin(t * Math.PI) * 0.14;
          const grd = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          grd.addColorStop(0, `rgba(255, 240, 186, ${alpha * 1.4})`);
          grd.addColorStop(0.65, `rgba(255, 212, 120, ${alpha * 0.45})`);
          grd.addColorStop(1, "rgba(255, 212, 120, 0)");
          g.fillStyle = grd;
          g.beginPath();
          g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          g.fill();
        } else if (p.k === "snow") {
          p.x += Math.sin(p.age * p.sway) * 18 * dt;
          const a = Math.sin(t * Math.PI) * 0.76;
          if (p.r > 3) {
            const grd = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 1.8);
            grd.addColorStop(0, `rgba(238, 246, 255, ${a})`);
            grd.addColorStop(1, "rgba(238, 246, 255, 0)");
            g.fillStyle = grd;
            g.beginPath();
            g.arc(p.x, p.y, p.r * 1.8, 0, Math.PI * 2);
            g.fill();
          } else {
            g.globalAlpha = a;
            g.fillStyle = "#eef5ff";
            g.beginPath();
            g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            g.fill();
          }
        } else if (p.k === "mote") {
          const pulse = Math.sin(t * Math.PI);
          g.globalAlpha = pulse * 0.65;
          g.fillStyle = p.c;
          g.beginPath();
          g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          g.fill();
        } else if (p.k === "steam") {
          p.vy *= 0.98;
          g.globalAlpha = 0.26 * (1 - t);
          g.fillStyle = night > 0.5 ? "#c8bdd6" : "#fff5ed";
          g.beginPath();
          g.arc(p.x, p.y, p.r * (1 + t * 2.5), 0, Math.PI * 2);
          g.fill();
        } else if (p.k === "ripple") {
          g.globalAlpha = (1 - t) * 0.55;
          g.strokeStyle = p.c;
          g.lineWidth = 1.6 * (1 - t);
          g.beginPath();
          g.arc(p.x, p.y, p.r + t * 54, 0, Math.PI * 2);
          g.stroke();
        } else if (p.k === "ring") {
          g.globalAlpha = 0.4 * (1 - t);
          g.strokeStyle = "#f9cb5c";
          g.lineWidth = 2 * (1 - t);
          g.beginPath();
          g.ellipse(p.x, p.y, p.r * (1 + t * 3.8), p.r * (0.4 + t * 1.2), 0, 0, Math.PI * 2);
          g.stroke();
        } else if (p.k === "spark") {
          p.vy += p.g * dt;
          p.vx *= 0.985;
          g.globalAlpha = (1 - t) * 0.95;
          g.strokeStyle = p.c;
          g.lineWidth = 2.1;
          g.lineCap = "round";
          g.beginPath();
          g.moveTo(p.px ?? p.x, p.py ?? p.y);
          g.lineTo(p.x, p.y);
          g.stroke();
        } else if (p.k === "streak") {
          const grd = g.createLinearGradient(p.x, p.y, p.x + p.len, p.y);
          grd.addColorStop(0, "rgba(255,255,255,0)");
          grd.addColorStop(0.5, p.c);
          grd.addColorStop(1, "rgba(255,255,255,0)");
          g.globalAlpha = 0.34 * Math.sin(t * Math.PI);
          g.fillStyle = grd;
          g.fillRect(p.x, p.y, p.len, 1.5);
        } else if (p.k === "star") {
          const grd = g.createLinearGradient(p.x, p.y, p.x - p.vx * 0.14, p.y - p.vy * 0.14);
          grd.addColorStop(0, "rgba(255,246,225,1)");
          grd.addColorStop(1, "rgba(255,246,225,0)");
          g.globalAlpha = 1 - t;
          g.strokeStyle = grd;
          g.lineWidth = 1.8;
          g.beginPath();
          g.moveTo(p.x, p.y);
          g.lineTo(p.x - p.vx * 0.14, p.y - p.vy * 0.14);
          g.stroke();
        }
      }
      g.globalAlpha = 1;
    });

    return () => {
      offs.forEach((f) => f());
      offFrame();
      removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="rx-fx" aria-hidden="true" />;
}
