import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { MUSIC } from "../src/audio.js";

describe("música", () => {
  it("tiene un tema tranquilo por sitio, sin archivos", () => {
    for (const id of ["menu", "diario", "animales", "mar", "otono", "navidad", "huerto", "cielo", "bosque"]) {
      const theme = MUSIC[id];
      assert.ok(theme.pad.length >= 2, id);
      assert.ok(theme.notes.length >= 6, id);
      assert.ok(theme.step >= 1.5, id);
      assert.ok(theme.gain < 0.08, id);
    }
    const note = readFileSync(new URL("../docs/musica.md", import.meta.url), "utf8");
    assert.match(note, /original/);
    assert.match(note, /terceros/);
    const source = readFileSync(new URL("../src/audio.js", import.meta.url), "utf8");
    assert.match(source, /CROSSFADE/);
    assert.equal(source.includes(".mp3"), false);
  });
});
