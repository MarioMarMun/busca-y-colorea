import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { albumOf } from "../src/album.js";
import { BOOKS } from "../src/books.js";
import { eventOn } from "../src/events.js";
import { buyItem, canBuy, starWallet } from "../src/shop.js";
import { applyStreakGifts, giftsDue } from "../src/streak-gifts.js";
import { reminderDue } from "../src/reminders.js";
import { t } from "../src/i18n.js";

describe("racha", () => {
  it("premia a los 3, 7 y 30 días y no repite el premio", () => {
    assert.deepEqual(giftsDue(2, []).map((gift) => gift.id), []);
    assert.deepEqual(giftsDue(3, []).map((gift) => gift.id), ["racha-3"]);
    assert.deepEqual(giftsDue(7, []).map((gift) => gift.id), ["racha-3", "racha-7"]);
    assert.equal(giftsDue(30, []).length, 3);
    const once = applyStreakGifts({ seen: [], bonus: 0, daily: [] }, 7);
    assert.equal(once.progress.bonus, 11);
    assert.ok(once.progress.seen.includes("racha-7"));
    const again = applyStreakGifts(once.progress, 7);
    assert.equal(again.gifts.length, 0);
    assert.equal(again.progress.bonus, 11);
  });
});

describe("tienda", () => {
  it("gasta estrellas sin bajar las de un nivel y no deja comprar de más", () => {
    const progress = { stars: { "animales:0": 3, "animales:1": 3 }, bonus: 0, spent: 0, owned: [] };
    assert.equal(starWallet(progress), 6);
    assert.equal(canBuy(progress, { id: "fondo-papel", price: 6 }), true);
    assert.equal(canBuy(progress, { id: "paleta-neon", price: 12 }), false);
    const bought = buyItem(progress, "fondo-papel");
    assert.deepEqual(bought.owned, ["fondo-papel"]);
    assert.equal(bought.spent, 6);
    assert.equal(bought.stars["animales:0"], 3);
    assert.equal(starWallet(bought), 0);
    assert.equal(buyItem(bought, "fondo-papel"), bought);
  });
});

describe("álbum", () => {
  it("agrupa por mundo y cuenta lo pintado", () => {
    const progress = { completed: ["animales:0", "animales:1"], painted: {}, medals: [] };
    const album = albumOf(BOOKS, progress);
    const animals = album.find((world) => world.id === "animales");
    assert.equal(animals.done, 2);
    assert.equal(animals.total, 8);
    assert.equal(animals.items[0].painted, true);
    assert.equal(animals.items[2].painted, false);
    assert.equal(animals.items.at(-1).finale, true);
    assert.equal(animals.medal, false);
    const crowned = albumOf(BOOKS, { completed: ["animales:7"], painted: {}, medals: ["animales"] });
    assert.equal(crowned[0].medal, true);
  });
});

describe("eventos", () => {
  it("enseña Navidad en diciembre e Invierno en enero", () => {
    assert.equal(eventOn("2026-12-06").id, "navidad");
    assert.equal(eventOn("2026-12-06").worldId, "navidad");
    assert.equal(eventOn("2026-01-15").id, "invierno");
    assert.equal(eventOn("2026-07-01").id, "verano");
    assert.equal(eventOn("2026-04-02").worldId, "huerto");
    assert.equal(eventOn(""), null);
  });

  it("el recordatorio solo suena a la hora pedida y una vez al día", () => {
    assert.equal(reminderDue({ reminder: false, reminderHour: 18, hour: 18, sentKey: "", today: "2026-12-06" }), false);
    assert.equal(reminderDue({ reminder: true, reminderHour: 18, hour: 18, sentKey: "", today: "2026-12-06" }), true);
    assert.equal(reminderDue({ reminder: true, reminderHour: 18, hour: 9, sentKey: "", today: "2026-12-06" }), false);
    assert.equal(reminderDue({ reminder: true, reminderHour: 18, hour: 18, sentKey: "2026-12-06", today: "2026-12-06" }), false);
    assert.equal(t("event.kicker"), "Evento");
  });
});
