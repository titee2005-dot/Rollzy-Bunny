// src/Discography.jsx - her songs in two lists, Music Video and Performance. Every song is a whole card: lace frame, cover and words. On a computer the cards stand in one row and move along together; on smaller screens one card shows and a fixed list below picks it. Play opens the theatre (VideoTheatre.jsx)
import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import LacePaper from "./LacePaper.jsx";
import RoseO from "./RoseO.jsx";
import VideoTheatre from "./VideoTheatre.jsx";
import YouTubeLink from "./YouTubeLink.jsx";
import { cover, coverSize, middleCover, middleSize, songLists, songs } from "./videos.js";
import { useSeen } from "./useSeen.js";
import { useOnePlayer } from "./useOnePlayer.js";
import GardenHead from "./GardenHead.jsx";
import "./Videos.css";

const inList = (list) => songs.filter((song) => song.list === list);
const places = { "-1": "left", 0: "middle", 1: "right", 2: "far" };
/** where a song stands when `chosen` is in the middle: 0 there, 1 at its right, -1 at its left, 2 out of sight */
const placeOf = (song, chosen) => {
  const mine = inList(song.list);
  const steps = (mine.indexOf(song) - mine.indexOf(chosen) + mine.length) % mine.length;
  if (steps < 2) return steps;
  return steps === mine.length - 1 ? -1 : 2;
};

function Bow() {
  return (
    <svg className="dc-bow" viewBox="0 0 120 74" aria-hidden="true">
      <path d="M57 33C48 45 39 55 28 66L41 63L46 72C54 60 60 47 63 35ZM63 33C72 45 81 55 92 66L79 63L74 72C66 60 60 47 57 35Z" />
      <path d="M60 27C45 6 19 1 10 12C3 22 7 41 18 45C32 49 50 39 60 31ZM60 27C75 6 101 1 110 12C117 22 113 41 102 45C88 49 70 39 60 31Z" />
      <path className="dc-fold" d="M50 28C41 21 30 18 21 22M50 32C42 35 33 37 25 35M70 28C79 21 90 18 99 22M70 32C78 35 87 37 95 35" />
      <rect x="50" y="20" width="20" height="18" rx="7" />
    </svg>
  );
}

function Discography() {
  const section = useRef(null);
  const [, seen] = useSeen(section);
  const [{ now, was }, setView] = useState({ now: songs[0], was: null });
  const [kept, setKept] = useState(() => Object.fromEntries(songLists.map(([id]) => [id, inList(id)[0]]))); // each list keeps its own place
  const [moving, setMoving] = useState(false); // while the row moves the cards do not answer the mouse, so nothing breaks into the movement
  const [playing, start, stop] = useOnePlayer("discography");

  useEffect(() => {
    if (!moving) return undefined;
    const timer = setTimeout(() => setMoving(false), 720);
    return () => clearTimeout(timer);
  }, [moving, now]);

  const pick = (next) => {
    if (next === now) return;
    setView({ now: next, was: now });
    setMoving(true);
    setKept({ ...kept, [next.list]: next });
  };

  const card = (song) => {
    const open = song.list === now.list;
    const place = placeOf(song, kept[song.list]);
    const middle = open && place === 0;
    // the card at one end of the row goes out there and comes in at the other end
    const round = open && was?.list === now.list && place !== 0 && placeOf(song, was) === -place;
    return (
      <li key={song.id} className={`dc-card dc-${places[place]} ${open ? "" : "dc-off"} ${round ? `dc-round-${places[place]}` : ""}`}>
        <div className="dc-whole" inert={!middle}>
          <LacePaper />
          <button type="button" className="dc-screen" aria-label={`เล่นวิดีโอ ${song.title}`} onClick={start}><span className="vd-shot"><img src={cover(song.id)} alt="" {...coverSize} loading="lazy" draggable="false" /></span><span className="vd-play"><Play aria-hidden="true" />เล่นวิดีโอ</span></button>
          <Bow />
          <div className="dc-words">
            <p className="dc-tag"><RoseO />{song.badge}</p>
            <div className="dc-text">
              <h3>{song.title}</h3>
              <p className="dc-kind">{song.kind} · {song.date}</p>
            </div>
            <YouTubeLink id={song.id} />
            <p className="dc-name" aria-hidden="true"><b>{song.title}</b>{song.kind}</p>
          </div>
        </div>
        {open && !middle && <button type="button" className="dc-pick" aria-label={`เลือก ${song.title} ${song.kind}`} onClick={() => pick(song)} />}
      </li>
    );
  };

  return (
    <section id="discography" ref={section} className={`vd dc ${seen ? "vd--in" : ""}`}>
      <GardenHead title="Discography" note="เพลงและการแสดงของโรส" />
      <div className="dc-tabs" role="group" aria-label="เลือกประเภทวิดีโอ" style={{ "--tab": songLists.findIndex(([id]) => id === now.list) }}>
        {songLists.map(([id, name]) => <button key={id} type="button" aria-pressed={id === now.list} onClick={() => pick(kept[id])}>{name}</button>)}
      </div>

      <div className="dc-stage">
        <ul className={moving ? "dc-cards dc-moving" : "dc-cards"}>{songs.map(card)}</ul>
        <ul className="dc-picks" key={now.list}>
          {inList(now.list).map((song) => (
            <li key={song.id}>
              <button type="button" aria-pressed={song === now} onClick={() => pick(song)}>
                <img src={middleCover(song.id)} alt="" {...middleSize} draggable="false" />
                <span><b>{song.title}</b><small>{song.kind}</small></span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {playing && <VideoTheatre song={now} lists={songLists.map(([id, name]) => [name, inList(id)])} onPick={pick} onClose={stop} />}
    </section>
  );
}

export default Discography;
