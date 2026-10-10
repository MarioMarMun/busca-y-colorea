import { EXTRA_DRAWINGS } from "./extra-drawings.js";

/**
 * Dibujos para colorear. La clave es la palabra, en mayúsculas y sin acento.
 *
 * `regions` son zonas cerradas: cada una se pinta por separado, de delante
 * hacia atrás. `lines` son trazos (patas, bigotes, sonrisa) que no se rellenan.
 * `label` entra en la frase «Colorea el cangrejo».
 *
 * Para añadir otro: copia un dibujo, dibuja sus zonas en el recuadro 0–100
 * y escribe la misma palabra en `words` de levels.js. Si una palabra no está
 * aquí, se juega igual, sin dibujo.
 */

function num(value) {
  return Math.round(value * 10) / 10;
}

function circle(cx, cy, r) {
  return `M ${num(cx - r)} ${num(cy)} A ${num(r)} ${num(r)} 0 1 0 ${num(cx + r)} ${num(cy)} A ${num(r)} ${num(r)} 0 1 0 ${num(cx - r)} ${num(cy)} Z`;
}

function ellipse(cx, cy, rx, ry) {
  return `M ${num(cx - rx)} ${num(cy)} A ${num(rx)} ${num(ry)} 0 1 0 ${num(cx + rx)} ${num(cy)} A ${num(rx)} ${num(ry)} 0 1 0 ${num(cx - rx)} ${num(cy)} Z`;
}

function petal(cx, cy, angleDeg, length, width) {
  const angle = (angleDeg * Math.PI) / 180;
  const px = Math.cos(angle);
  const py = Math.sin(angle);
  const ox = -py;
  const oy = px;
  const tipX = cx + px * length;
  const tipY = cy + py * length;
  const base = length * 0.08;
  const bx = cx + px * base;
  const by = cy + py * base;
  const mid = length * 0.58;
  const mx = cx + px * mid;
  const my = cy + py * mid;
  return [
    `M ${num(bx)} ${num(by)}`,
    `C ${num(bx + ox * width)} ${num(by + oy * width)} ${num(mx + ox * width)} ${num(my + oy * width)} ${num(tipX)} ${num(tipY)}`,
    `C ${num(mx - ox * width)} ${num(my - oy * width)} ${num(bx - ox * width)} ${num(by - oy * width)} ${num(bx)} ${num(by)} Z`,
  ].join(" ");
}

function ray(angleDeg) {
  const angle = (angleDeg * Math.PI) / 180;
  const spread = (13 * Math.PI) / 180;
  const inner = 27;
  const outer = 47;
  const point = (radius, delta) => {
    const theta = angle + delta;
    return [50 + Math.cos(theta) * radius, 50 + Math.sin(theta) * radius];
  };
  const [x1, y1] = point(inner, -spread);
  const [x2, y2] = point(outer, 0);
  const [x3, y3] = point(inner, spread);
  return `M ${num(x1)} ${num(y1)} L ${num(x2)} ${num(y2)} L ${num(x3)} ${num(y3)} Z`;
}

const flowerPetals = [-90, -18, 54, 126, 198].map((angle, index) => ({
  id: `petalo-${index + 1}`,
  d: petal(50, 38, angle, 24, 9),
}));

const sunRays = [-90, -45, 0, 45, 90, 135, 180, 225].map((angle, index) => ({
  id: `rayo-${index + 1}`,
  d: ray(angle),
}));

export const DRAWINGS = {
  LEON: {
    label: "el león",
    regions: [
      { id: "ojo-izquierdo", d: circle(39, 58, 5.2) },
      { id: "ojo-derecho", d: circle(61, 58, 5.2) },
      { id: "nariz", d: "M 44 67 L 56 67 L 50 76 Z" },
      { id: "oreja-izquierda", d: "M 24 40 L 30 12 L 46 36 Z" },
      { id: "oreja-derecha", d: "M 76 40 L 70 12 L 54 36 Z" },
      { id: "cara", d: ellipse(50, 64, 20, 18) },
      {
        id: "melena",
        d: "M 50 10 C 64 8 72 16 78 14 C 88 16 96 30 94 46 C 98 58 92 72 84 80 C 88 94 68 98 50 98 C 32 98 12 94 16 80 C 8 72 4 58 8 46 C 6 30 14 16 24 14 C 30 16 36 8 50 10 Z",
      },
    ],
    lines: [
      "M 41 80 Q 50 88 59 80",
      "M 16 62 L 34 66",
      "M 16 72 L 34 72",
      "M 84 62 L 66 66",
      "M 84 72 L 66 72",
    ],
  },
  GATO: {
    label: "el gato",
    regions: [
      { id: "ojo-izquierdo", d: circle(42, 44, 4.6) },
      { id: "ojo-derecho", d: circle(58, 44, 4.6) },
      { id: "nariz", d: "M 46 50 L 54 50 L 50 57 Z" },
      { id: "oreja-izquierda", d: "M 30 38 L 34 10 L 48 34 Z" },
      { id: "oreja-derecha", d: "M 70 38 L 66 10 L 52 34 Z" },
      { id: "cabeza", d: circle(50, 46, 17) },
      { id: "cola", d: "M 72 68 C 94 58 98 86 74 92 C 84 82 82 74 72 68 Z" },
      { id: "cuerpo", d: "M 28 60 C 16 74 20 96 50 96 C 80 96 84 74 72 60 C 64 70 36 70 28 60 Z" },
    ],
    lines: [
      "M 44 58 Q 50 64 56 58",
      "M 18 48 L 36 50",
      "M 18 56 L 36 54",
      "M 82 48 L 64 50",
      "M 82 56 L 64 54",
    ],
  },
  PEZ: {
    label: "el pez",
    regions: [
      { id: "ojo", d: circle(74, 46, 5.4) },
      { id: "aleta-arriba", d: "M 44 34 L 56 8 L 68 34 Z" },
      { id: "aleta-abajo", d: "M 46 66 L 58 92 L 70 66 Z" },
      {
        id: "cuerpo",
        d: "M 26 50 C 28 30 46 22 66 30 C 82 36 92 44 90 52 C 88 64 72 74 50 72 C 32 70 24 62 26 50 Z",
      },
      { id: "cola", d: "M 30 50 L 8 20 L 16 50 L 8 80 Z" },
    ],
    lines: ["M 64 38 Q 58 50 66 62", "M 80 50 Q 86 56 80 60"],
  },
  CANGREJO: {
    label: "el cangrejo",
    regions: [
      { id: "ojo-izquierdo", d: circle(40, 38, 6.2) },
      { id: "ojo-derecho", d: circle(60, 38, 6.2) },
      { id: "pinza-izquierda", d: ellipse(22, 28, 16, 14) },
      { id: "pinza-derecha", d: ellipse(78, 28, 16, 14) },
      {
        id: "cuerpo",
        d: "M 50 46 C 74 44 88 58 86 72 C 84 90 68 98 50 98 C 32 98 16 90 14 72 C 12 58 26 44 50 46 Z",
      },
    ],
    lines: [
      "M 42 74 Q 50 82 58 74",
      "M 22 66 C 8 60 8 74 20 76",
      "M 24 78 C 10 84 12 94 26 90",
      "M 32 88 C 26 96 38 96 40 88",
      "M 78 66 C 92 60 92 74 80 76",
      "M 76 78 C 90 84 88 94 74 90",
      "M 68 88 C 74 96 62 96 60 88",
      "M 14 24 Q 22 32 30 26",
      "M 86 24 Q 78 32 70 26",
    ],
  },
  FLOR: {
    label: "la flor",
    regions: [
      { id: "centro", d: circle(50, 38, 10) },
      { id: "hoja", d: petal(54, 74, 28, 20, 8) },
      ...flowerPetals,
      { id: "tallo", d: "M 45 56 L 55 56 L 57 96 L 43 96 Z" },
    ],
    lines: [],
  },
  SOL: {
    label: "el sol",
    regions: [
      { id: "ojo-izquierdo", d: circle(43, 48, 4) },
      { id: "ojo-derecho", d: circle(57, 48, 4) },
      ...sunRays,
      { id: "disco", d: circle(50, 50, 18) },
    ],
    lines: ["M 42 56 Q 50 64 58 56"],
  },
  CASA: {
    label: "la casa",
    regions: [
      { id: "ventana-izquierda", d: "M 26 54 L 40 54 L 40 68 L 26 68 Z" },
      { id: "ventana-derecha", d: "M 60 54 L 74 54 L 74 68 L 60 68 Z" },
      { id: "puerta", d: "M 42 66 L 58 66 L 58 94 L 42 94 Z" },
      { id: "chimenea", d: "M 66 16 L 80 16 L 80 38 L 66 38 Z" },
      { id: "pared", d: "M 18 46 L 82 46 L 82 94 L 18 94 Z" },
      { id: "tejado", d: "M 8 48 L 50 8 L 92 48 Z" },
    ],
    lines: [
      "M 33 54 L 33 68",
      "M 26 61 L 40 61",
      "M 67 54 L 67 68",
      "M 60 61 L 74 61",
      "M 52 80 A 2.4 2.4 0 1 0 52 80.1",
    ],
  },
};

Object.assign(DRAWINGS, EXTRA_DRAWINGS);

export function drawingFor(word) {
  const key = String(word || "").normalize("NFC").toLocaleUpperCase("es-ES");
  return DRAWINGS[key] ?? null;
}

export function drawingWords() {
  return Object.keys(DRAWINGS);
}

/** Vista pequeña de línea, el cuerpo detrás y los detalles delante. */
export function drawingMarkup(drawing) {
  if (!drawing) return "";
  const regions = [...drawing.regions]
    .reverse()
    .map(
      (region) =>
        `<path d="${region.d}" fill="#fffdf8" stroke="#2c241c" stroke-width="2.4" stroke-linejoin="round"/>`,
    )
    .join("");
  const lines = (drawing.lines || [])
    .map(
      (d) =>
        `<path d="${d}" fill="none" stroke="#2c241c" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`,
    )
    .join("");
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${regions}${lines}</svg>`;
}

/**
 * Hueco del dibujo, abajo a la derecha.
 * En 8×8 (y en 8×10) es de 3×3. En 10 es de 4×4. En 12 es de 5×5.
 * Por debajo de 8 no cabe.
 */
export function holeForGrid(rows, cols) {
  const side = Math.min(rows, cols);
  if (side < 8) return null;
  const span = side >= 12 ? 5 : side >= 10 ? 4 : 3;
  const holeRows = Math.min(span, rows);
  const holeCols = Math.min(span, cols);
  return {
    r: rows - holeRows,
    c: cols - holeCols,
    rows: holeRows,
    cols: holeCols,
  };
}
