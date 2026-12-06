import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { BOOKS } from "../src/books.js";
import { EN } from "../src/i18n/en.js";
import { ES } from "../src/i18n/es.js";
import { setLanguage, t } from "../src/i18n.js";
import { ENGLISH, SYNONYMS, puzzleWordFor } from "../src/lexicon.js";
import { gridById } from "../src/levels.js";
import { buyProduct, loadPurse, startTrial, takeHint, trialActive, welcomeDue, TRIAL_DAYS } from "../src/payments.js";
import { defaultSettings, normalizeSettings } from "../src/settings.js";
import { applyA11y } from "../src/a11y.js";
import { track, readEvents } from "../src/analytics.js";

function memory() {
  const data = new Map();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

describe("idiomas", () => {
  it("el inglés tiene las mismas claves que el español", () => {
    assert.deepEqual(Object.keys(EN).sort(), Object.keys(ES).sort());
    setLanguage("es");
    assert.equal(t("home.play"), "Jugar");
    setLanguage("en");
    assert.equal(t("home.play"), "Play");
    assert.equal(t("world.animales"), "Animals");
    setLanguage("es");
  });
});

describe("niveles en inglés", () => {
  it("cada dibujo tiene una palabra A-Z que cabe en su cuadrícula", () => {
    const seen = new Set();
    for (const book of BOOKS) {
      for (const level of book.levels) {
        const grid = gridById(level.grid);
        const word = puzzleWordFor(level.word, "en");
        assert.match(word, /^[A-Z]{2,12}$/, level.word);
        assert.ok(word.length <= Math.max(grid.rows, grid.cols), `${level.word} ${word}`);
        assert.equal(ENGLISH[level.word], word);
        seen.add(level.word);
      }
    }
    assert.equal(puzzleWordFor("GATO", "en"), "CAT");
    assert.equal(puzzleWordFor("CABALLO", "en"), "HORSE");
    assert.equal(puzzleWordFor("GATO", "es"), "GATO");
    for (const item of SYNONYMS) {
      assert.equal(ENGLISH[item.es], item.en);
      assert.ok(item.instead.length > item.en.length || item.instead.length > 12);
    }
    assert.ok(seen.has("GATO"));
  });
});

describe("accesibilidad", () => {
  it("guarda letra grande, dislexia, contraste y menos movimiento", () => {
    assert.equal(defaultSettings.largeType, false);
    assert.equal(defaultSettings.dyslexia, false);
    assert.equal(defaultSettings.contrast, false);
    assert.equal(defaultSettings.reduceMotion, false);
    assert.equal(defaultSettings.language, "auto");
    const next = normalizeSettings({ largeType: true, dyslexia: true, contrast: true, reduceMotion: true, language: "en" });
    assert.equal(next.largeType, true);
    assert.equal(next.dyslexia, true);
    assert.equal(next.contrast, true);
    assert.equal(next.reduceMotion, true);
    assert.equal(next.language, "en");
    const root = { classList: { flags: new Set(), toggle(name, on) { if (on) this.flags.add(name); else this.flags.delete(name); } } };
    applyA11y(next, root);
    assert.equal(root.classList.flags.has("is-large"), true);
    assert.equal(root.classList.flags.has("is-dyslexia"), true);
    assert.equal(root.classList.flags.has("is-contrast"), true);
  });
});

describe("pagos de mentira", () => {
  it("no cobra, deja probar 7 días y el pack solo una vez", () => {
    const store = memory();
    const now = Date.parse("2026-12-06T00:00:00Z");
    const trial = startTrial(store, now);
    assert.equal(trial.ok, true);
    assert.equal(trial.source, "mock");
    assert.equal(trial.charged, undefined);
    assert.equal(trialActive(trial.purse, now + 1000), true);
    assert.equal(trialActive(trial.purse, now + (TRIAL_DAYS + 1) * 86400000), false);
    assert.equal(startTrial(store, now).ok, false);
    const ads = buyProduct("quitar-anuncios", store);
    assert.equal(ads.ok, true);
    assert.equal(ads.charged, false);
    assert.equal(ads.purse.noAds, true);
    const pack = buyProduct("pack-bienvenida", store);
    assert.equal(pack.ok, true);
    assert.equal(pack.purse.hintCredits, 3);
    assert.equal(buyProduct("pack-bienvenida", store).ok, false);
    assert.equal(welcomeDue({ completed: ["a", "b", "c", "d", "e"], seen: [] }, loadPurse(store)), false);
    assert.equal(welcomeDue({ completed: ["a", "b", "c", "d", "e"], seen: [] }, { welcome: false }), true);
    const hinted = takeHint(store);
    assert.equal(hinted.ok, true);
  });
});

describe("analítica y versión", () => {
  it("anota el embudo sin datos personales y no cachea version.json", () => {
    const store = memory();
    track("level_start", { id: "animales", index: 0, email: { nope: true } }, store);
    const events = readEvents(store);
    assert.equal(events[0].name, "level_start");
    assert.equal(events[0].email, undefined);
    const worker = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
    assert.match(worker, /version\.json/);
    assert.match(worker, /isVersion/);
    assert.match(worker, /dibujos/);
    assert.match(worker, /mundos/);
  });
});
