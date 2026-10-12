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

/** Tres estrellas por nivel terminado. No hay medias estrellas guardadas. */
export function starsFor(completed, book) {
  return bookProgress(completed, book) * 3;
}
