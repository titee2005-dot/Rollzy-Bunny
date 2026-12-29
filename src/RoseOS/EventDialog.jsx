import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { PETALS } from "./art.js";
import { burst } from "./fx.js";
import { small, update } from "./data.js";
import { blob, K } from "./kit.js";
import { dropMine, keepMine, loadMine } from "./mine.js";
import { Ask, Btn, Dialog, Keep, Pic, Px, SIGN, Signed, Thing, TILE } from "./parts.jsx";
import { make } from "./print.js";
import { useSend } from "./send.js";

const PAPER = (c, w, h) => { blob(c, 0, 1, w, h - 1, 4, "#f7a9c1"); blob(c, 0, 0, w, h - 1, 4, K); blob(c, 1, 1, w - 2, h - 3, 3, "#fff3f6"); }, FIELD = (c, w, h) => { blob(c, 0, 0, w, h, 3, "#f27ba4"); blob(c, 1, 1, w - 2, h - 2, 2, "#fff"); }, DOT = (c, w, h) => { blob(c, 0, 0, w, h, 5, "#fff"); blob(c, 1, 1, w - 2, h - 2, 4, K); };
const WORDS = ["แชร์งานนี้", "กำลังเตรียม", "คัดลอกแล้ว"], MOST = 60;

/** An event the fan went to: its name, day and place, one photo of it (the fan's own, or one of Rose), a few words to remember it by, and its sticker. */
export default function EventDialog({ os, ev, onClose, onRemove }) {
  const [own, setOwn] = useState(null), [i, setI] = useState(0), [bad, setBad] = useState(""), [sure, setSure] = useState(false), box = useRef(null), from = useRef(null), note = os.notes?.[ev.id] || "";
  const pics = useMemo(() => [...(own ? [{ img: own, at: [0.5, 0.42, 1], mine: true }] : []), ev, ...(ev.more || [])], [own, ev]), pic = pics[Math.min(i, pics.length - 1)];
  const [said, setSaid] = useState(note); useEffect(() => { const t = setTimeout(() => setSaid(note), 500); return () => clearTimeout(t); }, [note]);
  const send = useSend(`${ev.id}/${pic.img}/${said}`, `rose-2026-${ev.id}`, () => make({ style: "event", size: "story", pic, os, ev, note }), box);
  useEffect(() => { let on = true; loadMine(ev.id).then((b) => { if (on && b) setOwn(URL.createObjectURL(b)); }); return () => { on = false; }; }, [ev.id]);
  useEffect(() => () => { if (own) URL.revokeObjectURL(own); }, [own]);
  useLayoutEffect(() => { // the photo grows out of the one that was tapped
    const a = document.querySelector(`.month [data-id="${ev.id}"] .ph`)?.getBoundingClientRect(), el = box.current, b = el.querySelector(".ph").getBoundingClientRect(); if (!a?.width || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width})` }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.2, 1.15, .35, 1)" });
  }, [ev.id]);
  const toy = (e) => { const r = e.currentTarget.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, { col: PETALS[ev.id], n: 12, hearts: 3 }); e.currentTarget.firstChild.animate([{ transform: "none" }, { transform: "scale(1.2, .75)", offset: 0.15 }, { transform: "translateY(-34%) rotate(190deg) scale(1.1)", offset: 0.5 }, { transform: "rotate(360deg) scale(1.15, .85)", offset: 0.82 }, { transform: "rotate(360deg)" }], { duration: 800, easing: "ease-in-out" }); };
  const swipe = (e) => { const d = e.clientX - (from.current ?? e.clientX); from.current = null; if (Math.abs(d) > 36) setI((i + (d < 0 ? 1 : pics.length - 1)) % pics.length); };
  const choose = async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; setBad(""); try { const { blob: b, kept } = await keepMine(ev.id, f); setOwn(URL.createObjectURL(b)); setI(0); if (!kept) setBad("เครื่องนี้เก็บรูปไว้ไม่ได้ ปิดหน้านี้แล้วรูปจะหาย"); const r = box.current?.getBoundingClientRect(); if (r) burst(r.left + r.width / 2, r.top + r.height * 0.4, { n: 14, hearts: 10, speed: 480 }); } catch { setBad("เปิดรูปนี้ไม่ได้ ลองเลือกรูปอื่น"); } };
  const write = (t) => update((s) => ({ notes: { ...s.notes, [ev.id]: t.replace(/\n/g, " ").slice(0, MOST) } }));
  return (
    <Dialog name={ev.name} onClose={onClose} className="peek">
      {(leave) => (
        <>
          <header className="about"><h2>{ev.name}</h2><p><span>{ev.date}</span> <i aria-hidden="true">·</i> <span>{ev.place}</span></p></header>
          <div className="big" ref={box}><Px draw={PAPER} />
            <span className="ph" key={pic.img} onPointerDown={(e) => { from.current = e.clientX; }} onPointerUp={swipe}><Pic pic={pic} alt={pic.mine ? `รูปของฉันจากงาน ${ev.name}` : `โรสในงาน ${ev.name}`} /></span>
            <label className="words2"><Px draw={FIELD} /><Px draw={SIGN} args={["pen", "#d9447a"]} w={11} h={11} /><textarea value={note} rows={2} maxLength={MOST} placeholder={"เขียนความประทับใจสั้น\u00a0ๆ"} aria-label="ความประทับใจสั้น ๆ" enterKeyHint="done" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }} onChange={(e) => write(e.target.value)} /><small>{note.length}/{MOST}</small></label>
            <button className="toy" aria-label="แตะสติกเกอร์เล่น" onClick={toy}><i><Thing id={ev.id} cut /></i></button>{send.told && <p className="told" role="status" key={send.told}>{send.told}</p>}</div>
          <div className="picks"><p id="pick">เลือกรูปที่จะแชร์</p><div className="tiles" role="group" aria-labelledby="pick">
            <label className="add"><Px draw={TILE} /><input type="file" accept="image/*" aria-label={own ? "เปลี่ยนเป็นรูปอื่นจากเครื่อง" : "เพิ่มรูปจากเครื่อง"} onChange={choose} /><Px draw={SIGN} args={["cam", K]} w={13} h={11} /><span>{own ? "เปลี่ยนรูป" : "เพิ่มรูป"}</span></label>
            {pics.map((p, n) => <span key={p.img} className="tile"><button aria-label={p.mine ? "รูปของฉัน" : `รูปโรส ${n + (own ? 0 : 1)}`} aria-pressed={p === pic} onClick={() => setI(n)}><Pic pic={p} src={p.mine ? p.img : small(p.img)} /></button>{p.mine && <button className="off" aria-label="เอารูปของฉันออก" onClick={() => { dropMine(ev.id); setOwn(null); setI(0); }}><Px draw={DOT} w={13} h={13} /><Px draw={SIGN} args={["small", "#fff"]} w={13} h={13} /></button>}</span>)}</div>{bad && <p className="bad" role="alert">{bad}</p>}</div>
          <div className="foot"><Btn kind="hot" className="go" disabled={!!send.busy} onClick={() => send.out(true)}><Signed sign="send" tint="#fff" words={WORDS} now={send.busy ? 1 : send.did ? 2 : 0} /></Btn>
            <button className="bin" onClick={() => setSure(true)}><Px draw={SIGN} args={["bin", "#96466a"]} w={13} h={13} /><span>ลบสติกเกอร์</span></button></div>
          {sure && <Ask title="ลบสติกเกอร์งานนี้?" words={["งานนี้จะหายจากหน้าของฉัน", "แต่เลือกกลับมาใหม่ได้ทุกเมื่อ"]} yes="ลบ" onNo={() => setSure(false)} onYes={() => leave(() => onRemove(ev.id))} />}
          {send.shown && <Keep src={send.shown} onBack={send.close} />}
        </>
      )}
    </Dialog>
  );
}
