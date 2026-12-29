// src/Navbar.jsx
import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import "./Navbar.css";

const SECTION_IDS = ["home", "about", "schedule", "discography", "highlight", "social", "gallery", "rollzy"];
const HEADER_OFFSET = 80;
const LINKS = [["home", "Home"], ["about", "About Rose"], ["schedule", "Schedule"], ["discography", "Discography"], ["highlight", "Highlight"], ["social", "Social Media"], ["gallery", "Gallery"], ["rollzy", "Rollzy Bunny"]];
const WIDE = 1240; // above this width all links stand in the row

function Navbar() {
  const location = useLocation(); 
  const isHome = location.pathname === "/";
  const isToken = location.pathname === "/tokens"; 

  const [open, setOpen] = useState(false);
  
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const showSpecial = isHovered || isPinned;

  const [activeId, setActiveId] = useState(isToken ? "token" : "home");

  const headerRef = useRef(null);
  const dropdownRef = useRef(null);
  const hoverTimeoutRef = useRef(null); 
  
  // 🌟 เพิ่มตัวแปรสำหรับล็อกไม่ให้เมนูเปลี่ยนสีมั่วตอนกำลังกดสไลด์
  const isClickScrolling = useRef(false);
  const scrollTimeoutRef = useRef(null);

  const toggleMenu = () => setOpen((o) => !o);
  const closeMenu = () => setOpen(false);

  const handleSpecialLinkClick = () => {
    closeMenu();
    setIsPinned(false);
    setIsHovered(false);
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const scrollTop = window.scrollY || window.pageYOffset;
    // About stands right under the cover: go closer, so no strip of the cover is left above it
    const targetY = rect.top + scrollTop - (id === "about" ? 12 : HEADER_OFFSET);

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

  const handleMouseEnter = () => {
    if (window.innerWidth > WIDE) {
      clearTimeout(hoverTimeoutRef.current);
      setIsHovered(true);
    }
  };

  const handleMouseLeave = () => {
    if (window.innerWidth > WIDE) {
      hoverTimeoutRef.current = setTimeout(() => {
        setIsHovered(false);
      }, 250); 
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsPinned(false);
        setIsHovered(false);
      }
      if (headerRef.current && !headerRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (location.pathname === "/tokens") { setActiveId("token"); return; }
    if (location.pathname === "/merch") { setActiveId("merch"); return; }
    if (location.pathname === "/dance-challenge") { setActiveId("dance"); return; }
    if (location.pathname === "/donation") { setActiveId("donation"); return; }

    if (!isHome) return; 

    const handleScroll = () => {
      // 🌟 ถ้ากำลังสไลด์หน้าจอจากการกดปุ่ม ให้ข้ามการคำนวณไปเลย (แก้ปัญหาสีแวบๆ)
      if (isClickScrolling.current) return;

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
    handleScroll(); 

    return () => window.removeEventListener("scroll", handleScroll);
  }, [location.pathname, isHome]); 

  return (
    <header className="nav-wrapper pill-wrap">
      <nav
        className="pill"
        ref={headerRef}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          closeMenu();
          setIsPinned(false);
          setIsHovered(false);
        }}
      >
        <a className="pill-logo" href="/#home" onClick={handleNavClick("home")}>
          <img src="/logo.png" alt="" />
          ROSE&apos;S GARDEN
        </a>

        <button type="button" className="pill-btn pill-menu" aria-expanded={open} aria-controls="site-links" onClick={toggleMenu}>
          เมนู<i />
        </button>

        <div id="site-links" className={`pill-links ${open ? "open" : ""}`}>
          {LINKS.map(([id, name]) => (
            <a key={id} href={`/#${id}`} data-name={name} className={activeId === id ? "now" : ""} onClick={handleNavClick(id)}>{name}</a>
          ))}

          <div className="pill-drop" ref={dropdownRef} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
            <button type="button" className="pill-btn" aria-expanded={showSpecial} aria-controls="special-links" onClick={() => setIsPinned(!isPinned)}>
              Special
            </button>
            <div id="special-links" className={`pill-sub ${showSpecial ? "open" : ""}`}>
              <a href="/rose2026-recap/" onClick={handleSpecialLinkClick}>Recap 2026</a>
              <a href="https://19thbloomingrose.vercel.app/" target="_blank" rel="noopener noreferrer" onClick={handleSpecialLinkClick}>Birthday Project</a>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;