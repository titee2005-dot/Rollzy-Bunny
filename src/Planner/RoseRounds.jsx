// src/Planner/RoseRounds.jsx - /planner: when and where Rose is at an event. The rounds come from src/events.js
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, CalendarDays, Coffee, Download, FlaskConical, MapPin, MicVocal, PenLine, Send, ShoppingBag, Timer } from "lucide-react";
import { Link } from "react-router-dom";
import Bunny from "../Bunny.jsx";
import Footer from "../Footer.jsx";
import Navbar from "../Navbar.jsx";
import { placeOf } from "../eventDays.js";
import { countRounds, daysOf, eventWithRounds, eventsWithRounds, nextRound, plannerLink, until } from "../roseRounds.js";
import { usePageInfo } from "../usePageInfo.js";
import { saveRounds } from "./roundsImage.js";
import "./RoseRounds.css";

const icons = { tea: Coffee, bag: ShoppingBag, time: Timer, bottle: FlaskConical, plane: Send, sign: PenLine, stage: MicVocal };

function Round({ one, now, next }) {
  const Icon = icons[one.icon] ?? CalendarDays;
  const state = one.key === next?.key ? " rr-round--next" : one.closes <= now ? " rr-round--over" : "";
  return (
    <li className={`rr-round${state}`}>
      <i className="rr-mark" aria-hidden="true"><Icon /></i>
      <div>
        <p className="rr-time"><b>{one.from} – {one.to}</b>{one.closing && <small>ปิดรับแถว {one.closing}</small>}</p>
        <p className="rr-name">{one.name}</p>
      </div>
    </li>
  );
}

function RoseRounds({ id }) {
  usePageInfo("รอบของโรส BNK48 | Rollzy Bunny", "รอบกิจกรรมของโรส BNK48 ในงานถัดไป บอกวัน เวลา กิจกรรม และเวลาปิดรับแถวของแต่ละรอบ");
  const [now, setNow] = useState(() => new Date());
  const [saving, setSaving] = useState(false);
  const event = eventWithRounds(id, now);
  const others = eventsWithRounds(now);
  const next = nextRound(event, now);
  const days = daysOf(event);
  const soon = next && (next.start > now ? until(next, now) : next.closing && `ปิดรับแถว ${next.closing}`);

  useEffect(() => {
    window.scrollTo(0, 0);
    const clock = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(clock);
  }, []);

  const save = async () => {
    setSaving(true);
    try { await saveRounds(event, days); } finally { setSaving(false); }
  };

  return (
    <div className="app-root">
      <Navbar />
      <main className="rr">
        <div className="rr-inner">
          <Link className="rr-back" to="/#schedule"><ArrowLeft aria-hidden="true" />หน้าแรก</Link>
          <h1>Rose’s Planner</h1>
          {others.length > 1 && (
            <nav className="rr-tabs" aria-label="เลือกงาน">
              {others.map((one) => <Link key={one.id} to={plannerLink(one)} replace aria-current={one === event ? "page" : undefined}>{one.tab}</Link>)}
            </nav>
          )}

          <div className="rr-top">
            <section className="rr-event">
              <img src={event.image} alt="" width="160" height="200" />
              <div>
                <h2>{event.title}</h2>
                <p><CalendarDays aria-hidden="true" />{event.date}</p>
                <p><MapPin aria-hidden="true" /><span>{placeOf(event)}</span></p>
              </div>
            </section>
            <section className="rr-next" aria-label="รอบถัดไป">
              <img src="/social/rose-iam.jpg" alt="" width="200" height="200" />
              {next ? (
                <div>
                  <p>{next.start > now ? "รอบถัดไป" : "ตอนนี้"}{soon && <span>{soon}</span>}</p>
                  <strong>{next.name}</strong>
                  <p>{days.find((day) => day.key === next.day).name} · {next.from} – {next.to}</p>
                </div>
              ) : <div><strong>งานนี้จบแล้ว</strong><p>แล้วเจอกันงานหน้านะ</p></div>}
            </section>
          </div>

          <div className="rr-days">
            {days.map(({ key, name, week, rounds }, n) => (
              <section key={key} className={rounds.length ? "rr-day" : "rr-day rr-day--free"} data-day={week} style={{ "--n": n }}>
                {!rounds.length && <Bunny pose="nap" />}
                <h2>{name}{rounds.length > 0 && <span>{countRounds(rounds)} รอบ</span>}</h2>
                {rounds.length > 0 ? <ol>{rounds.map((one) => <Round key={one.key} one={one} now={now} next={next} />)}</ol> : <p>ไม่มีรอบของโรส</p>}
              </section>
            ))}
          </div>

          <div className="rr-foot">
            {event.roundsLink && <a href={event.roundsLink} target="_blank" rel="noopener noreferrer">ดูประกาศจาก BNK48<ArrowUpRight aria-hidden="true" /></a>}
            <button type="button" onClick={save} disabled={saving}><Download aria-hidden="true" />{saving ? "กำลังทำภาพ" : "บันทึกเป็นภาพ"}</button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default RoseRounds;
