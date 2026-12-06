/**
 * Progreso en el teléfono: niveles, días del reto y premios ya vistos.
 * No hay cuenta.
 */

export const CAMPAIGN_KEY = "busca-camino";

export function emptyProgress() {
  return {
    completed: [],
    daily: [],
    seen: [],
    stars: {},
    times: {},
    painted: {},
    owned: [],
    medals: [],
    bonus: 0,
    spent: 0,
    reminderSent: "",
  };
}

function cleanStars(raw) {
  const stars = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return stars;
  for (const [key, value] of Object.entries(raw)) {
    const count = Math.round(Number(value));
    if (typeof key === "string" && key.includes(":") && count >= 1 && count <= 3) stars[key] = count;
  }
  return stars;
}

export function normalizeProgress(raw) {
  const progress = emptyProgress();
  if (!raw || typeof raw !== "object") return progress;
  if (Array.isArray(raw.completed)) {
    progress.completed = [...new Set(raw.completed.filter((id) => typeof id === "string"))];
  }
  if (Array.isArray(raw.daily)) {
    progress.daily = [...new Set(raw.daily.filter((day) => /^\d{4}-\d{2}-\d{2}$/.test(day)))].sort();
  }
  if (Array.isArray(raw.seen)) {
    progress.seen = [...new Set(raw.seen.filter((id) => typeof id === "string"))];
  }
  progress.stars = cleanStars(raw.stars);
  progress.times = cleanTimes(raw.times);
  progress.painted = cleanPainted(raw.painted);
  progress.owned = cleanIds(raw.owned);
  progress.medals = cleanIds(raw.medals);
  progress.bonus = cleanPurse(raw.bonus);
  progress.spent = cleanPurse(raw.spent);
  progress.reminderSent = /^\d{4}-\d{2}-\d{2}$/.test(raw.reminderSent || "") ? raw.reminderSent : "";
  return progress;
}

function cleanIds(raw) {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter((id) => typeof id === "string" && id.length > 0 && id.length < 40))];
}

function cleanPurse(raw) {
  const value = Math.round(Number(raw) || 0);
  if (value < 1 || value > 100000) return 0;
  return value;
}

function cleanPainted(raw) {
  const painted = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return painted;
  for (const [key, value] of Object.entries(raw)) {
    if (typeof key === "string" && key.includes(":") && /^\d{4}-\d{2}-\d{2}$/.test(value)) painted[key] = value;
  }
  return painted;
}

function cleanTimes(raw) {
  const times = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return times;
  for (const [key, value] of Object.entries(raw)) {
    const ms = Math.round(Number(value));
    if (typeof key === "string" && key.includes(":") && ms >= 1 && ms < 24 * 3600 * 1000) times[key] = ms;
  }
  return times;
}

export function loadProgress(storage) {
  try {
    const store = storage ?? globalThis.localStorage;
    if (!store) return emptyProgress();
    const raw = store.getItem(CAMPAIGN_KEY);
    if (!raw) return emptyProgress();
    return normalizeProgress(JSON.parse(raw));
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(progress, storage) {
  const next = normalizeProgress(progress);
  try {
    const store = storage ?? globalThis.localStorage;
    store?.setItem(CAMPAIGN_KEY, JSON.stringify(next));
  } catch {
    /* Safari privado a veces no deja escribir. */
  }
  return next;
}

export function withLevel(progress, id) {
  const next = normalizeProgress(progress);
  if (!next.completed.includes(id)) next.completed.push(id);
  return next;
}

export function withDaily(progress, dateKey) {
  const next = normalizeProgress(progress);
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey) && !next.daily.includes(dateKey)) {
    next.daily.push(dateKey);
    next.daily.sort();
  }
  return next;
}

/** Se queda con la mejor puntuación. Repetir un nivel no baja las estrellas. */
export function withStars(progress, id, count) {
  const next = normalizeProgress(progress);
  const value = Math.max(0, Math.min(3, Math.round(Number(count) || 0)));
  if (typeof id !== "string" || !id.includes(":") || value < 1) return next;
  const prev = Number(next.stars[id]) || 0;
  next.stars[id] = Math.max(prev, value);
  return next;
}

/** Se queda con el tiempo más corto. Repetir el reto no empeora la marca. */
export function withBestTime(progress, id, ms) {
  const next = normalizeProgress(progress);
  const value = Math.round(Number(ms) || 0);
  if (typeof id !== "string" || !id.includes(":") || value < 1) return next;
  const prev = Number(next.times[id]) || 0;
  next.times[id] = prev ? Math.min(prev, value) : value;
  return next;
}

/** Primera vez que se termina. Repetir no cambia el día. */
export function withPainted(progress, id, dateKey) {
  const next = normalizeProgress(progress);
  if (typeof id !== "string" || !id.includes(":")) return next;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey || "")) return next;
  if (!next.painted[id]) next.painted[id] = dateKey;
  return next;
}

export function withMedal(progress, bookId) {
  const next = normalizeProgress(progress);
  if (typeof bookId === "string" && bookId && !next.medals.includes(bookId)) next.medals.push(bookId);
  return next;
}

export function withOwned(progress, id, price) {
  const next = normalizeProgress(progress);
  if (typeof id !== "string" || next.owned.includes(id)) return next;
  next.owned.push(id);
  next.spent += Math.max(0, Math.round(Number(price) || 0));
  return next;
}

export function withBonus(progress, stars) {
  const next = normalizeProgress(progress);
  next.bonus += Math.max(0, Math.round(Number(stars) || 0));
  return next;
}

export function withSeen(progress, ids) {
  const next = normalizeProgress(progress);
  for (const id of ids || []) {
    if (typeof id === "string" && !next.seen.includes(id)) next.seen.push(id);
  }
  return next;
}
