/**
 * Dreamy Pastel Makoto Shinkai Seasonal Palettes.
 * Continuously interpolated as the Rose Express travels across 2026, preserving bright
 * pastel sky tones while keeping rich dark-tinted surfaces for crisp typography contrast.
 */
import { mixHex } from "./skies.js";

export const SEASONS = {
  spring: {
    id: "spring",
    label: { th: "ใบไม้ผลิ", en: "Spring" },
    mood: { th: "ซากุระและแสงแรกพาสเทล", en: "Pastel Sakura Dawn" },
    mat: "#22192d",
    panel: "#312340",
    accent: "#ffb8d2",
    accentSoft: "#ffe8f2",
    badge: "#e26391",
    gradeA: "#f5b8d2",
    gradeB: "#47345e",
    flare: "#ffe0ee",
    particle: "sakura",
  },
  summer: {
    id: "summer",
    label: { th: "ฤดูร้อน", en: "Summer" },
    mood: { th: "ฟ้าพาสเทลและแดดอุ่น", en: "Pastel Sky & Gold" },
    mat: "#16263b",
    panel: "#203652",
    accent: "#ffd57a",
    accentSoft: "#fff1c7",
    badge: "#e5894b",
    gradeA: "#8ed4f7",
    gradeB: "#2a4a6e",
    flare: "#ffebad",
    particle: "sun",
  },
  rain: {
    id: "rain",
    label: { th: "ฤดูฝน", en: "Monsoon" },
    mood: { th: "ม่านฝนสีมิ้นต์พาสเทล", en: "Hydrangea Mist" },
    mat: "#162836",
    panel: "#20394c",
    accent: "#9aeef8",
    accentSoft: "#dbf9fd",
    badge: "#3fa0ba",
    gradeA: "#8ecad9",
    gradeB: "#254459",
    flare: "#c8f6fc",
    particle: "rain",
  },
  autumn: {
    id: "autumn",
    label: { th: "ใบไม้ร่วง", en: "Autumn" },
    mood: { th: "ทไวไลต์สีพีชและไลแลค", en: "Peach & Lilac Dusk" },
    mat: "#251929",
    panel: "#36233b",
    accent: "#ffbd82",
    accentSoft: "#ffe5cc",
    badge: "#d95f5b",
    gradeA: "#f2a494",
    gradeB: "#4a2e4f",
    flare: "#ffd6b0",
    particle: "autumn",
  },
  winter: {
    id: "winter",
    label: { th: "ฤดูหนาว", en: "Winter" },
    mood: { th: "คืนดาวสีครามพาสเทล", en: "Starlit Periwinkle" },
    mat: "#141a38",
    panel: "#1f2852",
    accent: "#fae4a8",
    accentSoft: "#fff3d1",
    badge: "#d65182",
    gradeA: "#8da6f0",
    gradeB: "#242c5c",
    flare: "#e8efff",
    particle: "snow",
  },
  bloom: {
    id: "bloom",
    label: { th: "กุหลาบบาน", en: "Rose Bloom" },
    mood: { th: "ท้องฟ้าสีกุหลาบพาสเทล", en: "Cotton-Candy Rose" },
    mat: "#281526",
    panel: "#3c1e38",
    accent: "#ff9ec0",
    accentSoft: "#ffe0ec",
    badge: "#e34982",
    gradeA: "#f592b8",
    gradeB: "#4f2547",
    flare: "#ffc9de",
    particle: "rose",
  },
};

export const SEASON_JUMPS = [
  { id: "spring", stopId: "jan" },
  { id: "summer", stopId: "mar" },
  { id: "rain", stopId: "jun" },
  { id: "autumn", stopId: "aug" },
  { id: "winter", stopId: "nov" },
];

const COLOR_KEYS = ["mat", "panel", "accent", "accentSoft", "badge", "gradeA", "gradeB", "flare"];

export function mixSeason(aKey, bKey, t) {
  const A = SEASONS[aKey] ?? SEASONS.spring;
  const B = SEASONS[bKey] ?? SEASONS.spring;
  const out = {
    id: t < 0.5 ? A.id : B.id,
    particle: t < 0.5 ? A.particle : B.particle,
  };
  for (const k of COLOR_KEYS) out[k] = mixHex(A[k], B[k], t);
  return out;
}
