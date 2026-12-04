/**
 * Sky / weather palettes. Stops reference these by key (`stop.sky`).
 * The World blends between the palette of the previous & next stop
 * as the train moves, so the day flows from dawn → night.
 */
export const SKIES = {
  dawn: { top: "#f6c6b8", bottom: "#fde9d4", far: "#d9a7a8", near: "#9c6f7a", light: "#fff3df", sun: 0.25, weather: null },
  day: { top: "#8fc6ec", bottom: "#e6f4fb", far: "#9cbcb0", near: "#5f8f78", light: "#ffffff", sun: 0.8, weather: null },
  rain: { top: "#7d8a9c", bottom: "#c3cbd4", far: "#7c8b8e", near: "#4f5f63", light: "#dfe6ec", sun: 0.1, weather: "rain" },
  sunset: { top: "#f08a6c", bottom: "#ffd3a0", far: "#b5677a", near: "#6e3f52", light: "#ffe2b8", sun: 0.35, weather: null },
  dusk: { top: "#5b4a7d", bottom: "#d98fa0", far: "#5c4766", near: "#3a2b46", light: "#f3c4cf", sun: 0.15, weather: "petals" },
  bloom: { top: "#ff9bb3", bottom: "#ffe1ea", far: "#e2849e", near: "#a84a6a", light: "#fff0f4", sun: 0.6, weather: "petals" },
  night: { top: "#121735", bottom: "#3b3566", far: "#2a2c52", near: "#171833", light: "#ffd88a", sun: -1, weather: "stars" },
};

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function mixHex(a, b, t) {
  const A = hex(a), B = hex(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
export function mixSky(a, b, t) {
  const A = SKIES[a] ?? SKIES.day, B = SKIES[b] ?? SKIES.day;
  const out = {};
  for (const k of ["top", "bottom", "far", "near", "light"]) out[k] = mixHex(A[k], B[k], t);
  out.sun = A.sun + (B.sun - A.sun) * t;
  out.weather = t < 0.5 ? A.weather : B.weather;
  return out;
}
