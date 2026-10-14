import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { coverBounds, frameCamera, rubberScale, strokeRegion } from "../src/coloring.js";
import { drawingFor } from "../src/drawings.js";

describe("el trazo del dibujo", () => {
  it("se queda en la zona donde empezó, con una tolerancia corta", () => {
    assert.equal(strokeRegion(null, 4, false), 4);
    assert.equal(strokeRegion(null, null, false), null);
    assert.equal(strokeRegion(4, 4, false), 4);
    assert.equal(strokeRegion(4, 9, true), 4);
    assert.equal(strokeRegion(4, 9, false), null);
    assert.equal(strokeRegion(4, null, true), 4);
    assert.equal(strokeRegion(4, null, false), null);
  });
});

describe("cámara del tablero", () => {
  const frame = { viewW: 300, viewH: 400, cx: 80, cy: 120, min: 1.8, max: 3 };

  it("deja el dibujo en el centro a cualquier escala, sin paneo", () => {
    for (const scale of [1.8, 2.4, 3]) {
      const fit = frameCamera(scale, frame);
      assert.equal(fit.scale, scale);
      assert.ok(Math.abs(frame.cx * fit.scale + fit.x - frame.viewW / 2) < 0.01);
      assert.ok(Math.abs(frame.cy * fit.scale + fit.y - frame.viewH / 2) < 0.01);
    }
  });

  it("no baja del acercamiento inicial ni pasa de unas 3×", () => {
    const low = frameCamera(1, frame);
    const high = frameCamera(9, frame);
    assert.equal(low.scale, 1.8);
    assert.equal(high.scale, 3);
    assert.ok(Math.abs(frame.cx * low.scale + low.x - frame.viewW / 2) < 0.01);
    assert.ok(Math.abs(frame.cx * high.scale + high.x - frame.viewW / 2) < 0.01);
  });

  it("la goma cede en el límite y no se pasa del todo", () => {
    assert.equal(rubberScale(2.2, 1.8, 3), 2.2);
    const over = rubberScale(5, 1.8, 3);
    const under = rubberScale(0.2, 1.8, 3);
    assert.ok(over > 3 && over < 3.6);
    assert.ok(under < 1.8 && under > 1.2);
  });

  it("usa el recuadro real de la tinta, no todo el lienzo", () => {
    const bits = `${"0".repeat(24)}${"0".repeat(8)}11111111${"0".repeat(8)}${"0".repeat(24 * 22)}`;
    const tight = coverBounds(bits);
    assert.ok(Math.abs(tight.x - 8 / 24) < 0.001);
    assert.ok(Math.abs(tight.y - 1 / 24) < 0.001);
    assert.ok(Math.abs(tight.w - 8 / 24) < 0.001);
    assert.equal(tight.h, 1 / 24);
    const gato = coverBounds(drawingFor("GATO").cover);
    assert.ok(gato.w > 0.4 && gato.w <= 1);
    assert.ok(gato.h > 0.4 && gato.h <= 1);
    assert.deepEqual(coverBounds(""), { x: 0, y: 0, w: 1, h: 1 });
  });
});
