/**
 * Procedural Painterly Gouache Scenery Tile Baker for Rose Express 2026.
 *
 * Pre-bakes high-craft, seamlessly tiling multi-tone offscreen canvases ONCE per season
 * (cached in memory) so `SceneryCanvas` can composite rich anime-film landscapes at a locked
 * 60fps with zero per-frame pixel-loop overhead.
 *
 * Art-directed for soft feathered cumulus clouds (zero clipped tops), organic asymmetric
 * multi-ridge alpine mountains with diagonal gouache brush strokes, dense hazy wooded foothills,
 * detailed Thai-Japanese riverside architecture, and lush wildflower railway embankments.
 */

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Seamless periodic 1D value-noise fBm over `[0, period)` using harmonic cosine basis. */
export function periodicFbm(x, period, octaves = 4, seed = 1) {
  const tau = (Math.PI * 2 * x) / period;
  let sum = 0;
  let amp = 0.52;
  let norm = 0;
  for (let o = 1; o <= octaves; o++) {
    const freq = o;
    const p1 = (seed * 1.713 + o * 2.391) % (Math.PI * 2);
    const p2 = (seed * 3.117 + o * 1.173) % (Math.PI * 2);
    const v =
      0.55 * Math.sin(tau * freq + p1) +
      0.45 * Math.cos(tau * (freq * 2 - 1) + p2);
    sum += v * amp;
    norm += amp;
    amp *= 0.5;
  }
  return sum / norm;
}

export const PAINTER_THEMES = {
  spring: {
    cloudLit: "#fffaf7",
    cloudMid: "#f8dce8",
    cloudShade: "#beaad1",
    mtnBack: "#baa7cf",
    mtnLit: "#f7d4e4",
    mtnMid: "#9c85b8",
    mtnShade: "#6f598f",
    mtnCap: "#fff6fa",
    mist: "#fde5ef",
    hillBase: "#7f6899",
    hillLit: "#a685b5",
    hillShade: "#594673",
    treeDeep: "#5a466f",
    treeMid: "#876991",
    treeAccent: "#f5b3cf",
    treeLit: "#ffebf4",
    townWallLit: "#94749c",
    townWallShade: "#59436d",
    townRoof: "#433057",
    townGold: "#ffdca8",
    townLight: "#ffe6a8",
    townLightRose: "#ffb8d2",
    grassDeep: "#36504f",
    grassMid: "#577a6a",
    grassLit: "#98bd97",
    flowerA: "#ffb8d2",
    flowerB: "#fff2f7",
    flowerC: "#f285ae",
    waterTint: "rgba(255, 226, 240, 0.45)",
    waterDeep: "rgba(92, 68, 120, 0.58)",
    snowCaps: 0.34,
  },
  summer: {
    cloudLit: "#fffffa",
    cloudMid: "#dff2fe",
    cloudShade: "#94b9d9",
    mtnBack: "#92bcd6",
    mtnLit: "#badbe6",
    mtnMid: "#709eb8",
    mtnShade: "#4b7594",
    mtnCap: "#f7fcf5",
    mist: "#eaf7fb",
    hillBase: "#4f867b",
    hillLit: "#74b08c",
    hillShade: "#33615f",
    treeDeep: "#2a5950",
    treeMid: "#4b886c",
    treeAccent: "#89c286",
    treeLit: "#daf0af",
    townWallLit: "#789ba6",
    townWallShade: "#456778",
    townRoof: "#334f61",
    townGold: "#ffe194",
    townLight: "#ffe7a3",
    townLightRose: "#ffcf8c",
    grassDeep: "#295444",
    grassMid: "#46825b",
    grassLit: "#94c975",
    flowerA: "#fffdf0",
    flowerB: "#ffe07a",
    flowerC: "#a8e3ff",
    waterTint: "rgba(186, 234, 255, 0.48)",
    waterDeep: "rgba(54, 106, 136, 0.58)",
    snowCaps: 0.14,
  },
  rain: {
    cloudLit: "#e8f4f9",
    cloudMid: "#acc9da",
    cloudShade: "#68879e",
    mtnBack: "#7f9fb3",
    mtnLit: "#a0bfcd",
    mtnMid: "#5e8096",
    mtnShade: "#3e5c70",
    mtnCap: "#d8eef5",
    mist: "#d2eaf2",
    hillBase: "#426a75",
    hillLit: "#5c888f",
    hillShade: "#2d4c59",
    treeDeep: "#254852",
    treeMid: "#3c6c73",
    treeAccent: "#679ea3",
    treeLit: "#a6d8de",
    townWallLit: "#5d7c8f",
    townWallShade: "#365061",
    townRoof: "#263d4c",
    townGold: "#ffdca3",
    townLight: "#ffe39c",
    townLightRose: "#9ee8f5",
    grassDeep: "#22474a",
    grassMid: "#386b68",
    grassLit: "#6ba69d",
    flowerA: "#9ee8f7",
    flowerB: "#b5c4ff",
    flowerC: "#d8f5ff",
    waterTint: "rgba(170, 224, 240, 0.45)",
    waterDeep: "rgba(42, 74, 94, 0.64)",
    snowCaps: 0.1,
  },
  autumn: {
    cloudLit: "#ffeed9",
    cloudMid: "#f2b6a8",
    cloudShade: "#8f6b8f",
    mtnBack: "#ab819c",
    mtnLit: "#f2b496",
    mtnMid: "#8a5c7d",
    mtnShade: "#593857",
    mtnCap: "#ffe2c0",
    mist: "#fbd7c4",
    hillBase: "#6e4661",
    hillLit: "#a86464",
    hillShade: "#4a2c47",
    treeDeep: "#5c293c",
    treeMid: "#b3514b",
    treeAccent: "#e88b54",
    treeLit: "#ffd187",
    townWallLit: "#875975",
    townWallShade: "#4e304b",
    townRoof: "#3a213a",
    townGold: "#ffd28a",
    townLight: "#ffda85",
    townLightRose: "#ffa47a",
    grassDeep: "#483436",
    grassMid: "#855a46",
    grassLit: "#d99d66",
    flowerA: "#f5b873",
    flowerB: "#ffdfad",
    flowerC: "#e36854",
    waterTint: "rgba(255, 206, 176, 0.44)",
    waterDeep: "rgba(82, 46, 78, 0.62)",
    snowCaps: 0.16,
  },
  winter: {
    cloudLit: "#e0e8ff",
    cloudMid: "#808bc0",
    cloudShade: "#3f4778",
    mtnBack: "#464f85",
    mtnLit: "#93a6de",
    mtnMid: "#3b4273",
    mtnShade: "#21264d",
    mtnCap: "#edf4ff",
    mist: "#7986bd",
    hillBase: "#323866",
    hillLit: "#545e96",
    hillShade: "#1d2247",
    treeDeep: "#1d2548",
    treeMid: "#354370",
    treeAccent: "#6c7fb3",
    treeLit: "#ddeaff",
    townWallLit: "#424a7d",
    townWallShade: "#22274d",
    townRoof: "#181b3a",
    townGold: "#ffe19c",
    townLight: "#ffe396",
    townLightRose: "#ffb8d4",
    grassDeep: "#212a4a",
    grassMid: "#3c4c73",
    grassLit: "#a0b6de",
    flowerA: "#e8f2ff",
    flowerB: "#bfd4fa",
    flowerC: "#fae4a8",
    waterTint: "rgba(176, 202, 255, 0.38)",
    waterDeep: "rgba(22, 28, 64, 0.7)",
    snowCaps: 0.72,
  },
  bloom: {
    cloudLit: "#fff4f9",
    cloudMid: "#f6b5d0",
    cloudShade: "#a16792",
    mtnBack: "#ba769d",
    mtnLit: "#ffb8d2",
    mtnMid: "#94507a",
    mtnShade: "#612c52",
    mtnCap: "#fff2f7",
    mist: "#ffd8e8",
    hillBase: "#7a3b63",
    hillLit: "#b05b86",
    hillShade: "#522244",
    treeDeep: "#552040",
    treeMid: "#9c3a67",
    treeAccent: "#f27ca6",
    treeLit: "#ffd8e8",
    townWallLit: "#8f4a73",
    townWallShade: "#522646",
    townRoof: "#3b1934",
    townGold: "#ffe1b0",
    townLight: "#ffe4a8",
    townLightRose: "#ff99bf",
    grassDeep: "#3b2b40",
    grassMid: "#644761",
    grassLit: "#a8708d",
    flowerA: "#ff7aa8",
    flowerB: "#ffd1e3",
    flowerC: "#e84176",
    waterTint: "rgba(255, 198, 224, 0.46)",
    waterDeep: "rgba(90, 36, 74, 0.62)",
    snowCaps: 0.28,
  },
};

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function drawWrapped(W, x, margin, fn) {
  fn(x);
  if (x < margin) fn(x + W);
  if (x > W - margin) fn(x - W);
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgba(hex, a) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

/** Soft feathered radial gouache puff for organic clouds, mist & foliage clusters. */
function drawSoftPuff(g, x, y, rx, ry, hex, peakAlpha) {
  g.save();
  g.translate(x, y);
  g.scale(1, ry / rx);
  const gr = g.createRadialGradient(0, 0, rx * 0.14, 0, 0, rx);
  gr.addColorStop(0, rgba(hex, peakAlpha));
  gr.addColorStop(0.62, rgba(hex, peakAlpha * 0.65));
  gr.addColorStop(1, rgba(hex, 0));
  g.fillStyle = gr;
  g.beginPath();
  g.arc(0, 0, rx, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** 1. Feathered Makoto Shinkai cumulus clouds (generous headroom, zero flat top-edge clipping). */
function bakeClouds(theme) {
  const W = 1600;
  const H = 320;
  const c = makeCanvas(W, H);
  const g = c.getContext("2d");
  const rnd = mulberry32(4117);

  // Delicate high-altitude wispy cirrus streaks
  for (let i = 0; i < 16; i++) {
    const cx = rnd() * W;
    const cy = 36 + rnd() * 96;
    const rw = 85 + rnd() * 145;
    const rh = 7 + rnd() * 10;
    drawWrapped(W, cx, rw + 12, (x) => {
      drawSoftPuff(g, x, cy, rw, rh, theme.cloudLit, 0.24);
    });
  }

  // Sculpted volumetric cumulus cloud banks well inside vertical bounds (y: 120..248)
  const banks = [
    { x: 175, y: 196, w: 235, h: 68, s: 0.96 },
    { x: 545, y: 158, w: 280, h: 82, s: 1.06 },
    { x: 955, y: 212, w: 220, h: 60, s: 0.9 },
    { x: 1320, y: 168, w: 260, h: 74, s: 1.02 },
  ];

  for (const b of banks) {
    const puffs = [];
    // Main billowy cauliflower dome puffs
    const n = 22;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const arch = Math.pow(Math.sin(t * Math.PI), 0.85);
      const px = b.x + (t - 0.5) * b.w + (rnd() - 0.5) * 26;
      const py = b.y - arch * b.h * (0.48 + rnd() * 0.52) + (rnd() - 0.5) * 14;
      const r = (20 + arch * 34 + rnd() * 14) * b.s;
      puffs.push({ px, py, r });
    }
    // Flat misty cloud base puffs
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      puffs.push({
        px: b.x + (t - 0.5) * b.w * 1.06,
        py: b.y + 4 + (rnd() - 0.5) * 8,
        r: (22 + Math.sin(t * Math.PI) * 16) * b.s,
        isBase: true,
      });
    }

    // Pass 1: Soft shaded under-belly
    for (const p of puffs) {
      drawWrapped(W, p.px, p.r + 36, (x) => {
        drawSoftPuff(g, x + 5, p.py + p.r * 0.24, p.r * 1.15, p.r * 0.72, theme.cloudShade, 0.34);
      });
    }
    // Pass 2: Warm pastel cumulus body
    for (const p of puffs) {
      drawWrapped(W, p.px, p.r + 36, (x) => {
        drawSoftPuff(g, x, p.py + 1, p.r * 1.04, p.r * 0.8, theme.cloudMid, 0.52);
      });
    }
    // Pass 3: Sunlit ivory-cream upper-left billow crowns (skip base)
    for (const p of puffs) {
      if (p.isBase) continue;
      drawWrapped(W, p.px, p.r + 36, (x) => {
        drawSoftPuff(g, x - p.r * 0.14, p.py - p.r * 0.2, p.r * 0.82, p.r * 0.62, theme.cloudLit, 0.76);
      });
    }
  }

  return c;
}

/** Helper: paint one organic multi-faceted mountain range with natural asymmetric peaks & gouache brush shading. */
function paintMountainRange(g, W, H, opts) {
  const { seed, baseY, amp, peaks, litHex, midHex, shadeHex, capHex, mistHex, snowCaps, alpha } = opts;
  const rnd = mulberry32(seed);
  const step = 4;
  const cols = W / step;
  const ridgeY = new Float32Array(cols + 1);

  // Sum organic asymmetric Gaussian alpine peaks (wrapped seamlessly) + multi-octave crag noise
  for (let i = 0; i <= cols; i++) {
    const x = i * step;
    let h = 0;
    for (const pk of peaks) {
      let dx = x - pk.x;
      if (dx > W / 2) dx -= W;
      if (dx < -W / 2) dx += W;
      const spread = dx < 0 ? pk.wl : pk.wr; // asymmetric left/right slope widths!
      const u = dx / spread;
      h = Math.max(h, pk.h * Math.exp(-u * u * 1.35));
    }
    const crag = periodicFbm(x, W, 5, seed + 17) * amp * 0.24;
    const micro = periodicFbm(x * 2, W, 3, seed + 53) * amp * 0.08;
    ridgeY[i] = Math.max(24, baseY - h - crag - micro);
  }

  g.save();
  g.globalAlpha = alpha;
  g.beginPath();
  g.moveTo(0, H);
  for (let i = 0; i <= cols; i++) g.lineTo(i * step, ridgeY[i]);
  g.lineTo(W, H);
  g.closePath();

  const bodyGr = g.createLinearGradient(0, baseY - amp, 0, H);
  bodyGr.addColorStop(0, midHex);
  bodyGr.addColorStop(0.62, shadeHex);
  bodyGr.addColorStop(1, mistHex);
  g.fillStyle = bodyGr;
  g.fill();

  // Clip inside ridge for natural sunlit faces, shadowed valleys & painterly gouache dabs
  g.clip();

  // Paint sunlit left-facing ridge faces per major peak (clean triangular mountain facets, no stripes!)
  for (const pk of peaks) {
    drawWrapped(W, pk.x, pk.wl * 1.5, (px) => {
      const idx = Math.min(cols, Math.max(0, Math.round((((px % W) + W) % W) / step)));
      const topY = ridgeY[idx];
      // Sunlit left face sweeping down-left
      const litGr = g.createLinearGradient(px, topY, px - pk.wl * 0.8, topY + pk.h * 1.15);
      litGr.addColorStop(0, rgba(litHex, 0.72));
      litGr.addColorStop(0.55, rgba(litHex, 0.28));
      litGr.addColorStop(1, rgba(litHex, 0));
      g.fillStyle = litGr;
      g.beginPath();
      g.moveTo(px, topY);
      g.quadraticCurveTo(px - pk.wl * 0.22, topY + pk.h * 0.45, px - pk.wl * 0.95, H);
      g.lineTo(px + pk.wr * 0.14, H);
      g.quadraticCurveTo(px + pk.wr * 0.04, topY + pk.h * 0.42, px, topY);
      g.closePath();
      g.fill();

      // Deep shadowed right face sweeping down-right
      const shGr = g.createLinearGradient(px, topY, px + pk.wr * 0.85, topY + pk.h * 1.1);
      shGr.addColorStop(0, rgba(shadeHex, 0.62));
      shGr.addColorStop(0.65, rgba(shadeHex, 0.26));
      shGr.addColorStop(1, rgba(shadeHex, 0));
      g.fillStyle = shGr;
      g.beginPath();
      g.moveTo(px, topY);
      g.quadraticCurveTo(px + pk.wr * 0.18, topY + pk.h * 0.46, px + pk.wr * 0.95, H);
      g.lineTo(px + pk.wr * 0.06, H);
      g.closePath();
      g.fill();
    });
  }

  // Painterly diagonal gouache brush dabs following natural rock strata
  for (let i = 0; i < 210; i++) {
    const x = rnd() * W;
    const idx = Math.min(cols, Math.max(0, Math.round(x / step)));
    const y = ridgeY[idx] + 10 + rnd() * (H - ridgeY[idx] - 20);
    const rx = 14 + rnd() * 34;
    const ry = 3 + rnd() * 7;
    const isLit = rnd() < 0.46;
    const angle = isLit ? -0.32 - rnd() * 0.2 : 0.28 + rnd() * 0.22;
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.fillStyle = rgba(isLit ? litHex : shadeHex, 0.11 + rnd() * 0.12);
    g.beginPath();
    g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  // Soft snow / high-altitude light drifts nestled along peak crowns
  if (snowCaps > 0.08) {
    for (const pk of peaks) {
      drawWrapped(W, pk.x, pk.wl, (px) => {
        const idx = Math.min(cols, Math.max(0, Math.round((((px % W) + W) % W) / step)));
        const topY = ridgeY[idx];
        const capH = pk.h * (0.24 + snowCaps * 0.24);
        const capGr = g.createLinearGradient(px, topY, px, topY + capH);
        capGr.addColorStop(0, rgba(capHex, 0.84 * snowCaps));
        capGr.addColorStop(0.7, rgba(capHex, 0.28 * snowCaps));
        capGr.addColorStop(1, rgba(capHex, 0));
        g.fillStyle = capGr;
        g.beginPath();
        g.moveTo(px - pk.wl * 0.36, topY + capH);
        g.quadraticCurveTo(px - pk.wl * 0.14, topY + capH * 0.35, px, topY - 2);
        g.quadraticCurveTo(px + pk.wr * 0.16, topY + capH * 0.42, px + pk.wr * 0.32, topY + capH * 0.9);
        g.lineTo(px + pk.wr * 0.1, topY + capH * 0.72);
        g.lineTo(px - pk.wl * 0.08, topY + capH * 0.92);
        g.closePath();
        g.fill();
      });
    }
  }

  // Delicate luminous rim light grazing sunlit mountain crests
  g.strokeStyle = rgba(capHex, 0.48);
  g.lineWidth = 2;
  g.lineCap = "round";
  g.beginPath();
  for (let i = 1; i < cols; i++) {
    if (ridgeY[i] - ridgeY[i - 1] < 0.25 && ridgeY[i] < baseY - 26) {
      g.moveTo((i - 1) * step, ridgeY[i - 1] + 0.8);
      g.lineTo(i * step, ridgeY[i] + 0.8);
    }
  }
  g.stroke();

  // Valley mist feathering the lower base into atmospheric haze
  const mistGr = g.createLinearGradient(0, H * 0.58, 0, H);
  mistGr.addColorStop(0, rgba(mistHex, 0));
  mistGr.addColorStop(1, rgba(mistHex, 0.62));
  g.fillStyle = mistGr;
  g.fillRect(0, H * 0.58, W, H * 0.42);

  g.restore();
}

/** 2. Multi-range painterly alpine mountains (distant hazy range + dramatic faceted front range). */
function bakeMountains(theme) {
  const W = 1600;
  const H = 340;
  const c = makeCanvas(W, H);
  const g = c.getContext("2d");

  // Distant atmospheric back alpine range
  paintMountainRange(g, W, H, {
    seed: 1123,
    baseY: 224,
    amp: 120,
    peaks: [
      { x: 160, h: 108, wl: 170, wr: 190 },
      { x: 560, h: 138, wl: 210, wr: 175 },
      { x: 1020, h: 124, wl: 185, wr: 220 },
      { x: 1410, h: 102, wl: 165, wr: 170 },
    ],
    litHex: theme.cloudMid,
    midHex: theme.mtnBack,
    shadeHex: theme.mtnMid,
    capHex: theme.mtnCap,
    mistHex: theme.mist,
    snowCaps: theme.snowCaps * 0.55,
    alpha: 0.64,
  });

  // Main dramatic alpine peaks with organic asymmetric slopes
  paintMountainRange(g, W, H, {
    seed: 2909,
    baseY: 256,
    amp: 165,
    peaks: [
      { x: 245, h: 132, wl: 165, wr: 135 },
      { x: 690, h: 174, wl: 205, wr: 165 },
      { x: 960, h: 118, wl: 140, wr: 150 },
      { x: 1295, h: 158, wl: 185, wr: 175 },
    ],
    litHex: theme.mtnLit,
    midHex: theme.mtnMid,
    shadeHex: theme.mtnShade,
    capHex: theme.mtnCap,
    mistHex: theme.mist,
    snowCaps: theme.snowCaps,
    alpha: 0.96,
  });

  return c;
}

/** 3. Lush hazy wooded foothills with dense organic forest canopies (no floating bubble dots!) + cottages. */
function bakeHills(theme) {
  const W = 1440;
  const H = 260;
  const c = makeCanvas(W, H);
  const g = c.getContext("2d");
  const lights = makeCanvas(W, H);
  const lg = lights.getContext("2d");
  const rnd = mulberry32(5527);

  const hillY = (x, offset, amp, base) =>
    base - periodicFbm(x + offset, W, 3, 37) * amp - Math.sin(((x + offset) / W) * Math.PI * 4) * (amp * 0.36);

  // Back misty wooded slope
  g.beginPath();
  g.moveTo(0, H);
  for (let x = 0; x <= W; x += 6) g.lineTo(x, hillY(x, 120, 32, 122));
  g.lineTo(W, H);
  g.closePath();
  const bgGr = g.createLinearGradient(0, 75, 0, H);
  bgGr.addColorStop(0, theme.hillLit);
  bgGr.addColorStop(0.6, theme.hillBase);
  bgGr.addColorStop(1, theme.hillShade);
  g.globalAlpha = 0.72;
  g.fillStyle = bgGr;
  g.fill();
  g.globalAlpha = 1;

  // Dense feathery conifer & woodland crown silhouette tracing the back ridge
  for (let x = 0; x < W; x += 9) {
    const ty = hillY(x, 120, 32, 122);
    const th = 8 + rnd() * 11;
    const tw = 5 + rnd() * 4;
    g.fillStyle = rgba(rnd() < 0.25 ? theme.treeAccent : theme.hillBase, 0.62);
    g.beginPath();
    g.moveTo(x, ty - th);
    g.lineTo(x + tw, ty + 4);
    g.lineTo(x - tw, ty + 4);
    g.closePath();
    g.fill();
  }

  // Front rolling forest foothill body
  g.save();
  g.beginPath();
  g.moveTo(0, H);
  for (let x = 0; x <= W; x += 5) g.lineTo(x, hillY(x, 540, 36, 152));
  g.lineTo(W, H);
  g.closePath();
  const fgGr = g.createLinearGradient(0, 100, 0, H);
  fgGr.addColorStop(0, theme.hillBase);
  fgGr.addColorStop(0.55, theme.hillShade);
  fgGr.addColorStop(1, theme.townRoof);
  g.fillStyle = fgGr;
  g.fill();

  // Clip soft dappled woodland canopy brushwork INSIDE the hill contour so it feels like a lush forest carpet
  g.clip();
  for (let i = 0; i < 310; i++) {
    const x = rnd() * W;
    const topY = hillY(x, 540, 36, 152);
    const y = topY + rnd() * (H - topY);
    const rx = 10 + rnd() * 18;
    const ry = 6 + rnd() * 10;
    const tone = rnd();
    const hex = tone < 0.36 ? theme.treeDeep : tone < 0.72 ? theme.treeMid : tone < 0.9 ? theme.treeAccent : theme.treeLit;
    drawWrapped(W, x, rx + 6, (wx) => {
      drawSoftPuff(g, wx, y, rx, ry, hex, tone > 0.72 ? 0.56 : 0.62);
    });
  }
  g.restore();

  // Organic scalloped treetop fringe breaking the front hill crest smoothly
  for (let x = 0; x < W; x += 11) {
    const topY = hillY(x, 540, 36, 152);
    const isPine = rnd() < 0.55;
    if (isPine) {
      const th = 10 + rnd() * 14;
      const tw = 5 + rnd() * 4;
      g.fillStyle = theme.treeDeep;
      g.beginPath();
      g.moveTo(x, topY - th);
      g.lineTo(x + tw, topY + 6);
      g.lineTo(x - tw, topY + 6);
      g.closePath();
      g.fill();
      g.fillStyle = rgba(theme.treeMid, 0.72);
      g.beginPath();
      g.moveTo(x, topY - th);
      g.lineTo(x, topY + 6);
      g.lineTo(x - tw, topY + 6);
      g.closePath();
      g.fill();
    } else {
      const r = 7 + rnd() * 7;
      const accent = rnd() < 0.35;
      drawSoftPuff(g, x, topY - 1, r * 1.25, r * 0.95, accent ? theme.treeAccent : theme.treeMid, 0.85);
      drawSoftPuff(g, x - r * 0.25, topY - r * 0.35, r * 0.75, r * 0.55, accent ? theme.treeLit : theme.treeAccent, 0.65);
    }
  }

  // Picturesque hillside cottages & shrine with warm twilight windows
  const cottages = [210, 620, 1085, 1340];
  for (const cx of cottages) {
    const cy = hillY(cx, 540, 36, 152) + 14;
    g.fillStyle = theme.townWallShade;
    g.fillRect(cx - 11, cy - 9, 22, 12);
    g.fillStyle = theme.townRoof;
    g.beginPath();
    g.moveTo(cx - 15, cy - 8);
    g.lineTo(cx, cy - 19);
    g.lineTo(cx + 15, cy - 8);
    g.closePath();
    g.fill();

    lg.fillStyle = theme.townLight;
    lg.fillRect(cx - 5, cy - 6, 3.5, 4);
    lg.fillRect(cx + 2, cy - 6, 3.5, 4);
    const halo = lg.createRadialGradient(cx, cy - 4, 1, cx, cy - 4, 16);
    halo.addColorStop(0, "rgba(255, 230, 165, 0.55)");
    halo.addColorStop(1, "rgba(255, 230, 165, 0)");
    lg.fillStyle = halo;
    lg.beginPath();
    lg.arc(cx, cy - 4, 16, 0, Math.PI * 2);
    lg.fill();
  }

  return { canvas: c, lights };
}

/** 4. Detailed multi-tone Thai-Japanese riverside skyline + glowing dusk window layer. */
function bakeTown(theme) {
  const W = 1440;
  const H = 220;
  const c = makeCanvas(W, H);
  const g = c.getContext("2d");
  const lights = makeCanvas(W, H);
  const lg = lights.getContext("2d");
  const rnd = mulberry32(9031);

  const addWindow = (x, y, w, h, rose = false) => {
    lg.fillStyle = rose ? theme.townLightRose : theme.townLight;
    lg.fillRect(x, y, w, h);
    const gr = lg.createRadialGradient(x + w / 2, y + h / 2, 0.5, x + w / 2, y + h / 2, 11);
    gr.addColorStop(0, rose ? "rgba(255,180,210,0.34)" : "rgba(255,228,158,0.38)");
    gr.addColorStop(1, "rgba(255,228,158,0)");
    lg.fillStyle = gr;
    lg.beginPath();
    lg.arc(x + w / 2, y + h / 2, 11, 0, Math.PI * 2);
    lg.fill();
  };

  const drawBuilding = (x, y, w, h, pitched = false, windows = true) => {
    const sideW = Math.max(8, Math.round(w * 0.28));
    g.fillStyle = theme.townWallLit;
    g.fillRect(x, y, w - sideW, h);
    g.fillStyle = theme.townWallShade;
    g.fillRect(x + w - sideW, y, sideW, h);
    g.fillStyle = rgba(theme.townGold, 0.3);
    g.fillRect(x, y, w - sideW, 2);

    if (pitched) {
      g.fillStyle = theme.townRoof;
      g.beginPath();
      g.moveTo(x - 4, y + 1);
      g.lineTo(x + (w - sideW) * 0.5, y - 18);
      g.lineTo(x + w + 3, y + 1);
      g.closePath();
      g.fill();
    } else {
      g.fillStyle = theme.townRoof;
      g.fillRect(x - 1, y - 3, w + 2, 4);
    }

    if (windows) {
      for (let wy = y + 10; wy < y + h - 22; wy += 13) {
        for (let wx = x + 6; wx < x + w - sideW - 7; wx += 11) {
          if (rnd() < 0.52) addWindow(wx, wy, 4.5, 5.5, rnd() < 0.16);
        }
      }
    }
  };

  // Gentle riverside stone quay wall
  g.fillStyle = theme.townWallShade;
  g.fillRect(0, H - 16, W, 16);
  g.fillStyle = rgba(theme.townGold, 0.24);
  g.fillRect(0, H - 16, W, 1.5);

  drawBuilding(26, 128, 48, 80, false);
  drawBuilding(80, 146, 54, 62, true);

  // Thai Temple (Wat Spire / Prang + tiered cho-fa roof)
  const tx = 196;
  g.fillStyle = theme.townWallLit;
  g.fillRect(tx - 24, 152, 34, 54);
  g.fillStyle = theme.townWallShade;
  g.fillRect(tx + 10, 152, 16, 54);
  g.fillStyle = theme.townRoof;
  g.beginPath();
  g.moveTo(tx - 32, 154);
  g.lineTo(tx, 128);
  g.lineTo(tx + 34, 154);
  g.closePath();
  g.fill();
  g.beginPath();
  g.moveTo(tx - 22, 138);
  g.lineTo(tx, 114);
  g.lineTo(tx + 24, 138);
  g.closePath();
  g.fill();
  g.fillStyle = theme.townGold;
  g.beginPath();
  g.moveTo(tx - 5, 116);
  g.lineTo(tx, 76);
  g.lineTo(tx + 5, 116);
  g.closePath();
  g.fill();
  addWindow(tx - 2, 74, 4, 4, false);
  addWindow(tx - 10, 166, 5, 7, false);
  addWindow(tx, 166, 5, 7, false);

  drawBuilding(254, 154, 72, 54, true);

  // Rama VIII-inspired Cable-Stayed Bridge Pylon
  const bx = 414;
  g.strokeStyle = rgba(theme.townWallLit, 0.72);
  g.lineWidth = 1.25;
  for (let k = 0; k < 5; k++) {
    const topY = 74 + k * 11;
    const spread = 86 - k * 14;
    g.beginPath();
    g.moveTo(bx, topY);
    g.lineTo(bx - spread, 200);
    g.moveTo(bx + 6, topY);
    g.lineTo(bx + 6 + spread, 200);
    g.stroke();
  }
  g.fillStyle = theme.townWallLit;
  g.beginPath();
  g.moveTo(bx - 12, 206);
  g.lineTo(bx - 2, 66);
  g.lineTo(bx + 6, 66);
  g.lineTo(bx + 16, 206);
  g.lineTo(bx + 8, 206);
  g.lineTo(bx + 2, 114);
  g.lineTo(bx - 4, 206);
  g.closePath();
  g.fill();
  addWindow(bx, 63, 4, 4, true);

  drawBuilding(536, 114, 46, 94, false);
  drawBuilding(588, 138, 62, 70, false);
  drawBuilding(658, 98, 54, 110, false);
  g.fillStyle = theme.townWallLit;
  g.fillRect(682, 70, 3, 28);
  addWindow(681.5, 67, 4, 4, true);

  drawBuilding(746, 150, 64, 58, true);

  // Vintage Japanese/Thai water tower
  const wtx = 1096;
  g.strokeStyle = theme.townWallShade;
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(wtx - 8, 152);
  g.lineTo(wtx - 14, 206);
  g.moveTo(wtx + 8, 152);
  g.lineTo(wtx + 14, 206);
  g.moveTo(wtx - 11, 174);
  g.lineTo(wtx + 11, 174);
  g.moveTo(wtx - 13, 194);
  g.lineTo(wtx + 13, 194);
  g.stroke();
  g.fillStyle = theme.townWallLit;
  g.beginPath();
  g.roundRect(wtx - 13, 132, 26, 20, 6);
  g.fill();

  drawBuilding(952, 130, 58, 78, false);
  drawBuilding(1016, 150, 46, 58, true);
  drawBuilding(1152, 140, 66, 68, true);
  drawBuilding(1228, 152, 64, 56, false);
  drawBuilding(1302, 134, 54, 74, false);
  drawBuilding(1366, 156, 52, 52, true);

  // Feathered painted riverside foliage & tropical palms along the waterfront
  const groveXs = [142, 336, 496, 728, 842, 876, 916, 1126, 1412];
  for (const gx of groveXs) {
    if (gx === 876 || gx === 336) {
      g.strokeStyle = theme.townRoof;
      g.lineWidth = 3.2;
      g.beginPath();
      g.moveTo(gx, 206);
      g.quadraticCurveTo(gx - 4, 176, gx + 6, 152);
      g.stroke();
      g.strokeStyle = theme.treeMid;
      g.lineWidth = 2.4;
      for (const [dx, dy] of [[-22, 6], [-18, -8], [4, -14], [22, -4], [24, 10]]) {
        g.beginPath();
        g.moveTo(gx + 6, 152);
        g.quadraticCurveTo(gx + 6 + dx * 0.55, 148 + dy * 0.4, gx + 6 + dx, 154 + dy);
        g.stroke();
      }
    } else {
      for (let p = 0; p < 6; p++) {
        const px = gx + (p - 2.5) * 9 + (rnd() - 0.5) * 6;
        const py = 190 - (p % 2) * 9 + (rnd() - 0.5) * 6;
        const r = 10 + rnd() * 7;
        drawSoftPuff(g, px + 2, py + 3, r * 1.15, r * 0.9, theme.treeDeep, 0.76);
        drawSoftPuff(g, px, py, r * 0.95, r * 0.85, p % 2 === 0 ? theme.treeAccent : theme.treeMid, 0.82);
        drawSoftPuff(g, px - r * 0.25, py - r * 0.25, r * 0.55, r * 0.48, theme.treeLit, 0.64);
      }
    }
  }

  return { canvas: c, lights };
}

/** 5. Lush railway embankment: low rustic posts, layered painterly grass tufts & seasonal wildflowers. */
function bakeMeadow(theme) {
  const W = 1200;
  const H = 110;
  const c = makeCanvas(W, H);
  const g = c.getContext("2d");
  const rnd = mulberry32(3323);

  const bankGr = g.createLinearGradient(0, 44, 0, H);
  bankGr.addColorStop(0, theme.grassMid);
  bankGr.addColorStop(0.55, theme.grassDeep);
  bankGr.addColorStop(1, theme.townRoof);
  g.beginPath();
  g.moveTo(0, H);
  for (let x = 0; x <= W; x += 14) {
    const y = 58 + periodicFbm(x, W, 3, 73) * 8;
    g.lineTo(x, y);
  }
  g.lineTo(W, H);
  g.closePath();
  g.fillStyle = bankGr;
  g.fill();

  // Soft dappled ground moss / sunlight patches along the slope
  for (let i = 0; i < 64; i++) {
    const x = rnd() * W;
    const y = 62 + rnd() * 34;
    drawWrapped(W, x, 26, (wx) => {
      drawSoftPuff(g, wx, y, 16 + rnd() * 18, 5 + rnd() * 5, rnd() < 0.5 ? theme.grassLit : theme.grassDeep, 0.26);
    });
  }

  // Rustic wooden railway boundary posts & wire
  g.strokeStyle = rgba(theme.townWallShade, 0.48);
  g.lineWidth = 1.1;
  g.beginPath();
  g.moveTo(0, 62);
  g.lineTo(W, 62);
  g.stroke();
  for (let px = 30; px < W; px += 120) {
    g.fillStyle = theme.townRoof;
    g.fillRect(px, 52, 3.2, 28);
    g.fillStyle = theme.townWallLit;
    g.fillRect(px, 52, 1.2, 28);
  }

  // Dense layered painterly grass blades
  for (let i = 0; i < 480; i++) {
    const x = rnd() * W;
    const baseY = 60 + rnd() * 44;
    const bh = 9 + rnd() * 19;
    const lean = (rnd() - 0.45) * 11;
    const tone = rnd();
    g.strokeStyle = tone < 0.36 ? theme.grassDeep : tone < 0.76 ? theme.grassMid : theme.grassLit;
    g.lineWidth = 1.0 + rnd() * 1.25;
    g.lineCap = "round";
    g.globalAlpha = 0.72 + rnd() * 0.25;
    drawWrapped(W, x, 14, (wx) => {
      g.beginPath();
      g.moveTo(wx, baseY);
      g.quadraticCurveTo(wx + lean * 0.4, baseY - bh * 0.55, wx + lean, baseY - bh);
      g.stroke();
    });
  }

  // Seasonal wildflowers / sakura petals / frost sparkles
  const flowers = [theme.flowerA, theme.flowerB, theme.flowerC];
  for (let i = 0; i < 125; i++) {
    const x = rnd() * W;
    const y = 58 + rnd() * 36;
    const r = 1.5 + rnd() * 2.4;
    g.fillStyle = flowers[(rnd() * flowers.length) | 0];
    g.globalAlpha = 0.86;
    drawWrapped(W, x, 10, (wx) => {
      g.beginPath();
      g.arc(wx, y, r, 0, Math.PI * 2);
      g.fill();
    });
  }

  g.globalAlpha = 1;
  return c;
}

let cachedMoon = null;
export function getMoonSprite() {
  if (cachedMoon) return cachedMoon;
  const S = 128;
  const c = makeCanvas(S, S);
  const g = c.getContext("2d");
  const cx = S / 2;
  const cy = S / 2;
  const R = 36;

  const halo = g.createRadialGradient(cx, cy, R * 0.75, cx, cy, S * 0.5);
  halo.addColorStop(0, "rgba(255, 245, 220, 0.54)");
  halo.addColorStop(0.45, "rgba(232, 224, 255, 0.22)");
  halo.addColorStop(1, "rgba(232, 224, 255, 0)");
  g.fillStyle = halo;
  g.fillRect(0, 0, S, S);

  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.clip();

  const disc = g.createRadialGradient(cx - 10, cy - 10, 4, cx, cy, R * 1.15);
  disc.addColorStop(0, "#fffdf5");
  disc.addColorStop(0.65, "#f7e9c8");
  disc.addColorStop(1, "#d9c298");
  g.fillStyle = disc;
  g.fillRect(cx - R, cy - R, R * 2, R * 2);

  const rnd = mulberry32(2026);
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2;
    const d = rnd() * R * 0.8;
    const mx = cx + Math.cos(a) * d;
    const my = cy + Math.sin(a) * d;
    const mr = 3 + rnd() * 9;
    g.fillStyle = i % 3 === 0 ? "rgba(154, 140, 126, 0.16)" : "rgba(182, 168, 150, 0.13)";
    g.beginPath();
    g.ellipse(mx, my, mr, mr * (0.72 + rnd() * 0.35), rnd() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }

  g.strokeStyle = "rgba(255, 253, 244, 0.72)";
  g.lineWidth = 2;
  g.beginPath();
  g.arc(cx, cy, R - 1, 0, Math.PI * 2);
  g.stroke();
  g.restore();

  cachedMoon = c;
  return c;
}

const tileCache = new Map();

/** Lazily bakes & caches all 5 painterly offscreen strips for a season (`~15ms` once per season). */
export function getSeasonTiles(seasonId) {
  const key = PAINTER_THEMES[seasonId] ? seasonId : "spring";
  if (tileCache.has(key)) return tileCache.get(key);
  const theme = PAINTER_THEMES[key];
  const hills = bakeHills(theme);
  const town = bakeTown(theme);
  const pack = {
    theme,
    clouds: bakeClouds(theme),
    mountains: bakeMountains(theme),
    hills: hills.canvas,
    hillsLights: hills.lights,
    town: town.canvas,
    townLights: town.lights,
    meadow: bakeMeadow(theme),
  };
  tileCache.set(key, pack);
  return pack;
}
