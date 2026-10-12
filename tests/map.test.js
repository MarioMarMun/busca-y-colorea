import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BOOKS } from "../src/books.js";
import { levelId } from "../src/books.js";
import {
  currentIndex,
  layoutTrail,
  nodeStatus,
  primaryCurrent,
  reachedCount,
  roadPath,
  stickerColor,
} from "../src/map.js";
import { sceneMarkup } from "../src/doodles.js";

describe("mapa del cuaderno", () => {
  it("serpentea por cada nivel, separado y lejos del borde", () => {
    for (const book of BOOKS) {
      const page = layoutTrail(book.levels.length, 0.4);
      assert.equal(page.nodes.length, book.levels.length);
      assert.equal(page.road.startsWith("M "), true);
      let previous = -1;
      for (const node of page.nodes) {
        assert.ok(node.x >= 24 && node.x <= 76, `${book.id} x ${node.x}`);
        assert.ok(node.y > previous, `${book.id} y`);
        assert.ok(node.y < page.height);
        previous = node.y;
        assert.match(page.road, new RegExp(`${node.x} ${node.y}`));
      }
    }
  });

  it("marca hecha, actual, lista y a lápiz con el progreso de siempre", () => {
    const book = BOOKS[0];
    const completed = [levelId(book.id, 0), levelId(book.id, 1)];
    const primary = primaryCurrent(completed, BOOKS);
    assert.deepEqual(primary, { bookId: book.id, index: 2 });
    assert.equal(currentIndex(completed, book), 2);
    assert.equal(reachedCount(completed, book), 3);
    assert.equal(nodeStatus(completed, book, 0, primary), "done");
    assert.equal(nodeStatus(completed, book, 1, primary), "done");
    assert.equal(nodeStatus(completed, book, 2, primary), "current");
    assert.equal(nodeStatus(completed, book, 3, primary), "locked");
    const mar = BOOKS[1];
    assert.equal(nodeStatus(completed, mar, 0, primary), "ready");
    assert.equal(nodeStatus(completed, mar, 1, primary), "locked");
    assert.equal(currentIndex(book.levels.map((_, index) => levelId(book.id, index)), book), -1);
    assert.equal(reachedCount(book.levels.map((_, index) => levelId(book.id, index)), book), book.levels.length);
    assert.match(stickerColor(0), /^#[0-9a-f]{6}$/);
    assert.notEqual(stickerColor(0), stickerColor(1));
  });

  it("dibuja una escena por libro, sin mascota", () => {
    for (const book of BOOKS) {
      const scene = sceneMarkup(book.id);
      assert.match(scene, /<svg/);
      assert.match(scene, /class="doodle"/);
      assert.equal(scene.includes("mascot"), false);
      assert.equal(scene.includes("lila"), false);
    }
    assert.equal(roadPath([]), "");
    assert.equal(roadPath([{ x: 1, y: 2 }]), "M 1 2");
  });
});
