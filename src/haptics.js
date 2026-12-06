/**
 * Vibración ligera. iOS Safari no tiene esta API: aquí no hace nada
 * y más adelante se cambia por la vibración nativa (Capacitor).
 */

const PATTERNS = {
  letter: [8],
  word: [12, 28, 16],
  win: [16, 36, 14, 36, 24],
};

export function haptic(kind = "letter", pattern) {
  const vibrate = globalThis.navigator?.vibrate?.bind(globalThis.navigator);
  if (typeof vibrate !== "function") return false;
  try {
    return Boolean(vibrate(pattern || PATTERNS[kind] || PATTERNS.letter));
  } catch {
    return false;
  }
}
