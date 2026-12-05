import { useSyncExternalStore } from "react";
import { STOPS, STAMP_STOPS } from "../data/stations.js";
import { PROJECT } from "../data/project.js";
import { buildCarriages, clamp01, dampProgress, firstCarriageOfStop, sampleCarriages } from "./cinema.js";

/**
 * High-Performance 60fps Live-Train & Rising-Works Store.
 * Continuous motion (progress, continuous, distance, velocity) is delivered directly to
 * GPU-composited `onFrame` listeners WITHOUT triggering 60fps React re-renders!
 * React subscribers only re-render on discrete state transitions (active event/stop, moving flag, modals).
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
    isMoving: false,
    isReverse: false,
    atDeparture: true,
    activeFlatIdx: 0,
    activeStopIdx: 0,
    activeEventIdx: 0,
    scenicMode: false,
    autoPlay: false,
    passportOpen: false,
    introDone: Boolean(prefs.introSeen),
    recapOpen: false,
    seasonBanner: null,
    honking: false,
    muted: prefs.muted ?? true,
    stamps: prefs.stamps && typeof prefs.stamps === "object" ? prefs.stamps : {},
    videoModal: null,
    photoModal: null,
    previewMedia: {},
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
    localStorage.setItem(
      PREFS_KEY,
      JSON.stringify({
        muted: state.muted,
        introSeen: state.introDone,
        stamps: state.stamps,
      }),
    );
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
    if (idleSnapTimer > 0.34) {
      isScrubbing = false;
      const nearest = Math.round(state.target * LAST);
      state = { ...state, target: nearest / LAST };
    }
  }

  const prevP = state.progress;
  const stiffness = state.autoPlay ? 3.6 : 8.5;
  const nextP = dampProgress(prevP, state.target, dt, stiffness);
  const dp = nextP - prevP;
  const distance = nextP * PROJECT.worldLength;
  const velocity = dt > 0 ? (dp * PROJECT.worldLength) / dt : 0;

  const sample = sampleCarriages(nextP, CARRIAGES);
  const prevFlat = state.activeFlatIdx;
  const prevStop = state.activeStopIdx;
  const prevMoving = state.isMoving;
  const prevReverse = state.isReverse;
  const prevAtDep = state.atDeparture;

  const nextFlat = sample.activeIdx;
  const cur = sample.active;
  const isMoving = Math.abs(velocity) > 8;
  const isReverse = velocity < -8;
  const atDeparture = nextP < 0.015;

  // Update mutable continuous values in-place (zero React re-renders unless discrete state changed)
  state.progress = nextP;
  state.continuous = sample.continuous;
  state.distance = distance;
  state.velocity = velocity;

  const discreteChanged =
    nextFlat !== prevFlat ||
    cur.stopIdx !== prevStop ||
    isMoving !== prevMoving ||
    isReverse !== prevReverse ||
    atDeparture !== prevAtDep;

  if (discreteChanged) {
    let nextBanner = state.seasonBanner;
    if (cur.stopIdx !== prevStop) {
      const prevSeason = STOPS[prevStop]?.season;
      const nextSeason = cur.stop.season;
      if (nextSeason && nextSeason !== prevSeason) {
        clearTimeout(bannerTimeout);
        nextBanner = { id: nextSeason, key: Date.now() };
        bannerTimeout = setTimeout(() => set({ seasonBanner: null }), 2600);
      }
    }
    state = {
      ...state,
      isMoving,
      isReverse,
      atDeparture,
      activeFlatIdx: nextFlat,
      activeStopIdx: cur.stopIdx,
      activeEventIdx: cur.eventIdx,
      seasonBanner: nextBanner,
    };
    if (nextFlat !== prevFlat) {
      fire("workArrive", { stop: cur.stop, event: cur.event, variant: cur.variant });
    }
    if (cur.stopIdx !== prevStop) {
      fire("arrive", { stop: cur.stop });
      if (cur.stop.kind === "terminus") fire("celebrate");
    }
    emit();
  }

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
    if (wasAuto) {
      set({ target, autoPlay: false });
    } else {
      state.target = target;
    }
  },
  scrubTo(p) {
    const target = clamp01(p);
    isScrubbing = true;
    idleSnapTimer = 0;
    const wasAuto = state.autoPlay;
    if (target === state.target && !wasAuto) return;
    if (wasAuto) {
      set({ target, autoPlay: false });
    } else {
      state.target = target;
    }
  },
  goToFlat(flatIdx) {
    isScrubbing = false;
    const clamped = Math.max(0, Math.min(LAST, flatIdx));
    const target = clamped / LAST;
    if (state.autoPlay) {
      set({ target, autoPlay: false });
    } else {
      state.target = target;
    }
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
    savePrefs();
    fire("stamp", { stopId, x, y });
  },
  unStampStop(stopId) {
    if (!state.stamps[stopId]) return;
    const next = { ...state.stamps };
    delete next[stopId];
    set({ stamps: next });
    savePrefs();
  },
  toggleStamp(stopId, x, y) {
    if (state.stamps[stopId]) {
      journey.unStampStop(stopId);
    } else {
      journey.stampStop(stopId, x, y);
    }
  },
  clearStamps() {
    if (Object.keys(state.stamps).length === 0) return;
    set({ stamps: {} });
    savePrefs();
  },
  stampAll() {
    const all = {};
    STAMP_STOPS.forEach((s) => {
      all[s.id] = true;
    });
    set({ stamps: all });
    savePrefs();
    fire("celebrate");
  },
  board(auto = false) {
    fire("unlockAudio");
    set({ introDone: true });
    savePrefs();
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
