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

/** Curva de un camino que cabe en la página: rectas suaves y giros al borde. */
export function chapterPath(nodes, width = 100) {
  if (!nodes?.length) return "";
  let path = `M ${nodes[0].x} ${nodes[0].y}`;
  for (let index = 1; index < nodes.length; index += 1) {
    const previous = nodes[index - 1];
    const next = nodes[index];
    if (Math.abs(next.y - previous.y) < 1) {
      const mid = (previous.x + next.x) / 2;
      const lift = previous.x < next.x ? -3.2 : 3.2;
      path += ` Q ${round(mid)} ${round(previous.y + lift)} ${next.x} ${next.y}`;
    } else {
      const side = previous.x > width / 2 ? 1 : -1;
      const bow = width * 0.1 * side;
      path += ` C ${round(previous.x + bow)} ${previous.y} ${round(next.x + bow)} ${next.y} ${next.x} ${next.y}`;
    }
  }
  return path;
}

/**
 * Un capítulo entero en la página, sin bajar.
 * Las filas van y vuelven. `columns` es 3 en el teléfono y 4 en la tablet.
 */
export function layoutChapter(count, columns) {
  const cols = Math.max(1, columns | 0);
  const total = Math.max(0, count | 0);
  const rows = Math.max(1, Math.ceil(total / cols) || 1);
  const width = 100;
  const height = 100;
  const mx = cols >= 4 ? 14 : 17;
  const my = rows <= 2 ? 14 : 16;
  const nodes = [];
  for (let index = 0; index < total; index += 1) {
    const row = Math.floor(index / cols);
    const col = index % cols;
    const visualCol = row % 2 === 0 ? col : cols - 1 - col;
    const x = cols === 1 ? 50 : mx + (visualCol * (width - 2 * mx)) / (cols - 1);
    const y = rows === 1 ? 50 : my + (row * (height - 2 * my)) / (rows - 1);
    nodes.push({ index, x: round(x), y: round(y) });
  }
  return {
    width,
    height,
    columns: cols,
    rows,
    nodes,
    road: chapterPath(nodes, width),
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
