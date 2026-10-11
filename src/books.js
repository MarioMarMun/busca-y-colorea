/**
 * Libros. Dentro de cada uno los niveles van en orden
 * y la cuadrícula crece de poco en poco.
 * Halloween y Primavera reutilizan dibujos que encajan.
 * Las palabras sin dibujo están en missing-drawings.js.
 */

export const BOOKS = [
  {
    id: "animales",
    name: "Animales",
    blurb: "Del gato al caballo",
    tint: "#f3d2b0",
    levels: [
      { word: "GATO", grid: "8" },
      { word: "RANA", grid: "8" },
      { word: "PATO", grid: "8x10" },
      { word: "LEON", grid: "8x10" },
      { word: "CONEJO", grid: "10" },
      { word: "PERRO", grid: "10" },
      { word: "ZORRO", grid: "10x12" },
      { word: "CABALLO", grid: "12" },
    ],
  },
  {
    id: "mar",
    name: "Mar",
    blurb: "Agua, pinzas y una ballena",
    tint: "#c5e4ea",
    levels: [
      { word: "PEZ", grid: "8" },
      { word: "CONCHA", grid: "8" },
      { word: "PULPO", grid: "8x10" },
      { word: "CANGREJO", grid: "10" },
      { word: "FOCA", grid: "10x12" },
      { word: "BALLENA", grid: "12" },
    ],
  },
  {
    id: "otono",
    name: "Otoño",
    blurb: "Hojas, setas y bellotas",
    tint: "#f0d0a4",
    levels: [
      { word: "HOJA", grid: "8" },
      { word: "SETA", grid: "8" },
      { word: "BELLOTA", grid: "8x10" },
      { word: "ARDILLA", grid: "10" },
      { word: "MANZANA", grid: "10x12" },
      { word: "CALABAZA", grid: "12" },
    ],
  },
  {
    id: "navidad",
    name: "Navidad",
    blurb: "Luces para diciembre",
    tint: "#f6d5dc",
    levels: [
      { word: "VELA", grid: "8" },
      { word: "CAMPANA", grid: "8" },
      { word: "REGALO", grid: "8x10" },
      { word: "ESTRELLA", grid: "10" },
      { word: "COPO", grid: "10x12" },
      { word: "ARBOL", grid: "12" },
    ],
  },
  {
    id: "halloween",
    name: "Halloween",
    blurb: "Calabazas y fantasmas",
    tint: "#f6d3a8",
    season: true,
    levels: [
      { word: "GATO", grid: "8" },
      { word: "VELA", grid: "8" },
      { word: "LUNA", grid: "8x10" },
      { word: "BRUJA", grid: "10" },
      { word: "CALABAZA", grid: "10x12" },
      { word: "FANTASMA", grid: "12" },
    ],
  },
  {
    id: "primavera",
    name: "Primavera",
    blurb: "Flores, sol y abejas",
    tint: "#f8d5e2",
    season: true,
    levels: [
      { word: "SOL", grid: "8" },
      { word: "FLOR", grid: "8" },
      { word: "PATO", grid: "8x10" },
      { word: "CONEJO", grid: "10" },
      { word: "ABEJA", grid: "10x12" },
      { word: "MARIPOSA", grid: "12" },
    ],
  },
];

export function bookById(id) {
  return BOOKS.find((book) => book.id === id) ?? null;
}

export function levelId(bookId, index) {
  return `${bookId}:${index}`;
}

export function levelSeed(bookId, index) {
  let hash = 2166136261;
  const text = `${bookId}:${index}`;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function isLevelOpen(completed, bookId, index) {
  if (index <= 0) return true;
  const done = completed instanceof Set ? completed : new Set(completed || []);
  return done.has(levelId(bookId, index - 1));
}

export function isBookComplete(completed, book) {
  const done = completed instanceof Set ? completed : new Set(completed || []);
  return book.levels.every((_, index) => done.has(levelId(book.id, index)));
}

export function bookProgress(completed, book) {
  const done = completed instanceof Set ? completed : new Set(completed || []);
  return book.levels.filter((_, index) => done.has(levelId(book.id, index))).length;
}
