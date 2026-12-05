/**
 * 100% Pure-Code Per-Pixel Painterly Gouache Engine (inspired by waterfall.py's pixel synthesis).
 * Zero generated images & zero circle/ellipse foliage blobs — every cloud billow, sculpted alpine
 * peak, forested mountain slope, and hero sakura/maple/snow tree is synthesized pixel-by-pixel
 * into cached offscreen `ImageData` tiles using FBM density fields, Beer-Lambert directional
 * self-shadowing, and subtle ordered painterly dithering for crisp 60fps anime-film detail.
 */

export const SCENIC_TILE_W = 1280;
export const SCENIC_TILE_H = 540;
export const WATERLINE_Y = 0.72;

// Internal pixel-gouache tile dimensions (2× crisp scale to 1280×540 -> authentic waterfall.py look + fast baking!)
const PW = 640;
const PH = 270;
const P_WATER = Math.round(PH * WATERLINE_Y);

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

/** Fast 2D integer hash -> [0, 1). */
function hash2i(ix, iy, seed) {
  let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Smooth 2D value noise (seamlessly periodic along X over `px` when px > 0). */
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

/** Multi-octave 2D FBM (periodic along X over `px`). */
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

/** Periodic ridged multifractal heightfield for craggy alpine silhouettes. */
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

// 4x4 Bayer ordered dither matrix normalized to [-0.5, 0.5] for crisp hand-painted gouache stepping
const BAYER4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
].map((v) => v / 16 - 0.5);

const bayerAt = (x, y) => BAYER4[((y & 3) << 2) | (x & 3)];

const parseRgb = (hex) => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Sample a multi-stop RGB palette smoothly with subtle ordered painterly quantization. */
function sampleRamp(ramp, t, x, y, bands = 5) {
  const q = clamp01(t + bayerAt(x, y) * (0.55 / bands));
  const scaled = Math.round(q * (bands - 1)) / (bands - 1);
  // Mix 65% painterly quantized band + 35% continuous tone -> tactile gouache look without harsh banding!
  const u = clamp01(lerp(t, scaled, 0.52)) * (ramp.length - 1);
  const i = Math.min(ramp.length - 2, Math.floor(u));
  const f = u - i;
  const A = ramp[i];
  const B = ramp[i + 1];
  return [lerp(A[0], B[0], f), lerp(A[1], B[1], f), lerp(A[2], B[2], f)];
}

/** Curated Makoto Shinkai / Studio Ghibli pastel seasonal palettes. */
export const SCENIC_PALETTES = {
  spring: {
    id: "spring",
    farLit: "#e4d2f2",
    farShade: "#a992c7",
    mtnLit: "#cbb4e0",
    mtnMid: "#9c85b8",
    mtnShade: "#6f598f",
    mtnSnow: "#fff4f9",
    hillRamp: ["#355259", "#4f7b6e", "#76a87d", "#a6d194", "#dff2c4"],
    accentRamp: ["#9c446c", "#d66e98", "#f7a6c6", "#ffebf3"],
    accentDensity: 0.42,
    town: "#594369",
    treeBark: ["#2e1c26", "#4d3140", "#6e4b5c"],
    treeRamp: ["#7a3052", "#b85580", "#f294bb", "#ffd4e6", "#fff5f9"],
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
    fireflies: 0.48,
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
    hillRamp: ["#204945", "#326e55", "#509c62", "#88c973", "#d4f09e"],
    accentRamp: ["#295c46", "#458c58", "#7ec472", "#c8eb94"],
    accentDensity: 0.2,
    town: "#3b5d70",
    treeBark: ["#291b16", "#4a3228", "#6e4d3d"],
    treeRamp: ["#1a4236", "#2c6b4d", "#52a362", "#a2de82", "#e2f7b5"],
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
    fireflies: 0.25,
    butterflies: 0.9,
  },
  rain: {
    id: "rain",
    farLit: "#a9c5d6",
    farShade: "#6f8fa6",
    mtnLit: "#8aaabf",
    mtnMid: "#62839c",
    mtnShade: "#3f5d75",
    mtnSnow: "#e4f3f7",
    hillRamp: ["#203d4a", "#325b66", "#4c8085", "#76ada8", "#b2d9d4"],
    accentRamp: ["#2d4e66", "#5486a6", "#8bc4de", "#d4f2fc"],
    accentDensity: 0.35,
    town: "#344e5e",
    treeBark: ["#1e2730", "#35434f", "#526575"],
    treeRamp: ["#213d4f", "#38647a", "#6ba2bd", "#b5e3f2", "#e6f8ff"],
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
    hillRamp: ["#472438", "#783842", "#b35847", "#de8a59", "#ffd187"],
    accentRamp: ["#6e1f2e", "#b83a3b", "#eb7544", "#ffe08a"],
    accentDensity: 0.55,
    town: "#52314a",
    treeBark: ["#2b161d", "#4a2830", "#6e4047"],
    treeRamp: ["#5c1a29", "#9e333c", "#e06843", "#ffbd6b", "#fff0ba"],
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
    fireflies: 0.72,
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
    hillRamp: ["#1a2347", "#2e3f70", "#546ea3", "#98b4de", "#eaf3ff"],
    accentRamp: ["#3a4c7d", "#7490c2", "#c4dbf7", "#ffffff"],
    accentDensity: 0.62,
    town: "#1c234a",
    treeBark: ["#181d33", "#2b3352", "#47537d"],
    treeRamp: ["#223059", "#3f5587", "#7c99c7", "#cde0f7", "#ffffff"],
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
    hillRamp: ["#4a2240", "#7a3b63", "#b05c89", "#de8fb5", "#ffd1e6"],
    accentRamp: ["#872550", "#cc4c80", "#fa96be", "#fff0f7"],
    accentDensity: 0.6,
    town: "#572b4a",
    treeBark: ["#2e1522", "#4d2638", "#733f56"],
    treeRamp: ["#6e1d44", "#b03d70", "#f285b3", "#ffcce2", "#fff5fa"],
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
 * Per-pixel 5-octave Domain-Warped Volumetric Cumulus & Cirrus Cloud Strip.
 * Uses Beer-Lambert directional self-shadowing + subtle painterly gouache stepping.
 */
function buildVolumetricCloudStrip(pal, seed, mode = "cumulus") {
  const W = 640;
  const H = mode === "cirrus" ? 130 : 210;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(W, H);
  const data = img.data;

  const cloudRamp = [
    parseRgb(pal.cloudShade),
    parseRgb(pal.cloudMid),
    parseRgb(pal.cloudLit),
    parseRgb(pal.cloudRim),
  ];

  const px = mode === "cirrus" ? 6 : 8;
  const sunDx = 0.045;
  const sunDy = -0.055;

  const sampleDensity = (u, v) => {
    if (mode === "cirrus") {
      const wx = u * px + v * 1.4;
      const wy = v * 4.5;
      const warp = fbm2D(wx, wy, 3, px, seed + 13) * 0.9;
      const n = fbm2D(wx + warp, wy * 1.8 - warp * 0.4, 4, px, seed);
      return clamp01((n * Math.sin(v * Math.PI) - 0.34) * 2.4);
    }

    const nx = u * px;
    const ny = v * 4.2;
    const warpX = (fbm2D(nx, ny, 3, px, seed + 7) - 0.5) * 1.08;
    const warpY = (fbm2D(nx + 2.3, ny + 1.1, 3, px, seed + 19) - 0.5) * 0.88;
    const base = fbm2D(nx + warpX, ny + warpY, 5, px, seed);

    const dome1 = Math.exp(-Math.pow((u - 0.2) * 4.4, 2)) * 0.48;
    const dome2 = Math.exp(-Math.pow((u - 0.56) * 3.6, 2)) * 0.62;
    const dome3 = Math.exp(-Math.pow((u - 0.87) * 4.8, 2)) * 0.44;
    const domeHeight = 0.24 + dome1 + dome2 + dome3;

    const baseFade = clamp01((0.95 - v) / 0.2);
    const topFade = clamp01((v - (0.88 - domeHeight)) / (domeHeight * 0.72));
    return clamp01((base * 0.74 + baseFade * topFade * 0.68 - 0.5) * 3.4);
  };

  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const d = sampleDensity(u, v);
      if (d <= 0.015) continue;

      const idx = (y * W + x) * 4;
      if (mode === "cirrus") {
        const [r, g, b] = sampleRamp([cloudRamp[2], cloudRamp[3]], d, x, y, 4);
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = Math.round(d * 145);
        continue;
      }

      const dSun = sampleDensity((u + sunDx + 1) % 1, clamp01(v + sunDy));
      const directLight = clamp01(0.45 + (d - dSun) * 2.55 + (0.76 - v) * 0.58);
      const [r, g, b] = sampleRamp(cloudRamp, directLight, x, y, 6);
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = Math.round(clamp01(Math.pow(d, 0.58)) * 246);
    }
  }
  ctx.putImageData(img, 0, 0);
  return cv;
}

/** Per-pixel Procedural Textured Milky Way Dust Ribbon. */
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
 * Per-pixel 2-Tier Ridged-Multifractal Alpine Mountains with slope lighting,
 * diagonal rock spurs, snow gullies, ordered painterly dithering, and aerial haze.
 */
function buildAlpineMountainsTile(pal) {
  const tmp = document.createElement("canvas");
  tmp.width = PW;
  tmp.height = PH;
  const tctx = tmp.getContext("2d");
  const img = tctx.createImageData(PW, PH);
  const data = img.data;

  const farRamp = [parseRgb(pal.farShade), parseRgb(pal.farLit)];
  const midRamp = [parseRgb(pal.mtnShade), parseRgb(pal.mtnMid), parseRgb(pal.mtnLit)];
  const snow = parseRgb(pal.mtnSnow);
  const haze = pal.hazeRgb;

  const farRidge = new Float32Array(PW);
  const midRidge = new Float32Array(PW);
  for (let x = 0; x < PW; x++) {
    farRidge[x] = P_WATER - (34 + periodicRidged(x, PW, 41) * 78);
    midRidge[x] = P_WATER - (18 + periodicRidged(x + PW * 0.37, PW, 83) * 58);
  }

  const paintRange = (ridge, ramp, hazeBase, snowThreshold, seed) => {
    for (let x = 0; x < PW; x++) {
      const topY = Math.floor(ridge[x]);
      const slope = ridge[(x + 2) % PW] - ridge[(x - 2 + PW) % PW];
      for (let y = Math.max(0, topY); y <= P_WATER + 1; y++) {
        const depth = (y - topY) / Math.max(1, P_WATER - topY);
        const elev = (P_WATER - y) / 96;
        const diagX = (x / PW) * 14 + (y - topY) * 0.022;
        const spur = fbm2D(diagX, y * 0.055, 4, 14, seed);
        const spurNext = fbm2D(diagX + 0.22, (y - 0.8) * 0.055, 4, 14, seed);
        const facet = clamp01(0.5 + (spur - spurNext) * 4.4 + slope * 0.16);

        let [r, g, b] = sampleRamp(ramp, facet, x, y, 5);

        if (pal.snowCap > 0.05) {
          const snowMetric = elev + (spur - 0.5) * 0.32 + (facet - 0.5) * 0.22;
          if (snowMetric > snowThreshold) {
            const sn =
              clamp01((snowMetric - snowThreshold) * (pal.snowCap >= 0.8 ? 4.4 : 3.4)) *
              Math.min(1, pal.snowCap * 1.4);
            r = lerp(r, snow[0], sn);
            g = lerp(g, snow[1], sn);
            b = lerp(b, snow[2], sn);
          }
        }

        const mistK = clamp01(hazeBase + Math.pow(depth, 1.85) * 0.6);
        r = lerp(r, haze[0], mistK);
        g = lerp(g, haze[1], mistK);
        b = lerp(b, haze[2], mistK);

        const idx = (y * PW + x) * 4;
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = y === topY ? 205 : 255;
      }
    }
  };

  paintRange(farRidge, farRamp, 0.24, pal.snowCap >= 0.8 ? 0.32 : 0.62, 131);
  paintRange(midRidge, midRamp, 0.08, pal.snowCap >= 0.8 ? 0.26 : 0.72, 241);
  tctx.putImageData(img, 0, 0);

  const out = document.createElement("canvas");
  out.width = SCENIC_TILE_W;
  out.height = SCENIC_TILE_H;
  const ctx = out.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(tmp, 0, 0, SCENIC_TILE_W, SCENIC_TILE_H);
  return out;
}

/**
 * 100% Per-Pixel Forested Foothills (ZERO circles/ellipses!).
 * Computes a jagged conifer/blossom treeline + per-pixel FBM volumetric foliage canopy with
 * Beer-Lambert directional sunlight self-shadowing + seasonal blossom/maple/snow patches!
 */
function buildForestedHillsTile(pal) {
  const tmp = document.createElement("canvas");
  tmp.width = PW;
  tmp.height = PH;
  const tctx = tmp.getContext("2d");
  const img = tctx.createImageData(PW, PH);
  const data = img.data;

  const hillRamp = pal.hillRamp.map(parseRgb);
  const accentRamp = pal.accentRamp.map(parseRgb);
  const haze = pal.hazeRgb;

  // Two interlocking forest ridge tiers for authentic parallax depth within the hills
  const ridgeA = new Float32Array(PW);
  const ridgeB = new Float32Array(PW);
  for (let x = 0; x < PW; x++) {
    // Jagged micro-treeline silhouette (tiny conifer spires & rounded tree crowns per pixel!)
    const spikeA = Math.pow(noise2D((x / PW) * 140, 1.3, 140, 501), 1.6) * 5.5;
    const spikeB = Math.pow(noise2D((x / PW) * 120, 4.7, 120, 613), 1.4) * 6.5;
    ridgeA[x] = P_WATER - (14 + periodicFbm(x, PW, 53) * 32 + spikeA);
    ridgeB[x] = P_WATER - (6 + periodicFbm(x + PW * 0.42, PW, 79) * 22 + spikeB);
  }

  const paintForestTier = (ridge, scaleX, scaleY, depthMist, seed) => {
    for (let x = 0; x < PW; x++) {
      const topY = Math.floor(ridge[x]);
      for (let y = Math.max(0, topY); y <= P_WATER + 2; y++) {
        const depth = (y - topY) / Math.max(1, P_WATER - topY);
        const u = (x / PW) * scaleX;
        const v = y * scaleY;

        // Per-pixel canopy clump density + directional sunlight self-shadowing!
        const c0 = fbm2D(u, v, 4, scaleX, seed);
        const cSun = fbm2D(u + 0.24, v - 0.26, 3, scaleX, seed);
        const microLeaf = hash2i(x, y, seed + 19) * 0.14 - 0.07;
        const lit = clamp01(0.46 + (c0 - cSun) * 3.2 + (0.65 - depth) * 0.34 + microLeaf);

        // Seasonal blossom / autumn maple / frosted snow cluster map across the hillside
        const patch = fbm2D((x / PW) * 16, y * 0.08, 3, 16, seed + 77);
        const isAccent = patch > 1 - pal.accentDensity * 0.72;
        const ramp = isAccent ? accentRamp : hillRamp;

        let [r, g, b] = sampleRamp(ramp, lit, x, y, 5);
        // Subtle aerial perspective mist on the farther forest tier
        if (depthMist > 0) {
          const mk = clamp01(depthMist + (1 - depth) * 0.05);
          r = lerp(r, haze[0], mk);
          g = lerp(g, haze[1], mk);
          b = lerp(b, haze[2], mk);
        }

        const idx = (y * PW + x) * 4;
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = y === topY ? 210 : 255;
      }
    }
  };

  paintForestTier(ridgeA, 64, 0.22, 0.14, 311);
  paintForestTier(ridgeB, 48, 0.19, 0.02, 419);
  tctx.putImageData(img, 0, 0);

  // Delicate pixel-crisp Thai-Japanese riverside silhouette nestled along the far shore
  tctx.fillStyle = pal.town;
  tctx.globalAlpha = 0.74;
  const drawSpire = (cx) => {
    tctx.beginPath();
    tctx.moveTo(cx - 7, P_WATER + 1);
    tctx.lineTo(cx - 7, P_WATER - 9);
    tctx.lineTo(cx, P_WATER - 15);
    tctx.lineTo(cx + 7, P_WATER - 9);
    tctx.lineTo(cx + 7, P_WATER + 1);
    tctx.closePath();
    tctx.fill();
    tctx.beginPath();
    tctx.moveTo(cx - 2, P_WATER - 14);
    tctx.lineTo(cx, P_WATER - 26);
    tctx.lineTo(cx + 2, P_WATER - 14);
    tctx.closePath();
    tctx.fill();
  };
  drawSpire(143);
  drawSpire(470);

  // Cable-stayed bridge pylon
  const bx = 307;
  tctx.fillRect(bx - 1.5, P_WATER - 29, 3, 30);
  tctx.strokeStyle = pal.town;
  tctx.lineWidth = 0.8;
  for (let k = 1; k <= 3; k++) {
    tctx.beginPath();
    tctx.moveTo(bx, P_WATER - 26 + k * 3.5);
    tctx.lineTo(bx - 11 * k, P_WATER - 2);
    tctx.moveTo(bx, P_WATER - 26 + k * 3.5);
    tctx.lineTo(bx + 11 * k, P_WATER - 2);
    tctx.stroke();
  }

  for (const [hx, hw, hh] of [
    [110, 11, 9], [124, 14, 7], [156, 13, 8], [172, 10, 6],
    [436, 12, 8], [451, 10, 6], [482, 15, 9], [501, 11, 7],
  ]) {
    tctx.fillRect(hx, P_WATER - hh, hw, hh + 1);
    tctx.beginPath();
    tctx.moveTo(hx - 1, P_WATER - hh);
    tctx.lineTo(hx + hw * 0.5, P_WATER - hh - 3.5);
    tctx.lineTo(hx + hw + 1, P_WATER - hh);
    tctx.closePath();
    tctx.fill();
  }
  tctx.globalAlpha = 1;

  const out = document.createElement("canvas");
  out.width = SCENIC_TILE_W;
  out.height = SCENIC_TILE_H;
  const ctx = out.getContext("2d");
  ctx.imageSmoothingEnabled = false; // preserve crisp waterfall.py pixel-gouache texture!
  ctx.drawImage(tmp, 0, 0, SCENIC_TILE_W, SCENIC_TILE_H);
  return out;
}

/**
 * Paint a 100% Per-Pixel Gouache Hero Tree directly into an `ImageData` pixel buffer
 * (ZERO `ctx.ellipse` or `ctx.arc` blobs! Exact pixel-art / waterfall.py organic foliage!).
 */
function paintPixelTreeToBuffer(data, bw, bh, cx, baseY, scale, pal, seed) {
  const rnd = mulberry32(seed);
  const barkRamp = pal.treeBark.map(parseRgb);
  const leafRamp = pal.treeRamp.map(parseRgb);

  const putPx = (px, py, rgb, alpha = 255) => {
    const ix = Math.round(px);
    const iy = Math.round(py);
    if (iy < 0 || iy >= bh) return;
    const wx = ((ix % bw) + bw) % bw;
    const idx = (iy * bw + wx) * 4;
    if (alpha >= 250 || data[idx + 3] === 0) {
      data[idx] = rgb[0];
      data[idx + 1] = rgb[1];
      data[idx + 2] = rgb[2];
      data[idx + 3] = alpha;
    } else {
      const a = alpha / 255;
      data[idx] = lerp(data[idx], rgb[0], a);
      data[idx + 1] = lerp(data[idx + 1], rgb[1], a);
      data[idx + 2] = lerp(data[idx + 2], rgb[2], a);
      data[idx + 3] = Math.min(255, data[idx + 3] + alpha);
    }
  };

  // Recursive pixel-rasterized gnarled trunk & branching twigs (collects branch tips for foliage!)
  const tips = [];
  const drawBranch = (x0, y0, angle, len, thick, depth) => {
    const steps = Math.max(4, Math.ceil(len * 1.4));
    let x = x0;
    let y = y0;
    const curve = (rnd() - 0.5) * 0.04;
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const r = Math.max(0.55, thick * (1 - f * 0.45));
      const a = angle + curve * s;
      x += Math.cos(a) * (len / steps);
      y += Math.sin(a) * (len / steps);
      const ir = Math.ceil(r);
      for (let oy = -ir; oy <= ir; oy++) {
        for (let ox = -ir; ox <= ir; ox++) {
          if (ox * ox + oy * oy <= r * r + 0.25) {
            const barkShade = ox < 0 ? barkRamp[2] : ox === 0 ? barkRamp[1] : barkRamp[0];
            putPx(x + ox, y + oy, barkShade, 255);
          }
        }
      }
    }
    if (depth <= 0) {
      tips.push({ x, y, r: (10 + rnd() * 5.5) * scale });
      return;
    }
    if (depth <= 1) {
      tips.push({ x, y, r: (9 + rnd() * 4.5) * scale });
    }
    const spread = 0.42 + rnd() * 0.26;
    drawBranch(x, y, angle - spread, len * (0.68 + rnd() * 0.14), thick * 0.64, depth - 1);
    drawBranch(x, y, angle + spread, len * (0.68 + rnd() * 0.14), thick * 0.64, depth - 1);
    if (depth === 2 && rnd() > 0.35) {
      drawBranch(x, y, angle + (rnd() - 0.5) * 0.22, len * 0.72, thick * 0.58, depth - 1);
    }
  };

  const lean = (rnd() - 0.5) * 0.18;
  drawBranch(cx, baseY + 1, -Math.PI * 0.5 + lean, 16 * scale, 2.8 * scale, 2);

  // Per-pixel organic crown density field around the fractal branch tips!
  let minX = bw;
  let maxX = 0;
  let minY = bh;
  let maxY = 0;
  for (const tp of tips) {
    const pad = tp.r * 1.55;
    minX = Math.min(minX, Math.floor(tp.x - pad));
    maxX = Math.max(maxX, Math.ceil(tp.x + pad));
    minY = Math.min(minY, Math.floor(tp.y - pad * 0.95));
    maxY = Math.max(maxY, Math.ceil(tp.y + pad * 0.85));
  }

  const sampleCrown = (px, py) => {
    let field = 0;
    for (let i = 0; i < tips.length; i++) {
      const tp = tips[i];
      const dx = (px - tp.x) / (tp.r * 1.25);
      const dy = (py - tp.y) / (tp.r * 0.88);
      const d2 = dx * dx + dy * dy;
      if (d2 < 1.8) {
        const contrib = Math.max(0, 1 - d2 * 0.68);
        if (contrib > field) field = contrib;
      }
    }
    if (field <= 0.02) return 0;
    // Fine per-pixel leaf cluster noise creates authentic feathery edges & natural sky-holes!
    const leaf = fbm2D(px * 0.24, py * 0.24, 3, 0, seed + 53);
    const grain = hash2i(px, py, seed + 91) * 0.18;
    return field * 0.78 + leaf * 0.44 + grain - 0.54;
  };

  const crownHeight = Math.max(1, maxY - minY);
  for (let py = Math.max(0, minY); py <= Math.min(bh - 1, maxY); py++) {
    const heightNorm = 1 - (py - minY) / crownHeight;
    for (let px = minX; px <= maxX; px++) {
      const dens = sampleCrown(px, py);
      if (dens <= 0) continue;

      // Leave occasional tiny sky-gaps in inner lower crown so gnarled dark branches peek through!
      const holeNoise = noise2D(px * 0.32, py * 0.32, 0, seed + 131);
      if (dens < 0.14 && holeNoise < 0.34) continue;

      // Volumetric Beer-Lambert leaf lighting toward upper-left sunlight
      const dSun = sampleCrown(px - 2.2, py - 2.4);
      const lit = clamp01(0.28 + heightNorm * 0.48 + (dens - dSun) * 1.55 + (hash2i(px, py, seed + 7) - 0.5) * 0.22);
      const rgb = sampleRamp(leafRamp, lit, px, py, 5);
      putPx(px, py, rgb, 255);
    }
  }
}

/**
 * 100% Per-Pixel Lakeside Shore Banks & Fractal Pixel-Gouache Hero Trees (ZERO ellipses!).
 */
function buildLakesideGroveTile(pal) {
  const tmp = document.createElement("canvas");
  tmp.width = PW;
  tmp.height = PH;
  const tctx = tmp.getContext("2d");
  const img = tctx.createImageData(PW, PH);
  const data = img.data;

  const bankY = Math.round(PH * 0.855);
  const hillRamp = pal.hillRamp.map(parseRgb);
  const leafRamp = pal.treeRamp.map(parseRgb);

  // Per-pixel grassy/snowy shoreline peninsulas with grass-blade micro-texture & fallen petals
  const spits = [
    [76, 86, 11],
    [396, 82, 10],
    [620, 74, 10],
    [-20, 74, 10],
  ];

  for (let x = 0; x < PW; x++) {
    let bestH = 0;
    for (const [cx, hw, ph] of spits) {
      const dx = Math.abs(x - cx);
      if (dx < hw) {
        const u = Math.cos((dx / hw) * Math.PI * 0.5);
        const blade = hash2i(x, 0, 811) * 1.8;
        bestH = Math.max(bestH, u * u * ph + blade * u);
      }
    }
    if (bestH <= 0.4) continue;
    const topY = Math.floor(bankY - bestH);
    for (let y = topY; y <= Math.min(PH - 1, bankY + 6); y++) {
      const depth = (y - topY) / Math.max(1, bankY + 6 - topY);
      const grassTex = fbm2D((x / PW) * 48, y * 0.35, 3, 48, 827);
      const lit = clamp01(0.75 - depth * 0.62 + (grassTex - 0.5) * 0.32);
      // Occasional tiny fallen cherry blossom / leaf pixel on the grass
      const isPetal = depth < 0.65 && hash2i(x, y, 907) > 0.94;
      const rgb = isPetal ? leafRamp[3] : sampleRamp(hillRamp, lit, x, y, 5);
      const idx = (y * PW + x) * 4;
      data[idx] = rgb[0];
      data[idx + 1] = rgb[1];
      data[idx + 2] = rgb[2];
      data[idx + 3] = 255;
    }
  }

  // Paint 5 seamless per-pixel fractal gouache hero trees along the shoreline peninsulas
  const trees = [
    { x: 60, y: bankY - 6, scale: 1.02, seed: 701 },
    { x: 102, y: bankY - 4, scale: 0.72, seed: 719 },
    { x: 382, y: bankY - 5, scale: 0.94, seed: 733 },
    { x: 422, y: bankY - 3, scale: 0.66, seed: 751 },
    { x: 610, y: bankY - 5, scale: 0.96, seed: 769 },
  ];
  for (const t of trees) {
    paintPixelTreeToBuffer(data, PW, PH, t.x, t.y, t.scale, pal, t.seed);
  }

  tctx.putImageData(img, 0, 0);

  // Tiny pixel-crisp wooden bench overlooking the river
  const bx = 128;
  const by = bankY - 5;
  tctx.fillStyle = pal.treeBark[1];
  tctx.fillRect(bx - 7, by - 5, 14, 1.5);
  tctx.fillRect(bx - 7, by - 2.5, 14, 1.5);
  tctx.fillRect(bx - 6, by - 6, 1.4, 8);
  tctx.fillRect(bx + 4.6, by - 6, 1.4, 8);

  const out = document.createElement("canvas");
  out.width = SCENIC_TILE_W;
  out.height = SCENIC_TILE_H;
  const ctx = out.getContext("2d");
  ctx.imageSmoothingEnabled = false; // crisp waterfall.py pixel-gouache aesthetic!
  ctx.drawImage(tmp, 0, 0, SCENIC_TILE_W, SCENIC_TILE_H);
  return out;
}

/**
 * Pre-bake all cached 100% per-pixel procedural layers for a season:
 *  - `cumulus`: Per-pixel 5-octave volumetric FBM cumulus thunderhead cloud bank
 *  - `cirrus`: Per-pixel wispy high-altitude cirrus cloud ribbon
 *  - `mountains`: Per-pixel 2-tier ridged-multifractal alpine peaks with slope lighting & snow
 *  - `hills`: Per-pixel self-shadowed volumetric forest slopes & lakeside skyline
 *  - `grove`: Per-pixel fractal-branched gouache hero trees & shoreline meadow
 */
export function buildSeasonBackdrop(seasonId) {
  const pal = getScenicPalette(seasonId);
  return {
    cumulus: buildVolumetricCloudStrip(pal, 601, "cumulus"),
    cirrus: buildVolumetricCloudStrip(pal, 739, "cirrus"),
    mountains: buildAlpineMountainsTile(pal),
    hills: buildForestedHillsTile(pal),
    grove: buildLakesideGroveTile(pal),
    pal,
  };
}
