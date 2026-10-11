/** Registra el service worker solo en el sitio ya construido. */

export function registerOffline() {
  if (!import.meta.env?.PROD) return;
  if (typeof navigator === "undefined" || !navigator.serviceWorker) return;
  const base = import.meta.env.BASE_URL || "./";
  navigator.serviceWorker.register(`${base}sw.js`).catch(() => {});
}
