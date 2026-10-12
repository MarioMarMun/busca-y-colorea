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
 * Hueco del dibujo, abajo a la derecha, más ancho que alto.
 * El dibujo entra entero, centrado, con su proporción.
 * 5 columnas × 3 filas en 8×8, 8×10, 10×10 y 10×12.
 * 6×3 en 12×12, que es más ancha. Por debajo de 8 no cabe.
 */
export function holeForGrid(rows, cols) {
  if (Math.min(rows, cols) < 8) return null;
  const wide = cols >= 12 && rows >= 12;
  const spanC = Math.min(wide ? 6 : 5, cols);
  const spanR = Math.min(3, rows);
  return {
    r: rows - spanR,
    c: cols - spanC,
    rows: spanR,
    cols: spanC,
  };
}
