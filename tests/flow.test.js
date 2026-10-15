import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { maskReach } from "../src/game.js";
import { TUTORIAL_ID, tutorialPending } from "../src/tutorial.js";

const shell = readFileSync(new URL("../src/shell.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");
const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");
const tutorial = readFileSync(new URL("../src/tutorial.js", import.meta.url), "utf8");
const settings = readFileSync(new URL("../src/settings-panel.js", import.meta.url), "utf8");

describe("recorrido", () => {
  it("no cuenta una historia y el tamaño se elige solo en la prueba", () => {
    assert.equal(shell.includes("Lumi"), false);
    assert.equal(shell.includes("Capítulo"), false);
    assert.equal(shell.includes("Cuaderno"), false);
    assert.match(shell, /Colección/);
    assert.match(shell, /className = "flow-play"/);
    assert.match(game, /prueba/);
    assert.match(game, /showSizes = prueba \|\| settings\.debugGrid/);
  });

  it("el camino no salta de colección y el tutorial se puede saltar", () => {
    assert.equal(shell.includes("pack-row"), false);
    assert.equal(shell.includes("chapter-pills"), false);
    assert.match(shell, /tutorialPending/);
    assert.match(shell, /dioramaMarkup/);
    assert.match(shell, /completed\.length >= 1/);
    assert.match(shell, /completed\.length >= 3/);
    assert.match(tutorial, /Saltar/);
    assert.match(settings, /Ver el tutorial/);
    assert.equal(tutorialPending({ completed: [], seen: [] }), true);
    assert.equal(tutorialPending({ completed: [], seen: [TUTORIAL_ID] }), false);
    assert.equal(tutorialPending({ completed: ["animales:0"], seen: [] }), false);
  });
});

describe("pista y relleno", () => {
  it("la pista brilla en el sitio, sin escala ni salto", () => {
    const glowAt = css.indexOf("@keyframes pista-glow");
    assert.ok(glowAt > 0);
    const glow = css.slice(glowAt, css.indexOf("}", css.indexOf("}", glowAt) + 1) + 1);
    assert.equal(/transform|scale\(/.test(glow), false);
    assert.equal(css.includes("@keyframes blink"), false);
    const ruleAt = css.indexOf(".cell.pista .glyph");
    const rule = css.slice(ruleAt, ruleAt + 160);
    assert.equal(/scale\(/.test(rule), false);
    assert.equal(rule.includes("blink"), false);
  });

  it("llegar al 60 % no rellena la letra sola", () => {
    assert.equal(game.includes("fillLetter"), false);
    assert.equal(game.includes("state.flat"), false);
    assert.match(game, /state\.ratio = measureRatio\(state\)/);
    assert.match(game, /is-line/);
    assert.ok(maskReach(3.5, 4) > 3.5);
    assert.ok(maskReach(3.5, 4) < 3.5 + 4);
  });
});
