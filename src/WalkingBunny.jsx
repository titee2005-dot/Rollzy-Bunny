// src/WalkingBunny.jsx - the bunny that walks along the upper edge of the footer, between a few flowers. Here is what it is made of;
// how its body is put together is in bunnyRig.js and what it does in bunnyLife.js
import { useEffect, useRef } from "react";
import { live } from "./bunnyLife.js";
import "./WalkingBunny.css";

const Pair = ({ part, wipe }) => <g data-part={part}><path className="wb-line" /><path className="wb-fur" />{wipe}</g>;
/** a leg: line, fur, and a patch of fur that lets its upper end grow out of the body */
const Leg = ({ part }) => <g data-part={part}><g><path className="wb-line" /><path className="wb-fur" /></g><path className="wb-fur" /></g>;
const Eye = ({ part }) => <g data-part={part}><g className="wb-eye"><ellipse rx="2.7" ry="3.5" /><circle cx=".8" cy="-1.3" r=".95" /></g><path className="wb-lid" d="M-3.4 -.4Q0 3 3.4 -.4" /></g>;
const Ear = ({ part }) => <g data-part={part}><g><path className="wb-line" /><path className="wb-fur" /></g><path className="wb-in" /></g>;

const flowers = {
  tulip: { size: [30, 56], art: <><path className="wb-stem" d="M15 55C14.500 44 15.500 34 15 24" /><path className="wb-leaf" d="M15 54C8 50 5 41 5.500 33C11 37 14.500 45 15 54Z" /><path className="wb-leaf" d="M15.500 54C20 50 24 44 24.500 37C19 40 16 47 15.500 54Z" />
    <path className="wb-bloom" d="M7.500 9.500C6 17 8 25.500 15 25.500C22 25.500 24 17 22.500 9.500L18.600 13L15 6.500L11.400 13Z" /></> },
  daisy: { size: [28, 46], art: <><path className="wb-stem" d="M14 45C15 36 13 28 14 16" /><path className="wb-leaf" d="M14 41C18 38 22 36 25 36.500C23 41 18 43 14 41Z" />
    {[0, 1, 2, 3, 4, 5, 6].map((n) => <ellipse key={n} className="wb-petal" cx="14" cy="6.800" rx="3.300" ry="5" transform={`rotate(${n * 51.4} 14 13)`} />)}<circle className="wb-heart" cx="14" cy="13" r="3.500" /></> },
  sprig: { size: [22, 60], art: <><path className="wb-stem" d="M11 59C12 44 10.500 28 11 12" /><path className="wb-leaf" d="M11 57C6 53 3.500 46 4 40C8.500 44 11 50 11 57Z" />
    {[[11, 7], [7.6, 13], [14.400, 14.500], [7.4, 20.500], [14.600, 22], [8, 28], [14, 29.500]].map(([x, y]) => <ellipse key={y} className="wb-bud" cx={x} cy={y} rx="3.200" ry="4.300" transform={`rotate(${(x - 11) * 7} ${x} ${y})`} />)}</> },
  grass: { size: [30, 20], art: <><path className="wb-leaf" d="M10 19C9 13 6 8 2.500 5.500C2.500 11 5 16 10 19Z" /><path className="wb-leaf" d="M14 19C12.500 12 13.500 6 16.500 1.500C19 7 18.500 14 14 19Z" /><path className="wb-leaf" d="M19 19C19.500 14 23 9.500 27.500 8C27 13.500 24 17.500 19 19Z" /></> },
};
/** kind, place on the ground in %, size, and colour of the bloom. The ones marked `wide` are left out on a phone */
const bed = [
  ["sprig", 5.5, 0.92, "", "wide"], ["tulip", 9, 1.04, "pink"], ["grass", 12.6, 1, "", "wide"],
  ["grass", 52, 0.86, ""],
  ["daisy", 78, 0.96, "", "wide"], ["grass", 86.5, 1, ""], ["tulip", 90, 0.96, "lilac"], ["daisy", 94, 0.86, "", "wide"],
];

function WalkingBunny() {
  const stage = useRef(null);
  const bunny = useRef(null);
  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop = () => {};
    const start = () => { stop(); stop = live(stage.current, bunny.current, [...stage.current.querySelectorAll(".wb-plant")].filter((one) => one.offsetWidth), calm.matches); };
    start();
    calm.addEventListener("change", start);
    return () => { calm.removeEventListener("change", start); stop(); };
  }, []);
  return (
    <div ref={stage} className="wb" aria-hidden="true">
      {bed.map(([kind, at, size, colour, wide]) => (
        <i key={at} className={["wb-plant", wide && "wb-plant--wide", colour && `wb-plant--${colour}`].filter(Boolean).join(" ")} style={{ "--at": `${at}%`, "--w": flowers[kind].size[0] * size, "--h": flowers[kind].size[1] * size }}>
          <svg viewBox={`0 0 ${flowers[kind].size.join(" ")}`}>{flowers[kind].art}</svg>
        </i>
      ))}
      <svg ref={bunny} className="wb-bunny" viewBox="-70 -160 140 164">
        <ellipse data-part="shade" className="wb-shade" cx="3" cy=".6" rx="31" ry="2.6" />
        <g data-part="under" className="wb-far"><Leg part="hind2" /><Leg part="hind1" /><Pair part="foot2" /><Pair part="foot1" /><Leg part="front2" /><Leg part="front1" /></g>
        <g data-part="tail"><path className="wb-tail" d="M-6.500 -3.800A4.300 4.300 0 0 1 -.6 -8A4.300 4.300 0 0 1 6.300 -4.600A4.300 4.300 0 0 1 6.600 3.200A4.300 4.300 0 0 1 .4 7.900A4.300 4.300 0 0 1 -6.300 4.300A4.500 4.500 0 0 1 -6.500 -3.800Z" /></g>
        <Pair part="body" />
        <g data-part="over" />
        <g data-part="ears"><Ear part="earL" /><Ear part="earR" /></g>
        <g data-part="head">
          <Pair part="skull" />
          <ellipse data-part="blushL" className="wb-blush" rx="4.4" ry="2.5" /><ellipse data-part="blushR" className="wb-blush" rx="4.4" ry="2.5" />
          <Eye part="eyeL" /><Eye part="eyeR" />
          <g data-part="nose"><path className="wb-nose" d="M-1.900 -1H1.900L0 1.100Z" /><path className="wb-mouth" d="M0 1.400V3M-3.200 3.700Q-1.400 5.400 0 3Q1.400 5.400 3.200 3.700" /></g>
        </g>
        <g data-part="top" />
      </svg>
    </div>
  );
}

export default WalkingBunny;
