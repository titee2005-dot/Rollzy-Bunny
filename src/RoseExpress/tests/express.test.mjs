import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { STOPS, STAMP_STOPS, ALL_EVENTS, validateStops } from "../data/stations.js";
import { SPANS, POINTS, tunnelAt } from "../data/props.js";
import {
  buildCarriages,
  classifyMediaAspect,
  computeWorkMotion,
  dampProgress,
  firstCarriageOfStop,
  formatClock,
  parseHighlightMetric,
  sampleCarriages,
  stopProgressAt,
} from "../engine/cinema.js";
import { mixSky } from "../scene/skies.js";
import { SEASONS, mixSeason } from "../scene/seasons.js";
import { PAINTER_THEMES, mulberry32, periodicFbm } from "../scene/painter.js";
import { SEASON_3D, SEASON_BG_URLS, SCENERY_FRAG } from "../scene/shaders3d.js";
import { RECAP_GALLERY, RECAP_MILESTONES, RECAP_THEMES } from "../utils/exportRecapPoster.js";

const publicDir = fileURLToPath(new URL("../../../public/", import.meta.url));

test("route data, 13 unique SVG stamp icons, and all 2026 events are valid", () => {
  assert.deepEqual(validateStops().errors, []);
  assert.equal(STOPS.length, 15);
  assert.equal(STOPS.filter((s) => s.kind === "month").length, 12);
  assert.equal(STAMP_STOPS.length, 13);
  assert.equal(new Set(STAMP_STOPS.map((s) => s.stamp.icon)).size, 13);
  assert.ok(ALL_EVENTS.length >= 20, `expected >= 20 events, got ${ALL_EVENTS.length}`);
  for (const ev of ALL_EVENTS) {
    if (ev.media?.src) {
      assert.ok(existsSync(path.join(publicDir, ev.media.src)), `missing media asset: ${ev.media.src}`);
    }
  }
});

test("carriage timeline flattens every event and samples cleanly", () => {
  const carriages = buildCarriages(STOPS);
  assert.equal(carriages.length, ALL_EVENTS.length);

  const start = sampleCarriages(0, carriages);
  assert.equal(start.active.stop.id, "origin");
  assert.equal(start.clock, "05:45 AM");

  const novIdx = STOPS.findIndex((s) => s.id === "nov");
  const novFirst = firstCarriageOfStop(carriages, novIdx);
  assert.equal(carriages[novFirst].stop.id, "nov");
  assert.equal(carriages[novFirst].eventsInStop, 3);

  const end = sampleCarriages(1, carriages);
  assert.equal(end.active.stop.id, "terminus");
  assert.equal(end.clock, "11:55 PM");
  assert.equal(stopProgressAt(carriages, 0), 0);
  assert.equal(stopProgressAt(carriages, STOPS.length - 1), 1);

  // All 5 art-directed rising layout variants appear across the 2026 journey
  const variants = new Set(carriages.map((c) => c.variant));
  for (const v of ["finale", "cinema", "mirrored", "polaroid", "arch"]) {
    assert.ok(variants.has(v), `expected layout variant ${v}`);
  }

  // Scroll-linked rising curve: approaching work starts below (+riseY), peaks at 0, departing floats softly up
  const approaching = computeWorkMotion(4, 3.3);
  const arrived = computeWorkMotion(4, 4);
  const passed = computeWorkMotion(4, 4.7);
  assert.ok(approaching.riseY > 30 && approaching.opacity > 0 && approaching.opacity < 1);
  assert.equal(arrived.riseY, 0);
  assert.equal(arrived.opacity, 1);
  assert.ok(arrived.isActive);
  assert.ok(passed.riseY < 0 && passed.opacity < 1);
});

test("progress damper converges smoothly toward target", () => {
  let p = 0;
  for (let i = 0; i < 120; i++) p = dampProgress(p, 0.5, 1 / 60);
  assert.ok(Math.abs(p - 0.5) < 0.001);
  assert.equal(formatClock(12), "12:00 PM");
  assert.equal(formatClock(0), "12:00 AM");

  const ge = parseHighlightMetric("95,547.25 คะแนน · สถิติสูงสุดของ Trainee");
  assert.equal(ge.value, 95547.25);
  assert.equal(ge.decimals, 2);
  assert.equal(ge.prefix, "");
  assert.ok(ge.suffix.includes("คะแนน"));
  assert.equal(parseHighlightMetric("ไม่มีตัวเลขหลักพัน"), null);

  assert.equal(classifyMediaAspect(1080, 1920).kind, "tall");
  assert.equal(classifyMediaAspect(1080, 1350).kind, "portrait");
  assert.equal(classifyMediaAspect(1080, 1080).kind, "square");
  assert.equal(classifyMediaAspect(1920, 1080).kind, "wide");
  assert.equal(classifyMediaAspect(2560, 1080).kind, "ultra");
});

test("sky blending, seasonal palettes, and tunnel props", () => {
  assert.match(mixSky("dawn", "night", 0.5).top, /^#[0-9a-f]{6}$/);
  for (const s of STOPS) assert.ok(SEASONS[s.season], `invalid season on ${s.id}`);
  const mid = mixSeason("summer", "rain", 0.5);
  assert.match(mid.accent, /^#[0-9a-f]{6}$/);
  assert.match(mid.mat, /^#[0-9a-f]{6}$/);
  assert.ok(SPANS.length >= 3 && POINTS.length > 20);
  assert.equal(tunnelAt(0.1), 0);
  assert.equal(tunnelAt(0.5), 1);
  assert.equal(tunnelAt(0.9), 0);

  // Painterly & WebGL painted seasonal backdrops exist on disk + shader is intact
  for (const s of STOPS) {
    assert.ok(PAINTER_THEMES[s.season], `missing painter theme for ${s.season}`);
    assert.ok(SEASON_3D[s.season], `missing 3D shader theme for ${s.season}`);
    const bgUrl = SEASON_BG_URLS[s.season];
    assert.ok(bgUrl && existsSync(path.join(publicDir, bgUrl)), `missing seasonal background: ${bgUrl}`);
  }
  assert.ok(SCENERY_FRAG.includes("gl_FragColor") && SCENERY_FRAG.includes("uTexA"));
  assert.ok(Math.abs(periodicFbm(0, 1600, 4, 7) - periodicFbm(1600, 1600, 4, 7)) < 1e-6);
  const rA = mulberry32(42);
  const rB = mulberry32(42);
  assert.equal(rA(), rB());

  // 2026 Recap poster gallery assets exist & contain ZERO vote numbers
  assert.equal(RECAP_GALLERY.length, 6);
  for (const item of RECAP_GALLERY) {
    assert.ok(existsSync(path.join(publicDir, item.src)), `missing recap gallery photo: ${item.src}`);
  }
  assert.ok(Object.keys(RECAP_THEMES).length >= 3);
  const recapCopy = RECAP_MILESTONES.map((m) => `${m.value.th} ${m.caption.th} ${m.value.en} ${m.caption.en}`).join(" ");
  assert.ok(!/95,?547|26,?876|23,?107|คะแนน|votes/i.test(recapCopy), "Recap milestones must not include vote counts");
});
