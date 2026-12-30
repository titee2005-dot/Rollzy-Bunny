// src/GalleryModal.jsx - the viewer of Gallery. The picture comes out of its place on the page and goes back there.
// Next: arrows, arrow keys, a swipe, or a small picture of the row below, where a bunny hops along. Out: Esc, a click beside the picture, or pulling it down
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import Bunny from "./Bunny.jsx";
import { large, ratio, room, small } from "./photoFiles.js";
import "./GalleryModal.css";

const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
const wrap = (at, length) => ((at % length) + length) % length;
const zoomed = () => (window.visualViewport?.scale ?? 1) > 1.02;

/** the way from the place of a picture in the viewer to its place on the page, if that can be seen */
function wayTo(photo, picture) {
  const there = document.querySelector(`.ga-photo[data-photo="${photo.name}"] .ga-pic`)?.getBoundingClientRect();
  const here = picture.getBoundingClientRect();
  if (!there?.width || !here.width || there.bottom < 0 || there.top > window.innerHeight) return { opacity: 0, transform: "scale(.95)" };
  const right = there.left + there.width / 2 - here.left - here.width / 2;
  const down = there.top + there.height / 2 - here.top - here.height / 2;
  return { transform: `translate(${right}px, ${down}px) scale(${there.width / here.width})` };
}

/** step: -1, 0 or 1, where it stands beside the picture on show. The small file is there at once, the large one comes over it */
function Slide({ photo, step }) {
  const [sharp, setSharp] = useState(false);
  return (
    <div className="gv-slide" data-now={step === 0 ? "" : undefined} style={{ "--step": step }} aria-hidden={step !== 0}>
      <div className="gv-room">
        <span className="gv-pic" style={{ "--r": photo.size[0] / photo.size[1], backgroundImage: `url(${small(photo)})` }}>
          <img className={sharp ? "gv-sharp" : undefined} src={large(photo)} alt={`โรส งาน ${photo.event}`} {...room(photo)} draggable="false" onLoad={() => setSharp(true)} />
        </span>
      </div>
    </div>
  );
}

function GalleryModal({ items, index, onMove, onClose }) {
  const box = useRef(null);
  const stage = useRef(null);
  const strip = useRef(null);
  const bunny = useRef(null);
  const held = useRef(null); // where the finger went down
  const pulled = useRef(false); // the click after a pull does not count
  const [at, setAt] = useState(index); // goes on counting past the last picture, so that the slides always pass the same way
  if (wrap(at, items.length) !== index) setAt(index);
  const photo = items[index];

  const go = (step) => {
    if (items.length < 2) return;
    setAt(at + step);
    onMove(wrap(at + step, items.length));
  };
  const jump = (to) => {
    if (Math.abs(to - index) === 1) { go(to - index); return; }
    setAt(to);
    onMove(to);
  };
  const leave = () => {
    const dialog = box.current;
    if (dialog.classList.contains("gv--off")) return;
    if (calm.matches) { onClose(); return; }
    const picture = dialog.querySelector("[data-now] .gv-pic");
    const way = wayTo(photo, picture);
    dialog.classList.add("gv--off");
    picture.animate([{ transform: "none" }, way], { duration: 320, easing: "cubic-bezier(.35, 0, .2, 1)", fill: "forwards" }).finished.then(onClose, onClose);
  };
  const pull = (x, y) => { stage.current.style.setProperty("--x", `${x}px`); stage.current.style.setProperty("--y", `${y}px`); };
  const letGo = () => { held.current = null; stage.current.classList.remove("gv-held"); };

  // it opens once, from the place of the picture that was clicked
  const first = useRef(photo);
  useLayoutEffect(() => {
    const dialog = box.current;
    if (!dialog.open) dialog.showModal();
    if (!calm.matches) {
      const picture = dialog.querySelector("[data-now] .gv-pic");
      picture.animate([wayTo(first.current, picture), { transform: "none" }], { duration: 480, easing: "cubic-bezier(.2, .8, .2, 1)" });
    }
    return () => dialog.close();
  }, []);

  // the row follows, and the bunny hops to the picture on show
  const settled = useRef(false);
  useLayoutEffect(() => {
    const row = strip.current;
    const lay = (still) => {
      const thumb = row.querySelector("[aria-current]");
      const middle = thumb.offsetLeft + thumb.offsetWidth / 2;
      row.scrollTo({ left: middle - row.clientWidth / 2, behavior: still ? "instant" : "smooth" });
      bunny.current.style.transition = still ? "none" : "";
      bunny.current.style.transform = `translateX(${middle}px)`;
    };
    const still = !settled.current || calm.matches;
    settled.current = true;
    lay(still);
    if (!still) bunny.current.firstChild.animate([{ translate: "0 0" }, { translate: "0 -45%", offset: 0.45, easing: "ease-in" }, { translate: "0 0" }], { duration: 420, easing: "ease-out" });
    let width = row.clientWidth;
    const watch = new ResizeObserver(() => { // the phone was turned
      if (row.clientWidth === width) return;
      width = row.clientWidth;
      lay(true);
    });
    watch.observe(row);
    return () => watch.disconnect();
  }, [index, items]);

  // a zoomed picture is moved by the finger as usual
  useEffect(() => {
    const view = window.visualViewport;
    const look = () => box.current?.classList.toggle("gv--zoomed", zoomed());
    view?.addEventListener("resize", look);
    return () => view?.removeEventListener("resize", look);
  }, []);

  return (
    <dialog
      ref={box}
      className="gv"
      aria-label="ดูรูป"
      onCancel={(event) => { event.preventDefault(); leave(); }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") go(1);
        else if (event.key === "ArrowLeft") go(-1);
        else return;
        event.preventDefault();
      }}
      onClick={(event) => {
        if (pulled.current) { pulled.current = false; return; }
        if (!event.target.closest("button, a, .gv-pic, .gv-foot")) leave();
      }}
    >
      <div className="gv-back" aria-hidden="true" />
      <div
        ref={stage}
        className="gv-stage"
        onPointerDown={(event) => {
          pulled.current = false;
          if (!event.isPrimary) { letGo(); pull(0, 0); return; }
          if (event.button === 0 && !zoomed()) held.current = { x: event.clientX, y: event.clientY, since: event.timeStamp, way: "" };
        }}
        onPointerMove={(event) => {
          if (!held.current) return;
          const x = event.clientX - held.current.x;
          const y = event.clientY - held.current.y;
          if (!held.current.way) {
            if (Math.hypot(x, y) < 8) return;
            held.current.way = Math.abs(x) > Math.abs(y) ? "x" : "y";
            stage.current.setPointerCapture(event.pointerId);
            stage.current.classList.add("gv-held");
          }
          if (held.current.way === "y") pull(0, Math.max(0, y));
          else if (items.length > 1) pull(x, 0);
        }}
        onPointerUp={(event) => {
          if (!held.current) return;
          const { x, y, since, way } = held.current;
          const right = event.clientX - x;
          const quick = Math.abs(right) / Math.max(1, event.timeStamp - since) > 0.45;
          letGo();
          pulled.current = way !== "";
          if (way === "y" && event.clientY - y > 90) { leave(); return; }
          pull(0, 0);
          if (way === "x" && (Math.abs(right) > 70 || (quick && Math.abs(right) > 20))) go(right < 0 ? 1 : -1);
        }}
        onPointerCancel={() => { letGo(); pull(0, 0); }}
      >
        {(items.length > 1 ? [-1, 0, 1] : [0]).map((step) => <Slide key={at + step} photo={items[wrap(at + step, items.length)]} step={step} />)}
      </div>
      <button type="button" className="gv-close" onClick={leave} aria-label="ปิด"><X aria-hidden="true" /></button>
      <button type="button" className="gv-prev" onClick={() => go(-1)} aria-label="รูปก่อนหน้า"><ChevronLeft aria-hidden="true" /></button>
      <button type="button" className="gv-next" onClick={() => go(1)} aria-label="รูปถัดไป"><ChevronRight aria-hidden="true" /></button>
      <div className="gv-foot">
        <div className="gv-words" aria-live="polite">
          <strong>{photo.event}</strong>
          <p><span>{photo.date}</span>{photo.post ? <a href={photo.post} target="_blank" rel="noopener noreferrer">ภาพโดย {photo.by}<ArrowUpRight aria-hidden="true" /></a> : <span>ภาพโดย {photo.by}</span>}</p>
        </div>
        <div className="gv-strip" ref={strip}>
          <div className="gv-thumbs">
            <span className="gv-bunny" ref={bunny}><Bunny pose="peek" /></span>
            {items.map((one, to) => (
              <button key={one.name} type="button" tabIndex={to === index ? 0 : -1} aria-label={`รูปที่ ${to + 1} ${one.event}`} aria-current={to === index ? "true" : undefined} onClick={() => jump(to)}>
                <img src={small(one)} alt="" {...room(one)} loading="lazy" draggable="false" style={{ aspectRatio: ratio(one) }} />
              </button>
            ))}
          </div>
        </div>
        <p className="gv-count"><b>{index + 1}</b> / {items.length}</p>
      </div>
    </dialog>
  );
}

export default GalleryModal;
