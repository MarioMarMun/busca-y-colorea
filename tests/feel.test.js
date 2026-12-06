import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { markerRadius, smoothPoint, stampSolid } from "../src/brush.js";
import { glyphBox, glyphStroke, lineEndsInPixels, paintPoint, wordLineThickness } from "../src/game.js";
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

  it("pinta las letras con un color opaco, sin velo", () => {
    const log = [];
    const ctx = {
      save() {},
      restore() {},
      beginPath() {},
      moveTo(x, y) {
        log.push(["move", x, y]);
      },
      lineTo(x, y) {
        log.push(["line", x, y]);
      },
      stroke() {
        log.push(["stroke"]);
      },
      arc() {
        log.push(["arc"]);
      },
      fill() {
        log.push(["fill"]);
      },
    };
    stampSolid(ctx, 10, 12, 8, "#f4826c", false, { x: 2, y: 4 });
    assert.equal(ctx.globalAlpha, 1);
    assert.equal(ctx.globalCompositeOperation, "source-over");
    assert.equal(ctx.fillStyle, "#f4826c");
    assert.equal(ctx.strokeStyle, "#f4826c");
    assert.equal(ctx.lineWidth, 16);
    assert.deepEqual(log, [["move", 2, 4], ["line", 10, 12], ["stroke"]]);
    assert.equal(typeof ctx.createRadialGradient, "undefined");

    stampSolid(ctx, 3, 3, 5, "#6fcbae", false, null);
    assert.equal(log.at(-1)[0], "fill");
    stampSolid(ctx, 3, 3, 5, "#6fcbae", true, null);
    assert.equal(ctx.globalCompositeOperation, "destination-out");
    assert.equal(ctx.globalAlpha, 1);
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

  it("sigue el dedo en la letra aunque la casilla sea más alta, en píxeles CSS", () => {
    const box = glyphBox(10, 80, 40, 56);
    assert.equal(box.width, 40);
    assert.equal(box.height, 40);
    assert.equal(box.top, 88);
    const center = paintPoint(30, 108, box, 128);
    assert.equal(center.x, 64);
    assert.equal(center.y, 64);
    const topOfLetter = paintPoint(30, 88, box, 128);
    assert.equal(topOfLetter.y, 0);
    assert.equal(paintPoint(30, 82, box, 128), null);
    const shifted = paintPoint(130, 508, glyphBox(110, 480, 40, 56), 128);
    assert.equal(shifted.x, 64);
    assert.equal(shifted.y, 64);
  });

  it("centra la raya en las casillas, también si son más altas que anchas", () => {
    const line = lineEndsInPixels({ x1: 0.5, y1: 1.5, x2: 3.5, y2: 1.5 }, 8, 8, 320, 448);
    assert.equal(line.x1, 20);
    assert.equal(line.y1, 84);
    assert.equal(line.x2, 140);
    assert.equal(line.y2, 84);
    const down = lineEndsInPixels({ x1: 1.5, y1: 0.5, x2: 1.5, y2: 3.5 }, 8, 8, 320, 448);
    assert.equal(down.x1, 60);
    assert.equal(down.y1, 28);
    assert.equal(down.x2, 60);
    assert.equal(down.y2, 196);
    const diagonal = lineEndsInPixels({ x1: 0.5, y1: 0.5, x2: 2.5, y2: 2.5 }, 8, 8, 320, 448);
    assert.equal(diagonal.x1, 20);
    assert.equal(diagonal.y1, 28);
    assert.equal(diagonal.x2, 100);
    assert.equal(diagonal.y2, 140);
    assert.ok(Math.abs(wordLineThickness(40, 56) - 14.4) < 1e-9);
    assert.ok(Math.abs(wordLineThickness(80, 80) - 28.8) < 1e-9);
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
      debugGrid: false,
      reminder: false,
      reminderHour: 18,
      language: "auto",
      largeType: false,
      dyslexia: false,
      contrast: false,
      reduceMotion: false,
    });
    assert.equal(normalizeSettings({ drawMode: "final", brush: "inventado" }).drawMode, "final");
    assert.equal(normalizeSettings({ drawMode: "final", brush: "inventado" }).brush, "rotulador");
    assert.equal(normalizeSettings({ volume: -3, palette: "inventada" }).volume, 0);
    assert.equal(normalizeSettings({ volume: -3, palette: "inventada" }).palette, "tropical");
    storage.getItem = () => "{";
    assert.deepEqual(loadSettings(storage), defaultSettings);
  });
});
