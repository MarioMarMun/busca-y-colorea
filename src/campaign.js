/**
 * Progreso en el teléfono: niveles, días del reto y premios ya vistos.
 * No hay cuenta.
 */

export const CAMPAIGN_KEY = "busca-camino";

export function emptyProgress() {
  return { completed: [], daily: [], seen: [], stars: {} };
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
  return progress;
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

export function withSeen(progress, ids) {
  const next = normalizeProgress(progress);
  for (const id of ids || []) {
    if (typeof id === "string" && !next.seen.includes(id)) next.seen.push(id);
  }
  return next;
}
