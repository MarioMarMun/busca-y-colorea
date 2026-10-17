import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { shouldReload } from "../src/version.js";

describe("versión publicada", () => {
  it("recarga una sola vez cuando el servidor tiene otro build", () => {
    assert.equal(shouldReload("aaa", "aaa", ""), false);
    assert.equal(shouldReload("aaa", "", ""), false);
    assert.equal(shouldReload("aaa", "bbb", ""), true);
    assert.equal(shouldReload("aaa", "bbb", "bbb"), false);
    assert.equal(shouldReload("aaa", "ccc", "bbb"), true);
  });
});
