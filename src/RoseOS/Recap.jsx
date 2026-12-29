import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { brief, picture } from "./data.js";
import { mark, slab } from "./draw.js";
import { back, CARD, claim, front, letters, TIERS } from "./cards.js";
import { burst, shower } from "./fx.js";
import { heart as love } from "./kit.js";
import { Btn, Icon, Pic, Px, Signed, Thing } from "./parts.jsx";
import { doodle, lamps, machine, paper } from "./booth.js";
import { fill, glass, hearts, lace, lid, shine, table } from "./jar.js";
import { Pile } from "./pile.js";
import { rose } from "./pixels.js";
import { crowd, friend, ROOM, stick } from "./bunnies.js";
import { board, curtain, dots, flap, inside, park, pocket, post, sheet2, valance } from "./props.js";
import { basket, cloud, float, strings } from "./balloons.js";
import { best, busiest, cast, LOOK, MONTHS, places, scenes, soonest, STARS, stay } from "./plot.js";
import { make } from "./print.js";
import { Scale, spot, useScale } from "./stage.js";
import "./recap.css";

const CALM = matchMedia("(prefers-reduced-motion: reduce)");
const MARK = (c, w, h, name, tint) => mark(c, w, h, name, tint), ROSE = (c, w) => { const r = rose((w - 5) / 2); c.drawImage(r, 0, 0); };
const LOVE = (c) => love(c, 0, 0, "#fff6ee"), who = (os) => os.name.trim(), later = (s) => ({ animationDelay: `${s}s` });

/** A small sign to press, without a box, so that it stays quiet on a photo. */
const Mini = ({ name, tint, className = "", ...rest }) => <button className={`mini ${className}`} {...rest}><Px draw={MARK} args={[name, tint]} w={9} h={9} /></button>;
/** A photo that runs out into the colour of the scene: downwards on a phone, to the left on a computer. */
const Scene = ({ pic, up = 0.1, slow, alt = "โรส BNK48" }) => <div className="photo"><Pic pic={{ img: pic.img, at: [pic.at[0], pic.at[1], pic.near || 1, 0, up] }} alt={alt} className={slow ? "far" : "near"} /><i className="veil" /></div>;

// the outline of the pixel heart, seven by six
const HEART = [[1, 0], [3, 0], [3, 1], [4, 1], [4, 0], [6, 0], [6, 1], [7, 1], [7, 3], [6, 3], [6, 4], [5, 4], [5, 5], [4, 5], [4, 6], [3, 6], [3, 5], [2, 5], [2, 4], [1, 4], [1, 3], [0, 3], [0, 1], [1, 1]];
const heart = (s, x, y) => `polygon(${HEART.map(([a, b]) => `${x + (a - 3.5) * s}px ${y + (b - 2.4) * s}px`).join()})`;

/** The opening: a heart beats twice on pink and opens onto Rose. */
function Cover({ os, W, H }) {
  const k = useScale(), hole = useRef(null);
  useLayoutEffect(() => {
    if (CALM.matches) return undefined; const x = W * k * 0.5, y = H * k * 0.33, u = k * 15, s = (m) => ({ clipPath: heart(u * m, x, y) });
    const a = hole.current.animate([{ ...s(0), easing: "cubic-bezier(.3,1.6,.5,1)" }, { ...s(1), offset: 0.2 }, { ...s(1), offset: 0.34 }, { ...s(1.14), offset: 0.4 }, { ...s(1), offset: 0.47 }, { ...s(1.14), offset: 0.53 }, { ...s(1), offset: 0.6, easing: "cubic-bezier(.6,0,.7,.2)" }, s((Math.max(W, H) * k * 1.2) / u)], { duration: 2300, fill: "backwards" }); return () => a.cancel();
  }, [W, H, k]);
  return (
    <>
      <i className="cloth" /><div className="opens" ref={hole}><Scene pic={STARS.cover} up={0.21} /></div>
      <div className="say2"><p className="mega" aria-label="ROSE"><b style={later(1.7)}>R</b><b style={later(1.78)}><i className="bloom2"><Px draw={ROSE} w={31} h={31} /></i></b><b style={later(1.86)}>S</b><b style={later(1.94)}>E</b></p><p className="mega small" style={later(2.05)}>RECAP 2026</p><p className="line2" style={later(2.2)}>{who(os) ? <><span>ปีนี้ของ {who(os)}</span> <span>กับโรส</span></> : "ปีนี้ของเรากับโรส"}</p></div>
    </>
  );
}

/** How many events: their stickers fall out from behind the photo into a jar, and are counted. A tap shakes the jar. */
function Count({ os, list, W, H }) {
  const k = useScale(), n = list.length, ref = useRef(null), pile = useRef(null), cap = useRef(null), top = Math.round(H * 0.405), w = Math.round(W) - 21, y = top + 82, floor = Math.round(H) - 15, h = floor - y, x = (W - w) / 2, [seen, setSeen] = useState(CALM.matches ? n : 0), [shut, setShut] = useState(CALM.matches);
  useEffect(() => {
    let t; const p = new Pile(ref.current, list.map((e) => e.id), { W, H, k, floor: floor - 4, x0: x + 3, x1: x + w - 3, from: top - 26, s: fill(n, w - 6, h - 20), calm: CALM.matches, met: (i) => { setSeen(i); if (i === n) t = setTimeout(() => setShut(true), 650); } }); pile.current = p; return () => { p.stop(); clearTimeout(t); };
  }, [list, n, W, H, k, floor, top, w, h, x]);
  const move = (e) => { if (e.pointerType !== "mouse") return; const r = ref.current.getBoundingClientRect(); pile.current.poke([(e.clientX - r.left) / k, (e.clientY - r.top) / k]); };
  const shake = (e) => { const b = e.currentTarget.getBoundingClientRect(); pile.current.hop(); burst(b.left + b.width / 2, b.top + 14, { n: 6, hearts: 7, speed: 300 }); if (!CALM.matches) cap.current?.animate([{ translate: "0 0" }, { translate: `0 ${-20 * k}px`, rotate: "-7deg", easing: "cubic-bezier(.5,0,.8,.4)" }, { translate: "0 0", rotate: "0deg", easing: "ease-out" }, { translate: `0 ${-4 * k}px` }, { translate: "0 0" }], { duration: 720, easing: "cubic-bezier(.2,.7,.4,1)" }); };
  return (
    <div className="fill" onPointerMove={move} onPointerLeave={() => pile.current.poke(null)}>
      <Px draw={hearts} /><i className="desk" style={{ top: (floor - 5) * k }}><Px draw={table} /></i>
      <i className="jar" style={spot(k, [x, y, w, h])}><Px draw={glass} w={w} h={h} pad={4} /></i><canvas className="heap" ref={ref} aria-hidden="true" />
      <div className="top2" style={{ height: top * k }}><Pic pic={STARS.count} alt="โรส BNK48" className="near" /><i className="veil2" /></div><i className="lace" style={spot(k, [0, top - 1, Math.ceil(W), 12])}><Px draw={lace} w={Math.ceil(W)} h={12} /></i>
      <button className={`jar front grab${shut ? " shut" : ""}`} style={spot(k, [x, y, w, h])} aria-label="เขย่าโหลสติกเกอร์" onClick={shake}><Px draw={shine} w={w} h={h} />{shut && <i className="lid" ref={cap} style={spot(k, [4, -11, w - 8, 21])}><Px draw={lid} w={w - 8} h={21} /></i>}</button>
      <div className="say2" style={{ top: (top + 17) * k }}><h2><span>ปีนี้ {who(os)}</span><br /><span>ไปหาโรสมา <b key={seen} className="tick">{seen}</b> งาน</span></h2></div>
    </div>
  );
}

/** The first event of the year, out of a photo booth: the print glides down, its photos appear one after the other, and then it rests. */
const FOOT = 20;
function First({ list, cast: { first }, W, H }) {
  const k = useScale(), e = list[0], n = first.length, [snap, setSnap] = useState(CALM.matches ? 9 : 0), up = Math.round(62 / k) + 12, h = Math.min(262, Math.round(H - up - (e.name.length > 18 ? 95 : 74))), w = Math.min(164, Math.round(W) - 30), inner = h - 7 - FOOT - 5, done = snap > n;
  useEffect(() => { if (CALM.matches) return undefined; const t = Array.from({ length: n + 1 }, (_, i) => setTimeout(() => setSnap(i + 1), 1050 + i * 420)); return () => t.forEach(clearTimeout); }, [n]);
  const half = (w - 12 - 4) / 2, row = (inner - 4) / 2, cells = n > 2 ? [[0, 0, half, row], [half + 4, 0, half, row], [0, row + 4, half, row]] : n > 1 ? [[0, 0, half, inner], [half + 4, 0, half, inner * 0.58]] : [[0, 0, w - 12, inner]], last = n > 2 ? [half + 4, row + 4, half, row] : [half + 4, inner * 0.58 + 4, half, inner * 0.42 - 4], z = n > 1 ? Math.min(last[2], last[3]) / 43 : 1.5;
  return (
    <>
      <i className="paper0" /><div className="tray" style={{ top: (up - 3) * k }}>
        <div className="print" style={{ width: w * k, height: h * k }}><Px draw={paper} args={[FOOT]} w={w} h={h} />
          <span className="cells">{first.map((p, i) => <span key={p.img} className={`cell${snap > i ? " on" : ""}`} style={spot(k, cells[i])}><Pic pic={{ ...p, at: [p.at[0], p.at[1], 1, 0, n > 1 ? 0.05 : 0.08] }} alt={i ? "" : `โรสในงาน ${e.name}`} />{done && <i className="pen" style={later(i * 0.14)}><Px draw={doodle} args={[i]} /></i>}</span>)}
            {n > 1 && <span className="cell seat" style={spot(k, last)} />}{done && <i className="slap" style={spot(k, n > 1 ? [last[0] + last[2] / 2 - 20 * z, last[1] + last[3] / 2 - 20 * z, 40 * z, 40 * z] : [w - 12 - 46, inner - 48, 60, 60])}><Thing id={e.id} cut s={z} /></i>}</span>
          <span className="date3"><b>ROSE 2026</b><span>{e.date}</span></span></div></div>
      <i className="box2" style={{ height: up * k }}><Px draw={machine} w={Math.ceil(W)} h={up} /><i className="lamps" style={spot(k, [0, up - 15, Math.ceil(W), 8])}><Px draw={lamps} w={Math.ceil(W)} h={8} /></i></i>
      <div className="say2"><p className="pre">{list.length > 1 ? "งานแรกของปี" : "งานที่ได้เจอกัน"}</p><h2>{e.name}</h2><p>ที่{/^[A-Za-z]/.test(e.place) ? " " : ""}{e.place}</p></div>
    </>
  );
}

const AHEAD = [0, 0, 0];
/** A bunny at its place in the drawing: x is its middle, y the ground. It moves with every frame, and a tap makes it hop. */
function Friend({ kind, x, y, look = AHEAD }) {
  const k = useScale(), ref = useRef(null), aim = useRef(look), [w, h, ox, oy] = ROOM[kind]; useEffect(() => { aim.current = look; }, [look]);
  useLayoutEffect(() => {
    const cv = ref.current.firstChild, m = Math.max(1, Math.ceil(k * (devicePixelRatio || 1) - 0.02)), c = cv.getContext("2d"), at = [0, 0]; cv.width = w * m; cv.height = h * m; c.scale(m, m); let raf = 0, from = 0;
    const step = (now) => { from ||= now; for (const i of [0, 1]) at[i] += (aim.current[i] - at[i]) * 0.12; friend(c, kind, (now - from) / 1000, [Math.round(at[0] * 2) / 2, Math.round(at[1] * 2) / 2, aim.current[2]]); raf = requestAnimationFrame(step); };
    if (CALM.matches) friend(c, kind, 1.2, AHEAD); else raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [k, kind, w, h]);
  const hop = () => { const b = ref.current.getBoundingClientRect(); burst(b.left + b.width / 2, b.top + b.height * 0.35, { n: 0, hearts: 7, speed: 260 }); if (!CALM.matches) ref.current.animate([{ translate: "0 0" }, { translate: `0 ${-9 * k}px`, easing: "ease-in" }, { translate: "0 0" }, { translate: `0 ${-4 * k}px`, easing: "ease-in" }, { translate: "0 0" }], { duration: 620, easing: "ease-out" }); };
  return <button className="friend" tabIndex={-1} aria-label="ทักทายกระต่าย" ref={ref} style={spot(k, [Math.round(x - ox), Math.round(y - oy), w, h])} onClick={hop}><canvas aria-hidden="true" /></button>;
}

/** A day that was special for Rose, and the fan has ticked it. The first one comes in a letter. */
function Letter({ cast: c, W, H }) {
  const { e, head, more, pic } = c.moment[0], k = useScale(), ref = useRef(null), w = Math.round(W) - 24, h = 118, y = Math.round(H) - h - 13, top = Math.round(62 / k) + 5, cw = w - 26, ch = y + 44 - top;
  const hop = (ev) => { const b = ev.currentTarget.getBoundingClientRect(); burst(b.left + b.width / 2, b.top + 10, { n: 8, hearts: 12, speed: 460 }); if (!CALM.matches) ref.current.animate([{ translate: "0 0" }, { translate: `0 ${-7 * k}px`, rotate: "1.5deg" }, { translate: "0 0", rotate: "0deg" }], { duration: 460, easing: "cubic-bezier(.3,1.5,.5,1)" }); };
  return (
    <div className="fill"><Px draw={dots} args={["#ffd3de"]} />
      <div className="mail"><i className="flap open3" style={spot(k, [12, y - 46, w, 47])}><Px draw={flap} args={[true]} w={w} h={47} /></i><i className="at3" style={spot(k, [12, y, w, h])}><Px draw={inside} w={w} h={h} /></i></div>
      <div className="slot3" style={{ height: (y + h - 6) * k }}><div className="note3" ref={ref} style={spot(k, [25, top, cw, ch])}><Px draw={sheet2} w={cw} h={ch} /><span className="osp" style={spot(k, [5, 5, cw - 10, ch - 10])}><Pic pic={{ img: pic.img, at: [pic.at[0], pic.at[1], 1, 0, 0.12] }} alt={`โรสในงาน ${e.name}`} /></span></div></div>
      <button className="mail grab" style={spot(k, [12, y, w, h])} aria-label="ส่งหัวใจ" onClick={hop}><Px draw={pocket} args={[24]} w={w} h={h} /><i className="flap shut3" style={spot(k, [0, 0, w, 62])}><Px draw={flap} args={[false]} w={w} h={62} /></i><i className="seal3" style={spot(k, [w / 2 - 24, 0, 48, 48])}><Thing id={e.id} cut s={1.2} /></i></button>
      <div className="say2" style={{ top: (y + 45) * k, height: (h - 49) * k }}><p className="pre">วันพิเศษที่ได้เจอกัน</p><h2>{head}</h2><p>{more}</p></div>
    </div>
  );
}
/** The second one is on a stage: the curtain opens, and the bunnies in front wave their light sticks. */
const CROWD = [[-15, 4], [37, -1], [89, 3], [141, -2]], TINTS = ["#ff8fb4", "#ffe08a", "#ff8fb4", "#a4d6fb", "#ff8fb4"];
function Stage({ cast: c, W, H }) {
  const { e, head, more, pic } = c.moment[1], k = useScale(), [loud, setLoud] = useState(0), wide = Math.ceil(W), up = Math.round(62 / k) + 16, base = Math.round(H) - 142, half = Math.ceil(W / 2);
  const cheer = (ev) => { const b = ev.currentTarget.getBoundingClientRect(); burst(b.left + b.width / 2, b.top + 20, { n: 14, hearts: 14, speed: 520 }); setLoud(loud + 1); };
  return (
    <div className="fill"><span className="osp screen" style={spot(k, [12, up - 14, wide - 24, base - up + 14])}><Pic pic={{ img: pic.img, at: [pic.at[0], pic.at[1], 1, 0, 0.03] }} alt={`โรสในงาน ${e.name}`} className="near" /></span><i className="beam" style={{ height: base * k }} /><i className="beam two" style={{ height: base * k }} />
      {[0, 1].map((i) => <i key={i} className={`drape${i ? " two" : ""}`} style={spot(k, [i ? wide - half : 0, 0, half, base])}><Px draw={curtain} w={half} h={base} /></i>)}<i className="at3 pelmet" style={spot(k, [0, 0, wide, up])}><Px draw={valance} w={wide} h={up} /></i>
      <i className="at3" style={spot(k, [0, base, wide, 160])}><Px draw={board} w={wide} h={160} /></i><i className="slap star3" style={{ ...spot(k, [wide - 66, base - 48, 56, 56]), ...later(1.5) }}><Thing id={e.id} cut s={1.4} /></i>
      <div className="say2" style={{ top: (base + 13) * k }}><p className="pre">วันพิเศษที่ได้เจอกัน</p><h2>{head}</h2><p>{more}</p></div>
      <button className={`fans grab${loud % 2 ? " loud" : loud ? " loud b" : ""}`} aria-label="โบกแท่งไฟเชียร์โรส" style={spot(k, [0, Math.round(H) - 56, wide, 56])} onClick={cheer}>{CROWD.map(([x, y], i) => <i key={x} style={{ ...spot(k, [x * (wide / 206), 2 + y, 64, 80]), animationDelay: `${-i * 0.23}s` }}><i className="stick" style={{ ...spot(k, [49, -8, 18, 36]), animationDelay: `${-i * 0.11}s` }}><Px draw={stick} args={[TINTS[i]]} w={18} h={36} /></i><Px draw={crowd} args={[i]} w={64} h={80} /></i>)}</button>
    </div>
  );
}

/** The two events that followed each other the fastest. */
function Soon({ list, cast: c }) {
  const { a, b, gap } = soonest(list);
  return <><div className="prints">{[a, b].map((e, i) => <figure key={e.id} style={later(0.4 + i * 0.9)}><Pic pic={c.soon[i]} alt={`โรสในงาน ${e.name}`} /><figcaption>{brief(e.date)}</figcaption><i className="slap" style={later(0.9 + i * 0.9)}><Thing id={e.id} cut /></i></figure>)}<i className="hops">{[0, 1, 2].map((i) => <i key={i} style={later(0.9 + i * 0.14)}><Px draw={LOVE} w={7} h={6} /></i>)}</i></div>
    <div className="say2"><h2>{gap <= 0 ? <><span>วันเดียวกัน</span> <span>ได้เจอกันถึง 2 งาน</span></> : gap === 1 ? <><span>วันรุ่งขึ้น</span><span>ก็ได้เจอกันอีก</span></> : <><span>ห่างกันแค่ {gap} วัน</span> <span>ก็ได้เจอกันอีก</span></>}</h2><p><span>{a.short}</span> <span>แล้วต่อด้วย {b.short}</span></p></div></>;
}

/** A mask of big pixels, for a photo in a shape. */
const shape = (n, m, test) => { const d = []; for (let y = 0; y < m; y++) { let x0 = -1; for (let x = 0; x <= n; x++) { const on = x < n && test(x + 0.5, y + 0.5); if (on && x0 < 0) x0 = x; if (!on && x0 >= 0) { d.push(`M${x0} ${y}h${x - x0}v1.02h${x0 - x}z`); x0 = -1; } } } return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${m}" preserveAspectRatio="none"><path d="${d.join("")}"/></svg>`)}")`; };
const PUFFS = [[8.5, 21, 7.5], [16, 12.5, 10], [28, 11.5, 11], [37, 19, 8], [21, 22, 7.5], [30, 22, 7.5]], CLOUD = shape(46, 30, (x, y) => PUFFS.some(([a, b, q]) => (x - a) ** 2 + (y - b) ** 2 <= q * q));

/** Signs that point to the places where they met. */
const SIGN = (c, w, h, left, fill) => { for (let y = 0; y < h; y++) { const p = Math.round(Math.abs(y - (h - 1) / 2) * 0.62), [x, n] = left ? [p, w - p] : [0, w - p], edge = y === 0 || y === h - 1; c.fillStyle = "#a81d52"; c.fillRect(x, y, n, 1); if (!edge) { c.fillStyle = y > h - 4 ? "#ffd0df" : fill; c.fillRect(x + 1, y, n - 2, 1); } } };
function Place({ list, cast: c, W, H }) {
  const k = useScale(), all = places(list), top = all[0], often = top.events.length > 1, sky = Math.round(62 / k) + 1, cw = Math.round(W) - 14, ch = Math.round(Math.min(cw * 0.66, H * 0.3)), text = sky + ch + 7, first = text + (often ? 44 : 25) + 9, w = W - 22, h = 24, step = 28, show = all.slice(0, Math.max(1, Math.floor((H - 52 - first) / step))), rest = all.length - show.length;
  return (
    <div className="fill"><i className="at3" style={spot(k, [0, Math.round(H) - 104, Math.ceil(W), 104])}><Px draw={park} w={Math.ceil(W)} h={104} /></i><i className="at3" style={spot(k, [Math.round(W / 2) - 12, first - 4, 24, Math.round(H - first) - 8])}><Px draw={post} w={24} h={Math.round(H - first) - 8} /></i>
      <div className="puff" style={spot(k, [7, sky, cw, ch])}><div className="bob3"><div style={{ maskImage: CLOUD, WebkitMaskImage: CLOUD }}><Pic pic={{ img: c.place.img, at: [c.place.at[0], c.place.at[1], 1, 0, 0.02] }} alt="โรส BNK48" /></div></div></div>
      <div className="say2" style={{ top: text * k }}><h2>{often ? <><span>เจอกันบ่อยที่</span> <span>{top.place}</span></> : <span>ไปเจอโรสมา {all.length} ที่</span>}</h2></div>
      <div className="signs" style={spot(k, [11, first, w, H - first])}>{show.map(({ place, events }, i) => { const few = events.slice(0, 4), bw = Math.min(w - 6, 158), left = i % 2; return <div key={place} className={left ? "left" : ""} style={{ ...spot(k, [left ? 0 : w - bw, i * step, bw, h]), ...later(0.7 + i * 0.16) }}><Px draw={SIGN} args={[Boolean(left), i ? "#fff" : "#ffe9a8"]} w={bw} h={h} /><b>{place}</b><span style={{ width: (few.length * 14 + 8) * k }}>{few.map((e, j) => <i key={e.id} style={spot(k, [j * 14, -0.5, 24, 24])}><Thing id={e.id} cut s={0.6} /></i>)}</span></div>; })}</div>
      {rest > 0 && <p className="rest" style={{ bottom: 23 * k }}>และอีก {rest} ที่</p>}
    </div>
  );
}

/** The month with the most events: its photos pop up one after the other, as windows of Rose OS. */
const WIN = (c, w, h, bar) => { slab(c, w, h, "#a81d52", 3); slab({ set fillStyle(v) { c.fillStyle = v; }, fillRect: (x, y, p, q) => c.fillRect(x + 1, y + 1, p, q) }, w - 2, h - 2, "#fff", 2); c.fillStyle = bar; c.fillRect(2, 2, w - 4, 11); c.fillStyle = "#a81d52"; c.fillRect(1, 13, w - 2, 1); [0, 1, 2].forEach((i) => { c.fillStyle = "#a81d52"; c.fillRect(w - 10 - i * 8, 4, 6, 6); c.fillStyle = ["#fff", "#ffe9a8", "#cdeedd"][i]; c.fillRect(w - 9 - i * 8, 5, 4, 4); }); };
const Win = ({ box, bar = "#ff9dbd", title, wait, children, className = "" }) => { const k = useScale(); return <div className={`osw ${className}`} style={{ ...spot(k, box), ...later(wait) }}><Px draw={WIN} args={[bar]} w={box[2]} h={box[3]} /><b className="osb">{title}</b>{children}</div>; };
const WAYS = [[[0, 0], [1, 1]], [[0, 0], [1, 0.42], [0, 1]], [[0, 0], [1, 0.14], [0, 0.88], [1, 1]]], BARS = ["#ff9dbd", "#a9dcc3", "#c9b6f5", "#9fd0f5"];
function Month({ list, W, H }) {
  const k = useScale(), { month, n, events, alone } = busiest(list), show = events.slice(0, 4), way = WAYS[show.length - 2], m = show.length;
  const area = [7, 36, W - 14, H - 149], w = [122, 106, 98][m - 2], h = Math.round(area[3] * [0.6, 0.5, 0.52][m - 2]), card = [13, H - 95, W - 26, 82];
  return (
    <div className="osd">
      {show.map((e, i) => { const box = [Math.round(area[0] + (area[2] - w) * way[i][0]), Math.round(area[1] + (area[3] - h) * way[i][1]), w, h]; return <Win key={e.id} box={box} bar={BARS[i]} title={brief(e.date)} wait={0.6 + i * 0.42}><span className="osp" style={spot(k, [3, 16, w - 6, h - 19])}><Pic pic={best(e)} alt={`โรสในงาน ${e.name}`} /></span><i className="slap" style={{ ...spot(k, [w - 32, h - 31, 38, 38]), ...later(1 + i * 0.42) }}><Thing id={e.id} cut s={0.95} /></i></Win>; })}
      <Win className="osm" box={card} bar="#ffd76e" title="ROSE OS" wait={0.5 + m * 0.42}><div><p>{alone ? "เดือนที่ได้เจอกันบ่อยที่สุด" : "เดือนที่ได้เจอกันบ่อย"}</p><h2>{MONTHS[month]}</h2><p>เจอกัน {n} งาน</p></div></Win>
    </div>
  );
}

/** One side of a card, sharp at any size. */
function Side({ one, z }) {
  const ref = useRef(null), k = useScale();
  useEffect(() => { let on = true; const cv = ref.current, m = Math.max(1, Math.ceil(z * k * Math.min(3, devicePixelRatio || 1))); Promise.all([one ? picture(one.img) : null, letters()]).then(([im]) => { if (!on) return; cv.width = CARD[0] * m; cv.height = CARD[1] * m; const c = cv.getContext("2d"); c.scale(m, m); c.imageSmoothingEnabled = false; if (one) front(c, im, one); else back(c); }).catch(() => {}); return () => { on = false; }; }, [one, z, k]);
  return <canvas ref={ref} role={one ? "img" : undefined} aria-label={one ? `การ์ดโรส ${one.tier}` : undefined} aria-hidden={!one} />;
}
/** The fan's Rose card. It lies face down until it is tapped, and turns over by itself after a while. */
function Draw({ H }) {
  const k = useScale(), z = Math.min(1.42, (H - 62 / k - 92) / 168), [one, setOne] = useState(null), [open, setOpen] = useState(false), ref = useRef(null), begun = useRef(false), size = { width: CARD[0] * z * k, height: CARD[1] * z * k }, tier = one && TIERS[one.tier];
  useEffect(() => { picture(claim().img).catch(() => {}); }, []); // ready before it is turned
  const turn = async () => { if (begun.current) return; begun.current = true; const mine = claim(); setOne(mine); await Promise.race([picture(mine.img).catch(() => {}), new Promise((ok) => setTimeout(ok, 2500))]); setTimeout(() => { setOpen(true); const r = ref.current?.getBoundingClientRect(); if (r) setTimeout(() => burst(r.left + r.width / 2, r.top + r.height / 2, { n: 30, hearts: 10, speed: 560 }), 330); }, CALM.matches ? 0 : 820); };
  const act = useRef(turn); useEffect(() => { act.current = turn; }); useEffect(() => { const t = setTimeout(() => act.current(), 4300); return () => clearTimeout(t); }, []);
  return (
    <div className={`draw ${one ? "wake" : ""} ${open ? "open" : ""} t-${one?.tier || "no"}`} style={{ "--glow": tier?.glow || "#fff", "--line": tier?.line }}>
      <i className="rays" /><i className="halo" />
      <button className="flip" ref={ref} style={size} aria-label={open ? `การ์ดโรส ${one.tier}` : "เปิดการ์ดโรส"} onClick={turn}><span className="turn3"><span className="face3"><Side z={z} /></span><span className="face3 up">{one && <Side one={one} z={z} />}<i className="shine" /></span></span></button>
      <div className="say2" key={open ? "b" : "a"}>{open ? <><h2><b className="tier">{one.tier}</b> <span>{tier.name}</span></h2><p>การ์ดใบนี้จะอยู่ในภาพแชร์ของคุณ</p></> : <><h2>การ์ดโรสของคุณ</h2><p><span>แตะเพื่อเปิด</span> <span>ยิ่งไปหลายงาน ยิ่งมีลุ้นใบแรร์</span></p></>}</div>
    </div>
  );
}

/** Every event as a balloon: together they carry the bunny up into the sky. */
const CLOUDS = [[-20, 60, 62, 34], [120, 118, 84, 46], [-34, 205, 78, 58], [132, 262, 60, 38]];
function All({ list, W, H }) {
  const k = useScale(), n = list.length, w = Math.floor(W), h = Math.floor(H - 62 / k - 47), air = useMemo(() => float(n, w, h), [n, w, h]), [seen, setSeen] = useState(CALM.matches ? n + 1 : 0);
  useEffect(() => { if (CALM.matches) return undefined; let i = 0, t; const step = () => { setSeen(++i); if (i <= n) t = setTimeout(step, i === n ? 900 : Math.max(120, Math.min(420, 3400 / n))); }; t = setTimeout(step, 1100); return () => clearTimeout(t); }, [n]);
  const now = seen && seen <= n ? list[seen - 1] : null, z = 40 * air.s, eyes = useMemo(() => { const p = seen && seen <= n && air.spots[seen - 1]; return p ? [Math.max(-3, Math.min(3, (p.x - w / 2) / 18)), -2, 1] : AHEAD; }, [seen, n, air, w]);
  return (
    <div className="all">{CLOUDS.map(([x, y, a, t]) => <i key={x} className="cloud" style={{ ...spot(k, [x, y, a, 26]), animationDuration: `${t}s` }}><Px draw={cloud} w={a} h={26} /></i>)}
      <div className="say3"><h2>ทุกงานที่ได้เจอกัน</h2><p key={now?.id || "end"} className="call">{now ? `${brief(now.date)} ${now.short}` : n > 1 && list[0].date !== list.at(-1).date ? `${brief(list[0].date)} ถึง ${list.at(-1).date.split(" – ").at(-1)}` : list[0].date}</p></div>
      <div className="sky" style={{ width: w * k, height: h * k }}><div className="ride"><Px draw={strings} args={[{ ...air, spots: air.spots.slice(0, seen) }]} w={w} h={h} />
        {list.map((e, i) => { const p = air.spots[i]; return i < seen && <span key={e.id} className="bloom" style={spot(k, [p.x - z / 2, p.y - z / 2, z, z])}><i style={{ animationDelay: `${-(i * 0.7) % 3}s` }}><Thing id={e.id} cut s={air.s} /></i></span>; })}
        <Px draw={basket} args={[air]} w={w} h={h} /><Friend kind="pilot" x={w / 2} y={air.edge} look={eyes} />
      </div></div>
    </div>
  );
}

/** Good-bye: Rose in a pixel heart, and the year turns over. */
const HEARTS = shape(38, 35, (x, y) => { const a = (x / 38 - 0.5) * 2.36, b = 1.24 - (y / 35) * 2.27; return (a * a + b * b - 1) ** 3 - a * a * b ** 3 <= 0; });
const Bye = ({ W, H }) => <><div className="lovely"><div className="beat"><div style={{ maskImage: HEARTS, WebkitMaskImage: HEARTS }}><Pic pic={STARS.bye} alt="โรส BNK48" /></div></div></div><div className="say2"><p className="year" aria-label="2026 ไป 2027"><b>202</b><i><b>6</b><b>7</b></i></p><h2><span>ปีหน้าไปหาโรส</span> <span>กันอีกนะ</span></h2></div><div className="hello"><Friend kind="bye" x={W - 44} y={H - 9} /></div></>;

let made = null;
/** The picture of the last scene, made once and ahead of time, so that it is there when the scene begins. */
const ahead = (os) => { const id = [os.name, os.card, Object.keys(os.got)].join("/"); if (made?.id !== id) { made = { id, cv: make({ style: "card", size: "story", os }) }; made.cv.catch(() => { made = null; }); } return made.cv; };
/** The card to keep. */
function End({ os, onAgain, onMore }) {
  const view = useRef(null), [ready, setReady] = useState(false), [bad, setBad] = useState(false);
  useEffect(() => { let on = true; const t = setTimeout(() => { if (!CALM.matches) shower(34); }, 700); claim(); if (os.card) ahead(os).then((cv) => { if (!on) return; const el = view.current; el.width = cv.width; el.height = cv.height; el.getContext("2d").drawImage(cv, 0, 0); setReady(true); }).catch((e) => { console.warn(e); if (on) setBad(true); }); return () => { on = false; clearTimeout(t); }; }, [os]);
  return (
    <div className="keepit">
      <button className={`mine3${ready ? " in" : ""}`} aria-label="แชร์ภาพนี้" onClick={onMore}><canvas ref={view} role="img" aria-label="การ์ด Recap ของฉัน" data-ready={ready} /></button>
      <div className="does">{bad && <p role="alert">ทำภาพไม่สำเร็จ ลองเปิด Recap อีกครั้ง</p>}<Btn onClick={onAgain}>ดูอีกครั้ง</Btn><Btn kind="hot" onClick={onMore}><Signed sign="send" tint="#fff" words={["แชร์ภาพ"]} now={0} /></Btn></div>
    </div>
  );
}

const Start = ({ onPick }) => <><Scene pic={STARS.count} up={0.02} /><div className="say2 begin"><h2><span>เลือกงานที่เคยไป</span> <span>แล้วมาดู Recap กัน</span></h2><Btn onClick={onPick}>เลือกงาน</Btn></div></>;
const SCENES = { cover: Cover, count: Count, first: First, momentA: Letter, momentB: Stage, month: Month, soon: Soon, place: Place, draw: Draw, all: All, bye: Bye, end: End, start: Start };
const STRIPS = [0, 1, 2, 3, 4, 5, 6, 7], NAMES = { cover: "ปก", count: "จำนวนงาน", first: "งานแรก", momentA: "วันพิเศษ", momentB: "วันพิเศษ", soon: "เจอกันอีกครั้ง", place: "สถานที่", draw: "การ์ดโรส", month: "เดือนที่เจอกันบ่อย", all: "ทุกงาน", bye: "แล้วเจอกัน", end: "การ์ดของฉัน", start: "เริ่ม" };

/** The recap is always as narrow as a phone: the whole screen on a phone, a standing picture in the middle of a larger one. */
function measure() { const X = document.documentElement.clientWidth, Y = innerHeight, framed = X > 560, h = framed ? Math.min(Y - (Y < 520 ? 10 : 32), 940) : Y, w = framed ? Math.round(h * 0.5625) : X, k = w / 195; return { framed, w, h, k, W: 195, H: h / k }; }
function useFrame() { const [s, set] = useState(measure); useEffect(() => { const f = () => set(measure()); addEventListener("resize", f); return () => removeEventListener("resize", f); }, []); return s; }

/** The year as a short story over the whole screen. It plays by itself; tap, swipe or use the arrow keys to move, hold to stop. busy: another window is open on top. */
export default function Recap({ os, list, busy, onClose, onPick, onMore }) {
  const { framed, w, h, k, W, H } = useFrame(), ids = useMemo(() => scenes(list), [list]), parts = useMemo(() => cast(list), [list]), last = ids.length - 1, root = useRef(null), press = useRef(null), moving = useRef(0);
  const [at, setAt] = useState(0), [to, setTo] = useState(0), [auto, setAuto] = useState(!CALM.matches), [held, setHeld] = useState(false), [hidden, setHidden] = useState(document.hidden), [out, setOut] = useState(false), [run, setRun] = useState(0);
  const id = ids[at], look = LOOK[id], next = LOOK[ids[to]], Show = SCENES[id];
  const go = (i) => { if (i < 0 || i > last || i === to || moving.current) return; setTo(i); if (CALM.matches) { setAt(i); return; } moving.current = setTimeout(() => { setAt(i); setRun((r) => r + 1); moving.current = setTimeout(() => { moving.current = 0; }, 120); }, 460); };
  const close = () => { setOut(true); setTimeout(onClose, CALM.matches ? 0 : 260); };
  const act = useRef({}); useEffect(() => { act.current = { go, to, close, busy }; });
  useEffect(() => { const back = document.activeElement; root.current.focus({ preventScroll: true }); return () => { clearTimeout(moving.current); back?.focus?.({ preventScroll: true }); }; }, []);
  useEffect(() => {
    const f = (e) => { const a = act.current; if (a.busy || document.querySelector("dialog[open]")) return; if (e.key === "ArrowRight") a.go(a.to + 1); else if (e.key === "ArrowLeft") a.go(a.to - 1); else if (e.key === "Escape") a.close(); else if (e.key === " " && !e.target.closest?.("button")) { e.preventDefault(); setAuto((v) => !v); } }, see = () => setHidden(document.hidden);
    addEventListener("keydown", f); document.addEventListener("visibilitychange", see); return () => { removeEventListener("keydown", f); document.removeEventListener("visibilitychange", see); };
  }, []);
  // the photos of the scenes that follow are ready before they are needed
  useEffect(() => { [...Object.values(STARS), ...parts.first || [], ...parts.moment.map((m) => m.pic), ...parts.soon || [], parts.place, ...list.length ? busiest(list).events.slice(0, 3).map(best) : []].forEach((p) => p && picture(p.img).catch(() => {})); }, [list, parts]);
  useEffect(() => { if (os.card && at >= last - 2 && last > 1) ahead(os).catch(() => {}); }, [os, at, last]);
  const down = (e) => { const b = e.target.closest("button, a"); if (b && !b.classList.contains("grab")) return; press.current = { x: e.clientX, y: e.clientY, t: performance.now(), on: b }; setHeld(true); }, up = (e) => {
    const p = press.current; press.current = null; setHeld(false); if (!p) return; const x = e.clientX - p.x, y = e.clientY - p.y;
    if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y)) go(to + (x < 0 ? 1 : -1)); else if (!p.on && Math.hypot(x, y) < 12 && performance.now() - p.t < 380 && at !== last) go(to + (e.clientX - e.currentTarget.getBoundingClientRect().left < w * 0.3 ? -1 : 1));
  };
  const still = !auto || held || hidden || busy || at !== to, play = at < last, time = stay(id, list.length);
  return (
    <Scale.Provider value={k}><div className={`recap on-${id}${framed ? " framed" : ""}${H < 352 ? " short" : ""}${h < 520 ? " low" : ""}${out ? " out" : ""}`} ref={root} role="dialog" aria-modal="true" aria-label="Rose Recap 2026" tabIndex={-1} style={{ "--k": `${k}px`, "--bg": look.bg, "--deep": look.deep, "--fg": look.fg, "--ui": next.ui, "--w": `${w}px`, "--h": `${h}px` }} onClick={(e) => { if (e.target === root.current && at !== last) go(to + (e.clientX < innerWidth / 2 ? -1 : 1)); }}>
      <div className="reel" onPointerDown={down} onPointerUp={up} onPointerCancel={() => { press.current = null; setHeld(false); }}>
      <section className="scene" key={`${id}${run}`} aria-label={NAMES[id]} aria-live="polite"><Show os={os} list={list} cast={parts} W={W} H={H} onAgain={() => go(0)} onMore={onMore} onPick={onPick} /></section>
      {run + to > 0 && !CALM.matches && <div className="wipe" key={`w${to}`} aria-hidden="true">{STRIPS.map((i) => <i key={i} style={{ "--i": to < at ? 7 - i : i, background: i % 2 ? next.bg : next.deep }} />)}</div>}
      <header className="top">
        <div className="parts" aria-hidden="true">{ids.map((s, i) => <i key={s} className={i < to ? "done" : ""}>{i === to && <b key={run} className={play ? "" : "whole"} style={{ animationDuration: `${time || 1}s`, animationPlayState: still ? "paused" : "running" }} onAnimationEnd={() => { if (play) go(at + 1); }} />}</i>)}</div>
        <div className="keys"><span className="tag">Rose Recap 2026</span>{play && !CALM.matches && <Mini tint={next.ui} name={auto ? "pause" : "play"} aria-label={auto ? "หยุดเลื่อนเอง" : "ให้เลื่อนเอง"} onClick={() => setAuto(!auto)} />}<Mini tint={next.ui} name="cross" aria-label="ปิด Recap" onClick={close} /></div>
      </header>
      </div>
      {to > 0 && <Icon name="back" className="step l" aria-label="ก่อนหน้า" onClick={() => go(to - 1)} />}{to < last && <Icon name="next" className="step r" aria-label="ถัดไป" onClick={() => go(to + 1)} />}
    </div></Scale.Provider>
  );
}
