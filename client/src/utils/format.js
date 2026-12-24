// Turns raw values from the API into text for people to read.
const NAIROBI = "Africa/Nairobi";

function hasTimezone(text) {
  return /[zZ]$|[+-]\d\d:\d\d$/.test(text);
}

// "received": a time the SERVER recorded in UTC (e.g. when a message arrived).
// Shown in Kenyan time.
function received(value) {
  const text = String(value);
  const date = new Date(hasTimezone(text) ? text : `${text}Z`);
  if (Number.isNaN(date.getTime())) return text;
  return date.toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short", timeZone: NAIROBI });
}

// "wallclock": a date and time an admin TYPED in. Shown exactly as typed.
function wallclock(value) {
  const date = new Date(`${String(value).slice(0, 19)}Z`);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });
}

// "date": a calendar date with no time of day.
function dateOnly(value) {
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-KE", { dateStyle: "medium", timeZone: "UTC" });
}

export function formatValue(value, format) {
  if (value === null || value === undefined || value === "") return "";
  switch (format) {
    case "received":
      return received(value);
    case "wallclock":
      return wallclock(value);
    case "date":
      return dateOnly(value);
    case "money":
      return `KES ${Number(value).toLocaleString("en-KE")}`;
    default:
      return String(value);
  }
}

// For form inputs
export function todayInput() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function nowInput() {
  const d = new Date();
  return `${todayInput()}T${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
