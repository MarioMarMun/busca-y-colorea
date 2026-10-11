import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { accumulateInk, markerRadius, pointerPressure, tiltWiden, wetRim } from "../src/brush.js";
import { BOOKS } from "../src/books.js";
import { withTutorialDone } from "../src/campaign.js";
import { MISSING_DRAWINGS } from "../src/missing-drawings.js";
import { drawingFor } from "../src/drawings.js";
import { generateWordSearch } from "../src/generator.js";
import { words } from "../src/levels.js";
import { POSES, mascotMarkup } from "../src/mascot.js";
import { ACHIEVEMENTS, earnedAchievementIds, syncAchievements } from "../src/native/game-center.js";
import { haptic } from "../src/native/haptics.js";
import { publishWidget, widgetPayload } from "../src/native/widget.js";
import { applyDocumentPrefs } from "../src/theme.js";
import { TUTORIAL, coachCopy, poseForStep } from "../src/tutorial.js";

describe("tinta y lápiz", () => {
  it("acumula tinta y oscurece el borde húmedo", () => {
    assert.ok(accumulateInk(0.4, 0.4) > 0.4);
    assert.ok(accumulateInk(0.4, 0.4) < 0.7);
    assert.equal(accumulateInk(1, 0.5), 1);
    assert.match(wetRim("#f0b59a"), /^#[0-9a-f]{6}$/);
    assert.notEqual(wetRim("#f0b59a"), "#f0b59a");
  });

  it("responde a la presión y a la inclinación del lápiz", () => {
    assert.equal(pointerPressure(0), 0.5);
    assert.equal(pointerPressure(undefined), 0.5);
    assert.ok(markerRadius(10, 0, 1) > markerRadius(10, 0, 0.15));
    assert.ok(tiltWiden(60, 0) > tiltWiden(0, 0));
    assert.ok(markerRadius(10, 0, 0.5, 70, 0) > markerRadius(10, 0, 0.5, 0, 0));
    assert.ok(markerRadius(10, 0) <= 11.6);
    assert.ok(markerRadius(10, 2) >= 7.8);
  });
});

describe("tutorial y mascota", () => {
  it("prepara una palabra corta que se puede pintar enseguida", () => {
    assert.equal(TUTORIAL.word, "SOL");
    assert.equal(TUTORIAL.count, 1);
    assert.ok(words.includes(TUTORIAL.word));
    const puzzle = generateWordSearch({
      rows: TUTORIAL.rows,
      cols: TUTORIAL.cols,
      word: TUTORIAL.word,
      count: TUTORIAL.count,
      seed: TUTORIAL.seed,
    });
    assert.equal(puzzle.count, 1);
    assert.equal(puzzle.occurrences.length, 1);
    assert.equal(coachCopy("start", "tutorial").includes("SOL"), true);
    assert.equal(poseForStep("hint"), "hint");
    assert.equal(poseForStep("done"), "celebrate");
    assert.equal(poseForStep("letter"), "think");
    assert.equal(poseForStep("start"), "wave");
  });

  it("dibuja a Lila en las cuatro poses", () => {
    assert.deepEqual(POSES, ["wave", "celebrate", "think", "hint"]);
    for (const pose of POSES) {
      const html = mascotMarkup(pose);
      assert.match(html, new RegExp(`data-pose="${pose}"`));
      assert.match(html, /<svg/);
      assert.match(html, /aria-label=/);
    }
  });
});

describe("temporada", () => {
  it("añade Halloween y Primavera, y lista los dibujos que faltan", () => {
    for (const id of ["halloween", "primavera"]) {
      const book = BOOKS.find((item) => item.id === id);
      assert.ok(book);
      assert.equal(book.season, true);
      assert.ok(book.levels.length >= 5 && book.levels.length <= 6);
    }
    assert.ok(MISSING_DRAWINGS.length >= 5);
    for (const item of MISSING_DRAWINGS) {
      assert.match(item.file, /^[A-Z]+\.jpg$/);
      assert.equal(item.file, `${item.word}.jpg`);
      assert.ok(item.description.length > 20);
      assert.equal(drawingFor(item.word), null);
      assert.ok(words.includes(item.word));
      assert.ok(BOOKS.some((book) => book.levels.some((level) => level.word === item.word)));
    }
  });
});

describe("nativo y tema", () => {
  it("vibra en la web y prepara logros y el widget", () => {
    const calls = [];
    const env = { navigator: { vibrate: (pattern) => { calls.push(pattern); return true; } } };
    assert.equal(haptic([12, 20], env), true);
    assert.deepEqual(calls, [[12, 20]]);
    assert.equal(haptic(8, { navigator: {} }), false);

    const progress = withTutorialDone({ completed: [], daily: ["2026-10-08", "2026-10-09", "2026-10-10"], seen: [] });
    const ids = earnedAchievementIds(progress, BOOKS, "2026-10-10");
    assert.ok(ids.includes("tutorial"));
    assert.ok(ids.includes("primera_palabra"));
    assert.ok(ids.includes("racha_3"));
    assert.equal(ACHIEVEMENTS.length >= 6, true);

    const memory = new Map();
    const storage = {
      getItem: (key) => memory.get(key) ?? null,
      setItem: (key, value) => memory.set(key, value),
    };
    const fresh = syncAchievements(progress, BOOKS, "2026-10-10", { localStorage: storage });
    assert.ok(fresh.some((item) => item.id === "tutorial"));
    assert.equal(syncAchievements(progress, BOOKS, "2026-10-10", { localStorage: storage }).length, 0);

    const payload = widgetPayload(progress, "2026-10-10");
    assert.equal(payload.todayDone, true);
    assert.equal(payload.streak, 3);
    assert.equal(publishWidget(progress, "2026-10-10", { localStorage: storage }).title, "Reto de hoy hecho");
  });

  it("aplica el tema y el tamaño del texto", () => {
    const root = { dataset: {} };
    applyDocumentPrefs({ theme: "oscuro", textSize: "grande" }, root);
    assert.equal(root.dataset.theme, "dark");
    assert.equal(root.dataset.text, "grande");
    applyDocumentPrefs({ theme: "auto", textSize: "normal" }, root);
    assert.equal(root.dataset.theme, undefined);
    assert.equal(root.dataset.text, undefined);
  });
});

describe("instalación", () => {
  it("incluye fuentes, manifiesto y service worker", () => {
    for (const file of [
      "src/fonts/baloo-2-latin-700-normal.woff2",
      "src/fonts/nunito-latin-600-normal.woff2",
      "src/fonts/lilita-one-latin-400-normal.woff2",
      "src/fonts/OFL-baloo-2.txt",
      "public/sw.js",
      "public/manifest.webmanifest",
      "capacitor.config.json",
    ]) {
      assert.equal(existsSync(file), true, file);
    }
    const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8"));
    assert.equal(manifest.display, "standalone");
    assert.ok(manifest.shortcuts.length >= 2);
    assert.match(readFileSync("public/sw.js", "utf8"), /caches/);
    const css = readFileSync("src/style.css", "utf8");
    assert.match(css, /prefers-color-scheme:\s*dark/);
    assert.match(css, /prefers-reduced-motion/);
    assert.match(css, /min-height:\s*44px/);
  });
});
