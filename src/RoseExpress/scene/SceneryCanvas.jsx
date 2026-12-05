import { useEffect, useRef } from "react";
import { journey } from "../engine/store.js";
import { STOPS } from "../data/stations.js";
import { mixSky } from "./skies.js";
import { frame } from "./frame.js";
import { getMoonSprite, getSeasonTiles, mulberry32 } from "./painter.js";

/**
 * 60fps Living Painterly Scenery Canvas for Rose Express 2026.
 *
 * Composites pre-baked seasonal gouache parallax tiles (clouds, alpine mountains, wooded foothills,
 * detailed Thai-Japanese riverside town, and wildflower embankment) together with live animated
 * atmosphere: twinkling starfield, textured moon, drifting volumetric sunbeams, shimmering valley
 * river reflections, flapping birds, and pulsing dusk fireflies.
 */

// Pre-seeded celestial & ambient life tables (allocated once, zero per-frame garbage)
const STARS = (() => {
  const rnd = mulberry32(202601);
  const colors = ["#fffdf5", "#dce8ff", "#ffe5b8", "#ffd8eb"];
  return Array.from({ length: 96 }, () => ({
    x: rnd(),
    y: rnd() * 0.56,
    r: 0.7 + rnd() * 1.6,
    phase: rnd() * Math.PI * 2,
    speed: 1.1 + rnd() * 2.4,
    c: colors[(rnd() * colors.length) | 0],
    cross: rnd() < 0.14,
  }));
})();

const BIRDS = (() => {
  const rnd = mulberry32(202602);
  return Array.from({ length: 6 }, (_, i) => ({
    x0: rnd(),
    y0: 0.16 + rnd() * 0.22,
    speed: 0.018 + rnd() * 0.012,
    flap: 4.2 + rnd() * 2.2,
    phase: i * 1.4,
    size: 5 + rnd() * 4.5,
  }));
})();

const FIREFLIES = (() => {
  const rnd = mulberry32(202603);
  return Array.from({ length: 18 }, () => ({
    x: rnd(),
    y: 0.62 + rnd() * 0.18,
    dx: 14 + rnd() * 26,
    dy: 8 + rnd() * 16,
    fx: 0.4 + rnd() * 0.5,
    fy: 0.55 + rnd() * 0.65,
    phase: rnd() * Math.PI * 2,
    pulse: 1.4 + rnd() * 1.8,
    r: 1.8 + rnd() * 1.8,
  }));
})();

const RIPPLES = (() => {
  const rnd = mulberry32(202604);
  return Array.from({ length: 28 }, (_, i) => ({
    row: i / 28,
    x: rnd(),
    len: 0.03 + rnd() * 0.075,
    speed: 0.6 + rnd() * 1.4,
    phase: rnd() * Math.PI * 2,
  }));
})();

/** Seamlessly tiles an offscreen strip across `[0, W]` with vertical scale matched to `destH`. */
function drawTiled(g, img, W, destY, destH, offsetPx, alpha = 1) {
  if (alpha <= 0.01 || !img) return;
  const scale = destH / img.height;
  const tileW = img.width * scale;
  if (tileW <= 1) return;
  let x = -(((offsetPx % tileW) + tileW) % tileW);
  g.globalAlpha = alpha;
  while (x < W) {
    g.drawImage(img, x, destY, tileW + 0.5, destH);
    x += tileW;
  }
}

export default function SceneryCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    const g = cv.getContext("2d", { alpha: false });
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const moonSprite = getMoonSprite();

    let W = 0;
    let H = 0;
    let dpr = 1;
    let elapsed = 0;

    const resize = () => {
      dpr = Math.min(1.5, devicePixelRatio || 1);
      W = innerWidth;
      H = innerHeight;
      cv.width = Math.max(1, Math.round(W * dpr));
      cv.height = Math.max(1, Math.round(H * dpr));
    };
    resize();
    addEventListener("resize", resize);

    const drawScene = (s, dt, sample) => {
      if (!W || !H) return;
      if (!reduce) elapsed += dt;

      const isMobile = W <= 860;
      const trackH = H * (isMobile ? 0.165 : 0.19);
      const horizonY = H - trackH;
      const d = s.distance;

      // Sky & season blending (defensive fallback to STOPS[activeStopIdx])
      const fromStop = sample?.from ?? STOPS[s.activeStopIdx] ?? STOPS[0];
      const toStop = sample?.to ?? fromStop;
      const localT = sample?.localT ?? 0;
      const sky = mixSky(fromStop.sky, toStop.sky, fromStop.sky === toStop.sky ? 0 : localT);
      const night = Math.max(0, Math.min(1, (0.3 - sky.sun) / 0.9));
      const sameSeason = fromStop.season === toStop.season;
      const seasonT = sameSeason ? 0 : localT;
      const tilesA = getSeasonTiles(fromStop.season);
      const tilesB = sameSeason ? null : getSeasonTiles(toStop.season);

      g.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 1. Rich 3-stop Pastel Atmospheric Sky
      const skyGr = g.createLinearGradient(0, 0, 0, horizonY);
      skyGr.addColorStop(0, sky.top);
      skyGr.addColorStop(0.55, sky.mid);
      skyGr.addColorStop(1, sky.bottom);
      g.fillStyle = skyGr;
      g.fillRect(0, 0, W, H);

      // Warm horizon light bloom just above the valley
      const bloomX = W * 0.72;
      const bloomY = horizonY * 0.88;
      const bloomGr = g.createRadialGradient(bloomX, bloomY, 10, bloomX, bloomY, Math.max(W, H) * 0.56);
      bloomGr.addColorStop(0, sky.light);
      bloomGr.addColorStop(1, "rgba(255,255,255,0)");
      g.globalAlpha = Math.max(0.08, (1 - night * 0.75) * 0.36);
      g.fillStyle = bloomGr;
      g.fillRect(0, 0, W, horizonY);
      g.globalAlpha = 1;

      // 2. Twinkling Starfield & Soft Milky Way Nebula Band (dusk & winter nights)
      if (night > 0.05) {
        g.save();
        g.translate(W * 0.52, H * 0.22);
        g.rotate(-0.24);
        const mw = g.createRadialGradient(0, 0, 12, 0, 0, W * 0.44);
        mw.addColorStop(0, "rgba(220, 212, 255, 0.2)");
        mw.addColorStop(0.5, "rgba(255, 198, 224, 0.1)");
        mw.addColorStop(1, "rgba(255, 255, 255, 0)");
        g.scale(1.6, 0.32);
        g.globalAlpha = night * 0.85;
        g.fillStyle = mw;
        g.beginPath();
        g.arc(0, 0, W * 0.44, 0, Math.PI * 2);
        g.fill();
        g.restore();

        for (let i = 0; i < STARS.length; i++) {
          const st = STARS[i];
          const tw = 0.45 + 0.55 * Math.sin(elapsed * st.speed + st.phase);
          const a = night * tw * 0.92;
          if (a < 0.04) continue;
          const sx = st.x * W;
          const sy = st.y * horizonY;
          g.globalAlpha = a;
          g.fillStyle = st.c;
          g.beginPath();
          g.arc(sx, sy, st.r, 0, Math.PI * 2);
          g.fill();
          if (st.cross && tw > 0.72) {
            g.globalAlpha = a * 0.55;
            g.fillRect(sx - st.r * 2.6, sy - 0.4, st.r * 5.2, 0.8);
            g.fillRect(sx - 0.4, sy - st.r * 2.6, 0.8, st.r * 5.2);
          }
        }
        g.globalAlpha = 1;
      }

      // 3. Radiant Sun + Gently Drifting Volumetric Diagonal Sunbeams (day/dawn/sunset/bloom)
      const sunAlpha = Math.max(0, Math.min(1, sky.sun + 0.42));
      const sunX = W * 0.72;
      const sunY = H * (0.6 - sky.sun * 0.31);
      if (sunAlpha > 0.02) {
        const sunR = Math.min(W, H) * 0.15;
        const sunGr = g.createRadialGradient(sunX, sunY, sunR * 0.1, sunX, sunY, sunR);
        sunGr.addColorStop(0, "#fffef8");
        sunGr.addColorStop(0.32, sky.light);
        sunGr.addColorStop(1, "rgba(255,255,255,0)");
        g.globalAlpha = sunAlpha * 0.85;
        g.fillStyle = sunGr;
        g.beginPath();
        g.arc(sunX, sunY, sunR, 0, Math.PI * 2);
        g.fill();

        // Volumetric diagonal god-rays drifting gently across the valley (inspired by sunlight beams)
        const beamAlpha = Math.max(0, Math.min(0.24, sky.sun * 0.28));
        if (beamAlpha > 0.02) {
          g.save();
          g.globalCompositeOperation = "screen";
          for (let b = 0; b < 4; b++) {
            const sway = Math.sin(elapsed * 0.22 + b * 1.7) * 32;
            const bx = sunX - W * (0.34 - b * 0.16) + sway;
            const bw = W * (0.065 + (b % 2) * 0.035);
            const rayGr = g.createLinearGradient(bx + 120, 0, bx - 160, horizonY);
            rayGr.addColorStop(0, "rgba(255,250,238,0)");
            rayGr.addColorStop(0.35, sky.light);
            rayGr.addColorStop(1, "rgba(255,250,238,0)");
            g.globalAlpha = beamAlpha * (0.55 + 0.45 * Math.sin(elapsed * 0.35 + b * 2.1));
            g.fillStyle = rayGr;
            g.beginPath();
            g.moveTo(bx + 110, 0);
            g.lineTo(bx + 110 + bw, 0);
            g.lineTo(bx - 160 + bw * 1.65, horizonY);
            g.lineTo(bx - 160, horizonY);
            g.closePath();
            g.fill();
          }
          g.restore();
        }
        g.globalAlpha = 1;
      }

      // 4. Textured Glowing Full Moon (dusk/night)
      const moonAlpha = Math.max(0, Math.min(1, (night - 0.25) * 1.45));
      const moonX = W * 0.74;
      const moonY = H * 0.19 + (1 - night) * 36;
      if (moonAlpha > 0.02) {
        const ms = Math.min(W, H) * (isMobile ? 0.18 : 0.145);
        g.globalAlpha = moonAlpha;
        g.drawImage(moonSprite, moonX - ms / 2, moonY - ms / 2, ms, ms);
        g.globalAlpha = 1;
      }

      // 5. Two-Altitude Feathered Gouache Clouds (generous headroom, drifting smoothly)
      const cloudAlpha = Math.max(0.24, 0.86 - night * 0.46);
      const cloudH = Math.min(310, horizonY * 0.48);
      const cloudDriftA = elapsed * 4.8 + d * 0.014;
      const cloudDriftB = elapsed * 7.8 + d * 0.025 + 520;
      drawTiled(g, tilesA.clouds, W, -horizonY * 0.02, cloudH * 0.88, cloudDriftA, cloudAlpha * 0.52 * (1 - seasonT));
      if (tilesB) drawTiled(g, tilesB.clouds, W, -horizonY * 0.02, cloudH * 0.88, cloudDriftA, cloudAlpha * 0.52 * seasonT);
      drawTiled(g, tilesA.clouds, W, horizonY * 0.08, cloudH, cloudDriftB, cloudAlpha * 0.84 * (1 - seasonT));
      if (tilesB) drawTiled(g, tilesB.clouds, W, horizonY * 0.08, cloudH, cloudDriftB, cloudAlpha * 0.84 * seasonT);

      // 6. Far Painterly Alpine Mountains (with sunlit/snow caps & gouache rock facets)
      const mtnH = Math.min(390, horizonY * (isMobile ? 0.46 : 0.56));
      const mtnY = horizonY - mtnH;
      const mtnOff = d * 0.032;
      drawTiled(g, tilesA.mountains, W, mtnY, mtnH, mtnOff, 1 - seasonT);
      if (tilesB) drawTiled(g, tilesB.mountains, W, mtnY, mtnH, mtnOff, seasonT);

      // Subtle atmospheric valley mist ribbon separating mountains from foothills
      const valleyMist = g.createLinearGradient(0, horizonY - mtnH * 0.42, 0, horizonY);
      valleyMist.addColorStop(0, "rgba(255,255,255,0)");
      valleyMist.addColorStop(0.65, sky.bottom);
      valleyMist.addColorStop(1, "rgba(255,255,255,0)");
      g.globalAlpha = Math.max(0.1, 0.34 - night * 0.18);
      g.fillStyle = valleyMist;
      g.fillRect(0, horizonY - mtnH * 0.42, W, mtnH * 0.42);
      g.globalAlpha = 1;

      // 7. Wooded Foothills covered in painted forest clusters + hillside cottages
      const hillH = Math.min(270, horizonY * (isMobile ? 0.34 : 0.4));
      const hillY = horizonY - hillH - horizonY * 0.03;
      const hillOff = d * 0.105;
      drawTiled(g, tilesA.hills, W, hillY, hillH, hillOff, 1 - seasonT);
      if (tilesB) drawTiled(g, tilesB.hills, W, hillY, hillH, hillOff, seasonT);
      if (night > 0.12) {
        drawTiled(g, tilesA.hillsLights, W, hillY, hillH, hillOff, night * 0.9 * (1 - seasonT));
        if (tilesB) drawTiled(g, tilesB.hillsLights, W, hillY, hillH, hillOff, night * 0.9 * seasonT);
      }

      // 8. Detailed Thai-Japanese Riverside Town + Dusk Window Glow
      const townH = Math.min(220, horizonY * (isMobile ? 0.27 : 0.31));
      const riverBandH = Math.max(34, Math.min(62, horizonY * 0.092));
      const townY = horizonY - townH - riverBandH * 0.82;
      const townOff = d * 0.24;
      drawTiled(g, tilesA.town, W, townY, townH, townOff, 1 - seasonT);
      if (tilesB) drawTiled(g, tilesB.town, W, townY, townH, townOff, seasonT);
      if (night > 0.12) {
        drawTiled(g, tilesA.townLights, W, townY, townH, townOff, night * 0.95 * (1 - seasonT));
        if (tilesB) drawTiled(g, tilesB.townLights, W, townY, townH, townOff, night * 0.95 * seasonT);
      }

      // 9. Living Shimmering Valley River / Lake reflecting the sky, moon/sun & warm town lights!
      const riverTop = horizonY - riverBandH - 18;
      const waterGr = g.createLinearGradient(0, riverTop, 0, horizonY);
      waterGr.addColorStop(0, tilesA.theme.waterDeep);
      waterGr.addColorStop(0.38, sky.mid);
      waterGr.addColorStop(0.72, tilesA.theme.waterTint);
      waterGr.addColorStop(1, tilesA.theme.waterDeep);
      g.globalAlpha = 0.86;
      g.fillStyle = waterGr;
      g.fillRect(0, riverTop, W, riverBandH + 20);

      // Luminous waterline highlight along the far riverside quay
      g.globalAlpha = 0.42;
      g.fillStyle = sky.light;
      g.fillRect(0, riverTop, W, 1.5);

      // Soft reflected shimmer column beneath Sun or Moon
      const celestialX = night > 0.45 ? moonX : sunX;
      const colGr = g.createRadialGradient(
        celestialX,
        riverTop + riverBandH * 0.4,
        6,
        celestialX,
        riverTop + riverBandH * 0.4,
        W * 0.24,
      );
      colGr.addColorStop(0, sky.light);
      colGr.addColorStop(1, "rgba(255,255,255,0)");
      g.globalAlpha = night > 0.45 ? moonAlpha * 0.56 : sunAlpha * 0.48;
      g.fillStyle = colGr;
      g.fillRect(celestialX - W * 0.24, riverTop, W * 0.48, riverBandH);

      // Live animated horizontal water ripples glinting across the valley river
      g.fillStyle = sky.light;
      for (let i = 0; i < RIPPLES.length; i++) {
        const rp = RIPPLES[i];
        const ry = riverTop + 4 + rp.row * (riverBandH - 10);
        const shimmer = 0.5 + 0.5 * Math.sin(elapsed * rp.speed + rp.phase);
        const rx = (((rp.x * W - d * (0.28 + rp.row * 0.14) + Math.sin(elapsed * 0.9 + rp.phase) * 14) % W) + W) % W;
        const rw = rp.len * W * (0.55 + shimmer * 0.55);
        const distFactor = Math.max(0.32, 1 - Math.abs(rx - celestialX) / (W * 0.55));
        g.globalAlpha = shimmer * distFactor * (0.28 + (night > 0.45 ? 0.42 : 0.34));
        g.fillRect(rx - rw * 0.5, ry, rw, 1.55);
      }
      g.globalAlpha = 1;

      // 10. Lush Painterly Embankment & Wildflower Meadow right behind the railway tracks
      const meadowH = Math.min(92, horizonY * (isMobile ? 0.12 : 0.132));
      const meadowY = horizonY - meadowH + 14;
      const meadowOff = d * 0.62;
      drawTiled(g, tilesA.meadow, W, meadowY, meadowH, meadowOff, 1 - seasonT);
      if (tilesB) drawTiled(g, tilesB.meadow, W, meadowY, meadowH, meadowOff, seasonT);

      // 11. Delicate Animated Flapping Birds (daytime & sunset)
      if (sunAlpha > 0.22 && night < 0.4) {
        const birdAlpha = Math.min(0.58, sunAlpha * 0.65) * (1 - night * 2);
        if (birdAlpha > 0.04) {
          g.strokeStyle = tilesA.theme.townRoof;
          g.lineWidth = 1.45;
          g.lineCap = "round";
          g.globalAlpha = birdAlpha;
          for (let i = 0; i < BIRDS.length; i++) {
            const b = BIRDS[i];
            const bx = ((b.x0 + elapsed * b.speed) % 1.16 - 0.08) * W;
            const by = b.y0 * horizonY + Math.sin(elapsed * 1.4 + b.phase) * 10;
            const wing = Math.sin(elapsed * b.flap + b.phase) * b.size * 0.62;
            g.beginPath();
            g.moveTo(bx - b.size, by - wing);
            g.quadraticCurveTo(bx - b.size * 0.45, by - Math.abs(wing) * 0.6 - 2, bx, by);
            g.quadraticCurveTo(bx + b.size * 0.45, by - Math.abs(wing) * 0.6 - 2, bx + b.size, by - wing);
            g.stroke();
          }
          g.globalAlpha = 1;
        }
      }

      // 12. Warm Glowing Fireflies drifting over the valley river & embankment at dusk/night
      const fireflyAlpha = Math.max(0.14, Math.min(0.95, night * 1.05));
      if (fireflyAlpha > 0.14 && frame.tunnel < 0.2) {
        for (let i = 0; i < FIREFLIES.length; i++) {
          const f = FIREFLIES[i];
          const glow = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(elapsed * f.pulse + f.phase), 2);
          const fx = f.x * W + Math.sin(elapsed * f.fx + f.phase) * f.dx;
          const fy = f.y * horizonY + Math.cos(elapsed * f.fy + f.phase) * f.dy;
          const gr = g.createRadialGradient(fx, fy, 0.5, fx, fy, f.r * 5.2);
          gr.addColorStop(0, `rgba(255, 248, 210, ${(fireflyAlpha * glow * 0.95).toFixed(3)})`);
          gr.addColorStop(0.35, `rgba(255, 214, 132, ${(fireflyAlpha * glow * 0.45).toFixed(3)})`);
          gr.addColorStop(1, "rgba(255, 214, 132, 0)");
          g.fillStyle = gr;
          g.beginPath();
          g.arc(fx, fy, f.r * 5.2, 0, Math.PI * 2);
          g.fill();
        }
      }
    };

    const s0 = journey.get();
    const stop0 = STOPS[s0.activeStopIdx] ?? STOPS[0];
    drawScene(s0, 0, {
      from: stop0,
      to: stop0,
      localT: 0,
      progress: s0.progress,
    });

    const offFrame = journey.onFrame((s, dt, sample) => drawScene(s, dt, sample));
    return () => {
      offFrame();
      removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="rx-scenery-canvas" aria-hidden="true" />;
}
