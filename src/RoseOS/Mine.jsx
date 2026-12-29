import { useEffect, useState } from "react";
import Bunny from "./Bunny.jsx";
import { brief, HERO, tight, update } from "./data.js";
import { bubble, frame, hole, roses, shelves, showcase, TONES } from "./draw.js";
import { Btn, Pic, Px, SIGN, Thing } from "./parts.jsx";
import { crisp, spot } from "./stage.js";

const FRAME = (c, w, h) => frame(c, w, h, 0, true, TONES[0]), ROSES = (c) => roses(c, 16, 13), SHOP = (c, w, h, plan, pots) => showcase(c, w, h, plan, pots), SAY = (c, w, h, tail) => bubble(c, w, h, tail);
const LEFT = [3, -1], RIGHT = [3, 0], CALM = matchMedia("(prefers-reduced-motion: reduce)");
/** A size at which a line fits into the given width. Thai vowels and tone marks above and below a letter take no room of their own. */
const fit = (s, room, most) => Math.min(most, room / (s.replace(/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/g, "").length * 0.6));

/** The case for n things: how many in a row, their size s, and its height. On a phone it grows only as long as a good part of the screen is left for the photo. */
function stock(n, wide, H) {
  if (wide) return n > 15 ? { cols: 7, s: 0.7, band: 8, foot: 2, h: 149 } : { cols: n > 8 ? 5 : n === 5 || n === 6 ? 3 : 4, s: 1, band: n > 10 ? 8 : 10, foot: n > 10 ? 2 : 6, h: 149 };
  const all = [[4, 1], [5, 1], [6, 0.8], [7, 0.7]].map(([cols, s]) => { const band = cols > 5 ? 9 : 10; return { cols, s, band, foot: 4, h: 21 + Math.max(1, Math.ceil(n / cols)) * (Math.round(36 * s) + band) }; });
  return all.find((a) => H - 152 - a.h >= 92) || all[3];
}

/** The fan's own page: the bunny with a photo of Rose, how many events, and the case with the thing of every event. */
export default function Mine({ os, list, stage, cheer, onPick, onShare, onStart, onPoke, onRecap }) {
  const [shown, setShown] = useState([0]); // the photo on the wall changes by itself; the one before stays below while the next one fades in
  useEffect(() => { if (CALM.matches) return undefined; const t = setInterval(() => { if (!document.hidden && !document.querySelector("dialog, .recap")) setShown(([...a]) => [a.at(-1), (a.at(-1) + 1) % HERO.length]); }, 7000); return () => clearInterval(t); }, []);
  const { wide, k, H } = stage, n = list.length, name = os.name.trim(), { cols, s, band, foot, h: shopH } = stock(n, wide, H), size = crisp(k, s), small = cols > 5;
  const shopW = wide ? 224 : 181, plan = shelves(n, shopW, shopH, { cols, min: wide ? 2 : 1, aw: 17, band, foot, s: size }), bh = wide ? 19 : Math.ceil(44 / k), fh = wide ? 118 : Math.round(Math.min(190, Math.max(84, H - 130 - shopH - bh)));
  const photo = wide ? [23, 74, 166, fh] : [12, 71, 171, fh], say = wide ? [207, 21, 224, 34] : [103, 14, 86, 44], shop = wide ? [207, 67, shopW, shopH] : [7, 71 + fh + bh + 14, shopW, shopH];
  const act = n ? <Btn className="go" onClick={onShare}>แชร์ภาพ</Btn> : <Btn kind="hot" className="go" onClick={onStart}>เลือกงาน</Btn>, row = [photo[0], photo[1] + fh + (wide ? 5 : 6), photo[2], bh], [hx, hy, hw, hh] = hole(photo[2], fh, 0);
  const line = n ? `ไปหาโรสมา ${n} งาน` : "ไปงานไหนมาบ้าง", keep = (e) => { e.preventDefault(); e.currentTarget.querySelector("input").blur(); };
  return (
    <section className="me" aria-label="ของฉัน" style={wide ? undefined : { height: (shop[1] + shopH + 46) * k }}>
      <div className="held" style={spot(k, photo)}>
        <Px draw={FRAME} w={photo[2]} h={fh} pad={4} />
        <span className="face ph" style={spot(k, [hx, hy, hw, hh])}>{shown.map((f) => <Pic key={f} pic={HERO[f]} alt="โรส BNK48" />)}</span>
        <Bunny x={wide ? photo[2] / 2 : 47} y={2} cheer={cheer} home={wide ? LEFT : RIGHT} onPoke={onPoke} />
        <span className="posy" style={spot(k, [-9, fh - 18, 34, 28])}><Px draw={ROSES} w={34} h={28} /></span>
      </div>
      <div className="says" style={spot(k, say)}>
        <Px draw={SAY} args={["l"]} w={say[2]} h={say[3]} pad={10} />
        <form className="who" onSubmit={keep}><label><input value={os.name} maxLength={16} autoComplete="nickname" enterKeyHint="done" aria-label="ชื่อของคุณ" placeholder="ใส่ชื่อของคุณ" onChange={(e) => update({ name: e.target.value })} onBlur={() => name !== os.name && update({ name })} /><Px draw={SIGN} args={["pen", "#d9447a"]} w={11} h={12} /></label></form>
        <h1 className="words" style={{ fontSize: fit(line, wide ? 68 : 74, 8) * k }}>{line}</h1>{wide && act}
      </div>
      <div className="show" style={spot(k, row)}><Btn kind={n ? "hot" : "key"} className="play" onClick={onRecap}><i className="tri" />ดู Recap 2026</Btn>{!wide && act}</div>
      <div className={`shop${small ? " small" : ""}`} style={spot(k, shop)}>
        <Px draw={SHOP} args={[plan, wide ? 4 : 3]} w={shopW} h={shopH} pad={4} />
        {list.map((e, i) => { const p = plan.spots[i], date = small || (!wide && cols > 4) ? brief(e.date) : tight(e.date); return <button key={e.id} className="item" data-item={e.id} aria-label={`${e.name} ${e.date}`} style={{ ...spot(k, [p.x - plan.cell / 2, p.y - 36 * size, plan.cell, 36 * size + band]), "--i": i, "--s": size }} onClick={() => onPick(e)}><i><Thing id={e.id} s={size} /></i><span className={date.length > 12 ? "long" : ""} style={{ height: band * k }}>{date}</span></button>; })}
      </div>
    </section>
  );
}
