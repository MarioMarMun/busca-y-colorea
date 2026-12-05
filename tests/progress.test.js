import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MARKERS } from "../src/palette.js";
import {
  PAINT_RATIO,
  brushForWord,
  sealedPaint,
  canRetouch,
  cellKey,
  cheerMessage,
  claimCoveredOccurrences,
  claimWordInk,
  dominantColor,
  firstLetterCell,
  isCovered,
  isReady,
  keepLockColor,
  lineThrough,
  lockCells,
  nearestMarker,
  wordInkAt,
} from "../src/progress.js";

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

  it("al completar, la letra compartida queda bloqueada y ya cuenta para la otra", () => {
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
    for (const cell of horizontal.cells) coverage.set(cellKey(cell), 0.8);
    const locked = new Set();
    const first = claimCoveredOccurrences([horizontal, vertical], coverage, { locked });
    assert.deepEqual(first, [horizontal]);
    lockCells(locked, horizontal.cells);

    coverage.set("0,3", 0);
    assert.equal(isReady({ r: 0, c: 3 }, coverage, locked), true);
    assert.equal(isReady({ r: 1, c: 3 }, coverage, locked), false);
    assert.deepEqual(claimCoveredOccurrences([horizontal, vertical], coverage, { locked }), []);

    for (const cell of vertical.cells) {
      if (!locked.has(cellKey(cell))) coverage.set(cellKey(cell), 0.7);
    }
    const second = claimCoveredOccurrences([horizontal, vertical], coverage, { locked });
    assert.deepEqual(second, [vertical]);
    assert.equal(horizontal.found, true);
  });

  it("la raya une la primera letra con la última, también en diagonal", () => {
    assert.deepEqual(
      lineThrough([
        { r: 1, c: 1 },
        { r: 1, c: 2 },
        { r: 1, c: 3 },
        { r: 1, c: 4 },
      ]),
      { x1: 1.5, y1: 1.5, x2: 4.5, y2: 1.5 },
    );
    assert.deepEqual(
      lineThrough([
        { r: 6, c: 7 },
        { r: 5, c: 6 },
        { r: 4, c: 5 },
        { r: 3, c: 4 },
      ]),
      { x1: 7.5, y1: 6.5, x2: 4.5, y2: 3.5 },
    );
  });

  it("el color de la raya es el que más tinta tiene", () => {
    assert.equal(
      dominantColor(
        new Map([
          ["#e07a5f", 12],
          ["#6aa4b0", 40],
        ]),
      ),
      "#6aa4b0",
    );
    assert.equal(dominantColor(new Map()), null);
    assert.equal(nearestMarker(224, 122, 95, MARKERS), "#e07a5f");
    assert.equal(nearestMarker(230, 140, 110, MARKERS), "#e07a5f");
  });

  it("una palabra cerrada solo admite su propio color", () => {
    const coral = { type: "color", color: "#E07A5F" };
    const lago = { type: "color", color: "#6aa4b0" };
    assert.equal(canRetouch(null, coral), true);
    assert.equal(canRetouch("#e07a5f", coral), true);
    assert.equal(canRetouch("#e07a5f", lago), false);
    assert.equal(canRetouch("#e07a5f", { type: "erase" }), false);
    assert.equal(keepLockColor("#e07a5f", "#6aa4b0"), "#e07a5f");
    assert.equal(keepLockColor(null, "#6aa4b0"), "#6aa4b0");
  });

  it("la pista señala la primera letra, también si la palabra va al revés", () => {
    const cells = [
      { r: 0, c: 0 },
      { r: 0, c: 1 },
      { r: 0, c: 2 },
      { r: 0, c: 3 },
    ];
    assert.deepEqual(firstLetterCell(cells, ["L", "E", "O", "N"], "LEON"), cells[0]);
    assert.deepEqual(firstLetterCell(cells, ["N", "O", "E", "L"], "LEON"), cells[3]);
  });

  it("el 60 % no elige el color: la primera tinta de la palabra se queda", () => {
    const across = occurrence([
      { r: 0, c: 0 },
      { r: 0, c: 1 },
      { r: 0, c: 2 },
    ]);
    const down = occurrence([
      { r: 0, c: 2 },
      { r: 1, c: 2 },
      { r: 2, c: 2 },
    ]);
    const words = [across, down];
    assert.equal(wordInkAt(words, { r: 0, c: 0 }), null);
    assert.equal(claimWordInk(words, { r: 0, c: 0 }, "#F4826C"), "#F4826C");
    assert.equal(across.ink, "#F4826C");
    assert.equal(down.ink, undefined);
    assert.equal(claimWordInk(words, { r: 0, c: 1 }, "#6FCBAE"), "#F4826C");
    assert.equal(across.ink, "#F4826C");
    assert.equal(claimWordInk(words, { r: 0, c: 2 }, "#6FCBAE"), "#F4826C");
    assert.equal(down.ink, "#F4826C");
    assert.equal(wordInkAt(words, { r: 2, c: 2 }), "#F4826C");
    const other = brushForWord("#F4826C", { type: "color", color: "#6FCBAE", id: "menta" });
    assert.equal(other.snapped, false);
    assert.equal(other.color, "#6FCBAE");
    assert.equal(brushForWord("#F4826C", { type: "erase", id: "goma" }).type, "erase");
    assert.equal(sealedPaint(null, { type: "color", color: "#6FCBAE" }), "open");
    assert.equal(sealedPaint("#F4826C", { type: "color", color: "#F4826C" }), "ok");
    assert.equal(sealedPaint("#f4826c", { type: "color", color: "#F4826C" }), "ok");
    assert.equal(sealedPaint("#F4826C", { type: "color", color: "#6FCBAE" }), "block");
    assert.equal(sealedPaint("#F4826C", { type: "erase", id: "goma" }), "block");
  });

  it("los ánimos cambian y no repiten el anterior", () => {
    const first = cheerMessage(1, null, () => 0);
    const second = cheerMessage(1, first, () => 0);
    assert.notEqual(first, second);
    assert.equal(cheerMessage(2, first, () => 0), "¡Dos de golpe!");
    assert.equal(cheerMessage(3, first, () => 0), "¡3 de golpe!");
  });
});
