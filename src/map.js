/**
 * El camino del cuaderno. Cada libro es una página y los niveles
 * son pegatinas sobre una carretera que serpentea.
 * Las coordenadas van en un ancho de 100, así la página escala.
 */

import { isLevelOpen, levelId } from "./books.js";

const PHASE = {
  animales: 0.4,
  mar: 1.9,
  otono: 3.3,
  navidad: 5.1,
  huerto: 0.9,
  cielo: 2.4,
  bosque: 4.2,
  desierto: 0.6,
  montana: 2.1,
  selva: 3.8,
  polo: 5.4,
  espacio: 1.2,
  dulces: 2.8,
  castillo: 4.6,
  pradera: 0.3,
  granja: 1.7,
  circo: 3.1,
  ciudad: 4.9,
  lago: 2.2,
  playa: 0.8,
  dinosaurios: 3.4,
  piratas: 1.5,
  cocina: 4.1,
  musica: 2.6,
  deportes: 0.2,
  transporte: 5.2,
  jardin: 1.1,
  invierno: 3.6,
  volcan: 4.8,
  fiesta: 2.0,
  mercado: 0.7,
};

const ROAD = {
  animales: "#e39a55",
  mar: "#3aa3bf",
  otono: "#d4842f",
  navidad: "#d66d8f",
  huerto: "#6fa85a",
  cielo: "#7eb6d6",
  bosque: "#3f8a42",
  desierto: "#e0a04a",
  montana: "#7f97ab",
  selva: "#2f8a42",
  polo: "#7aa8c4",
  espacio: "#6a5a98",
  dulces: "#e07a9a",
  castillo: "#b48958",
  pradera: "#7eaa48",
  granja: "#d4a04a",
  circo: "#d45a78",
  ciudad: "#6a8aaa",
  lago: "#3a98b4",
  playa: "#3aa8c4",
  dinosaurios: "#b48448",
  piratas: "#c4843a",
  cocina: "#d4845a",
  musica: "#a070b4",
  deportes: "#3a9a62",
  transporte: "#5a88b0",
  jardin: "#5a9a42",
  invierno: "#8ab0c8",
  volcan: "#c45a32",
  fiesta: "#d05088",
  mercado: "#c48830",
};

export const STICKER_COLORS = [
  "#f4826c",
  "#6fcbae",
  "#f6b73c",
  "#b69ce0",
  "#f7b98f",
  "#45b3c8",
  "#ec7aa6",
  "#9ccb62",
];

function round(value) {
  return Math.round(value * 10) / 10;
}

export function phaseFor(bookId) {
  return PHASE[bookId] ?? 0.4;
}

export function roadColor(bookId) {
  return ROAD[bookId] ?? ROAD.animales;
}

export function stickerColor(index) {
  return STICKER_COLORS[index % STICKER_COLORS.length];
}

/** Curva que pasa por el centro de cada pegatina. */
export function roadPath(nodes) {
  if (!nodes?.length) return "";
  let path = `M ${nodes[0].x} ${nodes[0].y}`;
  for (let index = 1; index < nodes.length; index += 1) {
    const previous = nodes[index - 1];
    const next = nodes[index];
    const midX = (previous.x + next.x) / 2;
    const midY = (previous.y + next.y) / 2;
    const dx = next.x - previous.x;
    const dy = next.y - previous.y;
    const bend = index % 2 === 0 ? 1 : -1;
    const cx = midX + dy * 0.16 * bend;
    const cy = midY - Math.abs(dx) * 0.06;
    path += ` Q ${round(cx)} ${round(cy)} ${next.x} ${next.y}`;
  }
  return path;
}

/**
 * Una página. `y` crece hacia abajo y la separación cabe una pegatina
 * con su nombre. `x` se queda lejos de los bordes.
 */
export function layoutTrail(count, phase = 0) {
  const total = Math.max(0, count | 0);
  const gap = 30;
  const padTop = 10;
  const padBottom = 16;
  const height = padTop + padBottom + gap * Math.max(total - 1, 0);
  const nodes = [];
  for (let index = 0; index < total; index += 1) {
    const swing = Math.sin(index * 0.9 + phase);
    nodes.push({
      index,
      x: round(50 + swing * 22),
      y: round(padTop + index * gap),
    });
  }
  return {
    width: 100,
    height: Math.max(height, 36),
    nodes,
    road: roadPath(nodes),
  };
}

const PATH_STYLE = {
  animales: { shape: "s", ripple: 2.2, freq: 1.15, phase: 0.4 },
  mar: { shape: "meander", ripple: 5.4, freq: 1.7, phase: 0.2 },
  otono: { shape: "zig", ripple: 6.2, freq: 1, phase: 0.8 },
  navidad: { shape: "loop", ripple: 4.4, freq: 0.85, phase: 2.1 },
  huerto: { shape: "s", ripple: 5.2, freq: 0.72, phase: 1.3 },
  cielo: { shape: "meander", ripple: 3.6, freq: 1.35, phase: 2.4 },
  bosque: { shape: "loop", ripple: 3.1, freq: 0.95, phase: 0.7 },
  desierto: { shape: "s", ripple: 4.2, freq: 0.8, phase: 0.6 },
  montana: { shape: "zig", ripple: 5.8, freq: 1.05, phase: 1.4 },
  selva: { shape: "meander", ripple: 4.8, freq: 1.4, phase: 0.9 },
  polo: { shape: "s", ripple: 2.4, freq: 0.7, phase: 2.2 },
  espacio: { shape: "loop", ripple: 3.8, freq: 1.1, phase: 1.8 },
  dulces: { shape: "meander", ripple: 5.1, freq: 1.25, phase: 0.4 },
  castillo: { shape: "zig", ripple: 4.6, freq: 0.9, phase: 2.6 },
  pradera: { shape: "s", ripple: 3.4, freq: 1.05, phase: 1.1 },
  granja: { shape: "meander", ripple: 3.2, freq: 0.85, phase: 0.5 },
  circo: { shape: "loop", ripple: 5.6, freq: 1.2, phase: 2.9 },
  ciudad: { shape: "zig", ripple: 3.9, freq: 1.3, phase: 1.6 },
  lago: { shape: "meander", ripple: 4.4, freq: 1.55, phase: 0.8 },
  playa: { shape: "meander", ripple: 5.2, freq: 1.4, phase: 0.3 },
  dinosaurios: { shape: "zig", ripple: 4.8, freq: 0.9, phase: 1.7 },
  piratas: { shape: "loop", ripple: 3.6, freq: 1.1, phase: 2.2 },
  cocina: { shape: "s", ripple: 3.2, freq: 0.8, phase: 0.9 },
  musica: { shape: "meander", ripple: 4.1, freq: 1.2, phase: 1.4 },
  deportes: { shape: "zig", ripple: 5.4, freq: 1.05, phase: 0.5 },
  transporte: { shape: "s", ripple: 2.8, freq: 1.3, phase: 2.8 },
  jardin: { shape: "loop", ripple: 3.4, freq: 0.75, phase: 1.1 },
  invierno: { shape: "s", ripple: 2.2, freq: 0.7, phase: 3.1 },
  volcan: { shape: "zig", ripple: 6.1, freq: 1.15, phase: 0.2 },
  fiesta: { shape: "loop", ripple: 5.0, freq: 1.25, phase: 2.4 },
  mercado: { shape: "meander", ripple: 3.8, freq: 0.95, phase: 1.6 },
};

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function pathStyle(bookId) {
  return PATH_STYLE[bookId] || PATH_STYLE.animales;
}

/**
 * Cada capítulo dobla el camino de otra manera.
 * Animales es una S suave, Mar un meandro, Otoño un zig-zag
 * y Navidad unos lazos que miran al otro lado.
 */
export function chapterPath(nodes, width = 100, style = PATH_STYLE.animales) {
  if (!nodes?.length) return "";
  const shape = style?.shape || "s";
  let path = `M ${nodes[0].x} ${nodes[0].y}`;
  for (let index = 1; index < nodes.length; index += 1) {
    const previous = nodes[index - 1];
    const next = nodes[index];
    const dx = next.x - previous.x;
    const dy = next.y - previous.y;
    if (shape === "zig") {
      const horizontal = Math.abs(dy) < Math.abs(dx);
      const kick = index % 2 === 0 ? 1 : -1;
      const midX = (previous.x + next.x) / 2 + (horizontal ? 0 : kick * 9);
      const midY = (previous.y + next.y) / 2 + (horizontal ? kick * -7.5 : 0);
      path += ` L ${round(clamp(midX, 6, 94))} ${round(clamp(midY, 8, 92))} L ${next.x} ${next.y}`;
    } else if (shape === "meander") {
      const len = Math.hypot(dx, dy) || 1;
      const swing = (index % 2 === 0 ? 1 : -1) * 20;
      const px = (-dy / len) * swing;
      const py = (dx / len) * swing * 0.72;
      const c1x = clamp(previous.x + dx * 0.25 + px, 3, 97);
      const c1y = clamp(previous.y + dy * 0.15 + py, 6, 94);
      const c2x = clamp(next.x - dx * 0.2 - px * 0.25, 3, 97);
      const c2y = clamp(next.y - dy * 0.15 - py * 0.35, 6, 94);
      path += ` C ${round(c1x)} ${round(c1y)} ${round(c2x)} ${round(c2y)} ${next.x} ${next.y}`;
    } else if (shape === "loop") {
      const horizontal = Math.abs(dy) < Math.abs(dx);
      if (horizontal) {
        const lift = (index % 2 === 0 ? -1 : 1) * 18;
        path += ` C ${round(previous.x + dx * 0.15)} ${round(clamp(previous.y + lift, 8, 92))} ${round(next.x - dx * 0.15)} ${round(clamp(next.y + lift, 8, 92))} ${next.x} ${next.y}`;
      } else {
        const bow = (index % 2 === 0 ? -1 : 1) * 26;
        path += ` C ${round(clamp(previous.x + bow, 4, 96))} ${round(previous.y + dy * 0.28)} ${round(clamp(next.x - bow * 0.7, 4, 96))} ${round(previous.y + dy * 0.72)} ${next.x} ${next.y}`;
      }
    } else if (Math.abs(dy) < 12) {
      const midX = (previous.x + next.x) / 2;
      const lift = (index % 2 === 0 ? -1 : 1) * 7.6;
      path += ` Q ${round(midX)} ${round(clamp(previous.y + lift, 8, 92))} ${next.x} ${next.y}`;
    } else {
      const side = (index % 2 === 0 ? -1 : 1) * 16;
      path += ` C ${round(clamp(previous.x + side, 6, 94))} ${round(previous.y + dy * 0.32)} ${round(clamp(next.x - side, 6, 94))} ${round(previous.y + dy * 0.74)} ${next.x} ${next.y}`;
    }
  }
  return path;
}

/**
 * Un capítulo entero en la página, sin bajar.
 * Las filas van y vuelven. `columns` es 3 en el teléfono y 4 en la tablet.
 */
export function layoutChapter(count, columns, bookId = "animales") {
  const cols = Math.max(1, columns | 0);
  const total = Math.max(0, count | 0);
  const rows = Math.max(1, Math.ceil(total / cols) || 1);
  const width = 100;
  const height = 100;
    const mx = cols >= 4 ? 14 : 17;
    const style = pathStyle(bookId);
    const my = rows <= 2 ? 30 : 18;
    const span = rows <= 2 ? 40 : 64;
    const nodes = [];
    for (let index = 0; index < total; index += 1) {
      const row = Math.floor(index / cols);
      const col = index % cols;
      const visualCol = row % 2 === 0 ? col : cols - 1 - col;
      const x = cols === 1 ? 50 : mx + (visualCol * (width - 2 * mx)) / (cols - 1);
      const baseY = rows === 1 ? 50 : my + (row * span) / Math.max(rows - 1, 1);
      let wave = Math.sin(visualCol * style.freq + style.phase + row) * (style.ripple ?? 2);
      if (style.shape === "zig") wave = (visualCol % 2 === 0 ? -1 : 1) * 6.4;
      else if (style.shape === "meander") wave = Math.sin(visualCol * 1.65 + style.phase + row) * 5.6;
      else if (style.shape === "loop") wave = Math.cos(index * 0.95 + style.phase) * 4.8;
      const y = Math.min(86, Math.max(14, baseY + wave));
      nodes.push({ index, x: round(x), y: round(y) });
    }
  return {
    width,
    height,
    columns: cols,
    rows,
    nodes,
    road: chapterPath(nodes, width, pathStyle(bookId)),
    bookId,
  };
}

function doneSet(completed) {
  return completed instanceof Set ? completed : new Set(completed || []);
}

/** Índice del nivel que toca jugar, o -1 si el libro está terminado. */
export function currentIndex(completed, book) {
  const done = doneSet(completed);
  for (let index = 0; index < book.levels.length; index += 1) {
    if (!done.has(levelId(book.id, index)) && isLevelOpen(done, book.id, index)) return index;
  }
  return -1;
}

/** El primero de la estantería que todavía tiene un nivel por delante. */
export function primaryCurrent(completed, books) {
  for (const book of books) {
    const index = currentIndex(completed, book);
    if (index >= 0) return { bookId: book.id, index };
  }
  return null;
}

/** Cuántas pegatinas alcanza la tinta: hechas y la que toca ahora. */
export function reachedCount(completed, book) {
  const index = currentIndex(completed, book);
  if (index < 0) return book.levels.length;
  return index + 1;
}

/**
 * Islas del mapa. Zigzag, para ver dos enteras y un pico de la tercera.
 * El nombre de la fila de abajo queda por encima de la barra horizontal.
 * En un teléfono bajo, la isla se encoge lo justo para que no se pisen.
 */
export function layoutWorlds({ mode, viewW, viewH, count, island }) {
  const width = Math.max(1, viewW);
  const height = Math.max(1, viewH);
  const preferred = Math.max(96, Math.round(island || Math.min(width * 0.52, 220)));
  const n = Math.max(1, count | 0);
  const label = 26;
  if (mode === "horizontal") {
    const bar = 58;
    const edge = 12;
    let size = preferred;
    let step = 0;
    let upper = 0;
    let lower = 0;
    for (let guard = 0; guard < 16; guard += 1) {
      const radius = size / 2;
      upper = radius + 12;
      lower = height - bar - label - radius;
      const dy = lower - upper;
      const maxStep = Math.max(8, width - 4 - radius - (radius + edge));
      const need = Math.sqrt(Math.max((size + 8) ** 2 - Math.max(dy, 0) ** 2, 0));
      const peek = Math.round(size * 0.26);
      const fit = (width - peek + radius - (radius + edge)) / 2;
      step = Math.min(Math.max(need, fit), maxStep);
      if (dy > 8 && need <= maxStep + 0.5 && lower >= upper) break;
      if (size <= 96) break;
      size = Math.max(96, size - 6);
    }
    const radius = size / 2;
    const pad = radius + edge;
    const sheet = Math.ceil(pad + step * Math.max(0, n - 1) + radius + edge);
    const stops = Array.from({ length: n }, (_, index) => ({
      x: Math.round(pad + index * step),
      y: Math.round(index % 2 === 0 ? upper : lower),
    }));
    return { stops, width: sheet, height: Math.round(height), mode, island: size, step };
  }
  let size = preferred;
  let step = 0;
  for (let guard = 0; guard < 16; guard += 1) {
    const dx = Math.abs(0.38 * width);
    const minSep = Math.sqrt(Math.max((size + 6) ** 2 - dx * dx, 0)) + 4;
    const room = height - label - size - 12;
    const peek = Math.round(size * 0.22);
    const fit = (height - label - peek) / 2;
    step = Math.max(minSep, Math.min(fit, Math.max(minSep, room)));
    if (minSep <= room + 0.5 || size <= 120) break;
    size -= 6;
  }
  const radius = size / 2;
  const padTop = radius + label + 12;
  const padBottom = radius + label + 16;
  const sheet = Math.ceil(padTop + padBottom + step * Math.max(0, n - 1));
  const stops = Array.from({ length: n }, (_, index) => ({
    x: index % 2 === 0 ? 30 : 68,
    y: Math.round(sheet - padBottom - index * step),
  }));
  return { stops, width: Math.round(width), height: sheet, mode, island: size, step };
}

export function nodeStatus(completed, book, index, primary = null) {
  const done = doneSet(completed);
  if (done.has(levelId(book.id, index))) return "done";
  if (!isLevelOpen(done, book.id, index)) return "locked";
  if (primary && primary.bookId === book.id && primary.index === index) return "current";
  return "ready";
}
