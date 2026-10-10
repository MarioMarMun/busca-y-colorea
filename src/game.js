import { generateFromLevel } from "./generator.js";
import { MARKERS } from "./palette.js";
import { PAINT_RATIO, cellKey, claimCoveredOccurrences, isCovered } from "./progress.js";

const SIZE = 96;
const FONT_PX = Math.round(SIZE * 0.66);
const STROKE_PX = Math.round(SIZE * 0.062);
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

function withAlpha(hex, alpha) {
  const value = hex.replace("#", "");
  const r = Number.parseInt(value.slice(0, 2), 16);
  const g = Number.parseInt(value.slice(2, 4), 16);
  const b = Number.parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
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
  const y = SIZE * 0.54;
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

function stamp(ctx, x, y, radius, color, erasing) {
  ctx.save();
  if (erasing) ctx.globalCompositeOperation = "destination-out";
  const gradient = ctx.createRadialGradient(x, y, radius * 0.2, x, y, radius);
  const ink = erasing ? "rgba(0, 0, 0, 1)" : color;
  gradient.addColorStop(0, ink);
  gradient.addColorStop(0.62, erasing ? "rgba(0, 0, 0, 0.95)" : color);
  gradient.addColorStop(1, erasing ? "rgba(0, 0, 0, 0)" : withAlpha(color, 0));
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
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

export function createGame(root, { level, homeSeed }) {
  if (!level || level.words.length !== 1) {
    root.replaceChildren();
    const note = document.createElement("p");
    note.className = "hint";
    note.textContent = "Este nivel todavía no se puede jugar.";
    root.append(note);
    return;
  }

  root.innerHTML = `
    <header class="top">
      <p class="eyebrow">Cuaderno de palabras</p>
      <div class="hero">
        <h1 id="word"></h1>
        <p id="counter" aria-live="polite"></p>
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
    </div>
    <footer class="bottom">
      <div id="palette" class="palette" role="radiogroup" aria-label="Rotuladores"></div>
      <p id="hint" class="hint">Pinta el hueco de las letras. Al 60&nbsp;% cuentan.</p>
      <button type="button" id="new-grid" class="stamp">Nueva cuadrícula</button>
      <p class="seed-line">Tablero <span id="seed"></span></p>
    </footer>
    <div id="toast" class="toast" hidden></div>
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
    dots: root.querySelector("#dots"),
    stage: root.querySelector("#stage"),
    board: root.querySelector("#board"),
    colheads: root.querySelector("#colheads"),
    rowheads: root.querySelector("#rowheads"),
    cells: root.querySelector("#cells"),
    palette: root.querySelector("#palette"),
    hint: root.querySelector("#hint"),
    seed: root.querySelector("#seed"),
    toast: root.querySelector("#toast"),
    win: root.querySelector("#win"),
    winCopy: root.querySelector("#win-copy"),
    newGrid: root.querySelector("#new-grid"),
    winNew: root.querySelector("#win-new"),
  };

  const word = level.words[0].word.normalize("NFC").toLocaleUpperCase("es-ES");
  const total = level.words[0].count;
  els.word.textContent = word;
  els.winCopy.textContent = `Pintaste las ${total} de ${word}.`;

  let tool = { type: "color", color: MARKERS[0].color, id: MARKERS[0].id };
  const swatches = [];

  for (const marker of MARKERS) {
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

  function selectTool(next) {
    tool = next;
    for (const button of swatches) {
      const on = button.dataset.tool === next.id;
      button.setAttribute("aria-checked", on ? "true" : "false");
      button.classList.toggle("is-selected", on);
    }
  }

  selectTool(tool);

  let puzzle = null;
  let surfaces = new Map();
  let found = 0;
  let foundColors = [];
  let stroke = null;
  let winTimer = 0;
  let toastTimer = 0;
  let measureTimer = 0;
  let renderFrame = 0;
  const dirty = new Set();
  const pending = new Set();

  function cellElement(r, c) {
    return els.cells.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`);
  }

  function fitBoard() {
    const side = els.rowheads.getBoundingClientRect().width || 18;
    const head = els.colheads.getBoundingClientRect().height || 16;
    const availW = els.stage.clientWidth;
    const availH = els.stage.clientHeight;
    const size = Math.floor(Math.min(availW - side, availH - head));
    if (size < 80) return;
    els.cells.style.width = `${size}px`;
    els.cells.style.height = `${size}px`;
    els.colheads.style.width = `${size}px`;
    els.rowheads.style.height = `${size}px`;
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

  function showToast(message) {
    window.clearTimeout(toastTimer);
    els.toast.hidden = false;
    els.toast.textContent = message;
    els.toast.classList.remove("show");
    void els.toast.offsetWidth;
    els.toast.classList.add("show");
    toastTimer = window.setTimeout(() => {
      els.toast.hidden = true;
      els.toast.classList.remove("show");
    }, 1100);
  }

  function bumpCounter() {
    els.counter.classList.remove("bump");
    void els.counter.offsetWidth;
    els.counter.classList.add("bump");
  }

  function syncLetter(state) {
    const node = cellElement(state.r, state.c);
    if (!node) return;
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

  function measureDirty() {
    for (const state of dirty) {
      state.ratio = measureRatio(state);
      syncLetter(state);
    }
    dirty.clear();
    const fresh = claimCoveredOccurrences(puzzle.occurrences, coverageMap());
    if (!fresh.length) return;

    const color = tool.type === "color" ? tool.color : (MARKERS[found % MARKERS.length].color);
    for (const occurrence of fresh) {
      foundColors.push(color);
      found += 1;
      for (const cell of occurrence.cells) {
        const node = cellElement(cell.r, cell.c);
        node?.classList.add("just-found");
        window.setTimeout(() => node?.classList.remove("just-found"), 420);
      }
    }
    updateStatus();
    bumpCounter();
    showToast(fresh.length === 1 ? "¡Una más!" : `¡${fresh.length} más!`);
    if (found === puzzle.count && els.win.hidden) {
      window.clearTimeout(winTimer);
      winTimer = window.setTimeout(openWin, 520);
    }
  }

  function scheduleMeasure() {
    window.clearTimeout(measureTimer);
    measureTimer = window.setTimeout(measureDirty, 80);
  }

  function renderGrid() {
    const size = puzzle.size;
    surfaces = new Map();
    els.colheads.replaceChildren();
    els.rowheads.replaceChildren();
    els.cells.replaceChildren();
    els.colheads.style.setProperty("--n", String(size));
    els.rowheads.style.setProperty("--n", String(size));
    els.cells.style.setProperty("--n", String(size));

    for (let c = 0; c < size; c += 1) {
      const label = document.createElement("span");
      label.textContent = String.fromCharCode(97 + c);
      els.colheads.append(label);
    }
    for (let r = 0; r < size; r += 1) {
      const label = document.createElement("span");
      label.textContent = String(r + 1);
      els.rowheads.append(label);
    }

    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        const letter = puzzle.grid[r][c];
        const state = createSurface(letter);
        state.r = r;
        state.c = c;
        const cell = document.createElement("div");
        cell.className = "cell";
        cell.dataset.r = String(r);
        cell.dataset.c = String(c);
        cell.append(state.view);
        els.cells.append(cell);
        surfaces.set(cellKey({ r, c }), state);
      }
    }

    els.seed.textContent = String(puzzle.seed);
    els.seed.dataset.seed = String(puzzle.seed);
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
    history.replaceState(null, "", url);
  }

  function showError() {
    els.hint.textContent = "No pude preparar esta cuadrícula. Prueba con otra.";
    els.cells.replaceChildren();
  }

  async function start(seed) {
    window.clearTimeout(winTimer);
    window.clearTimeout(measureTimer);
    els.win.hidden = true;
    els.toast.hidden = true;
    stroke = null;
    dirty.clear();
    pending.clear();
    try {
      puzzle = generateFromLevel(level, seed);
    } catch (error) {
      console.error(error);
      showError();
      return;
    }
    for (const occurrence of puzzle.occurrences) occurrence.found = false;
    found = 0;
    foundColors = [];
    els.hint.textContent = "Pinta el hueco de las letras. Al 60 % cuentan.";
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
    if (rawC < -0.08 || rawR < -0.08 || rawC >= puzzle.size + 0.08 || rawR >= puzzle.size + 0.08) {
      return null;
    }
    return {
      r: clamp(Math.floor(rawR), 0, puzzle.size - 1),
      c: clamp(Math.floor(rawC), 0, puzzle.size - 1),
    };
  }

  function dab(clientX, clientY, metrics) {
    const hit = cellFromPoint(clientX, clientY, metrics);
    if (!hit) return;
    const state = surfaces.get(cellKey(hit));
    if (!state?.maskAlpha) return;
    const left = metrics.left + hit.c * metrics.stepX;
    const top = metrics.top + hit.r * metrics.stepY;
    const x = ((clientX - left) / metrics.stepX) * SIZE;
    const y = ((clientY - top) / metrics.stepY) * SIZE;
    const radius = tool.type === "erase" ? ERASER_PX : BRUSH_PX;
    stamp(state.bufferCtx, x, y, radius, tool.color, tool.type === "erase");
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
  }

  function paintAlong(points) {
    if (!stroke) return;
    const metrics = stroke.metrics;
    let previous = stroke.last;
    for (const point of points) {
      if (!previous) {
        dab(point.x, point.y, metrics);
        previous = point;
        continue;
      }
      const distance = Math.hypot(point.x - previous.x, point.y - previous.y);
      const gap = Math.max(1.4, metrics.stepX * 0.08);
      const steps = Math.max(1, Math.ceil(distance / gap));
      for (let step = 1; step <= steps; step += 1) {
        const t = step / steps;
        dab(previous.x + (point.x - previous.x) * t, previous.y + (point.y - previous.y) * t, metrics);
      }
      previous = point;
    }
    stroke.last = previous;
    scheduleMeasure();
  }

  function pointerPoints(event) {
    const coalesced = event.getCoalescedEvents?.() ?? [];
    if (!coalesced.length) return [{ x: event.clientX, y: event.clientY }];
    return coalesced.map((item) => ({ x: item.clientX, y: item.clientY }));
  }

  function onPointerDown(event) {
    if (!puzzle || !surfaces.size) return;
    if (event.button != null && event.button !== 0) return;
    const metrics = gridMetrics();
    if (!cellFromPoint(event.clientX, event.clientY, metrics)) return;
    event.preventDefault();
    stroke = { pointerId: event.pointerId, metrics, last: null };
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
    stroke = null;
    window.clearTimeout(measureTimer);
    flushPaint();
    measureDirty();
  }

  function openWin() {
    if (found !== total) return;
    els.win.hidden = false;
    els.winNew.focus();
  }

  els.cells.addEventListener("pointerdown", onPointerDown);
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

  els.newGrid.addEventListener("click", () => start(randomSeed()));
  els.winNew.addEventListener("click", () => start(randomSeed()));

  const observer = new ResizeObserver(() => fitBoard());
  observer.observe(els.stage);
  window.addEventListener("resize", fitBoard);
  window.visualViewport?.addEventListener("resize", fitBoard);

  start(seedFromUrl(homeSeed));
}
