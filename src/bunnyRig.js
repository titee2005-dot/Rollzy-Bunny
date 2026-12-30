// src/bunnyRig.js - the body of the walking bunny (WalkingBunny.jsx). Every part is placed in space (forward, up, to its right) and then seen from
// the front of the page, so the bunny can really turn round; the outline of the body is drawn anew for every picture and never shows a seam.
// How it moves is in bunnyLife.js

const rad = Math.PI / 180;
const round = (value) => Math.round(value * 100) / 100;
const mix = (a, b, t) => a + (b - a) * t;

const oval = (x, y, rx, ry = rx) => `M${round(x - rx)} ${round(y)}a${round(rx)} ${round(ry)} 0 1 1 ${round(rx * 2)} 0a${round(rx)} ${round(ry)} 0 1 1 ${round(-rx * 2)} 0Z`;

/** two circles and the skin stretched over them */
function skin([ax, ay], ar, [bx, by], br) {
  const far = Math.hypot(bx - ax, by - ay);
  if (far <= Math.abs(ar - br) + 0.01) return ar > br ? oval(ax, ay, ar) : oval(bx, by, br);
  const way = Math.atan2(by - ay, bx - ax);
  const side = Math.acos((ar - br) / far);
  const on = (x, y, r, angle) => `${round(x + r * Math.cos(angle))} ${round(y + r * Math.sin(angle))}`;
  return `M${on(ax, ay, ar, way + side)}A${round(ar)} ${round(ar)} 0 ${ar > br ? 1 : 0} 1 ${on(ax, ay, ar, way - side)}L${on(bx, by, br, way - side)}A${round(br)} ${round(br)} 0 ${ar > br ? 0 : 1} 1 ${on(bx, by, br, way + side)}Z`;
}

/** a closed line that runs smoothly through all points */
function smooth(points) {
  const count = points.length;
  let line = `M${round(points[0][0])} ${round(points[0][1])}`;
  for (let i = 0; i < count; i += 1) {
    const [a, b, c, d] = [points[(i + count - 1) % count], points[i], points[(i + 1) % count], points[(i + 2) % count]];
    line += `C${round(b[0] + (c[0] - a[0]) / 6)} ${round(b[1] + (c[1] - a[1]) / 6)} ${round(c[0] - (d[0] - b[0]) / 6)} ${round(c[1] - (d[1] - b[1]) / 6)} ${round(c[0])} ${round(c[1])}`;
  }
  return `${line}Z`;
}

const EAR = 34;
const joints = 5;
const thick = [3.9, 5.5, 5.9, 5.2, 3.4];

/** an ear: bent along its length by `bend`, its tip folded over by `fold` (all in degrees, from upright, to the right) */
function ear(x, y, angle, bend, fold, width, long) {
  const middle = [[x, y]];
  const ways = [];
  for (let i = 0; i < joints; i += 1) {
    const t = i / (joints - 1);
    const way = (angle + bend * t + fold * Math.max(0, t - 0.4) * 1.67) * rad;
    ways.push(way);
    if (i < joints - 1) middle.push([middle[i][0] + (Math.sin(way) * EAR * long) / joints, middle[i][1] - (Math.cos(way) * EAR * long) / joints]);
  }
  const tip = [middle.at(-1)[0] + (Math.sin(ways.at(-1)) * EAR * long) / joints, middle.at(-1)[1] - (Math.cos(ways.at(-1)) * EAR * long) / joints];
  const edge = (from, size, end) => {
    const left = [];
    const right = [];
    for (let i = from; i < joints; i += 1) {
      const half = thick[i] * width * size;
      left.push([middle[i][0] - Math.cos(ways[i]) * half, middle[i][1] - Math.sin(ways[i]) * half]);
      right.unshift([middle[i][0] + Math.cos(ways[i]) * half, middle[i][1] + Math.sin(ways[i]) * half]);
    }
    return smooth([...left, [mix(middle.at(-1)[0], tip[0], end), mix(middle.at(-1)[1], tip[1], end)], ...right]);
  };
  return [edge(0, 1, 1), edge(1, 0.5, 0.35)];
}

/** the bunny at rest, on all fours. x: forward, y: up from the ground */
export const rest = {
  rx: -9, ry: 18, rr: 17, mx: 2, my: 21.5, mr: 15, cx: 13.5, cy: 17.5, cr: 13.5, // rump, back, chest
  hx: 24, hy: 37, profile: 0.6, yaw: 0, pitch: 0, tilt: 0, // head; profile: 0 looks out of the page, 1 straight ahead
  f1x: 18, f1y: 0, f2x: 15, f2y: 0, narrow: 1, // front paws, 1 is its right one
  t1x: 6, t1y: 0, t1a: 0, t2x: 3.5, t2y: 0, t2a: 0, // toes and how far the heel is up
  ears: 0.16, perk: 0, eyes: 1, sniff: 0.25, tail: 0, up: 0,
  open: 0, // how far the whole body is turned to the reader, 1 is face to face
};
const names = Object.keys(rest);
export const blend = (from, to, t) => { const pose = {}; for (const name of names) pose[name] = mix(from[name], to[name], t); return pose; };

/** takes hold of the drawing and returns the function that puts it into a pose */
export function rig(svg) {
  const part = Object.fromEntries([...svg.querySelectorAll("[data-part]")].map((one) => [one.dataset.part, one]));
  const line = (one, d) => { for (const path of one.children) path.setAttribute("d", d); };
  const slots = [part.under, part.over, part.top];
  const where = new Map();
  const lay = (one, slot) => { if (where.get(one) !== slot) { where.set(one, slot); slots[slot].append(one); } };

  /** pose, course in degrees (0 to the right, 90 to the reader, 180 to the left), and for each ear [swing, bend] */
  return function draw(pose, course, ears) {
    const heading = mix(course, 90, pose.open);
    const cos = Math.cos(heading * rad);
    const sin = Math.sin(heading * rad);
    const at = (x, y, z = 0) => [x * cos - z * sin, -(y + pose.up), x * sin + z * cos];

    const rump = at(pose.rx, pose.ry);
    const back = at(pose.mx, pose.my);
    const chest = at(pose.cx, pose.cy);
    line(part.body, skin(rump, pose.rr, back, pose.mr) + skin(back, pose.mr, chest, pose.cr) + skin(rump, pose.rr - 1, chest, pose.cr - 1));
    const tail = at(pose.rx - pose.rr * 0.93, pose.ry + 2.5);
    part.tail.setAttribute("transform", `translate(${round(tail[0])} ${round(tail[1])}) rotate(${round(pose.tail)})`);

    for (const side of [1, 2]) {
      const z = side === 1 ? 1 : -1;
      // hind leg: a round thigh, its upper edge is wiped off so that it grows out of the body
      const [tx, ty, ta] = [pose[`t${side}x`], pose[`t${side}y`] + 3.7, pose[`t${side}a`] * rad];
      const toe = at(tx, ty, z * 11);
      const heel = at(tx - 14 * Math.cos(ta), ty + 14 * Math.sin(ta), z * 11);
      const thigh = at(pose.rx + 5, pose.ry - 5, z * 7);
      const hind = part[`hind${side}`];
      line(hind.firstElementChild, skin(thigh, 11.2, heel, 4.2));
      const hip = at(pose.rx + 0.5, pose.ry + 0.5, z * 3);
      hind.lastElementChild.setAttribute("d", oval(hip[0], hip[1], pose.rr - 3.6));
      lay(hind, thigh[2] > 0.5 ? 1 : 0);
      const foot = part[`foot${side}`];
      line(foot, skin(heel, 3.6, toe, 4));
      lay(foot, toe[2] > 0.5 ? 1 : 0);
      // front leg
      const wide = z * 5.2 * pose.narrow;
      const paw = at(pose[`f${side}x`], pose[`f${side}y`] + 4, wide);
      const shoulder = at(pose.cx + 1, pose.cy - 2, z * 4.4);
      const front = part[`front${side}`];
      const nail = at(pose[`f${side}x`] + 2.2, pose[`f${side}y`] + 3.6, wide);
      line(front.firstElementChild, skin(shoulder, 4.7, paw, 4.1) + skin(paw, 4.1, nail, 3.7));
      front.lastElementChild.setAttribute("d", oval(shoulder[0], shoulder[1], 7.1));
      lay(front, pose[`f${side}y`] > pose.cy + 6 ? 2 : paw[2] > -1 ? 1 : 0);
    }

    // the head looks its own way: the less `profile`, the more it turns to the reader
    const look = 90 + (heading - 90) * pose.profile + pose.yaw;
    const ahead = Math.cos(look * rad);
    const near = Math.sin(look * rad);
    const head = at(pose.hx, pose.hy);
    const place = `translate(${round(head[0])} ${round(head[1])}) rotate(${round(pose.tilt)})`;
    part.head.setAttribute("transform", place);
    part.ears.setAttribute("transform", place);
    line(part.skull, oval(0, 0, 20, 17.6) + oval(0, 4, 20.9, 13.2) + oval(ahead * 12.6, 5.4 + pose.pitch * 0.12, 9.6, 8.8));
    const face = (azimuth, elevation, radius = 19) => {
      const turn = (look + azimuth) * rad;
      const lift = (elevation - pose.pitch) * rad;
      return [Math.cos(turn) * radius * Math.cos(lift), -Math.sin(lift) * 17, Math.sin(turn)];
    };
    [["eyeR", 27, "blushR"], ["eyeL", -27, "blushL"]].forEach(([eye, turn, blush]) => {
      const [x, y, depth] = face(turn, 3);
      const wide = Math.max(0.3, Math.min(1, depth * 1.25));
      part[eye].style.opacity = round(Math.max(0, Math.min(1, (depth - 0.3) * 8)));
      part[eye].setAttribute("transform", `translate(${round(x)} ${round(y)}) scale(${round(wide)} 1)`);
      const [open, lid] = part[eye].children;
      open.setAttribute("transform", `scale(1 ${round(Math.max(0.12, pose.eyes))})`);
      open.style.opacity = pose.eyes > 0.2 ? 1 : 0;
      lid.style.opacity = pose.eyes > 0.2 ? 0 : 1;
      const [bx, by, bd] = face(turn * 1.75, -14, 18);
      part[blush].style.opacity = Math.max(0, Math.min(1, bd * 2.2));
      part[blush].setAttribute("transform", `translate(${round(bx)} ${round(by)}) scale(${round(Math.max(0.2, bd))} 1)`);
    });
    const nose = face(0, -10, 20.6);
    part.nose.setAttribute("transform", `translate(${round(nose[0])} ${round(nose[1] + (ears.nose || 0))}) scale(${round(Math.max(0.6, nose[2]))} 1)`);

    // the ears stand on top of the head and swing after it
    [["earR", 1], ["earL", -1]].forEach(([name, z], index) => {
      const [swing, bend] = ears[index];
      const [backward, sideways] = [swing * rad, z * 11 * rad];
      const dx = -Math.sin(backward) * ahead - Math.sin(sideways) * Math.cos(backward) * near;
      const dy = Math.cos(backward) * Math.cos(sideways);
      const angle = Math.atan2(dx, dy) / rad;
      const out = Math.max(-1, Math.min(1, -(ahead * 1.6 + z * near) * 1.5)); // folds outwards, or backwards when it looks aside
      const [skinLine, inner] = ear(-3 * ahead - z * 8.2 * near, -11.5, angle, -bend * ahead, name === "earL" ? mix(92, 12, pose.perk) * out : 0, 0.74 + 0.26 * near, 1);
      line(part[name].firstElementChild, skinLine);
      part[name].lastElementChild.setAttribute("d", inner);
    });
    const farFirst = ahead < 0 ? part.earR : part.earL;
    if (part.ears.firstElementChild !== farFirst) part.ears.prepend(farFirst);

    part.shade.setAttribute("transform", `scale(${round(Math.max(0.45, 1 - (pose.up + Math.max(0, Math.min(pose.f1y, pose.t1y))) / 60) * (0.72 + 0.28 * Math.abs(cos)))} 1)`);
  };
}
