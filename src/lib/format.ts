/** All dates are shown in Pakistan time, whatever timezone the server or browser uses. */
const TZ = "Asia/Karachi";

export function fmtDay(d: Date) {
  return new Intl.DateTimeFormat("en-PK", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" }).format(d);
}

export function fmtTime(d: Date) {
  return new Intl.DateTimeFormat("en-PK", { timeZone: TZ, hour: "numeric", minute: "2-digit", hour12: true }).format(d);
}

export function fmtSlot(start: Date, end: Date) {
  return `${fmtDay(start)}, ${fmtTime(start)} – ${fmtTime(end)}`;
}

export function fmtDateTime(d: Date) {
  return new Intl.DateTimeFormat("en-PK", { timeZone: TZ, day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true }).format(d);
}

/** YYYY-MM-DD in Pakistan time. */
export function pkDateKey(d: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);
}
