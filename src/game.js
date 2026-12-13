import { createAudio } from "./audio.js";
import { BRUSHES, markerRadius, smoothPoint, stampSolid } from "./brush.js";
import { coverBounds, createColoring, frameCamera, pinchOverDrawing, pinchSpread, pinchZoomIntent } from "./coloring.js";
import { flameMarkup, monthGrid, monthTitle, streakLabel } from "./daily.js";
import { decideCellMask, drawingFor, holeClipPath, holeForGrid, prepareInk, retileHole, sceneSlot } from "./drawings.js";
import { cellInHole, generateSolvable } from "./generator.js";
import { defaultGridId, defaultWord, difficultyLabel, displayWord, gridById, wordByName } from "./levels.js";
import { language, setLanguage, t } from "./i18n.js";
import { puzzleWordFor } from "./lexicon.js";
import { PALETTES, paletteById } from "./palette.js";
import { loadSettings, saveSettings } from "./settings.js";
import { mountSettingControls } from "./settings-panel.js";
import { FULL_RATIO, starsEarned } from "./journey.js";
import {
  canRetouch,
  sealedPaint,
  cellKey,
  CHEERS,
  cheerMessage,
  claimCoveredOccurrences,
  claimWordInk,
  dominantColor,
  firstLetterCell,
  isCovered,
  keepLockColor,
  lineThrough,
  lockCells,
  nearestMarker,
  wordInkAt,
} from "./progress.js";

const SIZE = 128;
const FONT_PX = Math.round(SIZE * 0.86);
const BRUSH_PX = Math.round(SIZE * 0.2);
const ERASER_PX = Math.round(SIZE * 0.26);
const INK = "#2e2724";
const GLYPH_VB = 100;
const GLYPH_FS = 88;
const GLYPH_Y = 50 + GLYPH_FS * 0.35;

/** Trazo único en px de pantalla: 1.6 en el teléfono, 2.2 en la tablet, sea cual sea la cuadrícula. */
export function glyphStroke(cellCss, viewportWidth = 390) {
  const outlinePx = viewportWidth >= 700 ? 2.2 : 1.6;
  const scale = Math.max(0.05, cellCss / GLYPH_VB);
  const t = outlinePx / scale;
  const f = Math.min(6, 1.4 / scale);
  return { outlinePx, t, f, outer: f + 2 * t, inner: f };
}

/**
 * Cuadrado de la letra dentro de la casilla. En el teléfono la casilla es
 * más alta que ancha y la letra queda centrada; el dedo se mide contra este
 * cuadrado, en píxeles CSS (clientX / getBoundingClientRect), sin devicePixelRatio.
 */
export function glyphBox(cellLeft, cellTop, cellW, cellH) {
  const side = Math.min(cellW, cellH);
  const left = cellLeft + (cellW - side) / 2;
  const top = cellTop + (cellH - side) / 2;
  return { left, top, width: side, height: side, right: left + side, bottom: top + side };
}

/** null si el dedo cae en el hueco de la casilla, fuera de la letra. */
export function paintPoint(clientX, clientY, box, size) {
  if (!box || !(box.width > 0) || !(box.height > 0)) return null;
  if (clientX < box.left || clientY < box.top || clientX > box.right || clientY > box.bottom) return null;
  return {
    x: ((clientX - box.left) / box.width) * size,
    y: ((clientY - box.top) / box.height) * size,
  };
}

/** Extremos de la raya en píxeles CSS del tablero, centrados en cada casilla. */
export function lineEndsInPixels(ends, cols, rows, width, height) {
  const cw = width / cols;
  const ch = height / rows;
  return {
    x1: ends.x1 * cw,
    y1: ends.y1 * ch,
    x2: ends.x2 * cw,
    y2: ends.y2 * ch,
  };
}

/**
 * Grosor de la raya, como en la partida anterior: 0.36 de la casilla.
 * En píxeles CSS (no en unidades estiradas) para que siga redonda
 * cuando la fila es más alta que ancha.
 */
export function wordLineThickness(cellW, cellH) {
  const side = Math.min(cellW, cellH);
  return Math.max(2, side * 0.36);
}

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
  ctx.font = `600 ${FONT_PX}px "Fredoka", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.miterLimit = 2;
}

function glyphContext(canvas) {
  const ctx = canvas.getContext("2d", { alpha: true, willReadFrequently: true });
  applyFont(ctx);
  return ctx;
}

function svgText(letter, className) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", "text");
  node.setAttribute("class", className);
  node.setAttribute("x", "50");
  node.setAttribute("y", String(GLYPH_Y));
  node.setAttribute("text-anchor", "middle");
  node.setAttribute("font-family", "Fredoka, sans-serif");
  node.setAttribute("font-weight", "600");
  node.setAttribute("font-size", String(GLYPH_FS));
  node.setAttribute("stroke-linejoin", "round");
  node.setAttribute("stroke-linecap", "round");
  node.setAttribute("paint-order", "stroke fill");
  node.setAttribute("stroke-width", className.includes("out") ? "10" : "3");
  node.textContent = letter;
  return node;
}

let ringSerial = 0;

function letterSvg(className) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", className);
  svg.setAttribute("viewBox", `0 0 ${GLYPH_VB} ${GLYPH_VB}`);
  svg.setAttribute("aria-hidden", "true");
  return svg;
}

/**
 * El anillo negro va encima del color. La máscara enseña solo el filo
 * (trazo exterior menos el interior) para que el relleno pueda meterse
 * debajo sin tapar el hueco de la letra.
 */
function ringLayer(letter) {
  const id = `glyph-ring-${(ringSerial += 1)}`;
  const svg = letterSvg("letter-svg is-line");
  const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
  const mask = document.createElementNS("http://www.w3.org/2000/svg", "mask");
  mask.setAttribute("id", id);
  mask.setAttribute("maskUnits", "userSpaceOnUse");
  mask.setAttribute("maskContentUnits", "userSpaceOnUse");
  mask.setAttribute("x", "-20");
  mask.setAttribute("y", "-20");
  mask.setAttribute("width", "140");
  mask.setAttribute("height", "140");
  const maskShow = svgText(letter, "L mask-show");
  maskShow.setAttribute("fill", "#fff");
  maskShow.setAttribute("stroke", "#fff");
  const maskHide = svgText(letter, "L mask-hide");
  maskHide.setAttribute("fill", "#000");
  maskHide.setAttribute("stroke", "#000");
  mask.append(maskShow, maskHide);
  defs.append(mask);
  const out = svgText(letter, "L out");
  out.setAttribute("mask", `url(#${id})`);
  svg.append(defs, out);
  return { svg, out, maskShow, maskHide };
}

function createSurface(letter) {
  const glyph = document.createElement("div");
  glyph.className = "glyph";
  const fill = letterSvg("letter-svg is-fill");
  const inn = svgText(letter, "L in");
  fill.append(inn);

  const view = document.createElement("canvas");
  view.className = "letter-canvas";
  view.width = SIZE;
  view.height = SIZE;
  const ctx = view.getContext("2d", { alpha: true });
  const ring = ringLayer(letter);
  glyph.append(fill, view, ring.svg);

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
    glyph,
    out: ring.out,
    inn,
    maskShow: ring.maskShow,
    maskHide: ring.maskHide,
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

/** Lo que el color puede cubrir: el blanco de la letra y un poco del filo. */
export function maskReach(inner, tuck) {
  return Math.max(0, inner) + Math.max(0, tuck) * 0.85;
}

function dilateAlpha(alpha, radius) {
  if (radius <= 0) return alpha;
  const next = new Uint8Array(alpha.length);
  const r2 = radius * radius;
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      let on = 0;
      for (let dy = -radius; dy <= radius && !on; dy += 1) {
        const yy = y + dy;
        if (yy < 0 || yy >= SIZE) continue;
        const row = yy * SIZE;
        for (let dx = -radius; dx <= radius; dx += 1) {
          if (dx * dx + dy * dy > r2) continue;
          const xx = x + dx;
          if (xx < 0 || xx >= SIZE) continue;
          if (alpha[row + xx]) {
            on = 1;
            break;
          }
        }
      }
      next[y * SIZE + x] = on;
    }
  }
  return next;
}

function drawInterior(ctx, letter, innerUser) {
  const scale = SIZE / GLYPH_VB;
  ctx.font = `600 ${GLYPH_FS * scale}px Fredoka, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(0, innerUser) * scale;
  ctx.strokeStyle = "#000";
  ctx.fillStyle = "#000";
  ctx.strokeText(letter, SIZE / 2, GLYPH_Y * scale);
  ctx.fillText(letter, SIZE / 2, GLYPH_Y * scale);
}

function buildMask(state) {
  const { maskCtx, letter } = state;
  maskCtx.setTransform(1, 0, 0, 1, 0, 0);
  maskCtx.globalCompositeOperation = "source-over";
  maskCtx.globalAlpha = 1;
  maskCtx.clearRect(0, 0, SIZE, SIZE);
  drawInterior(maskCtx, letter, maskReach(state.innerUser ?? 3, state.tuckUser ?? 0));

  const pixels = maskCtx.getImageData(0, 0, SIZE, SIZE).data;
  const alpha = new Uint8Array(SIZE * SIZE);
  for (let index = 0, pixel = 3; index < alpha.length; index += 1, pixel += 4) {
    alpha[index] = pixels[pixel] > 140 ? 1 : 0;
  }
  const solid = dilateAlpha(alpha, 1);
  const image = maskCtx.createImageData(SIZE, SIZE);
  const data = image.data;
  let interior = 0;
  for (let index = 0; index < solid.length; index += 1) {
    if (!solid[index]) continue;
    interior += 1;
    const offset = index * 4;
    data[offset] = 255;
    data[offset + 1] = 255;
    data[offset + 2] = 255;
    data[offset + 3] = 255;
  }
  maskCtx.clearRect(0, 0, SIZE, SIZE);
  maskCtx.putImageData(image, 0, 0);
  state.maskAlpha = solid;
  state.interior = interior;
}

function renderSurface(state) {
  const { ctx, buffer, mask } = state;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, SIZE, SIZE);
  ctx.drawImage(buffer, 0, 0);
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(mask, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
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

export function createGame(root, options) {
  const {
    words,
    grids,
    homeSeed,
    audio: sharedAudio = null,
    session = null,
    onExit = null,
    onSolved = null,
    onNotice = null,
    onHintGate = null,
    onReplayTutorial = null,
    unlocked = null,
    devMode = false,
    onDevMode = null,
  } = options;
  if (!words?.length || !grids?.length) {
    root.replaceChildren();
    const note = document.createElement("p");
    note.className = "hint";
    note.textContent = "Esta partida todavía no se puede jugar.";
    root.append(note);
    return;
  }

  root.innerHTML = `
    <div class="play">
      <header class="play-top">
        <button type="button" id="back" class="back">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
          Volver
        </button>
        <div class="play-top-right">
          <p class="lvl" id="eyebrow"><i aria-hidden="true"></i><span id="lvl-text">Fácil</span></p>
          <button type="button" id="settings-btn" class="gear quiet" aria-label="Ajustes">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path fill="currentColor" d="M12 8.4a3.6 3.6 0 1 0 .1 7.2 3.6 3.6 0 0 0-.1-7.2Zm7.8 2.5-.8-.2a6.4 6.4 0 0 0-.5-1.3l.5-.7a1 1 0 0 0-.1-1.3l-.8-.8a1 1 0 0 0-1.3-.1l-.7.5a6.4 6.4 0 0 0-1.3-.5l-.2-.8a1 1 0 0 0-1-.8h-1.1a1 1 0 0 0-1 .8l-.2.8a6.4 6.4 0 0 0-1.3.5l-.7-.5a1 1 0 0 0-1.3.1l-.8.8a1 1 0 0 0-.1 1.3l.5.7c-.2.4-.4.8-.5 1.3l-.8.2a1 1 0 0 0-.8 1v1.1c0 .5.3.9.8 1l.8.2c.1.5.3.9.5 1.3l-.5.7a1 1 0 0 0 .1 1.3l.8.8a1 1 0 0 0 1.3.1l.7-.5c.4.2.8.4 1.3.5l.2.8a1 1 0 0 0 1 .8h1.1a1 1 0 0 0 1-.8l.2-.8c.5-.1.9-.3 1.3-.5l.7.5a1 1 0 0 0 1.3-.1l.8-.8a1 1 0 0 0 .1-1.3l-.5-.7c.2-.4.4-.8.5-1.3l.8-.2a1 1 0 0 0 .8-1v-1.1a1 1 0 0 0-.8-1Z"/>
            </svg>
          </button>
        </div>
      </header>
      <div class="play-head">
        <div class="trow">
          <h1 id="word"></h1>
          <p id="counter" aria-live="polite"><span id="found-num">0</span><span id="found-total">/6</span></p>
        </div>
        <div id="dots" class="dots"></div>
        <div id="daily" class="daily-bar" hidden></div>
      </div>
      <div class="stage" id="stage">
        <div class="board-view" id="board-view">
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
        </div>
        <div id="finale" class="finale" hidden>
          <p id="finale-caption" class="finale-caption"></p>
          <div class="finale-frame" id="finale-frame">
            <canvas id="finale-canvas" aria-label="Dibujo para colorear"></canvas>
          </div>
          <button type="button" id="finale-done" class="stamp slim">Al álbum</button>
        </div>
      </div>
      <footer class="play-controls">
        <div class="swatch-pill">
          <div id="palette" class="swatches" role="radiogroup" aria-label="Rotuladores"></div>
        </div>
        <div class="play-actions">
          <button type="button" id="palette-menu" class="text-pill" aria-haspopup="true" aria-expanded="false">
            <svg class="pi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0 0 18c1.4 0 2.1-.9 2.1-1.9 0-.6-.3-1-.6-1.4-.3-.4-.5-.8-.5-1.3 0-1 .8-1.7 1.8-1.7h2.1A4.1 4.1 0 0 0 21 10.6C21 6.4 17 3 12 3Z" fill="#fff" stroke="#2E2724" stroke-width="1.8" stroke-linejoin="round"/><circle cx="7.6" cy="11.4" r="1.6" fill="#ef6f5e"/><circle cx="10.2" cy="7.4" r="1.6" fill="#f0a23a"/><circle cx="14.8" cy="7.4" r="1.6" fill="#7cba4e"/><circle cx="17.4" cy="11.2" r="1.6" fill="#b69ce0"/></svg>
            <span id="palette-name">Tropical</span>
            <svg class="chev" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="#2E2724" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <button type="button" id="hint-btn" class="text-pill hint-pill">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.1V17h5v-1.1c0-.8.4-1.6 1.1-2.1A6 6 0 0 0 12 3Z" fill="#FFE29A" stroke="#2E2724" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.8 20h4.4M10.5 17v-3.2M13.5 17v-3.2" stroke="#2E2724" stroke-width="1.7" stroke-linecap="round"/></svg>
            Pista
          </button>
          <button type="button" id="zoom-btn" class="zoom-btn" hidden aria-pressed="false" aria-label="Ampliar el dibujo">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.2" cy="10.2" r="5.5" fill="none" stroke="currentColor" stroke-width="1.8"/>
              <path d="M14.5 14.5 19.2 19.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
              <path class="zoom-plus" d="M10.2 7.8v4.8M7.8 10.2h4.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
              <path class="zoom-minus" d="M7.8 10.2h4.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
            </svg>
          </button>
        </div>
      </footer>
      <div id="palette-sheet" class="palette-sheet" hidden>
        <div class="palette-card" id="palettes" role="radiogroup" aria-label="Paleta"></div>
      </div>
      <canvas id="fx" class="fx" aria-hidden="true"></canvas>
      <p id="cheer" class="cheer" hidden></p>
      <p id="hint" class="visually-hidden">Pinta el hueco. Al completar una palabra, se marca.</p>
      <div id="settings" class="settings" hidden>
        <div class="settings-card" role="dialog" aria-modal="true" aria-labelledby="settings-title">
          <p class="eyebrow">Partida</p>
          <h2 id="settings-title">Ajustes</h2>
          <p id="book-note" class="hint"></p>
          <div id="settings-body" class="settings-body"></div>
          <div id="dev-bench" class="dev-bench">
            <p class="setting-label">Palabra</p>
            <label class="word-pick">
              <span class="visually-hidden">Palabra</span>
              <select id="word-select" aria-label="Palabra"></select>
            </label>
            <p class="setting-label">Tamaño</p>
            <div id="sizes" class="sizes" role="radiogroup" aria-label="Tamaño de la cuadrícula" hidden></div>
            <p class="seed-line">Tablero <span id="seed"></span></p>
          </div>
          <label class="setting-volume">
            <span>Volumen de la música</span>
            <input id="music-volume" type="range" min="0" max="100" step="1" />
          </label>
          <button type="button" id="new-grid" class="stamp slim">Nueva cuadrícula</button>
          <button type="button" id="settings-close" class="stamp">Listo</button>
        </div>
      </div>
      <div id="win" class="win" hidden>
        <div class="win-card" role="dialog" aria-modal="true" aria-labelledby="win-title">
          <p class="eyebrow">Nivel listo</p>
          <h2 id="win-title">¡Las pintaste todas!</h2>
          <p id="win-copy"></p>
          <div class="win-actions">
            <button type="button" id="win-new" class="stamp">Nueva cuadrícula</button>
            <button type="button" id="win-home" class="stamp slim ghost">Inicio</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const els = {
    eyebrow: root.querySelector("#eyebrow"),
    lvlText: root.querySelector("#lvl-text"),
    bookNote: root.querySelector("#book-note"),
    foundNum: root.querySelector("#found-num"),
    foundTotal: root.querySelector("#found-total"),
    paletteMenu: root.querySelector("#palette-menu"),
    paletteName: root.querySelector("#palette-name"),
    paletteSheet: root.querySelector("#palette-sheet"),
    back: root.querySelector("#back"),
    daily: root.querySelector("#daily"),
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
    boardView: root.querySelector("#board-view"),
    board: root.querySelector("#board"),
    colheads: root.querySelector("#colheads"),
    rowheads: root.querySelector("#rowheads"),
    cells: root.querySelector("#cells"),
    sizes: root.querySelector("#sizes"),
    finale: root.querySelector("#finale"),
    finaleCaption: root.querySelector("#finale-caption"),
    finaleFrame: root.querySelector("#finale-frame"),
    finaleCanvas: root.querySelector("#finale-canvas"),
    finaleDone: root.querySelector("#finale-done"),
    wordSelect: root.querySelector("#word-select"),
    hintBtn: root.querySelector("#hint-btn"),
    zoomBtn: root.querySelector("#zoom-btn"),
    palette: root.querySelector("#palette"),
    hint: root.querySelector("#hint"),
    seed: root.querySelector("#seed"),
    fx: root.querySelector("#fx"),
    cheer: root.querySelector("#cheer"),
    win: root.querySelector("#win"),
    winCopy: root.querySelector("#win-copy"),
    newGrid: root.querySelector("#new-grid"),
    winNew: root.querySelector("#win-new"),
    winHome: root.querySelector("#win-home"),
  };

  const abort = new AbortController();
  const signal = abort.signal;
  function listen(target, type, handler, options) {
    target.addEventListener(type, handler, { ...(options || {}), signal });
  }

  const unlocks = unlocked ?? {
    palettes: PALETTES.map((palette) => palette.id),
    brushes: BRUSHES.map((brush) => brush.id),
    text: {},
  };
  const guided = Boolean(session && session.kind !== "free");
  const freePlay = !guided;

  const params = new URLSearchParams(location.search);
  let currentWord = words.includes(wordByName(params.get("palabra")))
    ? wordByName(params.get("palabra") || defaultWord)
    : defaultWord;
  if (!words.includes(currentWord)) currentWord = words[0];
  let currentGrid = grids.some((grid) => grid.id === params.get("tamano"))
    ? gridById(params.get("tamano"))
    : gridById(defaultGridId);
  if (guided) {
    if (words.includes(session.word)) currentWord = session.word;
    if (grids.some((grid) => grid.id === session.gridId)) currentGrid = gridById(session.gridId);
  }
  let settings = loadSettings();
  let devOn = Boolean(devMode);
  if (!unlocks.palettes.includes(settings.palette)) settings = saveSettings({ ...settings, palette: "tropical" });
  if (!unlocks.brushes.includes(settings.brush)) settings = saveSettings({ ...settings, brush: "rotulador" });
  const audio = sharedAudio ?? createAudio(settings);
  let mode = settings.drawMode === "final" ? "final" : "dentro";
  if (freePlay && (params.get("modo") === "final" || params.get("modo") === "dentro")) mode = params.get("modo");
  root.dataset.mode = mode;
  let artWord = currentWord;
  let word = currentWord;
  function refreshSought() {
    word = puzzleWordFor(artWord, language());
  }
  refreshSought();
  function shownWord(value = word) {
    if (language() === "en") return String(value || "").toLocaleUpperCase("en-US");
    return displayWord(artWord).toLocaleUpperCase("es-ES");
  }
  function diffWord() {
    const raw = difficultyLabel(currentGrid);
    if (raw === "FÁCIL") return t("diff.easy");
    if (raw === "DIFÍCIL") return t("diff.hard");
    return t("diff.mid");
  }
  let total = currentGrid.count;
  els.word.textContent = shownWord();
  els.winCopy.textContent = session?.kind === "daily"
    ? t("game.winDaily", { word: shownWord() })
    : t("game.winLevel", { total, word: shownWord() });
  if (session?.eyebrow) els.bookNote.textContent = session.eyebrow;

  for (const name of words) {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = displayWord(name);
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
    button.setAttribute("aria-label", t("game.gridSize", { cols: grid.cols, rows: grid.rows }));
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
  if (guided) els.newGrid.textContent = "Otra vez";

  function syncSizeTools() {
    const prueba = new URLSearchParams(location.search).get("prueba") === "1";
    const showSizes = prueba || settings.debugGrid || devOn;
    els.sizes.hidden = !showSizes || (!devOn && !prueba);
    const sizeLabel = els.sizes.previousElementSibling;
    if (sizeLabel?.classList.contains("setting-label")) sizeLabel.hidden = els.sizes.hidden;
    const pick = els.wordSelect.closest(".word-pick");
    const showWords = !guided && (prueba || devOn);
    if (pick) {
      pick.hidden = !showWords;
      if (pick.previousElementSibling?.classList.contains("setting-label")) {
        pick.previousElementSibling.hidden = !showWords;
      }
    }
    const seedLine = els.seed.closest(".seed-line");
    if (seedLine) seedLine.hidden = !(devOn || prueba);
  }

  syncSizeTools();

  function paintGameChrome() {
    const back = root.querySelector("#back");
    const backText = [...(back?.childNodes || [])].find((node) => node.nodeType === 3 && node.textContent.trim());
    if (backText) backText.textContent = ` ${t("game.back")}`;
    root.querySelector("#settings-btn")?.setAttribute("aria-label", t("game.settings"));
    root.querySelector("#finale-canvas")?.setAttribute("aria-label", t("game.colorDrawing"));
    const finaleDone = root.querySelector("#finale-done");
    if (finaleDone) finaleDone.textContent = t("game.album");
    root.querySelector("#palette")?.setAttribute("aria-label", t("game.markers"));
    const hintBtn = root.querySelector("#hint-btn");
    const hintText = [...(hintBtn?.childNodes || [])].find((node) => node.nodeType === 3 && node.textContent.trim());
    if (hintText) hintText.textContent = ` ${t("game.hint")}`;
    root.querySelector("#palettes")?.setAttribute("aria-label", t("game.palette"));
    const hidden = root.querySelector("#hint");
    if (hidden) hidden.textContent = t("game.hidden");
    const card = root.querySelector("#settings .settings-card");
    const eyebrow = card?.querySelector(".eyebrow");
    if (eyebrow) eyebrow.textContent = t("game.match");
    const title = root.querySelector("#settings-title");
    if (title) title.textContent = t("game.settings");
    const volume = root.querySelector(".setting-volume span");
    if (volume) volume.textContent = t("game.volume");
    const fresh = root.querySelector("#new-grid");
    if (fresh) fresh.textContent = guided ? t("home.again") : t("game.newGrid");
    const close = root.querySelector("#settings-close");
    if (close) close.textContent = t("game.ready");
    const winEyebrow = root.querySelector("#win .eyebrow");
    if (winEyebrow) winEyebrow.textContent = t("game.levelReady");
    const winTitle = root.querySelector("#win-title");
    if (winTitle) winTitle.textContent = t("game.allPainted");
    const winNew = root.querySelector("#win-new");
    if (winNew && session?.kind !== "level") winNew.textContent = t("game.newGrid");
    const winHome = root.querySelector("#win-home");
    if (winHome) winHome.textContent = t("game.home");
    for (const label of root.querySelectorAll("#dev-bench .setting-label")) {
      if (label.textContent === "Palabra" || label.dataset.i18n === "word") {
        label.dataset.i18n = "word";
        label.textContent = t("game.word");
      }
      if (label.textContent === "Tamaño" || label.dataset.i18n === "size") {
        label.dataset.i18n = "size";
        label.textContent = t("game.size");
      }
    }
    root.querySelector("#word-select")?.setAttribute("aria-label", t("game.word"));
    root.querySelector("#sizes")?.setAttribute("aria-label", t("game.sizeAria"));
    const seed = root.querySelector(".seed-line");
    if (seed?.firstChild) seed.firstChild.textContent = `${t("game.board")} `;
  }

  function renderLevelLabel() {
    const diff = diffWord();
    let text = diff;
    if (session?.kind === "level" && Number.isInteger(session.levelIndex) && session.levelCount) {
      text = `${diff} · ${session.levelIndex + 1}/${session.levelCount}`;
    } else if (session?.kind === "daily") {
      text = `${t("game.today")} · ${diff}`;
    }
    els.lvlText.textContent = text;
    paintGameChrome();
  }

  renderLevelLabel();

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
      button.dataset.ink = marker.color;
      button.addEventListener("click", () => selectTool({ type: "color", color: marker.color, id: marker.id }));
      els.palette.append(button);
      swatches.push(button);
    }
    const eraser = document.createElement("button");
    eraser.type = "button";
    eraser.className = "swatch eraser";
    eraser.setAttribute("role", "radio");
    eraser.setAttribute("aria-label", t("game.eraser"));
    eraser.dataset.tool = "goma";
    eraser.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 4.5 20 10a1.6 1.6 0 0 1 0 2.3L13 19.3H8.6L4 14.7a1.6 1.6 0 0 1 0-2.3l8.2-8a1.6 1.6 0 0 1 2.3.1Z" fill="#F7C9C0" stroke="#2E2724" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 8.5 15.5 15" stroke="#2E2724" stroke-width="1.8"/><path d="M8.6 19.3H20" stroke="#2E2724" stroke-width="1.8" stroke-linecap="round"/></svg>';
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
    const palette = paletteById(settings.palette);
    const paletteKey = `palette.${palette.id}`;
    const paletteLabel = t(paletteKey);
    els.paletteName.textContent = paletteLabel === paletteKey ? palette.name : paletteLabel;
    for (const button of paletteButtons) {
      const on = button.dataset.palette === settings.palette;
      button.setAttribute("aria-checked", on ? "true" : "false");
      button.classList.toggle("is-selected", on);
    }
  }

  function setPaletteOpen(open) {
    els.paletteSheet.hidden = !open;
    els.paletteMenu.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function renderPalettePicks() {
    els.palettes.replaceChildren();
    paletteButtons.length = 0;
    for (const palette of PALETTES) {
      const open = unlocks.palettes.includes(palette.id);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "palette-pick";
      button.replaceChildren();
      const label = document.createElement("span");
      const paletteKey = `palette.${palette.id}`;
      const paletteLabel = t(paletteKey);
      label.textContent = paletteLabel === paletteKey ? palette.name : paletteLabel;
      const inks = document.createElement("span");
      inks.className = "mini-inks";
      inks.setAttribute("aria-hidden", "true");
      for (const color of palette.colors.slice(0, 4)) {
        const dot = document.createElement("i");
        dot.style.background = color.color;
        inks.append(dot);
      }
      button.append(label, inks);
      button.dataset.palette = palette.id;
      button.setAttribute("role", "radio");
      button.classList.toggle("is-locked", !open);
      button.setAttribute("aria-label", open ? paletteLabel : t("game.locked", { name: paletteLabel }));
      button.addEventListener("click", () => {
        if (!unlocks.palettes.includes(palette.id)) {
          onNotice?.({
            title: t("settings.closed"),
            text: unlocks.text?.[palette.id] || t("game.closed"),
          });
          return;
        }
        if (settings.palette === palette.id) {
          setPaletteOpen(false);
          return;
        }
        applySettings({ palette: palette.id });
        renderSwatches();
        setPaletteOpen(false);
      });
      els.palettes.append(button);
      paletteButtons.push(button);
    }
    markPalettes();
  }

  const settingControls = mountSettingControls(els.settingsBody, {
    onChange: (partial) => {
      if (partial.language) {
        setLanguage(partial.language);
        artWord = currentWord;
        refreshSought();
        paintGameChrome();
        renderLevelLabel();
        settingControls.sync(settings, unlocks.brushes, unlocks.text, { devMode: devOn });
        if (puzzle) start(puzzle.seed);
        audio.unlock();
        return;
      }
      applySettings(partial);
      audio.unlock();
    },
    onLocked: (text) => onNotice?.({ title: t("settings.closed"), text }),
    onTutorial: onReplayTutorial
      ? () => {
          els.settings.hidden = true;
          els.settings.classList.remove("is-in");
          onReplayTutorial();
        }
      : null,
    onDevToggle: (on) => {
      devOn = Boolean(on);
      onDevMode?.(devOn);
      syncSettings();
      syncSizeTools();
    },
  });
  const devBench = root.querySelector("#dev-bench");
  if (devBench) settingControls.devBox.append(devBench);

  renderSwatches();
  renderPalettePicks();

  function syncSettings() {
    settingControls.sync(settings, unlocks.brushes, unlocks.text || {}, { devMode: devOn });
    els.musicVolume.value = String(Math.round(settings.volume * 100));
    markPalettes();
  }

  function applySettings(partial) {
    const previousMode = mode;
    settings = saveSettings({ ...settings, ...partial });
    if (partial.drawMode) {
      mode = settings.drawMode === "final" ? "final" : "dentro";
      root.dataset.mode = mode;
    }
    audio.apply(settings);
    syncSettings();
    syncSizeTools();
    if (partial.drawMode && mode !== previousMode && puzzle) start(puzzle.seed);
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

  els.paletteMenu.addEventListener("click", () => {
    audio.unlock();
    setPaletteOpen(els.paletteSheet.hidden);
  });
  root.addEventListener("pointerdown", (event) => {
    if (els.paletteSheet.hidden) return;
    if (els.paletteSheet.contains(event.target) || els.paletteMenu.contains(event.target)) return;
    setPaletteOpen(false);
  });
  els.settingsBtn.addEventListener("click", () => {
    audio.unlock();
    setPaletteOpen(false);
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
  let solvedOnce = false;
  let winTimer = 0;
  let cheerTimer = 0;
  let hintTimer = 0;
  let hintsUsed = false;
  let startedAt = 0;
  let measureTimer = 0;
  let renderFrame = 0;
  let coloringFrame = 0;
  let fxFrame = 0;
  let sceneColoring = null;
  let finaleColoring = null;
  let zoom = { on: false, scale: 1, x: 0, y: 0 };
  let zoomMotion = false;
  let pinch = null;
  const fingers = new Set();
  let fxStamp = 0;
  const particles = [];
  const dirty = new Set();
  const pending = new Set();
  const dirtyColoring = new Set();

  function cellElement(r, c) {
    return els.cells.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`);
  }

  let glyphCell = 0;
  let glyphsReady = false;

  function gridBudget() {
    const play = root.querySelector(".play");
    const style = getComputedStyle(play);
    const gap = Number.parseFloat(style.rowGap || style.gap) || 14;
    const padY = Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom);
    let used = padY;
    let gaps = 0;
    for (const child of play.children) {
      if (!(child instanceof HTMLElement)) continue;
      const childStyle = getComputedStyle(child);
      if (childStyle.position === "absolute" || childStyle.display === "none" || child.hidden) continue;
      if (child === els.stage) {
        gaps += gap;
        continue;
      }
      used += child.offsetHeight;
      gaps += gap;
    }
    if (gaps) used += gaps - gap;
    const availH = play.clientHeight - used;
    const availW = els.stage.clientWidth || play.clientWidth;
    return { availW, availH };
  }

  function boardCell(cols, rows) {
    const budget = gridBudget();
    const guess = budget.availW / cols;
    const side = Math.max(15, guess * 0.36);
    const head = Math.max(13, guess * 0.32);
    const availW = budget.availW - side;
    const availH = budget.availH - head;
    if (availW < 48 || availH < 48) return null;
    const phone = window.innerWidth < 700;
    let cellW = availW / cols;
    let cellH = availH / rows;
    // En el teléfono la casilla crece en alto mientras quede sitio, para que
    // el bloque no deje una banda vacía encima y debajo. La letra sigue
    // cuadrada, centrada, con el mismo trazo que la maqueta.
    if (phone) cellH = Math.min(cellH, cellW * 1.42);
    else cellH = Math.min(cellH, cellW);
    if (cellH < cellW * 0.98) cellW = cellH;
    if (cellW < 8) return null;
    return { cellW, cellH };
  }

  /** Casilla de esta pantalla, para calcular el hueco con su aspecto real. */
  function measureLayout() {
    const here = boardCell(currentGrid.cols, currentGrid.rows);
    if (!here) return null;
    const square = currentGrid.cols === 8 && currentGrid.rows === 8;
    return {
      cell: here,
      ref: square ? null : boardCell(8, 8),
      dpr: Math.min(window.devicePixelRatio || 1, 3),
    };
  }

  function fitBoard() {
    if (!puzzle) return;
    const { cols, rows } = puzzle;
    const sized = boardCell(cols, rows);
    if (!sized) return;
    const { cellW, cellH } = sized;
    const width = cellW * cols;
    const height = cellH * rows;
    els.board.style.setProperty("--cell", `${cellW}px`);
    els.cells.style.width = `${width}px`;
    els.cells.style.height = `${height}px`;
    els.colheads.style.width = `${width}px`;
    els.rowheads.style.height = `${height}px`;
    placeScene();
    if (!pinch) {
      if (zoom.on && !zoomMotion) holdZoom(false);
      else if (!zoomMotion) settleScene();
    }
    if (finaleColoring && !els.finale.hidden) fitFinale();
    rebuildGlyphs(false);
    layoutLines();
  }

  function rebuildGlyphs(force) {
    if (!glyphsReady || !surfaces.size) return;
    const sample = surfaces.values().next().value?.glyph;
    const cell = sample?.offsetWidth || els.cells.clientWidth / Math.max(1, puzzle?.cols || 1);
    if (!cell) return;
    if (!force && Math.abs(cell - glyphCell) < 0.75) return;
    glyphCell = cell;
    const stroke = glyphStroke(cell, window.innerWidth);
    for (const state of surfaces.values()) {
      const outer = stroke.outer.toFixed(2);
      const inner = stroke.inner.toFixed(2);
      state.out.setAttribute("stroke-width", outer);
      state.maskShow.setAttribute("stroke-width", outer);
      state.inn.setAttribute("stroke-width", inner);
      state.maskHide.setAttribute("stroke-width", inner);
      const nextInner = Number(inner);
      const nextTuck = Number(stroke.t.toFixed(2));
      if (!state.maskAlpha || state.innerUser !== nextInner || state.tuckUser !== nextTuck) {
        state.innerUser = nextInner;
        state.tuckUser = nextTuck;
        buildMask(state);
      }
      renderSurface(state);
    }
  }

  function playingHint() {
    const drawing = drawingFor(artWord);
    if (!drawing) return t("game.noDrawing");
    if (mode === "dentro") return t("game.onBoard");
    return t("game.atEnd");
  }

  function fitFinale() {
    const frame = els.finaleFrame.getBoundingClientRect();
    const drawing = drawingFor(artWord);
    const aspect = drawing?.width && drawing?.height ? drawing.width / drawing.height : 1;
    let width = Math.floor(frame.width);
    let height = Math.floor(width / aspect);
    if (height > frame.height) {
      height = Math.floor(frame.height);
      width = Math.floor(height * aspect);
    }
    if (width < 8 || height < 8) return;
    els.finaleCanvas.style.width = `${width}px`;
    els.finaleCanvas.style.height = `${height}px`;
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
    els.foundNum.textContent = String(found);
    els.foundTotal.textContent = `/${total}`;
    els.counter.setAttribute("aria-label", t("game.counter", { word: shownWord(), found, total }));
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

  function layoutLines() {
    if (!marks || !puzzle) return;
    const width = els.cells.clientWidth;
    const height = els.cells.clientHeight;
    if (width < 2 || height < 2) return;
    marks.setAttribute("viewBox", `0 0 ${width} ${height}`);
    marks.setAttribute("preserveAspectRatio", "none");
    const thickness = wordLineThickness(width / puzzle.cols, height / puzzle.rows);
    for (const line of marks.querySelectorAll("line")) {
      const ends = lineEndsInPixels(
        {
          x1: Number(line.dataset.c1) + 0.5,
          y1: Number(line.dataset.r1) + 0.5,
          x2: Number(line.dataset.c2) + 0.5,
          y2: Number(line.dataset.r2) + 0.5,
        },
        puzzle.cols,
        puzzle.rows,
        width,
        height,
      );
      line.setAttribute("x1", String(ends.x1));
      line.setAttribute("y1", String(ends.y1));
      line.setAttribute("x2", String(ends.x2));
      line.setAttribute("y2", String(ends.y2));
      line.setAttribute("stroke-width", String(thickness));
      line.setAttribute("stroke-linecap", "round");
    }
  }

  function strikeWord(occurrence, color) {
    const first = occurrence.cells[0];
    const last = occurrence.cells[occurrence.cells.length - 1];
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.dataset.c1 = String(first.c);
    line.dataset.r1 = String(first.r);
    line.dataset.c2 = String(last.c);
    line.dataset.r2 = String(last.r);
    line.setAttribute("stroke", color);
    marks?.append(line);
    layoutLines();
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
    const message = victory ? t("game.allPainted") : cheerMessage(fresh.length, lastCheer);
    const cheerIndex = CHEERS.indexOf(message);
    const shown = cheerIndex >= 0 && language() === "en" ? t(`cheer.${cheerIndex}`) : message;
    if (!victory) lastCheer = message;
    showCheer(shown, color, victory);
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
        cell.append(state.glyph);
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
    const drawing = mode === "dentro" ? drawingFor(artWord) : null;
    if (puzzle.hole && drawing) {
      const canvas = document.createElement("canvas");
      canvas.className = "scene";
      canvas.dataset.drawing = puzzle.word;
      canvas.setAttribute("aria-label", `Dibujo de ${drawing.label}`);
      const hole = puzzle.hole;
      canvas.dataset.slotLeft = `${(hole.c / cols) * 100}%`;
      canvas.dataset.slotTop = `${(hole.r / rows) * 100}%`;
      canvas.dataset.slotWidth = `${(hole.cols / cols) * 100}%`;
      canvas.dataset.slotHeight = `${(hole.rows / rows) * 100}%`;
      canvas.style.left = canvas.dataset.slotLeft;
      canvas.style.top = canvas.dataset.slotTop;
      canvas.style.width = canvas.dataset.slotWidth;
      canvas.style.height = canvas.dataset.slotHeight;
      const clip = holeClipPath(hole);
      if (clip) {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("class", "hole-clip");
        svg.setAttribute("width", "0");
        svg.setAttribute("height", "0");
        svg.setAttribute("aria-hidden", "true");
        const mask = document.createElementNS("http://www.w3.org/2000/svg", "clipPath");
        mask.setAttribute("id", "scene-clip");
        mask.setAttribute("clipPathUnits", "objectBoundingBox");
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", clip);
        mask.append(path);
        svg.append(mask);
        els.cells.append(svg);
        canvas.style.clipPath = "url(#scene-clip)";
      }
      els.cells.append(canvas);
      sceneColoring = createColoring(canvas, drawing);
    }
    zoom = { on: false, scale: 1, x: 0, y: 0 };
    pinch = null;
    applyZoom(false);
    syncZoomButton();
    els.cells.dataset.drawing = drawing ? puzzle.word : "";

    els.seed.textContent = String(puzzle.seed);
    els.seed.dataset.seed = String(puzzle.seed);
    els.boardView.classList.remove("enter");
    void els.boardView.offsetWidth;
    els.boardView.classList.add("enter");
    fitBoard();
  }

  async function prepareSurfaces() {
    if (document.fonts?.load) {
      await document.fonts.load(`600 ${GLYPH_FS * (SIZE / GLYPH_VB)}px "Fredoka"`);
    }
    await document.fonts?.ready;
    glyphsReady = true;
    rebuildGlyphs(true);
  }

  function rememberSeed(seed) {
    if (!freePlay) return;
    const url = new URL(location.href);
    url.searchParams.set("semilla", String(seed >>> 0));
    url.searchParams.set("palabra", currentWord);
    url.searchParams.set("tamano", currentGrid.id);
    url.searchParams.set("modo", mode);
    history.replaceState(null, "", url);
  }

  function showError() {
    els.hint.textContent = t("game.fail");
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
    solvedOnce = false;
    hintsUsed = false;
    startedAt = Date.now();
    dirty.clear();
    pending.clear();
    dirtyColoring.clear();
    locked = new Set();
    lastCheer = "";
    sceneColoring = null;
    finaleColoring = null;
    els.board.dataset.aligned = "";
    clearFx();
    const drawing = drawingFor(artWord);
    const useHole = mode === "dentro" && Boolean(drawing);
    let layout = useHole ? measureLayout() : null;
    if (useHole && !layout) {
      await frame();
      layout = measureLayout();
    }
    refreshSought();
    const sought = word;
    if (useHole) await prepareInk(drawing, currentGrid.rows, currentGrid.cols, artWord, layout);
    try {
      puzzle = generateSolvable({
        rows: currentGrid.rows,
        cols: currentGrid.cols,
        word: sought,
        count: currentGrid.count,
        seed,
        hole: useHole ? holeForGrid(currentGrid.rows, currentGrid.cols, artWord, layout, sought) : null,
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
    glyphsReady = false;
    renderLevelLabel();
    els.word.textContent = shownWord();
    els.winCopy.textContent = session?.kind === "daily"
      ? t("game.winDaily", { word: shownWord() })
      : t("game.winLevel", { total, word: shownWord() });
    els.wordSelect.value = artWord;
    els.hint.textContent = playingHint();
    if (useHole) els.board.style.visibility = "hidden";
    renderGrid();
    updateStatus();
    rememberSeed(puzzle.seed);
    try {
      await prepareSurfaces();
      if (useHole) await alignHoleToInk(seed);
    } finally {
      els.board.style.visibility = "";
      if (useHole) els.board.dataset.aligned = "1";
    }
  }

  function waitForSceneInk(canvas) {
    return new Promise((resolve) => {
      const deadline = Date.now() + 4000;
      const tick = () => {
        if (canvas.width > 2 && canvas.height > 2) {
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
          for (let i = 3; i < data.length; i += 64) {
            if (data[i] > 16) {
              resolve(true);
              return;
            }
          }
        }
        if (Date.now() > deadline) {
          resolve(false);
          return;
        }
        window.setTimeout(tick, 40);
      };
      tick();
    });
  }

  function loadZoneImage(drawing) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(drawing.zones));
      const base = import.meta.env?.BASE_URL ?? "./";
      image.src = `${base}${drawing.zones}`;
    });
  }

  /**
   * La tinta que el teléfono pinta de verdad, letra por letra.
   * La letra se quita si la tinta le entra, si la cubre, o si queda a menos de 4 px.
   * Las medidas se toman juntas: un await en medio mueve el tablero.
   */
  function readGlyphHits(canvas, rows, cols, zoneImg) {
    const cells = [...els.cells.querySelectorAll(".cell")];
    const origin = cells.find((el) => el.dataset.r === "0" && el.dataset.c === "0");
    const across = cells.find((el) => el.dataset.r === "0" && el.dataset.c === "1");
    const down = cells.find((el) => el.dataset.r === "1" && el.dataset.c === "0");
    if (!origin || !across || !down || !zoneImg?.naturalWidth) return null;
    const originBox = origin.getBoundingClientRect();
    const cellW = across.getBoundingClientRect().left - originBox.left;
    const cellH = down.getBoundingClientRect().top - originBox.top;
    const crect = canvas.getBoundingClientRect();
    if (!(cellW > 0) || !(cellH > 0) || !(crect.width > 0) || canvas.width < 2) return null;
    const off = document.createElement("canvas");
    off.width = canvas.width;
    off.height = canvas.height;
    const zctx = off.getContext("2d", { willReadFrequently: true });
    zctx.imageSmoothingEnabled = false;
    const aspect = zoneImg.naturalWidth / zoneImg.naturalHeight;
    const pad = Math.round(Math.min(canvas.width, canvas.height) * 0.05);
    const boxW = Math.max(1, canvas.width - pad * 2);
    const boxH = Math.max(1, canvas.height - pad * 2);
    let width = boxW;
    let height = width / aspect;
    if (height > boxH) {
      height = boxH;
      width = height * aspect;
    }
    zctx.drawImage(zoneImg, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    const line = canvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, canvas.width, canvas.height);
    const zone = zctx.getImageData(0, 0, off.width, off.height);
    const sx = canvas.width / crect.width;
    const sy = canvas.height / crect.height;
    const gap = 4;
    const pixel = 1 / (sx * sy);
    const side = Math.min(cellW, cellH);
    const cover = new Float64Array(rows * cols);
    const dist = new Float64Array(rows * cols);
    const near = new Float64Array(rows * cols);
    dist.fill(1e9);
    for (let r = 0; r < rows; r += 1) {
      const glyphTop = originBox.top + r * cellH + (cellH - side) / 2;
      const glyphBottom = glyphTop + side;
      const top = glyphTop - gap;
      const bottom = glyphBottom + gap;
      const y0 = Math.max(0, Math.floor((top - crect.top) * sy));
      const y1 = Math.min(canvas.height - 1, Math.ceil((bottom - crect.top) * sy));
      if (y1 < y0) continue;
      const glyphPixels = Math.max(1, Math.round(side * sy) * Math.round(side * sx));
      for (let c = 0; c < cols; c += 1) {
        const glyphLeft = originBox.left + c * cellW + (cellW - side) / 2;
        const glyphRight = glyphLeft + side;
        const left = glyphLeft - gap;
        const right = glyphRight + gap;
        const x0 = Math.max(0, Math.floor((left - crect.left) * sx));
        const x1 = Math.min(canvas.width - 1, Math.ceil((right - crect.left) * sx));
        if (x1 < x0) continue;
        let glyphInk = 0;
        let nearest = 1e9;
        let gapInk = 0;
        for (let py = y0; py <= y1; py += 1) {
          const cssY = crect.top + (py + 0.5) / sy;
          if (cssY < top || cssY > bottom) continue;
          for (let px = x0; px <= x1; px += 1) {
            const cssX = crect.left + (px + 0.5) / sx;
            if (cssX < left || cssX > right) continue;
            const i = (py * canvas.width + px) * 4;
            if (!(line.data[i + 3] > 16 || zone.data[i] > 0)) continue;
            const inside = cssX >= glyphLeft && cssX <= glyphRight && cssY >= glyphTop && cssY <= glyphBottom;
            gapInk += pixel;
            if (inside) {
              glyphInk += 1;
              nearest = -0.5;
            } else if (nearest > 0) {
              const dx = cssX < glyphLeft ? glyphLeft - cssX : cssX > glyphRight ? cssX - glyphRight : 0;
              const dy = cssY < glyphTop ? glyphTop - cssY : cssY > glyphBottom ? cssY - glyphBottom : 0;
              const d = Math.hypot(dx, dy);
              if (d < nearest) nearest = d;
            }
          }
        }
        const index = r * cols + c;
        cover[index] = glyphInk / glyphPixels;
        dist[index] = nearest;
        near[index] = gapInk;
      }
    }
    return decideCellMask(rows, cols, cover, dist, near);
  }

  function frame() {
    return new Promise((resolve) => {
      window.requestAnimationFrame(resolve);
    });
  }

  async function alignHoleToInk(seed) {
    const drawing = drawingFor(artWord);
    if (!drawing?.zones || !puzzle?.hole) return;
    let zoneImg;
    try {
      zoneImg = await loadZoneImage(drawing);
    } catch (error) {
      console.error(error);
      return;
    }
    for (let pass = 0; pass < 2; pass += 1) {
      const canvas = sceneCanvas();
      if (!canvas) return;
      const painted = await waitForSceneInk(canvas);
      if (!painted) return;
      await frame();
      const hits = readGlyphHits(canvas, puzzle.rows, puzzle.cols, zoneImg);
      if (!hits) return;
      const hole = puzzle.hole;
      const next = { ...hole, mask: hole.mask ? hole.mask.slice() : undefined };
      if (!retileHole(next, puzzle.rows, puzzle.cols, hits)) return;
      let rebuilt;
      try {
        rebuilt = generateSolvable({
          rows: currentGrid.rows,
          cols: currentGrid.cols,
          word: word,
          count: currentGrid.count,
          seed,
          hole: next,
        });
      } catch (error) {
        console.error(error);
        return;
      }
      puzzle = rebuilt;
      for (const occurrence of puzzle.occurrences) occurrence.found = false;
      found = 0;
      foundColors = [];
      glyphsReady = false;
      renderGrid();
      await prepareSurfaces();
    }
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

  function sceneCanvas() {
    return root.querySelector("canvas.scene");
  }

  function sceneFractions(hole, cols, rows) {
    const here = boardCell(cols, rows);
    const ref = hole?.refCols && hole?.refRows ? boardCell(8, 8) : null;
    return sceneSlot(hole, { here, ref });
  }

  function placeScene() {
    const canvas = sceneCanvas();
    const hole = puzzle?.hole;
    if (!canvas || !hole) return;
    const slot = sceneFractions(hole, puzzle.cols, puzzle.rows);
    canvas.dataset.slotLeft = `${(slot.c / puzzle.cols) * 100}%`;
    canvas.dataset.slotTop = `${(slot.r / puzzle.rows) * 100}%`;
    canvas.dataset.slotWidth = `${(slot.cols / puzzle.cols) * 100}%`;
    canvas.dataset.slotHeight = `${(slot.rows / puzzle.rows) * 100}%`;
    if (canvas.parentElement === els.cells) {
      canvas.style.left = canvas.dataset.slotLeft;
      canvas.style.top = canvas.dataset.slotTop;
      canvas.style.width = canvas.dataset.slotWidth;
      canvas.style.height = canvas.dataset.slotHeight;
    }
    const path = els.cells.querySelector("#scene-clip path");
    if (path) {
      const clip = holeClipPath(hole, slot);
      path.setAttribute("d", clip);
      canvas.style.clipPath = clip ? "url(#scene-clip)" : "";
    }
  }

  function holeBox() {
    if (!puzzle?.hole) return null;
    const cells = els.cells;
    let x = 0;
    let y = 0;
    let node = cells;
    while (node && node !== els.boardView) {
      x += node.offsetLeft;
      y += node.offsetTop;
      node = node.offsetParent;
    }
    const width = cells.clientWidth;
    const height = cells.clientHeight;
    if (width < 2 || height < 2) return null;
    const slot = sceneFractions(puzzle.hole, puzzle.cols, puzzle.rows);
    return {
      x: x + (slot.c / puzzle.cols) * width,
      y: y + (slot.r / puzzle.rows) * height,
      w: (slot.cols / puzzle.cols) * width,
      h: (slot.rows / puzzle.rows) * height,
    };
  }

  function inkInHole(hole) {
    const drawing = drawingFor(artWord);
    const aspect = drawing?.width && drawing?.height ? drawing.width / drawing.height : hole.w / hole.h;
    const pad = Math.min(hole.w, hole.h) * 0.05;
    const boxW = Math.max(1, hole.w - pad * 2);
    const boxH = Math.max(1, hole.h - pad * 2);
    let width = boxW;
    let height = width / aspect;
    if (height > boxH) {
      height = boxH;
      width = height * aspect;
    }
    const originX = hole.x + (hole.w - width) / 2;
    const originY = hole.y + (hole.h - height) / 2;
    const cover = coverBounds(drawing?.cover);
    const x = originX + cover.x * width;
    const y = originY + cover.y * height;
    const w = cover.w * width;
    const h = cover.h * height;
    return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
  }

  function cameraFrame() {
    const viewW = els.boardView.clientWidth;
    const viewH = els.boardView.clientHeight;
    const boardW = els.board.offsetWidth;
    const boardH = els.board.offsetHeight;
    const hole = holeBox();
    const ink = hole ? inkInHole(hole) : null;
    let focus = 1.8;
    if (ink && viewW > 2 && viewH > 2 && ink.w > 2 && ink.h > 2) {
      focus = Math.min((viewW * 0.925) / ink.w, (viewH * 0.925) / ink.h);
      focus = Math.max(1.2, focus);
    }
    return {
      viewW,
      viewH,
      boardW,
      boardH,
      cx: ink?.cx ?? boardW / 2,
      cy: ink?.cy ?? boardH / 2,
      min: zoom.on ? focus : 1,
      max: Math.max(3, focus),
      focus,
      hole,
      ink,
    };
  }

  function mountScene(crisp) {
    const canvas = sceneCanvas();
    if (!canvas) return;
    if (!crisp || !zoom.on) {
      if (canvas.parentElement !== els.cells) els.cells.append(canvas);
      canvas.style.left = canvas.dataset.slotLeft || canvas.style.left;
      canvas.style.top = canvas.dataset.slotTop || canvas.style.top;
      canvas.style.width = canvas.dataset.slotWidth || canvas.style.width;
      canvas.style.height = canvas.dataset.slotHeight || canvas.style.height;
      return;
    }
    const hole = holeBox();
    if (!hole) return;
    const left = hole.x * zoom.scale + zoom.x;
    const top = hole.y * zoom.scale + zoom.y;
    if (canvas.parentElement !== els.boardView) els.boardView.append(canvas);
    const width = hole.w * zoom.scale;
    const height = hole.h * zoom.scale;
    canvas.style.left = `${left}px`;
    canvas.style.top = `${top}px`;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    return { crisp: true, cssWidth: width, cssHeight: height };
  }

  function rasterScene(placed) {
    const canvas = sceneCanvas();
    if (!canvas || !sceneColoring) return;
    const crisp = Boolean(placed?.crisp) || (zoom.on && canvas.parentElement === els.boardView);
    const cssWidth = crisp && placed?.cssWidth ? placed.cssWidth : canvas.offsetWidth;
    const cssHeight = crisp && placed?.cssHeight ? placed.cssHeight : canvas.offsetHeight;
    sceneColoring.resize({
      cssWidth,
      cssHeight,
      pixelRatio: Math.min(window.devicePixelRatio || 1, 3),
    });
  }

  function settleScene() {
    rasterScene(mountScene(zoom.on));
  }

  function reducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function writeCamera() {
    els.board.style.setProperty("--cam", String(zoom.scale));
    els.board.style.setProperty("--cam-x", `${zoom.x}px`);
    els.board.style.setProperty("--cam-y", `${zoom.y}px`);
  }

  function applyZoom(animate) {
    zoomMotion = Boolean(animate);
    if (!zoom.on) mountScene(false);
    els.board.classList.toggle("is-live", !animate);
    if (animate) requestAnimationFrame(writeCamera);
    else writeCamera();
    els.zoomBtn.classList.toggle("is-on", zoom.on);
    els.zoomBtn.setAttribute("aria-pressed", zoom.on ? "true" : "false");
    els.zoomBtn.setAttribute("aria-label", zoom.on ? t("game.zoomBack") : t("game.zoom"));
  }

  function syncZoomButton() {
    els.zoomBtn.hidden = !sceneColoring || !els.finale.hidden;
  }

  function holdZoom(animate) {
    const frame = cameraFrame();
    if (frame.viewW < 2 || frame.boardW < 2) return;
    const next = frameCamera(zoom.scale, frame);
    zoom.scale = next.scale;
    zoom.x = next.x;
    zoom.y = next.y;
    applyZoom(animate);
    if (!animate) settleScene();
  }

  function toggleZoom() {
    if (!sceneColoring) return;
    endStroke();
    pinch = null;
    const animate = !reducedMotion();
    if (zoom.on) {
      zoom = { on: false, scale: 1, x: 0, y: 0 };
      applyZoom(animate);
    } else {
      const frame = cameraFrame();
      if (frame.viewW < 2 || frame.boardW < 2 || !frame.ink) return;
      const next = frameCamera(frame.focus, frame);
      zoom = { on: true, scale: next.scale, x: next.x, y: next.y };
      applyZoom(animate);
    }
    if (!animate) settleScene();
  }

  function paintDrawingAt(coloring, clientX, clientY, radiusScale = 1) {
    if (!coloring) return;
    const cameraScale = zoom.on ? Math.max(zoom.scale, 1) : 1;
    const zoomFactor = coloring === sceneColoring ? 1 / cameraScale : 1;
    const radius = (tool.type === "erase" ? 12 : 8.2) * radiusScale * zoomFactor;
    const painted = coloring.dab(clientX, clientY, radius, tool.color, tool.type === "erase", settings.brush);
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

  let pulseAt = 0;

  function pulseSwatch(color) {
    const now = performance.now();
    if (now - pulseAt < 700) return;
    pulseAt = now;
    const wanted = String(color || "").toLowerCase();
    const button = swatches.find((node) => String(node.dataset.ink || "").toLowerCase() === wanted);
    if (!button) return;
    button.classList.remove("is-pulse");
    void button.offsetWidth;
    button.classList.add("is-pulse");
    window.setTimeout(() => button.classList.remove("is-pulse"), 900);
  }

  function dab(clientX, clientY, metrics, radiusScale = 1) {
    const hit = cellFromPoint(clientX, clientY, metrics);
    if (!hit) return;
    if (cellInHole(hit, puzzle.hole)) {
      paintDrawingAt(sceneColoring, clientX, clientY, radiusScale);
      return;
    }
    const state = surfaces.get(cellKey(hit));
    if (!state?.maskAlpha) return;
    if (sealedPaint(state.lockColor, tool) === "block") {
      pulseSwatch(state.lockColor);
      return;
    }
    const paintTool = tool;
    if (!canRetouch(state.lockColor, paintTool)) return;
    const rect = state.view.getBoundingClientRect();
    const point = paintPoint(clientX, clientY, rect, SIZE);
    if (!point) return;
    const erasing = paintTool.type === "erase";
    const color = paintTool.color;
    if (!erasing && !state.lockColor) claimWordInk(puzzle.occurrences, hit, color);
    const from =
      state.lastFlat && state.lastFlat.erase === erasing && state.lastFlat.color === color ? state.lastFlat : null;
    const cameraScale = zoom.on ? Math.max(zoom.scale, 1) : 1;
    const radius = ((erasing ? ERASER_PX : BRUSH_PX) * radiusScale) / cameraScale;
    stampSolid(state.bufferCtx, point.x, point.y, radius, color, erasing, from);
    state.lastFlat = { x: point.x, y: point.y, erase: erasing, color };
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
    const cameraScale = zoom.on ? Math.max(zoom.scale, 1) : 1;
    const gap = stroke.kind === "finale" ? 3.5 : Math.max(1.2, (stroke.metrics.stepX * 0.08) / cameraScale);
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
    fingers.add(event.pointerId);
    if (pinch || fingers.size > 1) {
      endStroke();
      return;
    }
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

  function releasePointer(event) {
    if (event?.pointerId !== undefined) fingers.delete(event.pointerId);
    endStroke(event);
  }

  function endStroke(event) {
    if (!stroke || (event?.pointerId !== undefined && event.pointerId !== stroke.pointerId)) return;
    audio.markerEnd();
    stroke = null;
    sceneColoring?.endStroke?.();
    finaleColoring?.endStroke?.();
    for (const state of surfaces.values()) state.lastFlat = null;
    window.clearTimeout(measureTimer);
    flushPaint();
    measureDirty();
  }

  function paintBubble(ctx, letter, x, y, size) {
    ctx.save();
    ctx.font = `600 ${size * 0.86}px Fredoka, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const baseline = y + size * 0.5 + size * 0.86 * 0.35;
    const stroke = glyphStroke(size, window.innerWidth);
    const scale = size / GLYPH_VB;
    ctx.lineWidth = stroke.outer * scale;
    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
    ctx.strokeText(letter, x + size / 2, baseline);
    ctx.fillText(letter, x + size / 2, baseline);
    ctx.lineWidth = stroke.inner * scale;
    ctx.strokeStyle = "#ffffff";
    ctx.fillStyle = "#ffffff";
    ctx.strokeText(letter, x + size / 2, baseline);
    ctx.fillText(letter, x + size / 2, baseline);
    ctx.restore();
  }

  function drawBoardCanvas() {
    const { cols, rows, hole } = puzzle;
    const cell = 42;
    const canvas = document.createElement("canvas");
    canvas.width = cols * cell;
    canvas.height = rows * cell;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fbf6ec";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const tile = document.createElement("canvas");
    tile.width = cell;
    tile.height = cell;
    const tileCtx = tile.getContext("2d");
    for (const state of surfaces.values()) {
      tileCtx.clearRect(0, 0, cell, cell);
      paintBubble(tileCtx, state.letter, 0, 0, cell);
      tileCtx.save();
      tileCtx.globalCompositeOperation = "source-atop";
      tileCtx.drawImage(state.view, 0, 0, cell, cell);
      tileCtx.restore();
      ctx.drawImage(tile, state.c * cell, state.r * cell);
    }
    const scene = els.cells.querySelector("canvas.scene");
    if (scene && hole) {
      ctx.save();
      if (hole.mask) {
        ctx.beginPath();
        hole.mask.forEach((on, index) => {
          if (!on) return;
          const r = Math.floor(index / hole.cols);
          const c = index % hole.cols;
          ctx.rect((hole.c + c) * cell, (hole.r + r) * cell, cell, cell);
        });
        ctx.clip();
      }
      const slot = sceneFractions(hole, cols, rows);
      ctx.drawImage(scene, slot.c * cell, slot.r * cell, slot.cols * cell, slot.rows * cell);
      ctx.restore();
    }
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(2, cell * 0.06);
    for (const occurrence of puzzle.occurrences) {
      if (!occurrence.found) continue;
      const ends = lineThrough(occurrence.cells);
      ctx.strokeStyle = occurrence.ink || inkFallback();
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.moveTo(ends.x1 * cell, ends.y1 * cell);
      ctx.lineTo(ends.x2 * cell, ends.y2 * cell);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    return canvas;
  }

  function snapshotPage() {
    flushPaint();
    const source = !els.finale.hidden && els.finaleCanvas.width > 2
      ? els.finaleCanvas
      : sceneCanvas();
    if (source && source.width > 2 && source.height > 2) {
      const out = document.createElement("canvas");
      out.width = source.width;
      out.height = source.height;
      const ctx = out.getContext("2d");
      ctx.fillStyle = "#f7f1e6";
      ctx.fillRect(0, 0, out.width, out.height);
      ctx.drawImage(source, 0, 0);
      return out.toDataURL("image/jpeg", 0.86);
    }
    return drawBoardCanvas().toDataURL("image/jpeg", 0.72);
  }

  function lettersAreFull() {
    if (!puzzle?.occurrences?.length) return false;
    for (const occurrence of puzzle.occurrences) {
      for (const cell of occurrence.cells) {
        const state = surfaces.get(cellKey(cell));
        if (!state) return false;
        const ratio = measureRatio(state);
        state.ratio = ratio;
        if (ratio < FULL_RATIO) return false;
      }
    }
    return true;
  }

  function earnedStars() {
    return starsEarned({
      completed: total > 0 && found === total,
      hintsUsed,
      lettersFull: lettersAreFull(),
    });
  }

  function reportSolved() {
    if (solvedOnce || !puzzle || found !== total) return null;
    solvedOnce = true;
    const stars = earnedStars();
    let image = "";
    try {
      image = snapshotPage();
    } catch {
      image = "";
    }
    const result = onSolved?.({
      kind: session?.kind || "free",
      bookId: session?.bookId || "",
      levelIndex: session?.levelIndex ?? -1,
      word,
      seed: puzzle.seed,
      dateKey: session?.dateKey || "",
      title: session?.galleryTitle || shownWord(),
      image,
      stars,
      hintsUsed,
    });
    if (result && session?.kind === "daily") {
      if (Array.isArray(result.dates)) session.dates = result.dates;
      if (typeof result.streak === "number") session.streak = result.streak;
      renderDaily();
    }
    return { ...(result || {}), stars, image };
  }

  function labelWin() {
    if (session?.kind === "daily") els.winNew.textContent = "Otra vez";
    else if (session?.kind === "level") els.winNew.textContent = "Colección";
    else els.winNew.textContent = "Nueva cuadrícula";
    els.winHome.textContent = "Inicio";
    els.winHome.hidden = !guided;
  }

  function renderDaily() {
    if (session?.kind !== "daily") {
      els.daily.hidden = true;
      return;
    }
    const today = session.dateKey;
    const dates = new Set(session.dates || []);
    const dots = monthGrid(today)
      .map((day) => {
        if (!day) return `<i class="empty"></i>`;
        const classes = [dates.has(day) ? "done" : "", day === today ? "today" : ""].filter(Boolean).join(" ");
        return `<i class="${classes}"></i>`;
      })
      .join("");
    els.daily.hidden = false;
    els.daily.innerHTML = `
      <div class="flame-block">
        ${flameMarkup()}
        <p>${streakLabel(session.streak || 0, dates.has(today))}</p>
      </div>
      <div class="month">
        <p class="month-name">${monthTitle(today)}</p>
        <div class="cal" aria-label="Días hechos">${dots}</div>
      </div>
    `;
  }

  function showFinale(drawing) {
    zoom = { on: false, scale: 1, x: 0, y: 0 };
    pinch = null;
    applyZoom(false);
    els.finale.hidden = false;
    els.finale.classList.remove("is-in");
    void els.finale.offsetWidth;
    els.finale.classList.add("is-in");
    els.finaleCaption.textContent = t("game.finale", { label: shownWord() });
    els.finaleCanvas.setAttribute("aria-label", `Dibujo de ${drawing.label}`);
    finaleColoring = createColoring(els.finaleCanvas, drawing);
    fitFinale();
    syncZoomButton();
  }

  function openWin() {
    if (found !== total) return;
    const drawing = drawingFor(artWord);
    if (mode === "final" && drawing && els.finale.hidden) {
      showFinale(drawing);
      return;
    }
    const solved = reportSolved();
    if (session?.kind === "level") {
      onExit?.({
        ceremony: true,
        stars: solved?.stars || 1,
        word,
        bookId: session.bookId,
        levelIndex: session.levelIndex,
        image: solved?.image || "",
      });
      return;
    }
    if (session?.kind === "daily") {
      onExit?.({
        dailyDone: true,
        stars: solved?.stars || 1,
        word,
        dateKey: session.dateKey,
        elapsed: Math.max(1000, Date.now() - (startedAt || Date.now())),
        image: solved?.image || "",
      });
      return;
    }
    labelWin();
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

  listen(root, "pointerdown", () => audio.unlock());
  listen(els.cells, "pointerdown", onPointerDown);
  listen(els.finaleCanvas, "pointerdown", onFinaleDown);
  listen(els.finaleCanvas, "contextmenu", (event) => event.preventDefault());
  listen(els.cells, "pointermove", onPointerMove);
  listen(window, "pointermove", onPointerMove);
  listen(window, "pointerup", releasePointer);
  listen(window, "pointercancel", releasePointer);
  listen(els.cells, "contextmenu", (event) => event.preventDefault());
  listen(els.board, "transitionend", (event) => {
    if (event.target !== els.board || event.propertyName !== "transform") return;
    zoomMotion = false;
    if (pinch) return;
    settleScene();
  });

  function beginPinch(touches) {
    if (!sceneColoring || !els.finale.hidden || touches.length < 2) return;
    endStroke();
    const [a, b] = touches;
    const rect = sceneCanvas()?.getBoundingClientRect();
    pinch = {
      dist: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)),
      over: pinchOverDrawing(
        [
          { x: a.clientX, y: a.clientY },
          { x: b.clientX, y: b.clientY },
        ],
        rect && rect.width > 2 ? rect : null,
      ),
      fired: false,
    };
  }

  function movePinch(touches) {
    if (!pinch || pinch.fired || touches.length < 2) return;
    const [a, b] = touches;
    const dist = Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY));
    const spreading = pinchSpread(pinch.dist, dist);
    if (spreading == null) return;
    pinch.fired = true;
    const intent = pinchZoomIntent({ zoomed: zoom.on, spreading, overDrawing: pinch.over });
    if (intent === "none") return;
    toggleZoom();
  }

  function endPinch(touches) {
    if (touches.length >= 2) return;
    pinch = null;
  }

  listen(
    els.boardView,
    "touchstart",
    (event) => {
      event.preventDefault();
      if (event.touches.length >= 2) beginPinch(event.touches);
    },
    { passive: false },
  );
  listen(
    els.boardView,
    "touchmove",
    (event) => {
      if (zoom.on || stroke || event.touches.length > 1) event.preventDefault();
      if (event.touches.length >= 2) movePinch(event.touches);
    },
    { passive: false },
  );
  listen(
    els.boardView,
    "touchend",
    (event) => {
      endPinch(event.touches);
    },
    { passive: false },
  );
  listen(
    els.boardView,
    "touchcancel",
    (event) => {
      endPinch(event.touches);
    },
    { passive: false },
  );
  listen(document, "gesturestart", (event) => event.preventDefault());
  listen(document, "gesturechange", (event) => event.preventDefault());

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
    hintsUsed = true;
    target.classList.add("pista");
    els.hint.textContent = "Brilla la primera letra de una palabra.";
    window.clearTimeout(hintTimer);
    hintTimer = window.setTimeout(() => {
      target.classList.remove("pista");
      if (!els.win.hidden) return;
      els.hint.textContent = playingHint();
    }, 2600);
  }

  els.hintBtn.addEventListener("click", () => {
    if (session?.hints === "gated") {
      onHintGate?.();
      return;
    }
    showHint();
  });
  els.zoomBtn.addEventListener("click", () => {
    audio.unlock();
    toggleZoom();
  });
  els.wordSelect.addEventListener("change", () => {
    currentWord = wordByName(els.wordSelect.value);
    artWord = currentWord;
    refreshSought();
    start(puzzle?.seed ?? seedFromUrl(homeSeed));
  });
  els.newGrid.addEventListener("click", () => {
    if (guided && Number.isFinite(session.seed)) start(session.seed);
    else start(randomSeed());
  });
  els.winNew.addEventListener("click", () => {
    if (session?.kind === "level") {
      onExit?.({ chapter: true });
      return;
    }
    if (guided && session?.kind !== "daily") {
      onExit?.();
      return;
    }
    if (session?.kind === "daily") {
      start(session.seed);
      return;
    }
    start(randomSeed());
  });
  els.winHome.addEventListener("click", () => onExit?.({ home: true }));
  els.back.addEventListener("click", () => onExit?.());
  els.finaleDone.addEventListener("click", () => openWin());

  const observer = new ResizeObserver(() => fitBoard());
  observer.observe(els.stage);
  listen(window, "resize", fitBoard);
  if (window.visualViewport) listen(window.visualViewport, "resize", fitBoard);

  function bootSeed() {
    if (guided && Number.isFinite(session.seed)) return session.seed;
    return seedFromUrl(homeSeed);
  }

  renderDaily();
  start(bootSeed());

  return {
    destroy() {
      abort.abort();
      observer.disconnect();
      window.clearTimeout(winTimer);
      window.clearTimeout(measureTimer);
      window.clearTimeout(cheerTimer);
      window.clearTimeout(hintTimer);
      if (renderFrame) cancelAnimationFrame(renderFrame);
      if (coloringFrame) cancelAnimationFrame(coloringFrame);
      if (fxFrame) cancelAnimationFrame(fxFrame);
      audio.markerEnd?.();
      root.replaceChildren();
    },
    refreshUnlocks() {
      renderPalettePicks();
      syncSettings();
    },
    setDevMode(on) {
      devOn = Boolean(on);
      syncSettings();
      syncSizeTools();
    },
    showHint,
    reloadLanguage() {
      artWord = currentWord;
      refreshSought();
      paintGameChrome();
      renderLevelLabel();
      if (puzzle) start(puzzle.seed);
    },
  };
}
