/**
 * Tienda de estrellas. Solo cosmética: paletas, acabados y fondos del álbum.
 * El rotulador sigue pintando un color plano; el acabado es una textura encima.
 */

export const SHOP = [
  { id: "fondo-papel", kind: "album", price: 6, name: "Fondo de papel" },
  { id: "acabado-acuarela", kind: "brush", brush: "acuarela", price: 8, name: "Acabado acuarela" },
  { id: "paleta-neon", kind: "palette", palette: "neon", price: 12, name: "Paleta Neón" },
  { id: "fondo-noche", kind: "album", price: 14, name: "Fondo de noche" },
  { id: "acabado-cera", kind: "brush", brush: "cera", price: 18, name: "Acabado de cera" },
  { id: "paleta-purpurina", kind: "palette", palette: "purpurina", price: 22, name: "Paleta Purpurina" },
];

export function starWallet(progress) {
  const earned = Object.values(progress?.stars || {}).reduce((sum, value) => sum + (Number(value) || 0), 0);
  const bonus = Number(progress?.bonus) || 0;
  const spent = Number(progress?.spent) || 0;
  return Math.max(0, earned + bonus - spent);
}

export function shopItem(id) {
  return SHOP.find((item) => item.id === id) ?? null;
}

export function ownsItem(progress, id) {
  return (progress?.owned || []).includes(id);
}

export function canBuy(progress, item) {
  if (!item || ownsItem(progress, item.id)) return false;
  return starWallet(progress) >= item.price;
}

/** Gasta estrellas. Si no alcanza, devuelve el mismo progreso. */
export function buyItem(progress, id) {
  const item = shopItem(id);
  if (!canBuy(progress, item)) return progress;
  return {
    ...progress,
    owned: [...(progress.owned || []), item.id],
    spent: (Number(progress.spent) || 0) + item.price,
  };
}
