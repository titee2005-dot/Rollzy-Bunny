// src/App.jsx
import "./App.css";
import Navbar from "./Navbar.jsx";
import Cover from "./Cover.jsx";
import NewYear from "./NewYear.jsx"; // 1 January 2027 only
import About from "./About.jsx";
import EventsSection from "./EventsSection.jsx";
import Discography from "./Discography.jsx";
import Highlight from "./Highlight.jsx";
import Social from "./Social.jsx";
import Gallery from "./Gallery.jsx";
import Rollzy from "./Rollzy.jsx";
import Footer from "./Footer.jsx";
import "./phone.css";
import { useLayoutEffect } from "react";
import { beenHome, leaveHome, skipEntrances } from "./visit.js";

function App() {
  // เข้าหน้านี้แล้วอยู่บนสุด หรืออยู่ที่ส่วนที่ลิงก์บอก (เช่น /#gallery) กลับมาจากหน้าอื่นจะไม่เล่น animation ซ้ำ
  useLayoutEffect(() => {
    const part = document.getElementById(window.location.hash.slice(1));
    if (part) part.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
    if (beenHome()) skipEntrances();
    window.addEventListener("pagehide", leaveHome);
    return () => {
      window.removeEventListener("pagehide", leaveHome);
      leaveHome();
    };
  }, []);

  return (
    <div className="app-root app-root--cover">
      <NewYear />
      <Navbar />
      <Cover />

      <About />

      <EventsSection />

      <Discography />

      <Highlight />

      <Social />

      <Gallery />

      <Rollzy />

      <Footer />
    </div>
  );
}

/* ของ Navbar */
window.addEventListener("load", () => {
  const { hash } = window.location;
  if (hash) {
    const el = document.querySelector(hash);
    if (el) {
      setTimeout(() => {
        el.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  }
});

export default App;