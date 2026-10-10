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
 * El dibujo entra entero, con su proporción, dentro de ese recuadro.
 * En 8 es de 4×3. En 10 es de 5×4. En 12 es de 7×4.
 * Por debajo de 8 no cabe.
 */
export function holeForGrid(rows, cols) {
  const side = Math.min(rows, cols);
  if (side < 8) return null;
  const holeCols = side >= 12 ? 7 : side >= 10 ? 5 : 4;
  const holeRows = side >= 10 ? 4 : 3;
  const spanC = Math.min(holeCols, cols);
  const spanR = Math.min(holeRows, rows);
  return {
    r: rows - spanR,
    c: cols - spanC,
    rows: spanR,
    cols: spanC,
  };
}
