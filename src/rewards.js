/**
 * Paletas y rotuladores que se abren pintando.
 * Los cuatro cuadernos de color de siempre siguen libres.
 */

import { isBookComplete } from "./books.js";
import { BRUSH_IDS } from "./brush.js";
import { streakEnding } from "./daily.js";
import { PALETTE_IDS } from "./palette.js";
import { SHOP } from "./shop.js";

export const FREE_PALETTES = ["pastel", "tropical", "otono", "clasica"];
export const FREE_BRUSHES = ["rotulador"];

export const REWARDS = [
  {
    id: "pincel-acuarela",
    kind: "brush",
    brush: "acuarela",
    name: "el rotulador acuarela",
    need: { levels: 3 },
  },
  {
    id: "paleta-neon",
    kind: "palette",
    palette: "neon",
    name: "la paleta Neón",
    need: { levels: 6 },
  },
  {
    id: "pincel-purpurina",
    kind: "brush",
    brush: "purpurina",
    name: "el rotulador purpurina",
    need: { streak: 3 },
  },
  {
    id: "paleta-purpurina",
    kind: "palette",
    palette: "purpurina",
    name: "la paleta Purpurina",
    need: { books: 1 },
  },
  {
    id: "pincel-neon",
    kind: "brush",
    brush: "neon",
    name: "el rotulador neón",
    need: { books: 2 },
  },
];

export function statsOf(progress, books, today) {
  const completed = new Set(progress?.completed || []);
  const booksDone = books.filter((book) => isBookComplete(completed, book)).length;
  return {
    levels: completed.size,
    booksDone,
    streak: streakEnding(progress?.daily || [], today),
    completed,
  };
}

export function isEarned(reward, stats) {
  const need = reward.need || {};
  if (need.levels != null && stats.levels < need.levels) return false;
  if (need.books != null && stats.booksDone < need.books) return false;
  if (need.streak != null && stats.streak < need.streak) return false;
  return true;
}

export function gapText(reward, stats) {
  const need = reward.need || {};
  if (need.levels != null && stats.levels < need.levels) {
    const left = need.levels - stats.levels;
    return left === 1 ? "Te falta 1 nivel" : `Te faltan ${left} niveles`;
  }
  if (need.streak != null && stats.streak < need.streak) {
    const left = need.streak - stats.streak;
    return left === 1 ? "Te falta 1 día de racha" : `Te faltan ${left} días de racha`;
  }
  if (need.books != null && stats.booksDone < need.books) {
    const left = need.books - stats.booksDone;
    return left === 1 ? "Te falta terminar 1 libro" : `Te faltan ${left} libros`;
  }
  return "";
}

export function nextReward(progress, books, today) {
  const stats = statsOf(progress, books, today);
  return REWARDS.find((reward) => !isEarned(reward, stats)) ?? null;
}

export function freshRewards(progress, books, today) {
  const stats = statsOf(progress, books, today);
  const seen = new Set(progress?.seen || []);
  return REWARDS.filter((reward) => isEarned(reward, stats) && !seen.has(reward.id));
}

export function openSets(progress, books, today, premium = false) {
  const stats = statsOf(progress, books, today);
  if (premium) return { palettes: [...PALETTE_IDS], brushes: [...BRUSH_IDS], stats };
  const palettes = [...FREE_PALETTES];
  const brushes = [...FREE_BRUSHES];
  for (const reward of REWARDS) {
    if (!isEarned(reward, stats)) continue;
    if (reward.palette) palettes.push(reward.palette);
    if (reward.brush) brushes.push(reward.brush);
  }
  for (const id of progress?.owned || []) {
    const item = SHOP.find((entry) => entry.id === id);
    if (!item) continue;
    if (item.palette && !palettes.includes(item.palette)) palettes.push(item.palette);
    if (item.brush && !brushes.includes(item.brush)) brushes.push(item.brush);
  }
  return { palettes, brushes, stats };
}

export function lockText(progress, books, today, premium = false) {
  if (premium) return {};
  const stats = statsOf(progress, books, today);
  const text = {};
  for (const reward of REWARDS) {
    if (isEarned(reward, stats)) continue;
    const sentence = `${gapText(reward, stats)} para ${reward.name}.`;
    if (reward.palette) text[reward.palette] = sentence;
    if (reward.brush) text[reward.brush] = sentence;
  }
  return text;
}
