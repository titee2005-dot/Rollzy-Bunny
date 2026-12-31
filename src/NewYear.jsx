// src/NewYear.jsx - the greeting of 1 January 2027 (day in Thailand). The bunny sleeps on 2026, the last digit rolls over to 7, it wakes up,
// fireworks and paper open, and the curtain goes up over the cover. A tap, a key or the wheel lets the curtain go up at once.
// Every browser shows it once. On every other day nothing of this is on the page; after the day this file, NewYear.css and the line in App.jsx can go
import { useEffect, useRef, useState } from "react";
import Bunny from "./Bunny.jsx";
import RoseO from "./RoseO.jsx";
import { throwPaper } from "./paperBurst.js";
import "./NewYear.css";

const DAY = "2027-01-01";
const isTheDay = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10) === DAY;
const KEY = "rose-new-year-2027";
const seenBefore = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };
const remember = () => { try { localStorage.setItem(KEY, "1"); } catch { /* a browser that keeps nothing shows it again */ } };
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const ROLL = 1500; // the 6 becomes a 7
const LIFT = 4100; // the curtain goes up
const ROSE = "R";

/** a firework that opens like a flower: long rays bend like the lines of the rose and end in a petal, short ones end in a dot */
function Firework({ at: [x, y, size, colour, wait] }) {
  const rays = Array.from({ length: 18 }, (_, n) => n * 20);
  return (
    <svg className={`ny-fire ny-fire--${colour}`} style={{ "--fx": `${x}%`, "--fy": `${y}%`, "--size": size, "--wait": `${wait}s` }} viewBox="-50 -50 100 100">
      {rays.map((turn, n) => (
        <g key={turn} transform={`rotate(${turn})`}>
          <path className="ny-ray" pathLength="1" d={n % 2 ? "M0 -14Q2 -20 1.5 -25" : "M0 -9Q6 -22 1 -35"} />
          {n % 2 ? <circle className="ny-tip" cx=".6" cy="-30.5" r="1.3" /> : <path className="ny-tip" d="M.6 -38.5C-3 -41.2 -3.4 -45.6 -1.6 -48.6L-.2 -47L1.5 -49C3.9 -46 3.9 -41.2 .6 -38.5Z" />}
        </g>
      ))}
    </svg>
  );
}

/** left %, top %, size, colour, wait */
const fireworks = [[18, 23, 1.15, "white", 0], [83, 17, 0.62, "lav", 0.2], [80, 79, 0.95, "white", 0.32], [21, 83, 0.5, "pink", 0.46]];

function NewYear() {
  const [step, setStep] = useState(() => (isTheDay() && !seenBefore() && !window.location.hash ? "wait" : "gone"));
  const paper = useRef(null);
  const digit = useRef(null);
  const waiting = step === "wait";
  const shown = step === "go";

  // begin when the letters are there, or without them after a moment. A tab that was opened in the background draws no frame, so it waits until it is looked at
  useEffect(() => {
    if (!waiting) return undefined;
    let mine = true;
    const letters = Promise.all([document.fonts.load("600 1em DynaPuff", "2067"), document.fonts.load("1em Cookie", "Happy New Year")]).catch(() => {});
    Promise.race([letters, new Promise((done) => { setTimeout(done, 1500); })]).then(() => requestAnimationFrame(() => { if (mine) setStep((now) => (now === "wait" ? "go" : now)); }));
    return () => { mine = false; };
  }, [waiting]);

  useEffect(() => {
    if (!shown) return undefined;
    remember();
    const up = () => setStep("up");
    const timers = [setTimeout(up, calm() ? 2200 : LIFT)];
    if (!calm()) timers.push(setTimeout(() => {
      const box = digit.current.getBoundingClientRect();
      throwPaper(paper.current, box.left + box.width / 2, box.top + box.height * 0.3);
    }, ROLL + 260));
    window.addEventListener("keydown", up);
    window.addEventListener("wheel", up, { passive: true });
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("keydown", up);
      window.removeEventListener("wheel", up);
    };
  }, [shown]);

  // the paper is still falling while the curtain goes up
  useEffect(() => {
    if (step !== "up") return undefined;
    remember(); // also when it was tapped away before it began
    const timer = setTimeout(() => setStep("gone"), 3200);
    return () => clearTimeout(timer);
  }, [step]);

  if (step === "gone") return null;
  return (
    <>
      <div className={`ny ny--${step}`} role="img" aria-label="Happy New Year 2027" onPointerDown={() => setStep("up")}>
        {fireworks.map((at) => <Firework key={at.join()} at={at} />)}
        <div className="ny-year">
          <p className="ny-digits">
            {["2", ROSE, "2"].map((one, n) => <span key={n} className={one === ROSE ? "ny-d ny-rose" : "ny-d"} style={{ "--n": n }}>{one === ROSE ? <RoseO /> : one}</span>)}
            <span ref={digit} className="ny-d ny-last" style={{ "--n": 3 }}>
              <span className="ny-roll"><b>7</b><b className="ny-old">6</b></span>
              <span className="ny-asleep"><Bunny pose="nap" /></span>
              <span className="ny-awake"><Bunny pose="peek" /></span>
            </span>
          </p>
          <p className="ny-words">Happy New Year</p>
        </div>
      </div>
      <canvas ref={paper} className="ny-paper" aria-hidden="true" />
    </>
  );
}

export default NewYear;
