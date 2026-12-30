// src/Navbar.jsx
import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import PillGlass from "./PillGlass.jsx";
import PillIcon from "./PillIcon.jsx";
import SpecialRose from "./SpecialRose.jsx";
import ThemeIcon from "./ThemeIcon.jsx";
import { hasDark, savedDark, switchDark, wearDark } from "./theme.js";
import "./Navbar.css";
import "./dark.css";

const SECTION_IDS = ["home", "about", "schedule", "discography", "highlight", "social", "gallery", "rollzy"];
const HEADER_OFFSET = 80;
const LINKS = [["home", "Home"], ["about", "About Rose"], ["schedule", "Schedule"], ["discography", "Discography"], ["highlight", "Highlight"], ["social", "Social Media"], ["gallery", "Gallery"], ["rollzy", "Rollzy Bunny"]];

// lays the glass bead under the marked link. The side that leads moves first, so the bead stretches on its way like a drop
function layBead(links, still) {
  const bead = links?.querySelector(".pill-bead");
  const link = links?.querySelector("[data-bead]");
  if (!bead) return;
  const hidden = !bead.classList.contains("on");
  bead.classList.toggle("on", !!link);
  if (!link) return;
  const { offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height } = link;
  if (still || hidden) bead.classList.add("still");
  bead.classList.toggle("back", left < bead.offsetLeft);
  Object.assign(bead.style, { left: `${left}px`, right: `${links.clientWidth - left - width}px`, top: `${top}px`, height: `${height}px` });
  if (bead.classList.contains("still")) {
    void bead.offsetWidth; // it takes its place at once, then moves smoothly again
    bead.classList.remove("still");
  }
}

function Navbar() {
  const location = useLocation(); 
  const isHome = location.pathname === "/";

  const [open, setOpen] = useState(""); // which sheet is open: "menu", "special" or none
  
  const [activeSection, setActiveId] = useState("home");
  const activeId = isHome ? activeSection : ({
    '/tokens': 'token', '/merch': 'merch', '/dance-challenge': 'dance',
    '/donation': 'donation', '/rose-garden': 'rose-garden',
    '/rose-pet-wonderland': 'pet-wonderland',
    '/aura-battle': 'aura-battle',
  }[location.pathname] ?? '');

  const linksRef = useRef(null);
  const [low, setLow] = useState(false); // the page is scrolled down
  const [dark, setDark] = useState(savedDark);
  const canDark = hasDark(location.pathname);

  const headerRef = useRef(null);
  
  // 🌟 เพิ่มตัวแปรสำหรับล็อกไม่ให้เมนูเปลี่ยนสีมั่วตอนกำลังกดสไลด์
  const isClickScrolling = useRef(false);
  const scrollTimeoutRef = useRef(null);

  const toggleSheet = (name) => setOpen((now) => (now === name ? "" : name));
  const closeMenu = () => setOpen("");

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const scrollTop = window.scrollY || window.pageYOffset;
    // About stands right under the cover: go closer, so no strip of the cover is left above it
    const targetY = rect.top + scrollTop - (id === "about" || id === "schedule" ? 0 : HEADER_OFFSET);

    window.scrollTo({
      top: targetY,
      behavior: "smooth",
    });
  };

  const handleNavClick = (id) => (e) => {
    if (!isHome) {
      closeMenu();
      return;
    }

    e.preventDefault();
    
    // 1. เปิดระบบล็อก: สั่งให้ Scroll Listener หยุดทำงานชั่วคราว
    isClickScrolling.current = true;
    
    // 2. ไฮไลท์สีที่ปุ่มเป้าหมายทันที
    setActiveId(id);

    // 3. สไลด์หน้าจอไปที่เป้าหมาย
    scrollToSection(id);
    closeMenu();

    // 4. ตั้งเวลาปลดล็อก: หลังจากสไลด์เสร็จ (ประมาณ 800 มิลลิวินาที) ให้กลับมาจับตำแหน่งตามปกติ
    clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => {
      isClickScrolling.current = false;
    }, 800);
  };

  useLayoutEffect(() => layBead(linksRef.current), [activeId]); // the bead marks the open section only; a link under the mouse lights up by itself

  useLayoutEffect(() => wearDark(dark && canDark), [dark, canDark]);

  useEffect(() => {
    const links = linksRef.current;
    const watch = new ResizeObserver(() => layBead(links, true));
    watch.observe(links);
    const onScroll = () => setLow(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    const first = requestAnimationFrame(onScroll);
    return () => {
      watch.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(first);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) setOpen("");
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {

    if (!isHome) return; 

    const handleScroll = () => {
      // 🌟 ถ้ากำลังสไลด์หน้าจอจากการกดปุ่ม ให้ข้ามการคำนวณไปเลย (แก้ปัญหาสีแวบๆ)
      if (isClickScrolling.current) {
        // the lock opens once the page has come to rest, so the bead does not run back on long ways
        clearTimeout(scrollTimeoutRef.current);
        scrollTimeoutRef.current = setTimeout(() => { isClickScrolling.current = false; }, 400);
        return;
      }

      const scrollPosition = window.scrollY + HEADER_OFFSET + 200; 
      let currentSection = "home";

      SECTION_IDS.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPosition) {
          currentSection = id; 
        }
      });

      if ((window.innerHeight + Math.round(window.scrollY)) >= document.body.offsetHeight - 50) {
        currentSection = SECTION_IDS[SECTION_IDS.length - 1]; 
      }

      setActiveId(currentSection);
    };

    window.addEventListener("scroll", handleScroll);
    const initialFrame = requestAnimationFrame(handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      cancelAnimationFrame(initialFrame);
    };
  }, [location.pathname, isHome]); 

  return (
    <header className="nav-wrapper pill-wrap">
      <div className={`pill-dim${open ? " open" : ""}`} onClick={closeMenu} />
      <nav
        className={`pill${low ? " pill--low" : ""}`}
        ref={headerRef}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          closeMenu();
        }}
      >
        <PillGlass />

        <a className="pill-logo" href="/#home" onClick={handleNavClick("home")}>
          <img src="/logo.png" alt="" width="34" height="34" />
          ROSE&apos;S GARDEN
        </a>

        <div className="pill-links" ref={linksRef}>
          <i className="pill-bead" aria-hidden="true" />
          {LINKS.slice(1).map(([id, name]) => ( // the logo leads home
            <a
              key={id}
              href={`/#${id}`}
              data-name={name}
              data-bead={activeId === id ? "" : undefined}
              className={activeId === id ? "now" : ""}
              onClick={handleNavClick(id)}
            >
              {name}
            </a>
          ))}
        </div>

        <button type="button" className="pill-star" aria-label="Special" aria-expanded={open === "special"} aria-controls="special-menu" onClick={() => toggleSheet("special")}>
          <SpecialRose />
          <span>Special</span>
        </button>

        {canDark && (
          <button type="button" className="pill-theme" aria-label={dark ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"} onClick={(event) => switchDark(!dark, event.currentTarget, () => setDark(!dark))}>
            <ThemeIcon />
          </button>
        )}

        <button type="button" className="pill-toggle" aria-label={open === "menu" ? "ปิดเมนู" : "เปิดเมนู"} aria-expanded={open === "menu"} aria-controls="site-menu" onClick={() => toggleSheet("menu")}>
          <i /><i /><i />
        </button>

        <div id="special-menu" className={`pill-sheet pill-sheet--special${open === "special" ? " open" : ""}`}>
          <a href="/rose2026-recap/" style={{ "--n": 0 }} onClick={closeMenu}>
            <i><PillIcon name="recap" /></i>
            <span><b>Recap 2026</b>งานที่ไปหาโรสปีนี้</span>
          </a>
          <a href="https://19thbloomingrose.vercel.app/" target="_blank" rel="noopener noreferrer" style={{ "--n": 2 }} onClick={closeMenu}>
            <i><PillIcon name="birthday" /></i>
            <span><b>Birthday Project</b>โปรเจกต์วันเกิดโรส</span>
          </a>
        </div>

        <div id="site-menu" className={`pill-sheet${open === "menu" ? " open" : ""}`}>
          <div className="pill-tiles">
            {LINKS.map(([id, name], i) => (
              <a key={id} href={`/#${id}`} className={activeId === id ? "now" : ""} style={{ "--n": i }} onClick={handleNavClick(id)}>
                <PillIcon name={id} />
                {name}
              </a>
            ))}
          </div>
          <p>Special</p>
          <div className="pill-special">
            <a className="pill-recap" href="/rose2026-recap/" onClick={closeMenu}><PillIcon name="recap" />Recap 2026</a>
            <a href="https://19thbloomingrose.vercel.app/" target="_blank" rel="noopener noreferrer" onClick={closeMenu}><PillIcon name="birthday" />Birthday Project</a>
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
