import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { drawingFor, drawingWords, holeForGrid, holeInkFaults, holeSlot, imageRect, phoneCell, retileHole, sceneSlot } from "../src/drawings.js";
import {
  cellInHole,
  countOccurrences,
  directionFamily,
  generateSolvable,
  generateWordSearch,
  lettersOf,
  normalizeWord,
  sameCells,
  snapLine,
  uniqueLetters,
} from "../src/generator.js";
import { BOOKS } from "../src/books.js";
import { difficultyLabel, grids, words } from "../src/levels.js";

function spell(grid, cells) {
  return cells.map(({ r, c }) => grid[r][c]).join("");
}

function bruteCount(grid, word) {
  const chars = Array.from(word.normalize("NFC"));
  const target = chars.join("");
  const reversed = chars.slice().reverse().join("");
  const length = chars.length;
  const rows = grid.length;
  const cols = grid[0].length;
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  let total = 0;

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      for (const [dr, dc] of dirs) {
        let text = "";
        let inside = true;
        for (let i = 0; i < length; i += 1) {
          const rr = r + dr * i;
          const cc = c + dc * i;
          if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) {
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
  const word = "LEON";
  const count = 10;
  const size = 10;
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
      const puzzle = generateWordSearch({ size, word, count, seed });
      assert.equal(puzzle.word, "LEON");
      assert.equal(puzzle.rows, size);
      assert.equal(puzzle.cols, size);
      assert.equal(puzzle.grid.length, size);
      assert.ok(puzzle.grid.every((row) => row.length === size));

      for (const row of puzzle.grid) {
        for (const letter of row) assert.ok(alphabet.has(letter), letter);
      }
      assert.ok(puzzle.grid.some((row) => row.includes("L")));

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

  it("arma cada palabra en cada tamaño, con exactamente N apariciones", () => {
    for (const grid of grids) {
      for (const name of words) {
        if (name.length > Math.max(grid.rows, grid.cols)) continue;
        const onThisGrid = BOOKS.some((book) => book.levels.some((level) => level.word === name && level.grid === grid.id));
        let puzzle;
        try {
          puzzle = generateWordSearch({
            rows: grid.rows,
            cols: grid.cols,
            word: name,
            count: grid.count,
            seed: 42,
          });
        } catch (error) {
          assert.equal(onThisGrid, false, `${name} ${grid.label} ${error.message}`);
          continue;
        }
        assert.equal(puzzle.rows, grid.rows);
        assert.equal(puzzle.cols, grid.cols);
        assert.equal(puzzle.word, name);
        assert.equal(countOccurrences(puzzle.grid, name), grid.count);
        assert.equal(bruteCount(puzzle.grid, name), grid.count);
        assert.ok(name.length <= Math.max(grid.rows, grid.cols));
      }
    }
  });
});

describe("solo letras de la palabra", () => {
  const samples = ["PEZ", "SOL", "PAN", "GATO", "QUESO", "PERRO", "CANGREJO", "ESTRELLA", "CALABAZA"];
  const seeds = [1, 7, 42];

  function assertExact(puzzle, name, count) {
    const alphabet = new Set(uniqueLetters(name));
    assert.equal(puzzle.word, name);
    assert.equal(puzzle.count, count);
    assert.equal(puzzle.occurrences.length, count);
    assert.equal(countOccurrences(puzzle.grid, name), count);
    assert.equal(bruteCount(puzzle.grid, name), count);
    for (const row of puzzle.grid) {
      for (const letter of row) {
        if (letter == null) continue;
        assert.ok(alphabet.has(letter), `${name} tiene ${letter}`);
      }
    }
  }

  it("en cada tamaño, palabras cortas y largas salen exactamente N veces", () => {
    for (const grid of grids) {
      for (const name of samples) {
        for (const seed of seeds) {
          const puzzle = generateWordSearch({
            rows: grid.rows,
            cols: grid.cols,
            word: name,
            count: grid.count,
            seed,
          });
          assertExact(puzzle, name, grid.count);
        }
      }
    }
  });

  it("también alrededor del dibujo", () => {
    for (const grid of grids) {
      const hole = holeForGrid(grid.rows, grid.cols);
      for (const name of ["PEZ", "SOL", "GATO", "CANGREJO", "ESTRELLA"]) {
        const puzzle = generateWordSearch({
          rows: grid.rows,
          cols: grid.cols,
          word: name,
          count: grid.count,
          seed: 11,
          hole,
        });
        assertExact(puzzle, name, grid.count);
        for (let r = 0; r < grid.rows; r += 1) {
          for (let c = 0; c < grid.cols; c += 1) {
            const letter = puzzle.grid[r][c];
            if (cellInHole({ r, c }, hole)) assert.equal(letter, null);
            else assert.equal(typeof letter, "string");
          }
        }
      }
    }
  });

  it("nombra la dificultad según el tamaño", () => {
    assert.equal(difficultyLabel(grids[0]), "FÁCIL");
    assert.equal(difficultyLabel(grids[1]), "MEDIO");
    assert.equal(difficultyLabel(grids[2]), "MEDIO");
    assert.equal(difficultyLabel(grids[3]), "DIFÍCIL");
    assert.equal(difficultyLabel(grids[4]), "DIFÍCIL");
    assert.deepEqual(
      grids.map((grid) => grid.count),
      [6, 7, 8, 9, 10],
    );
  });

  it("baja el número si no caben tantas y el tablero sigue siendo exacto", () => {
    assert.throws(() => generateWordSearch({ size: 8, word: "CALABAZA", count: 40, seed: 1 }));
    const puzzle = generateSolvable({
      size: 8,
      word: "GATO",
      count: 6,
      seed: 3,
    });
    assert.equal(puzzle.adjusted, false);
    assert.equal(puzzle.requestedCount, 6);
    assertExact(puzzle, "GATO", 6);

    const hole = holeForGrid(8, 8);
    const tight = generateSolvable({
      size: 8,
      word: "CALABAZA",
      count: 8,
      seed: 2,
      hole,
      minCount: 2,
      maxAttempts: 40,
    });
    assert.equal(tight.adjusted, true);
    assert.equal(tight.requestedCount, 8);
    assert.ok(tight.count < 8);
    assert.ok(tight.count >= 2);
    assertExact(tight, "CALABAZA", tight.count);
  });
});

describe("dibujos", () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const scenes = ["LEON", "GATO", "PEZ", "CANGREJO", "FLOR", "SOL", "CASA"];

  function pngInfo(rel) {
    const buf = readFileSync(join(root, "public", rel));
    assert.equal(buf.toString("ascii", 1, 4), "PNG");
    return {
      width: buf.readUInt32BE(16),
      height: buf.readUInt32BE(20),
      color: buf[25],
    };
  }

  it("tiene los escenarios pedidos y deja el resto sin dibujo", () => {
    const names = drawingWords();
    assert.equal(names.length, 243);
    for (const name of names) assert.ok(words.includes(name), name);
    for (const name of scenes) {
      const drawing = drawingFor(name);
      assert.ok(drawing.regionCount >= 3, name);
      assert.ok(drawing.regionCount <= 254, name);
      assert.ok(drawing.label.includes(" "), drawing.label);
      assert.ok(drawing.width >= 64 && drawing.height >= 64, name);
      const line = pngInfo(drawing.image);
      const zones = pngInfo(drawing.zones);
      assert.equal(line.color, 6, name);
      assert.equal(zones.color, 0, name);
      assert.equal(line.width, drawing.width, name);
      assert.equal(line.height, drawing.height, name);
      assert.equal(drawing.ink?.length, 96 * 96, name);
      assert.equal(zones.width, drawing.width, name);
      assert.equal(zones.height, drawing.height, name);
    }
    assert.equal(drawingFor("MAR"), null);
    assert.equal(drawingFor("leon"), drawingFor("LEON"));
  });

  it("reserva un hueco apaisado abajo a la derecha", () => {
    assert.deepEqual(holeForGrid(8, 8), { r: 5, c: 3, rows: 3, cols: 5 });
    assert.deepEqual(holeForGrid(10, 8), { r: 7, c: 3, rows: 3, cols: 5 });
    assert.deepEqual(holeForGrid(10, 10), { r: 7, c: 5, rows: 3, cols: 5 });
    assert.deepEqual(holeForGrid(12, 10), { r: 9, c: 5, rows: 3, cols: 5 });
    assert.deepEqual(holeForGrid(12, 12), { r: 9, c: 6, rows: 3, cols: 6 });
    assert.equal(holeForGrid(6, 6), null);
    const hole = holeForGrid(10, 10);
    assert.ok(hole.cols > hole.rows);
    assert.equal(hole.cols / hole.rows, 5 / 3);
    const places = new Set();
    for (const book of ["GATO", "RANA", "PEZ", "HOJA", "VELA", "SETA", "CASA", "SOL", "BALLENA"]) {
      const spot = holeForGrid(8, 8, book);
      assert.equal(holeSlot(book), holeSlot(book));
      assert.ok(spot.r >= 0 && spot.c >= 0);
      assert.ok(spot.r + spot.rows <= 8);
      assert.ok(spot.c + spot.cols <= 8);
      places.add(`${spot.r},${spot.c}`);
    }
    assert.ok(places.size >= 4, [...places].join(" "));
    const moved = holeForGrid(8, 8, "GATO");
    const puzzle = generateWordSearch({
      rows: 8,
      cols: 8,
      word: "GATO",
      count: 6,
      seed: 3,
      hole: moved,
    });
    assert.equal(puzzle.hole.r, moved.r);
    assert.equal(puzzle.hole.c, moved.c);
    assert.equal(countOccurrences(puzzle.grid, "GATO"), 6);
  });

  it("abre el hueco para que el dibujo mida lo mismo que en 8×8", () => {
    assert.deepEqual(
      grids.map((grid) => grid.label),
      ["8×8", "8×10", "10×10", "10×12", "12×12"],
    );
    const liked = {
      GATO: { r: 3, c: 2, rows: 2, cols: 4 },
      LEON: { r: 0, c: 2, rows: 3, cols: 3 },
      CASA: { r: 0, c: 4, rows: 3, cols: 4 },
      ARBOL: { r: 0, c: 2, rows: 4, cols: 3 },
    };
    for (const [name, spot] of Object.entries(liked)) {
      const hole = holeForGrid(8, 8, name);
      assert.equal(hole.fitRows ?? hole.rows, spot.rows, name);
      assert.equal(hole.fitCols ?? hole.cols, spot.cols, name);
      assert.ok(Math.abs((hole.fitR ?? hole.r) - spot.r) <= 1, name);
      assert.ok(Math.abs((hole.fitC ?? hole.c) - spot.c) <= 1, name);
      assert.ok(!hole.drawScale || hole.drawScale >= 1, name);
    }
    const gato = holeForGrid(8, 8, "GATO");
    assert.equal(cellInHole({ r: 3, c: 2 }, gato), true);
    assert.equal(cellInHole({ r: 4, c: 2 }, gato), true);
    assert.equal(cellInHole({ r: 0, c: 0 }, gato), false);
    const gatoSlot = sceneSlot(gato, { here: phoneCell(8, 8), ref: null });
    assert.equal(gatoSlot.cols, 4);
    assert.equal(gatoSlot.rows, 2);
    for (const name of drawingWords()) {
      const base = holeForGrid(8, 8, name);
      const baseCols = base.fitCols ?? base.cols;
      const baseRows = base.fitRows ?? base.rows;
      assert.equal(base.refCols, undefined, name);
      assert.equal(base.refRows, undefined, name);
      assert.ok(!base.drawScale || base.drawScale >= 1, name);
      for (const grid of grids) {
        const hole = holeForGrid(grid.rows, grid.cols, name);
        const scale = Math.max(grid.rows, grid.cols) / 8;
        assert.ok(hole.c >= 0 && hole.r >= 0, name);
        assert.ok(hole.c + hole.cols <= grid.cols, `${name} ${grid.label}`);
        assert.ok(hole.r + hole.rows <= grid.rows, `${name} ${grid.label}`);
        const anchorC = hole.fitC ?? hole.c;
        const anchorR = hole.fitR ?? hole.r;
        const anchorCols = hole.fitCols ?? hole.cols;
        const anchorRows = hole.fitRows ?? hole.rows;
        assert.ok(anchorCols + 1e-9 >= baseCols * scale - 1e-6, `${name} ${grid.label} ancla`);
        assert.ok(anchorRows + 1e-9 >= baseRows * scale - 1e-6, `${name} ${grid.label} ancla`);
        assert.ok(anchorC >= -0.05 && anchorR >= -0.05, name);
        assert.ok(anchorC + anchorCols <= grid.cols + 0.05, `${name} ${grid.label}`);
        assert.ok(anchorR + anchorRows <= grid.rows + 0.05, `${name} ${grid.label}`);
        assert.ok(!hole.drawScale || hole.drawScale >= 1, name);
        if (grid.cols === 8 && grid.rows === 8) {
          assert.equal(hole.refCols, undefined, name);
          continue;
        }
        assert.equal(hole.refCols, baseCols, name);
        assert.equal(hole.refRows, baseRows, name);
      }
    }
    const rabbit = holeForGrid(12, 12, "CONEJO");
    let rabbitCells = 0;
    for (let r = 0; r < 12; r += 1) {
      for (let c = 0; c < 12; c += 1) if (cellInHole({ r, c }, rabbit)) rabbitCells += 1;
    }
    const rabbitSlot = (rabbit.fitRows ?? rabbit.rows) * (rabbit.fitCols ?? rabbit.cols);
    assert.ok(rabbitCells < rabbitSlot, `${rabbitCells} < ${rabbitSlot}`);
  });

  it("no quita una letra si la tinta no entra en ella", () => {
    const mushroom = holeForGrid(10, 8, "SETA");
    assert.ok(Math.abs((mushroom.fitC ?? mushroom.c) - 1) <= 1);
    assert.equal(mushroom.fitCols ?? mushroom.cols, 5);
    const hole = { r: 0, c: 0, rows: 3, cols: 3, mask: [1, 1, 1, 1, 0, 1, 1, 1, 1] };
    const hits = new Uint8Array(9);
    hits[0] = 1;
    assert.equal(retileHole(hole, 3, 3, hits), true);
    assert.equal(cellInHole({ r: 0, c: 0 }, hole), true);
    assert.equal(cellInHole({ r: 0, c: 1 }, hole), false);
    assert.equal(cellInHole({ r: 1, c: 1 }, hole), false);
    assert.equal(hole.fitC, 0);
    const ring = { r: 0, c: 0, rows: 3, cols: 3, mask: [1, 1, 1, 1, 0, 1, 1, 1, 1] };
    const around = new Uint8Array([1, 1, 1, 1, 0, 1, 1, 1, 1]);
    assert.equal(retileHole(ring, 3, 3, around), true);
    assert.equal(cellInHole({ r: 1, c: 1 }, ring), true);
  });

  // Casillas medidas. En la tableta la letra ocupa la casilla entera (es cuadrada).
  const IPAD_CELLS = {
    "8x8": { cellW: 86.421875, cellH: 86.421875 },
    "8x10": { cellW: 80, cellH: 80 },
    "10x10": { cellW: 69.78125, cellH: 69.78125 },
    "10x12": { cellW: 67.140625, cellH: 67.140625 },
    "12x12": { cellW: 58.515625, cellH: 58.515625 },
  };
  const ANDROID_CELLS = {
    "8x8": { cellW: 84.03125, cellH: 84.03125 },
    "8x10": { cellW: 84.03125, cellH: 84.03125 },
    "10x10": { cellW: 67.859375, cellH: 67.859375 },
    "10x12": { cellW: 67.859375, cellH: 67.859375 },
    "12x12": { cellW: 56.90625, cellH: 56.90625 },
  };
  const SCREENS = [
    { name: "teléfono", table: null, dpr: 3 },
    { name: "iPad", table: IPAD_CELLS, dpr: 2 },
    { name: "tableta", table: ANDROID_CELLS, dpr: 2 },
  ];

  function screenLayout(screen, grid) {
    if (!screen.table) return null;
    const key = `${grid.cols}x${grid.rows}`;
    const square = grid.cols === 8 && grid.rows === 8;
    return { cell: screen.table[key], ref: square ? null : screen.table["8x8"], dpr: screen.dpr };
  }

  it("deja aire entre la letra y la tinta y no recorta el dibujo", () => {
    const gatoDrawing = drawingFor("GATO");
    const gatoCell = phoneCell(8, 8);
    const fitted = imageRect({ c: 2, r: 3, cols: 4, rows: 2 }, gatoDrawing, gatoCell.cellW, gatoCell.cellH);
    assert.ok(fitted.w > 3.4 && fitted.w < 4, `ancho ${fitted.w}`);
    assert.ok(fitted.h > 1.4 && fitted.h < 1.8, `alto ${fitted.h}`);
    for (const name of drawingWords()) {
      const drawing = drawingFor(name);
      for (const screen of SCREENS) {
        const base = holeForGrid(8, 8, name, screenLayout(screen, { cols: 8, rows: 8 }));
        for (const grid of grids) {
          const layout = screenLayout(screen, grid);
          const hole = holeForGrid(grid.rows, grid.cols, name, layout);
          const cell = layout?.cell || phoneCell(grid.rows, grid.cols);
          const faults = holeInkFaults(hole, drawing, grid.rows, grid.cols, cell, layout?.ref || null, screen.dpr);
          const where = `${name} ${grid.label} ${screen.name}`;
          assert.equal(faults.clipped, 0, `${where} recorta ${faults.clipped}`);
          assert.equal(faults.touching, 0, `${where} roza ${faults.touching}`);
          assert.equal(faults.gap, 0, `${where} aire ${faults.gap}`);
          assert.deepEqual(faults.empty, [], `${where} vacías ${faults.empty.join(" ")}`);
          assert.ok(!hole.drawScale || hole.drawScale >= 1, where);
          if (grid.cols === 8 && grid.rows === 8) continue;
          const here = cell;
          const ref = layout?.ref || phoneCell(8, 8);
          const slot = sceneSlot(hole, { here, ref });
          const wide = slot.cols * here.cellW;
          const tall = slot.rows * here.cellH;
          const grown = hole.drawScale > 1 ? hole.drawScale : 1;
          const baseWide = (base.fitCols ?? base.cols) * ref.cellW * grown;
          const baseTall = (base.fitRows ?? base.rows) * ref.cellH * grown;
          assert.ok(wide + 0.75 >= (base.fitCols ?? base.cols) * ref.cellW, `${where} encoge`);
          assert.ok(Math.abs(wide - baseWide) < 0.75, `${where} ancho ${wide} ${baseWide}`);
          assert.ok(Math.abs(tall - baseTall) < 0.75, `${where} alto ${tall} ${baseTall}`);
        }
      }
    }
  });

  it("esconde la palabra alrededor del hueco de su dibujo", () => {
    for (const name of drawingWords()) {
      for (const grid of grids) {
        if (name.length > Math.max(grid.rows, grid.cols)) continue;
        const required = BOOKS.some((book) => book.levels.some((level) => level.word === name && level.grid === grid.id));
        for (const screen of SCREENS) {
        const hole = holeForGrid(grid.rows, grid.cols, name, screenLayout(screen, grid));
        let puzzle;
        try {
          puzzle = screen.table
            ? generateSolvable({
                rows: grid.rows,
                cols: grid.cols,
                word: name,
                count: grid.count,
                seed: 7,
                hole,
              })
            : generateWordSearch({
                rows: grid.rows,
                cols: grid.cols,
                word: name,
                count: grid.count,
                seed: 7,
                hole,
              });
        } catch (error) {
          assert.equal(required, false, `${name} ${grid.label} ${screen.name} ${error.message}`);
          continue;
        }
        if (screen.table) assert.ok(puzzle.count >= grid.count - 4, `${name} ${grid.label} ${screen.name} ${puzzle.count}`);
        assert.equal(countOccurrences(puzzle.grid, name), puzzle.count, `${name} ${grid.label} ${screen.name}`);
        let blanks = 0;
        for (let r = 0; r < grid.rows; r += 1) {
          for (let c = 0; c < grid.cols; c += 1) {
            if (cellInHole({ r, c }, hole)) {
              assert.equal(puzzle.grid[r][c], null);
              blanks += 1;
            } else {
              assert.equal(typeof puzzle.grid[r][c], "string");
            }
          }
        }
        assert.ok(blanks < grid.rows * grid.cols, name);
        assert.ok(blanks >= (screen.table ? 2 : 4), `${name} ${grid.label} ${screen.name} ${blanks}`);
        }
      }
    }
  });

  it("coloca exactamente N alrededor del dibujo", () => {
    const seeds = [1, 42, 99];
    for (const grid of grids) {
      const hole = holeForGrid(grid.rows, grid.cols);
      for (const name of drawingWords()) {
        if (name.length > Math.max(grid.rows, grid.cols)) continue;
        const required = BOOKS.some((book) => book.levels.some((level) => level.word === name && level.grid === grid.id));
        for (const seed of seeds) {
          let puzzle;
          try {
            puzzle = generateWordSearch({
              rows: grid.rows,
              cols: grid.cols,
              word: name,
              count: grid.count,
              seed,
              hole,
            });
          } catch (error) {
            assert.equal(required, false, `${name} ${grid.label} ${error.message}`);
            continue;
          }
          assert.equal(puzzle.hole.rows, hole.rows);
          assert.equal(countOccurrences(puzzle.grid, name), grid.count);
          assert.equal(bruteCount(puzzle.grid, name), grid.count);
          let blanks = 0;
          for (let r = 0; r < grid.rows; r += 1) {
            for (let c = 0; c < grid.cols; c += 1) {
              const letter = puzzle.grid[r][c];
              if (cellInHole({ r, c }, hole)) {
                assert.equal(letter, null);
                blanks += 1;
              } else {
                assert.equal(typeof letter, "string");
              }
            }
          }
          assert.equal(blanks, hole.rows * hole.cols);
          for (const occurrence of puzzle.occurrences) {
            assert.ok(occurrence.cells.every((cell) => !cellInHole(cell, hole)));
          }
        }
      }
    }
  });
});
