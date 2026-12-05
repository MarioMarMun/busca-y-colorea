import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DEV_DATE_KEY, DEV_KEY, loadDevDate, loadDevMode, saveDevDate, saveDevMode } from "../src/dev.js";

function memory() {
  const data = new Map();
  return {
    getItem(key) {
      return data.has(key) ? data.get(key) : null;
    },
    setItem(key, value) {
      data.set(key, String(value));
    },
    removeItem(key) {
      data.delete(key);
    },
  };
}

describe("modo desarrollador", () => {
  it("empieza apagado y recuerda el interruptor y la fecha", () => {
    const store = memory();
    assert.equal(loadDevMode(store), false);
    assert.equal(saveDevMode(true, store), true);
    assert.equal(store.getItem(DEV_KEY), "1");
    assert.equal(loadDevMode(store), true);
    assert.equal(saveDevMode(false, store), false);
    assert.equal(loadDevMode(store), false);
    assert.equal(saveDevDate("2026-01-02", store), "2026-01-02");
    assert.equal(loadDevDate(store), "2026-01-02");
    assert.equal(store.getItem(DEV_DATE_KEY), "2026-01-02");
    assert.equal(saveDevDate("ayer", store), "");
    assert.equal(loadDevDate(store), "");
  });
});
