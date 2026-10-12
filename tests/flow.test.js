import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { maskReach } from "../src/game.js";

const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");
const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");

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
