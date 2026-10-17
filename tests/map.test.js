import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BOOKS } from "../src/books.js";
import { levelId } from "../src/books.js";
import {
  chapterPath,
  currentIndex,
  layoutChapter,
  layoutTrail,
  nodeStatus,
  primaryCurrent,
  reachedCount,
  roadPath,
  stickerColor,
} from "../src/map.js";
import { pathDecor, sceneMarkup } from "../src/doodles.js";
import { chapterOpen, nextStop, starsEarned, starsFor, starsOn } from "../src/journey.js";

function pathSamples(d) {
  const parts = d.match(/[MLQC]|-?\d+(?:\.\d+)?/g) || [];
  const ys = [];
  let index = 0;
  let command = "";
  let y = 0;
  const num = () => Number(parts[index++]);
  while (index < parts.length) {
    if (/[MLQC]/.test(parts[index])) command = parts[index++];
    if (command === "M" || command === "L") {
      num();
      y = num();
      ys.push(y);
    } else if (command === "Q") {
      num();
      const cy = num();
      num();
      const y2 = num();
      for (let t = 0; t <= 1; t += 0.25) {
        const u = 1 - t;
        ys.push(u * u * y + 2 * u * t * cy + t * t * y2);
      }
      y = y2;
    } else if (command === "C") {
      num();
      const c1y = num();
      num();
      const c2y = num();
      num();
      const y2 = num();
      for (let t = 0; t <= 1; t += 0.25) {
        const u = 1 - t;
        ys.push(u * u * u * y + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * y2);
      }
      y = y2;
    } else break;
  }
  return ys;
}

function pathSegments(d) {
  const parts = d.match(/[MLQC]|-?\d+(?:\.\d+)?/g) || [];
  const segments = [];
  let index = 0;
  let command = "";
  let x = 0;
  let y = 0;
  const num = () => Number(parts[index++]);
  while (index < parts.length) {
    if (/[MLQC]/.test(parts[index])) command = parts[index++];
    if (command === "M") {
      x = num();
      y = num();
    } else if (command === "L" || command === "Q" || command === "C") {
      const start = { x, y };
      let end = start;
      let curve = null;
      if (command === "L") {
        end = { x: num(), y: num() };
      } else if (command === "Q") {
        curve = { cx: num(), cy: num() };
        end = { x: num(), y: num() };
      } else {
        curve = { c1x: num(), c1y: num(), c2x: num(), c2y: num() };
        end = { x: num(), y: num() };
      }
      const points = [];
      for (let t = 0.08; t <= 0.92; t += 0.08) {
        const u = 1 - t;
        if (command === "L") {
          points.push({ x: start.x + (end.x - start.x) * t, y: start.y + (end.y - start.y) * t });
        } else if (command === "Q") {
          points.push({
            x: u * u * start.x + 2 * u * t * curve.cx + t * t * end.x,
            y: u * u * start.y + 2 * u * t * curve.cy + t * t * end.y,
          });
        } else {
          points.push({
            x: u * u * u * start.x + 3 * u * u * t * curve.c1x + 3 * u * t * t * curve.c2x + t * t * t * end.x,
            y: u * u * u * start.y + 3 * u * u * t * curve.c1y + 3 * u * t * t * curve.c2y + t * t * t * end.y,
          });
        }
      }
      segments.push(points);
      x = end.x;
      y = end.y;
    } else break;
  }
  return segments;
}

function segmentGap(d) {
  const segments = pathSegments(d);
  let gap = Infinity;
  for (let left = 0; left < segments.length; left += 1) {
    for (let right = left + 2; right < segments.length; right += 1) {
      for (const a of segments[left]) {
        for (const b of segments[right]) {
          gap = Math.min(gap, Math.hypot(a.x - b.x, a.y - b.y));
        }
      }
    }
  }
  return gap;
}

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

  it("el camino queda debajo de la isla en todos los mundos", () => {
    for (const book of BOOKS) {
      for (const columns of [3, 4]) {
        const page = layoutChapter(book.levels.length, columns, book.id);
        for (const node of page.nodes) {
          assert.ok(node.y >= 54, `${book.id} ${columns} nodo ${node.index} en ${node.y}`);
        }
        for (const y of pathSamples(page.road)) {
          assert.ok(y >= 48, `${book.id} ${columns} curva en ${y}`);
        }
        const ys = [...new Set(page.nodes.map((node) => node.y))].sort((a, b) => a - b);
        const xs = [...new Set(page.nodes.map((node) => node.x))].sort((a, b) => a - b);
        assert.equal(ys.length, page.rows);
        if (ys.length > 2) {
          const gap = ys[1] - ys[0];
          for (let index = 2; index < ys.length; index += 1) {
            assert.ok(Math.abs(ys[index] - ys[index - 1] - gap) < 0.2);
          }
        }
        if (xs.length > 2) {
          const gap = xs[1] - xs[0];
          for (let index = 2; index < xs.length; index += 1) {
            assert.ok(Math.abs(xs[index] - xs[index - 1] - gap) < 0.2);
          }
        }
        const apart = segmentGap(page.road);
        assert.ok(apart > 6, `${book.id} ${columns} se cruza a ${apart}`);
      }
    }
  });

  it("gratis es Animales; el siguiente capítulo abre el paywall", () => {
    assert.equal(chapterOpen("animales", false), true);
    assert.equal(chapterOpen("mar", false), false);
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
