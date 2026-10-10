/** Una letra cuenta como pintada a partir de este porcentaje de su interior. */
export const PAINT_RATIO = 0.6;

export function cellKey(cell) {
  return `${cell.r},${cell.c}`;
}

export function isCovered(ratio, threshold = PAINT_RATIO) {
  return ratio >= threshold;
}

/**
 * Marca las apariciones cuyas letras están todas cubiertas.
 * Una aparición ya contada sigue contada aunque luego se borre pintura:
 * borrar no deshace el marcador, para no quitar el trabajo hecho.
 * Devuelve solo las que pasan a contarse en esta llamada.
 */
export function claimCoveredOccurrences(occurrences, coverage, threshold = PAINT_RATIO) {
  const fresh = [];
  for (const occurrence of occurrences) {
    if (occurrence.found) continue;
    const ready = occurrence.cells.every((cell) => isCovered(coverage.get(cellKey(cell)) ?? 0, threshold));
    if (!ready) continue;
    occurrence.found = true;
    fresh.push(occurrence);
  }
  return fresh;
}
