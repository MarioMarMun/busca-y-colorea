/** Una letra cuenta como pintada a partir de este porcentaje de su interior. */
export const PAINT_RATIO = 0.6;

export const CHEERS = [
  "¡Bien!",
  "¡Esa es!",
  "¡Lo tienes!",
  "¡Genial!",
  "¡Así se pinta!",
  "¡Sigue!",
  "¡Qué bien!",
  "¡Bravo!",
];

export function cellKey(cell) {
  return `${cell.r},${cell.c}`;
}

export function isCovered(ratio, threshold = PAINT_RATIO) {
  return ratio >= threshold;
}

/**
 * Una letra bloqueada (de una palabra ya completada) cuenta aunque
 * su porcentaje baje: no se puede borrar, y vale para las otras apariciones.
 */
export function isReady(cell, coverage, locked, threshold = PAINT_RATIO) {
  if (locked?.has(cellKey(cell))) return true;
  return isCovered(coverage.get(cellKey(cell)) ?? 0, threshold);
}

export function lockCells(locked, cells) {
  for (const cell of cells) locked.add(cellKey(cell));
  return locked;
}

/**
 * Marca las apariciones cuyas letras están todas listas.
 * Una aparición ya contada sigue contada. Borrar no deshace el marcador,
 * y al completarla sus letras quedan bloqueadas para el resto de la partida.
 * Devuelve solo las que pasan a contarse en esta llamada.
 */
export function claimCoveredOccurrences(occurrences, coverage, options = {}) {
  const threshold = options.threshold ?? PAINT_RATIO;
  const locked = options.locked;
  const fresh = [];
  for (const occurrence of occurrences) {
    if (occurrence.found) continue;
    const ready = occurrence.cells.every((cell) => isReady(cell, coverage, locked, threshold));
    if (!ready) continue;
    occurrence.found = true;
    fresh.push(occurrence);
  }
  return fresh;
}

/**
 * Una letra ya cerrada solo se puede seguir pintando con su color.
 * Otro rotulador o la goma no hacen nada.
 */
export function canRetouch(lockColor, tool) {
  if (!lockColor) return true;
  if (tool?.type !== "color" || !tool.color) return false;
  return tool.color.toLowerCase() === String(lockColor).toLowerCase();
}

/** Si la letra ya tenía color por otra palabra, ese color se queda. */
export function keepLockColor(current, incoming) {
  return current || incoming || null;
}

function ownsCell(occurrence, cell) {
  return occurrence?.cells?.some((item) => item.r === cell.r && item.c === cell.c);
}

/**
 * Color ya usado en alguna aparición que pasa por esta casilla.
 * La primera tinta gana, también si la letra es de dos palabras.
 */
export function wordInkAt(occurrences, cell) {
  let ink = null;
  for (const occurrence of occurrences || []) {
    if (!occurrence?.ink || !ownsCell(occurrence, cell)) continue;
    ink = keepLockColor(ink, occurrence.ink);
  }
  return ink;
}

/** Fija ese color en las apariciones de la casilla que todavía no tenían tinta. */
export function claimWordInk(occurrences, cell, color) {
  const ink = wordInkAt(occurrences, cell) || color || null;
  if (!ink) return null;
  for (const occurrence of occurrences || []) {
    if (occurrence.ink || !ownsCell(occurrence, cell)) continue;
    occurrence.ink = ink;
  }
  return ink;
}

/**
 * El rotulador no cambia solo. `ink` se queda en la firma para no
 * mover la mano del jugador aunque la palabra ya tenga color.
 */
export function brushForWord(_ink, tool) {
  const current = tool || { type: "color", color: null };
  return { ...current, snapped: false };
}

/**
 * Una palabra cerrada solo acepta su color. Otro rotulador, o la goma,
 * no pintan. El botón del color bueno puede palpitar, sin seleccionarse.
 */
export function sealedPaint(lockColor, tool) {
  if (!lockColor) return "open";
  if (
    tool?.type === "color" &&
    tool.color &&
    tool.color.toLowerCase() === String(lockColor).toLowerCase()
  ) {
    return "ok";
  }
  return "block";
}

/** La primera letra de la palabra, aunque la aparición esté escrita al revés. */
export function firstLetterCell(cells, letters, word) {
  const text = letters.join("");
  const target = Array.from(word.normalize("NFC").toLocaleUpperCase("es-ES")).join("");
  const reversed = Array.from(target).reverse().join("");
  if (text === reversed && text !== target) return cells[cells.length - 1];
  return cells[0];
}

/** Centro de la primera casilla al centro de la última, en coordenadas de casilla. */
export function lineThrough(cells) {
  const first = cells[0];
  const last = cells[cells.length - 1];
  return {
    x1: first.c + 0.5,
    y1: first.r + 0.5,
    x2: last.c + 0.5,
    y2: last.r + 0.5,
  };
}

/** El color con más tinta gana. Si hay empate, se queda el primero que llegó. */
export function dominantColor(weights) {
  let best = null;
  let bestWeight = -1;
  if (!weights) return null;
  for (const [color, weight] of weights) {
    if (weight > bestWeight) {
      best = color;
      bestWeight = weight;
    }
  }
  return best;
}

export function nearestMarker(r, g, b, markers) {
  let best = markers[0]?.color ?? null;
  let bestDist = Infinity;
  for (const marker of markers) {
    const value = marker.color.replace("#", "");
    const mr = Number.parseInt(value.slice(0, 2), 16);
    const mg = Number.parseInt(value.slice(2, 4), 16);
    const mb = Number.parseInt(value.slice(4, 6), 16);
    const dist = (r - mr) ** 2 + (g - mg) ** 2 + (b - mb) ** 2;
    if (dist < bestDist) {
      best = marker.color;
      bestDist = dist;
    }
  }
  return best;
}

export function cheerMessage(count, previous, random = Math.random) {
  if (count > 1) return count === 2 ? "¡Dos de golpe!" : `¡${count} de golpe!`;
  const options = CHEERS.filter((message) => message !== previous);
  const pool = options.length ? options : CHEERS;
  return pool[Math.floor(random() * pool.length) % pool.length];
}
