// src/FluffyFrame.jsx - a frame of Gallery that is a fluffy bunny: it looks over the picture and holds it with both paws.
// The curls are drawn for the size the frame has on the page, so they are never stretched
import { useLayoutEffect, useRef, useState } from "react";
import { cloud, frames } from "./photoFrames.js";

const Ear = ({ right }) => (
  <g transform={`translate(${right ? 27 : -27} 8) scale(${right ? -1 : 1} 1) rotate(-9)`}>
    <g className="ga-ear"><path d="M-9 6C-18 -12 -20 -38 -12 -44C-3 -48 9 -24 11 6Z" /><path className="ga-in" d="M-5 -3C-11 -16 -12.5 -32 -9.5 -35.5C-4 -36 3 -18 5 -3Z" /></g>
  </g>
);

function FluffyFrame({ children }) {
  const fur = useRef(null);
  const [[width, height], setSize] = useState([0, 0]);

  useLayoutEffect(() => {
    const frame = fur.current.parentElement;
    const measure = () => {
      const unit = parseFloat(getComputedStyle(frame).paddingLeft) / frames.fluffy[1];
      if (unit > 0) setSize([Math.round((frame.offsetWidth / unit) * 10) / 10, Math.round((frame.offsetHeight / unit) * 10) / 10]);
    };
    const watch = new ResizeObserver(measure);
    watch.observe(frame);
    measure();
    return () => watch.disconnect();
  }, []);

  const view = `0 0 ${width || 1} ${height || 1}`;
  const middle = `translate(${width / 2} 0)`;
  return (
    <>
      <svg ref={fur} className="ga-fur" viewBox={view} aria-hidden="true">
        {width > 0 && <>
          <g transform={middle}><Ear /><Ear right /></g>
          <path d={cloud(width, height)} />
          <g transform={middle}>
            <g className="ga-eyes"><ellipse cx="-19" cy="28" rx="3.1" ry="3.9" /><ellipse cx="19" cy="28" rx="3.1" ry="3.9" /></g>
            <g className="ga-blush"><ellipse cx="-31" cy="36" rx="6" ry="3.5" /><ellipse cx="31" cy="36" rx="6" ry="3.5" /></g>
            <path className="ga-nose" d="M-2.6 32.5H2.6L0 35Z" />
          </g>
        </>}
      </svg>
      {children}
      <svg className="ga-fur" viewBox={view} aria-hidden="true">
        {width > 0 && <g transform={middle}><rect x="-64" y="44" width="22" height="17" rx="8.5" /><rect x="42" y="44" width="22" height="17" rx="8.5" /></g>}
      </svg>
    </>
  );
}

export default FluffyFrame;
