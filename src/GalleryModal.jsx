// src/GalleryModal.jsx : ดูรูปเต็มจอ ปัดหรือกดลูกศรเพื่อเปลี่ยนรูป กด Esc หรือแตะพื้นหลังเพื่อปิด
import { useEffect, useRef } from "react";
import GalleryPhoto from "./GalleryPhoto.jsx";
import "./GalleryModal.css";

function GalleryModal({ items, index, onMove, onClose }) {
  const boxRef = useRef(null);
  const startX = useRef(null);
  const item = items[index];
  const go = (step) => onMove((index + step + items.length) % items.length);

  useEffect(() => {
    const box = boxRef.current;
    const page = document.documentElement;
    box.showModal();
    page.style.overflow = "hidden";
    return () => {
      page.style.overflow = "";
      box.close();
    };
  }, []);

  return (
    <dialog
      ref={boxRef}
      className="gallery-modal"
      aria-label={item.label}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      onClick={(e) => { if (!e.target.closest("button, img")) onClose(); }}
      onTouchStart={(e) => { startX.current = e.touches.length === 1 ? e.touches[0].clientX : null; }}
      onTouchEnd={(e) => {
        if (startX.current === null) return;
        const moved = e.changedTouches[0].clientX - startX.current;
        startX.current = null;
        if (Math.abs(moved) > 50) go(moved < 0 ? 1 : -1);
      }}
    >
      <GalleryPhoto key={item.src} src={item.src} full alt={item.label} draggable="false" />
      <p>
        <strong>{item.label}</strong>
        {item.credit && <span>By {item.credit}</span>}
      </p>
      <button type="button" className="gallery-modal-close" onClick={onClose} aria-label="ปิด">✕</button>
      <button type="button" className="gallery-modal-prev" onClick={() => go(-1)} aria-label="รูปก่อนหน้า">‹</button>
      <button type="button" className="gallery-modal-next" onClick={() => go(1)} aria-label="รูปถัดไป">›</button>
    </dialog>
  );
}

export default GalleryModal;
