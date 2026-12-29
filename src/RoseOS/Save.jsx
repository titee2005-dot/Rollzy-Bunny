import { useEffect, useMemo, useRef, useState } from "react";
import { cardOf } from "./cards.js";
import { held, PORTRAITS, small } from "./data.js";
import { mark, panel, slab } from "./draw.js";
import { burst } from "./fx.js";
import { blob, box, heart, K } from "./kit.js";
import { keepMine, loadMine } from "./mine.js";
import { Btn, Dialog, Keep, Pic, Px, SIGN, Signed, TILE } from "./parts.jsx";
import { rose } from "./pixels.js";
import { make } from "./print.js";
import { useSend } from "./send.js";

const STYLES = [{ id: "card", label: "การ์ดโรส" }, { id: "big", label: "รูปใหญ่", photo: true }, { id: "screen", label: "Rose OS", photo: true }, { id: "album", label: "รวมรูป" }], SIZES = [["story", "สตอรี่"], ["post", "โพสต์"]];
const SLOT = (c, w, h) => slab(c, w, h, "#ffd8e4", 5), PICK = (c, w, h) => panel(c, w, h, "#b8275c", "", 4), KEEP = ["เซฟ", "กำลังเซฟ", "เซฟแล้ว"], SEND = ["แชร์", "กำลังเตรียม", "คัดลอกแล้ว"];
const KIND = (c, w, h, on) => { if (on) { slab(c, w, h, "#e23a72", 5); slab({ set fillStyle(v) { c.fillStyle = v; }, fillRect: (x, y, p, q) => c.fillRect(x + 2, y + 2, p, q) }, w - 4, h - 4, "#fff", 4); } else slab(c, w, h, "#ffe9f0", 5); };
/** A small drawing of each kind of picture. */
const LOOKS = {
  card(c) { blob(c, 6, 1, 20, 26, 3, K); blob(c, 7, 2, 18, 24, 2, "#ffd56e"); box(c, 9, 4, 14, 20, K); box(c, 10, 5, 12, 18, "#ff9dbd"); const r = rose(5); c.drawImage(r, 16 - (r.width >> 1), 13 - (r.height >> 1)); },
  big(c) { blob(c, 5, 1, 22, 26, 2, K); box(c, 6, 2, 20, 24, "#a9d6f8"); blob(c, 11, 6, 10, 10, 5, "#fff"); blob(c, 8, 15, 16, 14, 6, "#fff"); box(c, 5, 21, 22, 5, "#e23a72"); box(c, 5, 26, 22, 1, K); box(c, 9, 23, 14, 1, "#fff"); },
  screen(c) { blob(c, 2, 2, 28, 20, 4, K); blob(c, 3, 3, 26, 18, 3, "#ffa9c4"); box(c, 6, 6, 20, 11, K); box(c, 7, 7, 18, 9, "#fff"); heart(c, 13, 9); box(c, 13, 22, 6, 2, K); blob(c, 8, 24, 16, 4, 2, K); box(c, 10, 25, 12, 1, "#ffc4d6"); },
  album(c) { blob(c, 3, 1, 26, 27, 2, K); box(c, 4, 2, 24, 25, "#fff"); [["#ffa9c4", 6, 4], ["#ffe08a", 17, 4], ["#a9d6f8", 6, 15], ["#b9e2c4", 17, 15]].forEach(([f, x, y]) => box(c, x, y, 9, 10, f)); },
};
const LOOK = (c, w, h, id) => LOOKS[id](c), TICK = (c, w, h) => { blob(c, 0, 0, w, h, 5, "#fff"); blob(c, 1, 1, w - 2, h - 2, 4, "#e23a72"); c.translate(1, 2); mark(c, w - 2, h - 2, "check", "#fff"); };
let kept = { style: "card", size: "story", i: null }; // the choices stay while the page is open

/** One of a few, with a ground that slides to the chosen one. */
const Seg = ({ name, list, now, onPick }) => <div className="seg" role="group" aria-label={name} style={{ "--at": list.findIndex(([id]) => id === now), "--of": list.length }}><Px draw={SLOT} /><i className="slide"><Px draw={PICK} /></i>{list.map(([id, t]) => <button key={id} aria-pressed={now === id} onClick={() => onPick(id)}>{t}</button>)}</div>;

/** The one window to share from: the picture as it will be, then its kind, its photo, and one large button. */
export default function SaveDialog({ os, onClose }) {
  const all = cardOf(os.card) ? STYLES : STYLES.slice(1), [v, setV] = useState(() => (all.some((s) => s.id === kept.style) ? kept : { ...kept, style: "big" })), [own, setOwn] = useState(null), [bad, setBad] = useState("");
  const deck = useRef(null), views = useRef({}), pull = useRef(null), row = useRef(null);
  const pics = useMemo(() => [...(own ? [{ img: own, at: [0.5, 0.42, 1], mine: true }] : []), ...PORTRAITS], [own]), i = v.i === "mine" ? 0 : (v.i ?? os.face % PORTRAITS.length) + (own ? 1 : 0), pic = pics[i] || pics[0], kind = all.find((s) => s.id === v.style);
  const got = held(os).map((e) => e.id).join(), look = [v.size, os.name, os.card, got].join("/"), job = [v.style, look, kind.photo && pic.img].join("/"), at = all.indexOf(kind);
  const send = useSend(job, `rose-2026-${v.style}-${v.size}`, () => make({ style: v.style, size: v.size, pic, os }), deck), set = (p) => { send.clear(); setV((o) => ({ ...o, ...p })); };
  useEffect(() => { kept = v; }, [v]);
  useEffect(() => { let on = true; loadMine("share").then((b) => { if (on && b) setOwn(URL.createObjectURL(b)); }); return () => { on = false; }; }, []);
  useEffect(() => () => { if (own) URL.revokeObjectURL(own); }, [own]);
  // the chosen picture is drawn first and the others after it, a little smaller than the one that goes out
  useEffect(() => {
    let on = true; const t = setTimeout(async () => { for (const s of [...all].sort((a, b) => (b.id === v.style) - (a.id === v.style))) { const el = views.current[s.id], id = [look, s.photo && pic.img].join(); if (!el || el.dataset.id === id) continue; try { const cv = await make({ style: s.id, size: v.size, pic, os, scale: 4 / 3 }); if (!on) return; el.width = cv.width; el.height = cv.height; el.getContext("2d").drawImage(cv, 0, 0); el.dataset.id = id; el.classList.add("in"); } catch (e) { console.warn(e); } } }, 60);
    return () => { on = false; clearTimeout(t); };
  }, [look, pic.img]); // eslint-disable-line react-hooks/exhaustive-deps -- these two hold everything the pictures depend on
  useEffect(() => { const b = row.current?.querySelector('[aria-pressed="true"]'); if (b) row.current.scrollTo({ left: b.parentElement.offsetLeft - row.current.clientWidth / 2 + 32, behavior: "smooth" }); }, [i, v.style]);

  const step = (d) => { const n = Math.min(all.length - 1, Math.max(0, at + d)); if (n !== at) set({ style: all[n].id }); }, drag = (x) => deck.current.style.setProperty("--drag", `${x}px`);
  const down = (e) => { pull.current = { x: e.clientX, d: 0 }; }, move = (e) => { const p = pull.current; if (!p) return; p.d = e.clientX - p.x; if (Math.abs(p.d) < 6) return; if (!p.on) { p.on = true; deck.current.classList.add("held3"); deck.current.setPointerCapture(e.pointerId); } drag(p.d * 0.45); };
  const up = () => { const p = pull.current; pull.current = null; if (!p) return; deck.current.classList.remove("held3"); drag(0); if (p.on && Math.abs(p.d) > 44) step(p.d < 0 ? 1 : -1); };
  const choose = async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; setBad(""); try { const { blob: b } = await keepMine("share", f); setOwn(URL.createObjectURL(b)); set({ i: "mine" }); const r = deck.current.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height * 0.5, { n: 14, hearts: 10, speed: 480 }); } catch { setBad("เปิดรูปนี้ไม่ได้ ลองเลือกรูปอื่น"); } };
  const now = (id) => (send.busy === id ? 1 : send.did === id ? 2 : 0);
  return (
    <Dialog name="แชร์ภาพ" onClose={onClose} className="save">
      <div className="top3"><h2>แชร์ภาพ</h2><Seg name="ขนาดภาพ" list={SIZES} now={v.size} onPick={(size) => set({ size })} /></div>
      <div className={`deck ${v.size}${send.did ? " joy" : ""}`} ref={deck} data-ready={send.ready} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {all.map((s, n) => <div key={s.id} className="leaf" data-style={s.id} aria-hidden={n !== at} style={{ "--off": Math.sign(n - at) }}><span className="sheet"><canvas ref={(el) => { views.current[s.id] = el; }} role="img" aria-label={`ตัวอย่างแบบ${s.label}`} /></span></div>)}
        {send.told && <p className="told" role="status" key={send.told}>{send.told}</p>}
      </div>
      <div className="opts">
        <div className="kinds" role="group" aria-label="แบบภาพ">{all.map((s) => <button key={s.id} aria-pressed={s.id === v.style} onClick={() => set({ style: s.id })}><Px draw={KIND} args={[s.id === v.style]} /><Px draw={LOOK} args={[s.id]} w={32} h={29} /><span>{s.label}</span></button>)}</div>
        <div className={`more3${kind.photo ? " on" : ""}`} inert={!kind.photo}><div><p>เลือกรูป</p><div className="tiles strip" ref={row}>
          <label className="add"><Px draw={TILE} /><input type="file" accept="image/*" aria-label={own ? "เปลี่ยนรูปจากเครื่อง" : "เพิ่มรูปจากเครื่อง"} onChange={choose} /><Px draw={SIGN} args={["cam", K]} w={13} h={11} /><span>{own ? "เปลี่ยนรูป" : "เพิ่มรูป"}</span></label>
          {pics.map((p, n) => <span key={p.img} className="tile"><button aria-label={p.mine ? "รูปของฉัน" : `รูปโรส ${n + (own ? 0 : 1)}`} aria-pressed={p === pic} onClick={() => set({ i: p.mine ? "mine" : n - (own ? 1 : 0) })}><Pic pic={p} src={p.mine ? p.img : small(p.img)} /></button>{p === pic && <Px draw={TICK} w={13} h={13} />}</span>)}</div>{bad && <p className="bad" role="alert">{bad}</p>}</div></div>
      </div>
      <div className="act"><Btn disabled={!!send.busy} onClick={() => send.out(false)}><Signed sign="save" words={KEEP} now={now("save")} /></Btn><Btn kind="hot" className="go" disabled={!!send.busy} onClick={() => send.out(true)}><Signed sign="send" tint="#fff" words={SEND} now={now("share")} /></Btn></div>
      {send.shown && <Keep src={send.shown} onBack={send.close} />}
    </Dialog>
  );
}
