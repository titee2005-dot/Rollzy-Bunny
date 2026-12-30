// src/GardenHead.jsx - the heading of a section: its name as large as a poster, with the rose of the cover for the "o".
// Two small petals lie beside every name
import { useRef } from "react";
import RoseO from "./RoseO.jsx";
import { useSeen } from "./useSeen.js";
import "./GardenHead.css";

/** where the two petals lie beside the name: [left %, top em, em wide, turned, 1 = lavender] */
const petals = [[0.1, -0.02, 0.36, 34, 0], [0.4, 0.42, 0.24, -38, 1]];

function Petal({ spot: [away, top, wide, turn, lavender], n }) {
  return (
    <i className={lavender ? "gh-petal gh-petal--lav" : "gh-petal"} style={{ left: `calc(100% + ${away}em)`, top: `${top}em`, width: `${wide}em`, "--turn": `${turn}deg`, "--n": n }}>
      <svg viewBox="0 0 24 24"><path d="M12 23C6.6 19.4 3.4 13.4 4.2 7.6C4.8 3.2 8.2.4 10.4 1.4L12.2 4.6L14.4 1.6C17 .8 19.8 4 20 8.2C20.3 14 17 19.6 12 23Z" /><path className="gh-fold" d="M12 23C9.8 17 9.8 10.4 12.2 4.6L10.4 1.4C8.2.4 4.8 3.2 4.2 7.6C3.4 13.4 6.6 19.4 12 23Z" /></svg>
    </i>
  );
}

/** the letters of the name. The first "o" is the rose; a name without one wears it as the dot of its first "i" */
function Letters({ title }) {
  const o = title.indexOf("o");
  const dot = o < 0 ? title.indexOf("i") : -1;
  let n = 0;
  return title.split(" ").map((word, at) => {
    const letters = [...word].map((letter) => {
      const here = n;
      n += 1;
      const style = { "--n": here };
      if (here === o) return <span key={here} className="gh-l gh-o" style={style}><RoseO /></span>;
      if (here === dot) return <span key={here} className="gh-l gh-i" style={style}>ı<RoseO /></span>;
      return <span key={here} className="gh-l" style={style}>{letter}</span>;
    });
    n += 1; // the space
    return <span key={at} className="gh-word">{letters}</span>;
  });
}

function GardenHead({ title, note, left = false }) {
  const head = useRef(null);
  const [, seen] = useSeen(head, 0.5);

  return (
    <div ref={head} className={`gh ${left ? "gh--left" : ""} ${seen ? "gh--in" : ""}`} style={{ "--letters": title.length }}>
      <h2 className="gh-title" aria-label={title}>
        <span className="gh-name" aria-hidden="true">
          <Letters title={title} />
          {petals.map((spot, index) => <Petal key={index} spot={spot} n={index} />)}
        </span>
      </h2>
      {note && <p className="gh-note">{note}</p>}
    </div>
  );
}

export default GardenHead;
