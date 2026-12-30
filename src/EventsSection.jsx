// src/EventsSection.jsx - the schedule on the home page: the coming events as poster cards, past ones are on the All Schedule page
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import EventCard from "./EventCard.jsx";
import { coming } from "./eventDays.js";
import GardenHead from "./GardenHead.jsx";
import { beenHome } from "./visit.js";
import "./Events.css";

function EventsSection() {
  const section = useRef(null);
  const row = useRef(null);
  const [now] = useState(() => new Date());
  const [seen, setSeen] = useState(beenHome); // the entrance plays once
  const [ends, setEnds] = useState({ left: true, right: true }); // the row stands at its first or last card

  useEffect(() => {
    const watch = new IntersectionObserver((entries) => { if (entries.at(-1).isIntersecting) { setSeen(true); watch.disconnect(); } }, { threshold: 0.12 });
    watch.observe(section.current);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const box = row.current;
    if (!box) return undefined;
    const look = () => setEnds({ left: box.scrollLeft < 8, right: box.scrollLeft + box.clientWidth > box.scrollWidth - 8 });
    const watch = new ResizeObserver(look);
    watch.observe(box);
    box.addEventListener("scroll", look, { passive: true });
    return () => { watch.disconnect(); box.removeEventListener("scroll", look); };
  }, []);

  const next = coming(now);
  const move = (way) => row.current.scrollBy({ left: way * (row.current.children[0].offsetWidth + 24), behavior: "smooth" });

  return (
    <section id="schedule" ref={section} className={seen ? "ev ev--home ev--in" : "ev ev--home"}>
      <div className="ev-inner">
        <header className="ev-head">
          <div>
            <GardenHead left title="Upcoming Events" note="งานที่กำลังจะมาถึงของโรส แล้วไปเจอน้องกันนน～" />
          </div>
          <nav aria-label="ตารางงาน">
            {!(ends.left && ends.right) && <span className="ev-arrows"><button type="button" aria-label="งานก่อนหน้า" disabled={ends.left} onClick={() => move(-1)}><ChevronLeft aria-hidden="true" /></button><button type="button" aria-label="งานถัดไป" disabled={ends.right} onClick={() => move(1)}><ChevronRight aria-hidden="true" /></button></span>}
            <a className="ev-all" href="/all-schedule">All Schedule<ChevronRight aria-hidden="true" /></a>
          </nav>
        </header>
        {next.length > 0
          ? <div className="ev-row" ref={row}>{next.map((event, n) => <EventCard key={event.title + event.date} event={event} now={now} n={n} />)}</div>
          : <p className="ev-none">ยังไม่มีงานใหม่ในตอนนี้ มีประกาศเมื่อไหร่เจอกันที่นี่นะ</p>}
      </div>
    </section>
  );
}

export default EventsSection;
