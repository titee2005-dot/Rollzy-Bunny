// src/EventCard.jsx - one coming event as a poster card. The whole card leads to the announcement,
// the band at its foot to the rounds of Rose, once they are in events.js
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { placeOf, status } from "./eventDays.js";
import { countRounds, plannerLink } from "./roseRounds.js";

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
      {event.rounds && (
        <Link className={`ev-rounds ev-rounds--${event.band ?? "lilac"}`} to={plannerLink(event)}>
          <img src="/social/rose-iam.jpg" alt="" width="200" height="200" loading="lazy" />
          <b>Rose’s Schedule</b>
          <span>{countRounds(event.rounds)} รอบ</span>
          <ArrowRight aria-hidden="true" />
        </Link>
      )}
    </article>
  );
}

export default EventCard;
