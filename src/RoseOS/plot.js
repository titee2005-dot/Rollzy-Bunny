/** What the recap tells, worked out from the ticked events only. */
const SHORT = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
export const MONTHS = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
/** "30 พ.ค. – 1 มิ.ย." or "7–8 ก.พ." as { month, from, to }; to is the last day within the first month. */
export function days(date) {
  const [a, b] = date.split(" – "), [num, name] = a.split(" "), month = SHORT.indexOf(name), [from, to] = num.split("–").map(Number);
  return { month, from, to: b ? new Date(2026, month + 1, 0).getDate() : to || from };
}
/** The month with the most events. alone is false when another month has just as many. */
export function busiest(list) {
  const by = Array.from({ length: 12 }, () => []); for (const e of list) by[days(e.date).month].push(e);
  const n = Math.max(...by.map((l) => l.length)), month = by.findIndex((l) => l.length === n); return { month, n, events: by[month], alone: by.filter((l) => l.length === n).length === 1 };
}
const DAY = 864e5, start = (e) => { const { month, from } = days(e.date); return Date.UTC(2026, month, from) / DAY; }, last = (e) => { const b = e.date.split(" – ")[1]; if (b) { const [d, m] = b.split(" "); return Date.UTC(2026, SHORT.indexOf(m), Number(d)) / DAY; } const { month, to } = days(e.date); return Date.UTC(2026, month, to) / DAY; };
/** The two events that followed each other the fastest: { a, b, gap }, gap 1 is the very next day. */
export const soonest = (list) => list.slice(1).map((b, i) => ({ a: list[i], b, gap: start(b) - last(list[i]) })).sort((x, y) => x.gap - y.gap)[0];
/** The places, the one with the most events first. */
export function places(list) { const by = new Map(); for (const e of list) by.set(e.place, [...(by.get(e.place) || []), e]); return [...by].map(([place, events]) => ({ place, events })).sort((a, b) => b.events.length - a.events.length); }

/** Days that were special for Rose, the most special one first: [event, headline, more]. All true, from the facts in data.js. */
const MOMENTS = [["final", "วันที่โรสได้อันดับ 2", "General Election ครั้งแรกของโรส"], ["handshake", "งานวันเกิดครบ 19 ปี", "วันที่สองของงานจับมือตรงกับวันเกิดโรส"], ["cloud9", "งานครบรอบ 9 ปี BNK48", "On Cloud 9 Festival"], ["tokyo", "เจอกันไกลถึงโตเกียว", "เพลงรำวง Matsuri แสดงสดครั้งแรกที่งานนี้"], ["loykrathong", "คืนวันลอยกระทง", "โรสใส่ชุดไทยมาเจอแฟนๆ ที่เมเจอร์ รัชโยธิน"], ["goddess", "ทีมของโรสคว้าแชมป์", "กีฬาสี War of Goddess โรสอยู่ทีมอาร์เทมิส"], ["fanfest", "วันเปิดตัวเพลงอยากจะไปกับเธอ", "บนเวที Fan Festival 2026"], ["smg", "วันเปิดตัว Shock Me Girls", "ซีรีส์ที่โรสรับบทเป็นแอลลี่"], ["santy", "คริสต์มาสที่มีโรส", "Santy Factory งานส่งท้ายปี"], ["sunflower", "วันที่มีแต่ดอกทานตะวัน", "Sunflower Social Club"], ["locker", "วันพบแฟนซีรีส์", "Shock Me Girls ที่โรสรับบทเป็นแอลลี่"], ["nextension", "วันดูหนังกับรุ่น 6", "ดูสารคดี (N)EXTENSION ในโรงหนัง"], ["rama9", "โร้ดโชว์ซิงเกิลที่ 20", "มินิคอนเสิร์ตที่เซ็นทรัล พระราม 9"], ["graveyard", "คืนฮาโลวีนกับโรส", "The Haunted Graveyard ที่ MBK Center"]];
/** At most two of those days, in date order. */
export const moments = (list) => MOMENTS.flatMap(([id, head, more]) => { const e = list.find((x) => x.id === id); return e ? [{ e, head, more }] : []; }).slice(0, 2).sort((a, b) => list.indexOf(a.e) - list.indexOf(b.e));

/** The scenes for this fan, in order: 12 for most fans, fewer where there is nothing to tell. */
export function scenes(list) {
  const n = list.length, m = moments(list); if (!n) return ["cover", "start"];
  return ["cover", "count", "first", m[0] && "momentA", n > 1 && busiest(list).n > 1 && "month", n > 2 && soonest(list).gap < 15 && "soon", n > 1 && "place", m[1] && "momentB", "draw", "all", "bye", "end"].filter(Boolean);
}
export const stay = (id, n) => ({ cover: 6.5, count: 8, first: 7, momentA: 7.5, momentB: 7, month: 6, soon: 5.5, place: 6.5, draw: 10, all: 6 + Math.min(28, n) * 0.12, bye: 6.5 })[id];

const DEEP = "#5a0f2f", CREAM = "#fff6ee";
/** The colours of a scene. bg: the ground, deep: its darker partner, fg: words, ui: the bar and signs on top. */
const look = (bg, deep, fg, ui = fg) => ({ bg, deep, fg, ui });
export const LOOK = { cover: look(DEEP, "#f4628f", CREAM), count: look("#f4628f", "#d93d73", CREAM), first: look("#ffc4d3", "#ff9dbd", DEEP, CREAM), momentA: look("#ffeaf0", "#ff9dbd", DEEP), momentB: look("#8f1d4b", "#e23a72", CREAM), soon: look("#e23a72", "#f4628f", CREAM), place: look("#d5ecfb", "#a4d6fb", DEEP), draw: look("#ffb3cb", "#ff8fb4", DEEP), month: look("#ffe08a", "#f7b93f", DEEP), all: look("#ffd3c2", "#ffb59c", DEEP), bye: look("#e23a72", "#ff9dbd", CREAM), end: look("#f4628f", "#d93d73", CREAM), start: look("#f4628f", "#d93d73", CREAM) };

const shot = (n, near = 1, dy = 0) => ({ img: `/rose-recap/shots/${n}.jpg`, at: [0.5, 0.4, near, 0, dy], near });
/** The photos of the scenes that are the same for every fan. */
export const STARS = { cover: shot("hs-6"), count: shot("ts-9"), bye: shot("kp-1", 1, 0.09) };
/** The prettiest photo of an event, where that is not the one on its card. */
const PRETTY = { nextension: "ext-6", japanexpo: "jx-3", summerfest: "sf-6", tokyo: "tk-2", locker: "lb-2", cloud9: "c9-2", mahachai: "mh-2", twoshot: "ts-9", graveyard: "gy-2", handshake: "hs-9", heart: "hh-9", loykrathong: "lk-8", keepers: "kp-2", promenade: "pm-5", rama9: "rm-11", fanfest: "ff-3", santy: "sy-12", smg: "sm-5", final: "fn-3" };
/** Events with a poster or pictures from far away only: shown as a small print, never over the whole screen. */
export const SOFT = new Set(["street"]);
const allOf = (e) => [{ img: e.img, at: e.at, whole: e.whole }, ...(e.more || [])];
export const best = (e) => { const all = allOf(e); return all.find((p) => p.img.includes(`/${PRETTY[e.id]}.`)) || all[0]; };
/** False for posters. */
const face = (p) => !p.whole;
/** Which photo goes where, so that no photo is seen twice while there are others. */
export function cast(list) {
  const used = new Set([STARS.cover, STARS.count, STARS.bye].map((s) => s.img)), pick = (e) => { const all = [best(e), ...allOf(e).filter((p) => p.img !== best(e).img && face(p))], p = all.find((x) => !used.has(x.img)) || all[0]; used.add(p.img); return p; };
  const out = { moment: moments(list).map((m) => ({ ...m, pic: pick(m.e) })) }, one = list[0]; if (!one) return out;
  out.first = [best(one), ...allOf(one).filter((p) => p.img !== best(one).img && face(p))].slice(0, 3); if (out.first.length > 1) out.first.push(out.first.shift()); out.first.forEach((p) => used.add(p.img));
  if (list.length > 1) { const top = places(list)[0]; out.place = pick([...top.events, ...list].find((e) => !SOFT.has(e.id)) || one); const s = soonest(list); out.soon = [pick(s.a), pick(s.b)]; }
  return out;
}
