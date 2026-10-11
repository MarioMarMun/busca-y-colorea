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

/**
 * La presión 0 o ausente se trata como 0,5: es lo que manda Pointer Events
 * cuando el dispositivo no informa presión (un dedo o un ratón).
 * Un Apple Pencil manda un valor entre 0 y 1.
 */
export function pointerPressure(pressure) {
  if (typeof pressure !== "number" || !Number.isFinite(pressure) || pressure <= 0) return 0.5;
  return clamp(pressure, 0.05, 1);
}

/** La tinta se suma: cada pasada tapa un poco más lo que aún está en blanco. */
export function accumulateInk(current, stamp) {
  const base = clamp(Number(current) || 0, 0, 1);
  const add = clamp(Number(stamp) || 0, 0, 1);
  return base + add * (1 - base);
}

/** Inclinar el lápiz ensancha la punta, como un rotulador de lado. */
export function tiltWiden(tiltX = 0, tiltY = 0) {
  const tilt = Math.min(90, Math.hypot(Number(tiltX) || 0, Number(tiltY) || 0));
  return 1 + (tilt / 90) * 0.34;
}

/** `speedPxPerMs` es lo que avanza el dedo. Lento ensancha; rápido afina. */
export function markerRadius(base, speedPxPerMs, pressure = 0.5, tiltX = 0, tiltY = 0) {
  const speed = Number.isFinite(speedPxPerMs) ? Math.max(0, speedPxPerMs) : 0;
  const scale = clamp(1.16 - speed * 0.42, 0.78, 1.16);
  const force = 0.72 + pointerPressure(pressure) * 0.56;
  return base * scale * force * tiltWiden(tiltX, tiltY);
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

export const BRUSHES = [
  { id: "rotulador", name: "Rotulador" },
  { id: "acuarela", name: "Acuarela" },
  { id: "purpurina", name: "Purpurina" },
  { id: "neon", name: "Neón" },
];

export const BRUSH_IDS = BRUSHES.map((brush) => brush.id);

function channelMix(hex, amount, toward) {
  const value = String(hex || "#000000").replace("#", "");
  const mix = (channel) => Math.round(channel + (toward - channel) * amount);
  const r = mix(Number.parseInt(value.slice(0, 2), 16));
  const g = mix(Number.parseInt(value.slice(2, 4), 16));
  const b = mix(Number.parseInt(value.slice(4, 6), 16));
  return `#${[r, g, b].map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

function lighten(hex) {
  return channelMix(hex, 0.55, 255);
}

/** Borde más oscuro: es la tinta húmeda que luego queda como marea seca. */
export function wetRim(hex) {
  return channelMix(hex, 0.4, 0);
}

function brushStyle(brush) {
  if (brush === "acuarela" || brush === "neon" || brush === "purpurina") return brush;
  return "rotulador";
}

export function stampMarker(ctx, x, y, radius, color, erasing, brush = "rotulador") {
  if (!ctx || !(radius > 0)) return;
  const style = brushStyle(brush);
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

  if (style === "neon") {
    const glow = ctx.createRadialGradient(x, y, radius * 0.2, x, y, radius);
    glow.addColorStop(0, withAlpha(lighten(color), 0.35));
    glow.addColorStop(1, withAlpha(color, 0));
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  const stops =
    style === "acuarela"
      ? [
          [0.02, 0.55],
          [0.5, 0.24],
          [0.84, 0.08],
          [1, 0],
        ]
      : style === "neon"
        ? [
            [0.02, 0.86],
            [0.4, 0.42],
            [0.76, 0.16],
            [1, 0],
          ]
        : [
            [0.04, 0.86],
            [0.42, 0.5],
            [0.78, 0.2],
            [1, 0],
          ];
  const gradient = ctx.createRadialGradient(x, y, radius * 0.04, x, y, radius);
  for (const [offset, alpha] of stops) gradient.addColorStop(offset, withAlpha(color, alpha));
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  if (style !== "acuarela") {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((((Math.floor(x) * 13 + Math.floor(y) * 7) % 360) * Math.PI) / 180);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.globalCompositeOperation = "destination-out";
    ctx.globalAlpha = style === "neon" ? 0.12 : 0.22;
    ctx.drawImage(fiberTip(), -radius, -radius, radius * 2, radius * 2);
    ctx.restore();
  }

  const rim = wetRim(color);
  const edge = ctx.createRadialGradient(x, y, radius * 0.58, x, y, radius * 1.02);
  const rimAlpha = style === "acuarela" ? 0.2 : 0.32;
  edge.addColorStop(0, withAlpha(rim, 0));
  edge.addColorStop(0.7, withAlpha(rim, rimAlpha));
  edge.addColorStop(1, withAlpha(rim, 0));
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = edge;
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.02, 0, Math.PI * 2);
  ctx.fill();

  if (style === "purpurina") {
    ctx.globalCompositeOperation = "source-over";
    for (let index = 0; index < 5; index += 1) {
      const spin = ((Math.floor(x) * 17 + Math.floor(y) * 13 + index * 29) % 100) / 100;
      const angle = spin * Math.PI * 2;
      const dist = spin * radius * 0.62;
      ctx.fillStyle = withAlpha("#fffdf8", 0.9);
      ctx.beginPath();
      ctx.arc(x + Math.cos(angle) * dist, y + Math.sin(angle) * dist, Math.max(0.7, radius * 0.07), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
