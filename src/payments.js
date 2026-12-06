/**
 * Compras de mentira. No hay cobro: la app nativa pondrá StoreKit aquí.
 */

export const PAY_KEY = "busca-pagos";
export const TRIAL_DAYS = 7;

export const PRODUCTS = [
  { id: "quitar-anuncios", kind: "once", price: "1,99 €" },
  { id: "pack-bienvenida", kind: "once", stars: 15, palette: "neon", hints: 3 },
];

export function emptyPurse() {
  return { noAds: false, trialUntil: 0, welcome: false, hintCredits: 0 };
}

export function loadPurse(storage) {
  const purse = emptyPurse();
  try {
    const raw = (storage ?? globalThis.localStorage)?.getItem(PAY_KEY);
    const data = raw ? JSON.parse(raw) : null;
    if (!data || typeof data !== "object") return purse;
    purse.noAds = data.noAds === true;
    purse.welcome = data.welcome === true;
    const until = Number(data.trialUntil);
    purse.trialUntil = Number.isFinite(until) && until > 0 ? until : 0;
    const credits = Math.round(Number(data.hintCredits));
    purse.hintCredits = credits > 0 && credits < 100 ? credits : 0;
  } catch {
    /* se queda vacío */
  }
  return purse;
}

function savePurse(purse, storage) {
  try {
    (storage ?? globalThis.localStorage)?.setItem(PAY_KEY, JSON.stringify(purse));
  } catch {
    /* modo privado */
  }
  return purse;
}

export function trialActive(purse, now = Date.now()) {
  return Number(purse?.trialUntil) > now;
}

export function startTrial(storage, now = Date.now(), days = TRIAL_DAYS) {
  const purse = loadPurse(storage);
  if (purse.trialUntil) return { ok: false, reason: "used", purse, source: "mock" };
  purse.trialUntil = now + days * 24 * 60 * 60 * 1000;
  savePurse(purse, storage);
  return { ok: true, premium: true, until: purse.trialUntil, source: "mock", purse };
}

export function buyProduct(id, storage) {
  const purse = loadPurse(storage);
  const item = PRODUCTS.find((product) => product.id === id);
  if (!item) return { ok: false, reason: "unknown", purse, source: "mock" };
  if (id === "quitar-anuncios") {
    if (purse.noAds) return { ok: true, already: true, purse, source: "mock" };
    purse.noAds = true;
  }
  if (id === "pack-bienvenida") {
    if (purse.welcome) return { ok: false, reason: "used", purse, source: "mock" };
    purse.welcome = true;
    purse.hintCredits += item.hints;
  }
  savePurse(purse, storage);
  return { ok: true, item, purse, source: "mock", charged: false };
}

export function takeHint(storage) {
  const purse = loadPurse(storage);
  if (purse.noAds) return { ok: true, purse, source: "no-ads" };
  if (purse.hintCredits < 1) return { ok: false, purse };
  purse.hintCredits -= 1;
  savePurse(purse, storage);
  return { ok: true, purse, source: "credit" };
}

export function welcomeDue(progress, purse) {
  const done = (progress?.completed || []).length;
  return done >= 5 && !purse?.welcome && !(progress?.seen || []).includes("pack-bienvenida");
}
