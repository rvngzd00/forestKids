export const address = "Aleksandra Bieziņa iela 5, Rīga, LV-1029";
export const mail = "forestkidslv@gmail.com";
export const prices = [170, 200];
export const dayMs = 86400000;
export function rigaToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Riga",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return Date.parse(parts + "T00:00:00Z");
}
export function tierOf(ms) {
  const day = new Date(ms).getUTCDay();
  return day === 0 || day > 4 ? 1 : 0;
}
export function monthAt(ms, delta = 0) {
  const d = new Date(ms);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + delta, 1);
}
export function firstDay(today, tier) {
  let day = today;
  while (tier !== -1 && tierOf(day) !== tier) day += dayMs;
  return day;
}
