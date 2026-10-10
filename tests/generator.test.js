import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  countOccurrences,
  directionFamily,
  generateFromLevel,
  generateWordSearch,
  lettersOf,
  normalizeWord,
  sameCells,
  snapLine,
  uniqueLetters,
} from "../src/generator.js";
import { levels } from "../src/levels.js";

function spell(grid, cells) {
  return cells.map(({ r, c }) => grid[r][c]).join("");
}

function bruteCount(grid, word) {
  const chars = Array.from(word.normalize("NFC"));
  const target = chars.join("");
  const reversed = chars.slice().reverse().join("");
  const length = chars.length;
  const size = grid.length;
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  let total = 0;

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      for (const [dr, dc] of dirs) {
        let text = "";
        let inside = true;
        for (let i = 0; i < length; i += 1) {
          const rr = r + dr * i;
          const cc = c + dc * i;
          if (rr < 0 || cc < 0 || rr >= size || cc >= size) {
            inside = false;
            break;
          }
          text += grid[rr][cc];
        }
        if (inside && (text === target || text === reversed)) total += 1;
      }
    }
  }

  return total;
}

describe("acentos", () => {
  it("conserva la Ó y unifica el acento descompuesto", () => {
    assert.equal(normalizeWord("león"), "LEÓN");
    assert.equal(normalizeWord("leo\u0301n"), "LEÓN");
    assert.equal(normalizeWord("leon"), "LEON");
    assert.deepEqual(lettersOf("LEÓN"), ["L", "E", "Ó", "N"]);
  });
});

describe("recuento", () => {
  it("cuenta una sola vez la palabra y su reverso en las mismas casillas", () => {
    const forward = [
      ["L", "E", "Ó", "N"],
      ["A", "A", "A", "A"],
      ["A", "A", "A", "A"],
      ["A", "A", "A", "A"],
    ];
    const backward = [
      ["N", "Ó", "E", "L"],
      ["A", "A", "A", "A"],
      ["A", "A", "A", "A"],
      ["A", "A", "A", "A"],
    ];
    assert.equal(countOccurrences(forward, "LEÓN"), 1);
    assert.equal(countOccurrences(backward, "LEÓN"), 1);
  });

  it("no duplica un palíndromo", () => {
    const grid = [
      ["O", "J", "O", "A"],
      ["A", "A", "A", "A"],
      ["A", "A", "A", "A"],
      ["A", "A", "A", "A"],
    ];
    assert.equal(countOccurrences(grid, "OJO"), 1);
  });

  it("cuenta apariciones que comparten una letra", () => {
    const grid = [
      ["L", "E", "Ó", "N"],
      ["E", "A", "A", "A"],
      ["Ó", "A", "A", "A"],
      ["N", "A", "A", "A"],
    ];
    assert.equal(countOccurrences(grid, "LEÓN"), 2);
  });
});

describe("arrastre", () => {
  it("ajusta a horizontal, vertical, diagonal y al revés", () => {
    assert.deepEqual(
      snapLine({ r: 2, c: 2 }, { r: 2, c: 6 }, 10).map((cell) => cell.c),
      [2, 3, 4, 5, 6],
    );
    assert.deepEqual(
      snapLine({ r: 1, c: 4 }, { r: 5, c: 4 }, 10).map((cell) => cell.r),
      [1, 2, 3, 4, 5],
    );
    assert.deepEqual(
      snapLine({ r: 3, c: 8 }, { r: 3, c: 4 }, 10).map((cell) => cell.c),
      [8, 7, 6, 5, 4],
    );
    assert.deepEqual(snapLine({ r: 0, c: 0 }, { r: 3, c: 3 }, 10), [
      { r: 0, c: 0 },
      { r: 1, c: 1 },
      { r: 2, c: 2 },
      { r: 3, c: 3 },
    ]);
    assert.deepEqual(snapLine({ r: 5, c: 5 }, { r: 2, c: 2 }, 10), [
      { r: 5, c: 5 },
      { r: 4, c: 4 },
      { r: 3, c: 3 },
      { r: 2, c: 2 },
    ]);
  });

  it("una desviación pequeña no cambia de dirección y no se sale del tablero", () => {
    const line = snapLine({ r: 4, c: 1 }, { r: 5, c: 6 }, 10);
    assert.ok(line.every((cell) => cell.r === 4));
    assert.equal(line.length, 6);

    const clipped = snapLine({ r: 0, c: 0 }, { r: 0, c: 40 }, 10);
    assert.equal(clipped.length, 10);
    assert.deepEqual(clipped.at(-1), { r: 0, c: 9 });
  });
});

describe("generador", () => {
  const level = levels[0];
  const word = level.words[0].word;
  const count = level.words[0].count;
  const size = level.gridSize;
  const seeds = [1, 2, 3, 7, 11, 42, 99, 128, 256, 2026, 9001, 20261010];

  it("repite la misma cuadrícula con la misma semilla", () => {
    const first = generateWordSearch({ size, word, count, seed: 7 });
    const second = generateWordSearch({ size, word, count, seed: 7 });
    assert.deepEqual(first.grid, second.grid);
    assert.deepEqual(
      first.occurrences.map((occurrence) => occurrence.key),
      second.occurrences.map((occurrence) => occurrence.key),
    );
  });

  it("deja exactamente N apariciones y solo letras de la palabra", () => {
    const alphabet = new Set(uniqueLetters(word));
    const forward = lettersOf(word).join("");
    const backward = lettersOf(word).slice().reverse().join("");
    let mixedDirections = 0;

    for (const seed of seeds) {
      const puzzle = generateFromLevel(level, seed);
      assert.equal(puzzle.word, "LEÓN");
      assert.equal(puzzle.grid.length, size);
      assert.ok(puzzle.grid.every((row) => row.length === size));

      for (const row of puzzle.grid) {
        for (const letter of row) assert.ok(alphabet.has(letter), letter);
      }
      assert.ok(puzzle.grid.some((row) => row.includes("Ó")));

      assert.equal(countOccurrences(puzzle.grid, word), count);
      assert.equal(bruteCount(puzzle.grid, word), count);
      assert.equal(puzzle.occurrences.length, count);

      const keys = new Set(puzzle.occurrences.map((occurrence) => occurrence.key));
      assert.equal(keys.size, count);

      const families = new Set();
      for (const occurrence of puzzle.occurrences) {
        assert.equal(occurrence.cells.length, forward.length);
        const text = spell(puzzle.grid, occurrence.cells);
        assert.ok(text === forward || text === backward, text);
        assert.equal(
          puzzle.occurrences.filter((other) => sameCells(other.cells, occurrence.cells)).length,
          1,
        );
        families.add(directionFamily(occurrence.cells));
        const reversed = occurrence.cells.slice().reverse();
        assert.equal(sameCells(occurrence.cells, reversed), true);
      }
      if (families.size >= 2) mixedDirections += 1;
    }

    assert.ok(mixedDirections >= seeds.length - 2);
  });

  it("arma varios tableros dentro de un tiempo razonable", () => {
    const started = performance.now();
    for (let seed = 0; seed < 8; seed += 1) {
      generateWordSearch({ size, word, count, seed });
    }
    const elapsed = performance.now() - started;
    assert.ok(elapsed < 8000, `demasiado lento: ${Math.round(elapsed)} ms`);
  });

  it("cambia la cuadrícula cuando cambia la semilla", () => {
    const base = JSON.stringify(generateWordSearch({ size, word, count, seed: 1 }).grid);
    const different = [2, 3, 4, 5, 6].some((seed) => {
      const grid = generateWordSearch({ size, word, count, seed }).grid;
      return JSON.stringify(grid) !== base;
    });
    assert.equal(different, true);
  });

  it("cuenta un palíndromo una sola vez por trazo", () => {
    const puzzle = generateWordSearch({ size: 8, word: "OJO", count: 4, seed: 5 });
    assert.equal(countOccurrences(puzzle.grid, "OJO"), 4);
    assert.equal(bruteCount(puzzle.grid, "OJO"), 4);
    assert.ok(puzzle.grid.flat().every((letter) => "OJO".includes(letter)));
  });
});
