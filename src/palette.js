/**
 * Paletas cortas y armónicas. Tropical es la de la partida: los ocho
 * rotuladores suaves del cuaderno. La clásica conserva el coral y el lago
 * de siempre, para que una letra ya cerrada siga reconociendo su color.
 */

function marker(id, name, color) {
  return { id, name, color };
}

export const PALETTES = [
  {
    id: "pastel",
    name: "Pastel",
    colors: [
      marker("durazno", "Durazno", "#f0b59a"),
      marker("mantequilla", "Mantequilla", "#f0d48a"),
      marker("menta", "Menta", "#9dceae"),
      marker("cielo", "Cielo", "#9ec9de"),
      marker("lila-suave", "Lila", "#cbb6e3"),
      marker("rosa-polvo", "Rosa", "#f0b4c6"),
      marker("salvia-clara", "Salvia", "#b5c7a4"),
      marker("arena", "Arena", "#e4c6a4"),
    ],
  },
  {
    id: "tropical",
    name: "Tropical",
    colors: [
      marker("coral", "Coral", "#f4826c"),
      marker("menta", "Menta", "#6fcbae"),
      marker("mango", "Mango", "#f6b73c"),
      marker("lila", "Lila", "#b69ce0"),
      marker("melocoton", "Melocotón", "#f7b98f"),
      marker("turquesa", "Turquesa", "#45b3c8"),
      marker("rosa", "Rosa", "#ec7aa6"),
      marker("lima", "Lima", "#9ccb62"),
    ],
  },
  {
    id: "otono",
    name: "Otoño",
    colors: [
      marker("calabaza", "Calabaza", "#e07a3d"),
      marker("ladrillo", "Ladrillo", "#c45c4a"),
      marker("mostaza", "Mostaza", "#d4a24c"),
      marker("musgo", "Musgo", "#6d7a45"),
      marker("ciruela", "Ciruela", "#8d5a6c"),
      marker("barro", "Barro", "#c17a55"),
      marker("miel", "Miel", "#e2b56a"),
      marker("pino-oscuro", "Pino", "#4e684f"),
    ],
  },
  {
    id: "clasica",
    name: "Clásica",
    colors: [
      marker("coral", "Coral", "#e07a5f"),
      marker("girasol", "Girasol", "#e2b043"),
      marker("salvia", "Salvia", "#6f9a78"),
      marker("lago", "Lago", "#6aa4b0"),
      marker("rosa", "Rosa", "#e08aa0"),
      marker("caramelo", "Caramelo", "#d08a45"),
      marker("lila", "Lila", "#8b7cbc"),
      marker("sandia", "Sandía", "#d46a6a"),
    ],
  },
  {
    id: "neon",
    name: "Neón",
    colors: [
      marker("neon-rosa", "Rosa", "#ff4f93"),
      marker("neon-cielo", "Cielo", "#3ce0ff"),
      marker("neon-lima", "Lima", "#c6f542"),
      marker("neon-violeta", "Violeta", "#b388ff"),
      marker("neon-sol", "Sol", "#ffe14a"),
      marker("neon-naranja", "Naranja", "#ff7a3c"),
      marker("neon-azul", "Azul", "#4d7cff"),
      marker("neon-menta", "Menta", "#5dffc0"),
    ],
  },
  {
    id: "purpurina",
    name: "Purpurina",
    colors: [
      marker("pur-oro", "Oro", "#e7c56a"),
      marker("pur-rosa", "Rosa", "#f0b7cf"),
      marker("pur-lila", "Lila", "#d7c4f2"),
      marker("pur-plata", "Plata", "#d5dde6"),
      marker("pur-melocoton", "Melocotón", "#f3c7a8"),
      marker("pur-agua", "Agua", "#bfe7ea"),
      marker("pur-perla", "Perla", "#f7efe4"),
      marker("pur-uva", "Uva", "#c9a6d8"),
    ],
  },
];

PALETTES.push({
  id: "contraste",
  name: "Contraste",
  colors: [
    marker("cb-azul", "Azul", "#0072b2"),
    marker("cb-naranja", "Naranja", "#e69f00"),
    marker("cb-verde", "Verde", "#009e73"),
    marker("cb-amarillo", "Amarillo", "#f0e442"),
    marker("cb-cielo", "Cielo", "#56b4e9"),
    marker("cb-rojo", "Rojo", "#d55e00"),
    marker("cb-rosa", "Rosa", "#cc79a7"),
    marker("cb-negro", "Negro", "#333333"),
  ],
});

export const PALETTE_IDS = PALETTES.map((palette) => palette.id);

export function paletteById(id) {
  return PALETTES.find((palette) => palette.id === id) ?? PALETTES.find((palette) => palette.id === "clasica");
}

export const MARKERS = paletteById("clasica").colors;
export const MARKER_COLORS = MARKERS.map((marker) => marker.color);
