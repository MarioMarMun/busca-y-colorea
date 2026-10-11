/**
 * Tema y tamaño de letra. «auto» sigue al sistema.
 * El tamaño escala todo el texto en rem.
 */

export function prefersReducedMotion() {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function applyDocumentPrefs(settings, root = globalThis.document?.documentElement) {
  if (!root?.dataset) return;
  const theme = settings?.theme;
  if (theme === "oscuro") root.dataset.theme = "dark";
  else if (theme === "claro") root.dataset.theme = "light";
  else delete root.dataset.theme;
  const size = settings?.textSize;
  if (size === "grande" || size === "pequeno") root.dataset.text = size;
  else delete root.dataset.text;
}
