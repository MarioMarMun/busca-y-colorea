import { DRAWINGS } from "./drawings-manifest.js";
import { cellInHole, generateWordSearch } from "./generator.js";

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
// La letra se queda solo si su cuadrado queda a 4 px de la tinta.
const GLYPH_MARGIN = 0.07;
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
const INK_BLOCK = 4;
const inkModels = new WeakMap();
const rasterKey = new WeakMap();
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

/** El lienzo es transparente: recortarlo cortaría tinta que cae junto a una letra. */
export function holeClipPath() {
  return "";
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

function layoutToken(layout) {
  if (!layout?.cell) return "phone";
  const { cell } = layout;
  const ref = layout.ref;
  const dpr = layout.dpr || PHONE_DPR;
  const here = `${cell.cellW.toFixed(2)}x${cell.cellH.toFixed(2)}`;
  const origin = ref ? `${ref.cellW.toFixed(2)}x${ref.cellH.toFixed(2)}` : "0";
  return `${here}@${dpr}/${origin}`;
}

/** Hueco para esta cuadrícula. `layout` es la casilla real del dispositivo. */
export function holeForGrid(rows, cols, key = "", layout = null, puzzleWord = "") {
  const sought = puzzleWord || key;
  const cacheKey = `${rows}x${cols}:${key || ""}:${sought}:${layoutToken(layout)}`;
  if (holeCache.has(cacheKey)) return holeCache.get(cacheKey);
  const hole = buildHole(rows, cols, key, layout, sought);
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

function blankHole(rows, cols, key = "") {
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
  return { hole, drawing, base, viewC, viewR, spanC, spanR };
}

function buildHole(rows, cols, key = "", layout = null, sought = "") {
  const blank = blankHole(rows, cols, key);
  if (!blank) return null;
  const { hole, drawing, base, viewC, viewR, spanC, spanR } = blank;
  const word = sought || key;
  if (drawing) {
    const options = inkBits(drawing)?.length ? inkPlacements(hole, drawing, rows, cols, layout, word) : [];
    const placed = options.length ? choosePlacement(hole, options, rows, cols, word) : null;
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
  const cssW = Math.max(1, Math.round(slot.cols * cellW));
  const cssH = Math.max(1, Math.round(slot.rows * cellH));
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

/** Margen de la letra, en píxeles CSS: un 7 % del ancho de la casilla, igual en alto. */
export function glyphMarginPx(cellW) {
  return GLYPH_MARGIN * cellW;
}

function glyphPad(cellW, cellH) {
  const side = Math.min(cellW, cellH);
  const margin = glyphMarginPx(cellW);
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
  const fromFile = inkFromFiles(drawing);
  if (fromFile?.length) {
    inkModels.set(drawing, fromFile);
    return fromFile;
  }
  return packCoarse(drawing);
}

function readU32(bytes, offset) {
  return ((bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3]) >>> 0;
}

function pngParts(bytes) {
  let offset = 8;
  let width = 0;
  let height = 0;
  let color = -1;
  const parts = [];
  while (offset + 8 <= bytes.length) {
    const length = readU32(bytes, offset);
    const type = String.fromCharCode(bytes[offset + 4], bytes[offset + 5], bytes[offset + 6], bytes[offset + 7]);
    const data = bytes.subarray(offset + 8, offset + 8 + length);
    if (type === "IHDR") {
      width = readU32(data, 0);
      height = readU32(data, 4);
      color = data[9];
    } else if (type === "IDAT") parts.push(data);
    else if (type === "IEND") break;
    offset += 12 + length;
  }
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const idat = new Uint8Array(total);
  let at = 0;
  for (const part of parts) {
    idat.set(part, at);
    at += part.length;
  }
  return { width, height, color, idat };
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function unfilter(inflated, width, height, channels) {
  const stride = width * channels;
  const raw = new Uint8Array(height * stride);
  let src = 0;
  for (let y = 0; y < height; y += 1) {
    const filter = inflated[src];
    src += 1;
    const row = y * stride;
    const prev = row - stride;
    for (let i = 0; i < stride; i += 1) {
      const x = inflated[src + i];
      const a = i >= channels ? raw[row + i - channels] : 0;
      const b = y > 0 ? raw[prev + i] : 0;
      const c = y > 0 && i >= channels ? raw[prev + i - channels] : 0;
      let value = x;
      if (filter === 1) value = (x + a) & 255;
      else if (filter === 2) value = (x + b) & 255;
      else if (filter === 3) value = (x + ((a + b) >> 1)) & 255;
      else if (filter === 4) value = (x + paeth(a, b, c)) & 255;
      raw[row + i] = value;
    }
    src += stride;
  }
  return raw;
}

function inflateSync(bytes) {
  const zlib = globalThis.process?.getBuiltinModule?.("node:zlib");
  if (!zlib) return null;
  return zlib.inflateSync(bytes);
}

function tightInk(lineRaw, zoneRaw, width, height) {
  const rects = [];
  for (let y0 = 0; y0 < height; y0 += INK_BLOCK) {
    const y1 = Math.min(height, y0 + INK_BLOCK);
    for (let x0 = 0; x0 < width; x0 += INK_BLOCK) {
      const x1 = Math.min(width, x0 + INK_BLOCK);
      let minX = INK_BLOCK;
      let minY = INK_BLOCK;
      let maxX = -1;
      let maxY = -1;
      for (let y = y0; y < y1; y += 1) {
        const row = y * width;
        for (let x = x0; x < x1; x += 1) {
          if (!(lineRaw[(row + x) * 4 + 3] > 16 || zoneRaw[row + x] > 0)) continue;
          const lx = x - x0;
          const ly = y - y0;
          if (lx < minX) minX = lx;
          if (ly < minY) minY = ly;
          if (lx > maxX) maxX = lx;
          if (ly > maxY) maxY = ly;
        }
      }
      if (maxX < 0) continue;
      rects.push((x0 + minX) / width, (x0 + maxX + 1) / width, (y0 + minY) / height, (y0 + maxY + 1) / height);
    }
  }
  return Float32Array.from(rects);
}

function packDecoded(lineBytes, zoneBytes, lineInflated, zoneInflated) {
  const line = pngParts(lineBytes);
  const zone = pngParts(zoneBytes);
  if (!line.width || line.color !== 6 || zone.color !== 0 || zone.width !== line.width || zone.height !== line.height) {
    return null;
  }
  const lineRaw = unfilter(lineInflated, line.width, line.height, 4);
  const zoneRaw = unfilter(zoneInflated, zone.width, zone.height, 1);
  const packed = tightInk(lineRaw, zoneRaw, line.width, line.height);
  return packed.length ? packed : null;
}

function inkFromFiles(drawing) {
  const fs = globalThis.process?.getBuiltinModule?.("node:fs");
  const path = globalThis.process?.getBuiltinModule?.("node:path");
  if (!fs || !path || !drawing?.image) return null;
  try {
    const root = path.join(globalThis.process.cwd(), "public");
    const lineBytes = fs.readFileSync(path.join(root, drawing.image));
    const zoneBytes = fs.readFileSync(path.join(root, drawing.zones));
    const line = pngParts(lineBytes);
    const zone = pngParts(zoneBytes);
    return packDecoded(lineBytes, zoneBytes, inflateSync(line.idat), inflateSync(zone.idat));
  } catch {
    return null;
  }
}

function packCoarse(drawing) {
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
  return packed;
}

function loadImage(file) {
  const base = import.meta.env?.BASE_URL ?? "./";
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(file));
    image.src = `${base}${file}`;
  });
}

function phoneCanvasSize(slot, cell, dpr = PHONE_DPR) {
  const cssW = Math.max(1, Math.round(slot.cols * cell.cellW));
  const cssH = Math.max(1, Math.round(slot.rows * cell.cellH));
  let canvasW = Math.max(1, Math.round(cssW * dpr));
  let canvasH = Math.max(1, Math.round(cssH * dpr));
  const edge = Math.max(canvasW, canvasH);
  if (edge > 3072) {
    const fit = 3072 / edge;
    canvasW = Math.max(1, Math.round(canvasW * fit));
    canvasH = Math.max(1, Math.round(canvasH * fit));
  }
  return { canvasW, canvasH };
}

/** Tinta tal como la suaviza esta pantalla, en coordenadas 0–1 del dibujo. */
async function rasterPhone(drawing, rows, cols, layout = null) {
  const blank = blankHole(rows, cols, drawing.word || "");
  if (!blank?.hole || typeof document === "undefined") return null;
  const cell = layout?.cell || phoneCell(rows, cols);
  const ref = blank.hole.refCols ? layout?.ref || phoneCell(8, 8) : null;
  const dpr = layout?.dpr || PHONE_DPR;
  const slot = sceneSlot(blank.hole, { here: cell, ref });
  const { canvasW, canvasH } = phoneCanvasSize(slot, cell, dpr);
  const [lineImg, zoneImg] = await Promise.all([loadImage(drawing.image), loadImage(drawing.zones)]);
  const canvas = document.createElement("canvas");
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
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
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(lineImg, x, y, width, height);
  const lineData = ctx.getImageData(0, 0, canvasW, canvasH).data;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvasW, canvasH);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(zoneImg, x, y, width, height);
  const zoneData = ctx.getImageData(0, 0, canvasW, canvasH).data;
  const rects = [];
  const epsU = 1e-6;
  const epsV = 1e-6;
  const y1 = y + height;
  const x1 = x + width;
  const yStart = Math.max(0, Math.floor(y));
  const yEnd = Math.min(canvasH, Math.ceil(y1));
  const xStart = Math.max(0, Math.floor(x));
  const xEnd = Math.min(canvasW, Math.ceil(x1));
  for (let yy = yStart; yy < yEnd; yy += 1) {
    if (yy + 0.5 < y || yy + 0.5 >= y1) continue;
    let run = -1;
    for (let xx = xStart; xx <= xEnd; xx += 1) {
      const inside = xx < xEnd && xx + 0.5 >= x && xx + 0.5 < x1;
      let ink = false;
      if (inside) {
        const index = (yy * canvasW + xx) * 4;
        ink = lineData[index + 3] > 16 || zoneData[index] > 0;
      }
      if (ink && run < 0) run = xx;
      if (!ink && run >= 0) {
        const v = (yy + 0.5 - y) / height;
        rects.push((run + 0.5 - x) / width - epsU, (xx - 1 + 0.5 - x) / width + epsU, v - epsV, v + epsV);
        run = -1;
      }
    }
  }
  return rects.length ? Float32Array.from(rects) : null;
}

/** Carga la tinta como la pinta el teléfono, antes de decidir qué letras se van. */
export async function prepareInk(drawing, rows, cols, word = "", layout = null) {
  if (!drawing || typeof document === "undefined") return;
  const key = `${cols}x${rows}:${layoutToken(layout)}`;
  if (rasterKey.get(drawing) === key && inkModels.has(drawing)) return;
  try {
    const packed = await rasterPhone({ ...drawing, word }, rows, cols, layout);
    if (!packed) return;
    inkModels.set(drawing, packed);
    rasterKey.set(drawing, key);
    const prefix = `${rows}x${cols}:${word || ""}`;
    for (const cacheKey of holeCache.keys()) {
      if (cacheKey.startsWith(prefix)) holeCache.delete(cacheKey);
    }
  } catch (error) {
    console.error(error);
  }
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

function hitsRect(x0, x1, y0, y1, left, right, top, bottom) {
  return x0 < right && x1 > left && y0 < bottom && y1 > top;
}

/** Hueco entre la letra y la tinta, en píxeles CSS. Por debajo de esto la letra se quita. */
const GAP_PX = 4;
/** Una celda quitada tiene que llevar tinta de verdad en la letra, no un pico suelto. */
const MIN_COVER = 0.02;
/** Tinta mínima, en px² CSS, para que un trazo junto a la letra cuente. */
const GRAZE_PX2 = 20;

function glyphFrac(cell) {
  const side = Math.min(cell.cellW, cell.cellH);
  const left = (cell.cellW - side) / 2;
  const top = (cell.cellH - side) / 2;
  return {
    left: left / cell.cellW,
    top: top / cell.cellH,
    right: (left + side) / cell.cellW,
    bottom: (top + side) / cell.cellH,
  };
}

function overlapArea(ax0, ax1, ay0, ay1, bx0, bx1, by0, by1) {
  const w = Math.min(ax1, bx1) - Math.max(ax0, bx0);
  const h = Math.min(ay1, by1) - Math.max(ay0, by0);
  return w > 0 && h > 0 ? w * h : 0;
}

function rectDistPx(x0, x1, y0, y1, left, right, top, bottom, cellW, cellH) {
  const dx = x1 <= left ? left - x1 : x0 >= right ? x0 - right : 0;
  const dy = y1 <= top ? top - y1 : y0 >= bottom ? y0 - bottom : 0;
  if (dx === 0 && dy === 0) {
    const penX = Math.min(x1 - left, right - x0) * cellW;
    const penY = Math.min(y1 - top, bottom - y0) * cellH;
    return -Math.min(penX, penY);
  }
  return Math.hypot(dx * cellW, dy * cellH);
}

/** Cobertura de la letra, distancia en px CSS y tinta dentro del margen. */
function measureInk(packed, image, rows, cols, cell) {
  const g = glyphFrac(cell);
  const glyphArea = (g.right - g.left) * (g.bottom - g.top);
  const cover = new Float64Array(rows * cols);
  const dist = new Float64Array(rows * cols);
  const near = new Float64Array(rows * cols);
  const cellDist = new Float64Array(rows * cols);
  dist.fill(1e9);
  cellDist.fill(1e9);
  const gapC = GAP_PX / cell.cellW;
  const gapR = GAP_PX / cell.cellH;
  const cellPx = cell.cellW * cell.cellH;
  const ox = image.x;
  const oy = image.y;
  const iw = image.w;
  const ih = image.h;
  for (let i = 0; i < packed.length; i += 4) {
    const x0 = ox + packed[i] * iw;
    const x1 = ox + packed[i + 1] * iw;
    const y0 = oy + packed[i + 2] * ih;
    const y1 = oy + packed[i + 3] * ih;
    const c0 = Math.max(0, Math.floor(x0 - 1 - gapC));
    const c1 = Math.min(cols - 1, Math.floor((x1 + gapC) - 1e-9));
    const r0 = Math.max(0, Math.floor(y0 - 1 - gapR));
    const r1 = Math.min(rows - 1, Math.floor((y1 + gapR) - 1e-9));
    for (let r = r0; r <= r1; r += 1) {
      const top = r + g.top;
      const bottom = r + g.bottom;
      for (let c = c0; c <= c1; c += 1) {
        const left = c + g.left;
        const right = c + g.right;
        const index = r * cols + c;
        const hit = overlapArea(x0, x1, y0, y1, left, right, top, bottom);
        if (hit > 0) cover[index] += hit;
        const gapHit = overlapArea(x0, x1, y0, y1, left - gapC, right + gapC, top - gapR, bottom + gapR);
        if (gapHit > 0) near[index] += gapHit * cellPx;
        const d = rectDistPx(x0, x1, y0, y1, left, right, top, bottom, cell.cellW, cell.cellH);
        if (d < dist[index]) dist[index] = d;
        const box = rectDistPx(x0, x1, y0, y1, c, c + 1, r, r + 1, cell.cellW, cell.cellH);
        if (box < cellDist[index]) cellDist[index] = box;
      }
    }
  }
  if (glyphArea > 0) {
    for (let i = 0; i < cover.length; i += 1) cover[i] /= glyphArea;
  }
  return { cover, dist, near, cellDist };
}

function maskSurrounded(blocked, r, c, rows, cols) {
  for (const [dr, dc] of NEIGHBORS) {
    const rr = r + dr;
    const cc = c + dc;
    if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) return false;
    if (!blocked[rr * cols + cc]) return false;
  }
  return true;
}

/**
 * La letra se va si la tinta le entra, si la cubre de verdad, o si un trazo
 * queda a menos de 4 px. Un pico suelto no abre un hueco: esa casilla vuelve,
 * salvo que haga falta para el aire o que esté rodeada por los cuatro lados.
 */
export function decideCellMask(rows, cols, cover, dist, near) {
  const blocked = new Uint8Array(rows * cols);
  for (let i = 0; i < blocked.length; i += 1) {
    const overlap = dist[i] < 0;
    const meaningful = cover[i] >= MIN_COVER;
    const close = dist[i] < GAP_PX && near[i] >= GRAZE_PX2;
    if (overlap || meaningful || close) blocked[i] = 1;
  }
  isolateLetters(blocked, rows, cols);
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const index = r * cols + c;
      if (!blocked[index]) continue;
      if (cover[index] >= MIN_COVER) continue;
      if (dist[index] < 0) continue;
      if (dist[index] < GAP_PX && near[index] >= GRAZE_PX2) continue;
      if (maskSurrounded(blocked, r, c, rows, cols)) continue;
      blocked[index] = 0;
    }
  }
  return blocked;
}

function inkClipped(packed, image, slot, rows, cols) {
  let clipped = 0;
  for (let i = 0; i < packed.length; i += 4) {
    const x0 = image.x + packed[i] * image.w;
    const x1 = image.x + packed[i + 1] * image.w;
    const y0 = image.y + packed[i + 2] * image.h;
    const y1 = image.y + packed[i + 3] * image.h;
    const offSlot =
      x0 < slot.c - 1e-4 || y0 < slot.r - 1e-4 || x1 > slot.c + slot.cols + 1e-4 || y1 > slot.r + slot.rows + 1e-4;
    const offBoard = x0 < -1e-4 || y0 < -1e-4 || x1 > cols + 1e-4 || y1 > rows + 1e-4;
    if (offSlot || offBoard) clipped += 1;
  }
  return clipped;
}

function onBoard(slot, rows, cols) {
  return slot.r >= -0.02 && slot.c >= -0.02 && slot.r + slot.rows <= rows + 0.02 && slot.c + slot.cols <= cols + 0.02;
}

const NEIGHBORS = [
  [0, 1],
  [0, -1],
  [1, 0],
  [-1, 0],
];

/**
 * La única letra que se quita sin tinta es una sola, rodeada de hueco por
 * los cuatro lados. El borde no cuenta: ahí la letra se queda.
 */
function isolateLetters(blocked, rows, cols) {
  let guard = 0;
  while (guard < rows * cols) {
    guard += 1;
    const extra = [];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (blocked[r * cols + c]) continue;
        let holes = 0;
        for (const [dr, dc] of NEIGHBORS) {
          const rr = r + dr;
          const cc = c + dc;
          if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) {
            holes = -1;
            break;
          }
          if (blocked[rr * cols + cc]) holes += 1;
        }
        if (holes === 4) extra.push(r * cols + c);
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
 * Busca sitio y escala (nunca más pequeña) para que cada letra quitada lleve
 * tinta de verdad y las que se quedan queden a 4 px del dibujo. Recortar no vale.
 */
function inkPlacements(hole, drawing, rows, cols, layout = null, key = "") {
  const packed = inkBits(drawing);
  if (!packed?.length) return [];
  const cell = layout?.cell || phoneCell(rows, cols);
  const ref = hole.refCols ? layout?.ref || phoneCell(8, 8) : null;
  const dpr = layout?.dpr || PHONE_DPR;
  const tight = key.length > 0 && key.length >= Math.max(rows, cols) - 1;
  const base = { r: hole.r, c: hole.c, rows: hole.rows, cols: hole.cols };
  const shifts = [-1, 0, 1];
  const offsets = [-0.4, -0.2, 0, 0.2, 0.4];
  const found = [];
  const consider = (scale) => {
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
                drawScale: scale > 1 ? scale : undefined,
              },
              { here: cell, ref },
            );
            if (!onBoard(view, rows, cols)) continue;
            const image = imageRect(view, drawing, cell.cellW, cell.cellH, dpr);
            if (inkClipped(packed, image, view, rows, cols)) continue;
            const measured = measureInk(packed, image, rows, cols, cell);
            const blocked = decideCellMask(rows, cols, measured.cover, measured.dist, measured.near);
            let removed = 0;
            let emptyish = 0;
            let crowded = 0;
            let overlap = 0;
            let beside = 0;
            let minR = rows;
            let minC = cols;
            let maxR = -1;
            let maxC = -1;
            for (let r = 0; r < rows; r += 1) {
              for (let c = 0; c < cols; c += 1) {
                const index = r * cols + c;
                if (blocked[index]) {
                  removed += 1;
                  if (r < minR) minR = r;
                  if (c < minC) minC = c;
                  if (r > maxR) maxR = r;
                  if (c > maxC) maxC = c;
                  if (measured.cover[index] < MIN_COVER && !maskSurrounded(blocked, r, c, rows, cols)) emptyish += 1;
                } else if (measured.dist[index] < 0) overlap += 1;
                else if (measured.dist[index] < GAP_PX && measured.near[index] >= GRAZE_PX2) crowded += 1;
                else if (measured.cellDist[index] < GAP_PX) beside += 1;
              }
            }
            if (!removed) continue;
            const span = tight ? (maxR - minR + 1 + maxC - minC + 1) * 500 : 0;
            const score =
              overlap * 100000 +
              crowded * 8000 +
              emptyish * 2500 +
              beside * 700 +
              span +
              removed * 12 +
              (scale - 1) * 6000 +
              (Math.abs(dr) + Math.abs(dc)) * 0.45 +
              (Math.abs(offR) + Math.abs(offC)) * 0.25;
            found.push({ anchor, blocked, score, removed, scale, emptyish, crowded, overlap, beside });
          }
        }
      }
    }
  };
  const ranked = () => found.reduce((pick, item) => (!pick || item.score < pick.score ? item : pick), null);
  consider(1);
  let best = ranked();
  if (!best || best.emptyish || best.crowded || best.overlap) {
    consider(1.06);
    consider(1.1);
    best = ranked();
  }
  if (best && (best.emptyish || best.crowded || best.overlap || tight)) {
    const fine = [-0.48, -0.32, -0.16, -0.08, 0, 0.08, 0.16, 0.32, 0.48];
    for (const scale of [1, best.scale, 1.1]) {
      for (const dr of fine) {
        for (const dc of fine) {
          if (!dr && !dc) continue;
          const anchor = {
            r: best.anchor.r + dr,
            c: best.anchor.c + dc,
            rows: best.anchor.rows,
            cols: best.anchor.cols,
          };
          if (Math.abs(anchor.r - base.r) > 1.5 || Math.abs(anchor.c - base.c) > 1.5) continue;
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
              drawScale: scale > 1 ? scale : undefined,
            },
            { here: cell, ref },
          );
          if (!onBoard(view, rows, cols)) continue;
          const image = imageRect(view, drawing, cell.cellW, cell.cellH, dpr);
          if (inkClipped(packed, image, view, rows, cols)) continue;
          const measured = measureInk(packed, image, rows, cols, cell);
          const blocked = decideCellMask(rows, cols, measured.cover, measured.dist, measured.near);
          let removed = 0;
          let emptyish = 0;
          let crowded = 0;
          let overlap = 0;
          let beside = 0;
          let minR = rows;
          let minC = cols;
          let maxR = -1;
          let maxC = -1;
          for (let r = 0; r < rows; r += 1) {
            for (let c = 0; c < cols; c += 1) {
              const index = r * cols + c;
              if (blocked[index]) {
                removed += 1;
                if (r < minR) minR = r;
                if (c < minC) minC = c;
                if (r > maxR) maxR = r;
                if (c > maxC) maxC = c;
                if (measured.cover[index] < MIN_COVER && !maskSurrounded(blocked, r, c, rows, cols)) emptyish += 1;
              } else if (measured.dist[index] < 0) overlap += 1;
              else if (measured.dist[index] < GAP_PX && measured.near[index] >= GRAZE_PX2) crowded += 1;
              else if (measured.cellDist[index] < GAP_PX) beside += 1;
            }
          }
          if (!removed) continue;
          const span = tight ? (maxR - minR + 1 + maxC - minC + 1) * 500 : 0;
          const score =
            overlap * 100000 +
            crowded * 8000 +
            emptyish * 2500 +
            beside * 700 +
            span +
            removed * 12 +
            (scale - 1) * 6000 +
            (Math.abs(anchor.r - base.r) + Math.abs(anchor.c - base.c)) * 0.45;
          found.push({ anchor, blocked, score, removed, scale, emptyish, crowded, overlap, beside });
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
  const clear = ranked.filter((option) => !option.emptyish && !option.crowded && !option.overlap);
  const tries = (clear.length ? clear : ranked).slice(0, 24);
  for (const option of tries) {
    restore();
    if (!commitInk(hole, option.anchor, option.blocked, rows, cols, option.scale)) continue;
    absorbStrays(hole, rows, cols);
    if (wordFits(key, rows, cols, hole)) return true;
  }
  restore();
  return commitInk(hole, ranked[0].anchor, ranked[0].blocked, rows, cols, ranked[0].scale);
}

function cellLabel(r, c) {
  return `${String.fromCharCode(97 + c)}${r + 1}`;
}

function fourAround(hole, r, c, rows, cols) {
  for (const [dr, dc] of NEIGHBORS) {
    const rr = r + dr;
    const cc = c + dc;
    if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) return false;
    if (!cellBlocked(hole, rr, cc)) return false;
  }
  return true;
}

/**
 * Tinta fuera del lienzo, tinta sobre una letra que se conservó, letras a
 * menos de 4 px, y celdas quitadas casi vacías (salvo la rodeada por los cuatro lados).
 */
export function holeInkFaults(hole, drawing, rows, cols, cell = phoneCell(rows, cols), refCell = null, dpr = PHONE_DPR) {
  const packed = inkBits(drawing);
  const ref = hole?.refCols ? refCell || phoneCell(8, 8) : null;
  const slot = sceneSlot(hole, { here: cell, ref });
  const image = imageRect(slot, drawing, cell.cellW, cell.cellH, dpr);
  const empty = [];
  let clipped = 0;
  let touching = 0;
  let gap = 0;
  if (!packed?.length) return { clipped, touching, gap, empty, slot, image };
  clipped = inkClipped(packed, image, slot, rows, cols);
  const measured = measureInk(packed, image, rows, cols, cell);
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const index = r * cols + c;
      if (cellBlocked(hole, r, c)) {
        if (measured.cover[index] < MIN_COVER && !fourAround(hole, r, c, rows, cols)) empty.push(cellLabel(r, c));
      } else if (measured.dist[index] < 0) touching += 1;
      else if (measured.dist[index] < GAP_PX && measured.near[index] >= GRAZE_PX2) gap += 1;
    }
  }
  return { clipped, touching, gap, empty, slot, image };
}

/**
 * Cómo queda el dibujo sobre la rejilla: letras quitadas, huecos casi vacíos
 * y letras conservadas a menos de 4 px de la tinta.
 */
/** Lo que vería el dispositivo después de ajustar el hueco a la tinta pintada. */
export function retileLook(hole, drawing, rows, cols, cell = phoneCell(rows, cols), refCell = null, dpr = PHONE_DPR) {
  const packed = inkBits(drawing);
  const ref = hole?.refCols ? refCell || phoneCell(8, 8) : null;
  const slot = sceneSlot(hole, { here: cell, ref });
  const image = imageRect(slot, drawing, cell.cellW, cell.cellH, dpr);
  const look = { removed: 0, empty: 0, crowded: 0, touching: 0, clipped: inkClipped(packed, image, slot, rows, cols) };
  if (!packed?.length || !hole) return look;
  const measured = measureInk(packed, image, rows, cols, cell);
  const blocked = decideCellMask(rows, cols, measured.cover, measured.dist, measured.near);
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const index = r * cols + c;
      if (blocked[index]) {
        look.removed += 1;
        if (measured.cover[index] < MIN_COVER && !maskSurrounded(blocked, r, c, rows, cols)) look.empty += 1;
      } else if (measured.dist[index] < 0) look.touching += 1;
      else if (measured.dist[index] < GAP_PX && measured.near[index] >= GRAZE_PX2) look.crowded += 1;
    }
  }
  return look;
}

export function holeCells(hole, drawing, rows, cols, cell = phoneCell(rows, cols), refCell = null, dpr = PHONE_DPR) {
  const packed = inkBits(drawing);
  const ref = hole?.refCols ? refCell || phoneCell(8, 8) : null;
  const slot = sceneSlot(hole, { here: cell, ref });
  const image = imageRect(slot, drawing, cell.cellW, cell.cellH, dpr);
  const measured = measureInk(packed, image, rows, cols, cell);
  const cells = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const index = r * cols + c;
      if (!cellBlocked(hole, r, c)) continue;
      if (measured.cover[index] >= MIN_COVER || fourAround(hole, r, c, rows, cols)) continue;
      cells.push({
        at: cellLabel(r, c),
        cover: Number(measured.cover[index].toFixed(4)),
        dist: Number(measured.dist[index].toFixed(2)),
        near: Number(measured.near[index].toFixed(1)),
      });
    }
  }
  return cells;
}

export function holeLook(hole, drawing, rows, cols, cell = phoneCell(rows, cols), refCell = null, dpr = PHONE_DPR) {
  const packed = inkBits(drawing);
  const ref = hole?.refCols ? refCell || phoneCell(8, 8) : null;
  const slot = sceneSlot(hole, { here: cell, ref });
  const image = imageRect(slot, drawing, cell.cellW, cell.cellH, dpr);
  const look = { removed: 0, empty: 0, crowded: 0, touching: 0, clipped: 0 };
  if (!packed?.length || !hole) return look;
  for (let i = 0; i < packed.length; i += 4) {
    const x0 = image.x + packed[i] * image.w;
    const x1 = image.x + packed[i + 1] * image.w;
    const y0 = image.y + packed[i + 2] * image.h;
    const y1 = image.y + packed[i + 3] * image.h;
    const offSlot =
      x0 < slot.c - 1e-4 || y0 < slot.r - 1e-4 || x1 > slot.c + slot.cols + 1e-4 || y1 > slot.r + slot.rows + 1e-4;
    const offBoard = x0 < -1e-4 || y0 < -1e-4 || x1 > cols + 1e-4 || y1 > rows + 1e-4;
    if (offSlot || offBoard) look.clipped += 1;
  }
  const measured = measureInk(packed, image, rows, cols, cell);
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const index = r * cols + c;
      if (cellBlocked(hole, r, c)) {
        look.removed += 1;
        if (measured.cover[index] < MIN_COVER && !fourAround(hole, r, c, rows, cols)) look.empty += 1;
      } else if (measured.dist[index] < 0) look.touching += 1;
      else if (measured.dist[index] < GAP_PX && measured.near[index] >= GRAZE_PX2) look.crowded += 1;
    }
  }
  return look;
}

/**
 * Ajusta el hueco a la tinta que de verdad entra en cada letra.
 * `hits` es 1 si esa letra (con el margen) contiene tinta pintada.
 * El dibujo no se mueve: solo cambian las casillas que se quitan.
 */
export function retileHole(hole, rows, cols, hits) {
  if (!hole) return false;
  const blocked = new Uint8Array(rows * cols);
  const total = rows * cols;
  for (let i = 0; i < total; i += 1) if (hits[i]) blocked[i] = 1;
  isolateLetters(blocked, rows, cols);
  let changed = false;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (Boolean(blocked[r * cols + c]) !== cellInHole({ r, c }, hole)) changed = true;
    }
  }
  if (!changed) return false;
  const anchor = {
    r: hole.fitR ?? hole.r,
    c: hole.fitC ?? hole.c,
    rows: hole.fitRows ?? hole.rows,
    cols: hole.fitCols ?? hole.cols,
  };
  const scale = hole.drawScale > 1 ? hole.drawScale : 1;
  if (!commitInk(hole, anchor, blocked, rows, cols, scale)) return false;
  hole.fitR = anchor.r;
  hole.fitC = anchor.c;
  hole.fitRows = anchor.rows;
  hole.fitCols = anchor.cols;
  return true;
}

/**
 * Quita una letra suelta rodeada de hueco por los cuatro lados. Nada más.
 * Si el rectángulo crece, el dibujo sigue centrado en el hueco de antes.
 */
function absorbStrays(hole, rows, cols) {
  const blocked = Array.from({ length: rows }, () => Array(cols).fill(false));
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) blocked[r][c] = cellBlocked(hole, r, c);
  }
  let guard = 0;
  while (guard < rows * cols) {
    guard += 1;
    const extra = [];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (blocked[r][c]) continue;
        let holes = 0;
        for (const [dr, dc] of NEIGHBORS) {
          const rr = r + dr;
          const cc = c + dc;
          if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) {
            holes = -1;
            break;
          }
          if (blocked[rr][cc]) holes += 1;
        }
        if (holes === 4) extra.push([r, c]);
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
