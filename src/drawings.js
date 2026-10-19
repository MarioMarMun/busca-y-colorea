import { DRAWINGS } from "./drawings-manifest.js";
import { generateWordSearch } from "./generator.js";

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
 * Hueco del dibujo. En 8×8 el tamaño en pantalla es el que queda bien, y no
 * se toca. En el resto, el hueco abre las celdas que hagan falta para que el
 * dibujo mida lo mismo: el rectángulo crece, el dibujo no, y no se recorta.
 * Sin clave, 5×3 (6×3 en 12×12), abajo a la derecha. Por debajo de 8 no cabe.
 * Con la palabra, el sitio cambia (esquinas, lados o centro) y siempre es el
 * mismo para esa palabra.
 */
const HOLE_SLOTS = ["se", "sw", "ne", "nw", "n", "s", "e", "w", "c"];
const COVER = 24;
const INK = 96;
// La letra del teléfono llena casi toda la casilla. La tinta no puede entrar
// en ese cuadrado ni en un margen de un cuarto de casilla a su alrededor.
const GLYPH_MARGIN = 0.25;
const PHONE_DPR = 3;
// Casilla medida en el teléfono (390×844, DPR 3). El hueco se calcula contra
// estos píxeles, que son los que de verdad pinta el lienzo.
const PHONE_CELLS = {
  "8x8": { cellW: 43.203125, cellH: 61.359375 },
  "8x10": { cellW: 43.203125, cellH: 54.75 },
  "10x10": { cellW: 34.6875, cellH: 49.265625 },
  "10x12": { cellW: 34.6875, cellH: 45.75 },
  "12x12": { cellW: 28.90625, cellH: 41.046875 },
};
const inkModels = new WeakMap();
const holeCache = new Map();
const LEVEL_COUNT = {
  "8x8": 6,
  "8x10": 7,
  "10x10": 8,
  "10x12": 9,
  "12x12": 10,
};

export function phoneCell(rows, cols) {
  return PHONE_CELLS[`${cols}x${rows}`] ?? PHONE_CELLS["8x8"];
}

function spanFor(drawing, gridRows, gridCols) {
  const wide = gridCols >= 12 && gridRows >= 12;
  const maxC = Math.min(wide ? 6 : 5, gridCols);
  const maxR = Math.min(wide ? 5 : 4, gridRows);
  const budget = wide ? 14 : 12;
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
  return { cols: Math.min(wide ? 6 : 5, gridCols), rows: Math.min(3, gridRows) };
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
  const cacheKey = `${rows}x${cols}:${key || ""}`;
  if (holeCache.has(cacheKey)) return holeCache.get(cacheKey);
  const hole = buildHole(rows, cols, key);
  holeCache.set(cacheKey, hole);
  return hole;
}

function wordFits(word, rows, cols, hole) {
  const count = LEVEL_COUNT[`${cols}x${rows}`];
  if (!count || !word) return true;
  try {
    generateWordSearch({ rows, cols, word, count, seed: 7, hole, maxAttempts: 160 });
    return true;
  } catch {
    return false;
  }
}

function buildHole(rows, cols, key = "") {
  if (Math.min(rows, cols) < 8) return null;
  const wide = cols >= 12 && rows >= 12;
  const drawing = key ? drawingFor(key) : null;
  const base = drawing && (rows !== 8 || cols !== 8) ? spanFor(drawing, 8, 8) : null;
  const scale = Math.max(rows, cols) / 8;
  let viewC = base ? base.cols * scale : 0;
  let viewR = base ? base.rows * scale : 0;
  let spanC;
  let spanR;
  if (base) {
    spanC = Math.min(cols, Math.max(1, Math.ceil(viewC - 1e-6)));
    spanR = Math.min(rows, Math.max(1, Math.ceil(viewR - 1e-6)));
    viewC = Math.min(viewC, spanC);
    viewR = Math.min(viewR, spanR);
  } else {
    const fitted = drawing ? spanFor(drawing, rows, cols) : null;
    spanC = fitted ? fitted.cols : Math.min(wide ? 6 : 5, cols);
    spanR = fitted ? fitted.rows : Math.min(3, rows);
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
  if (base) {
    hole.refCols = base.cols;
    hole.refRows = base.rows;
  }
  if (drawing) {
    const options = inkBits(drawing)?.length ? inkPlacements(hole, drawing, rows, cols) : [];
    const placed = options.length ? choosePlacement(hole, options, rows, cols, key) : null;
    if (!placed) {
      const fills = !base || (Math.abs(viewC - spanC) < 0.05 && Math.abs(viewR - spanR) < 0.05);
      const mask = fills ? maskFor(drawing, spanR, spanC) : maskForPlaced(drawing, spanR, spanC, viewR, viewC);
      if (mask) hole.mask = mask;
    }
  }
  absorbStrays(hole, rows, cols);
  return hole;
}

/**
 * Lienzo donde se pinta el dibujo. En tableros grandes cabe lo mismo que en
 * 8×8, medido en píxeles de la casilla, no en número de celdas.
 */
export function sceneSlot(hole, metrics) {
  const originC = hole.fitC ?? hole.c;
  const originR = hole.fitR ?? hole.r;
  const spanC = hole.fitCols ?? hole.cols;
  const spanR = hole.fitRows ?? hole.rows;
  const here = metrics?.here;
  const ref = metrics?.ref;
  let slot;
  if (!hole?.refCols || !hole?.refRows || !here || !ref) {
    slot = { c: originC, r: originR, cols: spanC, rows: spanR };
  } else {
    const viewCols = Math.min(spanC, hole.refCols * (ref.cellW / here.cellW));
    const viewRows = Math.min(spanR, hole.refRows * (ref.cellH / here.cellH));
    slot = {
      c: originC + (spanC - viewCols) / 2,
      r: originR + (spanR - viewRows) / 2,
      cols: viewCols,
      rows: viewRows,
    };
  }
  const scale = hole.drawScale;
  if (scale && scale > 1) {
    const growC = slot.cols * (scale - 1);
    const growR = slot.rows * (scale - 1);
    slot = {
      c: slot.c - growC / 2,
      r: slot.r - growR / 2,
      cols: slot.cols + growC,
      rows: slot.rows + growR,
    };
  }
  if (hole.drawOffC) slot = { ...slot, c: slot.c + hole.drawOffC };
  if (hole.drawOffR) slot = { ...slot, r: slot.r + hole.drawOffR };
  return slot;
}

/**
 * Rectángulo del dibujo dentro del lienzo, en coordenadas de celda.
 * Misma cuenta que coloring.js layout(): margen del 5 % en píxeles del
 * lienzo (DPR incluido) y contain según el aspecto real del PNG.
 */
export function imageRect(slot, drawing, cellW, cellH, dpr = PHONE_DPR) {
  const cssW = slot.cols * cellW;
  const cssH = slot.rows * cellH;
  let canvasW = Math.max(1, Math.round(cssW * dpr));
  let canvasH = Math.max(1, Math.round(cssH * dpr));
  const edge = Math.max(canvasW, canvasH);
  if (edge > 3072) {
    const fit = 3072 / edge;
    canvasW = Math.max(1, Math.round(canvasW * fit));
    canvasH = Math.max(1, Math.round(canvasH * fit));
  }
  const aspect = drawing.width / Math.max(1, drawing.height);
  const pad = Math.round(Math.min(canvasW, canvasH) * 0.05);
  const boxW = Math.max(1, canvasW - pad * 2);
  const boxH = Math.max(1, canvasH - pad * 2);
  let width = boxW;
  let height = width / aspect;
  if (height > boxH) {
    height = boxH;
    width = height * aspect;
  }
  const x = (canvasW - width) / 2;
  const y = (canvasH - height) / 2;
  return {
    x: slot.c + (x / canvasW) * slot.cols,
    y: slot.r + (y / canvasH) * slot.rows,
    w: (width / canvasW) * slot.cols,
    h: (height / canvasH) * slot.rows,
  };
}

function glyphPad(cellW, cellH) {
  const side = Math.min(cellW, cellH);
  const margin = GLYPH_MARGIN * side;
  const left = (cellW - side) / 2 - margin;
  const top = (cellH - side) / 2 - margin;
  return {
    left: left / cellW,
    top: top / cellH,
    right: (left + side + margin * 2) / cellW,
    bottom: (top + side + margin * 2) / cellH,
  };
}

function inkBits(drawing) {
  const cached = inkModels.get(drawing);
  if (cached) return cached;
  const bits = drawing?.ink;
  if (!bits || bits.length !== INK * INK) return null;
  let count = 0;
  for (let i = 0; i < bits.length; i += 1) if (bits[i] === "1") count += 1;
  const packed = new Float32Array(count * 4);
  let n = 0;
  for (let y = 0; y < INK; y += 1) {
    for (let x = 0; x < INK; x += 1) {
      if (bits[y * INK + x] !== "1") continue;
      packed[n] = x / INK;
      packed[n + 1] = (x + 1) / INK;
      packed[n + 2] = y / INK;
      packed[n + 3] = (y + 1) / INK;
      n += 4;
    }
  }
  inkModels.set(drawing, packed);
  return packed;
}

function visitInk(packed, image, cell, visit) {
  const g = glyphPad(cell.cellW, cell.cellH);
  const ox = image.x;
  const oy = image.y;
  const iw = image.w;
  const ih = image.h;
  for (let i = 0; i < packed.length; i += 4) {
    visit(ox + packed[i] * iw, ox + packed[i + 1] * iw, oy + packed[i + 2] * ih, oy + packed[i + 3] * ih, g);
  }
}

function coverInk(packed, image, rows, cols, cell) {
  const blocked = new Uint8Array(rows * cols);
  const required = new Uint8Array(rows * cols);
  const mark = (r, c) => {
    if (r < 0 || c < 0 || r >= rows || c >= cols) return;
    const index = r * cols + c;
    blocked[index] = 1;
    required[index] = 1;
  };
  visitInk(packed, image, cell, (x0, x1, y0, y1, g) => {
    const cHi = Math.min(cols - 1, Math.floor(x1 - 1e-9));
    const rHi = Math.min(rows - 1, Math.floor(y1 - 1e-9));
    for (let r = Math.max(0, Math.floor(y0)); r <= rHi; r += 1) {
      for (let c = Math.max(0, Math.floor(x0)); c <= cHi; c += 1) mark(r, c);
    }
    const gcLo = Math.max(0, Math.floor(x0 - g.right) + 1);
    const gcHi = Math.min(cols - 1, Math.ceil(x1 - g.left) - 1);
    const grLo = Math.max(0, Math.floor(y0 - g.bottom) + 1);
    const grHi = Math.min(rows - 1, Math.ceil(y1 - g.top) - 1);
    for (let r = grLo; r <= grHi; r += 1) {
      if (y1 <= r + g.top || y0 >= r + g.bottom) continue;
      for (let c = gcLo; c <= gcHi; c += 1) {
        if (x1 <= c + g.left || x0 >= c + g.right) continue;
        mark(r, c);
      }
    }
  });
  return { blocked, required };
}

function onBoard(slot, rows, cols) {
  return slot.r >= -0.02 && slot.c >= -0.02 && slot.r + slot.rows <= rows + 0.02 && slot.c + slot.cols <= cols + 0.02;
}

/**
 * Celdas quitadas de más (bolsas de una celda) y letras sueltas. Nunca
 * devuelve una celda que la tinta necesita: recortaría el dibujo o dejaría
 * la letra encima.
 */
function closeShape(blocked, required, rows, cols) {
  const dirs = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];
  const holesNear = (r, c) => {
    let holes = 0;
    for (const [dr, dc] of dirs) {
      const rr = r + dr;
      const cc = c + dc;
      if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) continue;
      if (blocked[rr * cols + cc]) holes += 1;
    }
    return holes;
  };
  for (let pass = 0; pass < 3; pass += 1) {
    const drop = [];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const index = r * cols + c;
        if (!blocked[index] || required[index]) continue;
        if (holesNear(r, c) <= 1) drop.push(index);
      }
    }
    if (!drop.length) break;
    for (const index of drop) blocked[index] = 0;
  }
  const fill = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (blocked[r * cols + c]) continue;
      if (holesNear(r, c) >= 3) fill.push(r * cols + c);
    }
  }
  for (const index of fill) blocked[index] = 1;
  let guard = 0;
  while (guard < rows * cols) {
    guard += 1;
    const extra = [];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (blocked[r * cols + c]) continue;
        let letters = 0;
        for (const [dr, dc] of dirs) {
          const rr = r + dr;
          const cc = c + dc;
          if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) continue;
          if (!blocked[rr * cols + cc]) letters += 1;
        }
        if (letters <= 1) extra.push(r * cols + c);
      }
    }
    if (!extra.length) break;
    for (const index of extra) blocked[index] = 1;
  }
}

function commitInk(hole, refSlot, blocked, rows, cols, scale) {
  let minR = rows;
  let minC = cols;
  let maxR = -1;
  let maxC = -1;
  let count = 0;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (!blocked[r * cols + c]) continue;
      count += 1;
      if (r < minR) minR = r;
      if (c < minC) minC = c;
      if (r > maxR) maxR = r;
      if (c > maxC) maxC = c;
    }
  }
  if (!count) return false;
  const spanR = maxR - minR + 1;
  const spanC = maxC - minC + 1;
  hole.r = minR;
  hole.c = minC;
  hole.rows = spanR;
  hole.cols = spanC;
  if (count === spanR * spanC) delete hole.mask;
  else {
    const mask = [];
    for (let r = 0; r < spanR; r += 1) {
      for (let c = 0; c < spanC; c += 1) mask.push(Boolean(blocked[(minR + r) * cols + (minC + c)]));
    }
    hole.mask = mask;
  }
  const same =
    Math.abs(refSlot.r - hole.r) < 1e-6 &&
    Math.abs(refSlot.c - hole.c) < 1e-6 &&
    Math.abs(refSlot.rows - hole.rows) < 1e-6 &&
    Math.abs(refSlot.cols - hole.cols) < 1e-6;
  if (!same) {
    hole.fitR = refSlot.r;
    hole.fitC = refSlot.c;
    hole.fitRows = refSlot.rows;
    hole.fitCols = refSlot.cols;
  }
  if (scale > 1) hole.drawScale = scale;
  return true;
}

/**
 * Quita la celda si la tinta cae dentro, o si entra en la letra con su margen.
 * El lienzo no encoge: como mucho se desplaza una celda. Las esquinas vacías
 * conservan la letra.
 */
function inkPlacements(hole, drawing, rows, cols) {
  const packed = inkBits(drawing);
  if (!packed?.length) return [];
  const cell = phoneCell(rows, cols);
  const ref = hole.refCols ? phoneCell(8, 8) : null;
  const base = { r: hole.r, c: hole.c, rows: hole.rows, cols: hole.cols };
  const shifts = [-1, 0, 1];
  const offsets = [-0.33, 0, 0.33];
  const found = [];
  for (const dr of shifts) {
    for (const dc of shifts) {
      for (const offR of offsets) {
        for (const offC of offsets) {
          if (Math.abs(dr + offR) > 1 || Math.abs(dc + offC) > 1) continue;
          const anchor = {
            r: base.r + dr + offR,
            c: base.c + dc + offC,
            rows: base.rows,
            cols: base.cols,
          };
          if (!onBoard(anchor, rows, cols)) continue;
          const view = sceneSlot(
            {
              c: hole.c,
              r: hole.r,
              cols: hole.cols,
              rows: hole.rows,
              refCols: hole.refCols,
              refRows: hole.refRows,
              fitC: anchor.c,
              fitR: anchor.r,
              fitCols: anchor.cols,
              fitRows: anchor.rows,
            },
            { here: cell, ref },
          );
          if (!onBoard(view, rows, cols)) continue;
          const image = imageRect(view, drawing, cell.cellW, cell.cellH);
          const covered = coverInk(packed, image, rows, cols, cell);
          closeShape(covered.blocked, covered.required, rows, cols);
          let removed = 0;
          for (let i = 0; i < covered.blocked.length; i += 1) if (covered.blocked[i]) removed += 1;
          if (!removed) continue;
          const score =
            removed + (Math.abs(dr) + Math.abs(dc)) * 0.45 + (Math.abs(offR) + Math.abs(offC)) * 0.25;
          found.push({ anchor, blocked: covered.blocked, score, removed });
        }
      }
    }
  }
  return found;
}

function choosePlacement(hole, options, rows, cols, key) {
  const snap = {
    r: hole.r,
    c: hole.c,
    rows: hole.rows,
    cols: hole.cols,
    refCols: hole.refCols,
    refRows: hole.refRows,
  };
  const ranked = options.slice().sort((a, b) => a.score - b.score);
  const room = ranked[0].removed + 3;
  const restore = () => {
    hole.r = snap.r;
    hole.c = snap.c;
    hole.rows = snap.rows;
    hole.cols = snap.cols;
    delete hole.mask;
    delete hole.fitR;
    delete hole.fitC;
    delete hole.fitRows;
    delete hole.fitCols;
    delete hole.drawScale;
    delete hole.drawOffR;
    delete hole.drawOffC;
    if (snap.refCols) {
      hole.refCols = snap.refCols;
      hole.refRows = snap.refRows;
    }
  };
  for (const option of ranked) {
    if (option.removed > room) break;
    restore();
    if (!commitInk(hole, option.anchor, option.blocked, rows, cols, 1)) continue;
    absorbStrays(hole, rows, cols);
    if (wordFits(key, rows, cols, hole)) return true;
  }
  restore();
  return commitInk(hole, ranked[0].anchor, ranked[0].blocked, rows, cols, 1);
}

/**
 * Tinta que el hueco recorta, y tinta que entra en la letra de una celda
 * que se conservó (el cuadrado de la letra más un cuarto de casilla).
 */
export function holeInkFaults(hole, drawing, rows, cols) {
  const packed = inkBits(drawing);
  const cell = phoneCell(rows, cols);
  const ref = hole?.refCols ? phoneCell(8, 8) : null;
  const slot = sceneSlot(hole, { here: cell, ref });
  const image = imageRect(slot, drawing, cell.cellW, cell.cellH);
  let clipped = 0;
  let touching = 0;
  if (!packed?.length) return { clipped, touching, slot, image };
  visitInk(packed, image, cell, (x0, x1, y0, y1, g) => {
    let clip = x0 < -1e-6 || y0 < -1e-6 || x1 > cols + 1e-6 || y1 > rows + 1e-6;
    const cHi = Math.floor(x1 - 1e-9);
    const rHi = Math.floor(y1 - 1e-9);
    for (let r = Math.floor(y0); r <= rHi; r += 1) {
      for (let c = Math.floor(x0); c <= cHi; c += 1) {
        if (r < 0 || c < 0 || r >= rows || c >= cols || !cellBlocked(hole, r, c)) clip = true;
      }
    }
    if (clip) clipped += 1;
    let touch = false;
    const gcLo = Math.floor(x0 - g.right) + 1;
    const gcHi = Math.ceil(x1 - g.left) - 1;
    const grLo = Math.floor(y0 - g.bottom) + 1;
    const grHi = Math.ceil(y1 - g.top) - 1;
    for (let r = grLo; r <= grHi; r += 1) {
      if (y1 <= r + g.top || y0 >= r + g.bottom) continue;
      for (let c = gcLo; c <= gcHi; c += 1) {
        if (x1 <= c + g.left || x0 >= c + g.right) continue;
        if (r < 0 || c < 0 || r >= rows || c >= cols) continue;
        if (!cellBlocked(hole, r, c)) touch = true;
      }
    }
    if (touch) touching += 1;
  });
  return { clipped, touching, slot, image };
}

/**
 * Una letra con un vecino libre, o ninguno, queda atrapada entre el dibujo y el
 * borde, o en un entrante. Pasa a ser hueco. Se repite hasta que la forma queda limpia.
 * Si el rectángulo crece, el dibujo sigue centrado en el hueco de antes.
 */
function absorbStrays(hole, rows, cols) {
  const blocked = Array.from({ length: rows }, () => Array(cols).fill(false));
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) blocked[r][c] = cellBlocked(hole, r, c);
  }
  const dirs = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];
  let guard = 0;
  while (guard < rows * cols) {
    guard += 1;
    const extra = [];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (blocked[r][c]) continue;
        let letters = 0;
        for (const [dr, dc] of dirs) {
          const rr = r + dr;
          const cc = c + dc;
          if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) continue;
          if (!blocked[rr][cc]) letters += 1;
        }
        if (letters <= 1) extra.push([r, c]);
      }
    }
    if (!extra.length) break;
    for (const [r, c] of extra) blocked[r][c] = true;
  }
  let minR = rows;
  let minC = cols;
  let maxR = -1;
  let maxC = -1;
  let count = 0;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (!blocked[r][c]) continue;
      count += 1;
      if (r < minR) minR = r;
      if (c < minC) minC = c;
      if (r > maxR) maxR = r;
      if (c > maxC) maxC = c;
    }
  }
  if (!count) return;
  const spanR = maxR - minR + 1;
  const spanC = maxC - minC + 1;
  const sameBox = minR === hole.r && minC === hole.c && spanR === hole.rows && spanC === hole.cols;
  if (!sameBox) {
    if (hole.fitRows == null) {
      hole.fitR = hole.r;
      hole.fitC = hole.c;
      hole.fitRows = hole.rows;
      hole.fitCols = hole.cols;
    }
    hole.r = minR;
    hole.c = minC;
    hole.rows = spanR;
    hole.cols = spanC;
  }
  if (count === spanR * spanC) {
    delete hole.mask;
    return;
  }
  const mask = [];
  for (let r = 0; r < spanR; r += 1) {
    for (let c = 0; c < spanC; c += 1) mask.push(blocked[minR + r][minC + c]);
  }
  hole.mask = mask;
}

function cellBlocked(hole, r, c) {
  if (r < hole.r || c < hole.c || r >= hole.r + hole.rows || c >= hole.c + hole.cols) return false;
  if (!hole.mask) return true;
  return Boolean(hole.mask[(r - hole.r) * hole.cols + (c - hole.c)]);
}
