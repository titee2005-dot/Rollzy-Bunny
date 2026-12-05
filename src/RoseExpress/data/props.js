/**
 * Set dressing along the route. Pure data; scene/Props.jsx draws each `type`.
 * Positions are fractions of the route (0..1), same scale as stations.
 *   span props  : { type, from, to }          (tunnel, bridge, roseField)
 *   point props : { type, at, depth? }        (tree, lamp, lantern, windmill)
 * depth: 1 = track plane, <1 = behind (slower), >1 = in front of the train.
 */
const between = (type, from, to, every, extra = {}) =>
  Array.from({ length: Math.floor((to - from) / every) + 1 }, (_, i) => ({
    type,
    at: +(from + i * every).toFixed(4),
    ...extra,
  }));

export const SPANS = [
  { type: "bridge", from: 0.3, to: 0.37 }, // April → May, across the river
  { type: "tunnel", from: 0.47, to: 0.53 }, // through the rain, out into July
  { type: "roseField", from: 0.86, to: 0.94 }, // the bloom
];

export const POINTS = [
  ...between("tree", 0.02, 0.22, 0.012, { variant: "sakura" }),
  ...between("tree", 0.22, 0.3, 0.015, { variant: "green" }),
  ...between("windmill", 0.39, 0.45, 0.03, { depth: 0.55 }),
  ...between("tree", 0.55, 0.68, 0.014, { variant: "gold" }),
  ...between("tree", 0.68, 0.77, 0.016, { variant: "maple" }),
  ...between("tree", 0.78, 0.85, 0.016, { variant: "frost" }),
  ...between("lantern", 0.94, 0.995, 0.008),
  ...between("lamp", 0.0, 1, 0.025),
].filter((p) => !SPANS.some((s) => s.type !== "roseField" && p.at > s.from && p.at < s.to));

/** 0..1 how deep the train is inside a tunnel at fraction p. */
export function tunnelAt(p, ramp = 0.004) {
  for (const s of SPANS) {
    if (s.type !== "tunnel") continue;
    if (p < s.from - ramp || p > s.to + ramp) continue;
    const inT = Math.min(p - (s.from - ramp), s.to + ramp - p) / ramp;
    return Math.max(0, Math.min(1, inT));
  }
  return 0;
}
