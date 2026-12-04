import { useEffect, useState } from "react";
import { journey, useJourney, CARRIAGES } from "../engine/store.js";
import { STOPS, STAMP_STOPS } from "../data/stations.js";
import { SEASONS } from "../scene/seasons.js";
import { IconPlay, IconRose, IconTicket, StampIcon } from "./Icons.jsx";

const MONTHS = STOPS.filter((s) => s.kind === "month");

/** Smooth count-up for Wrapped numbers. */
function CountUp({ to, decimals = 0, delay = 0, run }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    let raf = 0;
    let start = 0;
    const dur = 1300;
    const tick = (now) => {
      if (!start) start = now + delay;
      const t = Math.max(0, Math.min(1, (now - start) / dur));
      setV(to * (1 - Math.pow(1 - t, 4)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, to, delay]);
  return (
    <>
      {v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
    </>
  );
}

/**
 * Cinematic opening title sequence: letterbox bars, staggered kinetic title,
 * a ticket "Board" button and a quiet skip. Feels like the first frame of a recap film.
 */
export function IntroCurtain({ lang }) {
  const introDone = useJourney((s) => s.introDone);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(introDone);

  useEffect(() => {
    if (!introDone) return;
    const id = setTimeout(() => setGone(true), 1100);
    return () => clearTimeout(id);
  }, [introDone]);

  if (gone) return null;

  const board = (auto) => {
    setLeaving(true);
    journey.board(auto);
  };

  const titleChars = "ROSE EXPRESS".split("");

  return (
    <div className={`rx-intro ${leaving || introDone ? "is-leaving" : ""}`} role="dialog" aria-label="Rose Express 2026">
      <div className="rx-intro-bar rx-intro-bar--top" />
      <div className="rx-intro-bar rx-intro-bar--bottom" />

      <div className="rx-intro-glow" aria-hidden="true" />
      <div className="rx-intro-year" aria-hidden="true">2026</div>

      <div className="rx-intro-inner">
        <span className="rx-intro-kicker">
          <IconRose size={14} />
          {lang === "th" ? "บันทึกการเดินทางตลอดปีของโรส BNK48" : "A year on the rails with Rose BNK48"}
        </span>

        <h1 className="rx-intro-title" aria-label="Rose Express">
          {titleChars.map((c, i) => (
            <span key={i} style={{ "--i": i }}>
              {c === " " ? "\u00a0" : c}
            </span>
          ))}
        </h1>

        <p className="rx-intro-route">
          {lang === "th" ? "สายอยากจะไปกับเธอ · 12 เดือน · 13 สถานี" : "The Come-With-Me Line · 12 months · 13 stations"}
        </p>

        <div className="rx-intro-actions">
          <button type="button" className="rx-intro-board" onClick={() => board(true)}>
            <span className="rx-intro-board-stub">
              <IconTicket size={16} />
            </span>
            <span className="rx-intro-board-main">
              <small>{lang === "th" ? "ตั๋วเที่ยวเดียว" : "One-way ticket"}</small>
              <b>{lang === "th" ? "ขึ้นรถไฟ · เล่นอัตโนมัติ" : "Board · Auto Cruise"}</b>
            </span>
            <span className="rx-intro-board-play">
              <IconPlay size={14} />
            </span>
          </button>
          <button type="button" className="rx-intro-skip" onClick={() => board(false)}>
            {lang === "th" ? "เดินทางเอง" : "Explore freely"}
          </button>
        </div>

        <p className="rx-intro-hint">
          {lang === "th" ? "เลื่อนเมาส์ ลาก หรือใช้ปุ่มลูกศรเพื่อขับรถไฟ" : "Scroll, drag, or use arrow keys to drive"}
        </p>
      </div>
    </div>
  );
}

/**
 * Year-in-review "Wrapped" finale: animated count-up stats, season ribbon,
 * a month-by-month poster wall and the collected stamp line.
 */
export function RecapFinale({ lang }) {
  const open = useJourney((s) => s.recapOpen);
  const stamps = useJourney((s) => s.stamps);
  if (!open) return null;

  const eventCount = CARRIAGES.length;
  const stampCount = Object.keys(stamps).length;
  const wall = MONTHS.map((m) => ({ stop: m, media: m.events.find((e) => e.media?.src)?.media })).filter(
    (w) => w.media,
  );
  const seasonOrder = [
    { id: "spring", stopId: "jan" },
    { id: "summer", stopId: "mar" },
    { id: "rain", stopId: "jun" },
    { id: "autumn", stopId: "aug" },
    { id: "winter", stopId: "nov" },
    { id: "bloom", stopId: "bloom" },
  ];

  return (
    <div className="rx-recap" role="dialog" aria-modal="true" aria-label="Rose 2026 Recap">
      <div className="rx-recap-wall" aria-hidden="true">
        {wall.concat(wall).map((w, i) => (
          <img key={i} src={w.media.src} alt="" decoding="async" style={{ "--i": i }} />
        ))}
      </div>
      <div className="rx-recap-veil" aria-hidden="true" />

      <div className="rx-recap-card">
        <button type="button" className="rx-recap-close" onClick={journey.closeRecap} aria-label="Close">
          ✕
        </button>

        <span className="rx-recap-kicker">ROSE EXPRESS · 2026 WRAPPED</span>
        <h2 className="rx-recap-title">
          {lang === "th" ? "ปีที่เราเดินทางไปด้วยกัน" : "The year we rode together"}
        </h2>

        <div className="rx-recap-stats">
          <div className="rx-recap-stat" style={{ "--d": "0.15s" }}>
            <b>
              <CountUp to={eventCount} run delay={150} />
            </b>
            <span>{lang === "th" ? "ความทรงจำ" : "memories"}</span>
          </div>
          <div className="rx-recap-stat" style={{ "--d": "0.3s" }}>
            <b>
              <CountUp to={12} run delay={300} />
            </b>
            <span>{lang === "th" ? "เดือน" : "months"}</span>
          </div>
          <div className="rx-recap-stat rx-recap-stat--hero" style={{ "--d": "0.45s" }}>
            <b>
              <CountUp to={95547.25} decimals={2} run delay={450} />
            </b>
            <span>{lang === "th" ? "คะแนน GE 2026 · อันดับ 2" : "GE 2026 votes · Rank #2"}</span>
          </div>
          <div className="rx-recap-stat" style={{ "--d": "0.6s" }}>
            <b>
              #<CountUp to={1} run delay={600} />
            </b>
            <span>{lang === "th" ? "ผลด่วนรอบแรก" : "First prelim"}</span>
          </div>
        </div>

        <div className="rx-recap-seasons" aria-label="Seasons">
          {seasonOrder.map(({ id, stopId }, i) => {
            const s = SEASONS[id];
            return (
              <button
                key={id}
                type="button"
                style={{ "--c": s.accent, "--d": `${0.75 + i * 0.08}s` }}
                onClick={() => {
                  journey.closeRecap();
                  journey.goToStopId(stopId);
                }}
                title={lang === "th" ? `ไปชมช่วง${s.label.th}` : `Jump to ${s.label.en}`}
              >
                <i />
                {s.label[lang]}
              </button>
            );
          })}
        </div>

        <div className="rx-recap-stamps">
          {STAMP_STOPS.map((s, i) => {
            const isOn = Boolean(stamps[s.id]);
            return (
              <button
                key={s.id}
                type="button"
                className={isOn ? "is-on" : ""}
                style={{ "--d": `${1.1 + i * 0.05}s` }}
                title={
                  isOn
                    ? lang === "th"
                      ? `เดินทางไปสถานี ${s.name.th}`
                      : `Travel to ${s.name.en}`
                    : lang === "th"
                      ? `กดเพื่อประทับตรา ${s.name.th}`
                      : `Stamp ${s.name.en}`
                }
                onClick={(e) => {
                  if (!isOn) {
                    journey.stampStop(s.id, e.clientX, e.clientY);
                  } else {
                    journey.closeRecap();
                    journey.goToStopId(s.id);
                  }
                }}
              >
                <StampIcon name={s.stamp.icon} size={15} />
              </button>
            );
          })}
          <small>
            {lang === "th" ? `ตราประทับ ${stampCount}/${STAMP_STOPS.length}` : `Stamps ${stampCount}/${STAMP_STOPS.length}`}
          </small>
        </div>

        <div className="rx-recap-actions">
          <button
            type="button"
            className="rx-link-pill rx-link-pill--primary"
            onClick={() => {
              journey.closeRecap();
              journey.goToFlat(0);
              setTimeout(() => journey.toggleAutoPlay(), 700);
            }}
          >
            <IconPlay size={13} />
            <span>{lang === "th" ? "นั่งรถไฟอีกรอบ" : "Ride again"}</span>
          </button>
          <button type="button" className="rx-link-pill" onClick={journey.celebrate}>
            <span>{lang === "th" ? "จุดพลุ 2027" : "Fireworks 2027"}</span>
          </button>
        </div>

        <p className="rx-recap-foot">{lang === "th" ? "แล้วพบกันที่สถานีถัดไป · 2027" : "See you at the next station · 2027"}</p>
      </div>
    </div>
  );
}
