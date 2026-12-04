import { journey } from "./store.js";
import { PROJECT } from "../data/project.js";

/**
 * Subtle procedural railway soundscape via Web Audio (no audio files needed).
 * Starts muted by default; initializes cleanly on user toggle or horn press.
 */
let ctx = null;
let master, windGain, noiseBuf;

function init() {
  if (ctx) return ctx.state === "suspended" ? ctx.resume() : null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = journey.get().muted ? 0 : 0.45;
  master.connect(ctx.destination);

  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

  const wind = ctx.createBufferSource();
  wind.buffer = noiseBuf;
  wind.loop = true;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 460;
  windGain = ctx.createGain();
  windGain.gain.value = 0;
  wind.connect(lp).connect(windGain).connect(master);
  wind.start();
}

function chug(intensity) {
  const t = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 170 + intensity * 240;
  bp.Q.value = 1.6;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.16 + intensity * 0.2, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
  src.connect(bp).connect(g).connect(master);
  src.start(t, Math.random());
  src.stop(t + 0.14);
}

function tone(freq, start, dur, type = "sine", vol = 0.2) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(vol, start + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(master);
  o.start(start);
  o.stop(start + dur + 0.05);
  return o;
}

function horn() {
  if (!ctx) return;
  const t = ctx.currentTime;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 1250;
  lp.connect(master);
  for (const f of [277, 349, 415]) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(f * 0.98, t);
    o.frequency.linearRampToValueAtTime(f, t + 0.12);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.07, t + 0.05);
    g.gain.setValueAtTime(0.07, t + 0.72);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
    o.connect(g).connect(lp);
    o.start(t);
    o.stop(t + 1.25);
  }
}

const SEASON_CHORDS = {
  spring: [523.3, 659.3, 784.0], // C major bright dawn
  summer: [587.3, 739.9, 880.0], // D major radiant sun
  rain: [440.0, 523.3, 659.3, 784.0], // Am7 soft raindrop
  autumn: [493.9, 622.3, 739.9], // warm golden twilight
  winter: [659.3, 830.6, 987.8, 1318.5], // crystalline starlight
  bloom: [554.4, 698.5, 830.6, 1108.7], // rose bloom shimmer
};

function chime(season = "spring") {
  if (!ctx) return;
  const t = ctx.currentTime;
  const notes = SEASON_CHORDS[season] ?? SEASON_CHORDS.spring;
  notes.forEach((f, i) => tone(f, t + i * 0.13, 0.78, "sine", 0.09));
}

function ticketPunch() {
  if (!ctx) return;
  const t = ctx.currentTime;
  tone(880, t, 0.09, "triangle", 0.12);
  tone(1318.5, t + 0.055, 0.22, "sine", 0.1);
}

function sparklePop() {
  if (!ctx) return;
  const t = ctx.currentTime;
  [1046.5, 1318.5, 1568, 2093].forEach((f, i) => tone(f, t + i * 0.06, 0.36, "sine", 0.06));
}

export function startSound() {
  let beat = 0;
  const offs = [
    journey.on("unlockAudio", () => init()),
    journey.on("horn", () => (init(), horn())),
    journey.on("stamp", () => !journey.get().muted && (init(), ticketPunch())),
    journey.on("celebrate", () => !journey.get().muted && (init(), sparklePop())),
    journey.on("arrive", ({ stop } = {}) => !journey.get().muted && chime(stop?.season)),
    journey.subscribe(() => {
      if (master && ctx) {
        master.gain.setTargetAtTime(journey.get().muted ? 0 : 0.45, ctx.currentTime, 0.12);
      }
    }),
    journey.onFrame((s, dt) => {
      if (!ctx || s.muted) return;
      const v = Math.min(1, Math.abs(s.velocity) / PROJECT.maxSpeed);
      windGain.gain.setTargetAtTime(v * 0.15, ctx.currentTime, 0.2);
      if (v < 0.03) return;
      beat += dt * (1.2 + v * 8.5);
      if (beat >= 1) {
        beat = 0;
        chug(v);
      }
    }),
  ];
  return () => offs.forEach((f) => f());
}
