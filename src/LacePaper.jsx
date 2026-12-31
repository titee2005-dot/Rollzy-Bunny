// src/LacePaper.jsx - the lace paper under a song. The scallops are counted out and drawn to the size of the card, so every edge ends on a whole one in every browser (Safari rounds the tiles of a repeated background and leaves a strip of cut scallops at the end)
import { useLayoutEffect, useRef } from "react";

const lace = (width, height, pitch) => {
  const across = Math.max(2, Math.round(width / pitch));
  const down = Math.max(2, Math.round(height / pitch));
  const [w, h] = [width / across, height / down];
  const [rx, ry] = [w / 2, h / 2];
  const at = (value) => value.toFixed(2);
  let path = `M${at(rx)} ${at(ry)}H${at(width - rx)}V${at(height - ry)}H${at(rx)}Z`;
  for (let row = 0; row < down; row += 1) {
    const edge = row === 0 || row === down - 1;
    for (let column = 0; column < across; column += edge ? 1 : across - 1) {
      path += `M${at(column * w)} ${at((row + 0.5) * h)}a${at(rx)} ${at(ry)} 0 1 1 ${at(w)} 0a${at(rx)} ${at(ry)} 0 1 1 ${at(-w)} 0Z`;
    }
  }
  return path;
};

function LacePaper() {
  const box = useRef(null);
  const line = useRef(null);

  useLayoutEffect(() => {
    const draw = () => {
      const { clientWidth: width, clientHeight: height } = box.current;
      if (!width || !height) return;
      const style = getComputedStyle(box.current);
      line.current.setAttribute("d", lace(width, height, parseFloat(style.getPropertyValue("--lace")) * parseFloat(style.fontSize)));
    };
    draw();
    const watch = new ResizeObserver(draw);
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  return <div ref={box} className="dc-paper" aria-hidden="true"><svg><path ref={line} /></svg></div>;
}

export default LacePaper;
