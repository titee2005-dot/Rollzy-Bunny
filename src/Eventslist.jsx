// src/Eventslist.jsx - every event: the coming ones as cards, the past ones in rows by year
import { useState } from "react";
import { ArrowUpRight, ChevronLeft } from "lucide-react";
import EventCard from "./EventCard.jsx";
import { coming, gone, pastLink, placeOf } from "./eventDays.js";
import "./Events.css";

/** One past event. It is a link only when there is a post or a recap to open. */
function PastRow({ event }) {
  const link = pastLink(event);
  const Row = link ? "a" : "div";
  return (
    <Row className="ev-was" {...link}>
      <img src={event.image} alt="" width="74" height="83" loading="lazy" style={{ objectPosition: event.at }} />
      <span><b>{event.title}</b><small>{event.date}</small>{placeOf(event) && <small>{placeOf(event)}</small>}</span>
      {link && <ArrowUpRight aria-hidden="true" />}
    </Row>
  );
}

function Eventslist() {
  const [now] = useState(() => new Date());
  const next = coming(now);
  const past = gone(now);
  const years = [...new Set(past.map((e) => e.lastShowDate.getFullYear()))];

  return (
    <section id="schedule" className="ev ev--in ev--page">
      <div className="ev-inner">
        <header className="ev-head">
          <div>
            <h1 className="ev-title">All <b>Schedule</b></h1>
            <p>{next.length ? "งานที่กำลังจะมาถึง" : "ยังไม่มีงานใหม่ในตอนนี้"}</p>
          </div>
          <nav aria-label="กลับ"><a className="ev-all" href="/"><ChevronLeft aria-hidden="true" />Back</a></nav>
        </header>
        {next.length > 0 && <div className="ev-grid">{next.map((event, n) => <EventCard key={event.title + event.date} event={event} now={now} n={n} />)}</div>}

        <h2 className="ev-title ev-past">Past Events</h2>
        {years.map((year) => (
          <section key={year}>
            <h3 className="ev-year">{year}</h3>
            <ul className="ev-list">
              {past.filter((e) => e.lastShowDate.getFullYear() === year).map((event) => (
                <li key={event.title + event.date}>
                  <PastRow event={event} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}

export default Eventslist;
