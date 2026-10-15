/**
 * Miniatura ya coloreada de un dibujo, para el mapa.
 * Rellena las zonas y deja la línea encima. No pinta la partida.
 */

import { drawingFor } from "./drawings.js";

const INK = ["#f4826c", "#6fcbae", "#f6b73c", "#b69ce0", "#f7b98f", "#45b3c8", "#ec7aa6", "#9ccb62"];

function rgb(hex) {
  const value = hex.slice(1);
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ];
}

const COLORS = INK.map(rgb);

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
    const color = COLORS[(id * 3) % COLORS.length];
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
    paintColored(canvas, drawing, line, zone);
  };
  line.onload = done;
  zone.onload = done;
  line.src = assetUrl(drawing.image);
  zone.src = assetUrl(drawing.zones);
  return canvas;
}
