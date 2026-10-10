/**
 * Dibujos de los libros. Mismo lenguaje que los de siempre:
 * zonas cerradas en el recuadro 0–100, las de delante primero.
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

function poly(points) {
  return points.map((point, index) => `${index ? "L" : "M"} ${num(point[0])} ${num(point[1])}`).join(" ") + " Z";
}

function star(cx, cy, outer, inner, points = 5) {
  const coords = [];
  for (let index = 0; index < points * 2; index += 1) {
    const radius = index % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + (index * Math.PI) / points;
    coords.push([cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius]);
  }
  return poly(coords);
}

export const EXTRA_DRAWINGS = {
  RANA: {
    label: "la rana",
    regions: [
      { id: "ojo-izquierdo", d: circle(34, 30, 9) },
      { id: "ojo-derecho", d: circle(66, 30, 9) },
      { id: "barriga", d: ellipse(50, 64, 16, 12) },
      { id: "pata-izquierda", d: ellipse(16, 78, 12, 7) },
      { id: "pata-derecha", d: ellipse(84, 78, 12, 7) },
      { id: "cuerpo", d: ellipse(50, 60, 30, 22) },
    ],
    lines: ["M 30 32 Q 34 37 38 32", "M 62 32 Q 66 37 70 32", "M 42 62 Q 50 70 58 62"],
  },
  PATO: {
    label: "el pato",
    regions: [
      { id: "ojo", d: circle(62, 36, 4.2) },
      { id: "pico", d: "M 70 40 L 96 44 L 70 52 Z" },
      { id: "ala", d: ellipse(46, 62, 16, 10) },
      { id: "cabeza", d: circle(58, 40, 16) },
      { id: "cuerpo", d: ellipse(42, 66, 28, 18) },
    ],
    lines: ["M 58 38 Q 62 42 58 44"],
  },
  CONEJO: {
    label: "el conejo",
    regions: [
      { id: "ojo-izquierdo", d: circle(40, 48, 4) },
      { id: "ojo-derecho", d: circle(60, 48, 4) },
      { id: "nariz", d: "M 46 54 L 54 54 L 50 60 Z" },
      { id: "oreja-izquierda", d: ellipse(34, 22, 8, 18) },
      { id: "oreja-derecha", d: ellipse(66, 22, 8, 18) },
      { id: "cabeza", d: circle(50, 52, 18) },
      { id: "cuerpo", d: ellipse(50, 80, 22, 16) },
    ],
    lines: ["M 44 62 Q 50 66 56 62"],
  },
  PERRO: {
    label: "el perro",
    regions: [
      { id: "ojo", d: circle(58, 40, 4.2) },
      { id: "nariz", d: ellipse(70, 48, 7, 5) },
      { id: "oreja", d: ellipse(34, 36, 10, 16) },
      { id: "cola", d: "M 78 70 C 96 58 98 84 78 88 C 88 80 86 74 78 70 Z" },
      { id: "cabeza", d: ellipse(52, 46, 22, 18) },
      { id: "cuerpo", d: ellipse(48, 74, 26, 16) },
    ],
    lines: ["M 48 52 Q 56 58 66 52"],
  },
  ZORRO: {
    label: "el zorro",
    regions: [
      { id: "ojo", d: circle(58, 46, 3.6) },
      { id: "hocico", d: "M 62 50 L 84 56 L 62 62 Z" },
      { id: "oreja-izquierda", d: "M 28 40 L 34 12 L 46 38 Z" },
      { id: "oreja-derecha", d: "M 62 38 L 70 14 L 74 42 Z" },
      { id: "cola", d: "M 70 68 C 98 60 96 96 62 90 C 84 86 86 74 70 68 Z" },
      { id: "cabeza", d: ellipse(48, 50, 22, 18) },
      { id: "cuerpo", d: ellipse(46, 76, 24, 14) },
    ],
    lines: [],
  },
  CABALLO: {
    label: "el caballo",
    regions: [
      { id: "ojo", d: circle(74, 28, 3.4) },
      { id: "oreja", d: "M 62 24 L 66 8 L 74 22 Z" },
      { id: "crin", d: "M 58 20 C 46 28 44 46 56 52 C 50 40 52 28 58 20 Z" },
      { id: "cola", d: "M 22 48 C 8 46 6 70 18 74 C 10 62 14 54 22 48 Z" },
      { id: "cabeza", d: "M 58 22 C 70 16 92 22 90 36 C 88 48 74 52 62 46 C 56 40 52 28 58 22 Z" },
      { id: "cuerpo", d: ellipse(46, 58, 28, 16) },
      { id: "pata", d: "M 30 68 L 38 68 L 36 94 L 28 94 Z" },
    ],
    lines: ["M 62 70 L 58 94", "M 70 68 L 78 94"],
  },
  CONCHA: {
    label: "la concha",
    regions: [
      { id: "perla", d: circle(50, 62, 8) },
      { id: "abanico", d: "M 50 78 L 14 58 C 18 28 36 16 50 18 C 64 16 82 28 86 58 Z" },
      { id: "base", d: ellipse(50, 80, 28, 10) },
    ],
    lines: ["M 50 22 L 50 74", "M 32 30 L 42 72", "M 68 30 L 58 72"],
  },
  PULPO: {
    label: "el pulpo",
    regions: [
      { id: "ojo-izquierdo", d: circle(40, 36, 5) },
      { id: "ojo-derecho", d: circle(60, 36, 5) },
      { id: "tentaculo-1", d: "M 28 52 C 10 60 8 82 22 90 C 16 74 22 64 32 58 Z" },
      { id: "tentaculo-2", d: "M 40 58 C 30 74 34 94 46 96 C 36 82 38 70 46 60 Z" },
      { id: "tentaculo-3", d: "M 60 58 C 62 74 54 94 66 96 C 70 80 64 68 58 58 Z" },
      { id: "tentaculo-4", d: "M 72 52 C 90 60 92 82 78 90 C 84 74 78 64 68 58 Z" },
      { id: "cabeza", d: ellipse(50, 42, 26, 22) },
    ],
    lines: ["M 44 48 Q 50 54 56 48"],
  },
  FOCA: {
    label: "la foca",
    regions: [
      { id: "ojo", d: circle(66, 40, 4) },
      { id: "nariz", d: ellipse(82, 46, 6, 4) },
      { id: "aleta", d: ellipse(34, 70, 14, 8) },
      { id: "cola", d: ellipse(18, 62, 10, 7) },
      { id: "cuerpo", d: ellipse(52, 56, 30, 22) },
    ],
    lines: ["M 58 50 Q 66 54 74 48"],
  },
  BALLENA: {
    label: "la ballena",
    regions: [
      { id: "ojo", d: circle(70, 42, 3.6) },
      { id: "barriga", d: ellipse(48, 64, 22, 10) },
      { id: "aleta", d: "M 46 58 L 34 82 L 54 66 Z" },
      { id: "cola", d: "M 16 48 L 4 30 L 18 48 L 4 68 Z" },
      { id: "cuerpo", d: "M 22 50 C 24 30 48 26 68 34 C 88 42 94 56 80 66 C 64 78 36 74 22 50 Z" },
    ],
    lines: ["M 78 36 Q 84 28 80 22"],
  },
  HOJA: {
    label: "la hoja",
    regions: [
      { id: "tallo", d: "M 46 58 L 54 58 L 58 96 L 42 96 Z" },
      { id: "lado", d: "M 50 14 C 78 24 88 48 70 62 C 58 70 50 62 50 58 Z" },
      { id: "hoja", d: "M 50 8 C 18 20 8 48 28 66 C 40 76 50 64 50 58 C 50 64 60 76 72 66 C 92 48 82 20 50 8 Z" },
    ],
    lines: ["M 50 16 L 50 62", "M 50 36 L 68 28", "M 50 48 L 30 42"],
  },
  SETA: {
    label: "la seta",
    regions: [
      { id: "lunar-1", d: circle(38, 36, 5) },
      { id: "lunar-2", d: circle(58, 30, 4.2) },
      { id: "lunar-3", d: circle(66, 44, 3.6) },
      { id: "pie", d: "M 42 52 L 58 52 L 64 94 L 36 94 Z" },
      { id: "sombrero", d: "M 50 14 C 18 16 6 40 10 52 L 90 52 C 94 40 82 16 50 14 Z" },
    ],
    lines: [],
  },
  BELLOTA: {
    label: "la bellota",
    regions: [
      { id: "rabito", d: "M 46 10 L 54 10 L 52 22 L 48 22 Z" },
      { id: "gorro", d: "M 24 36 C 24 18 76 18 76 36 L 74 48 L 26 48 Z" },
      { id: "nuez", d: "M 30 46 C 26 70 34 94 50 94 C 66 94 74 70 70 46 Z" },
    ],
    lines: ["M 30 40 L 70 40", "M 34 34 L 66 34"],
  },
  ARDILLA: {
    label: "la ardilla",
    regions: [
      { id: "ojo", d: circle(62, 36, 3.4) },
      { id: "oreja", d: "M 52 28 L 58 10 L 66 30 Z" },
      { id: "cola", d: "M 34 48 C 8 40 4 78 20 92 C 8 70 16 56 36 58 Z" },
      { id: "cabeza", d: ellipse(64, 40, 16, 14) },
      { id: "cuerpo", d: ellipse(52, 70, 18, 20) },
    ],
    lines: ["M 56 44 Q 62 48 70 44"],
  },
  MANZANA: {
    label: "la manzana",
    regions: [
      { id: "hoja", d: "M 54 18 C 70 8 82 20 68 30 C 60 28 54 24 54 18 Z" },
      { id: "tallo", d: "M 46 16 L 54 14 L 52 32 L 46 30 Z" },
      { id: "cuerpo", d: "M 50 28 C 18 30 12 62 28 82 C 40 96 60 96 72 82 C 88 62 82 30 50 28 Z" },
    ],
    lines: ["M 50 34 L 50 86"],
  },
  CALABAZA: {
    label: "la calabaza",
    regions: [
      { id: "tallo", d: "M 44 16 L 56 14 L 58 32 L 42 34 Z" },
      { id: "gajo-izquierdo", d: ellipse(28, 58, 16, 26) },
      { id: "gajo-derecho", d: ellipse(72, 58, 16, 26) },
      { id: "cuerpo", d: ellipse(50, 60, 24, 30) },
    ],
    lines: ["M 50 32 L 50 88", "M 36 36 Q 32 60 38 86", "M 64 36 Q 68 60 62 86"],
  },
  VELA: {
    label: "la vela",
    regions: [
      { id: "llama", d: "M 50 8 C 62 22 64 32 50 40 C 36 32 38 22 50 8 Z" },
      { id: "cera", d: "M 36 40 L 64 40 L 60 84 L 40 84 Z" },
      { id: "base", d: ellipse(50, 86, 22, 8) },
    ],
    lines: ["M 50 40 L 50 78"],
  },
  CAMPANA: {
    label: "la campana",
    regions: [
      { id: "badajo", d: circle(50, 70, 6) },
      { id: "asa", d: "M 42 16 L 58 16 L 56 28 L 44 28 Z" },
      { id: "copa", d: "M 32 30 C 18 48 16 70 12 78 L 88 78 C 84 70 82 48 68 30 Z" },
    ],
    lines: ["M 14 78 L 86 78", "M 50 30 L 50 64"],
  },
  REGALO: {
    label: "el regalo",
    regions: [
      { id: "lazo-izquierdo", d: "M 50 28 C 28 8 12 20 24 36 C 32 44 44 36 50 28 Z" },
      { id: "lazo-derecho", d: "M 50 28 C 72 8 88 20 76 36 C 68 44 56 36 50 28 Z" },
      { id: "cinta", d: "M 44 28 L 56 28 L 56 92 L 44 92 Z" },
      { id: "caja", d: "M 16 36 L 84 36 L 84 92 L 16 92 Z" },
    ],
    lines: ["M 16 52 L 84 52"],
  },
  ESTRELLA: {
    label: "la estrella",
    regions: [
      { id: "brillo", d: circle(50, 52, 8) },
      { id: "punta", d: star(50, 52, 42, 18, 5) },
      { id: "fondo", d: circle(50, 52, 8) },
    ],
    lines: [],
  },
  COPO: {
    label: "el copo",
    regions: [
      { id: "centro", d: circle(50, 50, 8) },
      { id: "brazo-1", d: "M 46 50 L 50 8 L 54 50 Z" },
      { id: "brazo-2", d: "M 50 46 L 92 50 L 50 54 Z" },
      { id: "brazo-3", d: "M 46 50 L 50 92 L 54 50 Z" },
      { id: "brazo-4", d: "M 50 46 L 8 50 L 50 54 Z" },
      { id: "brazo-5", d: "M 50 46 L 80 20 L 54 50 Z" },
      { id: "brazo-6", d: "M 54 50 L 80 80 L 50 54 Z" },
    ],
    lines: ["M 20 20 L 80 80", "M 80 20 L 20 80"],
  },
  ARBOL: {
    label: "el árbol",
    regions: [
      { id: "bola-1", d: circle(40, 48, 5) },
      { id: "bola-2", d: circle(62, 62, 5) },
      { id: "tronco", d: "M 44 74 L 56 74 L 58 96 L 42 96 Z" },
      { id: "copa-alta", d: "M 50 6 L 68 34 L 32 34 Z" },
      { id: "copa-media", d: "M 50 24 L 78 52 L 22 52 Z" },
      { id: "copa-baja", d: "M 50 40 L 88 76 L 12 76 Z" },
    ],
    lines: ["M 50 8 L 50 74"],
  },
};
