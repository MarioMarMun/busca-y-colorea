import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BOOKS, bookProgress, isBookComplete, isLevelOpen, levelId, levelSeed } from "../src/books.js";
import { emptyProgress, loadProgress, normalizeProgress, saveProgress, withDaily, withLevel, withPainted, withSeen, withStars } from "../src/campaign.js";
import { dailySpec, madridDateKey, monthGrid, shiftDateKey, streakEnding, streakLabel } from "../src/daily.js";
import { drawingFor } from "../src/drawings.js";
import { trimOldest } from "../src/gallery.js";
import { displayWord, gridById, grids, words } from "../src/levels.js";
import { loadPremium, PLANS, purchasePlan, restorePurchases, savePremium } from "../src/premium.js";
import { FREE_BRUSHES, FREE_PALETTES, REWARDS, freshRewards, gapText, lockText, nextReward, openSets, statsOf } from "../src/rewards.js";

const AREA = { "8": 64, "8x10": 80, "10": 100, "10x12": 120, "12": 144 };

describe("libros", () => {
  it("agrupa los temas, de 5 a 8 niveles, sin acentos y creciendo", () => {
    assert.deepEqual(
      BOOKS.map((book) => book.name),
      [
        "Animales",
        "Mar",
        "Otoño",
        "Navidad",
        "Huerto",
        "Cielo",
        "Bosque",
        "Desierto",
        "Montaña",
        "Selva",
        "Polo",
        "Espacio",
        "Dulces",
        "Castillo",
        "Pradera",
        "Granja",
        "Circo",
        "Ciudad",
        "Lago",
        "Playa",
        "Dinosaurios",
        "Piratas",
        "Cocina",
        "Música",
        "Deportes",
        "Transporte",
        "Jardín",
        "Invierno",
        "Volcán",
        "Fiesta",
        "Mercado",
      ],
    );
    const seen = new Set();
    for (const book of BOOKS) {
      assert.ok(book.levels.length >= 5 && book.levels.length <= 8, book.name);
      let previous = 0;
      for (const level of book.levels) {
        assert.match(level.word, /^[A-Z]+$/);
        assert.equal(level.word.includes("Ñ"), false);
        assert.ok(words.includes(level.word), level.word);
        assert.ok(grids.some((grid) => grid.id === level.grid), level.grid);
        assert.ok(AREA[level.grid] >= previous, `${book.name} ${level.word}`);
        previous = AREA[level.grid];
        const drawing = drawingFor(level.word);
        assert.ok(drawing, level.word);
        assert.ok(drawing.regionCount >= 3, level.word);
        assert.equal(drawing.label.includes(" "), true, drawing.label);
        assert.match(drawing.image, new RegExp(`${level.word}\\.png$`));
        assert.match(drawing.zones, /\.zonas\.png$/);
        const key = `${book.id}:${level.word}`;
        assert.equal(seen.has(key), false);
        seen.add(key);
      }
    }
    assert.ok(BOOKS.find((book) => book.id === "mar").levels.some((level) => level.word === "CANGREJO"));
    assert.ok(BOOKS.find((book) => book.id === "otono").levels.some((level) => level.word === "BELLOTA"));
    assert.ok(BOOKS.find((book) => book.id === "navidad").levels.some((level) => level.word === "ARBOL"));
    const curve = ["8", "8", "8x10", "8x10", "10", "10", "10x12", "12"];
    for (const id of ["huerto", "cielo", "bosque", "desierto", "montana", "selva", "polo", "espacio", "dulces", "castillo", "pradera", "granja", "circo", "ciudad", "lago", "playa", "piratas", "cocina", "musica", "deportes", "transporte", "jardin", "invierno", "volcan", "fiesta", "mercado"]) {
      assert.deepEqual(
        BOOKS.find((book) => book.id === id).levels.map((level) => level.grid),
        curve,
        id,
      );
    }
    assert.deepEqual(
      BOOKS.find((book) => book.id === "dinosaurios").levels.map((level) => level.grid),
      ["8", "8", "8x10", "8x10", "10", "10", "12", "12"],
    );
    assert.deepEqual(
      BOOKS.find((book) => book.id === "dinosaurios").levels.map((level) => level.word),
      ["DINO", "HUEVO", "HUESO", "FOSIL", "RAPTOR", "METEORO", "TRICERATOPS", "TIRANOSAURIO"],
    );
    assert.equal(BOOKS[0].levels.at(-1).word, "CABALLO");
    assert.deepEqual(
      BOOKS.find((book) => book.id === "huerto").levels.map((level) => level.word),
      ["FLOR", "ROSA", "UVA", "PERA", "ABEJA", "MACETA", "TOMATE", "GIRASOL"],
    );
    assert.deepEqual(
      BOOKS.find((book) => book.id === "cielo").levels.map((level) => level.word),
      ["SOL", "LUNA", "NUBE", "COMETA", "GLOBO", "AVION", "RAYO", "ARCOIRIS"],
    );
    assert.deepEqual(
      BOOKS.find((book) => book.id === "bosque").levels.map((level) => level.word),
      ["NIDO", "PINO", "HONGO", "BUHO", "MUSGO", "TRONCO", "CIERVO", "ROBLE"],
    );
    assert.equal(displayWord("AVION"), "Avión");
    assert.equal(displayWord("ARCOIRIS"), "Arcoíris");
    assert.equal(displayWord("BUHO"), "Búho");
    assert.equal(displayWord("LEON"), "León");
    assert.equal(displayWord("RATON"), "Ratón");
    assert.equal(displayWord("ARBOL"), "Árbol");
    assert.equal(displayWord("LAPIZ"), "Lápiz");
    assert.equal(displayWord("DELFIN"), "Delfín");
    assert.equal(displayWord("GATO"), "Gato");
    assert.equal(displayWord("LIBELULA"), "Libélula");
    assert.equal(displayWord("RASCACIELOS"), "Rascacielos");
    assert.equal(displayWord("PINGUINO"), "Pingüino");
    assert.equal(displayWord("NUBE"), "Nube");
    assert.equal(drawingFor("AVION").label, "el avión");
    assert.equal(drawingFor("ARCOIRIS").label, "el arcoíris");
    assert.equal(drawingFor("BUHO").label, "el búho");
    assert.equal(drawingFor("COMETA").label, "el cometa");
    assert.equal(drawingFor("ARBOL").label, "el árbol");
  });

  it("abre los niveles en orden y cierra el libro al terminarlo", () => {
    const book = BOOKS[0];
    const completed = [];
    assert.equal(isLevelOpen(completed, book.id, 0), true);
    assert.equal(isLevelOpen(completed, book.id, 1), false);
    completed.push(levelId(book.id, 0));
    assert.equal(isLevelOpen(completed, book.id, 1), true);
    assert.equal(isLevelOpen(completed, book.id, 2), false);
    assert.equal(bookProgress(completed, book), 1);
    assert.equal(isBookComplete(completed, book), false);
    for (let index = 1; index < book.levels.length; index += 1) completed.push(levelId(book.id, index));
    assert.equal(isBookComplete(completed, book), true);
    assert.equal(levelSeed(book.id, 0), levelSeed(book.id, 0));
    assert.notEqual(levelSeed(book.id, 0), levelSeed(book.id, 1));
    assert.equal(gridById(book.levels[0].grid).id, "8");
  });
});

describe("reto diario", () => {
  it("usa la fecha de Madrid y la misma semilla para todo el mundo", () => {
    assert.equal(madridDateKey(new Date("2026-10-10T12:00:00Z")), "2026-10-10");
    assert.equal(madridDateKey(new Date("2026-10-10T22:30:00Z")), "2026-10-11");
    const first = dailySpec("2026-10-10");
    const again = dailySpec("2026-10-10");
    assert.deepEqual(first, again);
    assert.equal(first.seed, 20261010);
    assert.notEqual(dailySpec("2026-10-11").seed, first.seed);
    assert.ok(words.includes(first.word));
    assert.ok(drawingFor(first.word));
  });

  it("cuenta la racha y marca los días del mes", () => {
    assert.equal(shiftDateKey("2026-10-01", -1), "2026-09-30");
    assert.equal(streakEnding(["2026-10-08", "2026-10-09", "2026-10-10"], "2026-10-10"), 3);
    assert.equal(streakEnding(["2026-10-08", "2026-10-09"], "2026-10-10"), 2);
    assert.equal(streakEnding(["2026-10-08"], "2026-10-10"), 0);
    assert.equal(streakEnding(["2026-10-10"], "2026-10-10"), 1);
    assert.equal(streakLabel(0, false), "Hoy empieza la racha");
    assert.equal(streakLabel(2, false), "Racha de 2 días · hoy pendiente");
    assert.equal(streakLabel(1, true), "Racha de 1 día");
    const cells = monthGrid("2026-10-10");
    assert.equal(cells.filter(Boolean).length, 31);
    assert.equal(cells[0], null);
    assert.ok(cells.includes("2026-10-10"));
  });
});

describe("desbloqueos", () => {
  it("abre paletas y rotuladores al pintar, y dice lo que falta", () => {
    const today = "2026-10-10";
    const none = emptyProgress();
    assert.deepEqual(freshRewards(none, BOOKS, today), []);
    assert.deepEqual(openSets(none, BOOKS, today).palettes, FREE_PALETTES);
    assert.deepEqual(openSets(none, BOOKS, today).brushes, FREE_BRUSHES);
    const premium = openSets(none, BOOKS, today, true);
    assert.ok(premium.palettes.includes("neon"));
    assert.ok(premium.palettes.includes("purpurina"));
    assert.ok(premium.brushes.includes("neon"));
    const three = withLevel(withLevel(withLevel(none, "animales:0"), "animales:1"), "animales:2");
    assert.equal(freshRewards(three, BOOKS, today)[0].id, "pincel-acuarela");
    assert.ok(openSets(three, BOOKS, today).brushes.includes("acuarela"));
    assert.match(gapText(REWARDS[1], statsOf(three, BOOKS, today)), /3 niveles/);
    const next = nextReward(three, BOOKS, today);
    assert.equal(next.id, "paleta-neon");
    const streak = { ...three, daily: ["2026-10-08", "2026-10-09", "2026-10-10"] };
    assert.ok(freshRewards(streak, BOOKS, today).some((reward) => reward.id === "pincel-purpurina"));
    let book = emptyProgress();
    BOOKS[0].levels.forEach((_, index) => {
      book = withLevel(book, levelId(BOOKS[0].id, index));
    });
    assert.ok(openSets(book, BOOKS, today).palettes.includes("purpurina"));
    assert.equal(openSets(book, BOOKS, today).brushes.includes("neon"), false);
    const seen = withSeen(book, ["paleta-purpurina", "pincel-acuarela", "paleta-neon"]);
    assert.equal(freshRewards(seen, BOOKS, today).some((reward) => reward.id === "paleta-purpurina"), false);
  });
});

describe("guardado", () => {
  it("recuerda el camino en el dispositivo y recorta el álbum", () => {
    const memory = new Map();
    const storage = {
      getItem: (key) => memory.get(key) ?? null,
      setItem: (key, value) => memory.set(key, value),
    };
    assert.deepEqual(loadProgress(storage), emptyProgress());
    const saved = saveProgress(
      withDaily(withLevel({ completed: ["mar:0"], daily: ["ayer"], seen: [1] }, "mar:1"), "2026-10-10"),
      storage,
    );
    assert.deepEqual(saved.completed.sort(), ["mar:0", "mar:1"]);
    assert.deepEqual(saved.daily, ["2026-10-10"]);
    assert.deepEqual(loadProgress(storage).completed.sort(), ["mar:0", "mar:1"]);
    assert.deepEqual(loadProgress(storage).stars, {});
    assert.deepEqual(normalizeProgress("{"), emptyProgress());
    const starred = withStars(withLevel(emptyProgress(), "animales:0"), "animales:0", 2);
    assert.equal(starred.stars["animales:0"], 2);
    assert.equal(withStars(starred, "animales:0", 1).stars["animales:0"], 2);
    assert.equal(withStars(starred, "animales:0", 3).stars["animales:0"], 3);
    saveProgress(starred, storage);
    assert.equal(loadProgress(storage).stars["animales:0"], 2);
    const painted = withPainted(emptyProgress(), "animales:0", "2026-10-17");
    assert.equal(painted.painted["animales:0"], "2026-10-17");
    assert.equal(withPainted(painted, "animales:0", "2026-11-01").painted["animales:0"], "2026-10-17");
    assert.equal(withPainted(painted, "animales:0", "ayer").painted["animales:0"], "2026-10-17");
    assert.deepEqual(normalizeProgress({ painted: { "mar:1": "2026-10-17", nope: "no" } }).painted, { "mar:1": "2026-10-17" });
    assert.deepEqual(normalizeProgress({ stars: { "animales:0": 4, nope: 2 } }).stars, {});
    const rows = Array.from({ length: 5 }, (_, index) => ({ id: `p${index}`, at: index }));
    assert.deepEqual(trimOldest(rows, 3), ["p0", "p1"]);
    assert.deepEqual(trimOldest(rows, 48), []);
  });
});

describe("premium de ejemplo", () => {
  it("guarda la suscripción sin cobrar y restaurar no la inventa", async () => {
    const memory = new Map();
    const storage = {
      getItem: (key) => memory.get(key) ?? null,
      setItem: (key, value) => memory.set(key, value),
      removeItem: (key) => memory.delete(key),
    };
    assert.equal(loadPremium(storage), false);
    assert.equal((await restorePurchases(storage)).ok, false);
    const bought = await purchasePlan("yearly", storage);
    assert.equal(bought.ok, true);
    assert.equal(bought.premium, true);
    assert.equal(bought.source, "stub");
    assert.equal(bought.planId, "yearly");
    assert.equal(loadPremium(storage), true);
    assert.equal((await restorePurchases(storage)).premium, true);
    savePremium(false, storage);
    assert.equal(loadPremium(storage), false);
    assert.equal(PLANS[0].badge, "Ahorra 44 %");
    assert.equal(PLANS[0].trial, true);
    assert.match(PLANS[0].detail, /7 días/);
    assert.equal(PLANS[1].trial, false);
    assert.match(PLANS[0].price, /19,99/);
    assert.match(PLANS[1].price, /2,99/);
    assert.deepEqual(lockText(emptyProgress(), BOOKS, "2026-10-12", true), {});
  });
});
