// src/Cover.jsx - the first screen: photos of Rose that change by themselves, with her name beside them
import { useCallback, useEffect, useRef, useState } from "react";
import "./Cover.css";

// w: how wide the photo is drawn, y: which height of it shows, x: which side shows on a phone
const SHOTS = [
  { src: "/cover/1.jpg", phone: "/cover/1-phone.jpg", w: 110, y: 0, x: 62, high: 100 },
  { src: "/cover/2.jpg", w: 128, y: 4, x: 60 },
  { src: "/cover/3.jpg", w: 140, y: 4, x: 49, dark: true },
  { src: "/cover/4.jpg", w: 139, y: 0, x: 48 },
  { src: "/cover/5.jpg", w: 139, y: 6, x: 55, dark: true },
  { src: "/cover/6.jpg", w: 150, y: 22, x: 45, moved: true },
  { src: "/cover/7.jpg", w: 140, y: 8, x: 51, dark: true },
];
const TALL = "(max-aspect-ratio: 1/1)";
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

async function fetchPhoto(src) {
  const photo = new Image();
  photo.src = src;
  await photo.decode().catch(() => {});
}

function Cover() {
  const [now, setNow] = useState(0);
  const [seen, setSeen] = useState([0]); // only these photos are on the page, the others wait
  const [ready, setReady] = useState(false);
  const [away, setAway] = useState(false);
  const asked = useRef(0);
  const touch = useRef(null);
  const photos = useRef(null);
  const rose = useRef(null);

  const show = useCallback(async (to) => {
    const next = (to + SHOTS.length) % SHOTS.length;
    const mine = ++asked.current;
    if (next) await fetchPhoto(SHOTS[next].src); // never fade to a photo that has not arrived yet
    if (mine !== asked.current) return;
    setSeen((all) => (all.includes(next) ? all : [...all, next]));
    setNow(next);
    if (!calm()) {
      rose.current?.animate([{ rotate: "0deg" }, { rotate: "360deg" }], {
        duration: 1500,
        easing: "cubic-bezier(.3, 0, .15, 1)",
      });
    }
  }, []);

  // fetch the next photo while this one is on show
  useEffect(() => {
    const next = (now + 1) % SHOTS.length;
    if (ready && next) fetchPhoto(SHOTS[next].src);
  }, [now, ready]);

  // the photos move a little slower than the page, and rest once they are out of view
  useEffect(() => {
    const onScroll = () => {
      setAway(window.scrollY > window.innerHeight * 0.8);
      if (photos.current && window.scrollY < window.innerHeight && !calm()) {
        photos.current.style.translate = `0 ${window.scrollY * 0.18}px`;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toAbout = (event) => {
    const about = document.getElementById("about");
    if (!about) return;
    event.preventDefault();
    window.scrollTo({ top: about.offsetTop - 12, behavior: calm() ? "auto" : "smooth" });
  };

  return (
    <section
      id="home"
      className={`cover${SHOTS[now].dark ? " cover--night" : ""}${away ? " cover--hold" : ""}${ready ? " cover--ready" : ""}`}
      onTouchStart={(event) => { touch.current = event.touches[0].clientX; }}
      onTouchEnd={(event) => {
        const moved = event.changedTouches[0].clientX - (touch.current ?? event.changedTouches[0].clientX);
        if (Math.abs(moved) > 45) show(now + (moved < 0 ? 1 : -1));
      }}
      onAnimationEnd={(event) => { if (event.animationName === "cover-fill") show(now + 1); }}
    >
      <div className="cover-shots" ref={photos}>
        {SHOTS.map((shot, i) => seen.includes(i) && (
          <picture
            key={shot.src}
            className={`cover-shot${i === now ? " cover-shot--on" : ""}${shot.dark ? " cover-shot--dark" : ""}${shot.moved ? " cover-shot--moved" : ""}${i === 0 ? " cover-shot--first" : ""}`}
            style={{ "--w": `${shot.w}%`, "--y": `${shot.y}%`, "--x": `${shot.x}%`, "--high": `${shot.high ?? 80}%` }}
            aria-hidden={i !== now}
          >
            {shot.phone && <source media={TALL} srcSet={shot.phone} />}
            <img
              src={shot.src}
              alt="Rose BNK48"
              draggable="false"
              fetchPriority={i === 0 ? "high" : "auto"}
              onLoad={() => setReady(true)}
              onError={() => setReady(true)}
            />
          </picture>
        ))}
      </div>

      <div className="cover-words">
        <p className="cover-hand">In the garden with</p>
        <h1 aria-label="Rose BNK48">
          <span style={{ "--n": 0 }}>R</span>
          <svg ref={rose} viewBox="306 28 254 244" aria-hidden="true" onClick={() => show(now + 1)}>
            <defs>
              <mask id="cover-rose" maskUnits="userSpaceOnUse" x="290" y="10" width="290" height="280">
                <rect x="290" y="10" width="290" height="280" fill="#fff" />
                <g fill="none" stroke="#000" strokeWidth="12.5" strokeLinecap="round">
                  <path className="cover-turn" pathLength="1" d="M438 149C452 151 462 140 460 126C457 109 443 100 428 101C409 103 397 119 398 136C400 157 418 169 437 169C463 168 482 148 481 123C479 94 456 76 427 76C391 77 367 103 366 135C364 192 402 248 470 268" />
                  <path className="cover-turn cover-turn--last" pathLength="1" d="M372 183C392 198 418 206 442 205C482 204 516 172 523 122C528 90 515 60 488 34" />
                </g>
              </mask>
            </defs>
            <g mask="url(#cover-rose)"><ellipse className="cover-disc" cx="433" cy="150" rx="124" ry="119" fill="#f2788f" /></g>
          </svg>
          <span style={{ "--n": 2 }}>s</span>
          <span style={{ "--n": 3 }}>e</span>
        </h1>
        <p className="cover-facts">BNK48<i />6th Generation</p>
        <div className="cover-go">
          <a className="cover-main" href="/rose2026-recap/">Recap 2026</a>
          <a className="cover-plain" href="/#about" onClick={toAbout}>รู้จักโรส</a>
        </div>
      </div>

      <div className="cover-dots" role="group" aria-label="เลือกภาพปก">
        {SHOTS.map((shot, i) => (
          <button
            key={shot.src}
            type="button"
            className={i === now ? "on" : ""}
            aria-current={i === now ? "true" : undefined}
            aria-label={`ภาพที่ ${i + 1}`}
            onClick={() => show(i)}
          >
            <i />
          </button>
        ))}
      </div>
    </section>
  );
}

export default Cover;
