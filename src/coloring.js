/**
 * Colorea un dibujo por zonas cerradas.
 * El trazo se recorta a la zona bajo el dedo y la línea queda encima.
 * El mapa de zonas ya viene calculado: aquí solo se pinta.
 */

import { stampMarker } from "./brush.js";

function assetUrl(path) {
  const base = import.meta.env?.BASE_URL ?? "./";
  return `${base}${path}`;
}

export function createColoring(canvas, drawing) {
  const zoneW = drawing.width;
  const zoneH = drawing.height;
  const labels = new Uint8Array(zoneW * zoneH);
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = zoneW;
  colorCanvas.height = zoneH;
  const frame = new ImageData(zoneW, zoneH);
  const colorBuf = frame.data;
  const stamp = document.createElement("canvas");
  const stampCtx = stamp.getContext("2d", { willReadFrequently: true });
  let ready = false;
  let content = { x: 0, y: 0, w: 1, h: 1 };

  const lineImg = new Image();
  const zoneImg = new Image();
  let lineReady = false;
  let zoneReady = false;

  function tryReady() {
    if (!lineReady || !zoneReady || ready) return;
    const reader = document.createElement("canvas");
    reader.width = zoneW;
    reader.height = zoneH;
    const ctx = reader.getContext("2d", { willReadFrequently: true });
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(zoneImg, 0, 0, zoneW, zoneH);
    const data = ctx.getImageData(0, 0, zoneW, zoneH).data;
    for (let index = 0; index < labels.length; index += 1) labels[index] = data[index * 4];
    ready = true;
    if (canvas.width > 2) render();
  }

  lineImg.onload = () => {
    lineReady = true;
    tryReady();
  };
  zoneImg.onload = () => {
    zoneReady = true;
    tryReady();
  };
  lineImg.src = assetUrl(drawing.image);
  zoneImg.src = assetUrl(drawing.zones);

  function layout() {
    const canvasW = canvas.width;
    const canvasH = canvas.height;
    const pad = Math.round(Math.min(canvasW, canvasH) * 0.05);
    const boxW = Math.max(1, canvasW - pad * 2);
    const boxH = Math.max(1, canvasH - pad * 2);
    const aspect = zoneW / zoneH;
    let width = boxW;
    let height = width / aspect;
    if (height > boxH) {
      height = boxH;
      width = height * aspect;
    }
    content = {
      x: (canvasW - width) / 2,
      y: (canvasH - height) / 2,
      w: width,
      h: height,
    };
  }

  function localFromClient(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height || !canvas.width) return null;
    layout();
    const px = ((clientX - rect.left) / rect.width) * canvas.width;
    const py = ((clientY - rect.top) / rect.height) * canvas.height;
    if (px < content.x || py < content.y || px > content.x + content.w || py > content.y + content.h) {
      return null;
    }
    return {
      x: ((px - content.x) / content.w) * 100,
      y: ((py - content.y) / content.h) * 100,
    };
  }

  function hitRegion(x, y) {
    if (!ready || x < 0 || y < 0 || x >= 100 || y >= 100) return null;
    const px = Math.min(zoneW - 1, Math.max(0, Math.floor((x / 100) * zoneW)));
    const py = Math.min(zoneH - 1, Math.max(0, Math.floor((y / 100) * zoneH)));
    const id = labels[py * zoneW + px];
    return id || null;
  }

  function blendStamp(id, px, py, pr, color, erasing, brush) {
    const radius = Math.max(1.5, pr);
    const size = Math.ceil(radius * 2 + 4);
    if (stamp.width !== size || stamp.height !== size) {
      stamp.width = size;
      stamp.height = size;
    }
    stampCtx.setTransform(1, 0, 0, 1, 0, 0);
    stampCtx.globalCompositeOperation = "source-over";
    stampCtx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;
    if (erasing) {
      const gradient = stampCtx.createRadialGradient(cx, cy, radius * 0.12, cx, cy, radius);
      gradient.addColorStop(0, "rgba(0,0,0,0.9)");
      gradient.addColorStop(0.72, "rgba(0,0,0,0.5)");
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      stampCtx.fillStyle = gradient;
      stampCtx.beginPath();
      stampCtx.arc(cx, cy, radius, 0, Math.PI * 2);
      stampCtx.fill();
    } else {
      stampMarker(stampCtx, cx, cy, radius, color, false, brush || "rotulador");
    }
    const src = stampCtx.getImageData(0, 0, size, size).data;
    const x0 = Math.round(px - cx);
    const y0 = Math.round(py - cy);
    for (let y = 0; y < size; y += 1) {
      const zy = y0 + y;
      if (zy < 0 || zy >= zoneH) continue;
      const row = zy * zoneW;
      for (let x = 0; x < size; x += 1) {
        const zx = x0 + x;
        if (zx < 0 || zx >= zoneW) continue;
        if (labels[row + zx] !== id) continue;
        const si = (y * size + x) * 4;
        const sa = src[si + 3];
        if (!sa) continue;
        const pi = (row + zx) * 4;
        if (erasing) {
          const keep = 1 - sa / 255;
          const next = colorBuf[pi + 3] * keep;
          if (next < 2) {
            colorBuf[pi] = 0;
            colorBuf[pi + 1] = 0;
            colorBuf[pi + 2] = 0;
            colorBuf[pi + 3] = 0;
          } else {
            colorBuf[pi + 3] = next;
          }
          continue;
        }
        const srcA = sa / 255;
        const dstA = colorBuf[pi + 3] / 255;
        const outA = srcA + dstA * (1 - srcA);
        if (outA <= 0) continue;
        const inv = (dstA * (1 - srcA)) / outA;
        colorBuf[pi] = src[si] * (srcA / outA) + colorBuf[pi] * inv;
        colorBuf[pi + 1] = src[si + 1] * (srcA / outA) + colorBuf[pi + 1] * inv;
        colorBuf[pi + 2] = src[si + 2] * (srcA / outA) + colorBuf[pi + 2] * inv;
        colorBuf[pi + 3] = outA * 255;
      }
    }
  }

  let strokeId = null;

  function nearRegion(x, y, id) {
    const px = Math.min(zoneW - 1, Math.max(0, Math.round((x / 100) * zoneW)));
    const py = Math.min(zoneH - 1, Math.max(0, Math.round((y / 100) * zoneH)));
    const r2 = STROKE_SLOP * STROKE_SLOP;
    for (let dy = -STROKE_SLOP; dy <= STROKE_SLOP; dy += 1) {
      const yy = py + dy;
      if (yy < 0 || yy >= zoneH) continue;
      const row = yy * zoneW;
      for (let dx = -STROKE_SLOP; dx <= STROKE_SLOP; dx += 1) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = px + dx;
        if (xx < 0 || xx >= zoneW) continue;
        if (labels[row + xx] === id) return true;
      }
    }
    return false;
  }

  function dab(clientX, clientY, radius, color, erasing, brush) {
    if (!ready) return false;
    const local = localFromClient(clientX, clientY);
    if (!local) return false;
    const hit = hitRegion(local.x, local.y);
    const id = strokeRegion(strokeId, hit, strokeId ? nearRegion(local.x, local.y, strokeId) : false);
    if (!id) return false;
    if (!strokeId) strokeId = id;
    const px = (local.x / 100) * zoneW;
    const py = (local.y / 100) * zoneH;
    const pr = (radius / 100) * Math.min(zoneW, zoneH);
    blendStamp(id, px, py, pr, color, Boolean(erasing), brush);
    return true;
  }

  function endStroke() {
    strokeId = null;
  }

  function render() {
    const ctx = canvas.getContext("2d");
    if (!ctx || canvas.width < 2 || canvas.height < 2) return;
    layout();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!ready) return;
    const colorCtx = colorCanvas.getContext("2d");
    colorCtx.putImageData(frame, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(colorCanvas, content.x, content.y, content.w, content.h);
    if (lineReady) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(lineImg, content.x, content.y, content.w, content.h);
    }
  }

  function resize(box) {
    const rect = box ? null : canvas.getBoundingClientRect();
    const dpr = Math.min(box?.pixelRatio || window.devicePixelRatio || 1, 3);
    let width = Math.max(1, Math.round((box?.cssWidth ?? rect.width) * dpr));
    let height = Math.max(1, Math.round((box?.cssHeight ?? rect.height) * dpr));
    const edge = Math.max(width, height);
    if (edge > 3072) {
      const fit = 3072 / edge;
      width = Math.max(1, Math.round(width * fit));
      height = Math.max(1, Math.round(height * fit));
    }
    if (width < 2 || height < 2) return;
    if (canvas.width !== width || canvas.height !== height) {
      const cssW = canvas.style.width;
      const cssH = canvas.style.height;
      canvas.width = width;
      canvas.height = height;
      if (cssW) canvas.style.width = cssW;
      if (cssH) canvas.style.height = cssH;
    }
    render();
  }

  return { dab, render, resize, hitRegion, localFromClient, endStroke };
}

/** Píxeles de zona en los que el dedo aún cuenta como la zona de partida. */
export const STROKE_SLOP = 12;

/**
 * El trazo se queda en la zona donde empezó.
 * Si el dedo se va más allá de la tolerancia, no salta a la zona de al lado.
 */
export function strokeRegion(locked, hit, near) {
  if (!locked) return hit || null;
  if (hit === locked || near) return locked;
  return null;
}

function clampRange(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/** Rectángulo 0–1 de la tinta dentro de la rejilla de cobertura. */
export function coverBounds(cover, cells = 24) {
  if (!cover || cover.length !== cells * cells) return { x: 0, y: 0, w: 1, h: 1 };
  let minX = cells;
  let minY = cells;
  let maxX = -1;
  let maxY = -1;
  for (let index = 0; index < cover.length; index += 1) {
    if (cover[index] !== "1") continue;
    const x = index % cells;
    const y = Math.floor(index / cells);
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  if (maxX < 0) return { x: 0, y: 0, w: 1, h: 1 };
  return {
    x: minX / cells,
    y: minY / cells,
    w: (maxX + 1 - minX) / cells,
    h: (maxY + 1 - minY) / cells,
  };
}

/**
 * Escala anclada al dibujo. x e y dejan el centro (cx, cy) en el centro del visor.
 * No hay paneo: la cámara no se aparta del dibujo.
 */
export function frameCamera(scale, frame) {
  const next = clampRange(scale, frame.min, frame.max);
  return {
    scale: next,
    x: frame.viewW / 2 - frame.cx * next,
    y: frame.viewH / 2 - frame.cy * next,
  };
}

/**
 * El pellizco no arrastra la cámara: decide el mismo salto que el botón.
 * Abrir los dedos acerca, y solo si el gesto nació sobre el dibujo.
 * Juntarlos, con la lupa puesta, vuelve a la página entera.
 */
export function pinchZoomIntent({ zoomed, spreading, overDrawing }) {
  if (!spreading && zoomed) return "out";
  if (spreading && !zoomed && overDrawing) return "in";
  return "none";
}

/** True si los dedos se abren, false si se juntan, null si aún no es un pellizco. */
export function pinchSpread(start, now) {
  if (!(start > 0) || !(now > 0)) return null;
  const delta = now - start;
  const need = Math.max(28, start * 0.14);
  if (delta >= need) return true;
  if (-delta >= need) return false;
  return null;
}

/** El centro del pellizco cae en el recuadro del dibujo. */
export function pinchOverDrawing(points, rect) {
  if (!rect || !points || points.length < 2) return false;
  const x = (points[0].x + points[1].x) / 2;
  const y = (points[0].y + points[1].y) / 2;
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

/** Cede un poco al pasar el límite y vuelve al soltar. Sin rebote. */
export function rubberScale(scale, min, max) {
  if (scale < min) {
    const over = min - scale;
    return min - (over * 0.22) / (1 + over * 0.35);
  }
  if (scale > max) {
    const over = scale - max;
    return max + (over * 0.22) / (1 + over * 0.35);
  }
  return scale;
}
