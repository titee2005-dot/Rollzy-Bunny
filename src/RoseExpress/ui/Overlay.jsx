import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { journey, useJourney, CARRIAGES } from "../engine/store.js";
import { classifyMediaAspect, computeWorkMotion, parseHighlightMetric, stopProgressAt } from "../engine/cinema.js";
import { STOPS, STAMP_STOPS } from "../data/stations.js";
import { SEASONS } from "../scene/seasons.js";
import {
  IconChevronLeft,
  IconChevronRight,
  IconExternal,
  IconFirework,
  IconMiniTrain,
  IconPause,
  IconPlay,
  IconRose,
  IconSoundOff,
  IconSoundOn,
  IconTicket,
  IconTrain,
  IconWindow,
  StampIcon,
} from "./Icons.jsx";

/**
 * Aspect-adaptive luxury gallery portal + tightly anchored frame ornaments.
 * Wraps the sculpted double-bezel frame and all variant ornaments (vinyl disc, stacked Polaroid,
 * orbiting arch halo, finale rays, and bottom tether) inside a shrink-wrapped `.rx-portal-shell`
 * that carries `data-aspect` and `--img-ar` so every ornament hugs the exact frame bounds
 * across 9:16, 2:3, 4:5, 1:1, 3:2, 16:9, and 21:9 media without detaching.
 */
function AdaptivePortal({ media, alt, variant, stop, lang, isActive, hasVideo, onClick }) {
  const mediaRef = useRef(null);
  const [aspect, setAspect] = useState({ kind: "wide", ratio: 1.5 });

  const syncAspect = (el) => {
    if (!el) return;
    const w = el.naturalWidth || el.videoWidth;
    const h = el.naturalHeight || el.videoHeight;
    if (!w || !h) return;
    const next = classifyMediaAspect(w, h);
    setAspect((prev) =>
      prev.kind === next.kind && Math.abs(prev.ratio - next.ratio) < 0.005 ? prev : next,
    );
  };

  useLayoutEffect(() => {
    const el = mediaRef.current;
    if (el && ((el.complete && el.naturalWidth) || el.videoWidth)) {
      syncAspect(el);
    }
  }, [media?.src]);

  return (
    <div
      className="rx-portal-shell"
      data-aspect={aspect.kind}
      style={{ "--img-ar": aspect.ratio }}
    >
      {variant === "arch" && (
        <svg className="rx-arch-halo" viewBox="0 0 360 360" aria-hidden="true">
          <circle cx="180" cy="180" r="168" className="rx-halo-ring" />
          <circle cx="180" cy="180" r="154" className="rx-halo-ring rx-halo-ring--inner" />
          <circle cx="180" cy="12" r="4" className="rx-halo-dot" />
          <circle cx="348" cy="180" r="3" className="rx-halo-dot" />
          <circle cx="180" cy="348" r="4" className="rx-halo-dot" />
          <circle cx="12" cy="180" r="3" className="rx-halo-dot" />
        </svg>
      )}

      {variant === "polaroid" && (
        <div className="rx-polaroid-back" aria-hidden="true">
          {media?.type === "image" && media?.src && (
            <img src={media.src} alt="" decoding="async" />
          )}
        </div>
      )}

      {variant === "cinema" && (
        <div className={`rx-vinyl-disc ${hasVideo ? "is-mv" : ""}`} aria-hidden="true">
          <div className="rx-vinyl-rotor">
            <span />
          </div>
        </div>
      )}

      {variant === "finale" && <div className="rx-finale-rays" aria-hidden="true" />}

      <div
        className="rx-portal"
        data-aspect={aspect.kind}
        role="button"
        tabIndex={isActive ? 0 : -1}
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick();
          }
        }}
        aria-label={alt}
      >
        <div className="rx-portal-inner">
          {media?.type === "video" ? (
            <video
              ref={mediaRef}
              src={media.src}
              autoPlay
              muted
              loop
              playsInline
              onLoadedMetadata={(e) => syncAspect(e.currentTarget)}
            />
          ) : media?.src ? (
            <img
              ref={mediaRef}
              src={media.src}
              alt={alt}
              decoding="async"
              onLoad={(e) => syncAspect(e.currentTarget)}
              className="rx-media-art"
            />
          ) : null}

          <div className="rx-portal-gleam" aria-hidden="true" />
          <div className="rx-portal-flare" aria-hidden="true" />

          {variant !== "polaroid" && (
            <span className="rx-portal-stamp">
              {stop.code} · {stop.short[lang]}
            </span>
          )}

          {isActive && hasVideo && (
            <span className="rx-portal-play" aria-hidden="true">
              <IconPlay size={20} />
            </span>
          )}
        </div>

        {variant === "polaroid" && (
          <div className="rx-polaroid-chin" aria-hidden="true">
            <span>{stop.code}</span>
            <em>{stop.name[lang]}</em>
          </div>
        )}
      </div>

      <div className="rx-tether" aria-hidden="true">
        <i />
      </div>
    </div>
  );
}

/** Keeps concise Thai phrases (like "สายอยากจะไปกับเธอ") together without orphan trailing syllables. */
function BalancedTitle({ text }) {
  const parts = String(text ?? "").split(" · ");
  if (parts.length <= 1) return text;
  return parts.map((seg, i) => (
    <span key={i} className={seg.length <= 24 ? "rx-title-seg" : undefined}>
      {i > 0 ? " · " : ""}
      {seg}
    </span>
  ));
}

/**
 * Kinetic milestone number roll-up (e.g. "95,547.25" / "23,107.77" / "26,876.06").
 */
function AnimatedHighlight({ text, active }) {
  const parsed = parseHighlightMetric(text);
  const [display, setDisplay] = useState(() => (parsed ? 0 : null));

  useEffect(() => {
    if (!parsed || !active) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setDisplay(parsed.value));
      return () => cancelAnimationFrame(id);
    }
    let rafId = 0;
    const dur = 920;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(parsed.value * eased);
      if (t < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, parsed?.value]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!parsed) return <b>{text} · </b>;
  const num = (active ? (display ?? parsed.value) : parsed.value).toLocaleString("en-US", {
    minimumFractionDigits: parsed.decimals,
    maximumFractionDigits: parsed.decimals,
  });
  return (
    <b className="rx-metric-hl">
      {parsed.prefix}
      <span className="rx-metric-num">{num}</span>
      {parsed.suffix} ·{" "}
    </b>
  );
}

/** Apply continuous rising-work GPU transform & opacity directly to a DOM node (0 React re-renders). */
function applyWorkMotion(node, flatIdx, continuous) {
  const m = computeWorkMotion(flatIdx, continuous);
  if (!m.visible) {
    node.style.opacity = "0";
    node.style.visibility = "hidden";
    return;
  }
  node.style.visibility = "visible";
  node.style.opacity = m.opacity.toFixed(3);
  node.style.transform = `translate3d(${m.driftX.toFixed(2)}vw, ${m.riseY.toFixed(1)}px, 0) rotateX(${m.pitchX.toFixed(2)}deg) scale(${m.scale.toFixed(4)})`;
  node.style.setProperty("--drift-x", `${m.driftX.toFixed(2)}vw`);
  node.style.setProperty("--ease", m.ease.toFixed(3));
  node.style.setProperty("--title-ease", m.titleEase.toFixed(3));
  node.style.setProperty("--copy-ease", m.copyEase.toFixed(3));
}

const preloadedSrcs = new Set();

/**
 * 60fps Zero-Re-Render-On-Scroll Unified Cinema Overlay.
 * Subscribes only to discrete state transitions; all continuous scrolling/rising/rail motion
 * runs directly in a single `journey.onFrame` loop using GPU-composited transforms.
 */
export function CinemaHud({ lang, setLang }) {
  const activeFlatIdx = useJourney((s) => s.activeFlatIdx);
  const activeStopIdx = useJourney((s) => s.activeStopIdx);
  const atDeparture = useJourney((s) => s.atDeparture);
  const scenicMode = useJourney((s) => s.scenicMode);
  const autoPlay = useJourney((s) => s.autoPlay);
  const seasonBanner = useJourney((s) => s.seasonBanner);
  const muted = useJourney((s) => s.muted);
  const stamps = useJourney((s) => s.stamps);
  const previewMedia = useJourney((s) => s.previewMedia);

  const railTrackRef = useRef(null);
  const railFillRef = useRef(null);
  const railTrainRef = useRef(null);
  const railMonthsRef = useRef(null);
  const workRefs = useRef(new Map());

  const cur = CARRIAGES[activeFlatIdx] ?? CARRIAGES[0];
  const activeStop = cur.stop;
  const activeSeason = SEASONS[activeStop.season] ?? SEASONS.spring;
  const stampedCount = Object.keys(stamps).length;
  const bannerSeason = seasonBanner ? SEASONS[seasonBanner.id] : null;

  // Mount active work + immediate neighbors (±1) so images are already decoded before rising in
  const mountedWorks = CARRIAGES.filter((c) => Math.abs(c.flatIdx - activeFlatIdx) <= 1);

  // Preload 2 stops ahead/behind in the background so rapid scrolling never hits a decode stutter
  useEffect(() => {
    for (const offset of [-2, -1, 1, 2, 3]) {
      const item = CARRIAGES[activeFlatIdx + offset];
      const src = item?.event?.media?.type === "image" ? item.event.media.src : null;
      if (src && !preloadedSrcs.has(src)) {
        preloadedSrcs.add(src);
        const img = new Image();
        img.decoding = "async";
        img.src = src;
      }
    }
  }, [activeFlatIdx]);

  // Auto-center active month button inside horizontal scrollable rail on mobile
  useEffect(() => {
    const nav = railMonthsRef.current;
    const btn = nav?.children?.[activeStopIdx];
    if (nav && btn && nav.scrollWidth > nav.clientWidth) {
      btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }, [activeStopIdx]);

  // Direct 60fps GPU animation loop for rising works & bottom rail (zero React re-renders!)
  useEffect(() => {
    let lastPct = -1;
    const syncAll = (s, continuous) => {
      workRefs.current.forEach((node, flatIdx) => {
        applyWorkMotion(node, flatIdx, continuous);
      });
      if (railFillRef.current) {
        railFillRef.current.style.transform = `scaleX(${s.progress.toFixed(4)})`;
      }
      if (railTrainRef.current) {
        railTrainRef.current.style.left = `${(s.progress * 100).toFixed(2)}%`;
      }
      const pct = Math.round(s.progress * 100);
      if (pct !== lastPct && railTrackRef.current) {
        lastPct = pct;
        railTrackRef.current.setAttribute("aria-valuenow", String(pct));
      }
    };

    const s0 = journey.get();
    syncAll(s0, s0.continuous);
    return journey.onFrame((s, _dt, sample) => syncAll(s, sample.continuous));
  }, [activeFlatIdx, scenicMode]);

  const registerWork = (flatIdx) => (node) => {
    if (node) {
      workRefs.current.set(flatIdx, node);
      applyWorkMotion(node, flatIdx, journey.get().continuous);
    } else {
      workRefs.current.delete(flatIdx);
    }
  };

  // Direct 1:1 drag/click scrubbing along the bottom railway bar
  const scrubFromClientX = (clientX) => {
    const el = railTrackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    journey.scrubTo((clientX - rect.left) / rect.width);
  };

  const onRailPointerDown = (e) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    scrubFromClientX(e.clientX);
  };

  const onRailPointerMove = (e) => {
    if (e.buttons === 0 && e.pointerType === "mouse") return;
    if (!e.currentTarget.hasPointerCapture?.(e.pointerId)) return;
    e.stopPropagation();
    scrubFromClientX(e.clientX);
  };

  return (
    <div className={`rx-hud ${scenicMode ? "is-scenic" : ""}`}>
      {/* Whisper-quiet top bar */}
      <header className="rx-top">
        <div className="rx-top-left">
          <a href="/" className="rx-brand" title={lang === "th" ? "กลับหน้าหลัก" : "Back to Rose's Garden"}>
            <IconRose size={18} />
            <span>ROSE EXPRESS</span>
            <small>2026</small>
          </a>

          <button
            type="button"
            className={`rx-stamp-tally ${stampedCount > 0 ? "has-stamps" : ""}`}
            onClick={journey.togglePassport}
            title={lang === "th" ? "เปิดตั๋วรถไฟและสมุดตราประทับ 13 สถานี (K)" : "Open 2026 Boarding Pass & Stamp Book (K)"}
          >
            <IconTicket size={14} />
            <span>
              {lang === "th"
                ? stampedCount > 0
                  ? `ตราประทับ ${stampedCount}/${STAMP_STOPS.length}`
                  : "ตั๋ว 2026"
                : stampedCount > 0
                  ? `Stamps ${stampedCount}/${STAMP_STOPS.length}`
                  : "Pass 2026"}
            </span>
          </button>
        </div>

        <div className="rx-top-actions">
          <button
            type="button"
            className={`rx-quiet-btn ${autoPlay ? "is-active is-cruising" : ""}`}
            onClick={journey.toggleAutoPlay}
            title={lang === "th" ? "เดินรถอัตโนมัติ (P)" : "Auto-cruise recap (P)"}
          >
            {autoPlay ? <IconPause size={14} /> : <IconPlay size={14} />}
            <span>
              {autoPlay
                ? lang === "th"
                  ? "กำลังเดินรถ"
                  : "Cruising"
                : lang === "th"
                  ? "เล่นอัตโนมัติ"
                  : "Auto Cruise"}
            </span>
          </button>

          <button
            type="button"
            className={`rx-quiet-btn ${scenicMode ? "is-active" : ""}`}
            onClick={journey.toggleScenic}
            title={lang === "th" ? "สลับซ่อน/แสดงผลงานเพื่อชมวิวรถไฟ (T)" : "Toggle pure train scenery (T)"}
          >
            {scenicMode ? <IconWindow size={15} /> : <IconTrain size={15} />}
            <span>
              {scenicMode
                ? lang === "th"
                  ? "แสดงผลงาน"
                  : "Show Works"
                : lang === "th"
                  ? "ชมวิวรถไฟ"
                  : "Scenery"}
            </span>
          </button>

          <button
            type="button"
            className={`rx-quiet-icon ${!muted ? "is-active" : ""}`}
            onClick={journey.toggleMute}
            title={lang === "th" ? "เปิด/ปิดเสียงรถไฟ (M)" : "Toggle sound (M)"}
            aria-label={lang === "th" ? "เปิดหรือปิดเสียง" : "Toggle sound"}
          >
            {muted ? <IconSoundOff size={16} /> : <IconSoundOn size={16} />}
          </button>

          <button
            type="button"
            className="rx-quiet-icon"
            onClick={() => setLang(lang === "th" ? "en" : "th")}
            aria-label="Switch language"
          >
            {lang === "th" ? "EN" : "TH"}
          </button>
        </div>
      </header>

      {/* Non-blocking anime chapter whisper when the train crosses into a new season */}
      {bannerSeason && (
        <div key={seasonBanner.key} className="rx-season-toast" aria-live="polite">
          <i />
          <span>
            {bannerSeason.label[lang]} · {bannerSeason.mood[lang]}
          </span>
          <i />
        </div>
      )}

      {/* UPPER SKY STAGE: 5 art-directed rising work layouts above the live moving train */}
      {scenicMode ? (
        <section className="rx-scenic-caption" aria-live="polite">
          <div key={cur.event.id} className="rx-scenic-copy">
            <span className="rx-kicker">
              {activeStop.code} · {activeStop.name[lang]} · {activeSeason.mood[lang]}
            </span>
            <h1>{cur.event.title[lang]}</h1>
            <p>{cur.event.date[lang]}</p>
          </div>
        </section>
      ) : (
        <section className="rx-sky-stage" aria-live="polite">
          <div className="rx-works-layer">
            {mountedWorks.map((item) => {
              const { stop, event: ev, variant } = item;
              const isActive = item.flatIdx === activeFlatIdx;
              const season = SEASONS[stop.season] ?? SEASONS.spring;
              const media = previewMedia[ev.id] ?? ev.media;
              const isStamped = Boolean(stamps[stop.id]);
              const chapterNum = stop.code.replace(/^RS/, "");
              const monthCarriages =
                item.eventsInStop > 1
                  ? CARRIAGES.filter((c) => c.stopIdx === item.stopIdx)
                  : null;

              const onPortalClick = () => {
                if (!isActive) {
                  journey.goToFlat(item.flatIdx);
                  return;
                }
                if (ev.videoId) {
                  journey.openVideo(ev.title[lang], ev.videoId);
                } else if (media?.src) {
                  journey.openPhoto(
                    ev.title[lang],
                    `${stop.name[lang]} · ${ev.date[lang]}`,
                    media,
                  );
                }
              };

              return (
                <article
                  key={ev.id}
                  ref={registerWork(item.flatIdx)}
                  className={`rx-work rx-work--${variant} ${isActive ? "is-active" : "is-passing"}`}
                  style={{ zIndex: isActive ? 8 : 4 }}
                >
                  {/* Visual Portal Column */}
                  <div className="rx-portal-col">
                    <AdaptivePortal
                      key={media?.src ?? ev.id}
                      media={media}
                      alt={ev.title[lang]}
                      variant={variant}
                      stop={stop}
                      lang={lang}
                      isActive={isActive}
                      hasVideo={Boolean(ev.videoId)}
                      onClick={onPortalClick}
                    />
                  </div>

                  {/* Frameless Open-Sky Editorial Copy with oversized chapter watermark */}
                  <div className="rx-work-copy">
                    {variant !== "finale" && (
                      <span className="rx-chapter-bg" aria-hidden="true">
                        {chapterNum}
                      </span>
                    )}

                    <div className="rx-work-kicker-row">
                      {stop.stamp?.icon && (
                        <button
                          type="button"
                          className={`rx-stamp-seal ${isStamped ? "is-stamped" : ""}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            journey.toggleStamp(stop.id, e.clientX, e.clientY);
                          }}
                          title={
                            isStamped
                              ? lang === "th"
                                ? `กดอีกครั้งเพื่อเอาตราประทับ ${stop.name.th} ออก`
                                : `Click again to remove ${stop.name.en} seal`
                              : lang === "th"
                                ? `ประทับตราประจำสถานี ${stop.name.th}`
                                : `Stamp ${stop.name.en} seal`
                          }
                          aria-pressed={isStamped}
                          aria-label={stop.stamp.label?.[lang] ?? stop.name[lang]}
                        >
                          <StampIcon name={stop.stamp.icon} size={17} />
                        </button>
                      )}

                      <span className="rx-kicker">
                        {stop.code} · {stop.name[lang]} · {season.mood[lang]}
                      </span>

                      {monthCarriages && (
                        <div
                          className="rx-month-dots"
                          role="tablist"
                          aria-label={lang === "th" ? "ผลงานในเดือนนี้" : "Works in this month"}
                        >
                          {monthCarriages.map((mc, mIdx) => (
                            <button
                              key={mc.event.id}
                              type="button"
                              role="tab"
                              aria-selected={mc.flatIdx === activeFlatIdx}
                              className={`rx-mdot ${mc.flatIdx === activeFlatIdx ? "is-active" : ""}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                journey.goToFlat(mc.flatIdx);
                              }}
                              title={mc.event.title[lang]}
                            >
                              {String(mIdx + 1).padStart(2, "0")}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <h1 className="rx-work-title">
                      <BalancedTitle text={ev.title[lang]} />
                    </h1>

                    <div className="rx-work-body">
                      <p className="rx-work-meta">
                        <span>{ev.date[lang]}</span>
                        {ev.venue && (
                          <>
                            <i>·</i>
                            <span>{ev.venue[lang]}</span>
                          </>
                        )}
                      </p>

                      <p className="rx-work-summary">
                        {ev.highlight ? (
                          <AnimatedHighlight text={ev.highlight[lang]} active={isActive} />
                        ) : null}
                        {ev.summary[lang]}
                      </p>

                      {(stop.kind === "origin" || ev.videoId || ev.link || stop.kind === "terminus") && (
                        <div className="rx-work-links">
                          {stop.kind === "origin" && (
                            <button
                              type="button"
                              className="rx-link-pill rx-link-pill--primary"
                              onClick={journey.toggleAutoPlay}
                            >
                              <IconPlay size={13} />
                              <span>{lang === "th" ? "ออกเดินทาง 2026" : "Begin 2026 Journey"}</span>
                            </button>
                          )}
                          {ev.videoId && (
                            <button
                              type="button"
                              className="rx-link-pill rx-link-pill--primary"
                              onClick={() => journey.openVideo(ev.title[lang], ev.videoId)}
                            >
                              <IconPlay size={13} />
                              <span>{lang === "th" ? "ชม MV" : "Watch MV"}</span>
                            </button>
                          )}
                          {ev.link && (
                            <a className="rx-link-pill" href={ev.link} target="_blank" rel="noopener noreferrer">
                              <span>{lang === "th" ? "ดูโพสต์งาน" : "Event Post"}</span>
                              <IconExternal size={13} />
                            </a>
                          )}
                          {stop.kind === "terminus" && (
                            <button
                              type="button"
                              className="rx-link-pill rx-link-pill--primary"
                              onClick={journey.openRecap}
                            >
                              <IconRose size={14} />
                              <span>{lang === "th" ? "ดูสรุปปี 2026" : "2026 Wrapped"}</span>
                            </button>
                          )}
                          {stop.kind === "terminus" && (
                            <button
                              type="button"
                              className="rx-link-pill"
                              onClick={journey.celebrate}
                            >
                              <IconFirework size={14} />
                              <span>{lang === "th" ? "จุดพลุฉลอง 2027" : "Fireworks"}</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <button
            type="button"
            className="rx-edge-nav rx-edge-nav--prev"
            onClick={() => journey.step(-1)}
            disabled={activeFlatIdx === 0}
            aria-label={lang === "th" ? "งานก่อนหน้า" : "Previous event"}
          >
            <IconChevronLeft size={20} />
          </button>
          <button
            type="button"
            className="rx-edge-nav rx-edge-nav--next"
            onClick={() => journey.step(1)}
            disabled={activeFlatIdx === CARRIAGES.length - 1}
            aria-label={lang === "th" ? "งานถัดไป" : "Next event"}
          >
            <IconChevronRight size={20} />
          </button>

          {atDeparture && !autoPlay && (
            <div className="rx-drive-hint" aria-hidden="true">
              <span>
                {lang === "th"
                  ? "เลื่อนเมาส์ ลากขบวน หรือกดออกเดินทาง"
                  : "Scroll, drag, or begin journey"}
              </span>
              <IconChevronRight size={14} />
            </div>
          )}
        </section>
      )}

      {/* BOTTOM: Multi-season spectrum direct-drag railway scrubber + event ticks + hover previews */}
      <footer className="rx-rail">
        <div
          ref={railTrackRef}
          className="rx-rail-track"
          role="slider"
          aria-label={lang === "th" ? "เลื่อนขบวนรถไฟตามเส้นทาง 2026" : "Scrub train along 2026 route"}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
          tabIndex={0}
          onPointerDown={onRailPointerDown}
          onPointerMove={onRailPointerMove}
        >
          <div className="rx-rail-line">
            <div className="rx-rail-spectrum" aria-hidden="true" />
            <div ref={railFillRef} className="rx-rail-fill" />
            <div className="rx-rail-ticks" aria-hidden="true">
              {CARRIAGES.map((c) => (
                <span
                  key={c.event.id}
                  className={c.flatIdx <= activeFlatIdx ? "is-passed" : ""}
                  style={{ left: `${(c.at * 100).toFixed(2)}%` }}
                />
              ))}
            </div>
            <span ref={railTrainRef} className="rx-rail-train" aria-hidden="true">
              <IconMiniTrain />
            </span>
          </div>
        </div>

        <nav
          ref={railMonthsRef}
          className="rx-rail-months"
          aria-label={lang === "th" ? "เส้นทางรถไฟ 2026" : "2026 Railway Timeline"}
        >
          {STOPS.map((s, idx) => {
            const count = s.events?.length ?? 0;
            const sSeason = SEASONS[s.season] ?? SEASONS.spring;
            return (
              <button
                key={s.id}
                type="button"
                className={`rx-mbtn ${idx === activeStopIdx ? "is-active" : ""} ${stamps[s.id] ? "is-stamped" : ""}`}
                style={{
                  "--stop-at": `${(stopProgressAt(CARRIAGES, idx) * 100).toFixed(2)}%`,
                  "--m-accent": sSeason.accent,
                }}
                onClick={() => journey.goToStop(idx)}
                title={`${s.code} · ${s.name[lang]}`}
              >
                <span className="rx-mtip" aria-hidden="true">
                  <b>{s.name[lang]}</b>
                  {count > 1 && <small>{lang === "th" ? `${count} งาน` : `${count} works`}</small>}
                </span>
                <i />
                <span>{s.short[lang]}</span>
              </button>
            );
          })}
        </nav>
      </footer>
    </div>
  );
}

/** Tactile Vintage Commemorative Rose Express 2026 Boarding Pass & 13-Stamp Book. */
export function PassportModal({ lang }) {
  const open = useJourney((s) => s.passportOpen);
  const stamps = useJourney((s) => s.stamps);
  if (!open) return null;
  const collected = Object.keys(stamps).length;

  return (
    <div className="rx-video-backdrop" onClick={journey.closePassport}>
      <div
        className="rx-ticket-modal"
        role="dialog"
        aria-modal="true"
        aria-label={lang === "th" ? "ตั๋วรถไฟและสมุดตราประทับ Rose Express 2026" : "Rose Express 2026 Boarding Pass"}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="rx-ticket-head">
          <div className="rx-ticket-brand">
            <span className="rx-ticket-serial">NO. RS-2026-KAMI7</span>
            <h2>
              {lang === "th" ? "ตั๋วโดยสาร Rose Express · 2026" : "Rose Express 2026 · Boarding Pass"}
            </h2>
            <p>
              {lang === "th"
                ? `สายอยากจะไปกับเธอ · เก็บตราประทับแล้ว ${collected}/${STAMP_STOPS.length} สถานี`
                : `The Come-With-Me Line · ${collected}/${STAMP_STOPS.length} Station Seals Collected`}
            </p>
          </div>
          <div className="rx-ticket-actions">
            {collected > 0 && (
              <button type="button" className="rx-ticket-clear" onClick={journey.clearStamps}>
                {lang === "th" ? "ล้างทั้งหมด" : "Clear All"}
              </button>
            )}
            {collected < STAMP_STOPS.length && (
              <button type="button" className="rx-ticket-all" onClick={journey.stampAll}>
                {lang === "th" ? "ประทับตราทั้งหมด" : "Stamp All"}
              </button>
            )}
            <button
              type="button"
              className="rx-ticket-recap"
              onClick={() => {
                journey.closePassport();
                journey.openRecap();
              }}
            >
              {lang === "th" ? "สรุปปี 2026" : "2026 Recap"}
            </button>
            <button type="button" className="rx-ticket-close" onClick={journey.closePassport} aria-label="Close">
              ✕
            </button>
          </div>
        </header>

        <div className="rx-ticket-perf" aria-hidden="true" />

        <div className="rx-stamp-grid">
          {STAMP_STOPS.map((stop) => {
            const isStamped = Boolean(stamps[stop.id]);
            const stopIdx = STOPS.findIndex((s) => s.id === stop.id);
            const season = SEASONS[stop.season] ?? SEASONS.spring;
            return (
              <div key={stop.id} className="rx-stamp-slot">
                <button
                  type="button"
                  className={`rx-stamp-cell ${isStamped ? "is-stamped" : ""}`}
                  style={{ "--cell-accent": season.badge }}
                  onClick={(e) => {
                    if (!isStamped) {
                      journey.stampStop(stop.id, e.clientX, e.clientY);
                    } else {
                      journey.goToStop(stopIdx);
                      journey.closePassport();
                    }
                  }}
                  title={
                    isStamped
                      ? lang === "th"
                        ? `เดินทางไปสถานี ${stop.name.th}`
                        : `Travel to ${stop.name.en}`
                      : lang === "th"
                        ? `กดเพื่อประทับตรา ${stop.name.th}`
                        : `Click to stamp ${stop.name.en}`
                  }
                >
                  <span className="rx-stamp-ring">
                    <StampIcon name={stop.stamp.icon} size={22} />
                  </span>
                  <small>{stop.code}</small>
                  <strong>{stop.short[lang]}</strong>
                </button>
                {isStamped && (
                  <button
                    type="button"
                    className="rx-stamp-remove"
                    onClick={(e) => {
                      e.stopPropagation();
                      journey.unStampStop(stop.id);
                    }}
                    title={lang === "th" ? `เอาตราประทับ ${stop.name.th} ออก` : `Remove ${stop.name.en} stamp`}
                    aria-label={lang === "th" ? `เอาตราประทับ ${stop.name.th} ออก` : `Remove ${stop.name.en} stamp`}
                  >
                    ✕
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <footer className="rx-ticket-foot">
          <span>BKK · ROSE BNK48 → 2027</span>
          <span>
            {lang === "th"
              ? "กดที่ตราเพื่อประทับ · กดซ้ำเพื่อเดินทางไปสถานีนั้นทันที"
              : "Click to stamp · Click again to jump directly to station"}
          </span>
        </footer>
      </div>
    </div>
  );
}

/** Clean Cinema YouTube MV Lightbox. */
export function VideoLightbox() {
  const modal = useJourney((s) => s.videoModal);
  if (!modal) return null;
  return (
    <div className="rx-video-backdrop" onClick={journey.closeVideo}>
      <div
        className="rx-video-box"
        role="dialog"
        aria-modal="true"
        aria-label={modal.title}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="rx-video-head">
          <strong>{modal.title}</strong>
          <button type="button" className="rx-close" onClick={journey.closeVideo} aria-label="Close">
            ✕
          </button>
        </header>
        <div className="rx-video-frame">
          <iframe
            src={`https://www.youtube.com/embed/${modal.videoId}?autoplay=1`}
            title={modal.title}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}

/** Clean Full-View Photo/Clip Lightbox when inspecting an active rising memory. */
export function PhotoLightbox() {
  const modal = useJourney((s) => s.photoModal);
  if (!modal) return null;
  return (
    <div className="rx-video-backdrop" onClick={journey.closePhoto}>
      <div
        className="rx-photo-box"
        role="dialog"
        aria-modal="true"
        aria-label={modal.title}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="rx-video-head">
          <div>
            <strong>{modal.title}</strong>
            {modal.subtitle && <small className="rx-photo-sub">{modal.subtitle}</small>}
          </div>
          <button type="button" className="rx-close" onClick={journey.closePhoto} aria-label="Close">
            ✕
          </button>
        </header>
        <div className="rx-photo-frame">
          {modal.media.type === "video" ? (
            <video src={modal.media.src} controls autoPlay loop playsInline />
          ) : (
            <img src={modal.media.src} alt={modal.title} />
          )}
        </div>
      </div>
    </div>
  );
}
