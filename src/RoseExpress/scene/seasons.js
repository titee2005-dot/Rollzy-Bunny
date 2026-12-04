/**
 * Makoto Shinkai & Awwwards-inspired seasonal cinema color palettes.
 * Continuously interpolated frame-by-frame as the train travels across 2026.
 *
 * Each season drives:
 *   mat        : outer cinema frame background
 *   panel      : tinted dark surface for event deck & passport
 *   accent     : primary luminous seasonal accent (rail, borders, telemetry)
 *   accentSoft : luminous CTA pill & highlight tone
 *   badge      : station code & primary button accent
 *   gradeA/B   : subtle film-LUT color grading wash over full-bleed photos/clips
 *   flare      : cursor spotlight & anamorphic lens flare tint
 *   particle   : FxCanvas particle mode (sakura | sun | rain | autumn | snow | rose)
 */
import { mixHex } from "./skies.js";

export const SEASONS = {
  spring: {
    id: "spring",
    label: { th: "ใบไม้ผลิ", en: "Spring" },
    mood: { th: "ซากุระและแสงแรก", en: "First Blossom" },
    mat: "#16101c",
    panel: "#211728",
    accent: "#f7a8c4",
    accentSoft: "#ffe0ec",
    badge: "#d94f7d",
    gradeA: "#e694b5",
    gradeB: "#2a1830",
    flare: "#ffd2e3",
    particle: "sakura",
  },
  summer: {
    id: "summer",
    label: { th: "ฤดูร้อน", en: "Summer" },
    mood: { th: "ฟ้าครามและแดดสีทอง", en: "Azure & Gold" },
    mat: "#0d1624",
    panel: "#142235",
    accent: "#f7c454",
    accentSoft: "#ffebb8",
    badge: "#e07b39",
    gradeA: "#4ca6e0",
    gradeB: "#1a2b42",
    flare: "#ffdf85",
    particle: "sun",
  },
  rain: {
    id: "rain",
    label: { th: "ฤดูฝน", en: "Monsoon" },
    mood: { th: "สายฝนและกระจกหน้าต่าง", en: "Rain on Glass" },
    mat: "#0b161f",
    panel: "#132430",
    accent: "#7ce0f0",
    accentSoft: "#cff5fc",
    badge: "#2e8fa8",
    gradeA: "#4ba6bf",
    gradeB: "#0f2330",
    flare: "#a8eef7",
    particle: "rain",
  },
  autumn: {
    id: "autumn",
    label: { th: "ใบไม้ร่วง", en: "Autumn" },
    mood: { th: "แสงทไวไลต์สีอำพัน", en: "Kataware-doki" },
    mat: "#1a1014",
    panel: "#29181e",
    accent: "#f29a52",
    accentSoft: "#ffdab8",
    badge: "#c9463e",
    gradeA: "#eb8342",
    gradeB: "#2b1322",
    flare: "#ffc185",
    particle: "autumn",
  },
  winter: {
    id: "winter",
    label: { th: "ฤดูหนาว", en: "Winter" },
    mood: { th: "คืนดาวและดอกไม้ไฟ", en: "Starlit Night" },
    mat: "#0b1021",
    panel: "#151d36",
    accent: "#f2d694",
    accentSoft: "#f7e9c4",
    badge: "#c93b6b",
    gradeA: "#6e8ce0",
    gradeB: "#131736",
    flare: "#e2eaff",
    particle: "snow",
  },
  bloom: {
    id: "bloom",
    label: { th: "กุหลาบบาน", en: "Rose Bloom" },
    mood: { th: "ทุ่งดอกกุหลาบ", en: "Crimson Bloom" },
    mat: "#1c0b15",
    panel: "#2d1323",
    accent: "#ff80aa",
    accentSoft: "#ffd6e5",
    badge: "#db326a",
    gradeA: "#f05b8d",
    gradeB: "#290d1d",
    flare: "#ffb5cf",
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
