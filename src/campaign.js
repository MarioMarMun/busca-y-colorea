/**
 * Progreso en el teléfono: niveles, días del reto y premios ya vistos.
 * No hay cuenta.
 */

export const CAMPAIGN_KEY = "busca-camino";

export function emptyProgress() {
  return { completed: [], daily: [], seen: [] };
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

export function withSeen(progress, ids) {
  const next = normalizeProgress(progress);
  for (const id of ids || []) {
    if (typeof id === "string" && !next.seen.includes(id)) next.seen.push(id);
  }
  return next;
}
