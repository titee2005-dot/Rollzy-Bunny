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
import ScenicCanvas from "./ScenicCanvas.jsx";
import Train from "./Train.jsx";
import Weather from "./Weather.jsx";
import Props from "./Props.jsx";
import FxCanvas from "../fx/FxCanvas.jsx";

/**
 * GPU-Composited 60fps Seasonal Painterly Railway World.
 * - `ScenicCanvas` paints the living gouache valley (waterfalls, mirror river, hero trees,
 *   sunbeams, glowing full moon, twinkling stars, fireflies, butterflies) at locked 60fps.
 * - Foreground catenary poles, grass silhouettes, and railway sleepers move purely via `translate3d`.
 * - Seasonal & sky CSS variables are quantized to avoid 60fps root style thrashing.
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

const BIRDS = [
  { id: "b1", top: "22%", delay: -4, dur: 26, scale: 1 },
  { id: "b2", top: "25%", delay: -5.4, dur: 26, scale: 0.82 },
  { id: "b3", top: "20%", delay: -6.2, dur: 26, scale: 0.72 },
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

      // 1. GPU-only translate3d foreground parallax layers & sleepers
      const d = s.distance;
      frame.distance = d;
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

      // 3. Smooth sky & season sync for ScenicCanvas + quantized CSS variables for DOM chrome
      frame.seasonFrom = sample.from.season;
      frame.seasonTo = sample.to.season;
      frame.seasonT = sample.from.season === sample.to.season ? 0 : sample.localT;

      const sameSky = sample.from.sky === sample.to.sky;
      const skyStep = sameSky ? 0 : Math.round(sample.localT * 24) / 24;
      const skyKey = `${sample.from.sky}:${sample.to.sky}:${skyStep}`;
      if (skyKey !== lastSkyKey) {
        lastSkyKey = skyKey;
        const sky = mixSky(sample.from.sky, sample.to.sky, skyStep);
        frame.sky = sky;
        frame.night = Math.max(0, Math.min(1, (0.3 - sky.sun) / 0.9));
        const st = el.style;
        st.setProperty("--night", Math.max(frame.night, tun).toFixed(2));
        for (const k of ["top", "mid", "bottom", "far", "near", "light"]) st.setProperty("--" + k, sky[k]);
        st.setProperty("--sun", sky.sun.toFixed(2));
      }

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
      {/* Always-live painterly valley + Thai Express railway world */}
      <div className="rx-stage">
        <ScenicCanvas />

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

        <div className="rx-tunnel-dark" />
      </div>

      {/* Whisper-subtle top-edge contrast veil + cursor spotlight + live seasonal FX canvas */}
      <div className="rx-sky-veil" aria-hidden="true" />
      <div className="rx-spotlight" aria-hidden="true" />
      <FxCanvas />
    </div>
  );
}
