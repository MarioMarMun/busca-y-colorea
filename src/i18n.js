import { EN } from "./i18n/en.js";
import { ES } from "./i18n/es.js";

const DICTS = { es: ES, en: EN };
let current = "es";

export function language() {
  return current;
}

export function detectLanguage() {
  const tag = String(globalThis.navigator?.language || "es").toLowerCase();
  return tag.startsWith("en") ? "en" : "es";
}

export function resolveLanguage(pref) {
  if (pref === "en" || pref === "es") return pref;
  return detectLanguage();
}

export function setLanguage(pref) {
  current = resolveLanguage(pref);
  if (typeof document !== "undefined") document.documentElement.lang = current;
  return current;
}

export function dictionary(lang = current) {
  return DICTS[lang] || ES;
}

export function t(key, vars = {}) {
  const dict = DICTS[current] || ES;
  const raw = dict[key] ?? ES[key] ?? key;
  return String(raw).replace(/\{(\w+)\}/g, (_, name) => (vars[name] == null ? "" : String(vars[name])));
}
