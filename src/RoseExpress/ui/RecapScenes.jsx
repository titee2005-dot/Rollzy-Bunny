import { useEffect, useState } from "react";
import { journey, useJourney } from "../engine/store.js";
import { STAMP_STOPS } from "../data/stations.js";
import { SEASONS } from "../scene/seasons.js";
import { IconDownload, IconFirework, IconPlay, IconRose, IconTicket, StampIcon } from "./Icons.jsx";
import {
  RECAP_GALLERY,
  RECAP_MILESTONES,
  RECAP_THEMES,
  exportRecapPoster,
} from "../utils/exportRecapPoster.js";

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
 * Collector's Edition Saveable 2026 Recap Poster Modal:
 *  - Curated 6-photo 2026 visual filmstrip collage + editorial milestone story (NO vote numbers!)
 *  - 3 live selectable seasonal poster themes (Sakura Dawn, Starlit Winter, Rose Bloom)
 *  - Interactive toggleable/removable 13-station stamp strip
 *  - One-click 1080×1350 PNG Poster download ready to save & share!
 */
export function RecapFinale({ lang }) {
  const open = useJourney((s) => s.recapOpen);
  const stamps = useJourney((s) => s.stamps);
  const [themeId, setThemeId] = useState("spring");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!open) return null;

  const theme = RECAP_THEMES[themeId] ?? RECAP_THEMES.spring;
  const stampCount = Object.keys(stamps).length;
  const seasonOrder = [
    { id: "spring", stopId: "jan" },
    { id: "summer", stopId: "mar" },
    { id: "rain", stopId: "jun" },
    { id: "autumn", stopId: "aug" },
    { id: "winter", stopId: "nov" },
    { id: "bloom", stopId: "bloom" },
  ];

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    setSaved(false);
    try {
      const ok = await exportRecapPoster({
        themeId,
        lang,
        stamps,
        stampStops: STAMP_STOPS,
      });
      if (ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2600);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="rx-recap"
      role="dialog"
      aria-modal="true"
      aria-label="Rose 2026 Recap"
      onClick={journey.closeRecap}
    >
      <div
        className="rx-recap-backdrop-img"
        style={{ backgroundImage: `url(${theme.bg})` }}
        aria-hidden="true"
      />
      <div className="rx-recap-veil" aria-hidden="true" />

      <div
        className={`rx-recap-poster rx-recap-poster--${themeId}`}
        style={{
          "--recap-accent": theme.accent,
          "--recap-soft": theme.accentSoft,
          "--recap-gold": theme.gold,
          "--recap-border": theme.border,
          "--recap-bg": `url(${theme.bg})`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="rx-recap-close" onClick={journey.closeRecap} aria-label="Close">
          ✕
        </button>

        {/* Top Bar: Commemorative Serial + Theme Switcher */}
        <div className="rx-recap-top">
          <span className="rx-recap-kicker">
            <IconRose size={13} />
            ROSE EXPRESS · 2026 RECAP
          </span>

          <div className="rx-recap-themes" role="radiogroup" aria-label={lang === "th" ? "ธีมโปสเตอร์" : "Poster theme"}>
            {Object.values(RECAP_THEMES).map((th) => (
              <button
                key={th.id}
                type="button"
                role="radio"
                aria-checked={themeId === th.id}
                className={`rx-theme-chip ${themeId === th.id ? "is-active" : ""}`}
                style={{ "--chip-c": th.accent }}
                onClick={() => setThemeId(th.id)}
              >
                <i />
                <span>{th.label[lang]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main 2-Column Collector's Poster Spread */}
        <div className="rx-recap-spread">
          {/* Left: Curated 6-Photo 2026 Visual Memory Collage */}
          <div className="rx-recap-mosaic">
            {RECAP_GALLERY.map((item, idx) => (
              <figure key={item.code} className="rx-recap-tile" style={{ "--i": idx }}>
                <img src={item.src} alt={`${item.code} ${item.label[lang]}`} decoding="async" />
                <figcaption>
                  <span>{item.code}</span>
                  <em>{item.label[lang]}</em>
                </figcaption>
              </figure>
            ))}
          </div>

          {/* Right: Editorial Story, Clean Milestones (Zero Votes), Seasons & Toggleable Stamps */}
          <div className="rx-recap-story">
            <h2 className="rx-recap-title">
              {lang === "th" ? "สายอยากจะไปกับเธอ" : "The Come-With-Me Line"}
            </h2>
            <p className="rx-recap-sub">
              {lang === "th"
                ? "บันทึก 12 เดือนแห่งความทรงจำของ Rose BNK48 ตลอดปี 2026"
                : "Twelve unforgettable months on the rails with Rose BNK48"}
            </p>

            <div className="rx-recap-milestones">
              {RECAP_MILESTONES.map((m, idx) => (
                <div
                  key={m.key}
                  className={`rx-recap-ms ${m.key === "kami7" ? "is-hero" : ""}`}
                  style={{ "--d": `${0.12 + idx * 0.08}s` }}
                >
                  <b>{m.value[lang]}</b>
                  <span>{m.caption[lang]}</span>
                </div>
              ))}
            </div>

            <div className="rx-recap-seasons" aria-label="Seasons">
              {seasonOrder.map(({ id, stopId }, i) => {
                const s = SEASONS[id];
                return (
                  <button
                    key={id}
                    type="button"
                    style={{ "--c": s.accent, "--d": `${0.45 + i * 0.05}s` }}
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

            {/* Interactive 13-Station Stamp Strip (click any stamp to toggle ON or OFF!) */}
            <div className="rx-recap-stamp-box">
              <div className="rx-recap-stamp-head">
                <small>
                  {lang === "th"
                    ? `ตราประทับ ${stampCount}/${STAMP_STOPS.length} สถานี (กดเพื่อประทับหรือเอาออก)`
                    : `Station Seals ${stampCount}/${STAMP_STOPS.length} (click to toggle)`}
                </small>
                {stampCount > 0 && (
                  <button type="button" className="rx-recap-clear-btn" onClick={journey.clearStamps}>
                    {lang === "th" ? "ล้างทั้งหมด" : "Clear all"}
                  </button>
                )}
              </div>
              <div className="rx-recap-stamps">
                {STAMP_STOPS.map((s, i) => {
                  const isOn = Boolean(stamps[s.id]);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      className={isOn ? "is-on" : ""}
                      style={{ "--d": `${0.6 + i * 0.03}s` }}
                      aria-pressed={isOn}
                      title={
                        isOn
                          ? lang === "th"
                            ? `กดเพื่อเอาตราประทับ ${s.name.th} ออก`
                            : `Click to remove ${s.name.en} stamp`
                          : lang === "th"
                            ? `กดเพื่อประทับตรา ${s.name.th}`
                            : `Click to stamp ${s.name.en}`
                      }
                      onClick={(e) => journey.toggleStamp(s.id, e.clientX, e.clientY)}
                    >
                      <StampIcon name={s.stamp.icon} size={14} />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="rx-recap-perf" aria-hidden="true" />

        {/* Footer Actions: Save 1080×1350 PNG Poster + Ride Again + Fireworks */}
        <footer className="rx-recap-footer">
          <div className="rx-recap-actions">
            <button
              type="button"
              className="rx-link-pill rx-link-pill--save"
              onClick={handleSave}
              disabled={saving}
            >
              <IconDownload size={15} />
              <span>
                {saving
                  ? lang === "th"
                    ? "กำลังสร้างโปสเตอร์..."
                    : "Rendering poster..."
                  : saved
                    ? lang === "th"
                      ? "บันทึกรูปภาพแล้ว!"
                      : "Poster Saved!"
                    : lang === "th"
                      ? "บันทึกรูปภาพ (.png)"
                      : "Save Poster (.png)"}
              </span>
            </button>

            <button
              type="button"
              className="rx-link-pill"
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
              <IconFirework size={14} />
              <span>{lang === "th" ? "จุดพลุ 2027" : "Fireworks 2027"}</span>
            </button>
          </div>

          <p className="rx-recap-foot">
            {lang === "th"
              ? "NO. RS-2026 · แล้วพบกันที่สถานีถัดไป 2027"
              : "NO. RS-2026 · SEE YOU AT THE NEXT STATION 2027"}
          </p>
        </footer>
      </div>
    </div>
  );
}
