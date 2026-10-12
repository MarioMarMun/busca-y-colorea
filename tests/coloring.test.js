import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { strokeRegion } from "../src/coloring.js";

describe("el trazo del dibujo", () => {
  it("se queda en la zona donde empezó, con una tolerancia corta", () => {
    assert.equal(strokeRegion(null, 4, false), 4);
    assert.equal(strokeRegion(null, null, false), null);
    assert.equal(strokeRegion(4, 4, false), 4);
    assert.equal(strokeRegion(4, 9, true), 4);
    assert.equal(strokeRegion(4, 9, false), null);
    assert.equal(strokeRegion(4, null, true), 4);
    assert.equal(strokeRegion(4, null, false), null);
  });
});
