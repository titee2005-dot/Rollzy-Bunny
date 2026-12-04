/**
 * Project-wide settings for "Rose Express" recap.
 * Theme concept: the train journey from BNK48 "อยากจะไปกับเธอ"
 * — an invitation to come along, ride through the year together.
 * NOTE: never paste song lyrics here (copyright). Use original copy only.
 */
export const PROJECT = {
  id: "rose-express-2026",
  artist: "Rose BNK48",
  year: 2026,
  nextYear: 2027,
  train: "Rose Express",
  routeName: { th: "สายอยากจะไปกับเธอ", en: "The Come-With-Me Line" },
  tagline: {
    th: "ตั๋วหนึ่งใบ ผู้โดยสารสองคน ความทรงจำตลอดทั้งปี",
    en: "One ticket, two passengers, a whole year of memories.",
  },
  disclaimer: {
    th: "โปรเจกต์แฟนเมดที่ไม่เป็นทางการ ไม่มีส่วนเกี่ยวข้องกับ BNK48",
    en: "Unofficial fan-made project. Not affiliated with BNK48.",
  },
  /** Length of the whole world in px. Bigger = longer ride. */
  worldLength: 24000,
  /** Max cruising speed in px/sec. */
  maxSpeed: 1400,
  /** Distance (px) from a station at which the train starts braking. */
  brakeZone: 700,
  audio: { src: "", credit: "" }, // licensed-local only
};
