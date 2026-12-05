/**
 * Miniatura ya coloreada de un dibujo, para el mapa.
 * Rellena las zonas y deja la línea encima. No pinta la partida.
 */

import { drawingFor } from "./drawings.js";

/** Una familia de color por dibujo: cuerpo, sombra y un acento cercano. Nada de saltos al azar. */
const LOOK = {
  GATO: [22, 64, 46],
  RANA: [128, 32, 46],
  PATO: [40, 52, 66],
  LEON: [34, 54, 52],
  CONEJO: [26, 28, 78],
  PERRO: [24, 40, 48],
  ZORRO: [18, 58, 52],
  CABALLO: [22, 36, 42],
  PEZ: [198, 36, 56],
  CONCHA: [28, 38, 74],
  PULPO: [350, 28, 58],
  CANGREJO: [10, 48, 52],
  FOCA: [210, 12, 64],
  BALLENA: [206, 20, 60],
  HOJA: [22, 58, 46],
  SETA: [8, 46, 50],
  BELLOTA: [30, 44, 42],
  ARDILLA: [22, 44, 46],
  MANZANA: [4, 52, 48],
  CALABAZA: [28, 64, 50],
  VELA: [40, 48, 72],
  CAMPANA: [42, 38, 60],
  REGALO: [356, 36, 60],
  ESTRELLA: [42, 62, 60],
  COPO: [206, 16, 80],
  ARBOL: [132, 30, 36],
};

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function hsl(h, s, l) {
  const hue = ((h % 360) + 360) % 360;
  const sat = clamp(s, 22, 76) / 100;
  const light = clamp(l, 30, 70) / 100;
  const c = (1 - Math.abs(2 * light - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = light - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) [r, g, b] = [c, x, 0];
  else if (hue < 120) [r, g, b] = [x, c, 0];
  else if (hue < 180) [r, g, b] = [0, c, x];
  else if (hue < 240) [r, g, b] = [0, x, c];
  else if (hue < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
  ];
}

function tone(word, id) {
  const [h, s, l] = LOOK[word] || [30, 34, 62];
  const band = id % 5;
  const light = l + (band - 2) * 5 + (id % 6 === 1 ? 6 : 0);
  const hue = h + (id % 7 === 0 ? 12 : 0);
  const sat = s + 8 - (band === 0 ? 4 : 0);
  return hsl(hue, sat, light);
}

function assetUrl(path) {
  const base = import.meta.env?.BASE_URL ?? "./";
  return `${base}${path}`;
}

function paintColored(canvas, drawing, line, zone) {
  const width = drawing.width;
  const height = drawing.height;
  const reader = document.createElement("canvas");
  reader.width = width;
  reader.height = height;
  const ctx = reader.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(zone, 0, 0, width, height);
  const src = ctx.getImageData(0, 0, width, height);
  const out = ctx.createImageData(width, height);
  for (let index = 0; index < width * height; index += 1) {
    const id = src.data[index * 4];
    if (!id) continue;
    const color = tone(drawing.word || "", id);
    const offset = index * 4;
    out.data[offset] = color[0];
    out.data[offset + 1] = color[1];
    out.data[offset + 2] = color[2];
    out.data[offset + 3] = 255;
  }
  ctx.putImageData(out, 0, 0);
  const max = 360;
  const scale = Math.min(max / width, max / height);
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const view = canvas.getContext("2d");
  view.imageSmoothingEnabled = true;
  view.drawImage(reader, 0, 0, canvas.width, canvas.height);
  view.drawImage(line, 0, 0, canvas.width, canvas.height);
  canvas.dispatchEvent(new Event("inked"));
}

/** Pinta el animal terminado dentro de `host`. */
export function mountColored(host, word) {
  const canvas = document.createElement("canvas");
  canvas.className = "inked";
  canvas.setAttribute("aria-hidden", "true");
  host.append(canvas);
  const drawing = drawingFor(word);
  if (!drawing) return canvas;
  const line = new Image();
  const zone = new Image();
  let ready = 0;
  const done = () => {
    ready += 1;
    if (ready < 2) return;
    paintColored(canvas, { ...drawing, word }, line, zone);
  };
  line.onload = done;
  zone.onload = done;
  line.src = assetUrl(drawing.image);
  zone.src = assetUrl(drawing.zones);
  return canvas;
}
