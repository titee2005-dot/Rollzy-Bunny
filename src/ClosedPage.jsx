// src/ClosedPage.jsx - what visitors see while the site is closed (the switch is in site.js): the cover, and a short note under it. Every other address shows the note alone
import { useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Cover from "./Cover.jsx";
import "./ClosedPage.css";

const RECAP = "/rose2026-recap/";
// Cookie holds the cover's letters too, so the cover keeps its own handwriting whichever copy the browser takes
const FONTS = "https://fonts.googleapis.com/css2?family=Mitr:wght@300;500&display=swap";
const HAND = "https://fonts.googleapis.com/css2?family=Cookie&text=In%20the%20garden%20withRosComing%20soon&display=swap";

// one rose in a thin line; two of them stand in the corners, away from the words
function Rose() {
  return (
    <svg className="closed-rose" viewBox="300 22 266 256" aria-hidden="true">
      <ellipse pathLength="1" cx="433" cy="150" rx="124" ry="119" />
      <path pathLength="1" d="M438 149C452 151 462 140 460 126C457 109 443 100 428 101C409 103 397 119 398 136C400 157 418 169 437 169C463 168 482 148 481 123C479 94 456 76 427 76C391 77 367 103 366 135C364 192 402 248 470 268" />
      <path pathLength="1" d="M372 183C392 198 418 206 442 205C482 204 516 172 523 122C528 90 515 60 488 34" />
    </svg>
  );
}

function ClosedPage() {
  const isHome = useLocation().pathname === "/";
  const Title = isHome ? "h2" : "h1";

  return (
    <div className="app-root app-root--cover">
      <link rel="stylesheet" href={FONTS} precedence="default" />
      <link rel="stylesheet" href={HAND} precedence="default" />
      <header className="closed-bar">
        <a href="/"><img src="/logo.png" alt="" width="34" height="34" />ROSE&apos;S GARDEN</a>
        <a className="closed-recap" href={RECAP}>Recap 2026</a>
      </header>
      {isHome && <Cover />}
      <section className={`closed${isHome ? "" : " closed--alone"}`}>
        <Rose />
        <Rose />
        <p className="closed-hand" lang="en">Coming soon</p>
        <Title>กำลังปิดปรับปรุง</Title>
        <p className="closed-soon">เตรียมพบหน้าเว็บโฉมใหม่เร็ว ๆ นี้</p>
        <a href={RECAP}>แวะดู Recap 2026 ก่อน<ArrowRight aria-hidden="true" /></a>
      </section>
    </div>
  );
}

export default ClosedPage;
