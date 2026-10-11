/**
 * Logros. En la web se guardan en el teléfono.
 * En iOS, el plugin nativo los reporta a Game Center.
 * Los identificadores tienen que coincidir con App Store Connect.
 */

import { isBookComplete } from "../books.js";
import { statsOf } from "../rewards.js";

export const ACHIEVEMENTS_KEY = "busca-logros";

export const ACHIEVEMENTS = [
  {
    id: "primera_palabra",
    title: "Primera palabra",
    detail: "Completa una palabra pintando sus letras.",
  },
  {
    id: "tutorial",
    title: "Bienvenida",
    detail: "Termina la primera página con Lila.",
  },
  {
    id: "libro",
    title: "Un libro en la estantería",
    detail: "Termina un libro entero.",
  },
  {
    id: "racha_3",
    title: "Tres días",
    detail: "Mantén una racha de 3 días.",
  },
  {
    id: "racha_7",
    title: "Una semana",
    detail: "Mantén una racha de 7 días.",
  },
  {
    id: "temporada",
    title: "De temporada",
    detail: "Termina Halloween o Primavera.",
  },
];

export function earnedAchievementIds(progress, books, today) {
  const stats = statsOf(progress, books, today);
  const ids = [];
  if (stats.levels > 0 || progress?.solved || progress?.tutorialDone) ids.push("primera_palabra");
  if (progress?.tutorialDone) ids.push("tutorial");
  if (stats.booksDone >= 1) ids.push("libro");
  if (stats.streak >= 3) ids.push("racha_3");
  if (stats.streak >= 7) ids.push("racha_7");
  if (books.some((book) => book.season && isBookComplete(progress?.completed || [], book))) {
    ids.push("temporada");
  }
  return ids;
}

function readIds(storage) {
  try {
    const raw = storage.getItem(ACHIEVEMENTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : []);
  } catch {
    return new Set();
  }
}

export function syncAchievements(progress, books, today, env = globalThis) {
  const storage = env.localStorage;
  if (!storage) return [];
  const earned = earnedAchievementIds(progress, books, today);
  const previous = readIds(storage);
  const freshIds = earned.filter((id) => !previous.has(id));
  const next = [...new Set([...previous, ...earned])];
  try {
    storage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(next));
  } catch {
    /* Safari privado a veces no deja escribir. */
  }
  const plugin = env.Capacitor?.Plugins?.GameCenter;
  if (plugin?.report) {
    for (const id of freshIds) {
      Promise.resolve(plugin.report({ id })).catch(() => {});
    }
  }
  return ACHIEVEMENTS.filter((item) => freshIds.includes(item.id));
}
