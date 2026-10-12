/**
 * Suscripción. Hoy es un simulacro guardado en el dispositivo: no hay cobro.
 * StoreKit o RevenueCat pueden sustituir purchasePlan y restorePurchases.
 * La pantalla solo espera una promesa que resuelva { ok, premium }.
 */

export const PREMIUM_KEY = "busca-premium";

/** Precios de la maqueta. Son de ejemplo hasta conectar la tienda. */
export const PLANS = [
  {
    id: "yearly",
    name: "Anual",
    price: "19,99 €/año",
    detail: "7 días gratis, luego 19,99 €/año",
    perMonth: "1,67 €",
    perMonthNote: "/mes",
    badge: "Ahorra 44 %",
    highlight: true,
    trial: true,
  },
  {
    id: "monthly",
    name: "Mensual",
    price: "2,99 €/mes",
    detail: "Facturado cada mes",
    perMonth: "2,99 €",
    perMonthNote: "/mes",
    badge: "",
    highlight: false,
    trial: false,
  },
];

export function loadPremium(storage) {
  try {
    const store = storage ?? globalThis.localStorage;
    return store?.getItem(PREMIUM_KEY) === "1";
  } catch {
    return false;
  }
}

export function savePremium(on, storage) {
  try {
    const store = storage ?? globalThis.localStorage;
    if (on) store?.setItem(PREMIUM_KEY, "1");
    else store?.removeItem(PREMIUM_KEY);
  } catch {
    /* Safari privado a veces no deja escribir. */
  }
  return Boolean(on);
}

export function planById(id) {
  return PLANS.find((plan) => plan.id === id) ?? PLANS[0];
}

/** Activa Premium en este dispositivo. Más adelante aquí irá la compra real. */
export async function purchasePlan(planId, storage) {
  const plan = planById(planId);
  savePremium(true, storage);
  return { ok: true, premium: true, planId: plan.id, source: "stub" };
}

/** Mira si este dispositivo ya tenía Premium. No regala una compra nueva. */
export async function restorePurchases(storage) {
  const premium = loadPremium(storage);
  return { ok: premium, premium, source: "stub" };
}
