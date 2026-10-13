/**
 * El reto del día. La semilla sale de la fecha en Europa/Madrid,
 * así todo el mundo pinta el mismo tablero.
 */

import { BOOKS } from "./books.js";

export function madridDateKey(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Madrid",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function shiftDateKey(key, days) {
  const [year, month, day] = String(key).split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  utc.setUTCDate(utc.getUTCDate() + days);
  return utc.toISOString().slice(0, 10);
}

export function streakEnding(dates, today) {
  const done = new Set(dates || []);
  let cursor = done.has(today) ? today : shiftDateKey(today, -1);
  if (!done.has(cursor)) return 0;
  let count = 0;
  while (done.has(cursor)) {
    count += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return count;
}

export function dailySpec(dateKey, books = BOOKS) {
  const seed = Number(String(dateKey).replaceAll("-", ""));
  const levels = [];
  for (const book of books) {
    book.levels.forEach((level, index) => {
      levels.push({ ...level, bookId: book.id, levelIndex: index });
    });
  }
  const pick = levels[seed % levels.length];
  return { dateKey, seed, ...pick };
}

export function longDate(dateKey) {
  const [year, month, day] = String(dateKey).split("-").map(Number);
  const formatted = new Intl.DateTimeFormat("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
  return formatted.charAt(0).toLocaleUpperCase("es-ES") + formatted.slice(1);
}

export function monthTitle(dateKey) {
  const [year, month] = String(dateKey).split("-").map(Number);
  const name = new Intl.DateTimeFormat("es-ES", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
  return name.charAt(0).toLocaleUpperCase("es-ES") + name.slice(1);
}

/** Lunes a domingo. Las casillas vacías del principio son null. */
export function monthGrid(dateKey) {
  const [year, month] = String(dateKey).split("-").map(Number);
  const first = new Date(Date.UTC(year, month - 1, 1));
  const lead = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells = [];
  for (let index = 0; index < lead; index += 1) cells.push(null);
  for (let day = 1; day <= days; day += 1) {
    cells.push(`${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`);
  }
  return cells;
}

export function flameMarkup() {
  return `<svg class="flame-icon" viewBox="0 0 24 32" aria-hidden="true"><path fill="#e07a5f" stroke="#2c241c" stroke-width="1.4" stroke-linejoin="round" d="M12 2c1.2 4.2-2.4 6.2-1.2 11 3.2-2.4 7.2-1.2 7.2 5.2 0 5.2-3.4 9.2-6.8 9.2S4 23.4 4 18.2c0-4.6 2.6-6.4 4.4-9.4.6 2.2 2.2 3.2 3.2 1.6C11.6 6.4 12 4 12 2z"/></svg>`;
}

export function streakLabel(count, todayDone) {
  if (!count) return "Hoy empieza la racha";
  const days = count === 1 ? "1 día" : `${count} días`;
  return todayDone ? `Racha de ${days}` : `Racha de ${days} · hoy pendiente`;
}

/** Reloj de Europa/Madrid: hora, minuto y segundo. */
export function madridClock(date = new Date()) {
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const parts = Object.fromEntries(
    fmt
      .formatToParts(date)
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );
  return {
    hour: Number(parts.hour) % 24,
    minute: Number(parts.minute),
    second: Number(parts.second),
  };
}

/** Milisegundos hasta la próxima medianoche en Europa/Madrid. */
export function msUntilNextMadridDay(date = new Date()) {
  const { hour, minute, second } = madridClock(date);
  const elapsed = hour * 3600 + minute * 60 + second;
  return (24 * 3600 - elapsed) * 1000;
}

export function countdownLabel(ms) {
  const total = Math.max(0, Math.floor(Number(ms) / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const hh = String(hours).padStart(2, "0");
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  return `Nuevo reto en ${hh}:${mm}:${ss}`;
}

/** Mejor tiempo, en m:ss. */
export function formatTime(ms) {
  const total = Math.max(0, Math.round(Number(ms) / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

const WEEK = ["L", "M", "X", "J", "V", "S", "D"];

/** Lunes a domingo de la semana de `today`, en claves de fecha. */
export function weekStrip(dates, today) {
  const [year, month, day] = String(today).split("-").map(Number);
  const weekday = (new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 6) % 7;
  const monday = shiftDateKey(today, -weekday);
  const done = new Set(dates || []);
  return WEEK.map((label, index) => {
    const key = shiftDateKey(monday, index);
    return { key, label, done: done.has(key), today: key === today };
  });
}
