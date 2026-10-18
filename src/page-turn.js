/**
 * Pasar la hoja de un mundo. El dedo manda el ángulo;
 * al soltar, la página termina de girar o vuelve.
 * Un arrastre vertical no entra aquí: lo deja el scroll.
 */

export const TURN_MS = 640;

export function classifyTurn(dx, dy) {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (ax < 8 && ay < 8) return "";
  if (ax < ay * 1.25) return "y";
  return "x";
}

export function turnTarget(dir, index, count) {
  const next = dir === "next" ? index + 1 : index - 1;
  if (next < 0 || next >= count) return { edge: true, index };
  return { edge: false, index: next };
}

/** 0 al empezar, 1 con la hoja dada la vuelta. */
export function turnProgress(dx, width, dir) {
  const span = Math.max(1, width);
  const raw = dir === "next" ? -dx / span : dx / span;
  if (raw < 0) return 0;
  if (raw > 1) return 1;
  return raw;
}

/** Rebote corto en la primera y la última hoja. */
export function turnBounce(dx, width) {
  const raw = Math.abs(dx) / Math.max(1, width);
  return Math.min(0.18, (raw * 0.42) / (1 + raw * 2.2));
}

export function turnAngle(progress, dir, edge) {
  const amount = Math.max(0, progress);
  if (edge) {
    const sign = dir === "prev" ? 1 : -1;
    return sign * amount * 72;
  }
  if (dir === "next") return -180 * amount;
  return -180 + 180 * amount;
}

export function turnLift(progress) {
  const t = Math.max(0, Math.min(1, progress));
  return Math.sin(t * Math.PI) * 28;
}

export function turnSpeed(dxPerMs, dir) {
  return dir === "next" ? -dxPerMs : dxPerMs;
}

export function shouldCompleteTurn(progress, speed, edge) {
  if (edge) return false;
  if (progress > 0.34) return true;
  return progress > 0.16 && speed > 0.9;
}
