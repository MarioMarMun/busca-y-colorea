import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { clampCamera, strokeRegion } from "../src/coloring.js";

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
  const frame = { viewW: 300, viewH: 400, boardW: 300, boardH: 400, min: 1, max: 5 };

  it("centra el tablero ampliado y no deja hueco en el visor", () => {
    const fit = clampCamera({ scale: 2, x: 150 - 150 * 2, y: 200 - 200 * 2 }, frame);
    assert.equal(fit.scale, 2);
    assert.equal(fit.x, -150);
    assert.equal(fit.y, -200);
    const visW = frame.boardW * fit.scale;
    const visH = frame.boardH * fit.scale;
    assert.ok(fit.x <= 0.01 && fit.x + visW >= frame.viewW - 0.01);
    assert.ok(fit.y <= 0.01 && fit.y + visH >= frame.viewH - 0.01);
  });

  it("recorta un zoom enorme y un desplazamiento que se iría fuera", () => {
    const held = clampCamera({ scale: 12, x: 800, y: -900 }, frame);
    assert.equal(held.scale, 5);
    const visW = frame.boardW * held.scale;
    const visH = frame.boardH * held.scale;
    assert.ok(held.x <= 0.01 && held.x >= frame.viewW - visW - 0.01);
    assert.ok(held.y <= 0.01 && held.y >= frame.viewH - visH - 0.01);
    assert.ok(held.x + visW >= frame.viewW - 0.01);
    assert.ok(held.y + visH >= frame.viewH - 0.01);
  });

  it("con escala 1 el tablero queda quieto", () => {
    const held = clampCamera({ scale: 1, x: 40, y: -20 }, frame);
    assert.deepEqual(held, { scale: 1, x: 0, y: 0 });
  });

  it("acerca una esquina sin dejar margen vacío", () => {
    const small = { viewW: 200, viewH: 200, boardW: 200, boardH: 200, min: 1, max: 4 };
    const held = clampCamera({ scale: 2, x: 100 - 20 * 2, y: 100 - 30 * 2 }, small);
    assert.deepEqual(held, { scale: 2, x: 0, y: 0 });
  });
});
