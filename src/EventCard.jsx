// src/EventCard.jsx - one coming event as a poster card. The whole card leads to the announcement
import { ArrowUpRight, MapPin } from "lucide-react";
import { placeOf, status } from "./eventDays.js";

function EventCard({ event, now, n = 0 }) {
  const place = placeOf(event);

  return (
    <article className="ev-card" style={{ "--n": n }}>
      <div className="ev-thumb" style={{ "--poster": `url("${event.image}")` }}><img src={event.image} alt="" width="400" height="500" loading="lazy" draggable="false" style={{ objectPosition: event.at }} /></div>
      <div className="ev-body">
        <p className="ev-meta"><span className="ev-pill">{status(event, now)}</span><span className="ev-date">{event.date}</span></p>
        <h3>{event.link ? <a href={event.link} target="_blank" rel="noopener noreferrer">{event.title}</a> : event.title}</h3>
        {place && <p className="ev-place"><MapPin aria-hidden="true" /><span>{place}</span></p>}
        {event.desc && <p className="ev-desc">{event.desc}</p>}
        {event.link && <div className="ev-foot"><span className="ev-go" aria-hidden="true"><span>ดูประกาศ</span><ArrowUpRight /></span></div>}
      </div>
    </article>
  );
}

export default EventCard;
