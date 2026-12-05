import { useEffect, useRef } from "react";
import { journey } from "../engine/store.js";
import { frame } from "./frame.js";
import {
  SCENIC_TILE_H,
  SCENIC_TILE_W,
  WATERLINE_Y,
  buildMilkyWaySprite,
  buildSeasonBackdrop,
  getScenicPalette,
  mulberry32,
} from "./painterly.js";

/**
 * 100% Pure-Code 60fps Painterly Sky, Volumetric Clouds & Alpine Valley Scenic Canvas.
 *
 * Composites pre-baked per-pixel FBM volumetric cumulus & cirrus clouds, ridged-multifractal
 * alpine mountain ranges, hundred-tree forested foothills, and real-time living atmosphere:
 *  - Multi-stop Rayleigh/Shinkai pastel sky + procedural noise-textured Milky Way dust ribbon
 *  - 160 multi-magnitude twinkling stars + cratered Full Moon with 3-ring corona + shooting stars
 *  - Sweeping diagonal volumetric sunbeams (god-rays) drifting across clouds & mountains
 *  - True scanline-sliced wave-rippled river reflections (waterfall.py `pool()` technique)
 *  - Warm pulsing fireflies (with water glints) + fluttering daytime butterflies
 */

const STARS = (() => {
  const rnd = mulberry32(808);
  return Array.from({ length: 165 }, () => ({
    x: rnd(),
    y: rnd() * 0.64,
    r: 0.55 + Math.pow(rnd(), 2.2) * 1.75,
    phase: rnd() * Math.PI * 2,
    speed: 0.9 + rnd() * 2.4,
    tint: rnd() > 0.72 ? "#ffefc2" : rnd() > 0.38 ? "#eef5ff" : "#cfe0ff",
  }));
})();

const TOWN_LIGHTS = [
  [226, 12], [236, 12], [254, 8], [268, 8], [318, 10], [330, 10], [350, 7],
  [615, 56],
  [878, 10], [888, 10], [908, 8], [972, 12], [984, 12], [1010, 9],
];

const FIREFLIES = (() => {
  const rnd = mulberry32(515);
  return Array.from({ length: 24 }, () => ({
    x: rnd(),
    y: 0.58 + rnd() * 0.24,
    ax: 0.014 + rnd() * 0.032,
    ay: 0.01 + rnd() * 0.024,
    fx: 0.32 + rnd() * 0.55,
    fy: 0.42 + rnd() * 0.65,
    phase: rnd() * Math.PI * 2,
    r: 1.5 + rnd() * 1.8,
  }));
})();

const BUTTERFLIES = [
  { x0: 0.16, y0: 0.62, speed: 0.026, phase: 0.4, c: "#fff5f9" },
  { x0: 0.58, y0: 0.58, speed: 0.021, phase: 2.3, c: "#ffd8ea" },
  { x0: 0.82, y0: 0.65, speed: 0.03, phase: 4.1, c: "#fff3d6" },
];

export default function ScenicCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d", { alpha: false });
    if (!ctx) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cache = new Map();
    const milkyWay = buildMilkyWaySprite();
    const getBackdrop = (id) => {
      const key = id || "spring";
      if (!cache.has(key)) cache.set(key, buildSeasonBackdrop(key));
      return cache.get(key);
    };

    // Tiny offscreen reflection buffer so we can apply crisp scanline wave displacement per row!
    const refBuf = document.createElement("canvas");
    const refCtx = refBuf.getContext("2d");

    let W = 960;
    let H = 540;
    let isMobile = false;

    const resize = () => {
      isMobile = innerWidth <= 860;
      const maxDim = isMobile ? 740 : 960;
      const scale = Math.min(1, maxDim / Math.max(innerWidth || 1, innerHeight || 1));
      W = cv.width = Math.max(320, Math.round(innerWidth * scale));
      H = cv.height = Math.max(240, Math.round(innerHeight * scale));
      refBuf.width = W;
      refBuf.height = Math.max(40, Math.round(H * 0.16));
    };
    resize();
    addEventListener("resize", resize);

    let elapsed = 0;
    let meteor = null;
    let nextMeteor = 3.0;

    const drawWrapped = (targetCtx, imgA, imgB, blendT, offsetPx, destY, tileW, tileH, alphaScale = 1) => {
      const wrap = ((offsetPx % tileW) + tileW) % tileW;
      for (let x = -wrap; x < W; x += tileW) {
        targetCtx.globalAlpha = alphaScale;
        targetCtx.drawImage(imgA, x, destY, tileW, tileH);
        if (imgB && blendT > 0.01) {
          targetCtx.globalAlpha = blendT * alphaScale;
          targetCtx.drawImage(imgB, x, destY, tileW, tileH);
        }
      }
      targetCtx.globalAlpha = 1;
    };

    const offFrame = journey.onFrame((s, dt) => {
      if (!reduce) elapsed += Math.min(dt, 0.05);
      const t = elapsed;

      const sky = frame.sky;
      const night = Math.max(frame.night, frame.tunnel * 0.8);
      const sun = sky.sun ?? 0.35;
      const d = s.distance;

      const fromId = frame.seasonFrom || frame.season || "spring";
      const toId = frame.seasonTo || fromId;
      const blendT = fromId === toId ? 0 : frame.seasonT;
      const bdA = getBackdrop(fromId);
      const bdB = blendT > 0.01 ? getBackdrop(toId) : null;
      const pal = blendT > 0.5 ? getScenicPalette(toId) : bdA.pal;

      const trackRatio = isMobile ? 0.165 : 0.175;
      const trackTopY = H * (1 - trackRatio);
      const lakeBottomY = trackTopY + H * 0.015;
      const waterlineY = trackTopY - H * (isMobile ? 0.095 : 0.115);
      const tileScale = isMobile
        ? Math.max(0.7, Math.min(H / SCENIC_TILE_H, W / 430))
        : Math.max(0.86, H / SCENIC_TILE_H);
      const tileW = SCENIC_TILE_W * tileScale;
      const tileH = SCENIC_TILE_H * tileScale;
      const tileDestY = waterlineY - SCENIC_TILE_H * WATERLINE_Y * tileScale;

      // 1. EXPANSIVE 4-STOP SHINKAI ATMOSPHERIC SKY DOME
      const skyGrd = ctx.createLinearGradient(0, 0, 0, waterlineY + 14);
      skyGrd.addColorStop(0, sky.top);
      skyGrd.addColorStop(0.46, sky.mid);
      skyGrd.addColorStop(0.88, sky.bottom);
      skyGrd.addColorStop(1, sky.light);
      ctx.fillStyle = skyGrd;
      ctx.fillRect(0, 0, W, H);

      // Soft horizon atmospheric scatter dome
      const horizGlow = ctx.createRadialGradient(
        W * 0.62,
        waterlineY,
        8,
        W * 0.62,
        waterlineY,
        W * 0.66,
      );
      horizGlow.addColorStop(0, night > 0.5 ? "rgba(154, 174, 242, 0.18)" : pal.mist);
      horizGlow.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = horizGlow;
      ctx.fillRect(0, 0, W, waterlineY + 18);
      ctx.globalAlpha = 1;

      // 2. HEAVENS: PROCEDURAL TEXTURED MILKY WAY, 165 TWINKLING STARS, CRATERED FULL MOON & METEORS
      if (night > 0.06) {
        // Textured FBM Milky Way ribbon with dark cosmic dust rift
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = Math.min(0.88, night * 0.92);
        ctx.translate(W * 0.48, H * 0.24);
        ctx.rotate(-0.24);
        ctx.drawImage(milkyWay, -W * 0.56, -H * 0.22, W * 1.12, H * 0.44);
        ctx.restore();

        // 165 multi-magnitude twinkling stars with delicate cross-glint on brightest stars
        for (let i = 0; i < STARS.length; i++) {
          const st = STARS[i];
          const tw = 0.34 + 0.66 * Math.sin(t * st.speed + st.phase);
          const a = Math.min(1, night * 1.25) * tw;
          const sx = st.x * W;
          const sy = st.y * H;
          ctx.globalAlpha = a;
          ctx.fillStyle = st.tint;
          ctx.beginPath();
          ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
          ctx.fill();
          if (st.r > 1.6 && a > 0.58) {
            ctx.globalAlpha = a * 0.48;
            ctx.fillRect(sx - st.r * 2.8, sy - 0.5, st.r * 5.6, 1);
            ctx.fillRect(sx - 0.5, sy - st.r * 2.8, 1, st.r * 5.6);
          }
        }
        ctx.globalAlpha = 1;

        // Cratered Full Moon + 3-ring luminous atmospheric corona
        const moonAlpha = Math.max(0, Math.min(1, (night - 0.06) * 1.55));
        if (moonAlpha > 0.01) {
          const mx = W * 0.77;
          const my = H * 0.17 + (1 - moonAlpha) * 20;
          const mr = Math.min(W, H) * 0.044;

          const halo = ctx.createRadialGradient(mx, my, mr * 0.55, mx, my, mr * 6.2);
          halo.addColorStop(0, `rgba(255, 248, 228, ${(moonAlpha * 0.68).toFixed(3)})`);
          halo.addColorStop(0.24, `rgba(210, 226, 255, ${(moonAlpha * 0.28).toFixed(3)})`);
          halo.addColorStop(0.58, `rgba(154, 178, 245, ${(moonAlpha * 0.1).toFixed(3)})`);
          halo.addColorStop(1, "rgba(154, 178, 245, 0)");
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(mx, my, mr * 6.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.save();
          ctx.globalAlpha = moonAlpha;
          ctx.beginPath();
          ctx.arc(mx, my, mr, 0, Math.PI * 2);
          ctx.clip();
          const disc = ctx.createRadialGradient(mx - mr * 0.24, my - mr * 0.24, 0, mx, my, mr);
          disc.addColorStop(0, "#fffef8");
          disc.addColorStop(0.74, "#f5ecd6");
          disc.addColorStop(1, "#d5d3eb");
          ctx.fillStyle = disc;
          ctx.fillRect(mx - mr, my - mr, mr * 2, mr * 2);

          // Lunar maria crater shading
          ctx.fillStyle = "rgba(122, 134, 178, 0.24)";
          ctx.beginPath();
          ctx.arc(mx + mr * 0.28, my - mr * 0.18, mr * 0.34, 0, Math.PI * 2);
          ctx.arc(mx - mr * 0.22, my + mr * 0.26, mr * 0.24, 0, Math.PI * 2);
          ctx.arc(mx + mr * 0.06, my + mr * 0.1, mr * 0.16, 0, Math.PI * 2);
          ctx.arc(mx - mr * 0.34, my - mr * 0.26, mr * 0.15, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Graceful shooting stars streaking across the night heavens
        if (!reduce && night > 0.28) {
          nextMeteor -= dt;
          if (nextMeteor <= 0 && !meteor) {
            meteor = {
              x: W * (0.36 + Math.random() * 0.54),
              y: H * (0.05 + Math.random() * 0.2),
              vx: -295 - Math.random() * 140,
              vy: 84 + Math.random() * 55,
              age: 0,
              life: 0.74,
            };
            nextMeteor = 3.6 + Math.random() * 4.8;
          }
          if (meteor) {
            meteor.age += dt;
            meteor.x += meteor.vx * dt;
            meteor.y += meteor.vy * dt;
            const mt = meteor.age / meteor.life;
            if (mt >= 1) {
              meteor = null;
            } else {
              const tx = meteor.x - meteor.vx * 0.16;
              const ty = meteor.y - meteor.vy * 0.16;
              const mg = ctx.createLinearGradient(meteor.x, meteor.y, tx, ty);
              mg.addColorStop(0, `rgba(255, 253, 240, ${(1 - mt).toFixed(3)})`);
              mg.addColorStop(1, "rgba(255, 253, 240, 0)");
              ctx.strokeStyle = mg;
              ctx.lineWidth = 1.7;
              ctx.beginPath();
              ctx.moveTo(meteor.x, meteor.y);
              ctx.lineTo(tx, ty);
              ctx.stroke();
            }
          }
        }
      }

      // 3. DAYTIME / GOLDEN-HOUR RADIANT SUN ORB
      if (sun > -0.22) {
        const sunAlpha = Math.max(0, Math.min(1, (sun + 0.22) * 1.15));
        const sx = W * 0.74;
        const sy = H * (0.46 - sun * 0.26);
        const sr = Math.min(W, H) * 0.2;
        const sGrd = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr);
        sGrd.addColorStop(0, sky.light);
        sGrd.addColorStop(0.24, pal.sunRay);
        sGrd.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.globalAlpha = sunAlpha;
        ctx.fillStyle = sGrd;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // 4. PER-PIXEL VOLUMETRIC FBM CIRRUS & TOWERING SHINKAI CUMULUS CLOUDS
      const cloudOp = 1 - night * 0.62;
      const cirrusW = tileW * 1.05;
      const cirrusH = H * 0.3;
      const cirrusOff = t * 2.2 + d * 0.008;
      drawWrapped(ctx, bdA.cirrus, bdB?.cirrus, blendT, cirrusOff, H * 0.03, cirrusW, cirrusH, 0.72 * cloudOp);

      const cumW = tileW * 1.15;
      const cumH = H * 0.52;
      const cumOff = t * 4.2 + d * 0.015;
      const cumY = waterlineY - cumH * 1.06;
      drawWrapped(ctx, bdA.cumulus, bdB?.cumulus, blendT, cumOff, cumY, cumW, cumH, 0.96 * cloudOp);

      // 5. FEATHERED VOLUMETRIC DIAGONAL GOD-RAYS SLICING SOFTLY THROUGH CLOUDS & MOUNTAIN HAZE
      const rayStrength = Math.max(0, Math.min(1, sun * 0.9 + 0.16)) * (1 - night * 0.9);
      if (rayStrength > 0.05) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const rays = [
          { x: 0.24, w: 0.16, phase: 0 },
          { x: 0.48, w: 0.22, phase: 1.5 },
          { x: 0.72, w: 0.18, phase: 2.9 },
          { x: 0.9, w: 0.16, phase: 4.3 },
        ];
        for (const r of rays) {
          const pulse = 0.65 + 0.35 * Math.sin(t * 0.52 + r.phase);
          const cx = (r.x + Math.sin(t * 0.16 + r.phase) * 0.015) * W;
          const halfW = r.w * W * 0.5;
          ctx.save();
          ctx.translate(cx, -H * 0.05);
          ctx.rotate(0.36);
          const beamGrd = ctx.createLinearGradient(-halfW, 0, halfW, 0);
          beamGrd.addColorStop(0, "rgba(255, 255, 255, 0)");
          beamGrd.addColorStop(0.5, pal.sunRay);
          beamGrd.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.globalAlpha = rayStrength * pulse * 0.72;
          ctx.fillStyle = beamGrd;
          ctx.fillRect(-halfW, 0, halfW * 2, lakeBottomY * 1.25);
          ctx.restore();
        }
        ctx.restore();
      }

      // 6. PER-PIXEL SCULPTED RIDGED-MULTIFRACTAL ALPINE MOUNTAINS (PARALLAX 0.028×)
      const mtnOffset = d * 0.028 * tileScale;
      const hillOffset = d * 0.072 * tileScale;
      const groveOffset = d * 0.145 * tileScale + Math.sin(t * 0.85) * 0.9;

      drawWrapped(ctx, bdA.mountains, bdB?.mountains, blendT, mtnOffset, tileDestY, tileW, tileH);

      // Luminous drifting valley mist between alpine peaks & forested foothills
      const valleyMist = ctx.createLinearGradient(0, waterlineY - 62 * tileScale, 0, waterlineY + 4);
      valleyMist.addColorStop(0, "rgba(255,255,255,0)");
      valleyMist.addColorStop(0.62, pal.mist);
      valleyMist.addColorStop(1, "rgba(255,255,255,0)");
      ctx.globalAlpha = 0.6 - night * 0.32;
      ctx.fillStyle = valleyMist;
      ctx.fillRect(0, waterlineY - 62 * tileScale, W, 66 * tileScale);
      ctx.globalAlpha = 1;

      // 7. HIGH-DETAIL HUNDRED-TREE FOOTHILLS & THAI-JAPANESE RIVERSIDE (PARALLAX 0.072×)
      drawWrapped(ctx, bdA.hills, bdB?.hills, blendT, hillOffset, tileDestY, tileW, tileH);

      // Warm twilight/night glowing village windows & bridge pylon beacon
      if (night > 0.12) {
        const wrapH = ((hillOffset % tileW) + tileW) % tileW;
        ctx.fillStyle = "#ffe6a3";
        for (let baseX = -wrapH; baseX < W + tileW; baseX += tileW) {
          for (let i = 0; i < TOWN_LIGHTS.length; i++) {
            const [lx, lh] = TOWN_LIGHTS[i];
            const px = baseX + lx * tileScale;
            if (px < -10 || px > W + 10) continue;
            const py = waterlineY - lh * tileScale;
            const flicker = 0.78 + 0.22 * Math.sin(t * 2.4 + i * 1.9);
            ctx.globalAlpha = Math.min(1, night * 1.25) * flicker;
            ctx.fillRect(px, py, 2.2 * tileScale, 2.2 * tileScale);
          }
        }
        ctx.globalAlpha = 1;
      }

      if (night > 0.08) {
        const glazeTop = waterlineY - 190 * tileScale;
        const nGlaze = ctx.createLinearGradient(0, glazeTop, 0, waterlineY);
        nGlaze.addColorStop(0, "rgba(18, 24, 58, 0)");
        nGlaze.addColorStop(0.45, `rgba(18, 24, 58, ${(night * 0.22).toFixed(3)})`);
        nGlaze.addColorStop(1, `rgba(18, 24, 58, ${(night * 0.28).toFixed(3)})`);
        ctx.fillStyle = nGlaze;
        ctx.fillRect(0, glazeTop, W, waterlineY - glazeTop + 2);
      }

      // 8. TRUE SCANLINE WAVE-RIPPLED MIRROR RIVER (waterfall.py `pool()` technique!)
      const lakeH = Math.max(16, Math.round(lakeBottomY - waterlineY));
      const waterGrd = ctx.createLinearGradient(0, waterlineY, 0, lakeBottomY);
      waterGrd.addColorStop(0, sky.bottom);
      waterGrd.addColorStop(0.32, pal.waterTop);
      waterGrd.addColorStop(0.76, pal.waterMid);
      waterGrd.addColorStop(1, pal.waterDeep);
      ctx.fillStyle = waterGrd;
      ctx.fillRect(0, waterlineY, W, lakeH);

      // Render inverted terrain once into `refBuf`, then blit 28 horizontal sine-rippled strips!
      const bufH = Math.min(refBuf.height, lakeH);
      if (refCtx && bufH > 4) {
        refCtx.clearRect(0, 0, W, bufH);
        refCtx.save();
        refCtx.scale(1, -0.36);
        refCtx.translate(0, -waterlineY);
        drawWrapped(refCtx, bdA.mountains, bdB?.mountains, blendT, mtnOffset, tileDestY, tileW, tileH, 0.34);
        drawWrapped(refCtx, bdA.hills, bdB?.hills, blendT, hillOffset, tileDestY, tileW, tileH, 0.42);
        refCtx.restore();

        const stripCount = 26;
        const stripH = lakeH / stripCount;
        for (let i = 0; i < stripCount; i++) {
          const frac = i / stripCount;
          const sy = frac * bufH;
          const sh = Math.max(1, bufH / stripCount);
          const dx = Math.sin(t * 2.5 + i * 0.72) * (1.2 + frac * 5.2);
          ctx.globalAlpha = 0.88 - frac * 0.42;
          ctx.drawImage(refBuf, 0, sy, W, sh, dx, waterlineY + i * stripH, W, stripH + 0.6);
        }
        ctx.globalAlpha = 1;
      }

      if (night > 0.08) {
        ctx.fillStyle = `rgba(14, 20, 48, ${(night * 0.42).toFixed(3)})`;
        ctx.fillRect(0, waterlineY, W, lakeH);
      }

      // Shimmering celestial reflection column (moonlight / sunlight glints)
      const orbX = W * (night > 0.25 ? 0.77 : 0.74);
      ctx.fillStyle = night > 0.25 ? "#fff2c9" : sky.light;
      for (let i = 0; i < 15; i++) {
        const frac = i / 15;
        const gy = waterlineY + 3 + frac * (lakeH - 6);
        const sway = Math.sin(t * 2.2 + i * 1.4) * (4 + frac * 12);
        const gw = (16 + frac * 40) * (0.65 + 0.35 * Math.sin(t * 3.8 + i * 2.1));
        const alpha = (0.14 + (night > 0.25 ? night * 0.3 : Math.max(0, sun) * 0.25)) * (1 - frac * 0.48);
        ctx.globalAlpha = alpha;
        ctx.fillRect(orbX - gw * 0.5 + sway, gy, gw, 1.5);
      }

      // Fine sparkling water wave highlights
      ctx.fillStyle = night > 0.45 ? "rgba(186, 214, 255, 0.16)" : "rgba(255, 255, 255, 0.2)";
      for (let i = 0; i < 16; i++) {
        const ry = waterlineY + ((i + 0.5) / 16) * lakeH;
        const rx = ((i * 197 + t * (9 + (i % 4) * 4) - hillOffset * 0.6) % (W + 140) + (W + 140)) % (W + 140) - 70;
        const rw = 22 + (i % 5) * 16;
        ctx.globalAlpha = 0.24;
        ctx.fillRect(rx, ry, rw, 1.1);
      }
      ctx.globalAlpha = 1;

      // 9. SPARSE PER-PIXEL LAKESIDE GROVE WITH LIVE WIND-SWAYING CANOPY ROWS (`foliage()` in waterfall.py!)
      const groveTopY = tileDestY + SCENIC_TILE_H * 0.52 * tileScale;
      const groveBotY = tileDestY + SCENIC_TILE_H * 0.9 * tileScale;
      const groveSlices = 18;
      const srcSliceH = (SCENIC_TILE_H * 0.38) / groveSlices;
      const dstSliceH = (groveBotY - groveTopY) / groveSlices;
      for (let i = 0; i < groveSlices; i++) {
        // Upper foliage sways gently in the wind; trunk base near shore stays firmly rooted (frac = 0 at bottom)
        const crownFactor = Math.max(0, 1 - i / (groveSlices * 0.82));
        const swayPx = reduce
          ? 0
          : Math.sin(t * 1.9 + i * 0.28) * crownFactor * crownFactor * 2.4 * tileScale;
        const wrapG = (((groveOffset - swayPx) % tileW) + tileW) % tileW;
        const sy = SCENIC_TILE_H * 0.52 + i * srcSliceH;
        const dy = groveTopY + i * dstSliceH;
        for (let x = -wrapG; x < W; x += tileW) {
          ctx.globalAlpha = 1;
          ctx.drawImage(bdA.grove, 0, sy, SCENIC_TILE_W, srcSliceH, x, dy, tileW, dstSliceH + 0.6);
          if (bdB && blendT > 0.01) {
            ctx.globalAlpha = blendT;
            ctx.drawImage(bdB.grove, 0, sy, SCENIC_TILE_W, srcSliceH, x, dy, tileW, dstSliceH + 0.6);
          }
        }
      }
      ctx.globalAlpha = 1;

      // 10. PULSING GLOWING FIREFLIES WITH WATER REFLECTIONS
      const fireflyAmt = Math.max(night * 0.95, pal.fireflies * (night > 0.1 ? 0.9 : 0.18));
      if (fireflyAmt > 0.12) {
        for (const f of FIREFLIES) {
          const fx = ((f.x + Math.sin(t * f.fx + f.phase) * f.ax) * W + W) % W;
          const fy = (f.y + Math.cos(t * f.fy + f.phase * 1.3) * f.ay) * H;
          if (fy > trackTopY) continue;
          const blink = 0.24 + 0.76 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.1 + f.phase * 3), 2);
          const a = fireflyAmt * blink;
          const glowR = f.r * 5.4;
          const fg = ctx.createRadialGradient(fx, fy, 0, fx, fy, glowR);
          fg.addColorStop(0, `rgba(255, 246, 198, ${(a * 0.95).toFixed(3)})`);
          fg.addColorStop(0.35, `rgba(255, 214, 120, ${(a * 0.42).toFixed(3)})`);
          fg.addColorStop(1, "rgba(255, 214, 120, 0)");
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(fx, fy, glowR, 0, Math.PI * 2);
          ctx.fill();

          if (fy < waterlineY && fy > waterlineY - 80) {
            const refY = waterlineY + (waterlineY - fy) * 0.48;
            if (refY < trackTopY) {
              ctx.globalAlpha = a * 0.34;
              ctx.fillStyle = "#ffe596";
              ctx.fillRect(fx - 3, refY, 6, 1.3);
              ctx.globalAlpha = 1;
            }
          }
        }
      }

      // 11. DELICATE DAYTIME BUTTERFLIES
      if (!reduce && night < 0.32 && pal.butterflies > 0.2) {
        ctx.globalAlpha = (1 - night * 2.8) * pal.butterflies * 0.85;
        for (const b of BUTTERFLIES) {
          const bx = ((b.x0 + t * b.speed) % 1.12 - 0.06) * W;
          const by = b.y0 * H + Math.sin(t * 2.6 + b.phase) * 16;
          const flap = Math.abs(Math.sin(t * 14 + b.phase));
          ctx.fillStyle = b.c;
          ctx.beginPath();
          ctx.ellipse(bx - 2.3, by - 1, 2.7 * (0.35 + flap * 0.65), 2.0, -0.35, 0, Math.PI * 2);
          ctx.ellipse(bx + 2.3, by - 1, 2.7 * (0.35 + flap * 0.65), 2.0, 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    });

    return () => {
      offFrame();
      removeEventListener("resize", resize);
      cache.clear();
    };
  }, []);

  return <canvas ref={ref} className="rx-scenic-canvas" aria-hidden="true" />;
}
