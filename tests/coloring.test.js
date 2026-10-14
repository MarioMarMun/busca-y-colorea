import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { clampLoupe, strokeRegion } from "../src/coloring.js";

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

describe("lupa del dibujo", () => {
  const box = {
    baseW: 80,
    baseH: 60,
    boardW: 300,
    boardH: 400,
    originX: 240,
    originY: 320,
    min: 1,
    max: 5,
  };

  it("centra el dibujo grande y no lo deja salir del tablero", () => {
    const fit = clampLoupe({ scale: 4, x: 300 / 2 - 240, y: 400 / 2 - 320 }, box);
    assert.ok(fit.scale <= 5 && fit.scale >= 1);
    const left = box.originX + fit.x - (box.baseW * fit.scale) / 2;
    const top = box.originY + fit.y - (box.baseH * fit.scale) / 2;
    const visW = box.baseW * fit.scale;
    const visH = box.baseH * fit.scale;
    if (visW >= box.boardW) {
      assert.ok(left <= 0.01);
      assert.ok(left + visW >= box.boardW - 0.01);
    } else {
      assert.ok(left >= -0.01);
      assert.ok(left + visW <= box.boardW + 0.01);
    }
    if (visH >= box.boardH) {
      assert.ok(top <= 0.01);
      assert.ok(top + visH >= box.boardH - 0.01);
    }
  });

  it("recorta un zoom enorme y un desplazamiento que se iría fuera", () => {
    const held = clampLoupe({ scale: 12, x: 800, y: -900 }, box);
    assert.equal(held.scale, 5);
    const visW = box.baseW * held.scale;
    const visH = box.baseH * held.scale;
    const left = box.originX + held.x - visW / 2;
    const top = box.originY + held.y - visH / 2;
    assert.ok(visW > box.boardW);
    assert.ok(left <= 0.01 && left + visW >= box.boardW - 0.01);
    assert.ok(visH < box.boardH);
    assert.ok(top >= -0.01 && top + visH <= box.boardH + 0.01);
  });
});
