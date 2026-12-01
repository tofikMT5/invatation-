// Date helpers (everything is shown in India time) + calendar file.
const TZ = "Asia/Kolkata";

export function parseWhen(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** numeric parts of a moment as seen in India */
export function istParts(d) {
  const f = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
    weekday: "short"
  });
  const o = {};
  f.formatToParts(d).forEach((p) => (o[p.type] = p.value));
  const wk = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(o.weekday);
  return {
    year: +o.year,
    month: +o.month - 1,
    day: +o.day,
    hour: +o.hour % 24,
    minute: +o.minute,
    weekday: wk < 0 ? 0 : wk
  };
}

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function niceTime(p) {
  const h12 = p.hour % 12 || 12;
  return `${h12}:${String(p.minute).padStart(2, "0")} ${p.hour < 12 ? "am" : "pm"}`;
}

const ics = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const stamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
// RFC 5545: lines are folded at 75 octets; stay conservative.
const fold = (line) => {
  const out = [];
  let rest = line;
  while (rest.length > 66) {
    out.push(rest.slice(0, 66));
    rest = " " + rest.slice(66);
  }
  out.push(rest);
  return out.join("\r\n");
};

export function calendarFile({ title, start, minutes, location, description }) {
  const end = new Date(start.getTime() + minutes * 60000);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Chudi Rasm Invitation//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${stamp(start)}-chudi-rasm@invitation`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${ics(title)}`,
    location ? `LOCATION:${ics(location)}` : null,
    description ? `DESCRIPTION:${ics(description)}` : null,
    "BEGIN:VALARM",
    "TRIGGER:-PT3H",
    "ACTION:DISPLAY",
    "DESCRIPTION:Reminder",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR"
  ].filter(Boolean);
  return lines.map(fold).join("\r\n") + "\r\n";
}

export function download(name, text, type = "text/calendar;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
