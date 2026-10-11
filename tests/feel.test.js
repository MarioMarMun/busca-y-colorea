import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { markerRadius, smoothPoint } from "../src/brush.js";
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
      theme: "auto",
      textSize: "normal",
    });
    assert.equal(normalizeSettings({ drawMode: "final", brush: "inventado" }).drawMode, "final");
    assert.equal(normalizeSettings({ drawMode: "final", brush: "inventado" }).brush, "rotulador");
    assert.equal(normalizeSettings({ volume: -3, palette: "inventada" }).volume, 0);
    assert.equal(normalizeSettings({ volume: -3, palette: "inventada" }).palette, "pastel");
    storage.getItem = () => "{";
    assert.deepEqual(loadSettings(storage), defaultSettings);
  });
});
