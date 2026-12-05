/**
 * El recorrido único: el siguiente nivel libre, o el paywall
 * si el capítulo que toca es de pago.
 */

import { bookProgress, isLevelOpen, levelId } from "./books.js";

export function chapterOpen(bookId, premium) {
  return Boolean(premium) || bookId === "animales";
}

export function nextStop(completed, books, premium) {
  const done = completed instanceof Set ? completed : new Set(completed || []);
  for (const book of books) {
    if (!chapterOpen(book.id, premium)) continue;
    for (let index = 0; index < book.levels.length; index += 1) {
      if (done.has(levelId(book.id, index))) continue;
      if (!isLevelOpen(done, book.id, index)) continue;
      return { kind: "level", bookId: book.id, index };
    }
  }
  if (!premium) {
    const locked = books.find(
      (book) => !chapterOpen(book.id, false) && bookProgress(completed, book) < book.levels.length,
    );
    if (locked) {
      let index = locked.levels.findIndex((_, item) => !done.has(levelId(locked.id, item)));
      if (index < 0) index = 0;
      return { kind: "paywall", bookId: locked.id, index };
    }
  }
  return { kind: "done", bookId: books[0]?.id ?? null, index: 0 };
}

/**
 * Estrellas de un nivel, de 0 a 3. Son aditivas:
 * 1 al terminarlo,
 * +1 si no se usó la pista,
 * +1 si cada letra de las apariciones está casi llena (FULL_RATIO).
 * El recorte ya impide pintar fuera del contorno, así que la tercera
 * no pide casillas vacías: pide que el color llegue hasta el filo.
 * Un nivel antiguo, guardado sin estrellas, cuenta como 1.
 */
export const FULL_RATIO = 0.92;

export function starsEarned({ completed, hintsUsed, lettersFull }) {
  if (!completed) return 0;
  let count = 1;
  if (!hintsUsed) count += 1;
  if (lettersFull) count += 1;
  return count;
}

export function starsOn(stars, id, completed) {
  const done = completed instanceof Set ? completed : new Set(completed || []);
  if (!done.has(id)) return 0;
  const stored = Number(stars?.[id]);
  if (stored >= 1 && stored <= 3) return Math.round(stored);
  return 1;
}

export function starsFor(completed, book, stars = {}) {
  let total = 0;
  for (let index = 0; index < book.levels.length; index += 1) {
    total += starsOn(stars, levelId(book.id, index), completed);
  }
  return total;
}
