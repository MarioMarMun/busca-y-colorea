/**
 * Música, sonidos, vibración, volumen y paleta.
 * Se guardan en el navegador. Si no se puede, se usan los valores de siempre.
 */

import { BRUSH_IDS } from "./brush.js";
import { PALETTE_IDS } from "./palette.js";

export const SETTINGS_KEY = "busca-ajustes";

export const defaultSettings = {
  music: true,
  sounds: true,
  vibrate: true,
  volume: 0.6,
  palette: "pastel",
  drawMode: "dentro",
  brush: "rotulador",
  theme: "auto",
  textSize: "normal",
};

export function normalizeSettings(raw) {
  const settings = { ...defaultSettings };
  if (!raw || typeof raw !== "object") return settings;
  if (typeof raw.music === "boolean") settings.music = raw.music;
  if (typeof raw.sounds === "boolean") settings.sounds = raw.sounds;
  if (typeof raw.vibrate === "boolean") settings.vibrate = raw.vibrate;
  if (typeof raw.volume === "number" && Number.isFinite(raw.volume)) {
    settings.volume = Math.min(1, Math.max(0, raw.volume));
  }
  if (PALETTE_IDS.includes(raw.palette)) settings.palette = raw.palette;
  if (raw.drawMode === "final" || raw.drawMode === "dentro") settings.drawMode = raw.drawMode;
  if (BRUSH_IDS.includes(raw.brush)) settings.brush = raw.brush;
  if (raw.theme === "auto" || raw.theme === "claro" || raw.theme === "oscuro") settings.theme = raw.theme;
  if (raw.textSize === "pequeno" || raw.textSize === "normal" || raw.textSize === "grande") {
    settings.textSize = raw.textSize;
  }
  return settings;
}

export function loadSettings(storage) {
  try {
    const store = storage ?? globalThis.localStorage;
    if (!store) return { ...defaultSettings };
    const raw = store.getItem(SETTINGS_KEY);
    if (!raw) return { ...defaultSettings };
    return normalizeSettings(JSON.parse(raw));
  } catch {
    return { ...defaultSettings };
  }
}

export function saveSettings(settings, storage) {
  const next = normalizeSettings(settings);
  try {
    const store = storage ?? globalThis.localStorage;
    store?.setItem(SETTINGS_KEY, JSON.stringify(next));
  } catch {
    /* Safari privado a veces no deja escribir. */
  }
  return next;
}
