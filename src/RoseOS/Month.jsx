import { fine, small, tight } from "./data.js";
import { frame, hole, lights, like, peg, sign } from "./draw.js";
import { Fit, Pic, Px, Thing } from "./parts.jsx";
import { crisp, spot } from "./stage.js";

const FRAME = (c, w, h, chin, on, tone) => frame(c, w, h, chin, on, tone), CORD = (c, w, h, gap, first, line, part) => lights(c, w, gap, first, line, part), PEG = (c, w, h, line, tint) => peg(c, line, tint), LIKE = (c, w, h, tint, edge) => like(c, tint, edge), SIGN = (c, w, h, i) => sign(c, i);

/** Where the photos hang: rows of { y of the cord, first middle, gap, cards }. */
function hang(n, wide, H) {
  if (wide) { const w = [130, 130, 130, 130, 95, 83, 70][n], gap = w + (n > 4 ? 4 : 11), x0 = Math.round((456 - gap * (n - 1) - w) / 2); return [{ y: 29, gap, first: x0 + w / 2, chin: 22, cards: Array.from({ length: n }, (_, i) => [x0 + i * gap, (i % 2) * 8, w, 156]) }]; }
  // never more than two photos in a row. Two rows fit on the screen; with three, the last one looks out from behind the bar and shows that there is more below
  const h = Math.round(n > 4 ? Math.min(150, Math.max(104, (H - 160) / 2)) : Math.min(160, Math.max(100, (H - 126) / 2))), shape = [[1], [1], [2], [2, 1], [2, 2], [2, 2, 1], [2, 2, 2]][n];
  return shape.map((m, r) => { const w = m > 1 ? 87 : 171, gap = 92, x0 = m > 1 ? 8 : 12; return { y: 34 + r * (h + 24), gap, first: x0 + w / 2, chin: 25, cards: Array.from({ length: m }, (_, i) => [x0 + i * gap, i % 2 ? 4 : 0, w, h]) }; });
}

/** One part of the year: photos on a string of lights. A photo is pale until the fan taps it. */
export default function Month({ index, part, os, fresh, stage, tone, onTap }) {
  const { wide, k, W, H } = stage, rows = hang(part.events.length, wide, H), side = Math.max(0, Math.ceil((W - (wide ? 456 : 195)) / 2)), full = (wide ? 456 : 195) + side * 2, end = rows.at(-1), room = wide ? undefined : { height: (end.y + 14 + end.cards[0][3] + 52) * k }; let at = 0;
  return (
    <section className="month" aria-label={`งานช่วง ${part.label}`} style={room}>
      <header><i className="sign"><Px draw={SIGN} args={[index]} w={17} h={17} /></i><div><h1>{tight(part.label)}</h1><p>แตะงานที่เคยไป</p></div></header>
      {rows.map(({ y, gap, first, chin, cards }) => (
        <div className="line" key={y} style={{ top: y * k }}>
          <div className="cord" style={{ left: -side * k }}>{["cord", 0, 1].map((p) => <Px key={p} className={`l${p}`} draw={CORD} args={[gap, first + side, tone.line, p]} w={full} h={22} />)}</div>
          {cards.map(([x, dy, w, h]) => {
            const e = part.events[at++], on = !!os.got[e.id], f = fresh[e.id], src = (wide ? fine() : w > 100) ? e.img : small(e.img), top = 16 + dy, box = spot(k, hole(w, h, chin)), thin = w < 90, s = crisp(k, thin ? 0.75 : 0.85); // on a thin card the sticker stays above the words
            return (
              <button key={e.id} className={`tile${thin ? " thin" : ""}${on ? " on" : ""}${f ? " fresh" : ""}`} data-id={e.id} style={{ ...spot(k, [x, top, w, h]), "--i": at, "--up": `${-(top - 7) * k}px`, "--px": `${f?.x ?? 50}%`, "--py": `${f?.y ?? 50}%` }} aria-pressed={on} aria-label={`${e.name} ${e.date} ${e.place}`} onClick={(ev) => onTap(e, ev)}>
                <span className="sway">
                  <i className="string" /><Px draw={FRAME} args={[chin, false, tone]} w={w} h={h} pad={4} /><Px className="lit" draw={FRAME} args={[chin, true, tone]} w={w} h={h} pad={4} />
                  <span className="ph" style={box}><span className="pale"><Pic pic={e} src={src} /></span><Pic pic={e} src={src} className="full" />{f && <i className="ring" />}</span>
                  <i className="peg" style={spot(k, [w / 2 - 3.5, -6, 7, 13])}><Px draw={PEG} args={[tone.line, tone.frame[1]]} w={7} h={13} /></i>
                  <span className="cap" style={{ height: (chin + 1) * k, left: (thin ? 5.5 : 7) * k, right: (thin ? 3 : 5) * k, bottom: 4 * k }}><b className={e.date.length > 12 ? "long" : ""}>{tight(e.date)}</b><Fit>{e.short}</Fit></span>
                  <i className="heart" style={spot(k, thin ? [w - 27, h - chin - 27, 23, 23] : [w - 25, h - chin - 16, 23, 23])}><Px draw={LIKE} args={[tone.on, tone.frame[2]]} w={23} h={23} /></i>
                  <i className="st" style={spot(k, [w - 37 * s, h - chin - 37 * s, 40 * s, 40 * s])}><Thing id={e.id} cut s={s} /></i>
                </span>
              </button>
            );
          })}
        </div>
      ))}
    </section>
  );
}
