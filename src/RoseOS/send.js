import { useEffect, useRef, useState } from "react";
import { give, pass, SAID } from "./file.js";
import { burst } from "./fx.js";

/** Share or save a picture that is made ahead, because a browser lets a page share only right after a tap. job: names the picture, draw: makes it. Tells busy ("share" or "save"), did (what worked), told (a line for the fan) and shown (an address, where nothing can be downloaded). */
export function useSend(job, name, draw, box) {
  const [busy, setBusy] = useState(""), [did, setDid] = useState(""), [told, setTold] = useState(""), [shown, setShown] = useState(""), [done, setDone] = useState(""), full = useRef({}), make = useRef(draw);
  useEffect(() => { make.current = draw; });
  useEffect(() => { const t = setTimeout(() => { full.current = { job, cv: make.current() }; full.current.cv.then(() => setDone(job), () => {}); }, 420); return () => clearTimeout(t); }, [job]);
  useEffect(() => { if (!told) return undefined; const t = setTimeout(() => { setDid(""); setTold(""); }, 5200); return () => clearTimeout(t); }, [told]);
  const out = async (share) => {
    setBusy(share ? "share" : "save"); setTold(""); setDid("");
    try {
      const cv = await (full.current.job === job ? full.current.cv : make.current()); let how = share ? await pass(cv, name) : "", url = "";
      if (!share || how === "hold") { url = await give(cv, name); setShown(url); if (!url) how = "kept"; }
      if (!url && how) { setDid(how === "copied" ? "share" : "save"); setTold(how === "kept" ? "เซฟภาพลงเครื่องแล้ว" : SAID[how]); const r = box.current?.getBoundingClientRect(); if (r) burst(r.left + r.width / 2, r.top + r.height * 0.6, { n: 22, hearts: 12, speed: 560 }); }
    } catch (e) { console.warn(e); setTold("ทำภาพไม่สำเร็จ ลองกดอีกครั้ง"); }
    setBusy("");
  };
  return { busy, did, told, shown, ready: done === job, out, clear: () => { setTold(""); setDid(""); }, close: () => setShown("") };
}
