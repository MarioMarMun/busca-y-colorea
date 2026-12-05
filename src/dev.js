/**
 * Modo desarrollador. Apagado por defecto. No abre mundos por sí solo:
 * la pantalla lo consulta y decide qué enseñar.
 */

export const DEV_KEY = "busca-dev";
export const DEV_DATE_KEY = "busca-dev-date";

export function loadDevMode(storage) {
  try {
    const store = storage ?? globalThis.localStorage;
    return store?.getItem(DEV_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveDevMode(on, storage) {
  try {
    const store = storage ?? globalThis.localStorage;
    if (on) store?.setItem(DEV_KEY, "1");
    else store?.removeItem(DEV_KEY);
  } catch {
    /* Safari privado a veces no deja escribir. */
  }
  return Boolean(on);
}

export function loadDevDate(storage) {
  try {
    const store = storage ?? globalThis.localStorage;
    const value = store?.getItem(DEV_DATE_KEY) || "";
    return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
  } catch {
    return "";
  }
}

export function saveDevDate(key, storage) {
  try {
    const store = storage ?? globalThis.localStorage;
    if (/^\d{4}-\d{2}-\d{2}$/.test(key)) store?.setItem(DEV_DATE_KEY, key);
    else store?.removeItem(DEV_DATE_KEY);
  } catch {
    /* modo privado */
  }
  return /^\d{4}-\d{2}-\d{2}$/.test(key) ? key : "";
}
