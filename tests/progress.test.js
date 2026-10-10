import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PAINT_RATIO, cellKey, claimCoveredOccurrences, isCovered } from "../src/progress.js";

function occurrence(cells) {
  return { found: false, cells };
}

describe("pintura", () => {
  it("el 60 % es el límite, ni un pelo menos", () => {
    assert.equal(PAINT_RATIO, 0.6);
    assert.equal(isCovered(0.599), false);
    assert.equal(isCovered(0.6), true);
    assert.equal(isCovered(1), true);
  });

  it("solo cuenta una aparición cuando todas sus letras llegan al 60 %", () => {
    const word = occurrence([
      { r: 0, c: 0 },
      { r: 0, c: 1 },
      { r: 0, c: 2 },
      { r: 0, c: 3 },
    ]);
    const coverage = new Map([
      ["0,0", 0.9],
      ["0,1", 0.7],
      ["0,2", 0.4],
      ["0,3", 1],
    ]);
    assert.deepEqual(claimCoveredOccurrences([word], coverage), []);
    assert.equal(word.found, false);

    coverage.set("0,2", 0.6);
    const found = claimCoveredOccurrences([word], coverage);
    assert.equal(found.length, 1);
    assert.equal(word.found, true);
    assert.deepEqual(claimCoveredOccurrences([word], coverage), []);
  });

  it("pintar letras sueltas no completa una palabra", () => {
    const word = occurrence([
      { r: 1, c: 1 },
      { r: 1, c: 2 },
      { r: 1, c: 3 },
      { r: 1, c: 4 },
    ]);
    const coverage = new Map([
      ["0,0", 1],
      ["4,4", 1],
      ["1,1", 1],
    ]);
    assert.deepEqual(claimCoveredOccurrences([word], coverage), []);
  });

  it("una letra compartida vale para cada aparición, y borrar no descuenta la ya hallada", () => {
    const horizontal = occurrence([
      { r: 0, c: 0 },
      { r: 0, c: 1 },
      { r: 0, c: 2 },
      { r: 0, c: 3 },
    ]);
    const vertical = occurrence([
      { r: 0, c: 3 },
      { r: 1, c: 3 },
      { r: 2, c: 3 },
      { r: 3, c: 3 },
    ]);
    const coverage = new Map();
    for (const cell of horizontal.cells) coverage.set(cellKey(cell), 0.75);

    const first = claimCoveredOccurrences([horizontal, vertical], coverage);
    assert.deepEqual(first, [horizontal]);
    assert.equal(vertical.found, false);

    for (const cell of vertical.cells) coverage.set(cellKey(cell), 0.8);
    const second = claimCoveredOccurrences([horizontal, vertical], coverage);
    assert.deepEqual(second, [vertical]);

    coverage.set(cellKey({ r: 0, c: 3 }), 0.1);
    const afterErase = claimCoveredOccurrences([horizontal, vertical], coverage);
    assert.deepEqual(afterErase, []);
    assert.equal(horizontal.found, true);
    assert.equal(vertical.found, true);
    assert.equal(isCovered(coverage.get("0,3")), false);
  });
});
