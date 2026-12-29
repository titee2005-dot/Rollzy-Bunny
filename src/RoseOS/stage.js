import { createContext, useContext, useEffect, useState } from "react";

/** The size of one pixel of the drawing, in pixels of the page. */
export const Scale = createContext(3);
export const useScale = () => useContext(Scale);
/** The computer view is 456 by 256 of these pixels, the phone view 195 wide. */
export const WIDE = [456, 256], TALL = 195;

function measure() {
  const W = document.documentElement.clientWidth, H = innerHeight, d = devicePixelRatio || 1, wide = W >= 860 && W / H >= 1.15, raw = wide ? Math.min(W / WIDE[0], H / WIDE[1]) : Math.min(W, 520) / TALL;
  // whole screen pixels look sharpest; take them when that changes the size only a little
  const near = Math.round(raw * d) / d, k = near <= raw * 1.004 && near > raw * 0.93 ? near : raw;
  return { wide, k, W: W / k, H: H / k, px: W };
}
/** The view, measured again when the window changes. On a phone the address bar that slides away changes nothing. */
export function useStage() {
  const [s, set] = useState(measure);
  useEffect(() => { const see = () => set((old) => { const next = measure(); return next.px === old.px && !next.wide && !old.wide && matchMedia("(pointer: coarse)").matches ? old : next; }); addEventListener("resize", see); return () => removeEventListener("resize", see); }, []);
  return s;
}
/** A size near the wished one at which every pixel of a drawing covers whole pixels of the screen, when there is one. */
export function crisp(k, want) { const d = k * (devicePixelRatio || 1), s = Math.round(want * d) / d; return s > want * 1.08 || s < want * 0.85 ? want : s; }
/** Where a thing lies: [x, y, width, height] in drawing pixels. */
export const spot = (k, [x, y, w, h]) => ({ left: x * k, top: y * k, width: w * k, height: h * k });
