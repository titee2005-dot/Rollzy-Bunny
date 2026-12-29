import { headOf, HEADS } from "./heads.js";

const shot = (name) => `/rose-recap/shots/${name}.jpg`;
/** A photo by its name. The place of the head is in heads.js; without one, the middle [x, y] is shown. */
const pic = (name, at) => { const h = HEADS[name]; return { img: shot(name), at: at || (h ? [h[0], (h[1] + h[2]) / 2, 1] : [0.5, 0.5, 1]) }; };
/** Photos of an event, the one on its card first. A name with "whole" is a picture with lettering that is never cut, with "far" a stage seen from far away. */
const pics = (...list) => { const [first, ...more] = list.map((n) => { const [name, how] = n.split(" "); return { ...pic(name, how === "far" ? [0.53, 0.6, 1] : undefined), whole: how === "whole" || undefined }; }); return { ...first, more }; };

/**
 * Events fans could attend in 2026, in date order; days and line-ups follow Rose's page on bnk48ota.com. To add one: a line here, its thing in things.js, its colours in art.js, and the counts in PERIODS.
 * short: the name under the photo. fact: one true line about the day. link: a clip of the day.
 */
export const EVENTS = [
  { id: "nextension", date: "9 ม.ค.", name: "(N)EXTENSION", short: "(N)EXTENSION", place: "เมเจอร์ สุขุมวิท", ...pics("ext-2", "ext-7", "ext-8", "ext-9"), fact: "ดูสารคดีในโรงหนังพร้อมเมมเบอร์รุ่น 6 แล้วต่อด้วย Group Hi-Touch" },
  { id: "guardians", date: "11 ม.ค.", name: "Guardians of Goddess", short: "Guardians MBK", place: "MBK Center", ...pics("gd-1", "gd-2", "gd-4", "gd-3"), link: "GIj7iL36VVc", fact: "งานวันเด็กของกีฬาสี War of Goddess โรสขึ้นเวทีในเพลง Make Noise" },
  { id: "busking", date: "17 ม.ค.", name: "Busking & Random Play Dance", short: "Busking พาราไดซ์", place: "พาราไดซ์ พาร์ค", ...pics("bk-1", "bk-2", "bk-3", "bk-4"), link: "25berbbUO2I", fact: "โชว์กลางลานห้าง ต่อด้วย Random Play Dance ใครจำท่าได้ก็วิ่งเข้าไปเต้น" },
  { id: "japanexpo", date: "7–8 ก.พ.", name: "Japan Expo Thailand", short: "Japan Expo", place: "เซ็นทรัลเวิลด์", ...pics("jx-1", "jx-2", "jx-3", "jx-4"), fact: "วันเสาร์โรสประจำบูธมัทฉะ HACHI CHA วันอาทิตย์ BNK48 ขึ้นเวที" },
  { id: "goddess", date: "15 ก.พ.", name: "War of Goddess", short: "War of Goddess", place: "แฟชั่นไอส์แลนด์", ...pics("artemis"), fact: "กีฬาสี BNK48 กับ CGM48 โรสอยู่ทีมอาร์เทมิส และทีมนี้คว้าแชมป์" },
  { id: "smg", date: "24 ก.พ.", name: "แถลงข่าว Shock Me Girls", short: "Shock Me Girls", place: "สยามพารากอน", ...pics("sm-5", "sm-4", "sm-1", "sm-2", "sm-3"), fact: "งานเปิดตัวซีรีส์ Shock Me Girls ที่โรสรับบทเป็นแอลลี่" },
  { id: "summerfest", date: "27–29 มี.ค.", name: "Siam-Nippon Summer Fest", short: "Siam-Nippon Fest", place: "เจเจ ฮอลล์", ...pics("sf-5", "sf-6", "sf-8", "sf-7"), link: "wbVmCNCP3UI", fact: "วันเสาร์โรสใส่ยูกาตะ วันอาทิตย์ใส่ชุดเพลงแค่เพียงมีเธอ" },
  { id: "thailizm", date: "13 เม.ย.", name: "THAI LIZM Music Festival", short: "THAI LIZM", place: "เซ็นทรัลเวิลด์", ...pics("tl-1", "tl-2", "tl-3"), link: "x3zX7LHNxGs", fact: "แค่เพียงมีเธอ ขึ้นเวทีไทยอย่างเป็นทางการครั้งแรก ตรงกับวันสงกรานต์พอดี" },
  { id: "tokyo", date: "9–10 พ.ค.", name: "Thai Festival Tokyo", short: "Thai Fest Tokyo", place: "สวนโยโยงิ โตเกียว", ...pics("tk-2", "tk-1", "tk-3"), link: "6u4P0NPy9Zo", fact: "เพลงรำวง Matsuri แสดงสดครั้งแรกที่นี่ แล้วปิดทริปด้วยงานจับมือ" },
  { id: "locker", date: "16 พ.ค.", name: "Shock Me Girls LOCKER BOX", short: "SMG Locker Box", place: "พาราไดซ์ พาร์ค", ...pics("lb-1", "lb-2", "lb-3"), link: "M-UjowApWnA", fact: "งานพบแฟนซีรีส์ Shock Me Girls ที่โรสรับบทเป็นแอลลี่" },
  { id: "rama9", date: "23–24 พ.ค.", name: "Masaka no Confession Roadshow", short: "Masaka พระราม 9", place: "เซ็นทรัล พระราม 9", ...pics("rm-11", "rm-9", "rm-10", "rm-12"), link: "Ndp7waPgbME", fact: "โร้ดโชว์ซิงเกิลที่ 20 มีทั้งมินิคอนเสิร์ตและ Group Hi-Touch สองวันเต็ม" },
  { id: "cloud9", date: "30 พ.ค. – 1 มิ.ย.", name: "On Cloud 9 Festival", short: "On Cloud 9", place: "MCC Hall บางแค", ...pics("c9-1", "c9-2", "c9-3"), link: "Anyl2U6G3XM", fact: "งานครบรอบ 9 ปี ปิดท้ายด้วยแฟนมีตของรุ่น 6 ในวันที่ 1 มิถุนายน" },
  { id: "mahachai", date: "6–7 มิ.ย.", name: "Ponytail to Shushu Roadshow", short: "Ponytail มหาชัย", place: "เซ็นทรัล มหาชัย", ...pics("mh-3", "mh-2", "mh-1"), link: "86HOIKF-T44", fact: "วันแรกมินิคอนเสิร์ต วันที่สองยูนิตไทย-ญี่ปุ่นตามไปเจอแฟนๆ ถึงสมุทรสาคร" },
  { id: "twoshot", date: "13–14 มิ.ย.", name: "2-Shot Event", short: "2-Shot Event", place: "MCC Hall งามวงศ์วาน", ...pics("ts-9", "ts-10"), fact: "งานถ่ายรูปคู่กับเมมเบอร์ จัดเต็มสองวัน" },
  { id: "popcycle", date: "28 มิ.ย.", name: "POPCYCLE SHOWS", short: "POPCYCLE SHOWS", place: "หอศิลปกรุงเทพฯ", ...pics("pc-1", "pc-2", "pc-3"), link: "2eCoBRcHff8", fact: "โชว์ปิดท้ายเดือนมิถุนายน เริ่มตอนสองทุ่มสี่สิบ" },
  { id: "promenade", date: "19 ก.ค.", name: "Ponytail to Shushu Busking", short: "Ponytail พรอมานาด", place: "เดอะ พรอมานาด", ...pics("pm-4", "pm-5", "pm-6"), link: "q3miJdQhG8o", fact: "Busking กับ Random Play Dance ของอัลบั้มที่ 6 เต้นกันใกล้ๆ กลางห้าง" },
  { id: "bonodori", date: "24–26 ก.ค.", name: "Bon Odori 2026", short: "Bon Odori", place: "แฟชั่นไอส์แลนด์", ...pics("bo-5", "bo-6", "bo-7", "bo-8"), link: "zida8pGrUag", fact: "ยูนิตไทย-ญี่ปุ่นกลับมาขึ้นเวทีในงานรำวงหน้าร้อน" },
  { id: "sunflower", date: "8 ส.ค.", name: "Sunflower Social Club", short: "Sunflower Social Club", place: "เดอะมอลล์ บางกะปิ", ...pics("sn-1", "sn-2", "sn-3", "sn-4"), link: "_dOyc_oXsp8", fact: "งาน Women Inspired ที่เวทีเต็มไปด้วยดอกทานตะวันยักษ์" },
  { id: "fanfest", date: "3–4 ต.ค.", name: "Fan Festival 2026", short: "Fan Festival", place: "MCC Hall บางกะปิ", ...pics("ff-4", "hero-1", "ff-3", "ff-6"), link: "lhpD-HOaarQ", fact: "เพลงอยากจะไปกับเธอ เปิดตัวบนเวทีงานนี้" },
  { id: "graveyard", date: "28 ต.ค.", name: "The Haunted Graveyard", short: "Haunted Graveyard", place: "MBK Center", ...pics("gy-1", "gy-2", "gy-3"), fact: "งานฮาโลวีนของ MBK โรสมาเจอแฟนๆ รอบค่ำ หกโมงครึ่งถึงทุ่มครึ่ง" },
  { id: "street", date: "30 ต.ค.", name: "Busking & Random Play Dance", short: "Busking เดอะสตรีท", place: "เดอะสตรีท รัชดา", ...pics("street-2 whole"), link: "OgocvDBiUos", fact: "เต้นเพลงอยากจะไปกับเธอกันกลางลานเปิด ต่อด้วย Random Play Dance" },
  { id: "handshake", date: "31 ต.ค. – 1 พ.ย.", name: "งานจับมือ อยากจะไปกับเธอ", short: "จับมือ อยากจะไปกับเธอ", place: "MCC Hall งามวงศ์วาน", ...pics("hs-10", "hs-9"), link: "dmx5MLkprFg", fact: "จับมือกันสองวัน วันที่สองตรงกับวันเกิดครบ 19 ปีของโรส" },
  { id: "journey", date: "14 พ.ย.", name: "คอนเสิร์ต Journey of Dreams", short: "Journey of Dreams", place: "MCC Hall บางกะปิ", ...pics("jd-5"), fact: "คอนเสิร์ตของ BNK48 กับ CGM48 รอบบ่าย ก่อนประกาศผลเลือกตั้งในคืนเดียวกัน" },
  { id: "final", date: "14 พ.ย.", name: "ประกาศผล General Election 2026", short: "ประกาศผล GE Final", place: "MCC Hall บางกะปิ", ...pics("fn-1", "fn-3", "fn-2"), link: "xbONSJ-7tcQ", fact: "โรสจบที่อันดับ 2 จากการลงเลือกตั้งครั้งแรก" },
  { id: "heart", date: "15 พ.ย.", name: "GE2026 Heart to Heart", short: "Heart to Heart", place: "MCC Hall บางกะปิ", ...pics("hh-9", "hh-10", "hh-11", "hh-8"), fact: "งานขอบคุณแฟนๆ หนึ่งวันหลังประกาศผล General Election" },
  { id: "loykrathong", date: "24 พ.ย.", name: "Major Loy Krathong Fair", short: "ลอยกระทง เมเจอร์", place: "เมเจอร์ รัชโยธิน", ...pics("lk-9", "lk-8", "lk-10", "lk-11"), link: "J7lbo4K9O-k", fact: "คืนวันเพ็ญที่ถนนคนเดิน โรสมาพร้อมเมมเบอร์อีก 4 คน" },
  { id: "keepers", date: "19 ธ.ค.", name: "Keepers Club: Keep What You Love", short: "Keepers Club", place: "เดอะมอลล์ บางกะปิ", ...pics("kp-1", "kp-2", "kp-3"), fact: "งานของคนรักการสะสม มีนิทรรศการเข็มกลัดจากซิงเกิลของ BNK48" },
  { id: "santy", date: "25–27 ธ.ค.", name: "Santy Factory", short: "Santy Factory", place: "MCC Hall บางกะปิ", ...pics("sy-14", "sy-13", "sy-12", "sy-15"), link: "qv4xm-B-sDk", fact: "งานคริสต์มาสสามวันส่งท้ายปีของ BNK48 กับ CGM48" },
];
/** "7 – 8" without the spaces, and only the first day of a date in two months. */
export const tight = (s) => s.replace(" – ", "–"), brief = (s) => (s.includes(" – ") ? s.split(" – ")[0] : s);

const part = (id, label, n) => ({ id, label, n });
/** The parts of the year, one page each, with 4 to 6 events in date order. */
export const PERIODS = [part("p1", "ม.ค. – ก.พ.", 6), part("p2", "มี.ค. – พ.ค.", 6), part("p3", "มิ.ย. – ส.ค.", 6), part("p4", "ต.ค.", 4), part("p5", "พ.ย. – ธ.ค.", 6)].map((p, i, all) => { const from = all.slice(0, i).reduce((s, q) => s + q.n, 0); return { ...p, events: EVENTS.slice(from, from + p.n) }; });

/** Photos of Rose for the first page and the saved pictures, all from 2026. */
export const PORTRAITS = ["ts-6", "ts-5", "hs-6", "c9-3", "kp-2", "jx-3", "c9-2", "ff-1", "gy-2", "gd-4", "lk-5"].map((n) => pic(n));
/** Wide photos for the frame on the fan's own page, shown one after the other. */
export const HERO = [1, 2, 4, 5, 6, 7].map((n) => { const p = pic(`hero-${n}`); return { ...p, at: [p.at[0], p.at[1], 0.8] }; });

/** The light version of one of our photos, for small previews. Other pictures stay as they are. */
export const small = (src) => src.replace(/^(\/rose-recap\/shots\/[^.]+)\.jpg$/, "$1-s.jpg");
/** True when the photos of a month stand so large on a computer that the light version would look soft. */
export const fine = () => innerWidth >= 860 && Math.min(innerWidth / 1366, innerHeight / 768) * (devicePixelRatio || 1) > 1.6;

const cache = new Map();
/** Load a picture once, ready to be drawn on a canvas. */
export function picture(src) {
  if (!cache.has(src)) {
    const im = new Image(); im.crossOrigin = "anonymous"; im.src = src;
    cache.set(src, im.decode().then(() => im, (e) => { cache.delete(src); throw e; }));
  }
  return cache.get(src);
}
/** The part of a picture to show in a box of the given ratio: [sx, sy, sw, sh]. dx and dy move the point of interest left and up. Where the head is known, it gets about the same size in every box, always stays whole with a little air above it, and as much of her as possible is shown below. */
export function crop(im, [fx, fy, near, dx = 0, dy = 0], ratio) {
  const W = im.width, H = im.height, head = headOf(im.src), most = Math.min(H, W / ratio);
  if (head) {
    const [x, top, chin] = head, want = Math.min(0.62, Math.min(0.42, 0.2 + ratio * 0.147) * near), sh = Math.min(most, ((chin - top) * H) / want), sw = sh * ratio;
    const sy = Math.min(H - sh, dy ? (H * (top + chin)) / 2 - sh * (0.42 - dy) : H * top - sh * 0.08); return [Math.min(W - sw, Math.max(0, W * x - sw * (0.5 - dx))), Math.max(0, Math.min(sy, H * top - sh * 0.06)), sw, sh];
  }
  const z = Math.max(1, ratio > 0.9 ? 1 + (near - 1) * 0.3 : near), sw = Math.min(W, H * ratio) / z, sh = sw / ratio; // a wide box already comes close to a face
  return [Math.min(W - sw, Math.max(0, W * fx - sw * (0.5 - dx))), Math.min(H - sh, Math.max(0, H * fy - sh * (0.5 - dy))), sw, sh];
}

const KEY = "rose-os-2026";
export const BLANK = { name: "", face: 0, got: {} };
/** Everything stays on this device: the name and the ticks are never sent anywhere. */
export function load() {
  try { return { ...BLANK, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return { ...BLANK }; }
}
/** True when a fan has been in with this browser before. */
export const known = () => { try { return localStorage.getItem(KEY) !== null; } catch { return false; } };
export function store(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; } }

/** Every event the fan went to, in date order. */
export const held = (s) => EVENTS.filter((e) => s.got[e.id]);

let cur = load();
const subs = new Set();
const tell = () => subs.forEach((f) => f());
export const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
export const current = () => cur;
/** Change the saved state. Returns false when this device has no room left to keep it. */
export function update(patch) {
  const next = { ...cur, ...(typeof patch === "function" ? patch(cur) : patch) };
  if (!store(next)) return false;
  cur = next; tell(); return true;
}
addEventListener("storage", (e) => { if (e.key === KEY) { cur = load(); tell(); } });
