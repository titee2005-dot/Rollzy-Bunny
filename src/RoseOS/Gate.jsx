import { useEffect, useRef, useState } from "react";
import { current, update } from "./data.js";
import { Door } from "./gate.js";
import { fonts } from "./paint.js";

/** The entrance page. ready() tells when the page behind it is built. onOpen runs when the screen has turned white, onGone when the entrance is out of view. */
export default function Gate({ again, ready, onOpen, onGone }) {
  const cv = useRef(null), hole = useRef(null), door = useRef(null), [name, setName] = useState(current().name), [phase, setPhase] = useState("");
  useEffect(() => { const d = new Door(cv.current, hole.current, matchMedia("(prefers-reduced-motion: reduce)").matches); door.current = d; return () => d.stop(); }, []);
  const enter = (e) => {
    e.preventDefault(); if (phase) return;
    document.activeElement?.blur(); update({ name: name.trim() }); setPhase("fly");
    // the pieces of the page load while the entrance is showing; wait for them, but never for long
    Promise.race([Promise.all([fonts(), ready()]), new Promise((r) => setTimeout(r, 1600))]).catch(() => {}).then(() => door.current.go(() => { setPhase("gone"); onOpen(); }, onGone));
  };
  return (
    <section className={`door ${phase}${again ? " again" : ""}`} aria-label="หน้าแรก">
      <canvas ref={cv} aria-hidden="true" />
      <h1 className="logo">ROSE OS<small>2026</small></h1>
      <div className="hole" ref={hole} />
      <p>ปีนี้ไปหาโรสมากี่งานแล้ว</p>
      <form onSubmit={enter}>
        <input className="field" value={name} maxLength={16} autoComplete="nickname" aria-label="ชื่อของคุณ" placeholder="ใส่ชื่อเล่น" onFocus={() => door.current.watchName(true)} onBlur={() => door.current.watchName(false)} onChange={(e) => { setName(e.target.value); door.current.nod(); }} />
        <button className="btn hot">{phase ? "กำลังเปิด" : "เข้าไปเลย"}</button>
      </form>
    </section>
  );
}
