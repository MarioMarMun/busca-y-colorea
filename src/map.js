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
};

const ROAD = {
  animales: "#e39a55",
  mar: "#3aa3bf",
  otono: "#d4842f",
  navidad: "#d66d8f",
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
};

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/** La ilustración ocupa la franja de arriba. El camino no entra ahí. */
const PATH_FLOOR = 48;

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
      path += ` L ${round(clamp(midX, 6, 94))} ${round(clamp(midY, PATH_FLOOR, 92))} L ${next.x} ${next.y}`;
    } else if (shape === "meander") {
      const len = Math.hypot(dx, dy) || 1;
      const swing = (index % 2 === 0 ? 1 : -1) * 20;
      const px = (-dy / len) * swing;
      const py = (dx / len) * swing * 0.72;
      const c1x = clamp(previous.x + dx * 0.25 + px, 3, 97);
      const c1y = clamp(previous.y + dy * 0.15 + py, PATH_FLOOR, 92);
      const c2x = clamp(next.x - dx * 0.2 - px * 0.25, 3, 97);
      const c2y = clamp(next.y - dy * 0.15 - py * 0.35, PATH_FLOOR, 92);
      path += ` C ${round(c1x)} ${round(c1y)} ${round(c2x)} ${round(c2y)} ${next.x} ${next.y}`;
    } else if (shape === "loop") {
      const horizontal = Math.abs(dy) < Math.abs(dx);
      if (horizontal) {
        const lift = (index % 2 === 0 ? -1 : 1) * 18;
        path += ` C ${round(previous.x + dx * 0.15)} ${round(clamp(previous.y + lift, PATH_FLOOR, 92))} ${round(next.x - dx * 0.15)} ${round(clamp(next.y + lift, PATH_FLOOR, 92))} ${next.x} ${next.y}`;
      } else {
        const bow = (index % 2 === 0 ? -1 : 1) * 26;
        path += ` C ${round(clamp(previous.x + bow, 4, 96))} ${round(previous.y + dy * 0.28)} ${round(clamp(next.x - bow * 0.7, 4, 96))} ${round(previous.y + dy * 0.72)} ${next.x} ${next.y}`;
      }
    } else if (Math.abs(dy) < 12) {
      const midX = (previous.x + next.x) / 2;
      const lift = (index % 2 === 0 ? -1 : 1) * 7.6;
      path += ` Q ${round(midX)} ${round(clamp(previous.y + lift, PATH_FLOOR, 92))} ${next.x} ${next.y}`;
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
    const my = rows <= 2 ? 64 : 56;
    const span = rows <= 2 ? 22 : 28;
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
      const y = Math.min(88, Math.max(PATH_FLOOR + 6, baseY + wave));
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

export function nodeStatus(completed, book, index, primary = null) {
  const done = doneSet(completed);
  if (done.has(levelId(book.id, index))) return "done";
  if (!isLevelOpen(done, book.id, index)) return "locked";
  if (primary && primary.bookId === book.id && primary.index === index) return "current";
  return "ready";
}
