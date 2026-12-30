// src/videos.js - เพลงและคลิปในหน้าหลัก แก้หรือเพิ่มได้ที่ไฟล์นี้ไฟล์เดียว
// id: รหัสคลิป YouTube (ส่วนท้ายของลิงก์)

/** ส่วน Discography: ใช้ภาพปกจาก YouTube ของคลิปนั้นเอง   badge: ข้อความสั้นใต้ภาพ   list: "mv" อยู่ในปุ่ม Music Video, "live" อยู่ในปุ่ม Performance */
export const songLists = [["mv", "Music Video"], ["live", "Performance"]];
export const songs = [
  { id: "GZDde4_izAw", list: "mv", title: "แค่เพียงมีเธอ", badge: "First Time Center", kind: "Music Video", date: "27 มี.ค. 2026" },
  { id: "rm0Zi0EpBVA", list: "mv", title: "เธอ (Aisuru Hito)", badge: "Team Vocalists", kind: "Dance Performance", date: "25 ต.ค. 2026" },
  { id: "jRVOQHriw2w", list: "mv", title: "จะยังไงก็รักเธอ", badge: "Debut Song", kind: "Music Video", date: "11 ต.ค. 2025" },
  { id: "-dR3WbLrVPQ", list: "live", title: "รำวง Matsuri", badge: "Busking", kind: "One-Shot Challenge", date: "21 ก.ค. 2026" },
  { id: "pUJOk4K96T8", list: "live", title: "เธอ (Aisuru Hito)", badge: "Team Vocalists", kind: "One-Shot Challenge", date: "2 พ.ย. 2026" },
  { id: "9kKtPML_8Zs", list: "live", title: "จะยังไงก็รักเธอ", badge: "Debut Song", kind: "Dance Practice", date: "19 ต.ค. 2025" },
];

/** ส่วน Highlight: คลิปแรกเป็นคลิปหลัก คลิปอื่นแขวนอยู่ข้างๆ ใช้ภาพปกจาก YouTube ของคลิปนั้นเอง */
export const clips = [
  { id: "RkNQhwe1jFw", title: "ความสวยไม่ลับของ Rose", kind: "Vlog", by: "BNK48", time: "12:27" },
  { id: "_54MEK1_NUU", title: "THEN & NOW", kind: "Self-Reflection", by: "BNK48", time: "6:59" },
  { id: "PJQLaefq-R0", title: "STAY HI STAY NICE", kind: "รายการ EP.1", by: "PopCycle", time: "19:08" },
];

/** ส่วน More Moments ใต้ Highlight: คลิปอื่นที่มีโรส จากช่อง BNK48 และ iAM ORIGINALS (ชื่อเดิม NAKA Channel) แบ่งเป็นหมวด [ชื่อหมวด, คลิป]
 *  เพิ่มคลิปใหม่: วางบรรทัดใหม่ไว้บนสุดของหมวด   tall: true คือคลิปแนวตั้ง (Shorts) */
export const moreClips = [
  ["Variety", [
    { id: "hJLhn9hdH6Q", title: "Side Story EP.23 | Ally", kind: "Shock Me Girls", date: "22 ธ.ค. 2026", time: "3:28" },
    { id: "zrA1ZbkkA30", title: "แนะนำตัว เลือกตั้ง 2026", kind: "General Election", date: "27 ก.ย. 2026", time: "2:03" },
    { id: "C0Pz6PQERNs", title: "ชีสหาย อยากได้คืน", kind: "ดูออกนะคะ EP.38", date: "12 เม.ย. 2026", time: "39:09" },
    { id: "rND5hs5vy44", title: "พี่ดูปากหนูนะคะ", kind: "ดูออกนะคะ EP.36", date: "22 มี.ค. 2026", time: "26:26" },
    { id: "IaNWqStiFqM", title: "ทุกคนหลับตา… เช้านี้มีคนตาย!!", kind: "ดูออกนะคะ EP.16", date: "29 มิ.ย. 2025", time: "42:45" },
    { id: "XTGJp_loTHk", title: "ตัวอย่าง Ultimate Werewolf", kind: "ดูออกนะคะ EP.16", date: "22 มิ.ย. 2025", time: "4:23" },
  ]],
  ["Behind the Scenes", [
    { id: "u6-a7u54lCg", title: "Thai Festival Tokyo EP.2", kind: "BNK48 in Japan", date: "3 ก.ค. 2026", time: "25:39" },
    { id: "rViNutpBl1I", title: "Thai Festival Tokyo EP.1", kind: "BNK48 in Japan", date: "26 มิ.ย. 2026", time: "18:11" },
    { id: "T847Wy4UY94", title: "เบื้องหลัง MV แค่เพียงมีเธอ", kind: "The Making of", date: "8 พ.ค. 2026", time: "41:11" },
    { id: "UOgLSrlZkvg", title: "(N)EXTENSION สารคดีรุ่น 6", kind: "Documentary", date: "31 ม.ค. 2026", time: "1:47:07" },
    { id: "JF3Vg220fpE", title: "เบื้องหลัง MV คำสารภาพที่ไม่คาดฝัน", kind: "The Making of", date: "17 ธ.ค. 2025", time: "53:42" },
    { id: "U28O_cxrmZ8", title: "ดู MV คำสารภาพที่ไม่คาดฝัน ครั้งแรก", kind: "MV Reaction", date: "7 พ.ย. 2025", time: "10:10" },
    { id: "nJNxYPgJ8_A", title: "เบื้องหลัง MV จะยังไงก็รักเธอ", kind: "The Making of", date: "3 พ.ย. 2025", time: "22:34" },
    { id: "p4wSGvHpYr4", title: "Melody of Life 16", kind: "After Movie Vlog", date: "29 ต.ค. 2025", time: "6:44" },
    { id: "9BQjT0fgezU", title: "ดู MV จะยังไงก็รักเธอ ครั้งแรก", kind: "MV Reaction", date: "18 ต.ค. 2025", time: "12:18" },
  ]],
  ["Stage & MV", [
    { id: "rP93BwNDmTw", title: "เธอ (Aisuru Hito)", kind: "Fan Festival 2026", date: "6 ต.ค. 2026", time: "5:22" },
    { id: "jFmXslarFNU", title: "แค่เพียงมีเธอ", kind: "Summer Fest 2026", date: "1 เม.ย. 2026", time: "5:19" },
    { id: "6Ce8Kqq8F_4", title: "แค่เพียงมีเธอ โชว์เต็ม", kind: "Soft Launch Performance", date: "29 มี.ค. 2026", time: "1:47:25" },
    { id: "D9BF0sovFwE", title: "แค่เพียงมีเธอ (Rose ver.)", kind: "MV Teaser", date: "25 มี.ค. 2026", time: "0:17" },
    { id: "UsUakTRMFuc", title: "จะยังไงก็รักเธอ", kind: "One-Shot Challenge", date: "19 ม.ค. 2026", time: "4:39" },
    { id: "SrfHzJ_uWsY", title: "คำสารภาพที่ไม่คาดฝัน", kind: "One-Shot Challenge", date: "18 ม.ค. 2026", time: "4:45" },
    { id: "7cqtR7Vf2lw", title: "คำสารภาพที่ไม่คาดฝัน", kind: "Dance Practice", date: "13 พ.ย. 2025", time: "4:35" },
    { id: "GkKwugh9HN4", title: "จะยังไงก็รักเธอ", kind: "20th Single Stage", date: "5 พ.ย. 2025", time: "5:16" },
    { id: "CiifIgODdiE", title: "คำสารภาพที่ไม่คาดฝัน", kind: "First Performance", date: "5 พ.ย. 2025", time: "4:29" },
    { id: "a5bPbwk0F7k", title: "คำสารภาพที่ไม่คาดฝัน", kind: "Music Video", date: "2 พ.ย. 2025", time: "5:55" },
    { id: "CDSCbCJRdQM", title: "จะยังไงก็รักเธอ", kind: "Dance Version", date: "1 พ.ย. 2025", time: "4:24" },
    { id: "crvona55nVc", title: "จะยังไงก็รักเธอ", kind: "Debut Stage", date: "14 ต.ค. 2025", time: "6:49" },
    { id: "cLuSRgLITkE", title: "Debut Stage โชว์เต็ม", kind: "6th Generation", date: "11 ต.ค. 2025", time: "1:45:25" },
    { id: "Yxg2aXG4oIA", title: "จะยังไงก็รักเธอ (Rose ver.)", kind: "MV Teaser", date: "9 ต.ค. 2025", time: "0:11" },
  ]],
  ["Shorts", [
    { id: "OkGP18lcfR0", title: "💌 ถึง. เธอ", kind: "Aisuru Hito", date: "18 ธ.ค. 2026", time: "0:25", tall: true },
    { id: "KwlKghdWZ40", title: "เลือกตั้ง 2026", kind: "Rose BNK48", date: "28 ต.ค. 2026", time: "0:16", tall: true },
    { id: "TNT0759nhf4", title: "เธอ (Aisuru Hito)", kind: "Dance Challenge", date: "20 ต.ค. 2026", time: "0:58", tall: true },
    { id: "onnPwTashks", title: "กับ Meehaadesu", kind: "Dance Challenge", date: "17 พ.ค. 2026", time: "0:24", tall: true },
    { id: "GUqSu0qUT6A", title: "กับ Tatuya Ishii", kind: "Dance Challenge", date: "16 พ.ค. 2026", time: "0:24", tall: true },
    { id: "Nh0Rod2IqLg", title: "Thai Festival Tokyo", kind: "After Movie", date: "15 พ.ค. 2026", time: "0:56", tall: true },
    { id: "1V88F0v3imA", title: "ทริปญี่ปุ่นของแต่ละคน", kind: "Thai Festival", date: "13 พ.ค. 2026", time: "0:28", tall: true },
    { id: "DavFxa3vp-Y", title: "เกมนี้มีสมุน 3 คน", kind: "ดูออกนะคะ EP.38", date: "16 เม.ย. 2026", time: "0:58", tall: true },
    { id: "hkJqGVeKlNk", title: "เก่งแม้กระทั่งชงมุก", kind: "ดูออกนะคะ EP.38", date: "14 เม.ย. 2026", time: "0:38", tall: true },
    { id: "3T8_U863AmQ", title: "สวัสดีวันสงกรานต์", kind: "คำอวยพร 2026", date: "13 เม.ย. 2026", time: "0:38", tall: true },
    { id: "-YiLKEkfNDU", title: "แค่เพียงมีเธอ", kind: "Dance Challenge", date: "1 เม.ย. 2026", time: "0:22", tall: true },
    { id: "b3J6gHojois", title: "โรส ร่างเกียร์ 5", kind: "ดูออกนะคะ EP.36", date: "30 มี.ค. 2026", time: "0:58", tall: true },
    { id: "2fr9MYyH8gs", title: "เกมซ้อมมาเหนือ", kind: "ดูออกนะคะ EP.36", date: "26 มี.ค. 2026", time: "0:44", tall: true },
    { id: "BpedZfhtMmg", title: "คำสารภาพที่ไม่คาดฝัน", kind: "Dance Challenge", date: "27 พ.ย. 2025", time: "0:25", tall: true },
    { id: "hfz46wfdHDg", title: "จะยังไงก็รักเธอ ท่านินจา", kind: "Dance Challenge", date: "2 พ.ย. 2025", time: "0:14", tall: true },
    { id: "rI_pQAKvjxI", title: "จะยังไงก็รักเธอ", kind: "Dance Challenge", date: "22 ต.ค. 2025", time: "0:44", tall: true },
    { id: "jYvpOiPaBig", title: "แนะนำตัว โรส รุ่น 6", kind: "Introduction", date: "9 ต.ค. 2025", time: "0:44", tall: true },
    { id: "ZWBsk39ysCQ", title: "พูดน้อยแต่จริงใจ", kind: "ดูออกนะคะ EP.16", date: "5 ก.ค. 2025", time: "1:00", tall: true },
    { id: "jiQ8ADZuN_U", title: "เก็บไว้เถอะ ตลกดี", kind: "ดูออกนะคะ EP.16", date: "2 ก.ค. 2025", time: "0:57", tall: true },
  ]],
];

export const cover = (id) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
export const coverSize = { width: 1280, height: 720 };
/** the same cover in a middle size; the frame cuts off its black bars */
export const middleCover = (id) => `https://i.ytimg.com/vi/${id}/sddefault.jpg`;
export const middleSize = { width: 640, height: 480 };
export const onYouTube = (id) => `https://www.youtube.com/watch?v=${id}`;
export const player = (id) => `https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1&rel=0`;
