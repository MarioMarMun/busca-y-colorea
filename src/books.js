/**
 * Los libros del mapa. Dentro de cada uno los niveles van en orden
 * y la cuadrícula crece de poco en poco. Desde Mar, todo es Premium.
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
    id: "huerto",
    name: "Huerto",
    blurb: "Flores, fruta y una abeja",
    tint: "#c6e59a",
    levels: [
      { word: "FLOR", grid: "8" },
      { word: "ROSA", grid: "8" },
      { word: "UVA", grid: "8x10" },
      { word: "PERA", grid: "8x10" },
      { word: "ABEJA", grid: "10" },
      { word: "MACETA", grid: "10" },
      { word: "TOMATE", grid: "10x12" },
      { word: "GIRASOL", grid: "12" },
    ],
  },
  {
    id: "cielo",
    name: "Cielo",
    blurb: "Sol, nubes y un arcoíris",
    tint: "#d7eef8",
    levels: [
      { word: "SOL", grid: "8" },
      { word: "LUNA", grid: "8" },
      { word: "NUBE", grid: "8x10" },
      { word: "COMETA", grid: "8x10" },
      { word: "GLOBO", grid: "10" },
      { word: "AVION", grid: "10" },
      { word: "RAYO", grid: "10x12" },
      { word: "ARCOIRIS", grid: "12" },
    ],
  },
  {
    id: "bosque",
    name: "Bosque",
    blurb: "Nidos, pinos y un ciervo",
    tint: "#b7dd8a",
    levels: [
      { word: "NIDO", grid: "8" },
      { word: "PINO", grid: "8" },
      { word: "HONGO", grid: "8x10" },
      { word: "BUHO", grid: "8x10" },
      { word: "MUSGO", grid: "10" },
      { word: "TRONCO", grid: "10" },
      { word: "CIERVO", grid: "10x12" },
      { word: "ROBLE", grid: "12" },
    ],
  },
  {
    id: "desierto",
    name: "Desierto",
    blurb: "Dunas, oasis y un camello",
    tint: "#f0c46a",
    levels: [
      { word: "DUNA", grid: "8" },
      { word: "OASIS", grid: "8" },
      { word: "CACTUS", grid: "8x10" },
      { word: "CAMELLO", grid: "8x10" },
      { word: "PALMERA", grid: "10" },
      { word: "LAGARTO", grid: "10" },
      { word: "PIRAMIDE", grid: "10x12" },
      { word: "SURICATO", grid: "12" },
    ],
  },
  {
    id: "montana",
    name: "Montaña",
    blurb: "Rocas, nieve y una cascada",
    tint: "#d5e4f0",
    levels: [
      { word: "OSO", grid: "8" },
      { word: "ROCA", grid: "8" },
      { word: "CABRA", grid: "8x10" },
      { word: "AGUILA", grid: "8x10" },
      { word: "REFUGIO", grid: "10" },
      { word: "MARMOTA", grid: "10" },
      { word: "MOCHILA", grid: "10x12" },
      { word: "CASCADA", grid: "12" },
    ],
  },
  {
    id: "selva",
    name: "Selva",
    blurb: "Lianas, loros y un tigre",
    tint: "#7ec86a",
    levels: [
      { word: "MONO", grid: "8" },
      { word: "LORO", grid: "8" },
      { word: "TUCAN", grid: "8x10" },
      { word: "TIGRE", grid: "8x10" },
      { word: "LIANA", grid: "10" },
      { word: "PEREZOSO", grid: "10" },
      { word: "MARIPOSA", grid: "10x12" },
      { word: "CAMALEON", grid: "12" },
    ],
  },
  {
    id: "polo",
    name: "Polo",
    blurb: "Hielo, auroras y un pingüino",
    tint: "#d5eaf6",
    levels: [
      { word: "IGLU", grid: "8" },
      { word: "ORCA", grid: "8" },
      { word: "MORSA", grid: "8x10" },
      { word: "HUSKY", grid: "8x10" },
      { word: "TRINEO", grid: "10" },
      { word: "AURORA", grid: "10" },
      { word: "BUFANDA", grid: "10x12" },
      { word: "PINGUINO", grid: "12" },
    ],
  },
  {
    id: "espacio",
    name: "Espacio",
    blurb: "Planetas, cohetes y un robot",
    tint: "#8a84b4",
    levels: [
      { word: "OVNI", grid: "8" },
      { word: "ROBOT", grid: "8" },
      { word: "ALIEN", grid: "8x10" },
      { word: "COHETE", grid: "8x10" },
      { word: "SATURNO", grid: "10" },
      { word: "PLANETA", grid: "10" },
      { word: "TELESCOPIO", grid: "10x12" },
      { word: "ASTRONAUTA", grid: "12" },
    ],
  },
  {
    id: "dulces",
    name: "Dulces",
    blurb: "Tartas, helados y una piruleta",
    tint: "#f48ab0",
    levels: [
      { word: "DONUT", grid: "8" },
      { word: "TARTA", grid: "8" },
      { word: "HELADO", grid: "8x10" },
      { word: "GALLETA", grid: "8x10" },
      { word: "CARAMELO", grid: "10" },
      { word: "PIRULETA", grid: "10" },
      { word: "CHOCOLATE", grid: "10x12" },
      { word: "MAGDALENA", grid: "12" },
    ],
  },
  {
    id: "castillo",
    name: "Castillo",
    blurb: "Torres, dragones y una corona",
    tint: "#e4d2b4",
    levels: [
      { word: "TORRE", grid: "8" },
      { word: "CORONA", grid: "8" },
      { word: "DRAGON", grid: "8x10" },
      { word: "ESCUDO", grid: "8x10" },
      { word: "ESPADA", grid: "10" },
      { word: "BANDERA", grid: "10" },
      { word: "PRINCESA", grid: "10x12" },
      { word: "CABALLERO", grid: "12" },
    ],
  },
  {
    id: "pradera",
    name: "Pradera",
    blurb: "Flores, grillos y una libélula",
    tint: "#b7e07a",
    levels: [
      { word: "GRILLO", grid: "8" },
      { word: "TREBOL", grid: "8" },
      { word: "HORMIGA", grid: "8x10" },
      { word: "CARACOL", grid: "8x10" },
      { word: "AMAPOLA", grid: "10" },
      { word: "LIBELULA", grid: "10" },
      { word: "MARIQUITA", grid: "10x12" },
      { word: "MARGARITA", grid: "12" },
    ],
  },
  {
    id: "granja",
    name: "Granja",
    blurb: "Vacas, un granero y un molino",
    tint: "#e7c56a",
    levels: [
      { word: "VACA", grid: "8" },
      { word: "OVEJA", grid: "8" },
      { word: "CERDO", grid: "8x10" },
      { word: "GALLINA", grid: "8x10" },
      { word: "POLLITO", grid: "10" },
      { word: "GRANERO", grid: "10" },
      { word: "TRACTOR", grid: "10x12" },
      { word: "MOLINO", grid: "12" },
    ],
  },
  {
    id: "circo",
    name: "Circo",
    blurb: "Carpa, payasos y un trapecio",
    tint: "#f07098",
    levels: [
      { word: "MAGO", grid: "8" },
      { word: "CARPA", grid: "8" },
      { word: "PELOTA", grid: "8x10" },
      { word: "PAYASO", grid: "8x10" },
      { word: "TAMBOR", grid: "10" },
      { word: "TRAPECIO", grid: "10" },
      { word: "ACROBATA", grid: "10x12" },
      { word: "MONOCICLO", grid: "12" },
    ],
  },
  {
    id: "ciudad",
    name: "Ciudad",
    blurb: "Calles, farolas y un taxi",
    tint: "#9ec4de",
    levels: [
      { word: "TAXI", grid: "8" },
      { word: "PARQUE", grid: "8" },
      { word: "FUENTE", grid: "8x10" },
      { word: "FAROLA", grid: "8x10" },
      { word: "TRANVIA", grid: "10" },
      { word: "SEMAFORO", grid: "10" },
      { word: "BICICLETA", grid: "10x12" },
      { word: "RASCACIELOS", grid: "12" },
    ],
  },
  {
    id: "lago",
    name: "Lago",
    blurb: "Juncos, cisnes y una barca",
    tint: "#7eb6d6",
    levels: [
      { word: "BARCA", grid: "8" },
      { word: "JUNCO", grid: "8" },
      { word: "CISNE", grid: "8x10" },
      { word: "GARZA", grid: "8x10" },
      { word: "TRUCHA", grid: "10" },
      { word: "CASTOR", grid: "10" },
      { word: "MUELLE", grid: "10x12" },
      { word: "NENUFAR", grid: "12" },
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
