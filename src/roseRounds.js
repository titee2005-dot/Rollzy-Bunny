// src/roseRounds.js - Rose's rounds at an event (the "rounds" in events.js): which days, what comes next, how long until then.
// The hours are those of Bangkok, wherever the page is opened
import { events } from "./events.js";
import { coming } from "./eventDays.js";

const ZONE = "Asia/Bangkok";
const at = (day, hour) => new Date(`${day}T${hour}:00+07:00`);
const dayKey = (date) => new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(date); // 2027-01-08
const noon = (key) => at(key, "12:00");
const short = new Intl.DateTimeFormat("th-TH", { timeZone: ZONE, day: "numeric", month: "short" });
const week = new Intl.DateTimeFormat("th-TH", { timeZone: ZONE, weekday: "long" });
const clock = new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, hour: "2-digit", minute: "2-digit" });

export const dayName = (key) => `${week.format(noon(key))} ${short.format(noon(key))}`.replace(/^วัน/, "");
/** a show on the stage is no round: there is no line to stand in */
const isRound = (one) => one.icon !== "stage";
export const countRounds = (list) => list.filter(isRound).length;
export const plannerLink = (event) => `/planner?event=${event.id}`;

/** Every round with its moments; `closes` is when the line is closed. */
export function roundsOf(event) {
  return event.rounds.map((one) => {
    const end = at(one.day, one.to);
    const closes = isRound(one) ? new Date(end - (event.closes ?? 0) * 6e4) : end;
    return { ...one, key: `${one.day} ${one.from}`, start: at(one.day, one.from), end, closes, closing: isRound(one) && event.closes ? clock.format(closes) : "" };
  });
}

/** All days of the event, also those without a round of hers. */
export function daysOf(event) {
  const list = roundsOf(event);
  const keys = [];
  const local = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; // events.js writes plain days
  for (let day = noon(local(event.startDate ?? event.lastShowDate)); dayKey(day) <= local(event.lastShowDate); day = new Date(day.getTime() + 864e5)) keys.push(dayKey(day));
  return keys.map((key) => ({ key, name: dayName(key), week: noon(key).getUTCDay(), rounds: list.filter((one) => one.day === key) }));
}

/** The round to go to: the first one whose line is still open. */
export const nextRound = (event, now) => roundsOf(event).find((one) => one.closes > now);

/** How long until it begins, in words. */
export function until(one, now) {
  const days = Math.round((noon(one.day) - noon(dayKey(now))) / 864e5);
  if (days > 1) return `อีก ${days} วัน`;
  if (days === 1) return "พรุ่งนี้";
  const minutes = Math.ceil((one.start - now) / 6e4);
  const [hours, rest] = [Math.floor(minutes / 60), minutes % 60];
  return `อีก ${[hours && `${hours} ชม.`, rest && `${rest} นาที`].filter(Boolean).join(" ")}`;
}

/** The coming events with rounds, the nearest first. */
export const eventsWithRounds = (now) => coming(now).filter((event) => event.rounds?.length);

/** The event that was asked for; else the nearest one with rounds, else the last one that had some. */
export function eventWithRounds(id, now) {
  const all = events.filter((event) => event.rounds?.length);
  return all.find((event) => event.id === id) ?? eventsWithRounds(now)[0] ?? all.sort((a, b) => b.lastShowDate - a.lastShowDate)[0];
}
