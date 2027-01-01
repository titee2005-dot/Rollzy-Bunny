// src/Planner/roundsImage.js - the rounds of Rose as a picture to keep: drawn on a canvas, always light
import { countRounds } from "../roseRounds.js";
import { placeOf } from "../eventDays.js";

const FONT = '"LINE Seed Sans TH", sans-serif';
const WIDE = 1080;
const SIDE = 72;
const ROW = 92;
const HEAD = 104;
const TINTS = [["#ffe6e4", "#b03230"], ["#fff5cf", "#7a5c00"], ["#ffe8f1", "#b02368"], ["#e3f5e5", "#2a6b3a"], ["#ffecd9", "#97500e"], ["#deefff", "#1d6296"], ["#f0e8ff", "#6b46a8"]]; // Sunday to Saturday, as in RoseRounds.css

const load = (src) => new Promise((done, fail) => { const image = new Image(); image.onload = () => done(image); image.onerror = fail; image.src = src; });

async function draw(event, days) {
  const face = await load("/social/rose-iam.jpg");
  await Promise.all([400, 700].map((weight) => document.fonts.load(`${weight} 40px ${FONT}`, "รอบของโรส 0123")));
  const busy = days.filter((day) => day.rounds.length);
  const free = days.filter((day) => !day.rounds.length);
  const tall = 386 + busy.reduce((sum, day) => sum + HEAD + day.rounds.length * ROW + 28 + 32, 0) + (free.length ? 70 : 0) + 96;

  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [WIDE, tall];
  const pen = canvas.getContext("2d");
  const write = (text, x, y, size, color, weight = 700, align = "left", room) => { pen.font = `${weight} ${size}px ${FONT}`; pen.fillStyle = color; pen.textAlign = align; pen.fillText(text, x, y, room); };
  const box = (x, y, w, h, r, color) => { pen.fillStyle = color; pen.beginPath(); pen.roundRect(x, y, w, h, r); pen.fill(); };

  pen.fillStyle = "#fffdfd";
  pen.fillRect(0, 0, WIDE, tall);
  pen.save();
  pen.beginPath();
  pen.arc(SIDE + 105, 199, 105, 0, Math.PI * 2);
  pen.clip();
  pen.drawImage(face, SIDE, 94, 210, 210);
  pen.restore();
  const left = SIDE + 252;
  const room = WIDE - SIDE - left;
  write("Rose’s Schedule", left, 154, 64, "#c43069");
  write(event.title, left, 212, 34, "#57283d", 700, "left", room);
  write(event.date, left, 260, 29, "#7a4f62", 400, "left", room);
  write(placeOf(event), left, 304, 29, "#7a4f62", 400, "left", room);

  let y = 386;
  busy.forEach(({ name, week, rounds }) => {
    const [tint, tone] = TINTS[week];
    box(SIDE, y, WIDE - SIDE * 2, HEAD + rounds.length * ROW + 28, 44, tint);
    write(name, SIDE + 44, y + 68, 40, tone);
    write(`${countRounds(rounds)} รอบ`, WIDE - SIDE - 44, y + 68, 30, "#7a4f62", 700, "right");
    rounds.forEach((one, at) => {
      const top = y + HEAD + at * ROW;
      box(SIDE + 24, top, WIDE - SIDE * 2 - 48, ROW - 12, 26, "#fff");
      write(`${one.from} – ${one.to}`, SIDE + 52, top + 52, 33, tone);
      write(one.name, SIDE + 316, top + 52, 33, "#57283d", 700, "left", one.closing ? 330 : 540);
      if (one.closing) write(`ปิดรับแถว ${one.closing}`, WIDE - SIDE - 52, top + 51, 25, "#7a4f62", 400, "right");
    });
    y += HEAD + rounds.length * ROW + 28 + 32;
  });
  if (free.length) { write(`${free.map((day) => day.name).join(", ")} ไม่มีรอบของโรส`, WIDE / 2, y + 36, 29, "#7a4f62", 400, "center"); y += 70; }
  write("rollzy-bunny.vercel.app/planner", WIDE / 2, y + 40, 26, "#b02358", 700, "center");
  return new Promise((done) => { canvas.toBlob(done, "image/png"); });
}

/** On a phone the share sheet opens, from where it can go to the photos; elsewhere it is downloaded. */
export async function saveRounds(event, days) {
  const file = new File([await draw(event, days)], `rose-rounds-${event.id}.png`, { type: "image/png" });
  if (window.matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (error) { if (error.name === "AbortError") return; } // closed by the fan: nothing more to do
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
