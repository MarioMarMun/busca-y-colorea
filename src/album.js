/** Álbum por mundo: lo pintado, las siluetas y la medalla del último nivel. */

export function levelPainted(progress, bookId, index) {
  const id = `${bookId}:${index}`;
  if ((progress?.completed || []).includes(id)) return true;
  return Boolean(progress?.painted?.[id]);
}

export function worldAlbum(book, progress) {
  const items = book.levels.map((level, index) => {
    const painted = levelPainted(progress, book.id, index);
    const finale = index === book.levels.length - 1;
    return {
      id: `${book.id}:${index}`,
      word: level.word,
      index,
      painted,
      finale,
      medal: finale && painted,
    };
  });
  const done = items.filter((item) => item.painted).length;
  return {
    id: book.id,
    name: book.name,
    done,
    total: items.length,
    medal: (progress?.medals || []).includes(book.id) || items.some((item) => item.medal),
    items,
  };
}

export function albumOf(books, progress) {
  return books.map((book) => worldAlbum(book, progress));
}
