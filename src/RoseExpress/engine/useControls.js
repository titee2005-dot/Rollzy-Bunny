import { useEffect } from "react";
import { journey, CARRIAGES } from "./store.js";

/**
 * Effortless wheel, pointer-drag, keyboard, and file-drop controls to drive the train.
 * - Wheel / Swipe / Drag anywhere: continuously drives the Thai Express so works rise & recede
 * - ArrowLeft / ArrowRight / Space: step smoothly to next/previous work
 * - H: blow the Thai Express horn · T: toggle pure train scenery · M: mute/unmute
 * - Drop any .mp4 / image file onto the stage to preview it inside the active rising portal
 */
export function useControls() {
  useEffect(() => {
    const isTyping = (el) =>
      el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);

    const hasModal = () => {
      const s = journey.get();
      return Boolean(s.videoModal || s.photoModal || s.passportOpen || s.recapOpen || !s.introDone);
    };

    const onKey = (e) => {
      if (isTyping(e.target)) return;
      if (!journey.get().introDone) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          journey.board(false);
        }
        return;
      }
      if (e.key === "Escape" && hasModal()) {
        journey.closeModals();
        return;
      }
      if (hasModal()) return;

      const k = e.key.toLowerCase();
      if (e.key === "ArrowRight" || e.key === "ArrowDown" || k === "d" || e.key === " ") {
        if (e.key === " ") e.preventDefault();
        journey.step(1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp" || k === "a") {
        journey.step(-1);
      } else if (k === "t") {
        journey.toggleScenic();
      } else if (k === "p") {
        journey.toggleAutoPlay();
      } else if (k === "k") {
        journey.togglePassport();
      } else if (k === "h") {
        journey.horn();
      } else if (k === "m") {
        journey.toggleMute();
      }
    };

    const onWheel = (e) => {
      if (hasModal()) return;
      const raw = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const clamped = Math.max(-180, Math.min(180, raw));
      journey.scrubBy(clamped * 0.00038);
    };

    // Direct touch/mouse drag across the sky or train (supports both horizontal & vertical touch swipe on mobile)
    let dragX = null;
    let dragY = null;
    const onPointerDown = (e) => {
      if (hasModal()) return;
      if (e.target.closest?.("button, a, input, .rx-rail-track, .rx-rail-months")) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      dragX = e.clientX;
      dragY = e.clientY;
    };
    const onPointerMove = (e) => {
      if (dragX == null || dragY == null) return;
      const dx = dragX - e.clientX;
      const dy = dragY - e.clientY;
      const isTouch = e.pointerType !== "mouse";
      const primary = isTouch && Math.abs(dy) > Math.abs(dx) ? dy : dx;
      if (Math.abs(primary) > 3) {
        const mult = isTouch ? 0.00095 : 0.00044;
        journey.scrubBy(primary * mult);
        dragX = e.clientX;
        dragY = e.clientY;
      }
    };
    const onPointerUp = () => {
      dragX = null;
      dragY = null;
    };

    const onDragOver = (e) => e.preventDefault();
    const onDrop = (e) => {
      e.preventDefault();
      const file = e.dataTransfer?.files?.[0];
      if (!file) return;
      if (!file.type.startsWith("video/") && !file.type.startsWith("image/")) return;
      const cur = CARRIAGES[journey.get().activeFlatIdx];
      if (cur?.event) journey.setPreviewMedia(cur.event.id, file);
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("drop", onDrop);
    };
  }, []);
}
