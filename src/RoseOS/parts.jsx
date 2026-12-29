import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { picture } from "./data.js";
import { hot, key, mark, panel, slab } from "./draw.js";
import { blob, K } from "./kit.js";
import { photo } from "./paint.js";
import { Scale, useScale } from "./stage.js";
import { thing } from "./things.js";

const NONE = [];
/** A pixel drawing behind or beside words. Without w and h it takes the size of the box around it. pad: room around it for what sticks out. draw(c, w, h, ...args) */
export function Px({ draw, args = NONE, w, h, pad = 0, className = "" }) {
  const ref = useRef(null), k = useScale(), job = JSON.stringify(args);
  useLayoutEffect(() => {
    const cv = ref.current, d = devicePixelRatio || 1, m = Math.max(1, Math.ceil(k * d - 0.02));
    const paint = (W, H) => { cv.width = (W + pad * 2) * m; cv.height = (H + pad * 2) * m; Object.assign(cv.style, { left: `${-pad * k}px`, top: `${-pad * k}px`, width: `${(W + pad * 2) * k}px`, height: `${(H + pad * 2) * k}px` }); const c = cv.getContext("2d"); c.scale(m, m); c.imageSmoothingEnabled = false; c.translate(pad, pad); draw(c, W, H, ...JSON.parse(job)); };
    if (w) { paint(w, h); return undefined; }
    let was = ""; const see = () => { const W = Math.round(cv.parentElement.clientWidth / k), H = Math.round(cv.parentElement.clientHeight / k), now = `${W}/${H}`; if (W && H && now !== was) { was = now; paint(W, H); } };
    see(); const eye = new ResizeObserver(see); eye.observe(cv.parentElement); return () => eye.disconnect();
  }, [draw, job, w, h, pad, k]);
  return <canvas ref={ref} className={`px ${className}`} aria-hidden="true" />;
}

const THING = (c, w, h, id, cut) => c.drawImage(thing(id, cut), 0, 0);
/** The thing of an event, 40 by 40, or smaller with s. */
export const Thing = ({ id, cut = false, s = 1 }) => { const k = useScale(); return <Scale.Provider value={k * s}><Px draw={THING} args={[id, cut]} w={40} h={40} /></Scale.Provider>; };

/** A line that keeps to one row: its letters get smaller when the room is too narrow for them. */
export function Fit({ children, className = "" }) {
  const ref = useRef(null), k = useScale();
  useLayoutEffect(() => { let on = true; const el = ref.current, see = () => { if (!on) return; el.style.fontSize = ""; const over = el.scrollWidth / el.clientWidth; if (over > 1) el.style.fontSize = `${(parseFloat(getComputedStyle(el).fontSize) / over) * 0.985}px`; }; see(); document.fonts.ready.then(see); return () => { on = false; }; }, [children, k]);
  return <span ref={ref} className={`fit ${className}`}>{children}</span>;
}

/** A button with a pixel ground. kind: hot, or a white key. */
export function Btn({ kind = "key", tag = "button", tone, className = "", children, ...rest }) {
  const Tag = tag; return <Tag className={`btn2 ${kind} ${className}`} {...rest}><Px draw={kind === "hot" ? hot : key} args={kind === "hot" ? NONE : [tone?.line || K, tone?.frame[1] || "#ffabc6"]} /><span>{children}</span></Tag>;
}
export const SIGN = (c, w, h, name, tint) => { c.translate(0, 1); mark(c, w, h, name, tint); };
/** The words of a button behind a small sign: what it does, that it is at work, and that it is done. now: 0, 1 or 2. */
export const Signed = ({ sign, tint = K, words, now }) => <i className="with" key={now}><Px draw={SIGN} args={[now === 2 ? "check" : sign, tint]} w={13} h={13} /><span>{words[now]}</span></i>;
const SMALL = (c, w, h, name, line, shade) => { key(c, w, h, line, shade); mark(c, w, h, name, line); };
/** A small key with a sign: back, cross or swap. */
export const Icon = ({ name, tone, tag = "button", className = "", ...rest }) => { const Tag = tag; return <Tag className={`icon ${className}`} {...rest}><Px draw={SMALL} args={[name, tone?.line || K, tone?.frame[1] || "#ffabc6"]} /></Tag>; };

const CALM = matchMedia("(prefers-reduced-motion: reduce)"), SHEET = (c, w, h) => panel(c, w, h, K, "", 8);
/** A window on top of the page. It slides up on a phone, and slides away again before it is taken out. children may be a function that gets the way to close it. */
export function Dialog({ name, onClose, className = "", children }) {
  const k = Math.min(2, useScale()), ref = useRef(null), outside = useRef(false), pull = useRef(null), [out, setOut] = useState(false);
  const leave = useCallback((then) => { setOut(true); setTimeout(() => { onClose(); if (typeof then === "function") then(); }, CALM.matches ? 0 : 230); }, [onClose]);
  useEffect(() => { const d = ref.current; d.showModal(); d.focus(); return () => d.close(); }, []);
  // on a phone the window follows a finger that pulls its top edge down
  const grip = { onPointerDown: (e) => { pull.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }, onPointerMove: (e) => { if (pull.current !== null) ref.current.style.setProperty("--pull", `${Math.max(0, e.clientY - pull.current)}px`); }, onPointerUp: (e) => { const d = e.clientY - (pull.current ?? e.clientY); pull.current = null; if (d > 70) leave(); else ref.current.style.removeProperty("--pull"); }, onPointerCancel: () => { pull.current = null; ref.current.style.removeProperty("--pull"); } };
  return (
    <Scale.Provider value={k}><dialog ref={ref} style={{ "--k": `${k}px` }} tabIndex={-1} className={`win ${className}${out ? " out" : ""}`} aria-label={name} onCancel={(e) => { e.preventDefault(); leave(); }} onPointerDown={(e) => { outside.current = e.target === ref.current; }} onClick={(e) => { if (outside.current && e.target === ref.current) leave(); }}>
      <Px draw={SHEET} /><div className="body"><i className="grip" {...grip} />{typeof children === "function" ? children(leave) : children}</div>
      <Icon name="cross" className="x" aria-label="ปิด" onClick={() => leave()} />
    </dialog></Scale.Provider>
  );
}

/** A photo, drawn sharp for the size it is shown at. pic: { img, at, box, whole }. */
export function Pic({ pic, src = pic.img, alt = "", className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    let im; const cv = ref.current;
    const draw = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!im || !w || !h) return; const d = Math.min(2.5, devicePixelRatio || 1); cv.width = Math.round(w * d); cv.height = Math.round(h * d); photo(cv.getContext("2d"), im, pic, 0, 0, cv.width, cv.height); };
    const watch = new ResizeObserver(draw); watch.observe(cv); picture(src).then((i) => { im = i; draw(); }, () => { /* the pink ground stays when a photo cannot load */ });
    return () => { im = null; watch.disconnect(); };
  }, [src, pic]);
  return <canvas ref={ref} className={`pic ${className}`} role={alt ? "img" : undefined} aria-label={alt || undefined} aria-hidden={!alt} />;
}

/** The empty tile to put a photo in: a dashed edge. */
export const TILE = (c, w, h) => { blob(c, 0, 0, w, h, 3, "#ffe9ef"); c.fillStyle = "#e2547f"; for (let i = 3; i < w - 5; i += 6) { c.fillRect(i, 0, 4, 1); c.fillRect(i, h - 1, 4, 1); } for (let i = 3; i < h - 5; i += 6) { c.fillRect(0, i, 1, 4); c.fillRect(w - 1, i, 1, 4); } };
const NOTE = (c, w, h) => { slab(c, w, h, "#b8275c", 5); slab({ set fillStyle(v) { c.fillStyle = v; }, fillRect: (x, y, p, q) => c.fillRect(x + 1, y + 1, p, q) }, w - 2, h - 2, "#fff", 4); };
/** A question over a window, with a way back. Escape and a tap beside it mean no. */
export function Ask({ title, words, yes, onYes, onNo }) {
  const ref = useRef(null), no = useRef(onNo); useEffect(() => { no.current = onNo; });
  useEffect(() => { const back = document.activeElement, d = ref.current.closest("dialog"), stop = (e) => { e.preventDefault(); e.stopImmediatePropagation(); no.current(); }; ref.current.querySelector("button").focus(); d.addEventListener("cancel", stop, true); return () => { d.removeEventListener("cancel", stop, true); if (back?.isConnected) back.focus({ preventScroll: true }); }; }, []);
  return <div className="ask" ref={ref} role="alertdialog" aria-modal="true" aria-label={title} onClick={(e) => { if (e.target === e.currentTarget) onNo(); }}><div><Px draw={NOTE} /><h3>{title}</h3><p>{words.map((w) => <span key={w}>{w}</span>)}</p><span><Btn onClick={onNo}>ยกเลิก</Btn><Btn kind="hot" onClick={onYes}>{yes}</Btn></span></div></div>;
}

/** For browsers that cannot download: the finished picture, to be held and saved. */
export const Keep = ({ src, onBack }) => <div className="keep"><p>แตะค้างที่ภาพเพื่อบันทึก</p><img src={src} alt="ภาพที่ทำเสร็จแล้ว" /><Btn onClick={onBack}>กลับ</Btn></div>;
