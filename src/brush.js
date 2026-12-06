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

export const BRUSHES = [
  { id: "rotulador", name: "Rotulador" },
  { id: "acuarela", name: "Acuarela" },
  { id: "cera", name: "Cera" },
  { id: "purpurina", name: "Purpurina" },
  { id: "neon", name: "Neón" },
];

export const BRUSH_IDS = BRUSHES.map((brush) => brush.id);

function lighten(hex) {
  const value = String(hex || "#000").replace("#", "");
  const mix = (channel) => Math.round(channel + (255 - channel) * 0.55);
  const r = mix(Number.parseInt(value.slice(0, 2), 16));
  const g = mix(Number.parseInt(value.slice(2, 4), 16));
  const b = mix(Number.parseInt(value.slice(4, 6), 16));
  return `#${[r, g, b].map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

function brushStyle(brush) {
  if (brush === "acuarela" || brush === "neon" || brush === "purpurina" || brush === "oro" || brush === "cera") return brush;
  return "rotulador";
}

/**
 * Tinta plana para las letras. Un disco o un trazo opaco del mismo color:
 * las pasadas no se oscurecen y no dejan velo ni fibras.
 */
export function stampSolid(ctx, x, y, radius, color, erasing, from = null) {
  if (!ctx || !(radius > 0)) return;
  ctx.save();
  ctx.globalAlpha = 1;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = radius * 2;
  if (erasing) {
    ctx.globalCompositeOperation = "destination-out";
    ctx.strokeStyle = "#000";
    ctx.fillStyle = "#000";
  } else {
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
  }
  if (from && Number.isFinite(from.x) && Number.isFinite(from.y)) {
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(x, y);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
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

  const felt = style === "rotulador";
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
        : felt
          ? [
              [0.0, 0.82],
              [0.34, 0.62],
              [0.68, 0.3],
              [1, 0],
            ]
          : [
              [0.04, 0.7],
              [0.42, 0.4],
              [0.78, 0.14],
              [1, 0],
            ];
  ctx.save();
  ctx.translate(x, y);
  if (felt) ctx.rotate(-0.58);
  const rx = felt ? radius * 1.22 : radius;
  const ry = felt ? radius * 0.78 : radius;
  const gradient = ctx.createRadialGradient(0, 0, rx * 0.05, 0, 0, rx);
  for (const [offset, alpha] of stops) gradient.addColorStop(offset, withAlpha(color, alpha));
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  if (style === "cera") {
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = withAlpha("#fffdf8", 0.4);
    ctx.beginPath();
    ctx.ellipse(-rx * 0.18, -ry * 0.22, rx * 0.26, ry * 0.16, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (style !== "acuarela") {
    ctx.save();
    ctx.rotate(felt ? 0.15 : (((Math.floor(x) * 13 + Math.floor(y) * 7) % 360) * Math.PI) / 180);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.globalCompositeOperation = "destination-out";
    ctx.globalAlpha = style === "neon" ? 0.12 : felt ? 0.28 : 0.22;
    ctx.drawImage(fiberTip(), -rx, -ry, rx * 2, ry * 2);
    ctx.restore();
  }
  ctx.restore();

  if (style === "purpurina" || style === "oro") {
    ctx.globalCompositeOperation = "source-over";
    const spark = style === "oro" ? "#f6e7a8" : "#fffdf8";
    for (let index = 0; index < 5; index += 1) {
      const spin = ((Math.floor(x) * 17 + Math.floor(y) * 13 + index * 29) % 100) / 100;
      const angle = spin * Math.PI * 2;
      const dist = spin * radius * 0.62;
      ctx.fillStyle = withAlpha(spark, 0.9);
      ctx.beginPath();
      ctx.arc(x + Math.cos(angle) * dist, y + Math.sin(angle) * dist, Math.max(0.7, radius * 0.07), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
