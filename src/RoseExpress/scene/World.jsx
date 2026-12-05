import { useEffect, useRef } from "react";
import { journey, useJourney, CARRIAGES } from "../engine/store.js";
import { stopProgressAt } from "../engine/cinema.js";
import { STOPS } from "../data/stations.js";
import { PROJECT } from "../data/project.js";
import { tunnelAt } from "../data/props.js";
import { mixSky } from "./skies.js";
import { mixSeason } from "./seasons.js";
import { LAYERS } from "./layers.js";
import { frame } from "./frame.js";
import Train from "./Train.jsx";
import Weather from "./Weather.jsx";
import Props from "./Props.jsx";
import FxCanvas from "../fx/FxCanvas.jsx";

/**
 * GPU-Composited 60fps Seasonal Railway World.
 * - Parallax layers & railway sleepers move purely via `transform: translate3d()` (zero mask/bg repaints).
 * - Seasonal & sky CSS variables are quantized and skipped within identical seasons (zero root style thrashing).
 */
const tileWidthOf = (tile) => parseFloat(tile) || 1200;

const Layer = ({ l, register }) => {
  const tw = tileWidthOf(l.tile);
  return (
    <div
      ref={register}
      className={`rx-layer rx-layer--${l.id}`}
      style={{
        width: `calc(100% + ${tw}px)`,
        height: l.height,
        background: l.color,
        opacity: l.opacity,
        WebkitMaskImage: l.mask,
        maskImage: l.mask,
        WebkitMaskSize: l.tile,
        maskSize: l.tile,
      }}
    />
  );
};

const CLOUDS = [
  { id: "c1", top: "10%", w: 300, dur: 54, delay: -12, op: 0.42 },
  { id: "c2", top: "22%", w: 230, dur: 68, delay: -38, op: 0.34 },
  { id: "c3", top: "7%", w: 360, dur: 84, delay: -60, op: 0.36 },
  { id: "c4", top: "30%", w: 205, dur: 48, delay: -22, op: 0.28 },
  { id: "c5", top: "17%", w: 270, dur: 62, delay: -46, op: 0.32 },
];

const BIRDS = [
  { id: "b1", top: "22%", delay: -4, dur: 26, scale: 1 },
  { id: "b2", top: "25%", delay: -5.4, dur: 26, scale: 0.82 },
  { id: "b3", top: "20%", delay: -6.2, dur: 26, scale: 0.72 },
];

const FIREFLIES = [
  { id: "f1", left: "14%", bottom: "22%", delay: 0, dur: 4.6 },
  { id: "f2", left: "29%", bottom: "28%", delay: -1.4, dur: 5.4 },
  { id: "f3", left: "56%", bottom: "25%", delay: -2.8, dur: 4.8 },
  { id: "f4", left: "73%", bottom: "30%", delay: -0.9, dur: 5.9 },
  { id: "f5", left: "86%", bottom: "23%", delay: -3.2, dur: 4.3 },
];

export default function World({ lang }) {
  const ref = useRef(null);
  const sleepersRef = useRef(null);
  const layerRefs = useRef(new Map());
  const activeFlatIdx = useJourney((s) => s.activeFlatIdx);
  const activeStopIdx = useJourney((s) => s.activeStopIdx);
  const scenicMode = useJourney((s) => s.scenicMode);

  const cur = CARRIAGES[activeFlatIdx] ?? CARRIAGES[0];
  const activeStop = cur.stop;
  const weather = mixSky(activeStop.sky, activeStop.sky, 0).weather;

  useEffect(() => {
    let lastD = -1;
    let lastV = -1;
    let lastTunnel = -1;
    let lastSkyKey = "";
    let lastSeasonKey = "";

    return journey.onFrame((s, _dt, sample) => {
      const el = ref.current;
      if (!el) return;
      const shell = el.closest(".rx-shell") ?? el;

      // 1. GPU-only translate3d parallax layers & sleepers (zero mask-position repaints)
      const d = s.distance;
      if (Math.abs(d - lastD) >= 0.15) {
        lastD = d;
        el.style.setProperty("--d", d.toFixed(1));
        for (const l of LAYERS) {
          const node = layerRefs.current.get(l.id);
          if (!node) continue;
          const tw = tileWidthOf(l.tile);
          const x = -(((d * l.speed) % tw) + tw) % tw;
          node.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
        }
        if (sleepersRef.current) {
          const sx = -(((d % 54) + 54) % 54);
          sleepersRef.current.style.transform = `translate3d(${sx.toFixed(1)}px, 0, 0)`;
        }
      }

      // 2. Speed & tunnel (only write when noticeably changed)
      const v = Math.min(1.4, Math.abs(s.velocity) / PROJECT.maxSpeed);
      if (Math.abs(v - lastV) >= 0.03) {
        lastV = v;
        el.style.setProperty("--v", v.toFixed(2));
        const tilt = Math.max(-1, Math.min(1, s.velocity / PROJECT.maxSpeed));
        el.style.setProperty("--tilt", tilt.toFixed(2));
      }

      const tun = tunnelAt(sample.progress);
      frame.tunnel = tun;
      frame.progress = sample.progress;
      if (Math.abs(tun - lastTunnel) >= 0.02) {
        lastTunnel = tun;
        el.style.setProperty("--tunnel", tun.toFixed(2));
        el.style.setProperty("--night", Math.max(frame.night, tun).toFixed(2));
      }

      // 3. Quantized Sky blending (zero writes while inside the same sky!)
      const sameSky = sample.from.sky === sample.to.sky;
      const skyStep = sameSky ? 0 : Math.round(sample.localT * 20) / 20;
      const skyKey = `${sample.from.sky}:${sample.to.sky}:${skyStep}`;
      if (skyKey !== lastSkyKey) {
        lastSkyKey = skyKey;
        const sky = mixSky(sample.from.sky, sample.to.sky, skyStep);
        frame.night = Math.max(0, Math.min(1, (0.3 - sky.sun) / 0.9));
        const st = el.style;
        st.setProperty("--night", Math.max(frame.night, tun).toFixed(2));
        for (const k of ["top", "mid", "bottom", "far", "near", "light"]) st.setProperty("--" + k, sky[k]);
        st.setProperty("--sun", sky.sun.toFixed(2));
      }

      // 4. Quantized Root Season Palette (avoids 60fps root style recalc across entire document!)
      const sameSeason = sample.from.season === sample.to.season;
      const seasonStep = sameSeason ? 0 : Math.round(sample.localT * 16) / 16;
      const seasonKey = `${sample.from.season}:${sample.to.season}:${seasonStep}`;
      if (seasonKey !== lastSeasonKey) {
        lastSeasonKey = seasonKey;
        const season = mixSeason(sample.from.season, sample.to.season, seasonStep);
        frame.season = season.id;
        frame.particle = season.particle;
        const sh = shell.style;
        sh.setProperty("--mat", season.mat);
        sh.setProperty("--panel", season.panel);
        sh.setProperty("--accent", season.accent);
        sh.setProperty("--accent-soft", season.accentSoft);
        sh.setProperty("--badge", season.badge);
        sh.setProperty("--grade-a", season.gradeA);
        sh.setProperty("--grade-b", season.gradeB);
        sh.setProperty("--flare", season.flare);
      }
    });
  }, []);

  const registerLayer = (id) => (node) => {
    if (node) layerRefs.current.set(id, node);
    else layerRefs.current.delete(id);
  };

  return (
    <div
      className={`rx-world rx-season--${activeStop.season} ${scenicMode ? "is-scenic" : "is-rising"}`}
      ref={ref}
    >
      {/* Always-live animated Thai Express railway world */}
      <div className="rx-stage">
        <div className="rx-sky" />
        <div className="rx-milkyway" aria-hidden="true" />
        <div className="rx-stars" />
        <div className="rx-sun" />
        <div className="rx-sunbeams" aria-hidden="true" />
        <div className="rx-moon" />

        {/* 3-tone Shinkai painted cumulus clouds (creamy crown + pastel body + shaded belly) */}
        <div className="rx-clouds" aria-hidden="true">
          {CLOUDS.map((c) => (
            <svg
              key={c.id}
              className="rx-cloud"
              viewBox="0 0 260 94"
              style={{
                top: c.top,
                width: `${c.w}px`,
                opacity: c.op,
                animationDuration: `${c.dur}s`,
                animationDelay: `${c.delay}s`,
              }}
            >
              <path
                d="M16 82h224c12 0 18-8 18-17 0-9-7-16-16-17-4-16-18-28-36-28-13 0-24 6-31 15-6-7-15-11-26-11-17 0-32 12-35 28-5-2-10-3-16-3-16 0-29 10-32 25-8 1-30 2-50 8Z"
                fill="var(--grade-a)"
                opacity="0.62"
              />
              <path
                d="M34 72h186c11 0 17-6 17-14 0-8-6-14-15-15-3-14-16-24-32-24-12 0-22 5-27 13-6-6-13-9-23-9-15 0-28 10-30 23-5-2-9-2-14-2-14 0-25 9-27 21-10 1-23 2-35 7Z"
                fill="currentColor"
                opacity="0.88"
              />
              <path
                d="M84 48c4-11 16-19 29-19 10 0 18 4 24 11 6-8 16-14 28-14 14 0 26 9 30 21-8-4-17-6-27-6-10 0-19 3-26 8-7-4-16-6-26-6-12 0-23 2-32 5Z"
                fill="#fffdf8"
                opacity="0.72"
              />
            </svg>
          ))}
        </div>

        {/* Soaring daytime/sunset bird silhouettes */}
        <div className="rx-birds" aria-hidden="true">
          {BIRDS.map((b) => (
            <svg
              key={b.id}
              className="rx-bird"
              viewBox="0 0 28 12"
              style={{
                top: b.top,
                animationDuration: `${b.dur}s`,
                animationDelay: `${b.delay}s`,
                "--bs": b.scale,
              }}
            >
              <path d="M1 9 Q7 1 14 7 Q21 1 27 9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          ))}
        </div>

        <Weather kind={weather} />
        {LAYERS.filter((l) => !l.front).map((l) => (
          <Layer key={l.id} l={l} register={registerLayer(l.id)} />
        ))}
        <div className="rx-horizon-mist" aria-hidden="true" />
        <div className="rx-track">
          <div ref={sleepersRef} className="rx-sleepers" aria-hidden="true" />
        </div>
        <Props />
        <div className="rx-platforms">
          {STOPS.map((s, idx) => (
            <div
              key={s.id}
              className={`rx-platform rx-platform--${s.kind} ${idx === activeStopIdx ? "is-here" : ""}`}
              style={{ "--x": stopProgressAt(CARRIAGES, idx) * PROJECT.worldLength }}
            >
              <div className="rx-sign">
                <small>{s.code}</small>
                <strong>{s.name[lang]}</strong>
                <em>{s.name[lang === "th" ? "en" : "th"]}</em>
              </div>
              <div className="rx-canopy">
                <i className="rx-eave-lamp rx-eave-lamp--l" aria-hidden="true" />
                <i className="rx-eave-lamp rx-eave-lamp--r" aria-hidden="true" />
                <span className="rx-platform-bench" aria-hidden="true" />
              </div>
              <div className="rx-platform-deck" />
            </div>
          ))}
        </div>
        <Train />
        {LAYERS.filter((l) => l.front).map((l) => (
          <Layer key={l.id} l={l} register={registerLayer(l.id)} />
        ))}

        {/* Warm drifting fireflies along the track at dusk/night */}
        <div className="rx-fireflies" aria-hidden="true">
          {FIREFLIES.map((f) => (
            <i
              key={f.id}
              style={{
                left: f.left,
                bottom: f.bottom,
                animationDuration: `${f.dur}s`,
                animationDelay: `${f.delay}s`,
              }}
            />
          ))}
        </div>

        <div className="rx-tunnel-dark" />
      </div>

      {/* Subtle atmospheric zenith readability veil + cursor spotlight + live seasonal FX canvas */}
      <div className="rx-sky-veil" aria-hidden="true" />
      <div className="rx-spotlight" aria-hidden="true" />
      <FxCanvas />
    </div>
  );
}
