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
const DILATE = 0.12;
// La tinta real (12 % de la celda) quita la letra. El margen dilatado solo
// la quita si ocupa bastante más que un roce, para no comerse el tallo.
const THRESH = 0.34;
const TOUCH = 0.12;
const STEPS = 4;
const TINY_CELLS = 0.12;
const TINY_SHARE = 0.015;
const inkModels = new WeakMap();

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
    const placed = inkModel(drawing) ? placeInk(hole, drawing, rows, cols) : null;
    if (!placed) {
      const fills = !base || (Math.abs(viewC - spanC) < 0.05 && Math.abs(viewR - spanR) < 0.05);
      const mask = fills ? maskFor(drawing, spanR, spanC) : maskForPlaced(drawing, spanR, spanC, viewR, viewC);
      if (mask) hole.mask = mask;
    }
  }
  absorbStrays(hole, rows, cols);
  return hole;
}

/** Lienzo del dibujo: el hueco de referencia, y en tableros grandes la vista que cabe igual que en 8×8. */
function viewOf(slot, hole, gridRows, gridCols, drawScale) {
  let c = slot.c;
  let r = slot.r;
  let w = slot.cols;
  let h = slot.rows;
  if (hole.refCols && hole.refRows) {
    const scale = Math.max(gridRows, gridCols) / 8;
    const viewW = Math.min(w, hole.refCols * scale);
    const viewH = Math.min(h, hole.refRows * scale);
    c += (w - viewW) / 2;
    r += (h - viewH) / 2;
    w = viewW;
    h = viewH;
  }
  if (drawScale > 1) {
    c -= (w * (drawScale - 1)) / 2;
    r -= (h * (drawScale - 1)) / 2;
    w *= drawScale;
    h *= drawScale;
  }
  return { c, r, cols: w, rows: h };
}

function contentOf(slot, aspect) {
  const pad = 0.05 * Math.min(slot.cols, slot.rows);
  const boxW = Math.max(0.05, slot.cols - pad * 2);
  const boxH = Math.max(0.05, slot.rows - pad * 2);
  let w = boxW;
  let h = w / aspect;
  if (h > boxH) {
    h = boxH;
    w = h * aspect;
  }
  return { x: slot.c + (slot.cols - w) / 2, y: slot.r + (slot.rows - h) / 2, w, h };
}

function onBoard(slot, rows, cols) {
  return slot.r >= -0.02 && slot.c >= -0.02 && slot.r + slot.rows <= rows + 0.02 && slot.c + slot.cols <= cols + 0.02;
}

function inkModel(drawing) {
  const cached = inkModels.get(drawing);
  if (cached) return cached;
  const bits = drawing?.ink;
  if (!bits || bits.length !== INK * INK) return null;
  const grid = new Uint8Array(INK * INK);
  for (let i = 0; i < bits.length; i += 1) grid[i] = bits[i] === "1" ? 1 : 0;
  const labels = new Int32Array(INK * INK);
  const counts = [];
  const stack = [];
  for (let y = 0; y < INK; y += 1) {
    for (let x = 0; x < INK; x += 1) {
      const start = y * INK + x;
      if (!grid[start] || labels[start]) continue;
      const id = counts.length + 1;
      let count = 0;
      stack.push(start);
      labels[start] = id;
      while (stack.length) {
        const idx = stack.pop();
        count += 1;
        const cx = idx % INK;
        const cy = (idx / INK) | 0;
        for (let dy = -1; dy <= 1; dy += 1) {
          const ny = cy + dy;
          if (ny < 0 || ny >= INK) continue;
          for (let dx = -1; dx <= 1; dx += 1) {
            if (!dx && !dy) continue;
            const nx = cx + dx;
            if (nx < 0 || nx >= INK) continue;
            const next = ny * INK + nx;
            if (grid[next] && !labels[next]) {
              labels[next] = id;
              stack.push(next);
            }
          }
        }
      }
      counts.push(count);
    }
  }
  const model = { grid, labels, counts, dilated: new Map() };
  inkModels.set(drawing, model);
  return model;
}

function inkPair(model, imgW, imgH) {
  const key = `${imgW.toFixed(3)}x${imgH.toFixed(3)}`;
  const cached = model.dilated.get(key);
  if (cached) return cached;
  const src = new Uint8Array(INK * INK);
  let main = 0;
  for (const count of model.counts) if (count > main) main = count;
  const cellArea = (imgW * imgH) / (INK * INK);
  const drop = new Uint8Array(model.counts.length + 1);
  for (let i = 0; i < model.counts.length; i += 1) {
    const area = model.counts[i] * cellArea;
    if (area < TINY_CELLS && model.counts[i] < main * TINY_SHARE) drop[i + 1] = 1;
  }
  for (let i = 0; i < src.length; i += 1) {
    if (model.grid[i] && !drop[model.labels[i]]) src[i] = 1;
  }
  const radX = Math.max(0.75, (DILATE / Math.max(0.2, imgW)) * INK);
  const radY = Math.max(0.75, (DILATE / Math.max(0.2, imgH)) * INK);
  const dst = new Uint8Array(INK * INK);
  const rx = Math.ceil(radX);
  const ry = Math.ceil(radY);
  for (let y = 0; y < INK; y += 1) {
    for (let x = 0; x < INK; x += 1) {
      if (!src[y * INK + x]) continue;
      const y0 = Math.max(0, y - ry);
      const y1 = Math.min(INK - 1, y + ry);
      const x0 = Math.max(0, x - rx);
      const x1 = Math.min(INK - 1, x + rx);
      for (let yy = y0; yy <= y1; yy += 1) {
        const dy = (yy - y) / radY;
        const dy2 = dy * dy;
        const row = yy * INK;
        for (let xx = x0; xx <= x1; xx += 1) {
          const dx = (xx - x) / radX;
          if (dx * dx + dy2 <= 1) dst[row + xx] = 1;
        }
      }
    }
  }
  const pair = { raw: src, dilated: dst };
  model.dilated.set(key, pair);
  return pair;
}

function sampleCell(image, pair, r, c) {
  let dilated = 0;
  let raw = 0;
  const n = STEPS * STEPS;
  for (let sy = 0; sy < STEPS; sy += 1) {
    const y = r + (sy + 0.5) / STEPS;
    const v = (y - image.y) / image.h;
    for (let sx = 0; sx < STEPS; sx += 1) {
      const x = c + (sx + 0.5) / STEPS;
      const u = (x - image.x) / image.w;
      if (u < 0 || v < 0 || u >= 1 || v >= 1) continue;
      const bit = Math.min(INK - 1, (v * INK) | 0) * INK + Math.min(INK - 1, (u * INK) | 0);
      if (pair.dilated[bit]) dilated += 1;
      if (pair.raw[bit]) raw += 1;
    }
  }
  return { dilated: dilated / n, raw: raw / n };
}

function mirrorIndex(index, origin, span) {
  const center = origin + span / 2;
  return Math.floor(center - (index + 0.5 - center));
}

function symmetryOf(rawMap, rows, cols, slot) {
  const r0 = Math.max(0, Math.floor(slot.r));
  const r1 = Math.min(rows - 1, Math.ceil(slot.r + slot.rows) - 1);
  const c0 = Math.max(0, Math.floor(slot.c));
  const c1 = Math.min(cols - 1, Math.ceil(slot.c + slot.cols) - 1);
  let hDiff = 0;
  let vDiff = 0;
  let hn = 0;
  let vn = 0;
  for (let r = r0; r <= r1; r += 1) {
    for (let c = c0; c <= c1; c += 1) {
      const here = rawMap[r * cols + c];
      const mc = mirrorIndex(c, slot.c, slot.cols);
      if (mc >= 0 && mc < cols && mc !== c) {
        hDiff += Math.abs(here - rawMap[r * cols + mc]);
        hn += 1;
      }
      const mr = mirrorIndex(r, slot.r, slot.rows);
      if (mr >= 0 && mr < rows && mr !== r) {
        vDiff += Math.abs(here - rawMap[mr * cols + c]);
        vn += 1;
      }
    }
  }
  return { h: hn > 0 && hDiff / hn < 0.08, v: vn > 0 && vDiff / vn < 0.08 };
}

function applySymmetry(blocked, rawMap, rows, cols, slot, axes) {
  if (!axes.h && !axes.v) return;
  const extra = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (!blocked[r * cols + c]) continue;
      if (axes.h) {
        const mc = mirrorIndex(c, slot.c, slot.cols);
        if (mc >= 0 && mc < cols && rawMap[r * cols + mc] >= TOUCH) extra.push(r * cols + mc);
      }
      if (axes.v) {
        const mr = mirrorIndex(r, slot.r, slot.rows);
        if (mr >= 0 && mr < rows && rawMap[mr * cols + c] >= TOUCH) extra.push(mr * cols + c);
      }
    }
  }
  for (const index of extra) blocked[index] = 1;
}

function tidyHole(blocked, rawMap, rows, cols) {
  const dirs = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];
  const neighbors = (r, c) => {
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
        if (!blocked[r * cols + c]) continue;
        if (neighbors(r, c) <= 1 && rawMap[r * cols + c] < TOUCH) drop.push(r * cols + c);
      }
    }
    if (!drop.length) break;
    for (const index of drop) blocked[index] = 0;
  }
  const fill = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (blocked[r * cols + c]) continue;
      if (neighbors(r, c) >= 3) fill.push(r * cols + c);
    }
  }
  for (const index of fill) blocked[index] = 1;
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
 * Quita solo las celdas que pisa la silueta (línea + zonas), con un margen
 * pequeño. Las esquinas vacías del rectángulo conservan la letra. El lienzo
 * no encoge: como mucho se desplaza una celda o crece un poco.
 */
function placeInk(hole, drawing, rows, cols) {
  const model = inkModel(drawing);
  if (!model) return false;
  const aspect = drawing.width / Math.max(1, drawing.height);
  const baseSlot = { r: hole.r, c: hole.c, rows: hole.rows, cols: hole.cols };
  const shifts = [-1, 0, 1];
  const offsets = [-0.33, 0, 0.33];
  const scales = [1, 1.1];

  const measure = (dr, dc, offR, offC, scale) => {
    const refSlot = {
      r: baseSlot.r + dr + offR,
      c: baseSlot.c + dc + offC,
      rows: baseSlot.rows,
      cols: baseSlot.cols,
    };
    if (!onBoard(refSlot, rows, cols)) return null;
    const view = viewOf(refSlot, hole, rows, cols, scale);
    if (!onBoard(view, rows, cols)) return null;
    const image = contentOf(view, aspect);
    const pair = inkPair(model, image.w, image.h);
    const rawMap = new Float32Array(rows * cols);
    const blocked = new Uint8Array(rows * cols);
    const margin = DILATE + 0.08;
    const r0 = Math.max(0, Math.floor(image.y - margin));
    const r1 = Math.min(rows - 1, Math.ceil(image.y + image.h + margin) - 1);
    const c0 = Math.max(0, Math.floor(image.x - margin));
    const c1 = Math.min(cols - 1, Math.ceil(image.x + image.w + margin) - 1);
    let wasted = 0;
    let onInk = 0;
    let removed = 0;
    for (let r = r0; r <= r1; r += 1) {
      for (let c = c0; c <= c1; c += 1) {
        if (r + 1 <= view.r || r >= view.r + view.rows || c + 1 <= view.c || c >= view.c + view.cols) continue;
        const sample = sampleCell(image, pair, r, c);
        rawMap[r * cols + c] = sample.raw;
        const clear = sample.raw >= TOUCH || sample.dilated >= THRESH;
        if (clear) {
          blocked[r * cols + c] = 1;
          removed += 1;
          if (sample.raw < 0.04) wasted += 1;
        }
      }
    }
    const score =
      onInk * 50 +
      wasted * 5 +
      removed * 0.15 +
      (Math.abs(dr) + Math.abs(dc)) * 0.45 +
      (Math.abs(offR) + Math.abs(offC)) * 0.3 +
      (scale - 1) * 6;
    return { refSlot, view, rawMap, blocked, wasted, onInk, removed, score, scale };
  };

  const baseline = measure(0, 0, 0, 0, 1);
  if (!baseline || !baseline.removed) return false;
  let best = baseline;
  if (baseline.wasted >= 2 || baseline.onInk > 0) {
    for (const scale of scales) {
      for (const dr of shifts) {
        for (const dc of shifts) {
          for (const offR of offsets) {
            for (const offC of offsets) {
              if (!dr && !dc && !offR && !offC && scale === 1) continue;
              const candidate = measure(dr, dc, offR, offC, scale);
              if (!candidate || !candidate.removed) continue;
              const worth =
                (candidate.onInk < best.onInk && candidate.wasted <= best.wasted + 1) ||
                (candidate.wasted <= best.wasted - 2 && candidate.onInk <= best.onInk);
              if (worth && candidate.score < best.score) best = candidate;
            }
          }
        }
      }
    }
  }
  applySymmetry(best.blocked, best.rawMap, rows, cols, best.view, symmetryOf(best.rawMap, rows, cols, best.view));
  tidyHole(best.blocked, best.rawMap, rows, cols);
  return commitInk(hole, best.refSlot, best.blocked, rows, cols, best.scale);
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
