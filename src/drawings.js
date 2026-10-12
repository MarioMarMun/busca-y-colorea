import { DRAWINGS } from "./drawings-manifest.js";

/**
 * Dibujos para colorear. La clave es la palabra, en mayúsculas y sin acento.
 * La línea y las zonas salen de scripts/procesar-dibujos.py.
 * `label` entra en la frase «Colorea el cangrejo».
 */

export function drawingFor(word) {
  const key = String(word || "").normalize("NFC").toLocaleUpperCase("es-ES");
  return DRAWINGS[key] ?? null;
}

export function drawingWords() {
  return Object.keys(DRAWINGS);
}

/** Miniatura de la línea, para las fichas de los libros. */
export function drawingMarkup(drawing) {
  if (!drawing) return "";
  const base = import.meta.env?.BASE_URL ?? "./";
  return `<img src="${base}${drawing.image}" alt="" draggable="false" />`;
}

/**
 * Hueco del dibujo, más ancho que alto. El dibujo entra entero y centrado.
 * 5 columnas × 3 filas en 8×8, 8×10, 10×10 y 10×12.
 * 6×3 en 12×12. Por debajo de 8 no cabe.
 * Sin clave se queda abajo a la derecha. Con la palabra del nivel, el sitio
 * cambia (esquinas, lados o centro) y siempre es el mismo para esa palabra.
 */
const HOLE_SLOTS = ["se", "sw", "ne", "nw", "n", "s", "e", "w", "c"];

export function holeSlot(key) {
  const text = String(key || "");
  if (!text) return "se";
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return HOLE_SLOTS[(hash >>> 0) % HOLE_SLOTS.length];
}

export function holeForGrid(rows, cols, key = "") {
  if (Math.min(rows, cols) < 8) return null;
  const wide = cols >= 12 && rows >= 12;
  const spanC = Math.min(wide ? 6 : 5, cols);
  const spanR = Math.min(3, rows);
  const maxR = rows - spanR;
  const maxC = cols - spanC;
  const midR = Math.round(maxR / 2);
  const midC = Math.floor(maxC / 2);
  const slot = holeSlot(key);
  const south = slot === "se" || slot === "sw" || slot === "s";
  const north = slot === "ne" || slot === "nw" || slot === "n";
  const east = slot === "se" || slot === "ne" || slot === "e";
  const west = slot === "sw" || slot === "nw" || slot === "w";
  return {
    r: south ? maxR : north ? 0 : midR,
    c: east ? maxC : west ? 0 : midC,
    rows: spanR,
    cols: spanC,
  };
}
