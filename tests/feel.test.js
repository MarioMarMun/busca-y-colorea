import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { markerRadius, smoothPoint } from "../src/brush.js";
import { glyphStroke } from "../src/game.js";
import { MARKERS, PALETTES, paletteById } from "../src/palette.js";
import { defaultSettings, loadSettings, normalizeSettings, saveSettings } from "../src/settings.js";

describe("pincel", () => {
  it("se afina cuando el dedo va rápido y se ensancha cuando va lento", () => {
    const slow = markerRadius(10, 0);
    const mid = markerRadius(10, 0.4);
    const fast = markerRadius(10, 2);
    assert.ok(slow > mid);
    assert.ok(mid > fast);
    assert.ok(fast >= 7.8);
    assert.ok(slow <= 11.6);
  });

  it("suaviza el trazo sin saltar hasta el dedo", () => {
    const next = smoothPoint({ x: 0, y: 0 }, { x: 10, y: 0 }, 0.5);
    assert.equal(next.x, 5);
    assert.equal(next.y, 0);
    assert.deepEqual(smoothPoint(null, { x: 3, y: 4 }), { x: 3, y: 4 });
  });
});

describe("letras", () => {
  it("deja un solo trazo fino, igual en píxeles de pantalla en todos los tamaños", () => {
    for (const cell of [28, 36, 44, 52]) {
      const stroke = glyphStroke(cell, 390);
      assert.equal(stroke.outlinePx, 1.6);
      assert.ok(Math.abs(stroke.t * (cell / 100) - 1.6) < 0.02);
      assert.ok(stroke.inner * (cell / 100) <= 1.41);
    }
    for (const cell of [56, 68, 80]) {
      const stroke = glyphStroke(cell, 820);
      assert.equal(stroke.outlinePx, 2.2);
      assert.ok(Math.abs(stroke.t * (cell / 100) - 2.2) < 0.02);
    }
    assert.equal(defaultSettings.palette, "tropical");
  });
});

describe("paletas", () => {
  it("ofrece cuatro paletas armónicas y conserva el coral clásico", () => {
    assert.ok(PALETTES.length >= 4);
    assert.deepEqual(
      PALETTES.slice(0, 4).map((palette) => palette.name),
      ["Pastel", "Tropical", "Otoño", "Clásica"],
    );
    for (const palette of PALETTES) {
      assert.equal(palette.colors.length, 8);
      const hexes = new Set(palette.colors.map((marker) => marker.color));
      assert.equal(hexes.size, 8);
      for (const marker of palette.colors) {
        assert.match(marker.color, /^#[0-9a-f]{6}$/);
        assert.ok(marker.name);
      }
    }
    assert.equal(paletteById("clasica").colors[0].color, "#e07a5f");
    assert.deepEqual(
      paletteById("tropical").colors.map((marker) => marker.color),
      ["#f4826c", "#6fcbae", "#f6b73c", "#b69ce0", "#f7b98f", "#45b3c8", "#ec7aa6", "#9ccb62"],
    );
    assert.equal(MARKERS.some((marker) => marker.color === "#6aa4b0"), true);
    assert.equal(paletteById("no-existe").id, "clasica");
  });
});

describe("ajustes", () => {
  it("guarda música, sonidos, vibración, volumen y paleta", () => {
    const memory = new Map();
    const storage = {
      getItem: (key) => memory.get(key) ?? null,
      setItem: (key, value) => memory.set(key, value),
    };
    assert.deepEqual(loadSettings(storage), defaultSettings);
    saveSettings({ music: false, sounds: true, vibrate: false, volume: 1.4, palette: "otono" }, storage);
    assert.deepEqual(loadSettings(storage), {
      music: false,
      sounds: true,
      vibrate: false,
      volume: 1,
      palette: "otono",
      drawMode: "dentro",
      brush: "rotulador",
    });
    assert.equal(normalizeSettings({ drawMode: "final", brush: "inventado" }).drawMode, "final");
    assert.equal(normalizeSettings({ drawMode: "final", brush: "inventado" }).brush, "rotulador");
    assert.equal(normalizeSettings({ volume: -3, palette: "inventada" }).volume, 0);
    assert.equal(normalizeSettings({ volume: -3, palette: "inventada" }).palette, "tropical");
    storage.getItem = () => "{";
    assert.deepEqual(loadSettings(storage), defaultSettings);
  });
});
