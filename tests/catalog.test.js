import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { BOOKS } from "../src/books.js";
import { pathDecor } from "../src/doodles.js";
import { chapterOpen } from "../src/journey.js";
import { displayWord, grids, isFreePlaySearch, words } from "../src/levels.js";
import { storedMapMode } from "../src/map.js";

const root = new URL("..", import.meta.url);

function read(path) {
  return readFileSync(new URL(path, root), "utf8");
}

function mediaBlocks(css, query) {
  const blocks = [];
  const needle = `@media ${query}`;
  let from = 0;
  while (from < css.length) {
    const at = css.indexOf(needle, from);
    if (at < 0) break;
    const open = css.indexOf("{", at);
    let depth = 0;
    let end = open;
    for (; end < css.length; end += 1) {
      if (css[end] === "{") depth += 1;
      else if (css[end] === "}") {
        depth -= 1;
        if (depth === 0) {
          end += 1;
          break;
        }
      }
    }
    blocks.push(css.slice(at, end));
    from = end;
  }
  return blocks;
}

describe("catálogo de niveles", () => {
  it("encaja cada palabra en su cuadrícula y tiene dibujo en disco", () => {
    assert.deepEqual(
      grids.map((grid) => [grid.id, grid.cols, grid.rows, grid.count]),
      [
        ["8", 8, 8, 6],
        ["8x10", 8, 10, 7],
        ["10", 10, 10, 8],
        ["10x12", 10, 12, 9],
        ["12", 12, 12, 10],
      ],
    );
    const ids = new Set();
    const levelIds = new Set();
    let levels = 0;
    for (const word of words) {
      assert.match(word, /^[A-Z]{3,12}$/, word);
      const shown = displayWord(word);
      const folded = shown.normalize("NFD").replace(/\p{M}/gu, "").toLocaleUpperCase("es-ES");
      assert.equal(folded, word, shown);
    }
    for (const book of BOOKS) {
      assert.match(book.id, /^[a-z]+$/);
      assert.equal(ids.has(book.id), false, book.id);
      ids.add(book.id);
      assert.match(book.tint, /^#[0-9a-f]{6}$/i);
      assert.ok(book.levels.length >= 5 && book.levels.length <= 8, book.name);
      assert.equal(chapterOpen(book.id, false), book.id === "animales", book.id);
      assert.equal(chapterOpen(book.id, true), true, book.id);
      for (const file of [`public/mundos/${book.id}.jpg`, `public/mundos/${book.id}@2x.webp`, `public/mundos/${book.id}@4x.webp`]) {
        assert.equal(existsSync(new URL(file, root)), true, file);
      }
      let previous = 0;
      for (let index = 0; index < book.levels.length; index += 1) {
        const level = book.levels[index];
        const grid = grids.find((item) => item.id === level.grid);
        assert.ok(grid, level.grid);
        assert.match(level.word, /^[A-Z]{3,12}$/);
        assert.ok(words.includes(level.word), level.word);
        assert.ok(level.word.length <= Math.max(grid.cols, grid.rows), level.word);
        const area = grid.cols * grid.rows;
        assert.ok(area >= previous, `${book.id} ${level.word}`);
        previous = area;
        const id = `${book.id}:${index}`;
        assert.equal(levelIds.has(id), false);
        levelIds.add(id);
        levels += 1;
        for (const file of [
          `public/dibujos/${level.word}.png`,
          `public/dibujos/${level.word}.zonas.png`,
          `dibujos/${level.word}.jpg`,
        ]) {
          assert.equal(existsSync(new URL(file, root)), true, file);
        }
      }
      for (const columns of [3, 4]) {
        const markup = pathDecor(book.id, columns).map((bit) => bit.markup).join("\n");
        for (const match of markup.matchAll(/mapas\/([^"']+\.png)/g)) {
          const file = `public/mapas/${match[1]}`;
          assert.equal(existsSync(new URL(file, root)), true, file);
        }
      }
    }
    const readme = read("README.md");
    assert.match(readme, new RegExp(`${BOOKS.length} mundos y ${levels} niveles`));
    assert.match(readme, new RegExp(`${BOOKS.length} worlds and ${levels} levels`));
    assert.match(readme, /empieza en vertical/);
    assert.match(readme, /cuatro columnas/);
    assert.match(readme, /starts vertical/);
    assert.match(readme, /four columns/);
    assert.doesNotMatch(readme, /mapa va en horizontal/);
    assert.doesNotMatch(readme, /scrolls sideways/);
  });

  it("el mapa arranca en vertical y el juego libre solo entra por la URL", () => {
    assert.equal(storedMapMode(null), "vertical");
    assert.equal(storedMapMode("vertical"), "vertical");
    assert.equal(storedMapMode("otro"), "vertical");
    assert.equal(storedMapMode("horizontal"), "horizontal");
    const shell = read("src/shell.js");
    assert.match(shell, /storedMapMode\(/);
    assert.match(shell, /isFreePlaySearch\(/);
    assert.match(shell, /layoutChapter\(book\.levels\.length, 3/);
    assert.match(shell, /layoutChapter\(book\.levels\.length, 4/);
    const empty = new URLSearchParams();
    assert.equal(isFreePlaySearch(empty), false);
    assert.equal(isFreePlaySearch(new URLSearchParams("palabra=GATO")), true);
    assert.equal(isFreePlaySearch(new URLSearchParams("semilla=3")), true);
    assert.equal(isFreePlaySearch(new URLSearchParams("tamano=8")), true);
    assert.equal(isFreePlaySearch(new URLSearchParams("modo=1")), true);
    const tablet = mediaBlocks(read("src/style.css"), "(min-width: 700px)").find((block) => block.includes(".chapter-board"));
    assert.ok(tablet);
    assert.match(tablet, /\.chapter-board\.is-phone\s*\{\s*display:\s*none/);
    assert.match(tablet, /\.chapter-board\.is-tablet\s*\{\s*display:\s*block/);
  });

  it("el alojamiento y el arranque local coinciden con el README", () => {
    const pkg = JSON.parse(read("package.json"));
    assert.equal(pkg.engines.node, ">=20");
    const vite = read("vite.config.js");
    assert.match(vite, /base:\s*"\.\/"/);
    assert.equal(vite.match(/port:\s*4731/g).length, 2);
    const vercel = JSON.parse(read("vercel.json"));
    const bySource = Object.fromEntries(vercel.headers.map((item) => [item.source, item.headers[0].value]));
    assert.match(bySource["/assets/(.*)"], /immutable/);
    assert.match(bySource["/index.html"], /no-store/);
    assert.match(bySource["/version.json"], /no-store/);
    const sources = readdirSync(new URL("src/", root))
      .filter((name) => name.endsWith(".js") && name !== "drawings-manifest.js")
      .map((name) => read(`src/${name}`))
      .join("\n");
    for (const sdk of ["adsbygoogle", "admob", "googletag", "applovin", "unityads", "ironsource"]) {
      assert.equal(sources.toLowerCase().includes(sdk), false, sdk);
    }
  });
});
