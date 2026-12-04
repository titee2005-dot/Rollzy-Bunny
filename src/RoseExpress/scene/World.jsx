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
 * Always-Live Makoto Shinkai Seasonal Railway World.
 * Features drifting tinted anime clouds, soaring daytime birds, dusk fireflies,
 * glowing active station platforms, and velocity-reactive physics.
 */
const Layer = ({ l }) => (
  <div
    className={`rx-layer rx-layer--${l.id}`}
    style={{
      "--k": l.speed,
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

const CLOUDS = [
  { id: "c1", top: "13%", w: 280, dur: 52, delay: -12, op: 0.22 },
  { id: "c2", top: "24%", w: 220, dur: 68, delay: -38, op: 0.16 },
  { id: "c3", top: "9%", w: 340, dur: 82, delay: -60, op: 0.18 },
  { id: "c4", top: "32%", w: 190, dur: 46, delay: -22, op: 0.14 },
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
  const activeFlatIdx = useJourney((s) => s.activeFlatIdx);
  const activeStopIdx = useJourney((s) => s.activeStopIdx);
  const scenicMode = useJourney((s) => s.scenicMode);

  const cur = CARRIAGES[activeFlatIdx] ?? CARRIAGES[0];
  const activeStop = cur.stop;
  const weather = mixSky(activeStop.sky, activeStop.sky, 0).weather;

  useEffect(
    () =>
      journey.onFrame((s, _dt, sample) => {
        const el = ref.current;
        if (!el) return;
        const shell = el.closest(".rx-shell") ?? el;
        const sky = mixSky(sample.from.sky, sample.to.sky, sample.localT);
        const season = mixSeason(sample.from.season, sample.to.season, sample.localT);

        frame.night = Math.max(0, Math.min(1, (0.3 - sky.sun) / 0.9));
        frame.tunnel = tunnelAt(sample.progress);
        frame.progress = sample.progress;
        frame.season = season.id;
        frame.particle = season.particle;
        const v = Math.min(1.4, Math.abs(s.velocity) / PROJECT.maxSpeed);
        const tilt = Math.max(-1, Math.min(1, s.velocity / PROJECT.maxSpeed));

        const st = el.style;
        st.setProperty("--d", s.distance.toFixed(1));
        st.setProperty("--v", v.toFixed(3));
        st.setProperty("--tilt", tilt.toFixed(3));
        st.setProperty("--progress", sample.progress.toFixed(4));
        st.setProperty("--night", Math.max(frame.night, frame.tunnel).toFixed(3));
        st.setProperty("--tunnel", frame.tunnel.toFixed(3));
        for (const k of ["top", "bottom", "far", "near", "light"]) st.setProperty("--" + k, sky[k]);
        st.setProperty("--sun", sky.sun.toFixed(3));

        const sh = shell.style;
        sh.setProperty("--mat", season.mat);
        sh.setProperty("--panel", season.panel);
        sh.setProperty("--accent", season.accent);
        sh.setProperty("--accent-soft", season.accentSoft);
        sh.setProperty("--badge", season.badge);
        sh.setProperty("--grade-a", season.gradeA);
        sh.setProperty("--grade-b", season.gradeB);
        sh.setProperty("--flare", season.flare);
        sh.setProperty("--tilt", tilt.toFixed(3));
      }),
    [],
  );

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

        {/* Two-tone rim-lit Makoto Shinkai painted cumulus clouds */}
        <div className="rx-clouds" aria-hidden="true">
          {CLOUDS.map((c) => (
            <svg
              key={c.id}
              className="rx-cloud"
              viewBox="0 0 240 84"
              style={{
                top: c.top,
                width: `${c.w}px`,
                opacity: c.op,
                animationDuration: `${c.dur}s`,
                animationDelay: `${c.delay}s`,
              }}
            >
              {/* Soft twilight shadow base */}
              <path
                d="M18 72h202c12 0 18-8 18-17 0-9-7-16-16-17-3-15-17-26-34-26-12 0-23 6-29 15-6-6-14-10-24-10-16 0-30 11-32 27-5-2-10-3-15-3-15 0-28 10-30 24-6 1-24 2-40 7Z"
                fill="var(--grade-a)"
                opacity="0.65"
              />
              {/* Sunlit luminous upper rim */}
              <path
                d="M36 62h168c10 0 16-6 16-14 0-8-6-13-14-14-3-13-15-22-30-22-11 0-20 5-25 13-5-5-12-9-21-9-14 0-26 9-28 22-4-2-9-2-13-2-13 0-23 8-25 20-8 1-19 2-28 6Z"
                fill="currentColor"
                opacity="0.92"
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
          <Layer key={l.id} l={l} />
        ))}
        <div className="rx-horizon-mist" aria-hidden="true" />
        <div className="rx-track" />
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
              </div>
              <div className="rx-platform-deck" />
            </div>
          ))}
        </div>
        <Train />
        {LAYERS.filter((l) => l.front).map((l) => (
          <Layer key={l.id} l={l} />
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

      {/* Subtle atmospheric zenith readability veil + cursor spotlight + subtle film grain + live seasonal FX canvas */}
      <div className="rx-sky-veil" aria-hidden="true" />
      <div className="rx-spotlight" aria-hidden="true" />
      <div className="rx-grain" aria-hidden="true" />
      <FxCanvas />
    </div>
  );
}
