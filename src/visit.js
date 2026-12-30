// src/visit.js - remembers that the home page has been shown in this visit: its entrances play the first time only.
// Loading the page anew (F5) starts over
const KEY = "rose-home-seen";
const kept = () => { try { return sessionStorage.getItem(KEY) === "1"; } catch { return false; } };

let been = performance.getEntriesByType("navigation")[0]?.type !== "reload" && kept();

export const beenHome = () => been;
export function leaveHome() {
  been = true;
  try { sessionStorage.setItem(KEY, "1"); } catch { /* it then lasts until the page is loaded anew */ }
}
/** whatever would still come in stands in its place at once; what goes on for ever is left alone */
export function skipEntrances() {
  document.getAnimations().forEach((one) => { if (Number.isFinite(one.effect.getComputedTiming().endTime)) one.finish(); });
}
