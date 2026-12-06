/** Clases del documento para letra grande, dislexia, contraste y menos movimiento. */

export function applyA11y(settings = {}, root = globalThis.document?.documentElement) {
  if (!root) return;
  root.classList.toggle("is-large", settings.largeType === true);
  root.classList.toggle("is-dyslexia", settings.dyslexia === true);
  root.classList.toggle("is-contrast", settings.contrast === true);
  const media = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.toggle("is-reduce", settings.reduceMotion === true || media);
}
