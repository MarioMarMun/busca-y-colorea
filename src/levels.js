/**
 * Palabras y tamaños del cuaderno.
 *
 * Las palabras van sin acento y en mayúsculas. Cada tamaño dice cuántas
 * veces se esconde la palabra. 10×8 de Mario se juega como 8 columnas
 * por 10 filas (y 12×10 como 10 por 12): en un móvil vertical la
 * cuadrícula queda más alta que ancha y las letras se leen mejor.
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
  "BRUJA",
  "ABEJA",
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
  "FANTASMA",
  "MARIPOSA",
];

export const grids = [
  { id: "8", label: "8×8", cols: 8, rows: 8, count: 6 },
  { id: "8x10", label: "8×10", cols: 8, rows: 10, count: 8 },
  { id: "10", label: "10×10", cols: 10, rows: 10, count: 10 },
  { id: "10x12", label: "10×12", cols: 10, rows: 12, count: 10 },
  { id: "12", label: "12×12", cols: 12, rows: 12, count: 12 },
];

export const defaultWord = "LEON";
export const defaultGridId = "10";

export function gridById(id) {
  return grids.find((grid) => grid.id === id) ?? grids.find((grid) => grid.id === defaultGridId);
}

export function wordByName(name) {
  const wanted = String(name || "").normalize("NFC").toLocaleUpperCase("es-ES");
  return words.includes(wanted) ? wanted : defaultWord;
}
