import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { describe, it } from "node:test";
import { BOOKS } from "../src/books.js";
import { CROSSFADE, MUSIC, createAudio, musicSceneId } from "../src/audio.js";

const AUDIO_EXT = /\.(mp3|wav|ogg|m4a|flac|aac|opus)$/i;

function walk(dir, found) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git" || entry.name === "dist") continue;
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) walk(path, found);
    else if (AUDIO_EXT.test(entry.name)) found.push(path);
  }
  return found;
}

function installAudioStub() {
  const started = [];
  class Param {
    constructor(value) {
      this.value = value;
    }
    cancelScheduledValues() {}
    setValueAtTime() {}
    linearRampToValueAtTime() {}
    exponentialRampToValueAtTime() {}
    setTargetAtTime() {}
  }
  class Gain {
    constructor() {
      this.gain = new Param(1);
    }
    connect() {}
    disconnect() {}
  }
  class Osc {
    constructor() {
      this.frequency = new Param(440);
      this.detune = new Param(0);
    }
    connect() {}
    start() {
      started.push("osc");
    }
    stop() {}
  }
  class Filter {
    constructor() {
      this.frequency = new Param(440);
      this.Q = new Param(1);
    }
    connect() {}
  }
  class BufferSource {
    connect() {}
    start() {}
    stop() {}
  }
  class Ctx {
    constructor() {
      this.sampleRate = 8000;
      this.currentTime = 0;
      this.state = "running";
      this.destination = {};
    }
    resume() {
      return Promise.resolve();
    }
    createGain() {
      return new Gain();
    }
    createBiquadFilter() {
      return new Filter();
    }
    createOscillator() {
      return new Osc();
    }
    createBufferSource() {
      return new BufferSource();
    }
    createBuffer(_channels, length) {
      return { getChannelData: () => new Float32Array(length) };
    }
  }
  const previous = {
    AudioContext: globalThis.AudioContext,
    setInterval: globalThis.setInterval,
    clearInterval: globalThis.clearInterval,
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
  };
  globalThis.AudioContext = Ctx;
  globalThis.setInterval = () => 1;
  globalThis.clearInterval = () => {};
  globalThis.setTimeout = () => 1;
  globalThis.clearTimeout = () => {};
  return {
    started,
    restore() {
      globalThis.AudioContext = previous.AudioContext;
      globalThis.setInterval = previous.setInterval;
      globalThis.clearInterval = previous.clearInterval;
      globalThis.setTimeout = previous.setTimeout;
      globalThis.clearTimeout = previous.clearTimeout;
    },
  };
}

describe("música", () => {
  it("genera temas con osciladores y no guarda archivos de audio", () => {
    const books = new Set(BOOKS.map((book) => book.id));
    assert.ok(CROSSFADE > 1 && CROSSFADE < 1.5);
    assert.equal(musicSceneId("mar"), "mar");
    assert.equal(musicSceneId("no-existe"), "menu");
    assert.equal(musicSceneId("diario"), "diario");
    for (const [id, theme] of Object.entries(MUSIC)) {
      if (id !== "menu" && id !== "diario") assert.equal(books.has(id), true, id);
      assert.ok(theme.pad.length >= 2, id);
      assert.ok(theme.notes.length >= 6, id);
      assert.ok(theme.notes.every((note) => note > 0), id);
      assert.ok(theme.pad.every((note) => note > 0), id);
      assert.ok(theme.step >= 1.5, id);
      assert.ok(theme.gain > 0 && theme.gain < 0.08, id);
      assert.ok(theme.wave === "sine" || theme.wave === "triangle", id);
    }
    const root = new URL("..", import.meta.url);
    assert.deepEqual(walk(root.pathname, []), []);
  });

  it("no arranca un tema si la música está apagada", () => {
    const stub = installAudioStub();
    try {
      const quiet = createAudio({ music: false, sounds: false, volume: 0.5 });
      quiet.unlock();
      quiet.scene("mar");
      quiet.scene("diario");
      assert.equal(stub.started.length, 0);
      const loud = createAudio({ music: true, sounds: false, volume: 0.5 });
      loud.unlock();
      assert.ok(stub.started.length >= MUSIC.menu.pad.length);
    } finally {
      stub.restore();
    }
  });
});
