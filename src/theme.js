// src/theme.js - light or dark: the fan's choice is kept in the browser (index.html puts it on before the first paint)
import { flushSync } from "react-dom";

const KEY = "rose-theme";
const PAGES = /^\/(gallery|all-schedule|planner|merch|donation|boss-battle)?\/?$/; // the pages that have a dark side; the same list stands in index.html

export const hasDark = (path) => PAGES.test(path);

export function savedDark() {
  try { return localStorage.getItem(KEY) === "dark"; } catch { return false; }
}

export function wearDark(on) {
  if (on) document.documentElement.dataset.theme = "dark";
  else delete document.documentElement.dataset.theme;
}

// the new colours spread over the page in a circle from the button
export function switchDark(on, button, change) {
  try { localStorage.setItem(KEY, on ? "dark" : "light"); } catch { /* the choice then lasts for this visit */ }
  if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { change(); return; }
  const root = document.documentElement;
  const { left, top, width, height } = button.getBoundingClientRect();
  const x = left + width / 2;
  const y = top + height / 2;
  const far = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  root.classList.add("theme-turning");
  const turn = document.startViewTransition(() => flushSync(change));
  turn.ready.then(() => root.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
    { duration: 750, easing: "cubic-bezier(.45, 0, .2, 1)", pseudoElement: "::view-transition-new(root)" },
  )).catch(() => {});
  turn.finished.finally(() => root.classList.remove("theme-turning"));
}
