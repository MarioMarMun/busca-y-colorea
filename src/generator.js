/**
 * Generador de sopa de letras para colorear.
 *
 * Coloca exactamente `count` apariciones de una palabra en las 8 direcciones.
 * El resto de casillas se rellena solo con letras de esa palabra, y el
 * resultado se comprueba: la cuadrícula terminada contiene exactamente
 * esas apariciones (leerla al revés es la misma, no una extra).
 */

const CANONICAL_DIRS = [
  { dr: 0, dc: 1 },
  { dr: 1, dc: 0 },
  { dr: 1, dc: 1 },
  { dr: 1, dc: -1 },
];

const EIGHT_DIRS = [
  [0, 1],
  [0, -1],
  [1, 0],
  [-1, 0],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];

export function normalizeWord(word) {
  return Array.from(word.normalize("NFC").toLocaleUpperCase("es-ES")).join("");
}

export function lettersOf(word) {
  return Array.from(normalizeWord(word));
}

export function uniqueLetters(word) {
  return [...new Set(lettersOf(word))];
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function occKey(cells) {
  const forward = cells.map((cell) => `${cell.r},${cell.c}`).join(";");
  const backward = cells
    .slice()
    .reverse()
    .map((cell) => `${cell.r},${cell.c}`)
    .join(";");
  return forward < backward ? forward : backward;
}

export function sameCells(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  const same = (left, right) => left.r === right.r && left.c === right.c;
  if (a.every((cell, index) => same(cell, b[index]))) return true;
  const last = b.length - 1;
  return a.every((cell, index) => same(cell, b[last - index]));
}

export function directionFamily(cells) {
  if (cells.length < 2) return "h";
  const dr = Math.sign(cells[1].r - cells[0].r);
  const dc = Math.sign(cells[1].c - cells[0].c);
  if (dr === 0) return "h";
  if (dc === 0) return "v";
  return "d";
}

function inBounds(r, c, rows, cols = rows) {
  return r >= 0 && c >= 0 && r < rows && c < cols;
}

function dimensions(grid) {
  return { rows: grid.length, cols: grid[0]?.length ?? 0 };
}

function readsWord(grid, cells, target, reversed) {
  let text = "";
  for (const { r, c } of cells) {
    const letter = grid[r][c];
    if (!letter) return false;
    text += letter;
  }
  return text === target || text === reversed;
}

export function listOccurrences(grid, word) {
  const chars = lettersOf(word);
  const target = chars.join("");
  const reversed = chars.slice().reverse().join("");
  const length = chars.length;
  const { rows, cols } = dimensions(grid);
  const found = [];

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      for (const { dr, dc } of CANONICAL_DIRS) {
        const endR = r + dr * (length - 1);
        const endC = c + dc * (length - 1);
        if (!inBounds(endR, endC, rows, cols)) continue;

        const cells = [];
        let text = "";
        let complete = true;
        for (let i = 0; i < length; i += 1) {
          const rr = r + dr * i;
          const cc = c + dc * i;
          const letter = grid[rr][cc];
          if (!letter) {
            complete = false;
            break;
          }
          text += letter;
          cells.push({ r: rr, c: cc });
        }
        if (!complete) continue;
        if (text === target || text === reversed) {
          found.push({ cells, key: occKey(cells), text });
        }
      }
    }
  }

  return found;
}

export function countOccurrences(grid, word) {
  return listOccurrences(grid, word).length;
}

function windowsCovering(r, c, length, rows, cols) {
  const windows = [];
  for (const { dr, dc } of CANONICAL_DIRS) {
    for (let offset = 0; offset < length; offset += 1) {
      const startR = r - dr * offset;
      const startC = c - dc * offset;
      const endR = startR + dr * (length - 1);
      const endC = startC + dc * (length - 1);
      if (!inBounds(startR, startC, rows, cols) || !inBounds(endR, endC, rows, cols)) continue;
      const cells = [];
      for (let i = 0; i < length; i += 1) {
        cells.push({ r: startR + dr * i, c: startC + dc * i });
      }
      windows.push(cells);
    }
  }
  return windows;
}

function hasUnintendedTouching(grid, cells, target, reversed, allowedKeys) {
  const length = target.length;
  const { rows, cols } = dimensions(grid);
  const seen = new Set();

  for (const cell of cells) {
    for (const window of windowsCovering(cell.r, cell.c, length, rows, cols)) {
      const key = occKey(window);
      if (seen.has(key) || allowedKeys.has(key)) continue;
      seen.add(key);
      if (readsWord(grid, window, target, reversed)) return true;
    }
  }

  return false;
}

function shuffle(items, rng) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function emptyGrid(rows, cols) {
  return Array.from({ length: rows }, () => Array(cols).fill(null));
}

export function cellInHole(cell, hole) {
  if (!hole) return false;
  if (cell.r < hole.r || cell.c < hole.c || cell.r >= hole.r + hole.rows || cell.c >= hole.c + hole.cols) {
    return false;
  }
  if (!hole.mask) return true;
  return Boolean(hole.mask[(cell.r - hole.r) * hole.cols + (cell.c - hole.c)]);
}

function candidateSlots(rows, cols, chars, hole) {
  const length = chars.length;
  const slots = [];

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      for (const [dr, dc] of EIGHT_DIRS) {
        const endR = r + dr * (length - 1);
        const endC = c + dc * (length - 1);
        if (!inBounds(endR, endC, rows, cols)) continue;
        const cells = [];
        let blocked = false;
        for (let i = 0; i < length; i += 1) {
          const cell = { r: r + dr * i, c: c + dc * i, letter: chars[i] };
          if (cellInHole(cell, hole)) blocked = true;
          cells.push(cell);
        }
        if (blocked) continue;
        slots.push({ cells, key: occKey(cells) });
      }
    }
  }

  return slots;
}

function slotFamily(slot) {
  return directionFamily(slot.cells);
}

function interleave(slots, rng) {
  const groups = { h: [], v: [], d: [] };
  for (const slot of slots) groups[slotFamily(slot)].push(slot);
  groups.h = shuffle(groups.h, rng);
  groups.v = shuffle(groups.v, rng);
  groups.d = shuffle(groups.d, rng);

  const order = shuffle(["h", "v", "d"], rng);
  const max = Math.max(groups.h.length, groups.v.length, groups.d.length);
  const ordered = [];
  for (let i = 0; i < max; i += 1) {
    for (const key of order) {
      if (i < groups[key].length) ordered.push(groups[key][i]);
    }
  }
  return ordered;
}

function canPlace(grid, slot) {
  for (const { r, c, letter } of slot.cells) {
    const current = grid[r][c];
    if (current && current !== letter) return false;
  }
  return true;
}

function writeSlot(grid, slot) {
  const previous = slot.cells.map(({ r, c }) => grid[r][c]);
  for (const { r, c, letter } of slot.cells) grid[r][c] = letter;
  return previous;
}

function restoreSlot(grid, slot, previous) {
  slot.cells.forEach(({ r, c }, index) => {
    grid[r][c] = previous[index];
  });
}

function tryPlaceWords(rows, cols, chars, count, rng, { mixDirections, hole }) {
  const target = chars.join("");
  const reversed = chars.slice().reverse().join("");
  const base = candidateSlots(rows, cols, chars, hole);
  const slots = mixDirections ? interleave(base, rng) : shuffle(base, rng);
  const grid = emptyGrid(rows, cols);
  const placed = [];
  const allowed = new Set();

  for (const slot of slots) {
    if (placed.length >= count) break;
    if (allowed.has(slot.key)) continue;
    if (!canPlace(grid, slot)) continue;

    const previous = writeSlot(grid, slot);
    allowed.add(slot.key);
    if (hasUnintendedTouching(grid, slot.cells, target, reversed, allowed)) {
      allowed.delete(slot.key);
      restoreSlot(grid, slot, previous);
      continue;
    }
    placed.push(slot);
  }

  if (placed.length !== count) return null;

  const families = new Set(placed.map(slotFamily));
  if (mixDirections && families.size < 2) return null;

  const found = listOccurrences(grid, target);
  if (found.length !== count) return null;
  if (found.some((occurrence) => !allowed.has(occurrence.key))) return null;

  return { grid, placed };
}

function createsUnintended(grid, r, c, target, reversed, allowedKeys) {
  return hasUnintendedTouching(grid, [{ r, c }], target, reversed, allowedKeys);
}

function repair(grid, frozen, word, allowedKeys, rng) {
  const chars = lettersOf(word);
  const target = chars.join("");
  const reversed = chars.slice().reverse().join("");
  const alphabet = [...new Set(chars)];

  for (let iteration = 0; iteration < 40; iteration += 1) {
    const found = listOccurrences(grid, target);
    const extras = found.filter((occurrence) => !allowedKeys.has(occurrence.key));
    if (extras.length === 0 && found.length === allowedKeys.size) return true;
    if (extras.length === 0) return false;

    const extra = extras[Math.floor(rng() * extras.length)];
    const mutable = shuffle(
      extra.cells.filter((cell) => !frozen[cell.r][cell.c]),
      rng,
    );
    if (mutable.length === 0) return false;

    let fixed = false;
    for (const cell of mutable) {
      const options = shuffle(
        alphabet.filter((letter) => letter !== grid[cell.r][cell.c]),
        rng,
      );
      for (const letter of options) {
        const previous = grid[cell.r][cell.c];
        grid[cell.r][cell.c] = letter;
        if (!createsUnintended(grid, cell.r, cell.c, target, reversed, allowedKeys)) {
          fixed = true;
          break;
        }
        grid[cell.r][cell.c] = previous;
      }
      if (fixed) break;
    }
    if (!fixed) return false;
  }

  return false;
}

function fillAndRepair(grid, placed, word, rng, hole) {
  const { rows, cols } = dimensions(grid);
  const alphabet = uniqueLetters(word);
  const frozen = Array.from({ length: rows }, () => Array(cols).fill(false));
  for (const slot of placed) {
    for (const { r, c } of slot.cells) frozen[r][c] = true;
  }
  if (hole) {
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (cellInHole({ r, c }, hole)) frozen[r][c] = true;
      }
    }
  }
  const allowedKeys = new Set(placed.map((slot) => slot.key));
  const empties = [];

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (cellInHole({ r, c }, hole)) continue;
      if (!grid[r][c]) empties.push({ r, c });
    }
  }

  for (let attempt = 0; attempt < 12; attempt += 1) {
    for (const { r, c } of empties) {
      grid[r][c] = alphabet[Math.floor(rng() * alphabet.length)];
    }
    if (repair(grid, frozen, word, allowedKeys, rng)) return true;
  }

  return false;
}

/**
 * @param {{ size?: number, rows?: number, cols?: number, word: string, count: number, seed: number }} options
 * `size` arma una cuadrícula cuadrada. `rows` son las filas y `cols` las columnas.
 */
export function generateWordSearch({ size, rows, cols, word, count, seed, hole = null, maxAttempts } = {}) {
  const normalized = normalizeWord(word);
  const chars = lettersOf(normalized);
  const height = rows ?? size;
  const width = cols ?? size;

  if (!Number.isInteger(height) || !Number.isInteger(width) || height < 2 || width < 2) {
    throw new Error("La cuadrícula es demasiado pequeña");
  }
  if (chars.length < 2) {
    throw new Error("La palabra debe tener al menos 2 letras");
  }
  if (chars.length > height && chars.length > width) {
    throw new Error("La palabra no cabe en la cuadrícula");
  }
  if (!Number.isInteger(count) || count < 1) {
    throw new Error("El número de apariciones debe ser positivo");
  }
  if (hole) {
    const fits =
      hole.r >= 0 &&
      hole.c >= 0 &&
      hole.rows >= 1 &&
      hole.cols >= 1 &&
      hole.r + hole.rows <= height &&
      hole.c + hole.cols <= width;
    if (!fits) throw new Error("El hueco del dibujo no cabe en la cuadrícula");
  }

  const slotCount = new Set(candidateSlots(height, width, chars, hole).map((slot) => slot.key)).size;
  if (slotCount < count) {
    throw new Error(
      `No caben ${count} de ${normalized} en ${width}×${height}: solo hay ${slotCount} sitios distintos`,
    );
  }

  const rng = mulberry32(seed >>> 0);
  const attempts = maxAttempts ?? 240;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const mixDirections = attempt < 160;
    const placedResult = tryPlaceWords(height, width, chars, count, rng, { mixDirections, hole });
    if (!placedResult) continue;

    const { grid, placed } = placedResult;
    if (!fillAndRepair(grid, placed, normalized, rng, hole)) continue;

    const found = listOccurrences(grid, normalized);
    if (found.length !== count) continue;

    const alphabet = new Set(chars);
    for (let r = 0; r < height; r += 1) {
      for (let c = 0; c < width; c += 1) {
        const letter = grid[r][c];
        if (cellInHole({ r, c }, hole)) {
          if (letter) throw new Error("El hueco del dibujo tiene una letra");
          continue;
        }
        if (!alphabet.has(letter)) {
          throw new Error("Hay una letra que no pertenece a la palabra");
        }
      }
    }

    return {
      grid: grid.map((row) => row.slice()),
      occurrences: placed.map((slot) => ({
        word: normalized,
        key: slot.key,
        cells: slot.cells.map(({ r, c }) => ({ r, c })),
      })),
      word: normalized,
      count,
      rows: height,
      cols: width,
      hole,
      seed: seed >>> 0,
    };
  }

  throw new Error(
    `No se pudo armar ${normalized} ×${count} en ${width}×${height} (semilla ${seed >>> 0})`,
  );
}

/**
 * Pide `count` apariciones exactas. Si con solo las letras de la palabra
 * ese número no cabe (palabra larga, hueco del dibujo, semilla difícil),
 * baja de uno en uno, como mucho cuatro pasos, y devuelve un tablero que
 * sí tiene exactamente `puzzle.count`. `adjusted` avisa del cambio.
 * Por debajo de ese suelo, lanza el mismo error que generateWordSearch.
 */
export function generateSolvable(options) {
  const requested = options.count;
  const floor = Math.max(1, Math.min(requested, options.minCount ?? Math.max(1, requested - 4)));
  let lastError = null;
  for (let count = requested; count >= floor; count -= 1) {
    try {
      const puzzle = generateWordSearch({
        ...options,
        count,
        maxAttempts: count === requested ? options.maxAttempts : Math.min(options.maxAttempts ?? 80, 80),
      });
      return {
        ...puzzle,
        requestedCount: requested,
        adjusted: count !== requested,
      };
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError ?? new Error("No se pudo armar el tablero");
}

export function generateFromLevel(level, seed) {
  if (!level?.words?.length) {
    throw new Error("El nivel no tiene palabras");
  }
  if (level.words.length !== 1) {
    throw new Error("Por ahora cada nivel usa una sola palabra");
  }
  const [{ word, count }] = level.words;
  return generateWordSearch({
    rows: level.rows ?? level.gridSize,
    cols: level.cols ?? level.gridSize,
    word,
    count,
    seed,
  });
}

const SNAP_DIRS = [
  [0, 1],
  [1, 1],
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, -1],
  [-1, 0],
  [-1, 1],
];

/** Encaja el arrastre a una de las 8 direcciones, sin salirse de la cuadrícula. */
export function snapLine(start, end, size) {
  const dx = end.c - start.c;
  const dy = end.r - start.r;
  if (dx === 0 && dy === 0) return [{ r: start.r, c: start.c }];

  const sector = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
  const index = ((sector % 8) + 8) % 8;
  const [dr, dc] = SNAP_DIRS[index];
  const denom = dr * dr + dc * dc;
  let steps = Math.round((dy * dr + dx * dc) / denom);
  if (steps < 1) steps = 1;

  const cells = [];
  for (let i = 0; i <= steps; i += 1) {
    const r = start.r + dr * i;
    const c = start.c + dc * i;
    if (!inBounds(r, c, size)) break;
    cells.push({ r, c });
  }
  return cells;
}
