/**
 * Pasar la hoja de un mundo. El dedo no arrastra la página:
 * un swipe horizontal claro dispara una vuelta automática.
 * Un arrastre vertical no entra aquí: lo deja el scroll.
 */

export const TURN_MS = 660;

/**
 * Al soltar: "next" o "prev" si el gesto es claramente horizontal
 * y recorre bastante, o si es un golpe rápido. Si no, "".
 */
export function swipeCommit({ dx, dy, speed, width }) {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (ax < 12 || ax < ay * 1.35) return "";
  const span = Math.max(1, Number(width) || 1);
  const need = Math.min(84, Math.max(56, span * 0.16));
  const flicked = ax >= 36 && Math.abs(speed) >= 0.55 && Math.sign(speed) === Math.sign(dx);
  if (ax < need && !flicked) return "";
  return dx < 0 ? "next" : "prev";
}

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

/**
 * Las dos vueltas usan el lomo izquierdo.
 * La siguiente sale de frente (0 → -180).
 * La anterior entra desde la izquierda (-180 → 0) y se posa encima.
 */
export function turnPose(dir) {
  if (dir === "prev") return { origin: "left center", from: -180, to: 0 };
  return { origin: "left center", from: 0, to: -180 };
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
