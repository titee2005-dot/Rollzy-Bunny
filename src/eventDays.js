// src/eventDays.js - which events are still to come, which are over, and how many days are left
import { events } from "./events";

const day = (date) => Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5);
const first = (event) => event.startDate ?? event.lastShowDate;

/** Events that are not over yet, the nearest first. */
export const coming = (now) => events.filter((e) => e.lastShowDate >= now).sort((a, b) => first(a) - first(b));
/** Events that are over, the latest first. */
export const gone = (now) => events.filter((e) => e.lastShowDate < now).sort((a, b) => b.lastShowDate - a.lastShowDate);

/** The short words on the label of a coming event. */
export function status(event, now) {
  if (!event.startDate) return "Upcoming";
  const left = day(event.startDate) - day(now);
  return left > 1 ? `อีก ${left} วัน` : left === 1 ? "พรุ่งนี้" : "วันนี้";
}

/** The place without the pin that some lines in events.js start with. */
export const placeOf = (event) => (event.place ?? "").replace(/^📍\s*/u, "");
/** Where a past event leads: its own post, or the recap for the year 2026. Null when there is neither. */
export const pastLink = (event) => (event.link ? { href: event.link, target: "_blank", rel: "noopener noreferrer" } : event.lastShowDate.getFullYear() === 2026 ? { href: "/rose2026-recap" } : null);
