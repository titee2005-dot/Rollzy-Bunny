// src/photos.js - the pictures of Gallery (home page) and All Gallery (/gallery)
// ไฟล์รูปอยู่ที่ public/photos: ชื่อ.jpg (ดูเต็มจอ) และ ชื่อ-s.jpg (ในหน้า)
//
// เพิ่มรูปใหม่: วางไฟล์ทั้งสองขนาด แล้วเพิ่มบรรทัดในงานนั้น  size คือ [กว้าง, สูง] ของไฟล์  post คือลิงก์โพสต์ของช่างภาพ
// kind: "Event" | "Stage" | "Meme" | "Fanart"

const tall = [2, 3];
const wide = [3, 2];
const square = [1, 1];
const fb = (photo, set) => `https://www.facebook.com/photo/?fbid=${photo}&set=pcb.${set}`;

const stratus = "Stratusfotomoments";
const club = "RollzyBunny";
const story = "BNK_Story";

/** งานละชุด ใหม่สุดอยู่บนสุด */
const sets = [
  { event: "Keepers Club", date: "19 ธ.ค. 2026", by: stratus, post: fb("1792831462206512", "1792831722206486"), shots: ["g-keep-027", "g-keep-010"] },
  { event: "งานจับมือ อยากจะไปกับเธอ", date: "31 ต.ค. 2026", by: "พอดีว่า", post: fb("1539950381496533", "1539951554829749"), shots: ["g-hand1-005"] },
  { event: "The Haunted Graveyard", date: "28 ต.ค. 2026", by: "037M2", post: fb("1678229760526194", "1678230543859449"), shots: ["g-grave-009", "g-grave-005"] },
  { event: "Fan Festival 2026", date: "3–4 ต.ค. 2026", by: stratus, post: fb("1710851780404481", "1710857593737233"), shots: ["g-fan-008", "g-fan-022"] },
  { event: "Sunflower Social Club", date: "8 ส.ค. 2026", by: stratus, post: fb("1659134135576246", "1659139522242374"), shots: ["g-sun-010"] },
  { event: "POPCYCLE SHOWS", date: "28 มิ.ย. 2026", by: stratus, kind: "Stage", post: fb("1625465355609791", "1625468565609470"), shots: ["g-pop-013", "g-pop-029", "g-pop-018"] },
  { event: "2-Shot Event", date: "13–14 มิ.ย. 2026", by: stratus, post: fb("1610496013773392", "1610499117106415"), shots: ["g-shot2-001", "g-shot2-047", "g-shot2-030"] },
  { event: "Ponytail to Shushu Roadshow", date: "6–7 มิ.ย. 2026", by: "หนีงานไปถ่าย BNK48", kind: "Stage", post: fb("1298975895555605", "1298983495554845"), shots: ["g-mh-036", "g-mh-059"] },
  { event: "On Cloud 9 Festival", date: "30 พ.ค. – 1 มิ.ย. 2026", by: stratus, post: fb("1602330144589979", "1602331871256473"), shots: ["g-cloud2-020", "g-cloud2-006", "g-cloud2-018"] },
  { event: "Masaka no Confession Roadshow", date: "23–24 พ.ค. 2026", by: stratus, post: fb("1593291118827215", "1593298482159812"), shots: ["g-rama-037", "g-rama-030"] },
  { event: "Shock Me Girls LOCKER BOX", date: "16 พ.ค. 2026", by: stratus, post: fb("1587750436047950", "1587754152714245"), shots: ["g-lock-007", "g-lock-001"] },
  { event: "Thai Festival Tokyo", date: "9–10 พ.ค. 2026", by: "47.5", post: fb("1585862396231366", "1585864462897826"), shots: [["g-tokyo2-016", wide], "g-tokyo2-019", "g-tokyo2-028"] },
  { event: "Siam-Nippon Summer Fest", date: "29 มี.ค. 2026", by: "หนีงานไปถ่าย BNK48", kind: "Stage", post: fb("1243647297755132", "1243650247754837"), shots: ["g-summer2-060", "g-summer2-019", "g-summer2-014"] },
  { event: "แถลงข่าว Shock Me Girls", date: "24 ก.พ. 2026", by: club, shots: [["press2", square], "press1"] },
  { event: "Japan Expo Thailand", date: "7–8 ก.พ. 2026", by: stratus, post: fb("1507493124073682", "1507498960739765"), shots: ["g-jx-003", "g-jx-018", "g-jx-055", "g-jx-010"] },
  { event: "Japan Expo Thailand", date: "7–8 ก.พ. 2026", by: stratus, kind: "Stage", post: fb("1507493124073682", "1507498960739765"), shots: ["g-jx-024"] },
  { event: "Japan Expo Thailand", date: "7–8 ก.พ. 2026", by: club, shots: ["jx1", "hachicha2", "hachicha1", "hachicha3"] },
  { event: "Japan Expo Thailand", date: "7–8 ก.พ. 2026", by: club, kind: "Meme", shots: ["memepic2"] },
  { event: "Busking & Random Play Dance", date: "17 ม.ค. 2026", by: "วัวชนphotographer", post: fb("1184664950319372", "1184666123652588"), shots: ["g-busk1-002"] },
  { event: "Busking & Random Play Dance", date: "17 ม.ค. 2026", by: club, shots: [["busking1", square], ["busking2", square], ["buskinggroup", square]] },
  { event: "Busking & Random Play Dance", date: "17 ม.ค. 2026", by: club, kind: "Meme", shots: ["memepic3"] },
  { event: "Halloween", date: "31 ต.ค. 2025", by: story, shots: ["hwpic1", ["hwpic4", wide], ["rose-hero", wide], "hwpic2", "hwpic3", ["hwpic5", wide], ["bdpic1", square]] },
  { event: "Halloween", date: "31 ต.ค. 2025", by: story, kind: "Meme", shots: [["memepic1", [3, 4]]] },
  { event: "Debut Stage", date: "ต.ค. 2025", by: club, shots: [["rose-about", [3, 4]]] },
];

export const photos = sets.flatMap(({ shots, kind = "Event", ...set }) => shots.map((shot) => {
  const [name, size] = Array.isArray(shot) ? shot : [shot, tall];
  return { ...set, kind, name, size };
}));

const pick = (name) => photos.find((photo) => photo.name === name);

/** ภาพของหน้าแรก เรียงเป็นแถวลงมา ใส่กี่ภาพต่อแถวก็ได้ ความสูงของแถวปรับตามเอง (ในมือถือแถวกลางไม่แสดง จะได้ไม่ยาวเกิน) */
export const homeRows = [
  ["g-shot2-001", "g-tokyo2-016", "g-lock-007", "g-cloud2-006"],
  ["g-jx-003", "g-sun-010", "g-grave-009", "g-mh-036", "g-rama-030"],
].map((row) => row.map(pick));

/** ภาพของหน้าแรกบนมือถือ เลือกจากแถวข้างบน เรียงเป็นแถวลงมา แถวละ 2-3 ภาพ */
export const phoneRows = [
  ["g-sun-010", "g-shot2-001"],
  ["g-lock-007", "g-mh-036", "g-cloud2-006"],
  ["g-tokyo2-016", "g-grave-009"],
].map((row) => row.map(pick));

/** หมวดของหน้า All Gallery หมวดที่ยังไม่มีรูปจะไม่ขึ้น */
export const kinds = ["Event", "Stage", "Meme", "Fanart"].filter((kind) => photos.some((photo) => photo.kind === kind));
