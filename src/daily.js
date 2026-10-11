/**
 * El reto del día. La semilla sale de la fecha en Europa/Madrid,
 * así todo el mundo pinta el mismo tablero.
 */

import { BOOKS } from "./books.js";
import { drawingFor } from "./drawings.js";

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
  const drawable = levels.filter((level) => drawingFor(level.word));
  const pool = drawable.length ? drawable : levels;
  const pick = pool[seed % pool.length];
  return { dateKey, seed, ...pick };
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

/** Horas que faltan para la medianoche de Madrid, cuando cambia el reto. */
export function countdownLabel(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const hour = Number(parts.find((part) => part.type === "hour")?.value || 0);
  const minute = Number(parts.find((part) => part.type === "minute")?.value || 0);
  const left = 24 * 60 - (hour * 60 + minute);
  const hours = Math.floor(left / 60);
  if (hours <= 0) return `Quedan ${Math.max(1, left)} min`;
  return `Quedan ${hours} h`;
}
