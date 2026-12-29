import { useEffect, useRef } from "react";
import { peek } from "./draw.js";
import { useScale } from "./stage.js";

const W = 92, H = 76, EDGE = 66; // its canvas, and the line it holds on to
/** The bunny of the entrance behind the photo. It looks at the pointer, blinks, wiggles its ears, and is happy when it is touched or when cheer changes. */
export default function Bunny({ x, y, cheer, home, onPoke }) {
  const ref = useRef(null), joy = useRef(0), k = useScale();
  useEffect(() => { if (cheer) joy.current = performance.now(); }, [cheer]);
  useEffect(() => {
    const cv = ref.current, m = Math.max(1, Math.ceil(k * (devicePixelRatio || 1) - 0.02)), c = cv.getContext("2d"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches; cv.width = W * m; cv.height = H * m;
    let aim = home, seen = "", raf = 0, blink = 1800, wag = 3200, start = performance.now(), idle = 0; const at = [...home];
    const move = (e) => { const r = cv.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height * 0.7; aim = [Math.max(-4, Math.min(4, dx / 60)), Math.max(-2, Math.min(2, dy / 90))]; idle = performance.now(); };
    const step = (now) => {
      raf = requestAnimationFrame(step); const t = now - start, glad = now - joy.current < 1300 && joy.current > 0, g = (now - joy.current) / 1300; if (now - idle > 4000) aim = home;
      for (const i of [0, 1]) at[i] += (aim[i] - at[i]) * 0.14; if (t > blink + 130) blink = t + 1600 + Math.random() * 3200; if (t > wag + 420) wag = t + 2600 + Math.random() * 3600;
      const rise = Math.min(1, t / 420), low = calm ? 0 : Math.round(44 * (1 - rise) ** 2 - (glad ? Math.abs(Math.sin(g * Math.PI * 3)) * 5 * (1 - g) : 0) + (Math.sin(t / 900) > 0.3 ? 1 : 0));
      const ears = calm ? 0 : Math.round(20 * (glad ? Math.sin(g * Math.PI * 8) * 0.16 * (1 - g) : t > wag ? Math.sin(((t - wag) / 420) * Math.PI * 2) * 0.1 : 0)) / 20, look = at.map(Math.round), mood = glad ? "happy" : t > blink && !calm ? "shut" : "open", tap = glad ? (Math.floor(g * 8) % 2) * 3 : 0;
      const now2 = [low, ears, look, mood, tap].join(); if (now2 === seen) return; seen = now2; c.setTransform(m, 0, 0, m, 0, 0); c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = false; peek(c, W / 2, EDGE, { low, ears, look, mood, tap });
    };
    raf = requestAnimationFrame(step); addEventListener("pointermove", move, { passive: true }); return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); };
  }, [k, home]);
  return <button className="bun" title="กลับไปหน้าแรก" aria-label="กลับไปหน้าแรก" style={{ left: (x - W / 2) * k, top: (y - EDGE) * k, width: W * k, height: H * k }} onClick={() => { joy.current = performance.now(); onPoke(ref.current); }}><canvas ref={ref} aria-hidden="true" /></button>;
}
