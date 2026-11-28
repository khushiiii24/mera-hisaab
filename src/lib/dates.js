// Small local-date helpers. Dates are stored as "YYYY-MM-DD" in local time so
// that "aaj" means the worker's today, not UTC's.

export function isoDate(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function fromIso(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(iso, n) {
  const d = fromIso(iso);
  d.setDate(d.getDate() + n);
  return isoDate(d);
}

export function daysBetween(fromIsoDate, toIsoDate) {
  return Math.round((fromIso(toIsoDate) - fromIso(fromIsoDate)) / 86400000);
}

export function weekday(iso) {
  return fromIso(iso).getDay(); // 0 = Sunday
}

// The most recent date (today or earlier) that falls on the given weekday.
export function lastWeekday(todayIso, day) {
  const diff = (weekday(todayIso) - day + 7) % 7;
  return addDays(todayIso, -diff);
}
