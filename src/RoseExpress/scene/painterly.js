/**
 * 100% Pure-Code Procedural Painterly Sky, Volumetric Cloud & Alpine Valley Engine.
 * Zero generated images — every cloud wisp, sculpted mountain ridge, snow crevice,
 * terraced pine/sakura/maple forest, and twilight reflection is synthesized mathematically:
 *
 *  1. Per-pixel 5-octave Domain-Warped FBM Volumetric Cumulus & Cirrus Clouds with
 *     directional Beer-Lambert self-shadowing (creamy sunlit crowns -> pastel body -> cool undersides).
 *  2. Ridged-Multifractal 2-tier Alpine Mountain Ranges with slope-normal sunlight shading,
 *     crevice snow accumulation, and exponential aerial perspective haze.
 *  3. High-detail Rolling Forested Hills with hundreds of tiny layered conifer/blossom crowns,
 *     delicate Thai-Japanese lakeside skyline silhouettes, and twinkling twilight village lights.
 *  4. Dappled-brushwork Lakeside Hero Groves (Sakura / Emerald / Hydrangea / Maple / Frosted Snow)
 *     + subtle hand-painted gouache paper grain baked into cached offscreen tiles for locked 60fps.
 */

export const SCENIC_TILE_W = 1280;
export const SCENIC_TILE_H = 540;
export const WATERLINE_Y = 0.72;

/** Fast deterministic PRNG (Mulberry32). */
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

/** Fast 2D integer hash -> [0, 1) for crisp per-pixel value noise & FBM. */
function hash2i(ix, iy, seed) {
  let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Smooth 2D value noise (periodic along X over `px` when px > 0). */
export function noise2D(x, y, px = 0, seed = 17) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const wrap = (n) => (px > 0 ? ((n % px) + px) % px : n);
  const x0 = wrap(xi);
  const x1 = wrap(xi + 1);

  const a = hash2i(x0, yi, seed);
  const b = hash2i(x1, yi, seed);
  const c = hash2i(x0, yi + 1, seed);
  const d = hash2i(x1, yi + 1, seed);

  return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
}

/** Multi-octave 2D FBM (seamlessly periodic along X over `px`). */
export function fbm2D(x, y, octaves = 4, px = 0, seed = 17) {
  let sum = 0;
  let amp = 0.52;
  let norm = 0;
  let freq = 1;
  for (let o = 0; o < octaves; o++) {
    sum += noise2D(x * freq, y * freq, px > 0 ? px * freq : 0, seed + o * 31) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

/** Smooth 1D value noise. */
export function valueNoise1D(x, seed = 17) {
  const xi = Math.floor(x);
  const f = x - xi;
  const u = f * f * (3 - 2 * f);
  return hash2i(xi, 0, seed) * (1 - u) + hash2i(xi + 1, 0, seed) * u;
}

/** Periodic 4-octave FBM guaranteed seamless at x = 0 and x = period. */
export function periodicFbm(t, period, seed = 17) {
  let sum = 0;
  let amp = 0.52;
  let freq = 1;
  let norm = 0;
  for (let o = 0; o < 4; o++) {
    const angle = (t / period) * Math.PI * 2 * freq;
    const n1 = Math.sin(angle * 2 + seed * (o + 1) * 1.7);
    const n2 = Math.cos(angle * 3 - seed * (o + 2) * 2.3);
    const n3 = Math.sin(angle * 5 + seed * (o + 3) * 0.9);
    sum += (0.5 + 0.24 * n1 + 0.16 * n2 + 0.1 * n3) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

/** Periodic ridged multifractal heightfield for authentic jagged alpine silhouettes. */
function periodicRidged(x, period, seed) {
  let sum = 0;
  let amp = 0.55;
  let weight = 1;
  let norm = 0;
  let freq = 1;
  for (let o = 0; o < 4; o++) {
    const u = (x / period) * 8 * freq;
    const n = noise2D(u, o * 3.7, 8 * freq, seed + o * 29);
    let r = 1 - Math.abs(n * 2 - 1);
    r = r * r * weight;
    weight = Math.max(0.25, Math.min(1, r * 1.6));
    sum += r * amp;
    norm += amp;
    amp *= 0.48;
    freq *= 2;
  }
  return sum / norm;
}

const parseRgb = (hex) => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Dreamy pastel Makoto Shinkai seasonal palettes for volumetric clouds, alpine peaks, forests & river. */
export const SCENIC_PALETTES = {
  spring: {
    id: "spring",
    farLit: "#e4d2f2",
    farShade: "#a992c7",
    mtnLit: "#cbb4e0",
    mtnMid: "#9c85b8",
    mtnShade: "#6f598f",
    mtnSnow: "#fff4f9",
    hillLit: "#9ec996",
    hillMid: "#6f9c82",
    hillDark: "#466669",
    town: "#5f496e",
    treeBark: "#4a313f",
    treeShadow: "#b55a80",
    treeMid: "#f6a2c4",
    treeLight: "#ffeff5",
    treeAccent: "#ffd4e6",
    waterTop: "#eeddf4",
    waterMid: "#9ec4e8",
    waterDeep: "#637eab",
    hazeRgb: [252, 232, 242],
    mist: "rgba(255, 240, 248, 0.48)",
    sunRay: "rgba(255, 244, 218, 0.22)",
    cloudRim: "#fffdf9",
    cloudLit: "#ffedf4",
    cloudMid: "#e8cbe0",
    cloudShade: "#a893c4",
    snowCap: 0.34,
    fireflies: 0.45,
    butterflies: 1,
  },
  summer: {
    id: "summer",
    farLit: "#b6ddf5",
    farShade: "#75a6cc",
    mtnLit: "#95c4e3",
    mtnMid: "#679bc2",
    mtnShade: "#437099",
    mtnSnow: "#f7fcff",
    hillLit: "#92cf7e",
    hillMid: "#539964",
    hillDark: "#2d6152",
    town: "#3e6073",
    treeBark: "#453129",
    treeShadow: "#255c44",
    treeMid: "#4f9e60",
    treeLight: "#b8e690",
    treeAccent: "#e0f7b2",
    waterTop: "#c4e8fc",
    waterMid: "#6ebae6",
    waterDeep: "#3977a8",
    hazeRgb: [232, 248, 255],
    mist: "rgba(238, 251, 255, 0.44)",
    sunRay: "rgba(255, 248, 206, 0.27)",
    cloudRim: "#ffffff",
    cloudLit: "#f2faff",
    cloudMid: "#c9e6f7",
    cloudShade: "#82aed1",
    snowCap: 0.16,
    fireflies: 0.24,
    butterflies: 0.9,
  },
  rain: {
    id: "rain",
    farLit: "#a9c5d6",
    farShade: "#6f8fa6",
    mtnLit: "#8aaabF",
    mtnMid: "#62839c",
    mtnShade: "#3f5d75",
    mtnSnow: "#e4f3f7",
    hillLit: "#7db0a8",
    hillMid: "#4d7c82",
    hillDark: "#2d515e",
    town: "#365061",
    treeBark: "#33404c",
    treeShadow: "#31576e",
    treeMid: "#6ca1bd",
    treeLight: "#c2eaf7",
    treeAccent: "#e3f8ff",
    waterTop: "#bddfe8",
    waterMid: "#79abc0",
    waterDeep: "#426c85",
    hazeRgb: [214, 238, 245],
    mist: "rgba(222, 244, 250, 0.58)",
    sunRay: "rgba(216, 244, 252, 0.10)",
    cloudRim: "#f2f9fb",
    cloudLit: "#d6eaf2",
    cloudMid: "#a6c5d6",
    cloudShade: "#6989a3",
    snowCap: 0.12,
    fireflies: 0.58,
    butterflies: 0,
  },
  autumn: {
    id: "autumn",
    farLit: "#e8b5be",
    farShade: "#9e7091",
    mtnLit: "#cf93a6",
    mtnMid: "#9c6687",
    mtnShade: "#664066",
    mtnSnow: "#fff0e0",
    hillLit: "#de986f",
    hillMid: "#ad6054",
    hillDark: "#633648",
    town: "#54344d",
    treeBark: "#452830",
    treeShadow: "#872a37",
    treeMid: "#e36846",
    treeLight: "#ffd67f",
    treeAccent: "#ffedb8",
    waterTop: "#fce0c8",
    waterMid: "#c78b9e",
    waterDeep: "#694a73",
    hazeRgb: [255, 224, 204],
    mist: "rgba(255, 226, 208, 0.44)",
    sunRay: "rgba(255, 218, 174, 0.27)",
    cloudRim: "#fff4e3",
    cloudLit: "#ffd4ba",
    cloudMid: "#df9ca8",
    cloudShade: "#8a5f8a",
    snowCap: 0.2,
    fireflies: 0.7,
    butterflies: 0.25,
  },
  winter: {
    id: "winter",
    farLit: "#8896cc",
    farShade: "#465087",
    mtnLit: "#6e7cb5",
    mtnMid: "#475287",
    mtnShade: "#262e5c",
    mtnSnow: "#eff6ff",
    hillLit: "#8aa3cc",
    hillMid: "#4c618f",
    hillDark: "#243059",
    town: "#1f264d",
    treeBark: "#262d47",
    treeShadow: "#354773",
    treeMid: "#829fcc",
    treeLight: "#f2f8ff",
    treeAccent: "#ffffff",
    waterTop: "#8098cc",
    waterMid: "#475a91",
    waterDeep: "#1e2752",
    hazeRgb: [148, 168, 224],
    mist: "rgba(216, 232, 255, 0.34)",
    sunRay: "rgba(216, 234, 255, 0.14)",
    cloudRim: "#e6eeff",
    cloudLit: "#b4c4eb",
    cloudMid: "#7282b5",
    cloudShade: "#374073",
    snowCap: 1,
    fireflies: 0.94,
    butterflies: 0,
  },
  bloom: {
    id: "bloom",
    farLit: "#edb5d1",
    farShade: "#ad6e9b",
    mtnLit: "#db99bc",
    mtnMid: "#ad6c99",
    mtnShade: "#78426e",
    mtnSnow: "#fff3f8",
    hillLit: "#db90b2",
    hillMid: "#a35881",
    hillDark: "#633052",
    town: "#5c2e4e",
    treeBark: "#472536",
    treeShadow: "#a33564",
    treeMid: "#f58bb5",
    treeLight: "#ffedf5",
    treeAccent: "#ffd9e8",
    waterTop: "#fbd9ea",
    waterMid: "#cf8ab1",
    waterDeep: "#75416b",
    hazeRgb: [255, 222, 238],
    mist: "rgba(255, 226, 242, 0.46)",
    sunRay: "rgba(255, 226, 240, 0.25)",
    cloudRim: "#fff7fa",
    cloudLit: "#ffd9ea",
    cloudMid: "#e89ec2",
    cloudShade: "#9e628f",
    snowCap: 0.22,
    fireflies: 0.84,
    butterflies: 0.9,
  },
};

export function getScenicPalette(seasonId) {
  return SCENIC_PALETTES[seasonId] ?? SCENIC_PALETTES.spring;
}

/**
 * Per-pixel 5-octave Domain-Warped Volumetric Cumulus & Cirrus Cloud Bank!
 * Computes directional sunlight self-shadowing (`d(x,y) - d(x - sunDx, y - sunDy)`)
 * so every single billow has Makoto Shinkai creamy lit crowns, pastel midtones & cool shaded valleys.
 */
function buildVolumetricCloudStrip(pal, seed, mode = "cumulus") {
  const W = mode === "cirrus" ? 640 : 640;
  const H = mode === "cirrus" ? 130 : 210;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(W, H);
  const data = img.data;

  const rim = parseRgb(pal.cloudRim);
  const lit = parseRgb(pal.cloudLit);
  const mid = parseRgb(pal.cloudMid);
  const shd = parseRgb(pal.cloudShade);

  const px = mode === "cirrus" ? 6 : 8;
  const sunDx = 0.045;
  const sunDy = -0.055;

  const sampleDensity = (u, v) => {
    if (mode === "cirrus") {
      // Sweeping diagonal high-altitude wispy cirrus filaments
      const wx = u * px + v * 1.4;
      const wy = v * 4.5;
      const warp = fbm2D(wx, wy, 3, px, seed + 13) * 0.9;
      const n = fbm2D(wx + warp, wy * 1.8 - warp * 0.4, 4, px, seed);
      const env = Math.sin(v * Math.PI);
      return clamp01((n * env - 0.34) * 2.4);
    }

    // Towering Shinkai Cumulus Thunderheads with organic billowing tops & flat-ish misty bases
    const nx = u * px;
    const ny = v * 4.2;
    const warpX = (fbm2D(nx, ny, 3, px, seed + 7) - 0.5) * 1.05;
    const warpY = (fbm2D(nx + 2.3, ny + 1.1, 3, px, seed + 19) - 0.5) * 0.85;
    const base = fbm2D(nx + warpX, ny + warpY, 5, px, seed);

    // Sculpt 3 grand Makoto Shinkai cumulus thunderhead domes across the seamless strip
    const dome1 = Math.exp(-Math.pow((u - 0.2) * 4.4, 2)) * 0.48;
    const dome2 = Math.exp(-Math.pow((u - 0.56) * 3.6, 2)) * 0.62;
    const dome3 = Math.exp(-Math.pow((u - 0.87) * 4.8, 2)) * 0.44;
    const domeHeight = 0.24 + dome1 + dome2 + dome3;

    // Vertical profile: soft misty base near v=0.92, billowing sculptural crowns rising high
    const baseFade = clamp01((0.95 - v) / 0.2);
    const topFade = clamp01((v - (0.88 - domeHeight)) / (domeHeight * 0.72));
    const envelope = baseFade * topFade;

    return clamp01((base * 0.74 + envelope * 0.68 - 0.5) * 3.4);
  };

  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const d = sampleDensity(u, v);
      if (d <= 0.015) continue;

      const idx = (y * W + x) * 4;
      if (mode === "cirrus") {
        const grain = (hash2i(x, y, 71) - 0.5) * 8;
        data[idx] = Math.min(255, Math.max(0, lerp(lit[0], rim[0], d) + grain));
        data[idx + 1] = Math.min(255, Math.max(0, lerp(lit[1], rim[1], d) + grain));
        data[idx + 2] = Math.min(255, Math.max(0, lerp(lit[2], rim[2], d) + grain));
        data[idx + 3] = Math.round(d * 145);
        continue;
      }

      // Volumetric Beer-Lambert directional light sampling toward upper-right sun
      const dSun = sampleDensity((u + sunDx + 1) % 1, clamp01(v + sunDy));
      const directLight = clamp01(0.46 + (d - dSun) * 2.55 + (0.76 - v) * 0.58);
      // Subtle gouache brushwork paper grain
      const grain = (hash2i(x, y, 97) - 0.5) * 6;

      let r, g, b;
      if (directLight > 0.74) {
        const k = (directLight - 0.74) / 0.26;
        r = lerp(lit[0], rim[0], k);
        g = lerp(lit[1], rim[1], k);
        b = lerp(lit[2], rim[2], k);
      } else if (directLight > 0.42) {
        const k = (directLight - 0.42) / 0.32;
        r = lerp(mid[0], lit[0], k);
        g = lerp(mid[1], lit[1], k);
        b = lerp(mid[2], lit[2], k);
      } else {
        const k = directLight / 0.42;
        r = lerp(shd[0], mid[0], k);
        g = lerp(shd[1], mid[1], k);
        b = lerp(shd[2], mid[2], k);
      }

      data[idx] = Math.min(255, Math.max(0, r + grain));
      data[idx + 1] = Math.min(255, Math.max(0, g + grain));
      data[idx + 2] = Math.min(255, Math.max(0, b + grain));
      data[idx + 3] = Math.round(clamp01(Math.pow(d, 0.58)) * 246);
    }
  }
  ctx.putImageData(img, 0, 0);
  return cv;
}

/**
 * Per-pixel Procedural Textured Milky Way Band (rendered once, tinted in nocturnal skies!).
 */
export function buildMilkyWaySprite() {
  const W = 520;
  const H = 160;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(W, H);
  const d = img.data;

  for (let y = 0; y < H; y++) {
    const v = (y / H) * 2 - 1;
    const band = Math.exp(-v * v * 5.2);
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const edge = Math.sin(u * Math.PI);
      const n1 = fbm2D(u * 5.5, y / 44, 4, 0, 303);
      const rift = fbm2D(u * 9.5 + 1.7, y / 22, 3, 0, 409);
      // Dark cosmic dust lane cutting delicately through the luminous core
      const dustLane = 1 - Math.exp(-Math.pow((v + (rift - 0.5) * 0.45) * 4.8, 2)) * 0.62;
      const glow = clamp01((n1 - 0.24) * 1.9) * band * edge * dustLane;
      if (glow <= 0.01) continue;

      const idx = (y * W + x) * 4;
      d[idx] = Math.round(lerp(168, 248, n1));
      d[idx + 1] = Math.round(lerp(176, 218, glow));
      d[idx + 2] = Math.round(lerp(245, 255, n1));
      d[idx + 3] = Math.round(glow * 148);
    }
  }
  ctx.putImageData(img, 0, 0);
  return cv;
}

/**
 * Per-pixel Sculpted 2-Tier Ridged-Multifractal Alpine Mountain Panorama!
 * Computes directional sunlit ridges, cool mountain shadow planes, crevice snow dusting,
 * micro-rock grain, and exponential valley mist — 100% pure procedural math!
 */
function buildAlpineMountainsTile(pal) {
  const W = SCENIC_TILE_W;
  const H = SCENIC_TILE_H;
  const waterY = Math.round(H * WATERLINE_Y);

  // Paint mountain texture at crisp 640×270 internal resolution then upscale smoothly onto 1280×540
  const sw = 640;
  const sh = 270;
  const swWater = Math.round(sh * WATERLINE_Y);
  const tmp = document.createElement("canvas");
  tmp.width = sw;
  tmp.height = sh;
  const tctx = tmp.getContext("2d");
  const img = tctx.createImageData(sw, sh);
  const data = img.data;

  const farLit = parseRgb(pal.farLit);
  const farShd = parseRgb(pal.farShade);
  const mLit = parseRgb(pal.mtnLit);
  const mMid = parseRgb(pal.mtnMid);
  const mShd = parseRgb(pal.mtnShade);
  const snow = parseRgb(pal.mtnSnow);
  const haze = pal.hazeRgb;

  // Precompute seamless far & mid ridged alpine profiles
  const farRidge = new Float32Array(sw);
  const midRidge = new Float32Array(sw);
  for (let x = 0; x < sw; x++) {
    const rf = periodicRidged(x, sw, 41);
    const rm = periodicRidged(x + sw * 0.37, sw, 83);
    farRidge[x] = swWater - (34 + rf * 78);
    midRidge[x] = swWater - (18 + rm * 58);
  }

  const paintRange = (ridge, litC, midC, shdC, hazeBase, snowThreshold, seed) => {
    for (let x = 0; x < sw; x++) {
      const topY = Math.floor(ridge[x]);
      const slope = ridge[(x + 2) % sw] - ridge[(x - 2 + sw) % sw];
      for (let y = Math.max(0, topY); y <= swWater + 1; y++) {
        const depth = (y - topY) / Math.max(1, swWater - topY);
        const elev = (swWater - y) / 96;
        // Diagonal organic alpine ridge spurs & glacial valleys (natural rock relief without vertical striping)
        const diagX = (x / sw) * 14 + (y - topY) * 0.022;
        const spur = fbm2D(diagX, y * 0.055, 4, 14, seed);
        const spurNext = fbm2D(diagX + 0.22, (y - 0.8) * 0.055, 4, 14, seed);
        const facet = clamp01(0.5 + (spur - spurNext) * 4.4 + slope * 0.16);

        let r, g, b;
        if (facet > 0.55) {
          const k = (facet - 0.55) / 0.45;
          r = lerp(midC[0], litC[0], k);
          g = lerp(midC[1], litC[1], k);
          b = lerp(midC[2], litC[2], k);
        } else {
          const k = facet / 0.55;
          r = lerp(shdC[0], midC[0], k);
          g = lerp(shdC[1], midC[1], k);
          b = lerp(shdC[2], midC[2], k);
        }

        // Natural snow accumulation on high peaks & sunlit gullies
        if (pal.snowCap > 0.05) {
          const snowMetric = elev + (spur - 0.5) * 0.32 + (facet - 0.5) * 0.22;
          if (snowMetric > snowThreshold) {
            const sn = clamp01((snowMetric - snowThreshold) * (pal.snowCap >= 0.8 ? 4.2 : 3.2)) * Math.min(1, pal.snowCap * 1.4);
            r = lerp(r, snow[0], sn);
            g = lerp(g, snow[1], sn);
            b = lerp(b, snow[2], sn);
          }
        }

        // Exponential aerial perspective valley mist toward mountain base
        const mistK = clamp01(hazeBase + Math.pow(depth, 1.85) * 0.62);
        r = lerp(r, haze[0], mistK);
        g = lerp(g, haze[1], mistK);
        b = lerp(b, haze[2], mistK);

        // Micro gouache brush grain
        const gr = (hash2i(x, y, seed + 5) - 0.5) * 5.5;
        const idx = (y * sw + x) * 4;
        const edgeA = y === topY ? 190 : 255;
        data[idx] = Math.min(255, Math.max(0, r + gr));
        data[idx + 1] = Math.min(255, Math.max(0, g + gr));
        data[idx + 2] = Math.min(255, Math.max(0, b + gr));
        data[idx + 3] = edgeA;
      }
    }
  };

  paintRange(farRidge, farLit, farLit, farShd, 0.24, pal.snowCap >= 0.8 ? 0.32 : 0.62, 131);
  paintRange(midRidge, mLit, mMid, mShd, 0.08, pal.snowCap >= 0.8 ? 0.26 : 0.72, 241);

  tctx.putImageData(img, 0, 0);

  const out = document.createElement("canvas");
  out.width = W;
  out.height = H;
  const ctx = out.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(tmp, 0, 0, W, H);

  // Soft misty atmospheric base feathering at waterline
  const mist = ctx.createLinearGradient(0, waterY - 46, 0, waterY + 4);
  mist.addColorStop(0, "rgba(255,255,255,0)");
  mist.addColorStop(1, pal.mist);
  ctx.globalAlpha = 0.58;
  ctx.fillStyle = mist;
  ctx.fillRect(0, waterY - 46, W, 50);
  ctx.globalAlpha = 1;

  return out;
}

/** Paint a tiny crisp distant conifer / pine silhouette for dense hillside forest texture. */
function paintMiniPine(ctx, x, y, h, col, snowCol) {
  const w = h * 0.36;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x, y - h);
  ctx.lineTo(x + w * 0.65, y - h * 0.55);
  ctx.lineTo(x + w * 0.32, y - h * 0.55);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x - w, y);
  ctx.lineTo(x - w * 0.32, y - h * 0.55);
  ctx.lineTo(x - w * 0.65, y - h * 0.55);
  ctx.closePath();
  ctx.fill();

  if (snowCol) {
    ctx.fillStyle = snowCol;
    ctx.beginPath();
    ctx.moveTo(x, y - h);
    ctx.lineTo(x + w * 0.52, y - h * 0.64);
    ctx.lineTo(x - w * 0.52, y - h * 0.64);
    ctx.closePath();
    ctx.fill();
  }
}

/** Paint a rich dappled-brushwork gouache hero tree for the lakeside horizon grove. */
export function paintGouacheTree(ctx, x, baseY, scale, pal, seed) {
  const rnd = mulberry32(seed);
  const trunkH = 50 * scale;
  const lean = (rnd() - 0.5) * 14 * scale;

  ctx.save();
  ctx.translate(x, baseY);

  ctx.fillStyle = pal.treeBark;
  ctx.strokeStyle = pal.treeBark;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(-5.2 * scale, 3 * scale);
  ctx.quadraticCurveTo(-2.4 * scale + lean * 0.3, -trunkH * 0.48, lean - 1.6 * scale, -trunkH);
  ctx.lineTo(lean + 1.9 * scale, -trunkH);
  ctx.quadraticCurveTo(2.8 * scale + lean * 0.3, -trunkH * 0.44, 5.8 * scale, 3 * scale);
  ctx.closePath();
  ctx.fill();

  const lobes = [
    { cx: lean - 32 * scale, cy: -trunkH * 1.05, rx: 25 * scale, ry: 15 * scale },
    { cx: lean + 29 * scale, cy: -trunkH * 1.02, rx: 23 * scale, ry: 15 * scale },
    { cx: lean - 14 * scale, cy: -trunkH * 1.38, rx: 28 * scale, ry: 18 * scale },
    { cx: lean + 15 * scale, cy: -trunkH * 1.34, rx: 25 * scale, ry: 17 * scale },
    { cx: lean, cy: -trunkH * 1.58, rx: 23 * scale, ry: 15 * scale },
  ];

  // Deep shadow foliage dabs
  ctx.fillStyle = pal.treeShadow;
  for (const lobe of lobes) {
    for (let i = 0; i < 20; i++) {
      const a = rnd() * Math.PI * 2;
      const dist = Math.sqrt(rnd());
      const dx = lobe.cx + Math.cos(a) * lobe.rx * dist;
      const dy = lobe.cy + Math.sin(a) * lobe.ry * dist + 3.2 * scale;
      const r = (2.2 + rnd() * 3.8) * scale;
      ctx.globalAlpha = 0.62 + rnd() * 0.25;
      ctx.beginPath();
      ctx.ellipse(dx, dy, r * 1.2, r * 0.78, rnd() * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Exposed dark branching boughs
  ctx.globalAlpha = 0.85;
  for (const [bx, by, bw] of [
    [-27 * scale, -trunkH * 1.08, 2.8 * scale],
    [25 * scale, -trunkH * 1.04, 2.6 * scale],
    [-13 * scale, -trunkH * 1.36, 2.1 * scale],
    [13 * scale, -trunkH * 1.32, 2.0 * scale],
  ]) {
    ctx.lineWidth = bw;
    ctx.beginPath();
    ctx.moveTo(lean, -trunkH * 0.78);
    ctx.quadraticCurveTo(lean + bx * 0.45, -trunkH * 1.0, lean + bx, by);
    ctx.stroke();
  }

  // Fine seasonal midtone foliage/blossom brushwork
  ctx.fillStyle = pal.treeMid;
  for (const lobe of lobes) {
    for (let i = 0; i < 28; i++) {
      const a = rnd() * Math.PI * 2;
      const dist = Math.sqrt(rnd()) * 0.95;
      const dx = lobe.cx + Math.cos(a) * lobe.rx * dist;
      const dy = lobe.cy + Math.sin(a) * lobe.ry * dist - 1 * scale;
      const r = (1.8 + rnd() * 3.2) * scale;
      ctx.globalAlpha = 0.7 + rnd() * 0.24;
      ctx.beginPath();
      ctx.ellipse(dx, dy, r * 1.22, r * 0.76, rnd() * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Sunlit crown highlights / snow pillows
  ctx.fillStyle = pal.treeLight;
  for (const lobe of lobes) {
    for (let i = 0; i < 18; i++) {
      const a = -Math.PI * (0.08 + rnd() * 0.86);
      const dist = 0.2 + rnd() * 0.72;
      const dx = lobe.cx + Math.cos(a) * lobe.rx * dist - 2 * scale;
      const dy = lobe.cy + Math.sin(a) * lobe.ry * dist - 3 * scale;
      const r = (1.5 + rnd() * 2.6) * scale;
      ctx.globalAlpha = pal.snowCap >= 0.8 ? 0.9 : 0.74;
      ctx.beginPath();
      ctx.ellipse(dx, dy, r * 1.28, r * 0.72, -0.2 + rnd() * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Sparkling blossom buds / snow flecks
  ctx.fillStyle = pal.treeAccent;
  for (let i = 0; i < 32; i++) {
    const lobe = lobes[i % lobes.length];
    const a = rnd() * Math.PI * 2;
    const dx = lobe.cx + Math.cos(a) * lobe.rx * (0.65 + rnd() * 0.44);
    const dy = lobe.cy + Math.sin(a) * lobe.ry * (0.65 + rnd() * 0.44);
    const r = (0.9 + rnd() * 1.4) * scale;
    ctx.globalAlpha = 0.65 + rnd() * 0.3;
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
  ctx.restore();
}

/**
 * Pre-bake all cached seamless 1280×540 procedural layers for a season (100% pure math):
 *  - `cumulus`: Per-pixel 5-octave domain-warped volumetric Shinkai cloud bank
 *  - `cirrus`: Per-pixel wispy high-altitude cirrus cloud ribbon
 *  - `mountains`: Per-pixel 2-tier sculpted ridged-multifractal alpine peaks with slope lighting & snow
 *  - `hills`: Layered wooded foothills carpeted with hundreds of tiny conifers/blossoms + riverside town
 *  - `grove`: Delicate lakeside gouache trees & grassy shore banks
 */
export function buildSeasonBackdrop(seasonId) {
  const pal = getScenicPalette(seasonId);
  const W = SCENIC_TILE_W;
  const H = SCENIC_TILE_H;
  const waterY = Math.round(H * WATERLINE_Y);

  const cumulus = buildVolumetricCloudStrip(pal, 601, "cumulus");
  const cirrus = buildVolumetricCloudStrip(pal, 739, "cirrus");
  const mountains = buildAlpineMountainsTile(pal);

  // ---- ROLLING FORESTED HILLS + HUNDRED-TREE TREELINE + THAI-JAPANESE RIVERSIDE ----
  const hills = document.createElement("canvas");
  hills.width = W;
  hills.height = H;
  const h = hills.getContext("2d");
  const hRnd = mulberry32(211);

  const hillRidge = new Float32Array(W + 1);
  for (let x = 0; x <= W; x++) {
    const wave = periodicFbm(x, W, 53);
    hillRidge[x] = waterY - (20 + wave * 58);
  }

  // Far misty treeline crowning the hill ridge
  for (let x = 2; x < W; x += 6) {
    const ty = hillRidge[x] + 2;
    const th = 9 + hRnd() * 11;
    if (hRnd() > 0.38) {
      paintMiniPine(h, x, ty + 4, th, pal.hillMid, pal.snowCap >= 0.8 ? pal.mtnSnow : null);
    } else {
      h.fillStyle = hRnd() > 0.4 ? pal.treeMid : pal.hillLit;
      h.globalAlpha = 0.72;
      h.beginPath();
      h.arc(x, ty, 4 + hRnd() * 5, 0, Math.PI * 2);
      h.fill();
    }
  }
  h.globalAlpha = 1;

  // Main rolling hill body
  h.save();
  h.beginPath();
  h.moveTo(0, waterY + 4);
  for (let x = 0; x <= W; x += 4) h.lineTo(x, hillRidge[x]);
  h.lineTo(W, waterY + 4);
  h.closePath();
  h.clip();

  const hGrd = h.createLinearGradient(0, waterY - 82, 0, waterY + 4);
  hGrd.addColorStop(0, pal.hillLit);
  hGrd.addColorStop(0.5, pal.hillMid);
  hGrd.addColorStop(1, pal.hillDark);
  h.fillStyle = hGrd;
  h.fillRect(0, waterY - 88, W, 94);

  // Fine dappled hillside forest canopy brushwork (340 small layered dabs)
  for (let i = 0; i < 340; i++) {
    const gx = hRnd() * W;
    const topY = hillRidge[Math.min(W, Math.round(gx))];
    const gy = topY + hRnd() * (waterY - topY);
    const roll = hRnd();
    h.fillStyle =
      roll < 0.25
        ? pal.hillLit
        : roll < 0.55
          ? pal.treeMid
          : roll < 0.72
            ? pal.treeLight
            : pal.hillDark;
    h.globalAlpha = 0.22 + hRnd() * 0.28;
    h.beginPath();
    h.ellipse(gx, gy, 5 + hRnd() * 12, 2.5 + hRnd() * 5, (hRnd() - 0.5) * 0.4, 0, Math.PI * 2);
    h.fill();
  }
  h.restore();

  // Delicate Thai-Japanese riverside silhouette nestled quietly along the far shoreline
  h.fillStyle = pal.town;
  h.globalAlpha = 0.68;
  const drawSpire = (cx) => {
    h.beginPath();
    h.moveTo(cx - 14, waterY + 2);
    h.lineTo(cx - 14, waterY - 18);
    h.lineTo(cx, waterY - 30);
    h.lineTo(cx + 14, waterY - 18);
    h.lineTo(cx + 14, waterY + 2);
    h.closePath();
    h.fill();
    h.beginPath();
    h.moveTo(cx - 4, waterY - 28);
    h.lineTo(cx, waterY - 52);
    h.lineTo(cx + 4, waterY - 28);
    h.closePath();
    h.fill();
  };
  drawSpire(286);
  drawSpire(940);

  // Cable-stayed bridge pylon
  const bx = 615;
  h.fillRect(bx - 3, waterY - 58, 6, 60);
  h.strokeStyle = pal.town;
  h.lineWidth = 1.1;
  for (let k = 1; k <= 3; k++) {
    h.beginPath();
    h.moveTo(bx, waterY - 52 + k * 7);
    h.lineTo(bx - 22 * k, waterY - 4);
    h.moveTo(bx, waterY - 52 + k * 7);
    h.lineTo(bx + 22 * k, waterY - 4);
    h.stroke();
  }

  for (const [hx, hw, hh] of [
    [220, 22, 18], [248, 28, 14], [312, 26, 16], [344, 20, 12],
    [872, 24, 16], [902, 20, 13], [964, 30, 18], [1002, 22, 14],
  ]) {
    h.fillRect(hx, waterY - hh, hw, hh + 2);
    h.beginPath();
    h.moveTo(hx - 2, waterY - hh);
    h.lineTo(hx + hw * 0.5, waterY - hh - 7);
    h.lineTo(hx + hw + 2, waterY - hh);
    h.closePath();
    h.fill();
  }
  h.globalAlpha = 1;

  // ---- SPARSE LOW PAINTERLY LAKESIDE GROVE ----
  const grove = document.createElement("canvas");
  grove.width = W;
  grove.height = H;
  const g = grove.getContext("2d");
  const bankY = Math.round(H * 0.85);

  const drawBank = (cx, halfW, peakH) => {
    g.save();
    g.beginPath();
    g.moveTo(cx - halfW, bankY + 12);
    for (let dx = -halfW; dx <= halfW; dx += 6) {
      const u = Math.cos((dx / halfW) * Math.PI * 0.5);
      const py = bankY - u * u * peakH;
      g.lineTo(cx + dx, py);
    }
    g.lineTo(cx + halfW, bankY + 12);
    g.closePath();
    const bg = g.createLinearGradient(0, bankY - peakH, 0, bankY + 12);
    bg.addColorStop(0, pal.hillLit);
    bg.addColorStop(1, pal.hillDark);
    g.fillStyle = bg;
    g.fill();
    g.restore();
  };

  drawBank(150, 175, 21);
  drawBank(790, 165, 19);
  drawBank(1240, 150, 19);
  drawBank(-40, 150, 19);

  for (const t of [
    { x: 118, y: bankY - 11, scale: 0.94, seed: 701 },
    { x: 196, y: bankY - 7, scale: 0.66, seed: 719 },
    { x: 760, y: bankY - 9, scale: 0.86, seed: 733 },
    { x: 832, y: bankY - 6, scale: 0.62, seed: 751 },
    { x: 1218, y: bankY - 9, scale: 0.88, seed: 769 },
    { x: -62, y: bankY - 9, scale: 0.88, seed: 769 },
  ]) {
    paintGouacheTree(g, t.x, t.y, t.scale, pal, t.seed);
  }

  return { cumulus, cirrus, mountains, hills, grove, pal };
}
