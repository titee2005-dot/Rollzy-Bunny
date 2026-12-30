// src/MoreMoments.jsx - the shelf below Highlights: every other clip with Rose from the official channels, one row to slide, sorted by kind. A clip that is pressed plays in the theatre at once
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { cover, coverSize, middleCover, middleSize, moreClips } from "./videos.js";
import "./MoreMoments.css";

function MoreMoments({ onPlay }) {
  const shelf = useRef(null);
  const [tab, setTab] = useState(0);
  const [ends, setEnds] = useState([true, false]); // is the row at its first, at its last clip
  const [name, list] = moreClips[tab];
  const look = () => {
    const row = shelf.current;
    if (!row) return; // the page was left meanwhile
    const now = [row.scrollLeft < 8, row.scrollLeft + row.clientWidth > row.scrollWidth - 8];
    setEnds((old) => (old[0] === now[0] && old[1] === now[1] ? old : now));
  };
  useEffect(() => {
    const watch = new ResizeObserver(look);
    watch.observe(shelf.current);
    return () => watch.disconnect();
  }, [tab]);
  const slide = (way) => shelf.current.scrollBy({ left: way * shelf.current.clientWidth, behavior: "smooth" });

  return (
    <div className="mm">
      <h3 className="mm-name" lang="en">More Moments</h3>
      <div className="mm-bar">
        <div className="mm-tabs" role="group" aria-label="หมวดคลิป">
          {moreClips.map(([label, clips], index) => (
            <button key={label} type="button" aria-pressed={index === tab} onClick={() => setTab(index)}>{label}<small>{clips.length}</small></button>
          ))}
        </div>
        <div className="mm-ways">
          <button type="button" aria-label="คลิปก่อนหน้า" disabled={ends[0]} onClick={() => slide(-1)}><ChevronLeft aria-hidden="true" /></button>
          <button type="button" aria-label="คลิปถัดไป" disabled={ends[1]} onClick={() => slide(1)}><ChevronRight aria-hidden="true" /></button>
        </div>
      </div>
      <ul key={name} ref={shelf} className="mm-shelf" aria-label={name} onScroll={look}>
        {list.map((clip) => (
          <li key={clip.id} className={clip.tall ? "mm-tall" : undefined}>
            <button type="button" aria-label={`เล่น ${clip.title} ${clip.kind}`} onClick={() => onPlay(clip, [name, list])}>
              <span className="mm-shot">
                <img src={(clip.tall ? cover : middleCover)(clip.id)} alt="" {...(clip.tall ? coverSize : middleSize)} loading="lazy" draggable="false" />
                <time><Play aria-hidden="true" />{clip.time}</time>
              </span>
              <span className="mm-words"><b>{clip.title}</b><small>{clip.kind}</small></span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default MoreMoments;
