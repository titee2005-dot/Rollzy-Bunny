/**
 * 3-Stop Pastel Makoto Shinkai Sky & Atmosphere Palettes.
 * Blends continuously (top -> mid -> bottom) as the Rose Express travels through 2026:
 * Pastel Sakura Dawn -> Pastel Sky-Blue Summer -> Hydrangea Monsoon -> Apricot-Lilac Sunset
 * -> Lavender Dusk -> Starlit Periwinkle Winter -> Cotton-Candy Rose Bloom.
 */
export const SKIES = {
  dawn: {
    top: "#a7b6e8",
    mid: "#f5c2d9",
    bottom: "#fff1e4",
    far: "#b29ec7",
    near: "#7d6185",
    light: "#fff7ec",
    sun: 0.32,
    weather: null,
  },
  day: {
    top: "#6fbcf2",
    mid: "#aee0fa",
    bottom: "#fff6df",
    far: "#88b4cc",
    near: "#547f8c",
    light: "#fffdf6",
    sun: 0.82,
    weather: null,
  },
  rain: {
    top: "#6e93b5",
    mid: "#a2c4d6",
    bottom: "#dceef5",
    far: "#7697ab",
    near: "#466475",
    light: "#edf7fb",
    sun: 0.14,
    weather: "rain",
  },
  sunset: {
    top: "#7c74ad",
    mid: "#f5a79c",
    bottom: "#ffe6c4",
    far: "#a87894",
    near: "#66445e",
    light: "#ffebd1",
    sun: 0.4,
    weather: null,
  },
  dusk: {
    top: "#4a4a82",
    mid: "#c988b2",
    bottom: "#fad2c8",
    far: "#6e5c8a",
    near: "#423257",
    light: "#fce0ea",
    sun: 0.12,
    weather: "petals",
  },
  bloom: {
    top: "#9e6796",
    mid: "#f7a6c4",
    bottom: "#ffebf2",
    far: "#c97da0",
    near: "#7a3f5c",
    light: "#fff2f7",
    sun: 0.56,
    weather: "petals",
  },
  night: {
    top: "#1d2552",
    mid: "#3c3f7a",
    bottom: "#6d649c",
    far: "#3b4070",
    near: "#22254a",
    light: "#ffe3a3",
    sun: -0.95,
    weather: "stars",
  },
};

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function mixHex(a, b, t) {
  const A = hex(a), B = hex(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
export function mixSky(a, b, t) {
  const A = SKIES[a] ?? SKIES.day, B = SKIES[b] ?? SKIES.day;
  const out = {};
  for (const k of ["top", "mid", "bottom", "far", "near", "light"]) out[k] = mixHex(A[k], B[k], t);
  out.sun = A.sun + (B.sun - A.sun) * t;
  out.weather = t < 0.5 ? A.weather : B.weather;
  return out;
}
