/**
 * Pure scroll-cinema timeline, layout choreography & rising-work motion math.
 * Zero DOM dependencies, fully unit-testable.
 */

export const clamp01 = (v) => Math.max(0, Math.min(1, v));

const ARCH_EVENTS = new Set([
  "sep-ge-kickoff",
  "oct-prelim-1",
  "nov-ge-final",
  "bloom-milestones",
]);

const POLAROID_EVENTS = new Set([
  "feb-japan-expo",
  "mar-summer-fest",
  "may-locker-box",
  "jun-2shot",
  "jul-bon-odori",
  "aug-busking",
  "oct-handshake-prelim-2",
  "nov-concert",
]);

const MIRRORED_EVENTS = new Set([
  "feb-war-of-goddess",
  "apr-thailizm",
  "may-press-conf",
  "aug-hachicha",
  "oct-halloween",
  "nov-birthday",
]);

/**
 * Art-directed layout variant per moment so every stop has distinct visual rhythm:
 *   finale   : centered panoramic opening / closing cinema stage (RS00 & RS27)
 *   arch     : grand sculpted rose-arch portal + rotating brass orbital halo (GE milestones & Bloom)
 *   polaroid : interactive dual-layer tilted memory stack that fans out on hover (Festivals & Live)
 *   mirrored : right-aligned portal + left-sweeping typography (breaks left/right rhythm)
 *   cinema   : widescreen left portal with spinning vinyl/film-reel accent (MVs, Series & Releases)
 */
export function getWorkVariant(stop, event, flatIdx = 0) {
  if (stop.kind === "origin" || stop.kind === "terminus") return "finale";
  if (ARCH_EVENTS.has(event.id) || stop.kind === "special") return "arch";
  if (POLAROID_EVENTS.has(event.id)) return "polaroid";
  if (MIRRORED_EVENTS.has(event.id)) return "mirrored";
  if (event.videoId) return "cinema";
  return flatIdx % 2 === 1 ? "mirrored" : "cinema";
}

/** Flatten stops -> ordered array of event carriage entries with assigned art-direction variant. */
export function buildCarriages(stops) {
  const list = [];
  stops.forEach((stop, stopIdx) => {
    const evs = stop.events ?? [];
    evs.forEach((event, eventIdx) => {
      const flatIdx = list.length;
      list.push({
        flatIdx,
        stopIdx,
        eventIdx,
        eventsInStop: evs.length,
        variant: getWorkVariant(stop, event, flatIdx),
        stop,
        event,
      });
    });
  });
  const last = Math.max(1, list.length - 1);
  return list.map((item, i) => ({ ...item, at: i / last }));
}

/** Map stop index -> first carriage index of that stop. */
export function firstCarriageOfStop(carriages, stopIdx) {
  const found = carriages.find((c) => c.stopIdx === stopIdx);
  return found ? found.flatIdx : 0;
}

/** Map stop index -> normalized track position (0..1) aligned with CARRIAGES. */
export function stopProgressAt(carriages, stopIdx) {
  const last = Math.max(1, carriages.length - 1);
  return firstCarriageOfStop(carriages, stopIdx) / last;
}

/**
 * Scroll-linked rising curve with multi-beat staggered easing & 3D unfold pitch.
 *   offset > 0 : upcoming work ahead -> rises smoothly from train roofline (+136px -> 0px)
 *   offset = 0 : arrived -> settled cleanly above train (zero ghosting of neighbors)
 *   offset < 0 : passed work -> floats softly upward-left (-34px) into memory
 */
export function computeWorkMotion(flatIdx, continuous) {
  const offset = flatIdx - continuous;
  const abs = Math.abs(offset);
  const rawProx = clamp01(1 - abs / 0.92);
  const ease = rawProx * rawProx * (3 - 2 * rawProx);

  // Staggered typography beats: headline rises right after portal, body right after headline
  const titleRaw = clamp01((rawProx - 0.1) / 0.9);
  const titleEase = titleRaw * titleRaw * (3 - 2 * titleRaw);
  const copyRaw = clamp01((rawProx - 0.2) / 0.8);
  const copyEase = copyRaw * copyRaw * (3 - 2 * copyRaw);

  const riseY = offset >= 0 ? (1 - ease) * 136 : (1 - ease) * -34;
  const driftX = offset * 44;
  const scale = 0.82 + ease * 0.18;
  // Subtle 3D pitch unfolding forward as the work rises up from the train
  const pitchX = offset >= 0 ? (1 - ease) * 14 : (1 - ease) * -8;
  const opacity = ease;

  return {
    offset,
    abs,
    visible: abs < 0.94,
    isActive: abs < 0.45,
    ease,
    titleEase,
    copyEase,
    riseY,
    driftX,
    scale,
    pitchX,
    opacity,
  };
}

/** Sample continuous progress p (0..1) across carriages & stops. */
export function sampleCarriages(p, carriages) {
  const progress = clamp01(p);
  const lastIdx = carriages.length - 1;
  const continuous = progress * lastIdx;
  const fromIdx = Math.min(lastIdx, Math.floor(continuous));
  const toIdx = Math.min(lastIdx, fromIdx + 1);
  const localT = continuous - fromIdx;
  const activeIdx = Math.min(lastIdx, Math.round(continuous));

  const from = carriages[fromIdx];
  const to = carriages[toIdx];
  const active = carriages[activeIdx];

  const km = from.stop.km + (to.stop.km - from.stop.km) * localT;
  const hour = from.stop.hour + (to.stop.hour - from.stop.hour) * localT;

  return {
    progress,
    continuous,
    activeIdx,
    active,
    from: from.stop,
    to: to.stop,
    localT,
    km,
    hour,
    clock: formatClock(hour),
  };
}

export function formatClock(hour) {
  const wrapped = ((hour % 24) + 24) % 24;
  const h24 = Math.floor(wrapped);
  const mins = Math.floor((wrapped - h24) * 60);
  const suffix = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, "0")}:${String(mins).padStart(2, "0")} ${suffix}`;
}

export function dampProgress(current, target, dt, stiffness = 7.5) {
  const factor = 1 - Math.exp(-stiffness * dt);
  const next = current + (target - current) * factor;
  if (Math.abs(target - next) < 0.00005) return target;
  return clamp01(next);
}

/**
 * Extract the primary milestone figure (e.g. "95,547.25" or "23,107.77" or "26,876.06")
 * from an event's highlight copy so arrival triggers a smooth kinetic number roll-up.
 */
export function parseHighlightMetric(text) {
  if (!text) return null;
  const match = text.match(/(\d{1,3}(?:,\d{3})+(?:\.\d+)?)/);
  if (!match) return null;
  const raw = match[1];
  const value = Number(raw.replace(/,/g, ""));
  if (!Number.isFinite(value)) return null;
  const decimals = raw.includes(".") ? raw.split(".")[1].length : 0;
  const idx = match.index ?? 0;
  return {
    prefix: text.slice(0, idx),
    suffix: text.slice(idx + raw.length),
    value,
    decimals,
  };
}

/**
 * Classify any image/video dimensions into standard idol promo & photo aspect classes:
 *   tall     : 9:16 / 2:3 vertical posters & stories  (ratio < 0.72)
 *   portrait : 4:5 IG/BNK48 promo posters & flyers    (0.72 <= ratio < 0.92)
 *   square   : 1:1 album/event promo graphics         (0.92 <= ratio <= 1.18)
 *   wide     : 4:3 / 3:2 / 16:9 landscape & MV stills (1.18 < ratio <= 1.95)
 *   ultra    : 21:9 panoramic header banners          (ratio > 1.95)
 */
export function classifyMediaAspect(width, height) {
  if (!width || !height || width <= 0 || height <= 0) {
    return { kind: "wide", ratio: 1.5 };
  }
  const raw = width / height;
  const ratio = Math.max(0.56, Math.min(2.25, raw));
  let kind = "wide";
  if (raw < 0.72) kind = "tall";
  else if (raw < 0.92) kind = "portrait";
  else if (raw <= 1.18) kind = "square";
  else if (raw > 1.95) kind = "ultra";
  return { kind, ratio: Number(ratio.toFixed(3)) };
}


