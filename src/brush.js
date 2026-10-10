/**
 * Rotulador suave. El centro tapa bastante a la primera pasada
 * (así el 60 % sigue contando) y los bordes, más claros, se oscurecen
 * si se repasa. El grosor baja un poco cuando el dedo va rápido.
 */

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function withAlpha(hex, alpha) {
  const value = String(hex || "#000").replace("#", "");
  const r = Number.parseInt(value.slice(0, 2), 16);
  const g = Number.parseInt(value.slice(2, 4), 16);
  const b = Number.parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

let fibers = null;

function fiberTip() {
  if (fibers) return fibers;
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  ctx.strokeStyle = "rgba(255,255,255,0.7)";
  ctx.lineCap = "round";
  ctx.lineWidth = 1;
  for (let index = 0; index < 16; index += 1) {
    const y = 4 + Math.random() * 56;
    const x = 2 + Math.random() * 16;
    ctx.globalAlpha = 0.35 + Math.random() * 0.45;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 16 + Math.random() * 28, y + (Math.random() - 0.5) * 3);
    ctx.stroke();
  }
  fibers = canvas;
  return fibers;
}

/** `speedPxPerMs` es lo que avanza el dedo. Lento ensancha; rápido afina. */
export function markerRadius(base, speedPxPerMs) {
  const speed = Number.isFinite(speedPxPerMs) ? Math.max(0, speedPxPerMs) : 0;
  const scale = clamp(1.16 - speed * 0.42, 0.78, 1.16);
  return base * scale;
}

/** Acerca el trazo al dedo sin copiar cada temblor. */
export function smoothPoint(previous, point, follow = 0.62) {
  if (!previous || !point) return point ? { x: point.x, y: point.y } : null;
  const amount = clamp(follow, 0.05, 1);
  return {
    x: previous.x + (point.x - previous.x) * amount,
    y: previous.y + (point.y - previous.y) * amount,
  };
}

export function stampMarker(ctx, x, y, radius, color, erasing) {
  if (!ctx || !(radius > 0)) return;
  ctx.save();
  if (erasing) {
    ctx.globalCompositeOperation = "destination-out";
    const gradient = ctx.createRadialGradient(x, y, radius * 0.12, x, y, radius);
    gradient.addColorStop(0, "rgba(0,0,0,0.9)");
    gradient.addColorStop(0.72, "rgba(0,0,0,0.5)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const gradient = ctx.createRadialGradient(x, y, radius * 0.04, x, y, radius);
  gradient.addColorStop(0, withAlpha(color, 0.7));
  gradient.addColorStop(0.42, withAlpha(color, 0.4));
  gradient.addColorStop(0.78, withAlpha(color, 0.14));
  gradient.addColorStop(1, withAlpha(color, 0));
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((((Math.floor(x) * 13 + Math.floor(y) * 7) % 360) * Math.PI) / 180);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.globalCompositeOperation = "destination-out";
  ctx.globalAlpha = 0.22;
  ctx.drawImage(fiberTip(), -radius, -radius, radius * 2, radius * 2);
  ctx.restore();
  ctx.restore();
}
