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
 * Hueco del dibujo. En 8×8 el tamaño en pantalla es el que queda bien.
 * En el resto, el dibujo ocupa las celdas que hagan falta para medir lo mismo:
 * el rectángulo puede crecer, el dibujo no. Sin clave, 5×3 (6×3 en 12×12),
 * abajo a la derecha. Por debajo de 8 no cabe. Con la palabra, el sitio
 * cambia (esquinas, lados o centro) y siempre es el mismo para esa palabra.
 */
const HOLE_SLOTS = ["se", "sw", "ne", "nw", "n", "s", "e", "w", "c"];
const COVER = 24;

/** Celdas que ocupa el dibujo en 8×8. El resto de tamaños sale de aquí. */
function referenceSpan(drawing) {
  const maxC = 5;
  const maxR = 4;
  const budget = 12;
  const aspect = drawing.width / Math.max(1, drawing.height);
  let best = null;
  for (let spanC = 3; spanC <= maxC; spanC += 1) {
    for (let spanR = 2; spanR <= maxR; spanR += 1) {
      const cells = spanC * spanR;
      if (cells > budget || cells < 8) continue;
      const ratio = Math.max(spanC / spanR, aspect) / Math.min(spanC / spanR, aspect);
      if (ratio > 1.45) continue;
      const score = (ratio - 1) * 10 + cells * 0.15;
      if (!best || score < best.score) best = { cols: spanC, rows: spanR, score };
    }
  }
  if (best) return { cols: best.cols, rows: best.rows };
  return { cols: 5, rows: 3 };
}

/** Celdas del rectángulo que de verdad pisa la silueta. El resto sigue con letra. */
function maskFor(drawing, rows, cols) {
  const bits = drawing?.cover;
  if (!bits || bits.length !== COVER * COVER) return null;
  const mask = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      let inside = 0;
      let samples = 0;
      const y0 = Math.floor((r / rows) * COVER);
      const y1 = Math.max(y0 + 1, Math.ceil(((r + 1) / rows) * COVER));
      const x0 = Math.floor((c / cols) * COVER);
      const x1 = Math.max(x0 + 1, Math.ceil(((c + 1) / cols) * COVER));
      for (let y = y0; y < y1 && y < COVER; y += 1) {
        for (let x = x0; x < x1 && x < COVER; x += 1) {
          samples += 1;
          if (bits[y * COVER + x] === "1") inside += 1;
        }
      }
      mask.push(samples > 0 && inside / samples >= 0.12);
    }
  }
  const kept = mask.reduce((sum, on) => sum + (on ? 1 : 0), 0);
  if (kept < rows * cols && kept >= Math.ceil(rows * cols * 0.5)) return mask;
  return null;
}

/**
 * Igual que maskFor, pero el dibujo no llena el rectángulo: está centrado
 * en viewCols × viewRows. Las celdas que no toca la tinta siguen con letra.
 */
function maskForPlaced(drawing, rows, cols, viewRows, viewCols) {
  const bits = drawing?.cover;
  if (!bits || bits.length !== COVER * COVER) return null;
  const ox = (cols - viewCols) / 2;
  const oy = (rows - viewRows) / 2;
  const mask = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const x0 = Math.max(ox, c);
      const x1 = Math.min(ox + viewCols, c + 1);
      const y0 = Math.max(oy, r);
      const y1 = Math.min(oy + viewRows, r + 1);
      if (x1 <= x0 || y1 <= y0) {
        mask.push(false);
        continue;
      }
      let inside = 0;
      let samples = 0;
      const steps = 3;
      for (let sy = 0; sy < steps; sy += 1) {
        for (let sx = 0; sx < steps; sx += 1) {
          const x = x0 + ((sx + 0.5) / steps) * (x1 - x0);
          const y = y0 + ((sy + 0.5) / steps) * (y1 - y0);
          samples += 1;
          const u = (x - ox) / viewCols;
          const v = (y - oy) / viewRows;
          const cx = Math.min(COVER - 1, Math.max(0, Math.floor(u * COVER)));
          const cy = Math.min(COVER - 1, Math.max(0, Math.floor(v * COVER)));
          if (bits[cy * COVER + cx] === "1") inside += 1;
        }
      }
      mask.push(samples > 0 && inside / samples >= 0.12);
    }
  }
  const kept = mask.reduce((sum, on) => sum + (on ? 1 : 0), 0);
  if (kept < rows * cols && kept >= Math.ceil(rows * cols * 0.5)) return mask;
  return null;
}

/**
 * Recorte en unidades 0–1 del lienzo. `slot` es el dibujo dentro del hueco;
 * sin él, el lienzo llena el rectángulo.
 */
export function holeClipPath(hole, slot = null) {
  if (!hole?.mask) return "";
  const originC = slot?.c ?? hole.c;
  const originR = slot?.r ?? hole.r;
  const spanC = slot?.cols ?? hole.cols;
  const spanR = slot?.rows ?? hole.rows;
  if (spanC <= 0 || spanR <= 0) return "";
  const parts = [];
  for (let index = 0; index < hole.mask.length; index += 1) {
    if (!hole.mask[index]) continue;
    const r = Math.floor(index / hole.cols);
    const c = index % hole.cols;
    const x = (hole.c + c - originC) / spanC;
    const y = (hole.r + r - originR) / spanR;
    const w = 1 / spanC;
    const h = 1 / spanR;
    parts.push(`M${x} ${y}H${x + w}V${y + h}H${x}Z`);
  }
  return parts.join("");
}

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
  const drawing = key ? drawingFor(key) : null;
  const ref = drawing ? referenceSpan(drawing) : null;
  const scale = Math.max(rows, cols) / 8;
  let viewC = ref ? ref.cols * scale : 0;
  let viewR = ref ? ref.rows * scale : 0;
  let spanC = ref ? Math.ceil(viewC - 1e-6) : Math.min(wide ? 6 : 5, cols);
  let spanR = ref ? Math.ceil(viewR - 1e-6) : Math.min(3, rows);
  spanC = Math.min(cols, Math.max(1, spanC));
  spanR = Math.min(rows, Math.max(1, spanR));
  if (ref) {
    viewC = Math.min(viewC, spanC);
    viewR = Math.min(viewR, spanR);
  }
  const maxR = rows - spanR;
  const maxC = cols - spanC;
  const midR = Math.round(maxR / 2);
  const midC = Math.floor(maxC / 2);
  const slot = holeSlot(key);
  const south = slot === "se" || slot === "sw" || slot === "s";
  const north = slot === "ne" || slot === "nw" || slot === "n";
  const east = slot === "se" || slot === "ne" || slot === "e";
  const west = slot === "sw" || slot === "nw" || slot === "w";
  const hole = {
    r: south ? maxR : north ? 0 : midR,
    c: east ? maxC : west ? 0 : midC,
    rows: spanR,
    cols: spanC,
  };
  if (ref && (rows !== 8 || cols !== 8)) {
    hole.refCols = ref.cols;
    hole.refRows = ref.rows;
  }
  if (drawing) {
    const fills = !ref || (Math.abs(viewC - spanC) < 0.05 && Math.abs(viewR - spanR) < 0.05);
    const mask = fills ? maskFor(drawing, spanR, spanC) : maskForPlaced(drawing, spanR, spanC, viewR, viewC);
    if (mask) hole.mask = mask;
  }
  return hole;
}
