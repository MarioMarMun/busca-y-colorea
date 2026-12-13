import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BOOKS } from "../src/books.js";
import { holeForGrid, holeInkFaults, phoneCell } from "../src/drawings.js";
import { drawingFor } from "../src/drawings.js";
import { EN } from "../src/i18n/en.js";
import { ES } from "../src/i18n/es.js";
import { detectLanguage, setLanguage, t } from "../src/i18n.js";
import { ENGLISH, puzzleWordFor } from "../src/lexicon.js";
import { gridById } from "../src/levels.js";

function memory() {
  const data = new Map();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value)),
  };
}

describe("idioma", () => {
  it("cambia todos los textos y recuerda la elección", () => {
    assert.deepEqual(Object.keys(EN).sort(), Object.keys(ES).sort());
    const store = memory();
    setLanguage("es", store);
    assert.equal(t("game.back"), "Volver");
    assert.equal(t("game.hint"), "Pista");
    assert.equal(t("diff.easy"), "FÁCIL");
    assert.equal(t("home.play"), "Jugar");
    setLanguage("en", store);
    assert.equal(store.getItem("busca-idioma"), "en");
    assert.equal(t("game.back"), "Back");
    assert.equal(t("game.hint"), "Hint");
    assert.equal(t("diff.hard"), "HARD");
    assert.equal(t("pay.sub"), "Every collection, no ads");
    assert.equal(t("world.navidad"), "Christmas");
    setLanguage("es", false);
  });

  it("elige español solo si el dispositivo está en español", () => {
    assert.equal(detectLanguage("es-ES"), "es");
    assert.equal(detectLanguage("en-US"), "en");
    assert.equal(detectLanguage("fr-FR"), "en");
  });
});

describe("huecos en inglés", () => {
  it("la palabra inglesa cabe y el hueco no deja letras vacías ni rozadas", () => {
    const samples = [
      ["GATO", "8"],
      ["CABALLO", "12"],
      ["MAGO", "8"],
      ["FAROLA", "8x10"],
      ["SEMAFORO", "10"],
      ["TIRANOSAURIO", "12"],
    ];
    assert.equal(puzzleWordFor("MAGO", "en"), "WIZARD");
    assert.equal(puzzleWordFor("FAROLA", "en"), "LAMPOST");
    assert.equal(puzzleWordFor("SEMAFORO", "en"), "SIGNAL");
    assert.equal(puzzleWordFor("TIRANOSAURIO", "en"), "TYRANNOSAUR");
    for (const book of BOOKS) {
      for (const level of book.levels) {
        const grid = gridById(level.grid);
        const word = ENGLISH[level.word];
        assert.match(word, /^[A-Z]{2,12}$/);
        assert.ok(word.length <= Math.max(grid.rows, grid.cols), `${level.word} ${word}`);
      }
    }
    for (const [name, gridId] of samples) {
      const grid = gridById(gridId);
      const drawing = drawingFor(name);
      const sought = puzzleWordFor(name, "en");
      for (const dpr of [3, 2]) {
        const hole = holeForGrid(grid.rows, grid.cols, name, null, sought);
        const cell = phoneCell(grid.rows, grid.cols);
        const faults = holeInkFaults(hole, drawing, grid.rows, grid.cols, cell, null, dpr);
        assert.equal(faults.empty.length, 0, `${name} ${sought}`);
        assert.equal(faults.touching, 0, name);
        assert.equal(faults.gap, 0, name);
        assert.equal(faults.clipped, 0, name);
      }
    }
  });
});
