// src/VideoTheatre.jsx - the clips of Discography and Highlight play here, over the whole page: a large screen with its words below, every other clip in a column beside it, and the playing cover, blurred, as the backdrop
import { useEffect, useRef } from "react";
import { Play, X } from "lucide-react";
import RoseO from "./RoseO.jsx";
import YouTubeLink from "./YouTubeLink.jsx";
import { cover, coverSize, middleCover, middleSize, player } from "./videos.js";

/** `lists` are the columns to choose from: [name, clips] */
function VideoTheatre({ song, lists, onPick, onClose }) {
  const box = useRef(null);
  const room = useRef(null);
  useEffect(() => {
    if (!box.current.open) box.current.showModal();
    room.current.focus({ preventScroll: true }); // else the browser puts a ring round the close button
    box.current.querySelector('.th-side [aria-pressed="true"]')?.scrollIntoView({ block: "nearest" }); // a clip far down the list
  }, []);
  const close = () => box.current.close(); // the browser then gives the focus back to the play button

  return (
    <dialog ref={box} className="th" aria-label={`กำลังเล่น ${song.title}`} onClose={onClose} onClick={(event) => { if (event.target === box.current || event.target.classList.contains("th-room")) close(); }}>
      <div className="th-back" aria-hidden="true"><img key={song.id} src={cover(song.id)} alt="" {...coverSize} /></div>
      <div ref={room} className="th-room" tabIndex={-1}>
        <header>
          <p><RoseO />Playing now</p>
          <button type="button" className="th-close" aria-label="ปิด" onClick={close}><X aria-hidden="true" /></button>
        </header>
        <div className={`th-screen ${song.tall ? "th-screen--tall" : ""}`}><iframe key={song.id} src={player(song.id)} title={song.title} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen /></div>
        <div className="th-words" key={song.id} aria-live="polite">
          <div>
            <p>{song.kind} · {song.date ?? song.by}</p>
            <h3>{song.title}</h3>
          </div>
          <YouTubeLink id={song.id} />
        </div>
        <div className="th-side">
          {lists.map(([name, clips]) => (
            <section key={name} aria-label={name}>
              <h4>{name}</h4>
              <ul>
                {clips.map((one) => (
                  <li key={one.id}>
                    <button type="button" aria-pressed={one === song} onClick={() => onPick(one)}>
                      <span className="th-thumb"><img src={middleCover(one.id)} alt="" {...middleSize} draggable="false" />{one === song ? <i><s /><s /><s /></i> : <Play aria-hidden="true" />}</span>
                      <span><b>{one.title}</b><small>{one === song ? "กำลังเล่น" : one.kind}</small></span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </dialog>
  );
}

export default VideoTheatre;
