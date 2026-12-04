/**
 * Verified 2026 timeline & multi-event route data for Rose Express (Rose BNK48).
 * Each monthly station holds 1 or more real 2026 events in `events[]`.
 *
 * Adding a new event or video clip:
 *   Add an object to any station's `events` array with:
 *   { id, tag, title: {th, en}, date: {th, en}, venue: {th, en}, summary: {th, en},
 *     highlight?: {th, en}, media: { type: "image"|"video", src, credit, rights },
 *     videoId?: "YouTubeId", link?: "https://..." }
 */
const t = (th, en) => ({ th, en });

const img = (src, credit = "RollzyBunny") => ({
  type: "image",
  src,
  credit,
  rights: "cleared-web",
});

export const STOPS = [
  {
    id: "origin",
    kind: "origin",
    code: "RS00",
    at: 0,
    km: 0,
    hour: 5.75,
    sky: "dawn",
    season: "spring",
    short: t("ออกรถ", "Start"),
    name: t("ชานชาลาแรก · 2026", "Platform One · 2026"),
    title: t("อยากจะไปกับเธอไหม?", "Will you come with me?"),
    body: t(
      "ออกเดินทางย้อนความทรงจำตลอดปี 2026 ของโรส BNK48 ทีละสถานี ครบทุกงานสำคัญตั้งแต่ต้นปีจนถึงคืนประวัติศาสตร์ GE 2026",
      "Board Rose Express and relive Rose BNK48's unforgettable 2026 station by station, from first light to GE 2026 history.",
    ),
    events: [
      {
        id: "origin-departure",
        tag: t("เปิดขบวน 2026", "DEPARTURE"),
        title: t("Rose Express · สายอยากจะไปกับเธอ", "Rose Express · 2026 Recap"),
        date: t("มกราคม – ธันวาคม 2026", "January – December 2026"),
        venue: t("12 เดือน · 20+ ความทรงจำสำคัญ", "12 Months · 20+ Milestones"),
        highlight: t("เลื่อนหรือกดเลือกสถานีด้านล่างเพื่อเริ่มต้น", "Scroll or select any station below to begin"),
        summary: t(
          "ปี 2026 คือปีที่ดอกกุหลาบของพวกเราเบ่งบานอย่างงดงาม ทั้งตำแหน่งเซ็นเตอร์ครั้งแรก ซีรีส์ คอนเสิร์ตใหญ่ และอันดับ 2 Kami 7 ในงาน GE 2026",
          "2026 was the year our rose truly bloomed: her first-ever center, online series, major concerts, and a historic Rank #2 Kami 7 finish at GE 2026.",
        ),
        media: img("/rose-cover1.JPG", "RollzyBunny"),
      },
    ],
  },
  {
    id: "jan",
    kind: "month",
    code: "RS01",
    at: 1 / 14,
    km: 14.5,
    hour: 6.25,
    sky: "dawn",
    season: "spring",
    short: t("ม.ค.", "JAN"),
    name: t("มกราคม", "January"),
    title: t("แสงแรกของปี 2026", "First Light of 2026"),
    body: t("เริ่มต้นปีใหม่ด้วยพลังของ BNK48 รุ่น 6 และแรงโหวตจากแฟนคลับสู่โปรเจกต์พิเศษไทย-ญี่ปุ่น", "Starting the new year with 6th Gen energy and fan support toward the Thai-Japanese Special Project."),
    stamp: { icon: "sunrise", label: t("มกราคม", "January") },
    events: [
      {
        id: "jan-collab-vote",
        tag: t("โปรเจกต์พิเศษ", "SPECIAL PROJECT"),
        title: t("อันดับ 1 โหวต Thai-Japanese Special Collaboration", "#1 Vote · Thai-Japanese Collaboration"),
        date: t("มกราคม 2026", "January 2026"),
        venue: t("iAM48 Application", "iAM48 Application"),
        highlight: t("คว้าอันดับ 1 · 26,876.06 คะแนน", "Rank #1 · 26,876.06 Votes"),
        summary: t(
          "ก้าวใหญ่ต้นปี 2026 เมื่อแฟนคลับร่วมใจกันพาโรสขึ้นสู่อันดับ 1 ในโปรเจกต์ความร่วมมือไทย-ญี่ปุ่น ส่งเธอขึ้นแท่นเซ็นเตอร์เพลงพิเศษครั้งแรก",
          "A breakthrough start to 2026 as fans rallied Rose to #1 in the Thai-Japanese Special Collaboration vote, earning her first-ever center position.",
        ),
        media: img("/rose-about.jpg", "Rollzy_Bunny"),
      },
      {
        id: "jan-new-chapter",
        tag: t("รุ่น 6", "6TH GEN"),
        title: t("เริ่มต้นบทใหม่ปี 2026 กับแฟนคลับ", "New Year Chapter with RollzyBunny"),
        date: t("ต้นปี 2026", "Early 2026"),
        venue: t("iAM48 Live & Fan Activities", "iAM48 Live & Fan Activities"),
        summary: t(
          "ช่วงเวลาพูดคุยผ่านไลฟ์และกิจกรรมเปิดปีที่ค่อย ๆ สะสมความผูกพันระหว่างโรสกับแฟนคลับตลอดเส้นทาง",
          "Warm early-year livestreams and fan moments setting the tone for a remarkable year together.",
        ),
        media: img("/rose-about2.jpg", "RollzyBunny"),
      },
    ],
  },
  {
    id: "feb",
    kind: "month",
    code: "RS02",
    at: 2 / 14,
    km: 28.9,
    hour: 7.6,
    sky: "dawn",
    season: "spring",
    short: t("ก.พ.", "FEB"),
    name: t("กุมภาพันธ์", "February"),
    title: t("เวทีใหญ่และกีฬาสีแห่งความสนุก", "Big Stages & Sports Day"),
    body: t("เดือนแห่งรอยยิ้มทั้งเวที J-Pop ระดับเอเชียและงานกีฬาสี War of Goddess", "A bright month of major J-Pop stages and the War of Goddess sports festival."),
    stamp: { icon: "letter", label: t("กุมภาพันธ์", "February") },
    events: [
      {
        id: "feb-japan-expo",
        tag: t("เทศกาลดนตรี", "FESTIVAL"),
        title: t("Japan Expo Thailand 2026", "Japan Expo Thailand 2026"),
        date: t("6 – 8 กุมภาพันธ์ 2026", "6 – 8 February 2026"),
        venue: t("CentralWorld, กรุงเทพฯ", "CentralWorld, Bangkok"),
        highlight: t("เวทีร่วม AKB48 · BNK48 · CGM48", "Joint Stage · AKB48, BNK48 & CGM48"),
        summary: t(
          "ร่วมขึ้นโชว์ในมหกรรมวัฒนธรรมญี่ปุ่นที่ใหญ่ที่สุดในเอเชีย ท่ามกลางเสียงเชียร์กระหึ่มลานหน้าเซ็นทรัลเวิลด์",
          "Shining on stage at Asia's largest Japan cultural festival alongside sister groups in front of a packed CentralWorld crowd.",
        ),
        media: img("/jx1.JPG", "RollzyBunny"),
      },
      {
        id: "feb-war-of-goddess",
        tag: t("กีฬาสี", "SPORTS DAY"),
        title: t("BNK48 & CGM48: War of Goddess", "BNK48 & CGM48: War of Goddess"),
        date: t("15 กุมภาพันธ์ 2026", "15 February 2026"),
        venue: t("งานกีฬาสี BNK48 & CGM48", "BNK48 & CGM48 Sports Festival"),
        summary: t(
          "ศึกกีฬาสีสุดเดือดและเต็มไปด้วยโมเมนต์น่ารัก ๆ ของโรสกับพี่น้องเมมเบอร์ตลอดทั้งวัน",
          "High-energy sports day packed with unforgettable team spirit and joyful candid moments.",
        ),
        media: img("/event3.jpg", "BNK48 Official"),
        link: "https://www.facebook.com/share/p/16yQFhDc2G/",
      },
    ],
  },
  {
    id: "mar",
    kind: "month",
    code: "RS03",
    at: 3 / 14,
    km: 43.4,
    hour: 9.15,
    sky: "day",
    season: "summer",
    short: t("มี.ค.", "MAR"),
    name: t("มีนาคม", "March"),
    title: t("เซ็นเตอร์ครั้งแรก & ฤดูร้อนที่สดใส", "First Center & Summer Lights"),
    body: t("หมุดหมายสำคัญที่ MV แค่เพียงมีเธอ ปล่อยให้ทุกคนได้เห็นโรสในตำแหน่งเซ็นเตอร์ครั้งแรก", "A milestone month marking Rose's debut as center in Kimi ga Iru Dake de."),
    stamp: { icon: "blossom", label: t("มีนาคม", "March") },
    events: [
      {
        id: "mar-kimi-iru",
        tag: t("เซ็นเตอร์ครั้งแรก", "FIRST CENTER"),
        title: t("MV แค่เพียงมีเธอ (Kimi-iru)", "MV Kimi ga Iru Dake de (Kimi-iru)"),
        date: t("27 มีนาคม 2026", "27 March 2026"),
        venue: t("BNK48 × Tatsuya Ishii × ลำไย ไหทองคำ", "BNK48 × Tatsuya Ishii × Lamyai Haithongkham"),
        highlight: t("First Time Center · Special Single", "First Time Center · Special Single"),
        summary: t(
          "ซิงเกิลพิเศษร่วมกับตำนาน J-POP คุณ Tatsuya Ishii และลำไย ไหทองคำ ที่โรสยืนตำแหน่งเซ็นเตอร์อย่างเปล่งประกายครั้งแรก",
          "The landmark Thai-Japanese special single remake with J-Pop legend Tatsuya Ishii and Lamyai Haithongkham, with Rose shining at center.",
        ),
        media: img("/rose-cover2.jpg", "RollzyBunny"),
        videoId: "GZDde4_izAw",
      },
      {
        id: "mar-summer-fest",
        tag: t("เทศกาล", "FESTIVAL"),
        title: t("BNK48 & CGM48 Siam-Nippon Summer Fest 2026", "Siam-Nippon Summer Fest 2026"),
        date: t("27 – 29 มีนาคม 2026", "27 – 29 March 2026"),
        venue: t("JJ Hall @ JJ Mall, กรุงเทพฯ", "JJ Hall @ JJ Mall, Bangkok"),
        summary: t(
          "สามวันเต็มของบรรยากาศเทศกาลฤดูร้อนไทย-ญี่ปุ่น บูธกิจกรรม และสเตจสุดใกล้ชิดกับแฟนคลับ",
          "Three full days of Thai-Japanese summer festival booths, performances, and close fan interactions.",
        ),
        media: img("/SummerFest.jpg", "BNK48 Official"),
        link: "https://www.facebook.com/share/p/1AciNQ6BVq/",
      },
    ],
  },
  {
    id: "apr",
    kind: "month",
    code: "RS04",
    at: 4 / 14,
    km: 57.9,
    hour: 10.8,
    sky: "day",
    season: "summer",
    short: t("เม.ย.", "APR"),
    name: t("เมษายน", "April"),
    title: t("เดินสายโปรโมต & สงกรานต์กลางเมือง", "Press Tour & Songkran Stage"),
    body: t("เมษายนที่เต็มไปด้วยพลัง ทั้ง Press Tour เพลงแค่เพียงมีเธอ และคอนเสิร์ตกลางแจ้ง THAI LIZM", "High-energy April with the Kimi-iru Press Tour and outdoor Songkran stage."),
    stamp: { icon: "wave", label: t("เมษายน", "April") },
    events: [
      {
        id: "apr-press-tour",
        tag: t("เดินสายสื่อ", "PRESS TOUR"),
        title: t("แค่เพียงมีเธอ Press Tour", "Kimi-iru Media Press Tour"),
        date: t("8 เมษายน 2026", "8 April 2026"),
        venue: t("สื่อมวลชนทั่วกรุงเทพฯ", "Media Stations, Bangkok"),
        highlight: t("โปรโมตซิงเกิลพิเศษ", "Special Single Promotion"),
        summary: t(
          "โรสเดินสายพบปะสื่อมวลชนและรายการต่าง ๆ ในฐานะเซ็นเตอร์เพลงแค่เพียงมีเธอ พร้อมรอยยิ้มสดใสตลอดวัน",
          "Rose toured Bangkok media houses representing Kimi-iru as center, winning hearts with bright interviews all day.",
        ),
        media: img("/Presstour.jpg", "BNK48 Official"),
        link: "https://www.facebook.com/share/p/1SrowXE8KU/",
      },
      {
        id: "apr-thailizm",
        tag: t("คอนเสิร์ต", "MUSIC FEST"),
        title: t("THAI LIZM Music Festival 2026", "THAI LIZM Music Festival 2026"),
        date: t("13 เมษายน 2026", "13 April 2026"),
        venue: t("Outdoor Square @ CentralWorld", "Outdoor Square @ CentralWorld"),
        summary: t(
          "เวทีดนตรีรับวันสงกรานต์กลางลานเซ็นทรัลเวิลด์ ท่ามกลางบรรยากาศความสนุกและเสียงเพลงสุดมันส์",
          "Songkran Day outdoor music festival performance right in the heart of Bangkok at CentralWorld Square.",
        ),
        media: img("/Thailizm.jpg", "BNK48 Official"),
        link: "https://www.facebook.com/share/p/18QTvSwCUQ/",
      },
    ],
  },
  {
    id: "may",
    kind: "month",
    code: "RS05",
    at: 5 / 14,
    km: 72.4,
    hour: 12.4,
    sky: "day",
    season: "summer",
    short: t("พ.ค.", "MAY"),
    name: t("พฤษภาคม", "May"),
    title: t("บทบาทใหม่ใน Shock Me Girls", "New Role in Shock Me Girls"),
    body: t("ก้าวสู่สายการแสดงในซีรีส์ออนไลน์ Shock Me Girls พร้อมงานแถลงข่าวและกิจกรรม LOCKER BOX", "Stepping into acting with Shock Me Girls, press events, and LOCKER BOX."),
    stamp: { icon: "leaf", label: t("พฤษภาคม", "May") },
    events: [
      {
        id: "may-locker-box",
        tag: t("ซีรีส์ & อีเวนต์", "SERIES EVENT"),
        title: t("Shock Me Girls: LOCKER BOX", "Shock Me Girls: LOCKER BOX"),
        date: t("16 พฤษภาคม 2026", "16 May 2026"),
        venue: t("Paradise Park, กรุงเทพฯ", "Paradise Park, Bangkok"),
        highlight: t("ผลงานซีรีส์ Shock Me Girls (2026)", "Online Series · Shock Me Girls"),
        summary: t(
          "กิจกรรมสุดพิเศษของโปรเจกต์ซีรีส์ Shock Me Girls ที่แฟน ๆ ได้มาร่วมสนุกและให้กำลังใจโรสอย่างใกล้ชิด",
          "Special fan event celebrating the Shock Me Girls online series at Paradise Park.",
        ),
        media: img("/smglocker.jpg", "BNK48 Official"),
        link: "https://www.facebook.com/share/p/14iJTztbBsv/",
      },
      {
        id: "may-press-conf",
        tag: t("แถลงข่าว", "PRESS CONF"),
        title: t("Shock Me Girls Press Conference", "Shock Me Girls Press Conference"),
        date: t("พฤษภาคม 2026", "May 2026"),
        venue: t("กรุงเทพมหานคร", "Bangkok"),
        summary: t(
          "ภาพบรรยากาศงานแถลงข่าวเปิดตัวซีรีส์ที่เผยอีกมุมด้านการแสดงและเสน่ห์บนเวทีของโรส",
          "Official press conference unveiling the cast and showcasing Rose's charm in her acting chapter.",
        ),
        media: img("/press1.JPG", "RollzyBunny"),
      },
    ],
  },
  {
    id: "jun",
    kind: "month",
    code: "RS06",
    at: 6 / 14,
    km: 86.8,
    hour: 14.15,
    sky: "rain",
    season: "rain",
    short: t("มิ.ย.", "JUN"),
    name: t("มิถุนายน", "June"),
    title: t("ความใกล้ชิดกลางฤดูฝน", "Close Moments in the Rain"),
    body: t("เก็บภาพความทรงจำในงาน 2-Shot อัลบั้ม Ponytail to Shushu และเวทีพิเศษ POPCYCLE SHOWS", "Cherished 2-Shot memories and an intimate night stage at BACC."),
    stamp: { icon: "umbrella", label: t("มิถุนายน", "June") },
    events: [
      {
        id: "jun-2shot",
        tag: t("งาน 2-SHOT", "2-SHOT EVENT"),
        title: t("BNK48 6th Album 'Ponytail to Shushu' 2-Shot", "'Ponytail to Shushu' 2-Shot Event"),
        date: t("13 – 14 มิถุนายน 2026", "13 – 14 June 2026"),
        venue: t("MCC Hall เดอะมอลล์ไลฟ์สโตร์ งามวงศ์วาน", "MCC Hall, The Mall Lifestore Ngamwongwan"),
        highlight: t("ถ่ายภาพคู่เก็บความทรงจำ", "2-Shot Photo Memories"),
        summary: t(
          "สองวันเต็มที่แฟน ๆ ได้เข้ามาทักทาย พูดคุย และถ่ายภาพ 2-Shot เก็บโมเมนต์สุดประทับใจกับโรส",
          "Two warm days of greetings, smiles, and treasured 2-Shot photos with Rose.",
        ),
        media: img("/2Shot1.JPG", "RollzyBunny"),
        link: "https://www.facebook.com/share/p/1CF3z4rwSv/",
      },
      {
        id: "jun-popcycle",
        tag: t("โชว์พิเศษ", "LIVE SHOW"),
        title: t("POPCYCLE SHOWS @ BACC", "POPCYCLE SHOWS @ BACC"),
        date: t("28 มิถุนายน 2026 · 20:40 น.", "28 June 2026 · 20:40"),
        venue: t("หอศิลปวัฒนธรรมแห่งกรุงเทพมหานคร (BACC)", "Bangkok Art and Culture Centre (BACC)"),
        summary: t(
          "ค่ำคืนโชว์สุดพิเศษกลางหอศิลป์ฯ บรรยากาศอบอุ่นเป็นกันเองที่หลายคนยังประทับใจไม่รู้ลืม",
          "An intimate late-evening showcase inside BACC with a warm, unforgettable atmosphere.",
        ),
        media: img("/popcycle.jpg", "BNK48 Official"),
        link: "https://www.facebook.com/share/p/19Gic69tAy/",
      },
    ],
  },
  {
    id: "jul",
    kind: "month",
    code: "RS07",
    at: 7 / 14,
    km: 101.3,
    hour: 15.5,
    sky: "rain",
    season: "rain",
    short: t("ก.ค.", "JUL"),
    name: t("กรกฎาคม", "July"),
    title: t("คืนรำวงและเทศกาล Bon Odori", "Bon Odori Summer Festival"),
    body: t("แสงโคมไฟญี่ปุ่นและเสียงรำวงในงาน BNK48 & CGM48 Bon Odori 2026", "Japanese summer lanterns and traditional dance at Bon Odori 2026."),
    stamp: { icon: "rainbow", label: t("กรกฎาคม", "July") },
    events: [
      {
        id: "jul-bon-odori",
        tag: t("เทศกาลญี่ปุ่น", "BON ODORI"),
        title: t("BNK48 & CGM48: Bon Odori 2026", "BNK48 & CGM48: Bon Odori 2026"),
        date: t("24 – 26 กรกฎาคม 2026", "24 – 26 July 2026"),
        venue: t("Island Hall, แฟชั่นไอส์แลนด์", "Island Hall, Fashion Island"),
        highlight: t("การแสดงรำวง & ชุดยูกาตะ", "Bon Odori Dance & Yukata Stage"),
        summary: t(
          "สามวันแห่งความสดใสในชุดยูกาตะและเวทีรำวง Bon Odori ที่โรสและเมมเบอร์ร่วมสร้างสีสันให้แฟนคลับ",
          "Three festive days in yukata featuring traditional Bon Odori dancing and summer carnival fun.",
        ),
        media: img("/bonodori.jpg", "BNK48 Official"),
        link: "https://www.facebook.com/share/p/1BTMUy2ZjU/",
      },
    ],
  },
  {
    id: "aug",
    kind: "month",
    code: "RS08",
    at: 8 / 14,
    km: 115.8,
    hour: 16.9,
    sky: "sunset",
    season: "autumn",
    short: t("ส.ค.", "AUG"),
    name: t("สิงหาคม", "August"),
    title: t("วันที่เรามีกันระหว่างทาง", "Golden Days Along the Way"),
    body: t("ช่วงเวลากลางปีที่สะสมรอยยิ้ม เสียงดนตรี และกำลังใจก่อนเข้าสู่โค้งใหญ่ปลายปี", "Mid-year street performances, laughter, and energy building toward autumn."),
    stamp: { icon: "sunflower", label: t("สิงหาคม", "August") },
    events: [
      {
        id: "aug-busking",
        tag: t("สตรีทโชว์", "BUSKING"),
        title: t("Busking & Street Performance Moments", "Busking & Street Performance Moments"),
        date: t("สิงหาคม 2026", "August 2026"),
        venue: t("กิจกรรมกลางแจ้ง & แฟนคลับ", "Outdoor Busking & Fan Gatherings"),
        summary: t(
          "เสียงเพลงและรอยยิ้มที่เป็นธรรมชาติที่สุดของโรสและเพื่อน ๆ ท่ามกลางบรรยากาศเป็นกันเองใกล้ชิดแฟนคลับ",
          "Unfiltered smiles and acoustic street energy shared up close with fans.",
        ),
        media: img("/busking1.JPG", "RollzyBunny"),
      },
      {
        id: "aug-hachicha",
        tag: t("โมเมนต์พิเศษ", "SPECIAL"),
        title: t("Special Event & Fan Encounters", "Special Event & Fan Encounters"),
        date: t("สิงหาคม 2026", "August 2026"),
        venue: t("กรุงเทพมหานคร", "Bangkok"),
        summary: t(
          "เก็บตกช่วงเวลาน่ารัก ๆ และกำลังใจจากแฟนคลับก่อนที่รถไฟขบวนใหญ่ของซิงเกิลพิเศษจะออกเดินทาง",
          "Candid fan encounters and warm encouragement ahead of the big autumn single launch.",
        ),
        media: img("/hachicha1.JPG", "RollzyBunny"),
      },
    ],
  },
  {
    id: "sep",
    kind: "month",
    code: "RS09",
    at: 9 / 14,
    km: 130.2,
    hour: 18.0,
    sky: "sunset",
    season: "autumn",
    short: t("ก.ย.", "SEP"),
    name: t("กันยายน", "September"),
    title: t("ออกตั๋วสายอยากจะไปกับเธอ & GE 2026", "Boarding 'Kimi to Doko ka e Ikitai' & GE"),
    body: t("จุดเริ่มต้นของซิงเกิลรถไฟ อยากจะไปกับเธอ และประกาศเปิดศึก General Election 2026", "The launch of the railway special single and the official kickoff of GE 2026."),
    stamp: { icon: "maple", label: t("กันยายน", "September") },
    events: [
      {
        id: "sep-single-announce",
        tag: t("ซิงเกิลพิเศษ", "SPECIAL SINGLE"),
        title: t("เปิดตัว 'อยากจะไปกับเธอ' & เพลง Aisuru Hito", "'Kimi to Doko ka e Ikitai' & Aisuru Hito"),
        date: t("26 กันยายน 2026", "26 September 2026"),
        venue: t("BNK48 & CGM48 Special Single", "BNK48 & CGM48 Special Single"),
        highlight: t("ต้นกำเนิดธีมรถไฟขบวนนี้", "Inspiration of This Train Journey"),
        summary: t(
          "เปิดพรีออเดอร์ซิงเกิลพิเศษ Kimi to Doko ka e Ikitai (อยากจะไปกับเธอ) พร้อมเพลง B-Side Aisuru Hito ที่มีโรสร่วมถ่ายทอดความรู้สึก",
          "Pre-orders opened for the railway-themed special single Kimi to Doko ka e Ikitai, featuring Rose on B-side track Aisuru Hito.",
        ),
        media: img("/sign1.jpg", "RollzyBunny"),
      },
      {
        id: "sep-ge-kickoff",
        tag: t("GE 2026", "GENERAL ELECTION"),
        title: t("ประกาศลงสมัคร Senbatsu General Election 2026", "GE 2026 Candidacy Announcement"),
        date: t("ปลายเดือนกันยายน 2026", "Late September 2026"),
        venue: t("BNK48 & CGM48 GE 2026", "BNK48 & CGM48 GE 2026"),
        summary: t(
          "โรสประกาศความตั้งใจในการลงสมัครเลือกตั้งใหญ่ครั้งแรกของเธอ จุดไฟให้บ้าน RollzyBunny รวมพลังกันอย่างเต็มที่",
          "Rose stepped forward into her first General Election, igniting an extraordinary wave of unity across the fandom.",
        ),
        media: img("/sign2.jpg", "RollzyBunny"),
      },
    ],
  },
  {
    id: "oct",
    kind: "month",
    code: "RS10",
    at: 10 / 14,
    km: 144.7,
    hour: 19.2,
    sky: "dusk",
    season: "autumn",
    short: t("ต.ค.", "OCT"),
    name: t("ตุลาคม", "October"),
    title: t("ปรากฏการณ์ยืนหนึ่งผลด่วน 2 รอบซ้อน!", "Back-to-Back #1 Preliminary Phenomenon"),
    body: t("ตุลาคมที่ทั้งวงการต้องหันมามอง เมื่อเทรนนี่รุ่น 6 ครองอันดับ 1 ผลด่วนทั้งรอบแรกและรอบที่สอง", "An electric October as Rose stunned everyone by holding #1 in both preliminary rounds."),
    stamp: { icon: "crescent", label: t("ตุลาคม", "October") },
    events: [
      {
        id: "oct-prelim-1",
        tag: t("ผลด่วนรอบ 1", "1ST PRELIM #1"),
        title: t("GE 2026 ผลด่วนรอบแรก · อันดับ 1!", "GE 2026 1st Preliminary · Rank #1!"),
        date: t("3 ตุลาคม 2026", "3 October 2026"),
        venue: t("Fan Festival · MCC Hall บางกะปิ", "Fan Festival · MCC Hall Bangkapi"),
        highlight: t("อันดับ 1 · 23,107.77 Tokens (48 ชม.แรก)", "Rank #1 · 23,107.77 Tokens"),
        summary: t(
          "เสียงเฮดังสนั่นฮอลล์เมื่อชื่อของโรส BNK48 พุ่งทะยานขึ้นอันดับ 1 ในผลคะแนนด่วน 48 ชั่วโมงแรก สร้างปรากฏการณ์ครั้งใหญ่ของรุ่น 6",
          "The hall erupted as Rose BNK48 surged straight to #1 in the 48-hour preliminary tally with 23,107.77 tokens.",
        ),
        media: img("/GE6.jpg", "RollzyBunny"),
      },
      {
        id: "oct-handshake-prelim-2",
        tag: t("จับมือ & ผลด่วน 2", "HANDSHAKE & #1"),
        title: t("Handshake 'อยากจะไปกับเธอ' & ผลด่วนรอบ 2 ยืนหนึ่ง!", "Handshake Event & 2nd Preliminary #1"),
        date: t("31 ตุลาคม – 1 พฤศจิกายน 2026", "31 October – 1 November 2026"),
        venue: t("MCC Hall เดอะมอลล์ไลฟ์สโตร์ งามวงศ์วาน", "MCC Hall, The Mall Lifestore Ngamwongwan"),
        highlight: t("รักษาอันดับ 1 ผลด่วน 2 รอบติด", "Held #1 Across Both Preliminaries"),
        summary: t(
          "งานจับมือซิงเกิลอยากจะไปกับเธอที่อบอวลไปด้วยกำลังใจ และปิดท้ายด้วยข่าวดีที่โรสยังคงครองอันดับ 1 ในผลด่วนรอบที่ 2 อย่างเหนียวแน่น",
          "A heartwarming Handshake weekend capped by Rose fiercely holding the #1 spot in the second preliminary announcement.",
        ),
        media: img("/hwpic1.JPG", "Rollzy_Bunny"),
      },
      {
        id: "oct-halloween",
        tag: t("ฮาโลวีน", "HALLOWEEN"),
        title: t("Halloween Special Moments", "Halloween Special Moments"),
        date: t("31 ตุลาคม 2026", "31 October 2026"),
        venue: t("เทศกาลฮาโลวีน 2026", "Halloween 2026"),
        summary: t(
          "ลุคฮาโลวีนสุดน่ารักและโมเมนต์สนุก ๆ ส่งท้ายเดือนตุลาคมก่อนเข้าสู่วันเกิดของโรสในวันถัดมา",
          "Playful Halloween looks and festive memories closing out October right before Rose's birthday.",
        ),
        media: img("/hwpic3.JPG", "Rollzy_Bunny"),
      },
    ],
  },
  {
    id: "nov",
    kind: "month",
    code: "RS11",
    at: 11 / 14,
    km: 159.2,
    hour: 20.6,
    sky: "dusk",
    season: "winter",
    short: t("พ.ย.", "NOV"),
    name: t("พฤศจิกายน", "November"),
    title: t("เดือนแห่งประวัติศาสตร์ · วันเกิด คอนเสิร์ต และ Kami 7", "The Historic Month · Birthday, Concert & Kami 7"),
    body: t("พฤศจิกายนที่ไม่มีวันลืม: วันเกิดครบรอบ 19 ปี, คอนเสิร์ต JOURNEY OF DREAMS และอันดับ 2 GE 2026", "An unforgettable November: 19th Birthday, Journey of Dreams Concert, and Rank #2 at GE 2026."),
    stamp: { icon: "lantern", label: t("พฤศจิกายน", "November") },
    events: [
      {
        id: "nov-ge-final",
        tag: t("ประวัติศาสตร์ GE", "KAMI 7 · #2"),
        title: t("GE 2026 Final · อันดับที่ 2 (Kami 7)!", "GE 2026 Final Results · Rank #2 (Kami 7)!"),
        date: t("14 พฤศจิกายน 2026", "14 November 2026"),
        venue: t("MCC Hall เดอะมอลล์ไลฟ์สโตร์ บางกะปิ", "MCC Hall, The Mall Lifestore Bangkapi"),
        highlight: t("95,547.25 คะแนน · สถิติสูงสุดของ Trainee", "95,547.25 Votes · Highest Trainee Rank Ever"),
        summary: t(
          "ค่ำคืนแห่งน้ำตาแห่งความภูมิใจ โรสคว้าอันดับที่ 2 ในการเลือกตั้งทั่วไปครั้งที่ 6 ด้วยคะแนน 95,547.25 คะแนน สร้างสถิติอันดับสูงสุดตลอดกาลของเมมเบอร์ฝึกหัด",
          "A historic night of joy as Rose claimed Rank #2 (Kami 7 / Media Senbatsu) with 95,547.25 votes, setting the all-time highest finish for a Trainee.",
        ),
        media: img("/GExBD.JPG", "RollzyBunny"),
      },
      {
        id: "nov-concert",
        tag: t("คอนเสิร์ตใหญ่", "CONCERT"),
        title: t('BNK48 & CGM48 Concert "JOURNEY OF DREAMS"', 'Concert 2026 "JOURNEY OF DREAMS"'),
        date: t("14 พฤศจิกายน 2026", "14 November 2026"),
        venue: t("MCC Hall เดอะมอลล์ไลฟ์สโตร์ บางกะปิ", "MCC Hall, The Mall Lifestore Bangkapi"),
        highlight: t("ฉลองครบรอบ 9 ปี · ยูนิต Classmate", "9th Anniversary · Classmate Unit"),
        summary: t(
          "คอนเสิร์ตใหญ่ฉลองครบรอบ 9 ปี BNK48 ที่โรสได้โชว์เสน่ห์บนเวทีรวมถึงยูนิตพิเศษเพลง Classmate ท่ามกลางทะเลแท่งไฟ",
          "BNK48's 9th Anniversary concert featuring Rose in a memorable Classmate unit stage beneath a sea of glowsticks.",
        ),
        media: img("/billboard.jpg", "RollzyBunny"),
      },
      {
        id: "nov-birthday",
        tag: t("วันเกิด 19 ปี", "BIRTHDAY"),
        title: t("Happy 19th Birthday Rose BNK48", "Happy 19th Birthday Rose BNK48"),
        date: t("1 พฤศจิกายน 2026", "1 November 2026"),
        venue: t("1 พ.ย. 2007 → 2026", "1 Nov 2007 → 2026"),
        highlight: t("วันเกิดครบรอบ 19 ปี", "19th Birthday Celebration"),
        summary: t(
          "คำอวยพรและโปรเจกต์วันเกิดจากแฟนคลับทั่วประเทศที่ส่งถึงโรสในวันครบรอบ 19 ปีพอดีกับช่วงโค้งสุดท้ายของ GE 2026",
          "Nationwide birthday wishes and fan projects celebrating Rose's 19th birthday right in the final stretch of GE 2026.",
        ),
        media: img("/bdpic1.JPG", "RollzyBunny"),
      },
    ],
  },
  {
    id: "dec",
    kind: "month",
    code: "RS12",
    at: 12 / 14,
    km: 173.6,
    hour: 21.9,
    sky: "night",
    season: "winter",
    short: t("ธ.ค.", "DEC"),
    name: t("ธันวาคม", "December"),
    title: t("ส่งท้ายปี 2026 ใต้ท้องฟ้าดาว", "Closing 2026 Under the Stars"),
    body: t("เดือนสุดท้ายของปีที่เต็มไปด้วยคำขอบคุณ พร้อมก้าวสู่บทบาทใหม่ในฐานะ Media Senbatsu อันดับ 2", "Closing out a miraculous year with gratitude as we step into a new era."),
    stamp: { icon: "sparkle", label: t("ธันวาคม", "December") },
    events: [
      {
        id: "dec-finale-memories",
        tag: t("ส่งท้ายปี", "YEAR END"),
        title: t("บทส่งท้ายปี 2026 & กิจกรรมธันวาคม", "December Moments & Year-End Gratitude"),
        date: t("ธันวาคม 2026", "December 2026"),
        venue: t("กรุงเทพมหานคร · กำลังอัปเดตงานเพิ่มเติม", "Bangkok · More Events Coming"),
        highlight: t("พื้นที่อัปเดตงานส่งท้ายปี 2026", "Open Slot for Upcoming Dec Events"),
        summary: t(
          "เก็บทุกเรื่องราวในปี 2026 ไว้ในความทรงจำ พร้อมเปิดพื้นที่เพิ่มคลิปและภาพงานส่งท้ายปีในเดือนธันวาคมนี้",
          "Collecting every memory of 2026 while keeping this station ready for December's final events and fan clips.",
        ),
        media: img("/rose-hero.jpg", "Rollzy_Bunny"),
      },
    ],
  },
  {
    id: "bloom",
    kind: "special",
    code: "RS★",
    at: 13 / 14,
    km: 188.1,
    hour: 22.9,
    sky: "bloom",
    season: "bloom",
    short: t("★ บาน", "★ BLOOM"),
    name: t("สถานีดอกกุหลาบ", "Bloom Junction"),
    title: t("วันที่ดอกกุหลาบของเราเบ่งบาน", "The Year Our Rose Bloomed"),
    body: t("รวม 3 หมุดหมายสำคัญที่สุดของปี 2026 ที่เปลี่ยนความฝันให้กลายเป็นความจริง", "The three defining milestones of 2026 that turned a dream into history."),
    stamp: { icon: "rose", label: t("กุหลาบบาน", "Bloom") },
    events: [
      {
        id: "bloom-milestones",
        tag: t("บทพิเศษ", "SIGNATURE"),
        title: t("First Center → #1 ผลด่วน → Rank #2 Kami 7", "First Center → #1 Prelim → Rank #2 Kami 7"),
        date: t("2026 · ปีทองของ Rose BNK48", "2026 · Rose BNK48's Breakout Year"),
        venue: t("จากเทรนนี่รุ่น 6 สู่ Media Senbatsu อันดับ 2", "From 6th Gen Trainee to Rank #2 Media Senbatsu"),
        highlight: t("95,547.25 คะแนน · ประวัติศาสตร์ใหม่", "95,547.25 Votes · New Record"),
        summary: t(
          "ภายในปีเดียว โรสพาทุกคนผ่านทั้งเวทีเซ็นเตอร์ครั้งแรก ซีรีส์ คอนเสิร์ตครบรอบ 9 ปี จนถึงวันที่ยืนอยู่บนเก้าอี้อันดับ 2 ของ GE 2026 ด้วยกัน",
          "In a single year, Rose took us from her first center single and acting debut all the way to the Rank #2 Kami 7 throne together.",
        ),
        media: img("/GExBD.JPG", "RollzyBunny"),
      },
    ],
  },
  {
    id: "terminus",
    kind: "terminus",
    code: "RS27",
    at: 1,
    km: 202.6,
    hour: 23.92,
    sky: "night",
    season: "winter",
    short: t("2027", "2027"),
    name: t("สถานีถัดไป · 2027", "Next Station · 2027"),
    title: t("ปลายทางคือจุดเริ่มต้นใหม่", "Every terminus is a new departure."),
    body: t(
      "ขอบคุณทุกคนที่นั่งรถไฟขบวนนี้มาด้วยกันตลอดปี 2026 แล้วออกเดินทางต่อในปี 2027 ไปกับโรสนะ",
      "Thank you for riding with Rose all through 2026. Let's keep traveling into 2027 together.",
    ),
    events: [
      {
        id: "terminus-2027",
        tag: t("สถานีถัดไป", "NEXT STATION"),
        title: t("Next Station · 2027", "Next Station · 2027"),
        date: t("2026 → 2027", "2026 → 2027"),
        venue: t("RollzyBunny · Fan-made Recap", "RollzyBunny · Fan-made Recap"),
        highlight: t("ขอบคุณสำหรับทุกความทรงจำ", "Thank You for Every Memory"),
        summary: t(
          "กดจุดพลุฉลอง เปิดสมุดตราประทับ หรือย้อนกลับไปดูเดือนที่ประทับใจอีกครั้งได้ตลอดเวลา",
          "Launch fireworks, open your Memory Passport, or revisit any station along the 2026 line.",
        ),
        media: img("/rose-cover1.JPG", "RollzyBunny"),
      },
    ],
  },
];

export const STAMP_STOPS = STOPS.filter((s) => s.stamp);
export const ALL_EVENTS = STOPS.flatMap((s) => (s.events ?? []).map((e) => ({ ...e, stopId: s.id })));
export const getStop = (id) => STOPS.find((s) => s.id === id) ?? null;

/** Schema check used by unit tests and prebuild validation. */
export function validateStops(stops = STOPS) {
  const errors = [];
  const ids = new Set();
  const eventIds = new Set();

  stops.forEach((s, i) => {
    if (ids.has(s.id)) errors.push(`duplicate stop id ${s.id}`);
    ids.add(s.id);
    if (!(s.at >= 0 && s.at <= 1)) errors.push(`${s.id}: at out of range`);
    if (i && s.at <= stops[i - 1].at) errors.push(`${s.id}: not ascending`);
    if (!s.name?.th || !s.name?.en) errors.push(`${s.id}: missing name`);
    if (!Array.isArray(s.events) || !s.events.length) errors.push(`${s.id}: needs at least 1 event`);

    for (const ev of s.events ?? []) {
      if (eventIds.has(ev.id)) errors.push(`duplicate event id ${ev.id}`);
      eventIds.add(ev.id);
      if (!ev.title?.th || !ev.title?.en) errors.push(`${ev.id}: missing title`);
      if (ev.media && (!["cleared-web", "cleared-share"].includes(ev.media.rights) || !ev.media.credit)) {
        errors.push(`${ev.id}: media ${ev.media.src} needs cleared rights + credit`);
      }
    }
  });

  if (stops[0]?.kind !== "origin") errors.push("first stop must be origin");
  if (stops.at(-1)?.kind !== "terminus") errors.push("last stop must be terminus");
  return { valid: !errors.length, errors };
}
