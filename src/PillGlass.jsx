// src/PillGlass.jsx - the clear glass of the menu. In Chrome and Edge its rim also bends the picture behind it
import { useEffect, useRef } from "react";

// the other browsers cannot bend what lies behind an element; there the glass is only clear and softly blurred
const BENDS = !!navigator.userAgentData?.brands?.some(({ brand }) => brand === "Chromium");
const RIM = 20; // how far in from the edge the glass bends, in pixels
const BEND = 26; // how much it bends at the very edge

// red says how far to look sideways, green how far up or down, the middle value means straight through
function rimMap(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext("2d");
  const map = pen.createImageData(width, height);
  const r = height / 2;
  for (let y = 0, at = 0; y < height; y++) {
    for (let x = 0; x < width; x++, at += 4) {
      const dx = x + 0.5 - Math.min(Math.max(x + 0.5, r), width - r);
      const dy = y + 0.5 - r;
      const far = Math.hypot(dx, dy) || 1;
      const push = Math.max(0, 1 - Math.max(0, r - far) / RIM) ** 2;
      map.data[at] = 127.5 - (dx / far) * push * 127.5;
      map.data[at + 1] = 127.5 - (dy / far) * push * 127.5;
      map.data[at + 2] = 128;
      map.data[at + 3] = 255;
    }
  }
  pen.putImageData(map, 0, 0);
  return canvas.toDataURL();
}

function PillGlass() {
  const glass = useRef(null);
  const image = useRef(null);

  useEffect(() => {
    if (!BENDS) return;
    let wait = 0;
    const draw = () => {
      const width = glass.current?.offsetWidth;
      const height = glass.current?.offsetHeight;
      if (!width || !height) return;
      image.current.setAttribute("width", width);
      image.current.setAttribute("height", height);
      image.current.setAttribute("href", rimMap(width, height));
    };
    const watch = new ResizeObserver(() => {
      clearTimeout(wait);
      wait = setTimeout(draw, 120);
    });
    draw();
    watch.observe(glass.current);
    return () => {
      clearTimeout(wait);
      watch.disconnect();
    };
  }, []);

  return (
    <>
      <span className={`pill-glass${BENDS ? " pill-glass--bends" : ""}`} ref={glass} aria-hidden="true" />
      {BENDS && (
        <svg className="pill-lens" width="0" height="0" aria-hidden="true">
          <filter id="pill-lens" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
            <feImage ref={image} x="0" y="0" preserveAspectRatio="none" result="rim" />
            <feDisplacementMap in="SourceGraphic" in2="rim" scale={BEND * 2} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}
    </>
  );
}

export default PillGlass;
