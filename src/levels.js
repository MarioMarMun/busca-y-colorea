/**
 * Niveles del cuaderno.
 *
 * Para añadir uno más adelante, copia el objeto y cambia la palabra,
 * las veces que hay que encontrarla y el tamaño. `drawing` queda reservado
 * para el dibujo de la esquina (aún no se usa).
 * Hoy el juego carga el primer nivel y el generador admite una sola palabra.
 */
export const homeSeed = 42;

export const levels = [
  {
    id: "leon",
    name: "León",
    gridSize: 10,
    words: [{ word: "LEÓN", count: 10 }],
    drawing: null,
  },
];

export const defaultLevelId = "leon";
