import { EN } from "./i18n/en.js";
import { ES } from "./i18n/es.js";

const DICTS = { es: ES, en: EN };
const KEY = "busca-idioma";
let current = "es";

export function language() {
  return current;
}

/** Español si el dispositivo está en español; en cualquier otro caso, inglés. */
export function detectLanguage(tag = globalThis.navigator?.language || "") {
  const text = String(tag).toLowerCase();
  if (text.startsWith("es")) return "es";
  return "en";
}

export function setLanguage(next, storage) {
  current = next === "en" ? "en" : "es";
  if (typeof document !== "undefined") document.documentElement.lang = current;
  if (storage !== false) {
    try {
      const store = storage && typeof storage.getItem === "function" ? storage : globalThis.localStorage;
      store?.setItem(KEY, current);
    } catch {
      /* modo privado */
    }
  }
  return current;
}

export function loadLanguage(storage) {
  try {
    const store = storage ?? globalThis.localStorage;
    const saved = store?.getItem(KEY);
    if (saved === "es" || saved === "en") return setLanguage(saved, false);
  } catch {
    /* se detecta */
  }
  return setLanguage(detectLanguage(), false);
}

export function t(key, vars = {}) {
  const dict = DICTS[current] || ES;
  const raw = dict[key] ?? ES[key] ?? key;
  return String(raw).replace(/\{(\w+)\}/g, (_, name) => (vars[name] == null ? "" : String(vars[name])));
}

export function streakText(count, todayDone) {
  if (!count) return t("streak.zero");
  const days = count === 1 ? t("streak.one") : t("streak.many", { n: count });
  return todayDone ? t("streak.some", { days }) : t("streak.pending", { days });
}
