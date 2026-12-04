import { useEffect, useRef, useState } from "react";
import World from "./scene/World.jsx";
import { CinemaHud, PassportModal, PhotoLightbox, VideoLightbox } from "./ui/Overlay.jsx";
import { IntroCurtain, RecapFinale } from "./ui/RecapScenes.jsx";
import { useControls } from "./engine/useControls.js";
import { journey, useJourney } from "./engine/store.js";
import { startSound } from "./engine/sound.js";

export default function RoseExpress() {
  const [lang, setLang] = useState("th");
  const frameRef = useRef(null);
  const autoPlay = useJourney((s) => s.autoPlay);
  const introDone = useJourney((s) => s.introDone);

  useControls();
  useEffect(() => startSound(), []);

  const onPointerMove = (e) => {
    const el = frameRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const nx = (x / r.width) * 2 - 1;
    const ny = (y / r.height) * 2 - 1;
    el.style.setProperty("--px", `${x.toFixed(1)}px`);
    el.style.setProperty("--py", `${y.toFixed(1)}px`);
    el.style.setProperty("--mx", nx.toFixed(3));
    el.style.setProperty("--my", ny.toFixed(3));
    el.classList.add("has-pointer");
  };

  const onPointerLeave = () => {
    const el = frameRef.current;
    if (!el) return;
    el.classList.remove("has-pointer");
    el.style.setProperty("--mx", "0");
    el.style.setProperty("--my", "0");
  };

  const onStageClick = (e) => {
    if (e.target.closest?.("button, a, .rx-portal, .rx-train, .rx-top, .rx-rail")) return;
    journey.burst(e.clientX, e.clientY);
  };

  return (
    <main className={`rx-shell ${autoPlay ? "is-cruising" : ""} ${introDone ? "is-boarded" : "is-intro"}`} lang={lang}>
      <div
        ref={frameRef}
        className="rx-viewport"
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        onClick={onStageClick}
      >
        <World lang={lang} />
        <CinemaHud lang={lang} setLang={setLang} />
        <VideoLightbox />
        <PhotoLightbox />
        <PassportModal lang={lang} />
        <RecapFinale lang={lang} />
        <div className="rx-letterbox" aria-hidden="true">
          <i />
          <i />
        </div>
        <IntroCurtain lang={lang} />
      </div>
    </main>
  );
}
