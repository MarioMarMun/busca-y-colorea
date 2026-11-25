import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BOOKS } from "../src/books.js";
import { levelId } from "../src/books.js";
import {
  chapterPath,
  currentIndex,
  layoutChapter,
  layoutTrail,
  layoutWorlds,
  nodeStatus,
  primaryCurrent,
  reachedCount,
  roadPath,
  stickerColor,
} from "../src/map.js";
import { pathDecor, sceneMarkup } from "../src/doodles.js";
import { chapterOpen, nextStop, starsEarned, starsFor, starsOn } from "../src/journey.js";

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
      const decor = pathDecor(book.id).map((bit) => bit.markup).join("");
      assert.match(decor, /<svg/);
      assert.equal(/gato|mascot/i.test(decor), false);
    }
    const marBits = pathDecor("mar");
    const mar = marBits.map((bit) => bit.markup).join("");
    assert.match(mar, /class="wave"/);
    assert.match(mar, /class="boat"/);
    assert.equal(mar.includes('class="leaf"'), false);
    assert.ok(marBits.length >= 6);
    assert.match(pathDecor("animales").map((bit) => bit.markup).join(""), /class="paw"/);
    assert.match(pathDecor("otono").map((bit) => bit.markup).join(""), /class="mushroom"/);
    assert.match(pathDecor("navidad").map((bit) => bit.markup).join(""), /class="gift"/);
    assert.equal(roadPath([]), "");
    assert.equal(roadPath([{ x: 1, y: 2 }]), "M 1 2");
  });

  it("un capítulo cabe en la página y la fila de vuelta va al revés", () => {
    const phone = layoutChapter(8, 3);
    assert.equal(phone.nodes.length, 8);
    assert.equal(phone.columns, 3);
    assert.equal(phone.rows, 3);
    assert.ok(phone.nodes[0].x < phone.nodes[1].x);
    assert.ok(phone.nodes[3].x > phone.nodes[4].x);
    assert.ok(phone.nodes[6].x < phone.nodes[7].x);
    for (const node of phone.nodes) {
      assert.ok(node.x > 8 && node.x < 92);
      assert.ok(node.y > 8 && node.y < 92);
    }
    assert.equal(phone.road.startsWith("M "), true);
    const tablet = layoutChapter(6, 4);
    assert.equal(tablet.rows, 2);
    assert.ok(tablet.nodes[0].x < tablet.nodes[3].x);
    assert.ok(tablet.nodes[4].x > tablet.nodes[5].x);
    assert.equal(chapterPath([]), "");
    assert.equal(layoutChapter(0, 3).nodes.length, 0);
    assert.notEqual(layoutChapter(6, 3, "mar").road, layoutChapter(6, 3, "otono").road);
    assert.notEqual(layoutChapter(6, 3, "otono").road, layoutChapter(6, 3, "navidad").road);
    assert.notEqual(layoutChapter(6, 3, "mar").road, layoutChapter(6, 3, "animales").road);
    for (const book of BOOKS) {
      const page = layoutChapter(book.levels.length, 3, book.id);
      assert.equal(page.road.startsWith("M "), true);
      assert.ok(page.nodes[0].x < page.nodes[1].x);
    }
  });

  it("el mapa enseña dos islas y deja el nombre por encima de la barra", () => {
    const vertical = layoutWorlds({ mode: "vertical", viewW: 360, viewH: 520, count: 15, island: 188 });
    const gap = vertical.stops[0].y - vertical.stops[2].y;
    assert.ok(gap < 520, `vertical ${gap}`);
    assert.ok(gap > 300, `vertical ${gap}`);
    const dx = Math.abs(0.34 * 360);
    const apart = Math.hypot(dx, vertical.stops[0].y - vertical.stops[1].y);
    assert.ok(apart > 188);
    const horizontal = layoutWorlds({ mode: "horizontal", viewW: 360, viewH: 480, count: 15, island: 188 });
    const lower = horizontal.stops[1];
    assert.ok(lower.y + 188 / 2 + 26 < 480 - 36);
    const hx = horizontal.stops[1].x - horizontal.stops[0].x;
    const hy = horizontal.stops[1].y - horizontal.stops[0].y;
    assert.ok(Math.hypot(hx, hy) > 188);
    assert.ok(horizontal.stops[2].x - 188 / 2 < 360);
  });

  it("gratis es Animales; el siguiente capítulo abre el paywall", () => {
    assert.equal(chapterOpen("animales", false), true);
    assert.equal(chapterOpen("mar", false), false);
    assert.equal(chapterOpen("huerto", false), false);
    assert.equal(chapterOpen("cielo", false), false);
    assert.equal(chapterOpen("bosque", false), false);
    assert.equal(chapterOpen("desierto", false), false);
    assert.equal(chapterOpen("lago", false), false);
    assert.equal(chapterOpen("granja", true), true);
    assert.equal(chapterOpen("huerto", true), true);
    assert.equal(chapterOpen("mar", true), true);
    assert.deepEqual(nextStop([], BOOKS, false), { kind: "level", bookId: "animales", index: 0 });
    const animales = BOOKS[0].levels.map((_, index) => levelId("animales", index));
    assert.equal(nextStop(animales, BOOKS, false).kind, "paywall");
    assert.equal(nextStop(animales, BOOKS, false).bookId, "mar");
    assert.deepEqual(nextStop(animales, BOOKS, true), { kind: "level", bookId: "mar", index: 0 });
    const done = [levelId("animales", 0), levelId("animales", 1)];
    assert.equal(starsFor(done, BOOKS[0]), 2);
    assert.equal(starsFor(done, BOOKS[0], { "animales:0": 3, "animales:1": 2 }), 5);
    assert.equal(starsOn({}, "animales:0", done), 1);
    assert.equal(starsOn({ "animales:0": 2 }, "animales:0", done), 2);
    assert.equal(starsOn({ "animales:0": 3 }, "animales:3", done), 0);
    assert.equal(starsEarned({ completed: false, hintsUsed: false, lettersFull: true }), 0);
    assert.equal(starsEarned({ completed: true, hintsUsed: true, lettersFull: false }), 1);
    assert.equal(starsEarned({ completed: true, hintsUsed: false, lettersFull: false }), 2);
    assert.equal(starsEarned({ completed: true, hintsUsed: false, lettersFull: true }), 3);
  });
});
