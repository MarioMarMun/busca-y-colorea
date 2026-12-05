import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { inflateSync } from "node:zlib";
import { drawingFor, drawingWords } from "../src/drawings.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "public");

/** Huecos que el cierre de 14 px sella de verdad, no un entrante del fondo. */
const CLOSE_RADIUS = 7;
const STRICT_AREA = 48;
const VISUAL_AREA = 1500;
const VISUAL_DEPTH = 48;
const COVER = 0.9;

function paeth(left, up, upLeft) {
  const estimate = left + up - upLeft;
  const dl = Math.abs(estimate - left);
  const du = Math.abs(estimate - up);
  const dlu = Math.abs(estimate - upLeft);
  if (dl <= du && dl <= dlu) return left;
  if (du <= dlu) return up;
  return upLeft;
}

function decodePng(buffer) {
  assert.equal(buffer.readUInt32BE(0), 0x89504e47, "cabecera png");
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let interlace = 0;
  const chunks = [];
  while (offset + 8 <= buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString("ascii", offset + 4, offset + 8);
    const data = buffer.subarray(offset + 8, offset + 8 + length);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      interlace = data[12];
    } else if (type === "IDAT") {
      chunks.push(data);
    } else if (type === "IEND") {
      break;
    }
    offset += 12 + length;
  }
  assert.equal(bitDepth, 8);
  assert.equal(interlace, 0);
  const channels = { 0: 1, 2: 3, 4: 2, 6: 4 }[colorType];
  assert.ok(channels, `tipo de color ${colorType}`);
  const stride = width * channels;
  const inflated = inflateSync(Buffer.concat(chunks));
  const samples = new Uint8Array(width * height * channels);
  const previous = new Uint8Array(stride);
  const row = new Uint8Array(stride);
  let source = 0;
  for (let y = 0; y < height; y += 1) {
    const filter = inflated[source];
    source += 1;
    const raw = inflated.subarray(source, source + stride);
    source += stride;
    if (filter === 0) {
      row.set(raw);
    } else {
      for (let index = 0; index < stride; index += 1) {
        const left = index >= channels ? row[index - channels] : 0;
        const up = previous[index];
        const upLeft = index >= channels ? previous[index - channels] : 0;
        let value = raw[index];
        if (filter === 1) value += left;
        else if (filter === 2) value += up;
        else if (filter === 3) value += (left + up) >> 1;
        else if (filter === 4) value += paeth(left, up, upLeft);
        else throw new Error(`filtro png ${filter}`);
        row[index] = value & 255;
      }
    }
    samples.set(row, y * stride);
    previous.set(row);
  }
  return { width, height, channels, samples };
}

function plane(decoded, channel) {
  const { width, height, channels, samples } = decoded;
  const out = new Uint8Array(width * height);
  for (let index = 0; index < out.length; index += 1) out[index] = samples[index * channels + channel];
  return out;
}

/** Dilatación o erosión binaria con ventana cuadrada, separable. */
function filterSquare(source, width, height, radius, dilate, into) {
  const horizontal = new Uint8Array(source.length);
  for (let y = 0; y < height; y += 1) {
    const row = y * width;
    let count = 0;
    const first = Math.min(width - 1, radius);
    for (let x = 0; x <= first; x += 1) count += source[row + x];
    for (let x = 0; x < width; x += 1) {
      const reach = Math.min(width - 1, x + radius) - Math.max(0, x - radius) + 1;
      horizontal[row + x] = dilate ? (count > 0 ? 1 : 0) : count === reach ? 1 : 0;
      const drop = x - radius;
      if (drop >= 0) count -= source[row + drop];
      const add = x + radius + 1;
      if (add < width) count += source[row + add];
    }
  }
  for (let x = 0; x < width; x += 1) {
    let count = 0;
    const first = Math.min(height - 1, radius);
    for (let y = 0; y <= first; y += 1) count += horizontal[y * width + x];
    for (let y = 0; y < height; y += 1) {
      const reach = Math.min(height - 1, y + radius) - Math.max(0, y - radius) + 1;
      into[y * width + x] = dilate ? (count > 0 ? 1 : 0) : count === reach ? 1 : 0;
      const drop = y - radius;
      if (drop >= 0) count -= horizontal[drop * width + x];
      const add = y + radius + 1;
      if (add < height) count += horizontal[add * width + x];
    }
  }
}

function closeInk(ink, width, height, radius) {
  const dilated = new Uint8Array(ink.length);
  const closed = new Uint8Array(ink.length);
  filterSquare(ink, width, height, radius, true, dilated);
  filterSquare(dilated, width, height, radius, false, closed);
  return closed;
}

/** Distancia euclídea al cuadrado hasta la tinta más cercana. */
function distanceSquared(ink, width, height) {
  const n = width * height;
  const vertical = new Int32Array(n);
  const empty = height + width + 2;
  for (let x = 0; x < width; x += 1) {
    let distance = empty;
    for (let y = 0; y < height; y += 1) {
      const index = y * width + x;
      distance = ink[index] ? 0 : distance + 1;
      vertical[index] = distance;
    }
    distance = empty;
    for (let y = height - 1; y >= 0; y -= 1) {
      const index = y * width + x;
      distance = ink[index] ? 0 : distance + 1;
      if (distance < vertical[index]) vertical[index] = distance;
    }
  }
  const out = new Int32Array(n);
  const envelope = new Int32Array(width);
  const bound = new Float64Array(width + 1);
  const column = new Float64Array(width);
  for (let y = 0; y < height; y += 1) {
    const row = y * width;
    for (let x = 0; x < width; x += 1) {
      const distance = vertical[row + x];
      column[x] = distance * distance;
    }
    let k = 0;
    envelope[0] = 0;
    bound[0] = -Infinity;
    bound[1] = Infinity;
    for (let q = 1; q < width; q += 1) {
      let intersection = 0;
      let vk = envelope[k];
      do {
        vk = envelope[k];
        intersection =
          (column[q] + q * q - (column[vk] + vk * vk)) / (2 * q - 2 * vk);
        if (intersection > bound[k]) break;
        k -= 1;
      } while (k >= 0);
      k += 1;
      envelope[k] = q;
      bound[k] = intersection;
      bound[k + 1] = Infinity;
    }
    k = 0;
    for (let q = 0; q < width; q += 1) {
      while (bound[k + 1] < q) k += 1;
      const dx = q - envelope[k];
      out[row + q] = dx * dx + column[envelope[k]];
    }
  }
  return out;
}

function eachEnclosed(white, width, height, zone, dist2, visit) {
  const count = width * height;
  const seen = new Uint8Array(count);
  const queue = new Int32Array(count);
  const hist = new Uint32Array(256);
  const cursor = { tail: 0 };
  function enqueue(index) {
    if (!white[index] || seen[index]) return;
    seen[index] = 1;
    queue[cursor.tail] = index;
    cursor.tail += 1;
  }
  for (let start = 0; start < count; start += 1) {
    if (!white[start] || seen[start]) continue;
    let head = 0;
    cursor.tail = 0;
    queue[cursor.tail] = start;
    cursor.tail += 1;
    seen[start] = 1;
    let area = 0;
    let border = 0;
    let maxDistance = -1;
    let deepId = 0;
    hist.fill(0);
    while (head < cursor.tail) {
      const index = queue[head];
      head += 1;
      const x = index % width;
      const y = (index - x) / width;
      area += 1;
      const id = zone[index];
      hist[id] += 1;
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1) border = 1;
      if (dist2 && dist2[index] > maxDistance) {
        maxDistance = dist2[index];
        deepId = id;
      }
      if (x > 0) enqueue(index - 1);
      if (x + 1 < width) enqueue(index + 1);
      if (y > 0) enqueue(index - width);
      if (y + 1 < height) enqueue(index + width);
    }
    if (!border) visit({ area, hist, maxDistance, deepId });
  }
}

function dominant(hist, area) {
  let id = 0;
  let covered = 0;
  for (let label = 1; label < hist.length; label += 1) {
    if (hist[label] > covered) {
      covered = hist[label];
      id = label;
    }
  }
  return { id, ratio: area ? covered / area : 0 };
}

describe("regiones de los dibujos", () => {
  it("cada zona cerrada que se ve se pinta con el rotulador y no se sale al fondo", () => {
    const depthCut = VISUAL_DEPTH * VISUAL_DEPTH;
    for (const word of drawingWords()) {
      const drawing = drawingFor(word);
      const line = decodePng(readFileSync(join(root, drawing.image)));
      const zones = decodePng(readFileSync(join(root, drawing.zones)));
      assert.equal(line.width, drawing.width, word);
      assert.equal(line.height, drawing.height, word);
      assert.equal(zones.width, drawing.width, word);
      assert.equal(zones.height, drawing.height, word);
      assert.equal(zones.channels, 1, word);
      const width = drawing.width;
      const height = drawing.height;
      const alpha = line.channels === 4 ? 3 : 1;
      const inkBytes = plane(line, alpha);
      const zone = plane(zones, 0);
      const ink = new Uint8Array(inkBytes.length);
      const white = new Uint8Array(inkBytes.length);
      let highest = 0;
      const used = new Uint8Array(256);
      let onInk = 0;
      for (let index = 0; index < ink.length; index += 1) {
        const painted = inkBytes[index] > 128 ? 1 : 0;
        ink[index] = painted;
        white[index] = painted ? 0 : 1;
        const id = zone[index];
        if (id > highest) highest = id;
        used[id] = 1;
        if (id && painted) onInk += 1;
      }
      let distinct = 0;
      for (let id = 1; id < used.length; id += 1) if (used[id]) distinct += 1;
      assert.equal(distinct, drawing.regionCount, `${word} cuenta de regiones`);
      assert.equal(highest, drawing.regionCount, `${word} id máximo`);
      assert.equal(onInk, 0, `${word} pinta encima de la línea`);

      eachEnclosed(white, width, height, zone, null, (component) => {
        if (component.area < STRICT_AREA) return;
        const cover = dominant(component.hist, component.area);
        assert.ok(
          cover.id > 0 && cover.ratio >= COVER,
          `${word} región cerrada de ${component.area}px sin zona (${cover.ratio.toFixed(2)})`,
        );
      });

      const closed = closeInk(ink, width, height, CLOSE_RADIUS);
      const interior = new Uint8Array(closed.length);
      for (let index = 0; index < closed.length; index += 1) interior[index] = closed[index] ? 0 : 1;
      const seen = new Uint8Array(closed.length);
      const queue = new Int32Array(closed.length);
      let leak = 0;
      for (let start = 0; start < interior.length; start += 1) {
        const x = start % width;
        const y = (start - x) / width;
        const edge = x === 0 || y === 0 || x === width - 1 || y === height - 1;
        if (!edge || !interior[start] || seen[start]) continue;
        let head = 0;
        let tail = 0;
        queue[tail] = start;
        tail += 1;
        seen[start] = 1;
        while (head < tail) {
          const index = queue[head];
          head += 1;
          if (zone[index]) leak += 1;
          const px = index % width;
          const py = (index - px) / width;
          const neighbors = [px > 0 ? index - 1 : -1, px + 1 < width ? index + 1 : -1, py > 0 ? index - width : -1, py + 1 < height ? index + width : -1];
          for (const next of neighbors) {
            if (next < 0 || !interior[next] || seen[next]) continue;
            seen[next] = 1;
            queue[tail] = next;
            tail += 1;
          }
        }
      }
      assert.equal(leak, 0, `${word} se sale al fondo`);

      const dist2 = distanceSquared(ink, width, height);
      eachEnclosed(interior, width, height, zone, dist2, (component) => {
        if (component.area < VISUAL_AREA || component.maxDistance < depthCut) return;
        const cover = dominant(component.hist, component.area);
        assert.ok(
          component.deepId > 0 && component.deepId === cover.id && cover.ratio >= COVER,
          `${word} región visible de ${component.area}px inalcanzable o partida (fondo ${component.deepId}, cubre ${cover.id} al ${cover.ratio.toFixed(2)})`,
        );
      });
    }
  });
});
