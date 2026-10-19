import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { maskReach } from "../src/game.js";
import { chapterScene } from "../src/doodles.js";
import { TUTORIAL_ID, noteBand, tutorialPending } from "../src/tutorial.js";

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
    assert.match(shell, /Colección \$\{bookIndex \+ 1\}`/);
    assert.equal(shell.includes("de ${BOOKS.length}"), false);
    assert.equal(shell.includes('className = "fold"'), false);
    assert.match(shell, /page-curl/);
    assert.match(shell, /decodeImages/);
    assert.match(shell, /leaf\.animate/);
    assert.equal(shell.includes("fillFace(front, target)"), false);
    assert.match(css, /@keyframes curl-lift-next/);
    const liftAt = css.indexOf("@keyframes curl-lift-next");
    const lift = css.slice(liftAt, css.indexOf("@keyframes curl-lift-prev") + 180);
    assert.equal(lift.includes("infinite"), false);
    assert.match(css, /animation: curl-lift-next 0\.9s ease-in-out 1/);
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
    assert.equal(shell.includes("completed.length >= 3"), false);
    assert.match(shell, /className = "atlas"/);
    assert.match(shell, /mountColored/);
    assert.match(shell, /view.append\(header, atlas, play, daily\)/);
    assert.match(shell, /1440w/);
    assert.match(shell, /formatPainted/);
    assert.match(shell, /polaroid-foot/);
    const art = css.slice(css.indexOf(".world-art img {"), css.indexOf(".world-art img {") + 420);
    assert.match(art, /object-fit: contain/);
    assert.equal(/object-fit:\s*cover/.test(art), false);
    assert.match(art, /#000 82%/);
    assert.match(tutorial, /Saltar/);
    assert.match(settings, /Ver el tutorial/);
    assert.equal(tutorialPending({ completed: [], seen: [] }), true);
    assert.equal(tutorialPending({ completed: [], seen: [TUTORIAL_ID] }), false);
    assert.equal(tutorialPending({ completed: ["animales:0"], seen: [] }), false);
    assert.equal(game.includes('class="washi"'), false);
    const scene = chapterScene("animales");
    assert.equal(scene.includes("<pattern"), false);
    assert.match(scene, /translate/);
    const above = noteBand({ spotTop: 180, spotHeight: 360, hostHeight: 664, noteHeight: 120 });
    assert.equal(above.side, "above");
    assert.ok(above.top + 120 <= 180);
    const below = noteBand({ spotTop: 40, spotHeight: 80, hostHeight: 664, noteHeight: 120 });
    assert.equal(below.side, "below");
    assert.ok(below.top >= 120);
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
