// src/Bunny.jsx - the white bunny of the site, drawn after the ears in the Rollzy Bunny logo. It holds on to the upper edge of a picture (Gallery)
// or lends its ears to a round photo (iAM48). Every pose: its drawing, its size and the line in it that lies on the edge
import "./Bunny.css";

const left = <g className="bny-ear"><path d="M37 42C27 31 21 12 27 5.5C33.5 0 45 15 47 38Z" /><path className="bny-in" d="M37.5 34C31.5 26 26.5 14 29.5 11C33 10 40 21 42 33Z" /></g>;
const eyes = (y) => <g className="bny-eyes"><ellipse cx="38.5" cy={y} rx="2.3" ry="2.9" /><ellipse cx="57.5" cy={y} rx="2.3" ry="2.9" /></g>;

const poses = {
  /** looks over the edge, one ear bent */
  peek: { size: [96, 76], edge: 64, art: <>
    {left}
    <g className="bny-ear bny-ear--right"><path d="M51 38C52 22 57 8 66 6C73 5 79 12 82 20C85 28 82 32 77.5 29C73 26 70 21 66.5 20C64 25 63 33 62 42Z" /><path className="bny-in" d="M55.5 34C56.5 24 60 14 65.5 12C63 18 60 26 59 35Z" /></g>
    <path d="M22 64C21.3 61.8 21 59.5 21 57C21 41 32 33 48 33C64 33 75 41 75 57C75 59.5 74.7 61.8 74 64" />
    <g className="bny-blush"><ellipse cx="32" cy="58" rx="4.2" ry="2.5" /><ellipse cx="64" cy="58" rx="4.2" ry="2.5" /></g>
    {eyes(52)}
    <path className="bny-nose" d="M46.2 56H49.800L48 58Z" />
    <rect x="23.5" y="59" width="13" height="14" rx="6.5" /><rect x="59.5" y="59" width="13" height="14" rx="6.5" />
  </> },
  /** hides: only the eyes come up */
  low: { size: [96, 68], edge: 56, art: <>
    {left}
    <g className="bny-ear bny-ear--right"><path d="M59 42C69 31 75 12 69 5.500C62.5 0 51 15 49 38Z" /><path className="bny-in" d="M58.5 34C64.5 26 69.5 14 66.5 11C63 10 56 21 54 33Z" /></g>
    <path d="M21 56C21.3 41 32 33 48 33C64 33 74.7 41 75 56" />
    {eyes(49.5)}
    <rect x="17" y="51" width="13" height="14" rx="6.5" /><rect x="66" y="51" width="13" height="14" rx="6.5" />
  </> },
  /** sleeps on the edge, one paw hangs down */
  nap: { size: [124, 71], edge: 58, art: <>
    <circle cx="13.5" cy="45" r="8" />
    <path d="M14 58C8 38 24 21 50 21C66 21 80 26 88 36V58" />
    <path d="M76 58C68 45 76 27 92 27C106 27 114 37 113 47C112 55 105 58 98 58" />
    <g className="bny-ear bny-ear--back"><path d="M86 29C76 16 56 8 48 11.500C42 16 60 30 80 34Z" /><path className="bny-in" d="M79 27.500C71 19 59 14 53.5 15.500C55 19 66 26 77 29.500Z" /></g>
    <path className="bny-lid" d="M92 43Q95.5 46.5 99 43" />
    <g className="bny-blush"><ellipse cx="92" cy="50" rx="4" ry="2.4" /></g>
    <path className="bny-nose" d="M109.5 42.500L111 45" />
    <rect x="79" y="53" width="12.5" height="15" rx="6.2" />
  </> },
  /** only the ears, to stand behind something round */
  ears: { size: [60, 46], edge: 46, art: <>
    <g className="bny-ear"><path d="M14 46C7 32 5 10 11 5C18 1 27 20 28 46" /><path className="bny-in" d="M16.5 42C12.5 30 10.5 15 13 12C17 12 22 26 23.5 42Z" /></g>
    <g className="bny-ear bny-ear--right"><path d="M32 46C33 24 38 8 46 6C53 5 57 13 58 21C58.5 28 55 29 52 25.500C50 23 48.5 21.5 47 22C46 28 46 36 46.5 46" /><path className="bny-in" d="M36.5 42C37 28 40 15 45 12C44 20 42 31 42 42Z" /></g>
  </> },
};

/** at: how far from the left the bunny holds on, in % of the picture */
function Bunny({ pose, at }) {
  const { size: [width, height], edge, art } = poses[pose];
  return (
    <i className={`bny bny--${pose}`} style={{ "--at": at === undefined ? undefined : `${at}%`, "--up": `${(-edge / height) * 100}%` }} aria-hidden="true">
      <svg viewBox={`0 0 ${width} ${height}`}>{art}</svg>
    </i>
  );
}

export default Bunny;
