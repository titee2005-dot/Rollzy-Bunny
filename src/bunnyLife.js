// src/bunnyLife.js - what the walking bunny does: it hops along the edge, stops at a flower, looks at the reader, sits up, washes its face,
// and falls asleep after a while. A tap makes it leap. Its body is drawn by bunnyRig.js; the unit is that of the drawing (100 = as tall as the bunny)
import { blend, rest, rig } from "./bunnyRig.js";

const ease = (t) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const wave = (t, every) => Math.sin((t / every) * Math.PI * 2);
const between = (low, high) => low + Math.random() * (high - low);
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

/** a soft line through the given moments [when, value], that never shoots over them */
function through(...keys) {
  const last = keys.length - 1;
  const slope = keys.slice(1).map(([x, y], i) => (y - keys[i][1]) / (x - keys[i][0]));
  const lean = keys.map((_, i) => (i === 0 || i === last || slope[i - 1] * slope[i] <= 0 ? 0 : (2 * slope[i - 1] * slope[i]) / (slope[i - 1] + slope[i])));
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    if (t >= keys[last][0]) return keys[last][1];
    let i = 0;
    while (t > keys[i + 1][0]) i += 1;
    const wide = keys[i + 1][0] - keys[i][0];
    const s = (t - keys[i][0]) / wide;
    const [s2, s3] = [s * s, s * s * s];
    return (2 * s3 - 3 * s2 + 1) * keys[i][1] + (s3 - 2 * s2 + s) * wide * lean[i] + (3 * s2 - 2 * s3) * keys[i + 1][1] + (s3 - s2) * wide * lean[i + 1];
  };
}

/** one hop: it crouches, pushes off with the hind legs, lands on the front paws and draws the hind legs after them */
const hop = {
  root: through([0, 0], [0.14, 0.02], [0.34, 0.3], [0.62, 0.76], [0.82, 0.97], [1, 1]),
  rumpX: through([0, 0], [0.15, 0], [0.36, 0.22], [0.6, 0.62], [0.8, 0.95], [1, 1]),
  chestX: through([0, 0], [0.13, 0.02], [0.32, 0.4], [0.56, 0.82], [0.72, 0.96], [1, 1]),
  headX: through([0, 0], [0.14, 0.01], [0.34, 0.38], [0.6, 0.84], [0.8, 1], [1, 1]),
  rumpY: through([0, 0], [0.14, -3.4], [0.34, 5], [0.52, 14], [0.68, 12], [0.86, -1.6], [1, 0]),
  chestY: through([0, 0], [0.13, -4], [0.3, 9], [0.47, 15], [0.64, 5], [0.76, -2.2], [0.88, -0.8], [1, 0]),
  headY: through([0, 0], [0.16, -5], [0.34, 7], [0.5, 14], [0.68, 5], [0.82, -3.4], [1, 0]),
  arch: through([0, 0], [0.14, 1], [0.4, -3.5], [0.6, 0], [0.77, 5], [0.9, 1.5], [1, 0]),
  pawX: through([0, 0], [0.18, 0], [0.4, 0.52], [0.6, 1], [1, 1]),
  pawY: through([0, 0], [0.18, 0], [0.36, 15], [0.5, 12], [0.62, 0], [1, 0]),
  toeX: through([0, 0], [0.36, 0], [0.58, 0.42], [0.82, 1], [1, 1]),
  toeY: through([0, 0], [0.36, 0], [0.5, 11], [0.66, 12], [0.82, 0], [1, 0]),
  heel: through([0, 0], [0.18, 6], [0.36, 66], [0.5, 52], [0.68, 12], [0.8, -6], [0.88, 0], [1, 0]),
};

const upright = { ...rest, rx: -5, ry: 18, mx: 0, my: 29, mr: 14.6, cx: 3, cy: 38, cr: 12.4, hx: 6.5, hy: 59, f1x: 13, f1y: 24.5, f2x: 12.5, f2y: 24, narrow: 0.8, t1x: 9, t2x: 7, perk: 0.75, ears: 0.02, open: 0.42 };
const washing = { ...upright, hy: 56, hx: 8, pitch: 8, eyes: 0, f1x: 17, f1y: 44.5, f2x: 17, f2y: 44.5, narrow: 1.95, perk: 0.1, ears: 0.3, open: 0.93, profile: 0.3 };
const eating = { ...rest, cy: 15.5, cx: 14.5, hx: 30, hy: 23.5, pitch: 20, profile: 0.7, perk: 0.2, ears: 0.3, sniff: 0.8 };
const sleeping = { ...rest, ry: 16, rr: 16.4, my: 18.5, cy: 15, cx: 12, hx: 25, hy: 21.5, pitch: 6, eyes: 0, ears: 1.05, f1x: 15, f2x: 12, sniff: 0, profile: 0.55 };

export function live(stage, svg, plants, still) {
  const draw = rig(svg);
  const rand = (list) => list[Math.floor(Math.random() * list.length)];
  let unit = 1; // px of one unit
  let wide = 1000; // width of the ground in units
  let [x, heading] = [0, 0];
  let clock = 0;
  let pose = { ...rest };
  let from = pose;
  let deed = null;
  let since = 0;
  let pointer = null;
  let blinkAt = 2;
  let tapped = false;
  let last = null; // where the head was, for the ears
  const speed = [0, 0];
  const ears = [{ a: 12, v: 0, b: 0, w: 0 }, { a: 12, v: 0, b: 0, w: 0 }];
  const greens = plants.map((one) => ({ one, x: 0, a: 0, v: 0, drawn: 0 }));
  const way = () => (heading < 90 ? 1 : -1);

  // --- the deeds. Each has a length in seconds and gives the pose for every moment of it
  const stay = (time, base = rest, extra = {}) => ({ time, soft: 0.34, pose: (t) => {
    const breath = wave(t, 2.6) * 0.45;
    const look = { ...base, ...extra };
    return { ...look, ry: look.ry + breath * 0.4, my: look.my + breath, cy: look.cy + breath * 0.8, hy: look.hy + breath * 1.2 };
  } });
  const leap = (length, high = 1, time = 0.54) => {
    const start = x;
    const to = way();
    return { time, soft: 0.1, pose: (t) => {
      const p = t / time;
      const at = (curve, early = 0) => (hop[curve](clamp(p + early, 0, 1)) - hop.root(p)) * length;
      const size = high * clamp(Math.sqrt(length / 46), 0.55, 1.15);
      x = start + to * length * hop.root(p);
      return { ...rest,
        rx: rest.rx + at("rumpX"), ry: rest.ry + hop.rumpY(p) * size, cx: rest.cx + at("chestX"), cy: rest.cy + hop.chestY(p) * size,
        mx: rest.mx + (at("rumpX") + at("chestX")) / 2, my: rest.my + ((hop.rumpY(p) + hop.chestY(p)) / 2 + hop.arch(p)) * size,
        hx: rest.hx + at("headX"), hy: rest.hy + hop.headY(p) * size, pitch: -hop.arch(p) * 1.2, ears: 0.3, profile: 0.72,
        f1x: rest.f1x + at("pawX"), f1y: hop.pawY(p) * size, f2x: rest.f2x + at("pawX", 0.035), f2y: hop.pawY(clamp(p + 0.035, 0, 1)) * size,
        t1x: rest.t1x + at("toeX"), t1y: hop.toeY(p) * size, t1a: hop.heel(p), t2x: rest.t2x + at("toeX", 0.025), t2y: hop.toeY(clamp(p + 0.025, 0, 1)) * size, t2a: hop.heel(clamp(p + 0.025, 0, 1)) };
    } };
  };
  /** turns round in two small steps, its face to the reader */
  const turn = (to) => {
    const start = heading;
    const time = 0.62;
    return { time, soft: 0.16, pose: (t) => {
      const p = t / time;
      heading = start + (to - start) * ease(p);
      const step = Math.abs(Math.sin(p * Math.PI * 2));
      return { ...rest, up: step * 4.2, ry: rest.ry - (1 - step) * 1.2, cy: rest.cy + step, hy: rest.hy + step * 1.6 - 1, profile: 0.8, perk: 0.35 };
    } };
  };
  const wash = (time) => ({ time, soft: 0.4, pose: (t) => {
    const rub = wave(t, 0.4);
    return { ...washing, f1y: washing.f1y + rub * 3.6, f2y: washing.f2y + rub * 3.6, narrow: washing.narrow - rub * 0.35, hy: washing.hy - rub * 0.9, pitch: washing.pitch + rub * 4, tilt: wave(t, 1.9) * 4 };
  } });
  const eat = (time) => ({ time, soft: 0.38, pose: (t) => ({ ...eating, hy: eating.hy + Math.max(0, wave(t, 0.3)) * 1.3, pitch: eating.pitch + wave(t, 0.3) * 2.2, my: eating.my + wave(t, 2.4) * 0.4 }) });
  const sleep = (time) => ({ time, soft: 1.1, asleep: true, pose: (t) => { const breath = wave(t, 3.6); return { ...sleeping, my: sleeping.my + breath * 0.9, ry: sleeping.ry + breath * 0.5, hy: sleeping.hy + breath * 0.45 }; } });
  /** what a happy bunny does: it leaps straight up and twists in the air */
  const joy = () => {
    const start = heading;
    const time = 0.78;
    return { time, soft: 0.1, pose: (t) => {
      const p = t / time;
      const fly = clamp((p - 0.2) / 0.6, 0, 1);
      const high = 4 * fly * (1 - fly);
      const low = p < 0.2 ? Math.sin((p / 0.2) * Math.PI) : p > 0.8 ? Math.sin(((p - 0.8) / 0.2) * Math.PI) * 0.8 : 0;
      heading = start + Math.sin(fly * Math.PI * 2) * 34 * (start < 90 ? 1 : -1);
      return { ...rest, up: high * 44, ry: rest.ry - low * 4 + high * 3, cy: rest.cy - low * 4.5 + high * 5, my: rest.my - low * 4, hy: rest.hy - low * 6 + high * 4, tilt: Math.sin(fly * Math.PI * 2) * 12,
        f1y: high * 5, f2y: high * 7, t1x: rest.t1x - high * 10, t2x: rest.t2x - high * 7, t1a: high * 52, t2a: high * 38, perk: 0.8, profile: 0.5 };
    } };
  };

  const edge = () => 52;
  function* goTo(place) {
    let goal = place;
    const to = goal > x ? 0 : 180;
    if (to !== heading) yield turn(to);
    while (Math.abs(goal - x) > 9) {
      goal = Math.min(goal, wide - edge()); // the window may have become narrower
      if ((goal > x ? 0 : 180) !== heading) return;
      const left = Math.abs(goal - x);
      yield leap(left < 62 ? left : between(40, 52), between(0.88, 1.05));
      if (left > 62) yield stay(Math.random() < 0.18 ? between(0.5, 0.9) : between(0.08, 0.17));
    }
  }
  function* days() {
    // it comes in from the side
    [x, heading] = [-60, 0];
    yield* goTo(clamp(wide * 0.2, edge(), 250));
    yield stay(1.6, rest, { profile: 0, perk: 0.7, tilt: 5 });
    for (let deeds = 1; ; deeds += 1) {
      const flower = greens.length && Math.random() < 0.42 ? rand(greens) : null;
      if (flower) {
        const side = flower.x > x ? -1 : 1;
        yield* goTo(clamp(flower.x + side * 37, edge(), wide - edge()));
        if (Math.sign(flower.x - x) !== way()) yield turn(flower.x > x ? 0 : 180);
        yield stay(0.5, rest, { sniff: 1 });
        yield eat(between(1.8, 3));
      } else {
        let goal = between(edge(), wide - edge());
        if (Math.abs(goal - x) < 110) goal = clamp(x + (x > wide / 2 ? -1 : 1) * between(120, 260), edge(), wide - edge());
        yield* goTo(goal);
      }
      const mood = Math.random();
      if (mood < 0.3) yield stay(between(1.5, 2.6), rest, { profile: 0.04, perk: 0.6, tilt: between(-6, 6) });
      else if (mood < 0.58) {
        yield stay(between(1, 1.5), upright, { profile: 0.75, sniff: 1 });
        yield stay(between(0.9, 1.4), upright, { profile: 0, yaw: between(-18, 18), perk: 1, sniff: 1 });
      } else if (mood < 0.76) {
        yield stay(0.5, upright, { profile: 0.2 });
        yield wash(between(1.8, 2.7));
        yield stay(0.6, upright, { profile: 0.05 });
      } else yield stay(between(0.9, 1.8), rest, { sniff: 1 });
      if (deeds % 6 === 0) {
        yield stay(0.9, { ...rest, hy: 32, eyes: 0.45, ears: 0.6 });
        yield sleep(between(9, 14));
        yield stay(1.2, upright, { profile: 0.3, eyes: 1, perk: 1 });
      }
    }
  }
  let story = days();

  const begin = (next) => { from = pose; deed = next; since = 0; };
  function step(dt) {
    clock += dt;
    since += dt;
    if (tapped) {
      tapped = false;
      if (heading % 180 === 0) begin(joy());
    }
    if (!deed || since >= deed.time) {
      if (deed) deed.pose(deed.time);
      if (heading !== 0 && heading !== 180) heading = heading < 90 ? 0 : 180;
      begin(story.next().value);
    }
    const goal = deed.pose(Math.min(since, deed.time));
    // it looks at the pointer when that is near and it has nothing else to do
    if (pointer && !deed.asleep && deed.time > 0.8) {
      const aside = clamp((pointer - x) / 130, -1, 1);
      goal.profile *= 0.35;
      goal.yaw -= aside * 38;
      goal.perk = Math.max(goal.perk, 0.6);
    }
    pose = since < deed.soft ? blend(from, goal, ease(since / deed.soft)) : goal;
    const shown = { ...pose };
    if (clock > blinkAt) {
      const t = (clock - blinkAt) / 0.16;
      if (t >= 1) blinkAt = clock + (Math.random() < 0.2 ? 0.12 : between(2, 5.5));
      else shown.eyes = Math.min(shown.eyes, Math.abs(1 - 2 * t));
    }
    shown.tail = pose.tail + (Math.sin(clock * 0.9) > 0.86 ? wave(clock, 0.22) * 9 : 0);

    // the ears are drawn after the head: late when it starts, flung forward when it stops
    const head = [x + pose.hx * Math.cos((heading * Math.PI) / 180), pose.hy + pose.up];
    if (last && dt > 0) {
      const soft = 1 - Math.exp(-dt * 22);
      speed[0] += ((((head[0] - last[0]) * way()) / dt) - speed[0]) * soft;
      speed[1] += ((head[1] - last[1]) / dt - speed[1]) * soft;
    }
    last = head;
    ears.forEach((ear, index) => {
      const goalA = 6 + pose.ears * 66 + clamp(speed[0] * 0.13, -14, 30) + clamp(speed[1] * 0.11, -26, 30) + (Math.sin(clock * 0.7 + index * 2.1) > 0.965 ? wave(clock, 0.14) * 16 : 0);
      const parts = Math.ceil(dt / 0.012);
      for (let i = 0; i < parts; i += 1) {
        const d = dt / parts;
        ear.v += ((goalA - ear.a) * (index ? 150 : 190) - ear.v * (index ? 13 : 15)) * d;
        ear.a += ear.v * d;
        ear.w += ((ear.v * 0.085 + 5 - ear.b) * 130 - ear.w * 11) * d;
        ear.b += ear.w * d;
      }
    });
    const drawn = ears.map(({ a, b }) => [clamp(a, -28, 104), clamp(b, -46, 52)]);
    drawn.nose = Math.sin(clock * 0.8) > 0.2 || pose.sniff > 0.7 ? wave(clock, 0.15) * 0.75 * pose.sniff : 0;
    draw(shown, heading, drawn);
    svg.style.transform = `translate3d(${(x * unit).toFixed(2)}px, 0, 0)`;

    // the plants bend when it brushes past them
    for (const green of greens) {
      const near = Math.exp(-(((green.x - x) / 24) ** 2));
      const goalA = near * clamp(speed[0] * way() * 0.16, -22, 22) + Math.sin(clock * 0.8 + green.x) * 1.4;
      green.v += ((goalA - green.a) * 70 - green.v * 6.5) * dt;
      green.a += green.v * dt;
      if (Math.abs(green.a - green.drawn) > 0.06) { green.drawn = green.a; green.one.style.transform = `rotate(${green.a.toFixed(2)}deg)`; }
    }
  }

  const measure = () => {
    unit = svg.getBoundingClientRect().height / svg.viewBox.baseVal.height || 1;
    wide = stage.clientWidth / unit;
    for (const green of greens) green.x = (green.one.offsetLeft + green.one.offsetWidth / 2) / unit;
    if (x > wide) { deed = null; story = days(); } // it is no longer on the page: it comes in anew
  };
  measure();
  const size = new ResizeObserver(measure);
  size.observe(stage);

  if (still) {
    x = clamp(wide * 0.24, edge(), 280);
    draw({ ...rest, profile: 0.12, perk: 0.1 }, 0, [[14, 4], [14, 4]]);
    svg.style.transform = `translate3d(${x * unit}px, 0, 0)`;
    return () => size.disconnect();
  }

  let frame = 0;
  let before = 0;
  const run = (now) => { step(Math.min(0.05, (now - before) / 1000)); before = now; frame = requestAnimationFrame(run); };
  const watch = new IntersectionObserver(([{ isIntersecting }]) => {
    cancelAnimationFrame(frame);
    if (isIntersecting) { before = performance.now(); frame = requestAnimationFrame(run); }
  });
  watch.observe(stage);
  const move = ({ clientX, clientY, pointerType }) => {
    const box = stage.getBoundingClientRect();
    pointer = pointerType === "mouse" && clientY > box.top - 60 && clientY < box.bottom + 40 && Math.abs((clientX - box.left) / unit - x) < 260 ? (clientX - box.left) / unit : null;
  };
  const tap = () => { tapped = true; };
  window.addEventListener("pointermove", move, { passive: true });
  svg.addEventListener("click", tap);
  return () => {
    cancelAnimationFrame(frame);
    size.disconnect();
    watch.disconnect();
    window.removeEventListener("pointermove", move);
    svg.removeEventListener("click", tap);
  };
}
