// src/Highlight.jsx - pictures that hang on a cord across the page: one clip is open as a wide screen, the others hang beside it. Every picture is the clip's own YouTube cover. A small one that is pressed changes to the big place; play opens the same theatre as Discography (VideoTheatre.jsx)
import { useRef, useState } from "react";
import { Play } from "lucide-react";
import VideoTheatre from "./VideoTheatre.jsx";
import YouTubeLink from "./YouTubeLink.jsx";
import { clips, cover, coverSize } from "./videos.js";
import { useSeen } from "./useSeen.js";
import { useOnePlayer } from "./useOnePlayer.js";
import GardenHead from "./GardenHead.jsx";
import MoreMoments from "./MoreMoments.jsx";
import "./Videos.css";

function Highlight() {
  const section = useRef(null);
  const [, seen] = useSeen(section, 0.3);
  const [now, setNow] = useState(clips[0]);
  const [other, setOther] = useState(null); // a clip of More Moments with its list, while it plays
  const [playing, start, stop] = useOnePlayer("highlight");
  const play = (clip, list) => { setOther(clip ? { clip, list } : null); start(); };

  return (
    <section id="highlight" ref={section} className={`vd hl ${seen ? "vd--in" : ""}`}>
      <div className="vd-inner">
        <GardenHead title="Highlights" note="คลิปน่ารัก ๆ ของโรส" />
        <div className="hl-body">
          <svg className="hl-cord" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1C25 8 75 8 100 1" /></svg>
          <div className="hl-row">
            <svg className="hl-cord hl-cord--low" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1C25 8 75 8 100 1" /></svg>
            <article className="hl-card hl-card--open" style={{ "--n": 0 }}>
              <i className="hl-peg" aria-hidden="true" />
              <div className="hl-photo" key={now.id}>
                <button type="button" aria-label={`เล่นวิดีโอ ${now.title}`} onClick={() => play()}>
                  <span className="vd-shot"><img src={cover(now.id)} alt="" {...coverSize} loading="lazy" draggable="false" /></span>
                  <span className="vd-play"><Play aria-hidden="true" />เล่นวิดีโอ</span>
                </button>
              </div>
              <div className="hl-words" key={now.title}>
                <div>
                  <p className="vd-ribbon"><span>{now.kind} · {now.by} · {now.time}</span></p>
                  <h3>{now.title}</h3>
                </div>
                <YouTubeLink id={now.id} />
              </div>
            </article>
            {clips.filter((clip) => clip !== now).map((clip, index) => (
              <article key={index} className="hl-card" style={{ "--n": index + 1 }}>
                <i className="hl-peg" aria-hidden="true" />
                <button type="button" className="hl-pick" key={clip.id} aria-label={`เลือก ${clip.title}`} onClick={() => setNow(clip)}>
                  <span className="hl-photo vd-shot">
                    <img src={cover(clip.id)} alt="" {...coverSize} loading="lazy" draggable="false" />
                    <time>{clip.time}</time>
                  </span>
                  <span className="hl-name"><small>{clip.kind}</small><b>{clip.title}</b></span>
                </button>
              </article>
            ))}
          </div>
        </div>
        <MoreMoments onPlay={play} />
      </div>
      {playing && (other
        ? <VideoTheatre song={other.clip} lists={[other.list]} onPick={(clip) => setOther({ ...other, clip })} onClose={stop} />
        : <VideoTheatre song={now} lists={[["Highlights", clips]]} onPick={setNow} onClose={stop} />)}
    </section>
  );
}

export default Highlight;
