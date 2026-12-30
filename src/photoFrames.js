// src/photoFrames.js - the frames of Gallery, measured in units of --u (Gallery.css), so one number sets how heavy all of them are

/** how far a frame reaches past its picture: [top, sides, foot] */
export const frames = { line: [9, 9, 9], pink: [36, 9, 9], lilac: [36, 9, 9], fluffy: [52, 20, 20], polaroid: [9, 9, 0] };

export const around = (frame) => ({ padding: frames[frame].map((units) => `calc(var(--u) * ${units})`).join(" ") });

/** the place of a framed picture in its row. All pictures stay whole and all frames of the row end up equally high:
    a frame as high as h is ratio * (h - top - foot) + 2 * sides wide, so its width grows by ratio from a fixed part */
export function inRow({ size: [width, height] }, frame) {
  const [top, sides, foot] = frames[frame];
  const ratio = width / height;
  // 100 is only there to keep the fixed part above zero. It is the same for every picture, so it changes nothing else
  return { flex: `${ratio} 1 calc(var(--u) * ${(2 * sides + (100 - top - foot) * ratio).toFixed(2)})` };
}

/** the outline of a soft cloud in a box: whole curls along every side and one round every corner */
export function cloud(width, height) {
  const edge = 11, corner = 23, long = 35;
  const side = (length, x, y) => {
    const curls = Math.max(1, Math.round(length / long)), step = length / curls, bend = (step * 0.57).toFixed(2);
    return `a${bend} ${bend} 0 0 1 ${(x * step).toFixed(2)} ${(y * step).toFixed(2)}`.repeat(curls);
  };
  const turn = (x, y) => `a17.5 17.5 0 0 1 ${x * corner} ${y * corner}`;
  const across = width - 2 * (edge + corner), down = height - 2 * (edge + corner);
  return `M${edge + corner} ${edge}${side(across, 1, 0)}${turn(1, 1)}${side(down, 0, 1)}${turn(-1, 1)}${side(across, -1, 0)}${turn(-1, -1)}${side(down, 0, -1)}${turn(1, -1)}Z`;
}
