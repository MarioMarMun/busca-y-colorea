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
  palette: "tropical",
  drawMode: "dentro",
  brush: "rotulador",
  debugGrid: false,
  reminder: false,
  reminderHour: 18,
  language: "auto",
  largeType: false,
  dyslexia: false,
  contrast: false,
  reduceMotion: false,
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
  if (typeof raw.debugGrid === "boolean") settings.debugGrid = raw.debugGrid;
  if (typeof raw.reminder === "boolean") settings.reminder = raw.reminder;
  const hour = Math.round(Number(raw.reminderHour));
  if (hour >= 0 && hour <= 23) settings.reminderHour = hour;
  if (raw.language === "es" || raw.language === "en" || raw.language === "auto") settings.language = raw.language;
  if (typeof raw.largeType === "boolean") settings.largeType = raw.largeType;
  if (typeof raw.dyslexia === "boolean") settings.dyslexia = raw.dyslexia;
  if (typeof raw.contrast === "boolean") settings.contrast = raw.contrast;
  if (typeof raw.reduceMotion === "boolean") settings.reduceMotion = raw.reduceMotion;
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
