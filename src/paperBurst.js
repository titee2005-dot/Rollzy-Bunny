// src/paperBurst.js - one burst of small pastel paper on a canvas: ribbons, petals and dots fly out of a point, slow down in the air and flutter to the ground
const COLOURS = ["#ff8fb2", "#ffb9ce", "#c3a8f2", "#e0d1fb", "#ffffff", "#f1cd84"];
const petal = new Path2D("M0 11C-5.4 7.4-8.6 1.4-7.8-4.4C-7.2-8.8-3.8-11.6-1.6-10.6L.2-7.4L2.4-10.4C5-11.2 7.8-8 8-3.8C8.3 2 5 7.6 0 11Z");
const between = (low, high) => low + Math.random() * (high - low);

export function throwPaper(canvas, x, y) {
  if (!canvas) return;
  const { innerWidth: width, innerHeight: height } = window;
  const sharp = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = width * sharp;
  canvas.height = height * sharp;
  const pen = canvas.getContext("2d");
  const reach = Math.hypot(width, height);
  const pieces = Array.from({ length: width < 700 ? 64 : 110 }, (_, n) => {
    const angle = between(-Math.PI * 1.02, Math.PI * 0.02); // a fan, upwards
    const force = reach * between(0.7, 2.1);
    return {
      x, y, vx: Math.cos(angle) * force, vy: Math.sin(angle) * force * 0.95,
      shape: n % 5 === 0 ? "dot" : n % 5 < 3 ? "ribbon" : "petal", colour: COLOURS[n % COLOURS.length],
      size: between(0.75, 1.25) * (width < 700 ? 0.85 : 1.15), turn: between(0, 7), spin: between(-4, 4), flip: between(0, 7), flips: between(3, 8), sway: between(14, 38), fall: between(110, 210),
    };
  });
  let before = performance.now();
  let age = 0;

  const draw = (now) => {
    if (!canvas.isConnected) return;
    const time = Math.min((now - before) / 1000, 0.04);
    before = now;
    age += time;
    pen.setTransform(sharp, 0, 0, sharp, 0, 0);
    pen.clearRect(0, 0, width, height);
    let left = 0;
    for (const one of pieces) {
      const drag = Math.exp(-3.4 * time);
      one.vx *= drag;
      one.vy = one.fall + (one.vy - one.fall) * drag;
      one.turn += one.spin * time;
      one.flip += one.flips * time;
      one.x += (one.vx + Math.sin(one.flip * 0.6) * one.sway) * time;
      one.y += one.vy * time;
      if (one.y > height + 20) continue;
      left += 1;
      pen.save();
      pen.globalAlpha = Math.max(0, Math.min(1, (6.4 - age) / 0.9));
      pen.translate(one.x, one.y);
      pen.rotate(one.turn);
      pen.scale(one.size, one.size * (one.shape === "dot" ? 1 : Math.cos(one.flip)));
      pen.fillStyle = one.colour;
      if (one.shape === "petal") pen.fill(petal);
      else {
        pen.beginPath();
        if (one.shape === "dot") pen.arc(0, 0, 4, 0, 7);
        else pen.rect(-3.5, -8, 7, 16);
        pen.fill();
      }
      pen.restore();
    }
    if (left && age < 6.4) requestAnimationFrame(draw);
    else pen.clearRect(0, 0, width, height);
  };
  requestAnimationFrame(draw);
}
