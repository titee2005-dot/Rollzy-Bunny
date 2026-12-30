// src/Gallery.jsx - Gallery of the home page: chosen pictures in rows down the page, then the way to all of them.
// Now and then one of the frames gets another picture. A phone shows fewer of them, in rows of its own
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Bunny from "./Bunny.jsx";
import GardenHead from "./GardenHead.jsx";
import GalleryPhoto from "./GalleryPhoto.jsx";
import GalleryModal from "./GalleryModal.jsx";
import { inRow } from "./photoFrames.js";
import { small as file } from "./photoFiles.js";
import { homeRows, phoneRows, photos } from "./photos.js";
import { useSeen } from "./useSeen.js";
import "./Gallery.css";

// the pictures with a frame of their own, on a wide screen and on a phone: the frame, and the bunny on it (pose, how far from the left in %).
// All others have the thin line
const wide = { "g-tokyo2-016": ["pink", ["peek", 22]], "g-jx-003": ["fluffy"], "g-rama-030": ["lilac"] };
const narrow = { "g-shot2-001": ["fluffy"], "g-tokyo2-016": ["pink"] };

const small = window.matchMedia("(max-width: 760px)");
const onChange = (tell) => { small.addEventListener("change", tell); return () => small.removeEventListener("change", tell); };
const usePhone = () => useSyncExternalStore(onChange, () => small.matches);

/** every so often one frame changes its picture, in ms */
const EVERY = 5000;
const shape = ({ size: [width, height] }) => width / height;
const mouse = window.matchMedia("(hover: hover)");
const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

/** another picture for a frame: of the same shape, so that nothing moves, and if it can be of an event that is not on show */
function another(now, shown, used) {
  const fits = photos.filter((photo) => photo.kind !== "Meme" && shape(photo) === shape(now) && !shown.includes(photo));
  if (fits.every((photo) => used.has(photo))) used.clear();
  const fresh = fits.filter((photo) => !used.has(photo));
  const events = new Set(shown.map((photo) => photo.event));
  const best = fresh.filter((photo) => !events.has(photo.event));
  const from = best.length ? best : fresh;
  return from[Math.floor(Math.random() * from.length)];
}

function Gallery() {
  const rows = useRef(null);
  const turn = useRef({ at: 0, used: new Set() });
  const [here, seen] = useSeen(rows, 0.12);
  const [open, setOpen] = useState(null);
  const [changed, setChanged] = useState({}); // the first picture of a frame: the one that is in it now
  const phone = usePhone();
  const rowsHere = phone ? phoneRows : homeRows;
  const special = phone ? narrow : wide;
  const inFrame = (first) => changed[first.name] ?? first;
  const show = (photo) => {
    const items = rowsHere.flat().map(inFrame);
    setOpen({ items, at: items.indexOf(photo) });
  };

  useEffect(() => {
    if (!here || open || calm.matches) return undefined;
    let live = true;
    const timer = setInterval(async () => {
      // it waits while somebody looks at them
      if (document.hidden || (mouse.matches && rows.current.matches(":hover")) || rows.current.querySelector(":focus-visible")) return;
      const frames = rowsHere.flat();
      const frame = frames[(turn.current.at * 3) % frames.length]; // never two neighbours one after the other
      const shown = frames.map((first) => changed[first.name] ?? first);
      const next = another(frame, shown, turn.current.used);
      if (!next) { turn.current.at += 1; return; }
      const image = new Image();
      image.src = file(next);
      try { await image.decode(); } catch { return; }
      if (!live) return;
      turn.current.at += 1;
      turn.current.used.add(next);
      setChanged({ ...changed, [frame.name]: next });
    }, EVERY);
    return () => { live = false; clearInterval(timer); };
  }, [here, open, changed, rowsHere]);

  return (
    <section id="gallery" className="ga ga-home">
      <div className="ga-inner">
        <GardenHead title="Gallery" note="อัลบั้มภาพของโรส" />
        <div ref={rows} className={seen ? "ga-rows ga-rows--in" : "ga-rows"}>
          {rowsHere.map((row) => (
            <div className="ga-row" key={row[0].name}>
              {row.map((first) => {
                const [frame = "line", bunny] = special[first.name] ?? [];
                const photo = inFrame(first);
                return <div key={first.name} style={inRow(first, frame)}><GalleryPhoto photo={photo} frame={frame} bunny={bunny} onOpen={() => show(photo)} /></div>;
              })}
            </div>
          ))}
        </div>
        <AllButton />
      </div>
      {open && <GalleryModal items={open.items} index={open.at} onMove={(at) => setOpen({ ...open, at })} onClose={() => setOpen(null)} />}
    </section>
  );
}

/** the way to all pictures. A bunny hides behind it: its ears look out, and come up when the button is pointed at or first seen */
function AllButton() {
  const button = useRef(null);
  const [, seen] = useSeen(button, 1);
  return (
    <Link ref={button} className={seen ? "ga-all ga-all--in" : "ga-all"} to="/gallery">
      <Bunny pose="ears" />
      <span>ดูภาพทั้งหมด</span>
      <ArrowRight aria-hidden="true" />
    </Link>
  );
}

export default Gallery;
