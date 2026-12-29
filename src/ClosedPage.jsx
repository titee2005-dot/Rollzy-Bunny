// src/ClosedPage.jsx - what visitors see while the site is closed (the switch is in site.js): the cover, and a short note under it. Every other address shows the note alone
import { useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Cover from "./Cover.jsx";
import RoseO from "./RoseO.jsx";
import "./ClosedPage.css";

const RECAP = "/rose2026-recap/";

function ClosedPage() {
  const isHome = useLocation().pathname === "/";
  const Title = isHome ? "h2" : "h1";

  return (
    <div className="app-root app-root--cover">
      <header className="closed-bar">
        <a href="/"><img src="/logo.png" alt="" />ROSE&apos;S GARDEN</a>
        <a className="closed-recap" href={RECAP}>Recap 2026</a>
      </header>
      {isHome && <Cover />}
      <section className={`closed${isHome ? "" : " closed--alone"}`}>
        <RoseO />
        <Title>กำลังปิดปรับปรุง</Title>
        <p>กำลังแต่งสวนใหม่ให้น่ารักกว่าเดิม<br />ระหว่างนี้แวะดู Recap ของโรสก่อนได้เลย</p>
        <a href={RECAP}>ไปดู Recap 2026<ArrowRight aria-hidden="true" /></a>
      </section>
    </div>
  );
}

export default ClosedPage;
