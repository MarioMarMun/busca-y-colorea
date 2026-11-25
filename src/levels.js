/**
 * Palabras y tamaños del cuaderno.
 *
 * Las palabras van sin acento y en mayúsculas. Cada tamaño dice cuántas
 * veces se esconde la palabra: 6, 7, 8, 9 y 10 según crece el tablero.
 * 10×8 de Mario se juega como 8 columnas por 10 filas (y 12×10 como
 * 10 por 12): en un móvil vertical la cuadrícula queda más alta que
 * ancha y las letras se leen mejor.
 *
 * Si con solo las letras de la palabra no cabe exactamente ese número,
 * la partida baja el contador (ver generateSolvable) y lo dice en el
 * tablero. Con las palabras de los libros cabe el número de aquí.
 */

export const homeSeed = 42;

export const words = [
  "SOL",
  "PEZ",
  "PAN",
  "UVA",
  "MAR",
  "GATO",
  "PATO",
  "CASA",
  "LUNA",
  "FLOR",
  "LEON",
  "TORO",
  "MESA",
  "NUBE",
  "RANA",
  "LOBO",
  "FOCA",
  "TAZA",
  "VASO",
  "PERRO",
  "RATON",
  "LIBRO",
  "ARBOL",
  "PLATO",
  "COCHE",
  "BARCO",
  "SILLA",
  "RELOJ",
  "LAPIZ",
  "TIGRE",
  "PULPO",
  "NIDO",
  "CONEJO",
  "CANGREJO",
  "DELFIN",
  "ZORRO",
  "CONCHA",
  "HOJA",
  "SETA",
  "BELLOTA",
  "ARDILLA",
  "CALABAZA",
  "VELA",
  "CAMPANA",
  "REGALO",
  "ESTRELLA",
  "COPO",
  "JIRAFA",
  "ZAPATO",
  "GLOBO",
  "QUESO",
  "CABALLO",
  "GALLINA",
  "MANZANA",
  "VENTANA",
  "BALLENA",
  "ROSA",
  "PERA",
  "ABEJA",
  "MACETA",
  "TOMATE",
  "GIRASOL",
  "COMETA",
  "AVION",
  "RAYO",
  "ARCOIRIS",
  "PINO",
  "HONGO",
  "BUHO",
  "MUSGO",
  "TRONCO",
  "CIERVO",
  "ROBLE",
  "DUNA",
  "OASIS",
  "CACTUS",
  "CAMELLO",
  "PALMERA",
  "LAGARTO",
  "PIRAMIDE",
  "SURICATO",
  "OSO",
  "ROCA",
  "CABRA",
  "AGUILA",
  "REFUGIO",
  "MARMOTA",
  "MOCHILA",
  "CASCADA",
  "MONO",
  "LORO",
  "TUCAN",
  "LIANA",
  "PEREZOSO",
  "MARIPOSA",
  "CAMALEON",
  "IGLU",
  "ORCA",
  "MORSA",
  "HUSKY",
  "TRINEO",
  "AURORA",
  "BUFANDA",
  "PINGUINO",
  "OVNI",
  "ROBOT",
  "ALIEN",
  "COHETE",
  "SATURNO",
  "PLANETA",
  "TELESCOPIO",
  "ASTRONAUTA",
  "DONUT",
  "TARTA",
  "HELADO",
  "GALLETA",
  "CARAMELO",
  "PIRULETA",
  "CHOCOLATE",
  "MAGDALENA",
  "TORRE",
  "CORONA",
  "DRAGON",
  "ESCUDO",
  "ESPADA",
  "BANDERA",
  "PRINCESA",
  "CABALLERO",
  "GRILLO",
  "TREBOL",
  "HORMIGA",
  "CARACOL",
  "AMAPOLA",
  "LIBELULA",
  "MARIQUITA",
  "MARGARITA",
  "VACA",
  "OVEJA",
  "CERDO",
  "POLLITO",
  "GRANERO",
  "TRACTOR",
  "MOLINO",
  "MAGO",
  "CARPA",
  "PELOTA",
  "PAYASO",
  "TAMBOR",
  "TRAPECIO",
  "ACROBATA",
  "MONOCICLO",
  "TAXI",
  "PARQUE",
  "FUENTE",
  "FAROLA",
  "TRANVIA",
  "SEMAFORO",
  "BICICLETA",
  "RASCACIELOS",
  "BARCA",
  "JUNCO",
  "CISNE",
  "GARZA",
  "TRUCHA",
  "CASTOR",
  "MUELLE",
  "NENUFAR",
];

export const grids = [
  { id: "8", label: "8×8", cols: 8, rows: 8, count: 6 },
  { id: "8x10", label: "8×10", cols: 8, rows: 10, count: 7 },
  { id: "10", label: "10×10", cols: 10, rows: 10, count: 8 },
  { id: "10x12", label: "10×12", cols: 10, rows: 12, count: 9 },
  { id: "12", label: "12×12", cols: 12, rows: 12, count: 10 },
];

/** Fácil en 8×8, medio en 8×10 y 10×10, difícil cuando hay 12 filas o columnas. */
export function difficultyLabel(grid) {
  if (!grid) return "MEDIO";
  if (grid.cols <= 8 && grid.rows <= 8) return "FÁCIL";
  if (grid.cols >= 12 || grid.rows >= 12) return "DIFÍCIL";
  return "MEDIO";
}

export const defaultWord = "LEON";
export const defaultGridId = "10";

export function gridById(id) {
  return grids.find((grid) => grid.id === id) ?? grids.find((grid) => grid.id === defaultGridId);
}

export function wordByName(name) {
  const wanted = String(name || "").normalize("NFC").toLocaleUpperCase("es-ES");
  return words.includes(wanted) ? wanted : defaultWord;
}

/** Cómo se lee la palabra. La clave del tablero sigue sin acento. */
const DISPLAY = {
  LEON: "León",
  RATON: "Ratón",
  ARBOL: "Árbol",
  LAPIZ: "Lápiz",
  DELFIN: "Delfín",
  AVION: "Avión",
  ARCOIRIS: "Arcoíris",
  BUHO: "Búho",
  AGUILA: "Águila",
  TUCAN: "Tucán",
  CAMALEON: "Camaleón",
  IGLU: "Iglú",
  PINGUINO: "Pingüino",
  DRAGON: "Dragón",
  TREBOL: "Trébol",
  LIBELULA: "Libélula",
  PIRAMIDE: "Pirámide",
  ACROBATA: "Acróbata",
  TRANVIA: "Tranvía",
  SEMAFORO: "Semáforo",
  NENUFAR: "Nenúfar",
};

export function displayWord(word) {
  const key = String(word || "").normalize("NFC").toLocaleUpperCase("es-ES");
  if (DISPLAY[key]) return DISPLAY[key];
  if (!key) return "";
  return key.charAt(0) + key.slice(1).toLocaleLowerCase("es-ES");
}
