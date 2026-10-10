import { createAudio } from "./audio.js";
import { markerRadius, smoothPoint, stampMarker } from "./brush.js";
import { createColoring } from "./coloring.js";
import { drawingFor, holeForGrid } from "./drawings.js";
import { cellInHole, generateWordSearch } from "./generator.js";
import { defaultGridId, defaultWord, gridById, wordByName } from "./levels.js";
import { paletteById, PALETTES } from "./palette.js";
import { loadSettings, saveSettings } from "./settings.js";
import {
  canRetouch,
  cellKey,
  cheerMessage,
  claimCoveredOccurrences,
  dominantColor,
  firstLetterCell,
  isCovered,
  keepLockColor,
  lineThrough,
  lockCells,
  nearestMarker,
} from "./progress.js";

const SIZE = 96;
const FONT_PX = Math.round(SIZE * 0.9);
const STROKE_PX = 2.25;
const BRUSH_PX = Math.round(SIZE * 0.16);
const ERASER_PX = Math.round(SIZE * 0.22);
const INK = "#2c241c";

function randomSeed() {
  const buffer = new Uint32Array(1);
  crypto.getRandomValues(buffer);
  return buffer[0];
}

function seedFromUrl(fallback) {
  const raw = new URLSearchParams(location.search).get("semilla");
  if (raw && /^\d+$/.test(raw)) return Number(raw);
  return fallback;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function applyFont(ctx) {
  ctx.font = `400 ${FONT_PX}px "Lilita One", "Fredoka", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.miterLimit = 2;
}

function glyphContext(canvas) {
  const ctx = canvas.getContext("2d", { alpha: true, willReadFrequently: true });
  applyFont(ctx);
  return ctx;
}

function drawGlyph(ctx, letter, mode) {
  const y = SIZE * 0.537;
  if (mode === "fill") {
    ctx.fillStyle = "#000";
    ctx.fillText(letter, SIZE / 2, y);
    return;
  }
  ctx.lineWidth = STROKE_PX;
  ctx.strokeStyle = INK;
  ctx.strokeText(letter, SIZE / 2, y);
}

function createSurface(letter) {
  const view = document.createElement("canvas");
  view.className = "letter-canvas";
  view.width = SIZE;
  view.height = SIZE;
  const ctx = view.getContext("2d", { alpha: true });

  const mask = document.createElement("canvas");
  mask.width = SIZE;
  mask.height = SIZE;
  const maskCtx = glyphContext(mask);

  const buffer = document.createElement("canvas");
  buffer.width = SIZE;
  buffer.height = SIZE;
  const bufferCtx = buffer.getContext("2d", { alpha: true, willReadFrequently: true });

  return {
    letter,
    view,
    ctx,
    mask,
    maskCtx,
    buffer,
    bufferCtx,
    maskAlpha: null,
    interior: 0,
    ratio: 0,
  };
}

function buildMask(state) {
  const { maskCtx, letter } = state;
  maskCtx.clearRect(0, 0, SIZE, SIZE);
  maskCtx.globalCompositeOperation = "source-over";
  drawGlyph(maskCtx, letter, "fill");
  maskCtx.globalCompositeOperation = "destination-out";
  maskCtx.lineWidth = STROKE_PX * 0.72;
  maskCtx.strokeStyle = "#000";
  drawGlyph(maskCtx, letter, "stroke");
  maskCtx.globalCompositeOperation = "source-over";

  const pixels = maskCtx.getImageData(0, 0, SIZE, SIZE).data;
  const alpha = new Uint8Array(SIZE * SIZE);
  let interior = 0;
  for (let index = 0, pixel = 3; index < alpha.length; index += 1, pixel += 4) {
    const on = pixels[pixel] > 140 ? 1 : 0;
    alpha[index] = on;
    interior += on;
  }
  state.maskAlpha = alpha;
  state.interior = interior;
}

function renderSurface(state) {
  const { ctx, buffer, mask, letter } = state;
  ctx.clearRect(0, 0, SIZE, SIZE);
  ctx.globalCompositeOperation = "source-over";
  ctx.drawImage(buffer, 0, 0);
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(mask, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  applyFont(ctx);
  drawGlyph(ctx, letter, "stroke");
}

function measureRatio(state) {
  if (!state.interior) return 0;
  const pixels = state.bufferCtx.getImageData(0, 0, SIZE, SIZE).data;
  let interior = 0;
  let painted = 0;
  const step = 2;
  for (let y = 0; y < SIZE; y += step) {
    for (let x = 0; x < SIZE; x += step) {
      const index = y * SIZE + x;
      if (!state.maskAlpha[index]) continue;
      interior += 1;
      if (pixels[index * 4 + 3] > 80) painted += 1;
    }
  }
  return interior ? painted / interior : 0;
}

export function createGame(root, { words, grids, homeSeed }) {
  if (!words?.length || !grids?.length) {
    root.replaceChildren();
    const note = document.createElement("p");
    note.className = "hint";
    note.textContent = "Este cuaderno todavía no se puede jugar.";
    root.append(note);
    return;
  }

  root.innerHTML = `
    <header class="top">
      <p class="eyebrow">Cuaderno de palabras</p>
      <div class="hero">
        <h1 id="word"></h1>
        <div class="hero-side">
          <p id="counter" aria-live="polite"></p>
          <button type="button" id="settings-btn" class="gear" aria-label="Ajustes">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path fill="currentColor" d="M12 8.4a3.6 3.6 0 1 0 .1 7.2 3.6 3.6 0 0 0-.1-7.2Zm7.8 2.5-.8-.2a6.4 6.4 0 0 0-.5-1.3l.5-.7a1 1 0 0 0-.1-1.3l-.8-.8a1 1 0 0 0-1.3-.1l-.7.5a6.4 6.4 0 0 0-1.3-.5l-.2-.8a1 1 0 0 0-1-.8h-1.1a1 1 0 0 0-1 .8l-.2.8a6.4 6.4 0 0 0-1.3.5l-.7-.5a1 1 0 0 0-1.3.1l-.8.8a1 1 0 0 0-.1 1.3l.5.7c-.2.4-.4.8-.5 1.3l-.8.2a1 1 0 0 0-.8 1v1.1c0 .5.3.9.8 1l.8.2c.1.5.3.9.5 1.3l-.5.7a1 1 0 0 0 .1 1.3l.8.8a1 1 0 0 0 1.3.1l.7-.5c.4.2.8.4 1.3.5l.2.8a1 1 0 0 0 1 .8h1.1a1 1 0 0 0 1-.8l.2-.8c.5-.1.9-.3 1.3-.5l.7.5a1 1 0 0 0 1.3-.1l.8-.8a1 1 0 0 0 .1-1.3l-.5-.7c.2-.4.4-.8.5-1.3l.8-.2a1 1 0 0 0 .8-1v-1.1a1 1 0 0 0-.8-1Z"/>
            </svg>
          </button>
        </div>
      </div>
      <div id="dots" class="dots"></div>
    </header>
    <div class="stage" id="stage">
      <div class="board" id="board">
        <div class="head-row">
          <span class="gutter"></span>
          <div class="colheads" id="colheads"></div>
        </div>
        <div class="body-row">
          <div class="rowheads" id="rowheads"></div>
          <div class="cells" id="cells"></div>
        </div>
      </div>
      <div id="finale" class="finale" hidden>
        <p id="finale-caption" class="finale-caption"></p>
        <div class="finale-frame" id="finale-frame">
          <canvas id="finale-canvas" aria-label="Dibujo para colorear"></canvas>
        </div>
      </div>
    </div>
    <footer class="bottom">
      <div id="modes" class="modes" role="radiogroup" aria-label="Modo de dibujo"></div>
      <div id="sizes" class="sizes" role="radiogroup" aria-label="Tamaño de la cuadrícula"></div>
      <div class="controls">
        <label class="word-pick">
          <span class="visually-hidden">Palabra</span>
          <select id="word-select" aria-label="Palabra"></select>
        </label>
        <button type="button" id="hint-btn" class="stamp slim">Pista</button>
        <button type="button" id="new-grid" class="stamp slim" aria-label="Nueva cuadrícula">Nueva</button>
      </div>
      <div id="palettes" class="palette-picks" role="radiogroup" aria-label="Paleta"></div>
      <div id="palette" class="palette" role="radiogroup" aria-label="Rotuladores"></div>
      <p id="hint" class="hint">Pinta el hueco. Al completar una palabra, se marca.</p>
      <p class="seed-line">Tablero <span id="seed"></span></p>
    </footer>
    <canvas id="fx" class="fx" aria-hidden="true"></canvas>
    <p id="cheer" class="cheer" hidden></p>
    <div id="settings" class="settings" hidden>
      <div class="settings-card" role="dialog" aria-modal="true" aria-labelledby="settings-title">
        <p class="eyebrow">Cuaderno</p>
        <h2 id="settings-title">Ajustes</h2>
        <div id="settings-body" class="settings-body"></div>
        <label class="setting-volume">
          <span>Volumen de la música</span>
          <input id="music-volume" type="range" min="0" max="100" step="1" />
        </label>
        <button type="button" id="settings-close" class="stamp">Listo</button>
      </div>
    </div>
    <div id="win" class="win" hidden>
      <div class="win-card" role="dialog" aria-modal="true" aria-labelledby="win-title">
        <p class="eyebrow">Cuaderno completo</p>
        <h2 id="win-title">¡Las pintaste todas!</h2>
        <p id="win-copy"></p>
        <button type="button" id="win-new" class="stamp">Nueva cuadrícula</button>
      </div>
    </div>
  `;

  const els = {
    word: root.querySelector("#word"),
    counter: root.querySelector("#counter"),
    settingsBtn: root.querySelector("#settings-btn"),
    settings: root.querySelector("#settings"),
    settingsBody: root.querySelector("#settings-body"),
    musicVolume: root.querySelector("#music-volume"),
    settingsClose: root.querySelector("#settings-close"),
    palettes: root.querySelector("#palettes"),
    dots: root.querySelector("#dots"),
    stage: root.querySelector("#stage"),
    board: root.querySelector("#board"),
    colheads: root.querySelector("#colheads"),
    rowheads: root.querySelector("#rowheads"),
    cells: root.querySelector("#cells"),
    modes: root.querySelector("#modes"),
    sizes: root.querySelector("#sizes"),
    finale: root.querySelector("#finale"),
    finaleCaption: root.querySelector("#finale-caption"),
    finaleFrame: root.querySelector("#finale-frame"),
    finaleCanvas: root.querySelector("#finale-canvas"),
    wordSelect: root.querySelector("#word-select"),
    hintBtn: root.querySelector("#hint-btn"),
    palette: root.querySelector("#palette"),
    hint: root.querySelector("#hint"),
    seed: root.querySelector("#seed"),
    fx: root.querySelector("#fx"),
    cheer: root.querySelector("#cheer"),
    win: root.querySelector("#win"),
    winCopy: root.querySelector("#win-copy"),
    newGrid: root.querySelector("#new-grid"),
    winNew: root.querySelector("#win-new"),
  };

  const params = new URLSearchParams(location.search);
  let currentWord = words.includes(wordByName(params.get("palabra")))
    ? wordByName(params.get("palabra") || defaultWord)
    : defaultWord;
  if (!words.includes(currentWord)) currentWord = words[0];
  let currentGrid = grids.some((grid) => grid.id === params.get("tamano"))
    ? gridById(params.get("tamano"))
    : gridById(defaultGridId);
  let mode = params.get("modo") === "final" ? "final" : "dentro";
  let word = currentWord;
  let total = currentGrid.count;
  els.word.textContent = word;
  els.winCopy.textContent = `Pintaste las ${total} de ${word}.`;

  for (const name of words) {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    if (name === currentWord) option.selected = true;
    els.wordSelect.append(option);
  }

  const sizeButtons = [];
  for (const grid of grids) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "size-chip";
    button.textContent = grid.label;
    button.dataset.size = grid.id;
    button.setAttribute("role", "radio");
    button.setAttribute("aria-label", `${grid.cols} columnas por ${grid.rows} filas`);
    button.addEventListener("click", () => {
      if (currentGrid.id === grid.id) return;
      currentGrid = grid;
      markSizes();
      start(puzzle?.seed ?? seedFromUrl(homeSeed));
    });
    els.sizes.append(button);
    sizeButtons.push(button);
  }

  function markSizes() {
    for (const button of sizeButtons) {
      const on = button.dataset.size === currentGrid.id;
      button.setAttribute("aria-checked", on ? "true" : "false");
      button.classList.toggle("is-selected", on);
    }
  }

  markSizes();

  const modeButtons = [];
  for (const option of [
    { id: "dentro", label: "Dibujo dentro" },
    { id: "final", label: "Dibujo al final" },
  ]) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mode-chip";
    button.textContent = option.label;
    button.dataset.mode = option.id;
    button.setAttribute("role", "radio");
    button.addEventListener("click", () => {
      if (mode === option.id) return;
      mode = option.id;
      markModes();
      start(puzzle?.seed ?? seedFromUrl(homeSeed));
    });
    els.modes.append(button);
    modeButtons.push(button);
  }

  function markModes() {
    for (const button of modeButtons) {
      const on = button.dataset.mode === mode;
      button.setAttribute("aria-checked", on ? "true" : "false");
      button.classList.toggle("is-selected", on);
    }
    root.dataset.mode = mode;
  }

  markModes();

  let settings = loadSettings();
  const audio = createAudio(settings);
  let lastBuzz = 0;
  const paletteButtons = [];

  function activeMarkers() {
    return paletteById(settings.palette).colors;
  }

  function inkFallback() {
    return activeMarkers()[0].color;
  }

  let tool = { type: "color", color: inkFallback(), id: activeMarkers()[0].id };
  let swatches = [];

  function selectTool(next) {
    tool = next;
    for (const button of swatches) {
      const on = button.dataset.tool === next.id;
      button.setAttribute("aria-checked", on ? "true" : "false");
      button.classList.toggle("is-selected", on);
    }
  }

  function renderSwatches() {
    const markers = activeMarkers();
    els.palette.replaceChildren();
    swatches = [];
    for (const marker of markers) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "swatch";
      button.style.setProperty("--swatch", marker.color);
      button.setAttribute("role", "radio");
      button.setAttribute("aria-label", marker.name);
      button.dataset.tool = marker.id;
      button.addEventListener("click", () => selectTool({ type: "color", color: marker.color, id: marker.id }));
      els.palette.append(button);
      swatches.push(button);
    }
    const eraser = document.createElement("button");
    eraser.type = "button";
    eraser.className = "swatch eraser";
    eraser.setAttribute("role", "radio");
    eraser.setAttribute("aria-label", "Goma de borrar");
    eraser.dataset.tool = "goma";
    eraser.innerHTML = '<span class="eraser-tip" aria-hidden="true"></span>';
    eraser.addEventListener("click", () => selectTool({ type: "erase", id: "goma" }));
    els.palette.append(eraser);
    swatches.push(eraser);
    if (tool.type === "erase") {
      selectTool(tool);
      return;
    }
    const match = markers.find((marker) => marker.id === tool.id) || markers[0];
    selectTool({ type: "color", color: match.color, id: match.id });
  }

  function markPalettes() {
    for (const button of paletteButtons) {
      const on = button.dataset.palette === settings.palette;
      button.setAttribute("aria-checked", on ? "true" : "false");
      button.classList.toggle("is-selected", on);
    }
  }

  for (const palette of PALETTES) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "palette-pick";
    button.textContent = palette.name;
    button.dataset.palette = palette.id;
    button.setAttribute("role", "radio");
    button.addEventListener("click", () => {
      if (settings.palette === palette.id) return;
      applySettings({ palette: palette.id });
      renderSwatches();
    });
    els.palettes.append(button);
    paletteButtons.push(button);
  }

  renderSwatches();
  markPalettes();

  const settingButtons = [];
  for (const option of [
    { key: "music", label: "Música" },
    { key: "sounds", label: "Sonidos" },
    { key: "vibrate", label: "Vibración" },
  ]) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "setting-row";
    button.dataset.setting = option.key;
    button.setAttribute("role", "switch");
    const name = document.createElement("span");
    name.textContent = option.label;
    const knob = document.createElement("span");
    knob.className = "switch-ui";
    knob.setAttribute("aria-hidden", "true");
    button.append(name, knob);
    button.addEventListener("click", () => {
      applySettings({ [option.key]: !settings[option.key] });
      audio.unlock();
    });
    els.settingsBody.append(button);
    settingButtons.push(button);
  }

  function syncSettings() {
    for (const button of settingButtons) {
      const on = Boolean(settings[button.dataset.setting]);
      button.setAttribute("aria-checked", on ? "true" : "false");
    }
    els.musicVolume.value = String(Math.round(settings.volume * 100));
    markPalettes();
  }

  function applySettings(partial) {
    settings = saveSettings({ ...settings, ...partial });
    audio.apply(settings);
    syncSettings();
  }

  els.musicVolume.addEventListener("input", () => {
    applySettings({ volume: Number(els.musicVolume.value) / 100 });
    audio.unlock();
  });

  function openSettings() {
    syncSettings();
    els.settings.hidden = false;
    els.settings.classList.add("is-in");
    els.settingsClose.focus();
  }

  function closeSettings() {
    els.settings.hidden = true;
    els.settings.classList.remove("is-in");
    els.settingsBtn.focus();
  }

  els.settingsBtn.addEventListener("click", () => {
    audio.unlock();
    openSettings();
  });
  els.settingsClose.addEventListener("click", closeSettings);
  els.settings.addEventListener("click", (event) => {
    if (event.target === els.settings) closeSettings();
  });
  syncSettings();

  let puzzle = null;
  let surfaces = new Map();
  let marks = null;
  let found = 0;
  let foundColors = [];
  let locked = new Set();
  let lastCheer = "";
  let stroke = null;
  let winTimer = 0;
  let cheerTimer = 0;
  let hintTimer = 0;
  let measureTimer = 0;
  let renderFrame = 0;
  let coloringFrame = 0;
  let fxFrame = 0;
  let sceneColoring = null;
  let finaleColoring = null;
  let fxStamp = 0;
  const particles = [];
  const dirty = new Set();
  const pending = new Set();
  const dirtyColoring = new Set();

  function cellElement(r, c) {
    return els.cells.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`);
  }

  function fitBoard() {
    if (!puzzle) return;
    const { cols, rows } = puzzle;
    const side = els.rowheads.getBoundingClientRect().width || 16;
    const head = els.colheads.getBoundingClientRect().height || 14;
    const availW = els.stage.clientWidth - side;
    const availH = els.stage.clientHeight - head;
    if (availW < 48 || availH < 48) return;
    const cell = Math.floor(Math.min(availW / cols, availH / rows));
    if (cell < 8) return;
    const width = cell * cols;
    const height = cell * rows;
    els.cells.style.width = `${width}px`;
    els.cells.style.height = `${height}px`;
    els.colheads.style.width = `${width}px`;
    els.rowheads.style.height = `${height}px`;
    sceneColoring?.resize();
    if (finaleColoring && !els.finale.hidden) fitFinale();
  }

  function playingHint() {
    const drawing = drawingFor(currentWord);
    if (!drawing) return "Esta palabra todavía no tiene dibujo. Pinta las letras.";
    if (mode === "dentro") return "El dibujo está en la esquina. Pinta las letras y también el dibujo.";
    return "Cuando las pintes todas, aparece el dibujo para colorearlo.";
  }

  function fitFinale() {
    const frame = els.finaleFrame.getBoundingClientRect();
    const size = Math.floor(Math.min(frame.width, frame.height));
    if (size < 8) return;
    els.finaleCanvas.style.width = `${size}px`;
    els.finaleCanvas.style.height = `${size}px`;
    finaleColoring?.resize();
  }

  function renderDots() {
    els.dots.replaceChildren();
    for (let index = 0; index < total; index += 1) {
      const dot = document.createElement("span");
      dot.className = "dot";
      if (index < found) {
        dot.classList.add("on");
        dot.style.setProperty("--fill", foundColors[index]);
      }
      els.dots.append(dot);
    }
  }

  function updateStatus() {
    els.counter.textContent = `${found}/${total}`;
    els.counter.setAttribute("aria-label", `${word}: ${found} de ${total}`);
    renderDots();
  }

  function coverageMap() {
    const coverage = new Map();
    for (const [key, state] of surfaces) coverage.set(key, state.ratio);
    return coverage;
  }

  function buzz(pattern) {
    if (!settings.vibrate) return;
    const vibrate = navigator.vibrate?.bind(navigator);
    if (typeof vibrate !== "function") return;
    try {
      vibrate(pattern);
    } catch {
      /* En el iPhone no vibra, y algunos navegadores lo rechazan. */
    }
  }

  function buzzSpaced(pattern, gap) {
    const now = performance.now();
    if (now - lastBuzz < gap) return;
    lastBuzz = now;
    buzz(pattern);
  }

  function showCheer(message, color, victory) {
    window.clearTimeout(cheerTimer);
    els.cheer.hidden = false;
    els.cheer.textContent = message;
    els.cheer.style.setProperty("--cheer", color || inkFallback());
    els.cheer.classList.toggle("victory", Boolean(victory));
    els.cheer.classList.remove("show");
    void els.cheer.offsetWidth;
    els.cheer.classList.add("show");
    cheerTimer = window.setTimeout(() => {
      els.cheer.hidden = true;
      els.cheer.classList.remove("show", "victory");
    }, victory ? 1500 : 1150);
  }

  function ensureFx() {
    const canvas = els.fx;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    return dpr;
  }

  function burst(clientX, clientY, colors, count, power) {
    const canvas = els.fx;
    const rect = canvas.getBoundingClientRect();
    const dpr = ensureFx();
    const x = (clientX - rect.left) * dpr;
    const y = (clientY - rect.top) * dpr;
    const ink = colors.length ? colors : [inkFallback()];
    for (let index = 0; index < count; index += 1) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.35;
      const speed = (power * 0.45 + Math.random() * power) * dpr;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: (4 + Math.random() * 7) * dpr,
        color: ink[index % ink.length],
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 12,
        life: 0.7 + Math.random() * 0.45,
        age: 0,
        shape: index % 3,
      });
    }
    if (!fxFrame) {
      fxStamp = 0;
      fxFrame = requestAnimationFrame(drawFx);
    }
  }

  function drawFx(now) {
    const canvas = els.fx;
    const ctx = canvas.getContext("2d");
    const previous = fxStamp || now;
    const dt = Math.min(0.034, (now - previous) / 1000);
    fxStamp = now;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const speck = particles[index];
      speck.age += dt;
      if (speck.age >= speck.life) {
        particles.splice(index, 1);
        continue;
      }
      speck.vy += 980 * dt * (canvas.width / Math.max(canvas.clientWidth, 1));
      speck.x += speck.vx * dt;
      speck.y += speck.vy * dt;
      speck.rot += speck.vr * dt;
      const fade = 1 - speck.age / speck.life;
      ctx.save();
      ctx.translate(speck.x, speck.y);
      ctx.rotate(speck.rot);
      ctx.globalAlpha = Math.max(0, fade);
      ctx.fillStyle = speck.color;
      if (speck.shape === 0) {
        ctx.beginPath();
        ctx.arc(0, 0, speck.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else if (speck.shape === 1) {
        ctx.fillRect(-speck.size * 0.45, -speck.size * 0.22, speck.size, speck.size * 0.45);
      } else {
        ctx.beginPath();
        ctx.moveTo(0, -speck.size * 0.55);
        ctx.lineTo(speck.size * 0.2, 0);
        ctx.lineTo(0, speck.size * 0.55);
        ctx.lineTo(-speck.size * 0.2, 0);
        ctx.fill();
      }
      ctx.restore();
    }
    if (particles.length) fxFrame = requestAnimationFrame(drawFx);
    else {
      fxFrame = 0;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function clearFx() {
    particles.length = 0;
    if (fxFrame) cancelAnimationFrame(fxFrame);
    fxFrame = 0;
    const ctx = els.fx.getContext("2d");
    ctx?.clearRect(0, 0, els.fx.width, els.fx.height);
  }

  function bumpCounter() {
    els.counter.classList.remove("bump");
    void els.counter.offsetWidth;
    els.counter.classList.add("bump");
  }

  function syncLetter(state) {
    const node = cellElement(state.r, state.c);
    if (!node) return;
    if (state.locked) {
      node.classList.remove("listo", "just-listo");
      return;
    }
    const wasReady = node.classList.contains("listo");
    node.dataset.ratio = state.ratio.toFixed(3);
    if (isCovered(state.ratio)) {
      node.classList.add("listo");
      if (!wasReady) {
        node.classList.add("just-listo");
        window.setTimeout(() => node.classList.remove("just-listo"), 420);
      }
    } else {
      node.classList.remove("listo", "just-listo");
    }
  }

  function tallyColor(state, weights) {
    const pixels = state.bufferCtx.getImageData(0, 0, SIZE, SIZE).data;
    const step = 3;
    for (let y = 0; y < SIZE; y += step) {
      for (let x = 0; x < SIZE; x += step) {
        const index = y * SIZE + x;
        if (!state.maskAlpha?.[index]) continue;
        const offset = index * 4;
        if (pixels[offset + 3] < 80) continue;
        const color = nearestMarker(pixels[offset], pixels[offset + 1], pixels[offset + 2], activeMarkers());
        weights.set(color, (weights.get(color) ?? 0) + 1);
      }
    }
  }

  function paintColor(occurrence) {
    const weights = new Map();
    for (const cell of occurrence.cells) {
      const state = surfaces.get(cellKey(cell));
      if (state) tallyColor(state, weights);
    }
    return dominantColor(weights) || (tool.type === "color" ? tool.color : inkFallback());
  }

  function strikeWord(occurrence, color) {
    const ends = lineThrough(occurrence.cells);
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", String(ends.x1));
    line.setAttribute("y1", String(ends.y1));
    line.setAttribute("x2", String(ends.x2));
    line.setAttribute("y2", String(ends.y2));
    line.setAttribute("stroke", color);
    marks?.append(line);
    for (const cell of occurrence.cells) {
      const node = cellElement(cell.r, cell.c);
      const state = surfaces.get(cellKey(cell));
      if (state) {
        state.lockColor = keepLockColor(state.lockColor, color);
        state.locked = true;
        if (node) node.dataset.lock = state.lockColor;
      }
      node?.classList.add("sellada");
      node?.classList.remove("listo", "just-listo", "pista");
      node?.classList.add("just-found");
      window.setTimeout(() => node?.classList.remove("just-found"), 420);
    }
    lockCells(locked, occurrence.cells);
  }

  function wordPoint(cells) {
    const metrics = gridMetrics();
    if (!metrics || !cells.length) return null;
    let x = 0;
    let y = 0;
    for (const cell of cells) {
      x += metrics.left + (cell.c + 0.5) * metrics.stepX;
      y += metrics.top + (cell.r + 0.5) * metrics.stepY;
    }
    return { x: x / cells.length, y: y / cells.length };
  }

  function celebrate(fresh) {
    const colors = [];
    for (const occurrence of fresh) {
      const color = paintColor(occurrence);
      occurrence.ink = color;
      colors.push(color);
      foundColors.push(color);
      strikeWord(occurrence, color);
      found += 1;
    }
    updateStatus();
    bumpCounter();
    const victory = found === puzzle.count;
    const color = colors[0] || inkFallback();
    const message = victory ? "¡Las pintaste todas!" : cheerMessage(fresh.length, lastCheer);
    if (!victory) lastCheer = message;
    showCheer(message, color, victory);
    if (victory) audio.playWin();
    else audio.playWord();
    const origin = wordPoint(fresh[0].cells);
    const box = els.stage.getBoundingClientRect();
    const x = origin?.x ?? box.left + box.width / 2;
    const y = origin?.y ?? box.top + box.height / 2;
    if (victory) {
      const palette = foundColors.length ? foundColors : colors;
      burst(x, y, palette, 88, 460);
      burst(x - 70, y + 30, palette, 36, 320);
      burst(x + 70, y + 16, palette, 36, 320);
      lastBuzz = performance.now();
      buzz([16, 36, 14, 36, 24]);
      if (els.win.hidden) {
        window.clearTimeout(winTimer);
        winTimer = window.setTimeout(openWin, 1480);
      }
      return;
    }
    burst(x, y, colors, 34, 260);
    lastBuzz = performance.now();
    buzz([18, 40, 16]);
  }

  function measureDirty() {
    let newlyReady = 0;
    for (const state of dirty) {
      const before = state.ratio;
      state.ratio = measureRatio(state);
      if (!state.locked && !isCovered(before) && isCovered(state.ratio)) newlyReady += 1;
      syncLetter(state);
    }
    dirty.clear();
    const fresh = claimCoveredOccurrences(puzzle.occurrences, coverageMap(), { locked });
    if (fresh.length) {
      celebrate(fresh);
      return;
    }
    if (newlyReady) {
      audio.playLetter();
      buzzSpaced(8, 140);
    }
  }

  function scheduleMeasure() {
    window.clearTimeout(measureTimer);
    measureTimer = window.setTimeout(measureDirty, 80);
  }

  function renderGrid() {
    const { rows, cols } = puzzle;
    surfaces = new Map();
    els.colheads.replaceChildren();
    els.rowheads.replaceChildren();
    els.cells.replaceChildren();
    els.colheads.style.setProperty("--cols", String(cols));
    els.rowheads.style.setProperty("--rows", String(rows));
    els.cells.style.setProperty("--cols", String(cols));
    els.cells.style.setProperty("--rows", String(rows));

    for (let c = 0; c < cols; c += 1) {
      const label = document.createElement("span");
      label.textContent = String.fromCharCode(97 + c);
      els.colheads.append(label);
    }
    for (let r = 0; r < rows; r += 1) {
      const label = document.createElement("span");
      label.textContent = String(r + 1);
      els.rowheads.append(label);
    }

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const letter = puzzle.grid[r][c];
        const cell = document.createElement("div");
        cell.className = "cell";
        cell.dataset.r = String(r);
        cell.dataset.c = String(c);
        if (!letter) {
          cell.classList.add("hueco");
          els.cells.append(cell);
          continue;
        }
        const state = createSurface(letter);
        state.r = r;
        state.c = c;
        cell.dataset.letter = letter;
        cell.append(state.view);
        els.cells.append(cell);
        surfaces.set(cellKey({ r, c }), state);
      }
    }

    marks = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    marks.setAttribute("class", "word-lines");
    marks.setAttribute("aria-hidden", "true");
    marks.setAttribute("viewBox", `0 0 ${cols} ${rows}`);
    marks.setAttribute("preserveAspectRatio", "none");
    els.cells.append(marks);

    sceneColoring = null;
    const drawing = mode === "dentro" ? drawingFor(puzzle.word) : null;
    if (puzzle.hole && drawing) {
      const canvas = document.createElement("canvas");
      canvas.className = "scene";
      canvas.dataset.drawing = puzzle.word;
      canvas.setAttribute("aria-label", `Dibujo de ${drawing.label}`);
      const hole = puzzle.hole;
      canvas.style.left = `${(hole.c / cols) * 100}%`;
      canvas.style.top = `${(hole.r / rows) * 100}%`;
      canvas.style.width = `${(hole.cols / cols) * 100}%`;
      canvas.style.height = `${(hole.rows / rows) * 100}%`;
      els.cells.append(canvas);
      sceneColoring = createColoring(canvas, drawing);
    }
    els.cells.dataset.drawing = drawing ? puzzle.word : "";

    els.seed.textContent = String(puzzle.seed);
    els.seed.dataset.seed = String(puzzle.seed);
    els.board.classList.remove("enter");
    void els.board.offsetWidth;
    els.board.classList.add("enter");
    fitBoard();
  }

  async function prepareSurfaces() {
    if (document.fonts?.load) {
      await document.fonts.load(`${FONT_PX}px "Lilita One"`);
    }
    await document.fonts?.ready;
    for (const state of surfaces.values()) {
      buildMask(state);
      renderSurface(state);
    }
  }

  function rememberSeed(seed) {
    const url = new URL(location.href);
    url.searchParams.set("semilla", String(seed >>> 0));
    url.searchParams.set("palabra", currentWord);
    url.searchParams.set("tamano", currentGrid.id);
    url.searchParams.set("modo", mode);
    history.replaceState(null, "", url);
  }

  function showError() {
    els.hint.textContent = "No pude preparar esta cuadrícula. Prueba con otra.";
    els.cells.replaceChildren();
  }

  async function start(seed) {
    window.clearTimeout(winTimer);
    window.clearTimeout(measureTimer);
    window.clearTimeout(cheerTimer);
    window.clearTimeout(hintTimer);
    els.win.hidden = true;
    els.finale.hidden = true;
    els.finale.classList.remove("is-in");
    els.cheer.hidden = true;
    els.cheer.classList.remove("show", "victory");
    stroke = null;
    dirty.clear();
    pending.clear();
    dirtyColoring.clear();
    locked = new Set();
    lastCheer = "";
    sceneColoring = null;
    finaleColoring = null;
    clearFx();
    const drawing = drawingFor(currentWord);
    const useHole = mode === "dentro" && Boolean(drawing);
    try {
      puzzle = generateWordSearch({
        rows: currentGrid.rows,
        cols: currentGrid.cols,
        word: currentWord,
        count: currentGrid.count,
        seed,
        hole: useHole ? holeForGrid(currentGrid.rows, currentGrid.cols) : null,
      });
    } catch (error) {
      console.error(error);
      showError();
      return;
    }
    for (const occurrence of puzzle.occurrences) occurrence.found = false;
    found = 0;
    foundColors = [];
    word = puzzle.word;
    total = puzzle.count;
    els.word.textContent = word;
    els.winCopy.textContent = `Pintaste las ${total} de ${word}.`;
    els.wordSelect.value = word;
    els.hint.textContent = playingHint();
    renderGrid();
    updateStatus();
    rememberSeed(puzzle.seed);
    await prepareSurfaces();
  }

  function gridMetrics() {
    const origin = els.cells.querySelector(".cell");
    if (!origin) return null;
    const first = origin.getBoundingClientRect();
    const across = els.cells.querySelector('.cell[data-c="1"]');
    const down = els.cells.querySelector('.cell[data-r="1"]');
    const stepX = across ? across.getBoundingClientRect().left - first.left : first.width;
    const stepY = down ? down.getBoundingClientRect().top - first.top : first.height;
    if (stepX <= 0 || stepY <= 0) return null;
    return { left: first.left, top: first.top, stepX, stepY };
  }

  function cellFromPoint(clientX, clientY, metrics) {
    if (!metrics || !puzzle) return null;
    const rawC = (clientX - metrics.left) / metrics.stepX;
    const rawR = (clientY - metrics.top) / metrics.stepY;
    if (rawC < -0.08 || rawR < -0.08 || rawC >= puzzle.cols + 0.08 || rawR >= puzzle.rows + 0.08) {
      return null;
    }
    return {
      r: clamp(Math.floor(rawR), 0, puzzle.rows - 1),
      c: clamp(Math.floor(rawC), 0, puzzle.cols - 1),
    };
  }

  function paintDrawingAt(coloring, clientX, clientY, radiusScale = 1) {
    if (!coloring) return;
    const radius = (tool.type === "erase" ? 12 : 8.2) * radiusScale;
    const painted = coloring.dab(clientX, clientY, radius, tool.color, tool.type === "erase");
    if (!painted) return;
    dirtyColoring.add(coloring);
    if (!coloringFrame) {
      coloringFrame = requestAnimationFrame(() => {
        coloringFrame = 0;
        for (const item of dirtyColoring) item.render();
        dirtyColoring.clear();
      });
    }
  }

  function dab(clientX, clientY, metrics, radiusScale = 1) {
    const hit = cellFromPoint(clientX, clientY, metrics);
    if (!hit) return;
    if (cellInHole(hit, puzzle.hole)) {
      paintDrawingAt(sceneColoring, clientX, clientY, radiusScale);
      return;
    }
    const state = surfaces.get(cellKey(hit));
    if (!state?.maskAlpha || !canRetouch(state.lockColor, tool)) return;
    const left = metrics.left + hit.c * metrics.stepX;
    const top = metrics.top + hit.r * metrics.stepY;
    const x = ((clientX - left) / metrics.stepX) * SIZE;
    const y = ((clientY - top) / metrics.stepY) * SIZE;
    const radius = (tool.type === "erase" ? ERASER_PX : BRUSH_PX) * radiusScale;
    stampMarker(state.bufferCtx, x, y, radius, tool.color, tool.type === "erase");
    dirty.add(state);
    pending.add(state);
    if (!renderFrame) {
      renderFrame = requestAnimationFrame(() => {
        renderFrame = 0;
        for (const item of pending) renderSurface(item);
        pending.clear();
      });
    }
  }

  function flushPaint() {
    if (renderFrame) cancelAnimationFrame(renderFrame);
    renderFrame = 0;
    for (const item of pending) renderSurface(item);
    pending.clear();
    if (coloringFrame) cancelAnimationFrame(coloringFrame);
    coloringFrame = 0;
    for (const item of dirtyColoring) item.render();
    dirtyColoring.clear();
  }

  function paintAlong(points) {
    if (!stroke) return;
    const apply = stroke.kind === "finale"
      ? (x, y, scale) => paintDrawingAt(finaleColoring, x, y, scale)
      : (x, y, scale) => dab(x, y, stroke.metrics, scale);
    const gap = stroke.kind === "finale" ? 3.5 : Math.max(1.4, stroke.metrics.stepX * 0.08);
    let previous = stroke.last;
    for (const point of points) {
      const target = smoothPoint(stroke.smooth, point, 0.62);
      stroke.smooth = target;
      if (!previous) {
        apply(target.x, target.y, markerRadius(1, 0));
        previous = { x: target.x, y: target.y, t: point.t || 0 };
        continue;
      }
      const distance = Math.hypot(target.x - previous.x, target.y - previous.y);
      const dt = Math.max(16, (point.t || 0) - (previous.t || 0));
      const speed = distance / dt;
      stroke.speed = (stroke.speed || 0) * 0.55 + speed * 0.45;
      audio.markerMove(stroke.speed);
      stroke.travel = (stroke.travel || 0) + distance;
      if (stroke.travel >= 36) {
        stroke.travel = 0;
        buzzSpaced(7, 170);
      }
      const steps = Math.max(1, Math.ceil(distance / gap));
      for (let step = 1; step <= steps; step += 1) {
        const t = step / steps;
        apply(
          previous.x + (target.x - previous.x) * t,
          previous.y + (target.y - previous.y) * t,
          markerRadius(1, stroke.speed),
        );
      }
      previous = { x: target.x, y: target.y, t: point.t || 0 };
    }
    stroke.last = previous;
    scheduleMeasure();
  }

  function pointerPoints(event) {
    const coalesced = event.getCoalescedEvents?.() ?? [];
    const list = coalesced.length ? coalesced : [event];
    return list.map((item) => ({
      x: item.clientX,
      y: item.clientY,
      t: item.timeStamp || event.timeStamp || 0,
    }));
  }

  function onPointerDown(event) {
    if (!puzzle || !surfaces.size || !els.finale.hidden || !els.settings.hidden) return;
    if (event.button != null && event.button !== 0) return;
    const metrics = gridMetrics();
    if (!cellFromPoint(event.clientX, event.clientY, metrics)) return;
    event.preventDefault();
    audio.unlock();
    stroke = { pointerId: event.pointerId, kind: "grid", metrics, last: null, smooth: null, speed: 0, travel: 0 };
    try {
      els.cells.setPointerCapture(event.pointerId);
    } catch {
      /* Safari sigue el dedo con los eventos de la ventana. */
    }
    paintAlong(pointerPoints(event));
  }

  function onPointerMove(event) {
    if (!stroke || event.pointerId !== stroke.pointerId) return;
    event.preventDefault();
    paintAlong(pointerPoints(event));
  }

  function endStroke(event) {
    if (!stroke || (event?.pointerId !== undefined && event.pointerId !== stroke.pointerId)) return;
    audio.markerEnd();
    stroke = null;
    window.clearTimeout(measureTimer);
    flushPaint();
    measureDirty();
  }

  function showFinale(drawing) {
    els.finale.hidden = false;
    els.finale.classList.remove("is-in");
    void els.finale.offsetWidth;
    els.finale.classList.add("is-in");
    els.finaleCaption.textContent = `¡Las pintaste todas! Colorea ${drawing.label}.`;
    els.finaleCanvas.setAttribute("aria-label", `Dibujo de ${drawing.label}`);
    finaleColoring = createColoring(els.finaleCanvas, drawing);
    fitFinale();
  }

  function openWin() {
    if (found !== total) return;
    const drawing = drawingFor(puzzle?.word);
    if (mode === "final" && drawing) {
      showFinale(drawing);
      return;
    }
    els.win.hidden = false;
    els.winNew.focus();
  }

  function onFinaleDown(event) {
    if (els.finale.hidden || !finaleColoring) return;
    if (event.button != null && event.button !== 0) return;
    const rect = els.finaleCanvas.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientY < rect.top ||
      event.clientX > rect.right ||
      event.clientY > rect.bottom
    ) {
      return;
    }
    event.preventDefault();
    audio.unlock();
    stroke = { pointerId: event.pointerId, kind: "finale", last: null, smooth: null, speed: 0, travel: 0 };
    try {
      els.finaleCanvas.setPointerCapture(event.pointerId);
    } catch {
      /* Safari sigue el dedo con los eventos de la ventana. */
    }
    paintAlong(pointerPoints(event));
  }

  root.addEventListener("pointerdown", () => audio.unlock());
  els.cells.addEventListener("pointerdown", onPointerDown);
  els.finaleCanvas.addEventListener("pointerdown", onFinaleDown);
  els.finaleCanvas.addEventListener("contextmenu", (event) => event.preventDefault());
  els.cells.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", endStroke);
  window.addEventListener("pointercancel", endStroke);
  els.cells.addEventListener("contextmenu", (event) => event.preventDefault());
  els.cells.addEventListener("touchstart", (event) => event.preventDefault(), { passive: false });
  els.cells.addEventListener(
    "touchmove",
    (event) => {
      if (stroke) event.preventDefault();
    },
    { passive: false },
  );
  document.addEventListener("gesturestart", (event) => event.preventDefault());
  document.addEventListener("gesturechange", (event) => event.preventDefault());

  function showHint() {
    if (!puzzle || !els.finale.hidden) return;
    const pending = puzzle.occurrences.filter((occurrence) => !occurrence.found);
    if (!pending.length) return;
    const occurrence = pending[Math.floor(Math.random() * pending.length)];
    const letters = occurrence.cells.map((cell) => puzzle.grid[cell.r][cell.c]);
    const cell = firstLetterCell(occurrence.cells, letters, puzzle.word);
    for (const node of els.cells.querySelectorAll(".pista")) node.classList.remove("pista");
    const target = cellElement(cell.r, cell.c);
    if (!target) return;
    target.classList.add("pista");
    els.hint.textContent = "Brilla la primera letra de una palabra.";
    window.clearTimeout(hintTimer);
    hintTimer = window.setTimeout(() => {
      target.classList.remove("pista");
      if (!els.win.hidden) return;
      els.hint.textContent = playingHint();
    }, 2600);
  }

  els.hintBtn.addEventListener("click", showHint);
  els.wordSelect.addEventListener("change", () => {
    currentWord = wordByName(els.wordSelect.value);
    start(puzzle?.seed ?? seedFromUrl(homeSeed));
  });
  els.newGrid.addEventListener("click", () => start(randomSeed()));
  els.winNew.addEventListener("click", () => start(randomSeed()));

  const observer = new ResizeObserver(() => fitBoard());
  observer.observe(els.stage);
  window.addEventListener("resize", fitBoard);
  window.visualViewport?.addEventListener("resize", fitBoard);

  start(seedFromUrl(homeSeed));
}
