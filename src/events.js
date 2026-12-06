/**
 * Eventos del año. Cada uno reutiliza un mundo que ya existe.
 * Las fechas son mes-día, inclusive, en el calendario de Madrid.
 */

export const EVENTS = [
  { id: "invierno", worldId: "invierno", name: "Invierno", start: "01-01", end: "02-28" },
  { id: "primavera", worldId: "huerto", name: "Primavera", start: "03-01", end: "05-31" },
  { id: "verano", worldId: "playa", name: "Verano", start: "06-01", end: "08-31" },
  { id: "otono", worldId: "otono", name: "Otoño", start: "09-01", end: "11-30" },
  { id: "navidad", worldId: "navidad", name: "Navidad", start: "12-01", end: "12-31" },
];

function monthDay(dateKey) {
  const text = String(dateKey || "");
  return text.length >= 10 ? text.slice(5) : "";
}

/** El evento que cubre ese día, o null. */
export function eventOn(dateKey, events = EVENTS) {
  const key = monthDay(dateKey);
  if (!key) return null;
  return events.find((event) => key >= event.start && key <= event.end) ?? null;
}

export function daysLeft(event, dateKey) {
  if (!event || !dateKey) return 0;
  const year = String(dateKey).slice(0, 4);
  const start = Date.parse(`${dateKey}T00:00:00Z`);
  const end = Date.parse(`${year}-${event.end}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 0;
  return Math.max(0, Math.round((end - start) / 86400000));
}
