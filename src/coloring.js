/**
 * Colorea un dibujo por zonas cerradas.
 * El trazo se recorta a cada zona, como en las letras de burbuja.
 * Cada zona tiene su propia máscara: el color no salta a la de al lado.
 */

const RES = 280;
const PAPER = "#fffdf8";
const INK = "#2c241c";
const STROKE = 4.4;

function withAlpha(hex, alpha) {
  const value = hex.replace("#", "");
  const r = Number.parseInt(value.slice(0, 2), 16);
  const g = Number.parseInt(value.slice(2, 4), 16);
  const b = Number.parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function stamp(ctx, x, y, radius, color, erasing) {
  ctx.save();
  if (erasing) ctx.globalCompositeOperation = "destination-out";
  const gradient = ctx.createRadialGradient(x, y, radius * 0.2, x, y, radius);
  const ink = erasing ? "rgba(0, 0, 0, 1)" : color;
  gradient.addColorStop(0, ink);
  gradient.addColorStop(0.62, erasing ? "rgba(0, 0, 0, 0.95)" : color);
  gradient.addColorStop(1, erasing ? "rgba(0, 0, 0, 0)" : withAlpha(color, 0));
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createColoring(canvas, drawing) {
  const regions = drawing.regions.map((region) => {
    const buffer = document.createElement("canvas");
    const mask = document.createElement("canvas");
    buffer.width = RES;
    buffer.height = RES;
    mask.width = RES;
    mask.height = RES;
    return {
      id: region.id,
      path: new Path2D(region.d),
      buffer,
      mask,
      alpha: null,
    };
  });
  const lines = (drawing.lines || []).map((d) => new Path2D(d));
  const scratch = document.createElement("canvas");
  scratch.width = RES;
  scratch.height = RES;

  for (const region of regions) {
    const ctx = region.mask.getContext("2d");
    ctx.setTransform(RES / 100, 0, 0, RES / 100, 0, 0);
    ctx.fillStyle = "#000";
    ctx.fill(region.path);
    const pixels = ctx.getImageData(0, 0, RES, RES).data;
    const alpha = new Uint8Array(RES * RES);
    for (let index = 0; index < alpha.length; index += 1) {
      alpha[index] = pixels[index * 4 + 3] > 80 ? 1 : 0;
    }
    region.alpha = alpha;
  }

  function hitRegion(x, y) {
    if (x < 0 || y >= 100 || y < 0 || x >= 100) return null;
    const px = Math.min(RES - 1, Math.max(0, Math.floor((x / 100) * RES)));
    const py = Math.min(RES - 1, Math.max(0, Math.floor((y / 100) * RES)));
    const index = py * RES + px;
    for (const region of regions) {
      if (region.alpha[index]) return region;
    }
    return null;
  }

  function localFromClient(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * 100,
      y: ((clientY - rect.top) / rect.height) * 100,
    };
  }

  function dab(clientX, clientY, radius, color, erasing) {
    const local = localFromClient(clientX, clientY);
    if (!local) return false;
    const region = hitRegion(local.x, local.y);
    if (!region) return false;
    const ctx = region.buffer.getContext("2d");
    const px = (local.x / 100) * RES;
    const py = (local.y / 100) * RES;
    const pr = Math.max(1.5, (radius / 100) * RES);
    stamp(ctx, px, py, pr, color || INK, Boolean(erasing));
    return true;
  }

  function render() {
    const ctx = canvas.getContext("2d");
    if (!ctx || !canvas.width || !canvas.height) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const scratchCtx = scratch.getContext("2d");
    for (let index = regions.length - 1; index >= 0; index -= 1) {
      const region = regions[index];
      scratchCtx.setTransform(1, 0, 0, 1, 0, 0);
      scratchCtx.globalCompositeOperation = "source-over";
      scratchCtx.clearRect(0, 0, RES, RES);
      scratchCtx.drawImage(region.buffer, 0, 0);
      scratchCtx.globalCompositeOperation = "destination-in";
      scratchCtx.drawImage(region.mask, 0, 0);
      scratchCtx.globalCompositeOperation = "source-over";
      ctx.drawImage(scratch, 0, 0, canvas.width, canvas.height);
    }

    ctx.save();
    ctx.scale(canvas.width / 100, canvas.height / 100);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = INK;
    ctx.lineWidth = STROKE;
    for (const region of regions) ctx.stroke(region.path);
    ctx.lineWidth = 2.6;
    for (const line of lines) ctx.stroke(line);
    ctx.restore();
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (width < 2 || height < 2) return;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    render();
  }

  return { dab, render, resize, hitRegion, localFromClient };
}
