import { useSyncExternalStore } from "react";
import { STOPS, STAMP_STOPS } from "../data/stations.js";
import { PROJECT } from "../data/project.js";
import { buildCarriages, clamp01, dampProgress, firstCarriageOfStop, sampleCarriages } from "./cinema.js";

/**
 * Unified Live-Train, Rising-Works & Auto-Cruise Store.
 * Supports manual wheel/drag/rail scrubbing AND hands-free Auto-Cruise
 * (automatically glides across all 2026 events, pausing briefly at each rising memory).
 */
export const CARRIAGES = buildCarriages(STOPS);
const LAST = Math.max(1, CARRIAGES.length - 1);

const PREFS_KEY = "rose-express-v5-prefs";
const loadPrefs = () => {
  try {
    return JSON.parse(localStorage.getItem(PREFS_KEY)) ?? {};
  } catch {
    return {};
  }
};

const initial = () => {
  const prefs = loadPrefs();
  return {
    target: 0,
    progress: 0,
    continuous: 0,
    distance: 0,
    velocity: 0,
    activeFlatIdx: 0,
    activeStopIdx: 0,
    activeEventIdx: 0,
    scenicMode: false, // false = Live Train + Rising Works, true = Pure Train Scenery
    autoPlay: false, // Automated cinematic recap cruise
    passportOpen: false, // Tactile Vintage Rose Express 2026 Boarding Pass & Stamp Collector
    introDone: false, // Cinematic opening title sequence
    recapOpen: false, // Year-in-review Wrapped finale
    seasonBanner: null, // Brief poetic anime chapter intertitle when crossing seasons
    honking: false,
    muted: prefs.muted ?? true,
    stamps: {}, // { [stopId]: true } — interactively stamped by user
    videoModal: null,
    photoModal: null,
    previewMedia: {}, // { [eventId]: { type, src, name } }
  };
};

let state = initial();
const listeners = new Set();
const frameListeners = new Set();
const bus = new Map();

const emit = () => listeners.forEach((l) => l());
const fire = (type, payload) => bus.get(type)?.forEach((f) => f(payload));

function set(patch) {
  state = { ...state, ...(typeof patch === "function" ? patch(state) : patch) };
  emit();
}

function savePrefs() {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ muted: state.muted }));
  } catch {
    /* private mode */
  }
}

let raf = 0;
let last = 0;
let idleSnapTimer = 0;
let isScrubbing = false;
let autoDwellTimer = 0;
let hornTimeout = 0;
let bannerTimeout = 0;

function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;

  // Auto-Cruise mode: pause gently at each arrived work, then glide to the next
  if (state.autoPlay && !state.videoModal && !state.photoModal && !state.passportOpen) {
    const distToTarget = Math.abs(state.target - state.progress);
    if (distToTarget < 0.0025) {
      autoDwellTimer += dt;
      if (autoDwellTimer > 3.2) {
        autoDwellTimer = 0;
        const curIdx = Math.round(state.target * LAST);
        if (curIdx >= LAST) {
          state = { ...state, autoPlay: false, recapOpen: true };
          emit();
        } else {
          state = { ...state, target: (curIdx + 1) / LAST };
        }
      }
    } else {
      autoDwellTimer = 0;
    }
  }

  // Gentle magnetic settle to nearest work shortly after manual scrubbing stops
  if (isScrubbing) {
    idleSnapTimer += dt;
    if (idleSnapTimer > 0.36) {
      isScrubbing = false;
      const nearest = Math.round(state.target * LAST);
      state = { ...state, target: nearest / LAST };
    }
  }

  const prevP = state.progress;
  const stiffness = state.autoPlay ? 3.2 : 6.6;
  const nextP = dampProgress(prevP, state.target, dt, stiffness);
  const dp = nextP - prevP;
  const distance = nextP * PROJECT.worldLength;
  const velocity = dt > 0 ? (dp * PROJECT.worldLength) / dt : 0;

  const sample = sampleCarriages(nextP, CARRIAGES);
  const prevFlat = state.activeFlatIdx;
  const prevStop = state.activeStopIdx;
  const nextFlat = sample.activeIdx;
  const cur = sample.active;

  const moved = Math.abs(nextP - prevP) > 0.00012;

  state = {
    ...state,
    progress: nextP,
    continuous: sample.continuous,
    distance,
    velocity,
    activeFlatIdx: nextFlat,
    activeStopIdx: cur.stopIdx,
    activeEventIdx: cur.eventIdx,
  };

  if (nextFlat !== prevFlat) {
    fire("workArrive", { stop: cur.stop, event: cur.event, variant: cur.variant });
  }
  if (cur.stopIdx !== prevStop) {
    const prevSeason = STOPS[prevStop]?.season;
    const nextSeason = cur.stop.season;
    if (nextSeason && nextSeason !== prevSeason) {
      clearTimeout(bannerTimeout);
      state = { ...state, seasonBanner: { id: nextSeason, key: Date.now() } };
      bannerTimeout = setTimeout(() => set({ seasonBanner: null }), 2600);
    }
    fire("arrive", { stop: cur.stop });
    if (cur.stop.kind === "terminus") fire("celebrate");
  }

  if (moved || nextFlat !== prevFlat) emit();

  frameListeners.forEach((f) => f(state, dt, sample));
  raf = requestAnimationFrame(loop);
}

export const journey = {
  get: () => state,
  subscribe(l) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  on(type, f) {
    if (!bus.has(type)) bus.set(type, new Set());
    bus.get(type).add(f);
    return () => bus.get(type).delete(f);
  },
  onFrame(f) {
    frameListeners.add(f);
    if (!raf) raf = requestAnimationFrame((t) => ((last = t), loop(t)));
    return () => {
      frameListeners.delete(f);
      if (!frameListeners.size) cancelAnimationFrame(raf), (raf = 0);
    };
  },

  // ---- navigation ----------------------------------------------------
  scrubBy(delta) {
    const target = clamp01(state.target + delta);
    isScrubbing = true;
    idleSnapTimer = 0;
    const wasAuto = state.autoPlay;
    if (target === state.target && !wasAuto) return;
    state = { ...state, target, autoPlay: false };
    if (wasAuto) emit();
  },
  scrubTo(p) {
    const target = clamp01(p);
    isScrubbing = true;
    idleSnapTimer = 0;
    const wasAuto = state.autoPlay;
    if (target === state.target && !wasAuto) return;
    state = { ...state, target, autoPlay: false };
    if (wasAuto) emit();
  },
  goToFlat(flatIdx) {
    isScrubbing = false;
    const clamped = Math.max(0, Math.min(LAST, flatIdx));
    set({ target: clamped / LAST, autoPlay: false });
  },
  step(dir) {
    const base = Math.round(state.target * LAST);
    journey.goToFlat(base + dir);
  },
  goToStop(stopIdx) {
    journey.goToFlat(firstCarriageOfStop(CARRIAGES, stopIdx));
  },
  goToStopId(stopId) {
    const idx = STOPS.findIndex((s) => s.id === stopId);
    if (idx >= 0) journey.goToStop(idx);
  },

  // ---- auto-cruise & interactive effects -----------------------------
  toggleAutoPlay() {
    autoDwellTimer = 0;
    isScrubbing = false;
    if (!state.autoPlay) {
      const atEnd = Math.round(state.target * LAST) >= LAST;
      const nextIdx = atEnd ? 0 : Math.min(LAST, Math.round(state.target * LAST) + 1);
      set({ autoPlay: true, target: nextIdx / LAST });
    } else {
      set({ autoPlay: false });
    }
  },
  stampStop(stopId, x, y) {
    set({ stamps: { ...state.stamps, [stopId]: true } });
    fire("stamp", { stopId, x, y });
  },
  stampAll() {
    const all = {};
    STAMP_STOPS.forEach((s) => {
      all[s.id] = true;
    });
    set({ stamps: all });
    fire("celebrate");
  },
  board(auto = false) {
    fire("unlockAudio");
    set({ introDone: true });
    if (auto) setTimeout(() => journey.toggleAutoPlay(), 900);
  },
  openRecap() {
    set({ recapOpen: true, autoPlay: false });
    fire("celebrate");
  },
  closeRecap() {
    set({ recapOpen: false });
  },
  togglePassport() {
    set({ passportOpen: !state.passportOpen, autoPlay: false });
  },
  closePassport() {
    set({ passportOpen: false });
  },
  toggleScenic() {
    set({ scenicMode: !state.scenicMode });
  },
  toggleMute() {
    set({ muted: !state.muted });
    savePrefs();
    if (!state.muted) fire("unlockAudio");
  },
  horn() {
    if (state.muted) {
      set({ muted: false });
      savePrefs();
    }
    clearTimeout(hornTimeout);
    set({ honking: true });
    hornTimeout = setTimeout(() => set({ honking: false }), 750);
    fire("horn");
  },
  burst(x, y) {
    fire("burst", { x, y });
  },
  celebrate() {
    fire("celebrate");
  },
  openVideo(title, videoId) {
    set({ videoModal: { title, videoId }, photoModal: null, autoPlay: false });
  },
  closeVideo() {
    set({ videoModal: null });
  },
  openPhoto(title, subtitle, media) {
    set({ photoModal: { title, subtitle, media }, videoModal: null, autoPlay: false });
  },
  closePhoto() {
    set({ photoModal: null });
  },
  closeModals() {
    set({ videoModal: null, photoModal: null, passportOpen: false, recapOpen: false });
  },
  setPreviewMedia(eventId, file) {
    if (!file) return;
    const prev = state.previewMedia[eventId];
    if (prev?.src) URL.revokeObjectURL(prev.src);
    const type = file.type.startsWith("video/") ? "video" : "image";
    const src = URL.createObjectURL(file);
    set({
      previewMedia: { ...state.previewMedia, [eventId]: { type, src, name: file.name } },
    });
  },
};

export function useJourney(selector = (s) => s) {
  return useSyncExternalStore(journey.subscribe, () => selector(state));
}
