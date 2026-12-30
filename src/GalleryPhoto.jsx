// src/GalleryPhoto.jsx - one picture of src/photos.js that opens the viewer. It is shown whole, its event and photographer come up from the foot.
// frame: "line" (thin, for most pictures), "pink" or "lilac" (a little window), "fluffy" (a bunny), "polaroid" (its event always stands below it). bunny = [pose, at]: a bunny holds on to the frame (Bunny.jsx).
// Gets the frame another picture, that one fades in over the old one. first: it is on the screen right away, so it does not wait to be scrolled to
import { useState } from "react";
import Bunny from "./Bunny.jsx";
import FluffyFrame from "./FluffyFrame.jsx";
import { ratio, room, small } from "./photoFiles.js";
import { around } from "./photoFrames.js";

const heart = <svg viewBox="-9 -9.5 18 17" aria-hidden="true"><path d="M0 5.500C-5 2 -7.5 -1 -7.5 -4C-7.5 -6.5 -5.5 -8 -3.5 -8C-1.8 -8 -.6 -7.2 0 -5.800C.6 -7.2 1.8 -8 3.5 -8C5.5 -8 7.5 -6.5 7.5 -4C7.5 -1 5 2 0 5.500Z" /></svg>;
const dots = <svg viewBox="0 0 28 12" aria-hidden="true"><circle cx="6" cy="6" r="4.8" /><circle cx="22" cy="6" r="4.8" /></svg>;

function GalleryPhoto({ photo, frame = "line", bunny, first = false, onOpen }) {
  const [layers, setLayers] = useState([photo]); // the picture, and while they change the new one on top of it
  if (layers.at(-1) !== photo) setLayers([layers.at(-1), photo]);
  const polaroid = frame === "polaroid";
  const picture = (
    <span className="ga-pic">
      {layers.map((one, over) => (
        <img key={one.name} className={over ? "ga-new" : undefined} src={small(one)} alt="" {...room(one)} loading={first || over ? "eager" : "lazy"} decoding={first || over ? "sync" : "auto"} draggable="false" style={{ aspectRatio: ratio(one) }} onAnimationEnd={over ? () => setLayers([one]) : undefined} />
      ))}
      {!polaroid && <span className="ga-says"><b>{photo.event}</b><small>ภาพโดย {photo.by}</small></span>}
    </span>
  );
  const bar = frame === "pink" || frame === "lilac";
  return (
    <button type="button" className={`ga-photo ga-photo--${frame}${bar ? " ga-photo--window" : ""}`} data-photo={photo.name} style={around(frame)} aria-label={`ดูรูป ${photo.event} ภาพโดย ${photo.by}`} onClick={onOpen}>
      {bar && <span className="ga-bar">{heart}{dots}</span>}
      {frame === "fluffy" ? <FluffyFrame>{picture}</FluffyFrame> : picture}
      {polaroid && <span className="ga-foot"><b>{photo.event}</b><small>© {photo.by}</small></span>}
      {bunny && <Bunny pose={bunny[0]} at={bunny[1]} />}
    </button>
  );
}

export default GalleryPhoto;
