/**
 * Embudo anónimo. No hay cuenta ni servicio de terceros.
 * El proveedor de ahora guarda los hechos en el dispositivo.
 */

export const ANALYTICS_KEY = "busca-analitica";
const MAX = 80;

export function track(name, props = {}, storage) {
  const event = {
    name: String(name || ""),
    at: Date.now(),
  };
  for (const [key, value] of Object.entries(props || {})) {
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
      event[key] = value;
    }
  }
  try {
    const store = storage ?? globalThis.localStorage;
    const raw = store?.getItem(ANALYTICS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    const next = Array.isArray(list) ? list : [];
    next.push(event);
    store?.setItem(ANALYTICS_KEY, JSON.stringify(next.slice(-MAX)));
  } catch {
    /* sin almacén, el hecho se pierde */
  }
  return event;
}

export function readEvents(storage) {
  try {
    const raw = (storage ?? globalThis.localStorage)?.getItem(ANALYTICS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}
