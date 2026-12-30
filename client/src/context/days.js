// All days are the student's own calendar dates, written as YYYY-MM-DD.

const two = (n) => String(n).padStart(2, '0');

export function toDay(date) {
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

export const today = () => toDay(new Date());

// Noon, so a clock change can never move the date.
const toDate = (day) => new Date(`${day}T12:00:00`);

export const formatDay = (day) =>
  toDate(day).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

export const formatDate = (day) =>
  toDate(day).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

export function addDays(day, count) {
  const date = toDate(day);
  date.setDate(date.getDate() + count);
  return toDay(date);
}

// Monday to Sunday of the week that holds this day.
export function weekOf(day) {
  const date = toDate(day);
  const sinceMonday = (date.getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, index) => {
    const d = new Date(date);
    d.setDate(date.getDate() - sinceMonday + index);
    return { day: toDay(d), name: d.toLocaleDateString('en-IN', { weekday: 'long' }) };
  });
}

export function greeting(hour = new Date().getHours()) {
  if (hour < 4) return 'Hello';
  if (hour < 12) return 'Good morning';
  return hour < 17 ? 'Good afternoon' : 'Good evening';
}
