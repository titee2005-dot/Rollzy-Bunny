import { crop } from "./data.js";

export function canvas(w, h) { const cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round(w)); cv.height = Math.max(1, Math.round(h)); return [cv, cv.getContext("2d")]; }
/** The font of the page. */
export const fonts = () => Promise.all([500, 600, 700].map((w) => document.fonts.load(`${w} 30px "Playpen Sans Thai"`, "กA5")));

const cover = (c, im, x, y, w, h, near = 1) => { const k = Math.max(w / im.width, h / im.height) * near; c.drawImage(im, x + (w - im.width * k) / 2, y + (h - im.height * k) / 2, im.width * k, im.height * k); };
/** A soft copy of a picture. It is made very small and grown again, because not every browser can blur on a canvas. */
function soft(im, w, h) { let [cv, c] = canvas(14, (14 * h) / w); c.imageSmoothingQuality = "high"; cover(c, im, 0, 0, cv.width, cv.height, 1.15); for (const k of [4, 4]) { const [next, n] = canvas(cv.width * k, cv.height * k); n.imageSmoothingQuality = "high"; n.drawImage(cv, 0, 0, next.width, next.height); cv = next; } return cv; }

/** Draw a photo into a box: around the face, a fixed part of it, or whole on a soft copy of itself. */
export function photo(c, im, { at, box, whole }, x, y, w, h) {
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
  if (whole) {
    const s = Math.min(w / im.width, h / im.height), iw = im.width * s, ih = im.height * s; if (iw > w * 0.98 && ih > h * 0.98) { cover(c, im, x, y, w, h); return; }
    c.drawImage(soft(im, w, h), x, y, w, h); c.fillStyle = "#3a10263d"; c.fillRect(x, y, w, h); c.drawImage(im, x + (w - iw) / 2, y + (h - ih) * 0.4, iw, ih); return;
  }
  if (box) { const sw = im.width * box[2], sh = (sw * h) / w; if (sh <= im.height) { c.drawImage(im, im.width * box[0], Math.min(im.height - sh, im.height * box[1]), sw, sh, x, y, w, h); return; } }
  c.drawImage(im, ...crop(im, at, w / h), x, y, w, h);
}
