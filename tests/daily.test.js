import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { countdownLabel, msUntilNextMadridDay, weekStrip } from "../src/daily.js";

describe("reto de hoy", () => {
  it("cuenta hasta la medianoche de Madrid y pinta la semana", () => {
    assert.equal(countdownLabel(0), "Nuevo reto en 00:00:00");
    assert.equal(countdownLabel(-50), "Nuevo reto en 00:00:00");
    assert.equal(countdownLabel(5 * 3600 * 1000 + 7 * 60 * 1000), "Nuevo reto en 05:07:00");
    assert.equal(countdownLabel(5 * 3600 * 1000 + 7 * 60 * 1000 + 9 * 1000), "Nuevo reto en 05:07:09");
    const left = msUntilNextMadridDay(new Date("2026-10-12T21:00:00Z"));
    assert.ok(Math.abs(left - 3600 * 1000) < 1500);
    const week = weekStrip(["2026-10-12", "2026-10-14"], "2026-10-12");
    assert.equal(week.length, 7);
    assert.equal(week[0].label, "L");
    assert.equal(week[0].key, "2026-10-12");
    assert.equal(week[0].today, true);
    assert.equal(week[0].done, true);
    assert.equal(week[2].done, true);
    assert.equal(week[6].key, "2026-10-18");
    assert.equal(week[6].label, "D");
  });
});
