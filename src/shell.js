/**
 * Estantería, libros, reto del día y galería.
 * La partida sigue en createGame.
 */

import { createAudio } from "./audio.js";
import {
  BOOKS,
  bookProgress,
  isBookComplete,
  levelId,
  levelSeed,
} from "./books.js";
import { loadProgress, saveProgress, withDaily, withLevel, withSeen } from "./campaign.js";
import { dailySpec, flameMarkup, madridDateKey, monthGrid, monthTitle, streakEnding, streakLabel } from "./daily.js";
import { sceneMarkup } from "./doodles.js";
import { drawingFor } from "./drawings.js";
import { createGame } from "./game.js";
import { downloadImage, listPages, savePage, shareImage } from "./gallery.js";
import { gridById } from "./levels.js";
import {
  STICKER_COLORS,
  layoutTrail,
  nodeStatus,
  phaseFor,
  primaryCurrent,
  roadColor,
  reachedCount,
  roadPath,
  stickerColor,
} from "./map.js";
import { freshRewards, gapText, lockText, nextReward, openSets, statsOf } from "./rewards.js";
import { loadSettings, saveSettings } from "./settings.js";
import { mountSettingControls } from "./settings-panel.js";

const GEAR = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 8.4a3.6 3.6 0 1 0 .1 7.2 3.6 3.6 0 0 0-.1-7.2Zm7.8 2.5-.8-.2a6.4 6.4 0 0 0-.5-1.3l.5-.7a1 1 0 0 0-.1-1.3l-.8-.8a1 1 0 0 0-1.3-.1l-.7.5a6.4 6.4 0 0 0-1.3-.5l-.2-.8a1 1 0 0 0-1-.8h-1.1a1 1 0 0 0-1 .8l-.2.8a6.4 6.4 0 0 0-1.3.5l-.7-.5a1 1 0 0 0-1.3.1l-.8.8a1 1 0 0 0-.1 1.3l.5.7c-.2.4-.4.8-.5 1.3l-.8.2a1 1 0 0 0-.8 1v1.1c0 .5.3.9.8 1l.8.2c.1.5.3.9.5 1.3l-.5.7a1 1 0 0 0 .1 1.3l.8.8a1 1 0 0 0 1.3.1l.7-.5c.4.2.8.4 1.3.5l.2.8a1 1 0 0 0 1 .8h1.1a1 1 0 0 0 1-.8l.2-.8c.5-.1.9-.3 1.3-.5l.7.5a1 1 0 0 0 1.3-.1l.8-.8a1 1 0 0 0 .1-1.3l-.5-.7c.2-.4.4-.8.5-1.3l.8-.2a1 1 0 0 0 .8-1v-1.1a1 1 0 0 0-.8-1Z"/></svg>`;

function clearUrl() {
  const url = new URL(location.href);
  if (!url.search) return;
  url.search = "";
  history.replaceState(null, "", url);
}

export function createShell(root, { words, grids, homeSeed }) {
  root.innerHTML = `
    <div id="home-root"></div>
    <div id="play-root" hidden></div>
    <div id="note" class="note" hidden>
      <div class="note-card" role="dialog" aria-modal="true" aria-labelledby="note-title">
        <p class="eyebrow" id="note-kicker">Nuevo</p>
        <h2 id="note-title"></h2>
        <p id="note-copy"></p>
        <button type="button" id="note-close" class="stamp">Qué bien</button>
      </div>
    </div>
    <div id="viewer" class="note" hidden>
      <div class="note-card viewer-card" role="dialog" aria-modal="true" aria-labelledby="viewer-title">
        <img id="viewer-img" alt="" />
        <h2 id="viewer-title"></h2>
        <div class="win-actions">
          <button type="button" id="viewer-share" class="stamp">Compartir</button>
          <button type="button" id="viewer-download" class="stamp ghost">Descargar</button>
          <button type="button" id="viewer-close" class="stamp ghost">Cerrar</button>
        </div>
      </div>
    </div>
    <div id="home-settings" class="settings" hidden>
      <div class="settings-card" role="dialog" aria-modal="true" aria-labelledby="home-settings-title">
        <p class="eyebrow">Cuaderno</p>
        <h2 id="home-settings-title">Ajustes</h2>
        <div id="home-settings-body" class="settings-body"></div>
        <label class="setting-volume">
          <span>Volumen de la música</span>
          <input id="home-volume" type="range" min="0" max="100" step="1" />
        </label>
        <p class="hint">Dentro pone el dibujo en la esquina. Al final, sale cuando terminas las palabras.</p>
        <button type="button" id="home-settings-close" class="stamp">Listo</button>
      </div>
    </div>
  `;

  const homeRoot = root.querySelector("#home-root");
  const playRoot = root.querySelector("#play-root");
  const note = root.querySelector("#note");
  const noteKicker = root.querySelector("#note-kicker");
  const noteTitle = root.querySelector("#note-title");
  const noteCopy = root.querySelector("#note-copy");
  const noteClose = root.querySelector("#note-close");
  const viewer = root.querySelector("#viewer");
  const viewerImg = root.querySelector("#viewer-img");
  const viewerTitle = root.querySelector("#viewer-title");
  const viewerShare = root.querySelector("#viewer-share");
  const viewerDownload = root.querySelector("#viewer-download");
  const viewerClose = root.querySelector("#viewer-close");
  const homeSettings = root.querySelector("#home-settings");
  const homeVolume = root.querySelector("#home-volume");
  const homeSettingsClose = root.querySelector("#home-settings-close");

  let settings = loadSettings();
  const audio = createAudio(settings);
  let progress = loadProgress();
  let game = null;
  let viewing = null;
  let lastSolved = null;
  let pendingNote = null;
  let ceremonyTimer = 0;
  const unlocks = { palettes: [], brushes: [], text: {} };

  function todayKey() {
    return madridDateKey();
  }

  function refreshUnlocks() {
    const open = openSets(progress, BOOKS, todayKey());
    unlocks.palettes = open.palettes;
    unlocks.brushes = open.brushes;
    unlocks.text = lockText(progress, BOOKS, todayKey());
    if (!unlocks.palettes.includes(settings.palette)) settings = saveSettings({ ...settings, palette: "tropical" });
    if (!unlocks.brushes.includes(settings.brush)) settings = saveSettings({ ...settings, brush: "rotulador" });
    audio.apply(settings);
    game?.refreshUnlocks();
  }

  refreshUnlocks();

  const homeControls = mountSettingControls(root.querySelector("#home-settings-body"), {
    onChange: (partial) => applyHomeSettings(partial),
    onLocked: (text) => showNote("Todavía cerrado", text, "Cuaderno"),
  });

  function syncHomeSettings() {
    homeControls.sync(settings, unlocks.brushes, unlocks.text);
    homeVolume.value = String(Math.round(settings.volume * 100));
  }

  function applyHomeSettings(partial) {
    settings = saveSettings({ ...settings, ...partial });
    refreshUnlocks();
    syncHomeSettings();
  }

  function showNote(title, text, kicker = "Nuevo") {
    noteKicker.textContent = kicker;
    noteTitle.textContent = title;
    noteCopy.textContent = text;
    note.hidden = false;
    note.classList.remove("is-in");
    void note.offsetWidth;
    note.classList.add("is-in");
    noteClose.focus();
  }

  function closeNote() {
    note.hidden = true;
    note.classList.remove("is-in");
  }

  function destroyGame() {
    game?.destroy();
    game = null;
    playRoot.hidden = true;
  }

  function enterHome(animate = true) {
    homeRoot.hidden = false;
    homeRoot.scrollTop = 0;
    homeRoot.classList.remove("screen-in");
    if (!animate) return;
    void homeRoot.offsetWidth;
    homeRoot.classList.add("screen-in");
  }

  function latestShot(pages, book, index) {
    return pages.find((page) => page.kind === "level" && page.bookId === book.id && page.levelIndex === index) || null;
  }

  function artSrc(word) {
    const drawing = drawingFor(word);
    if (!drawing) return "";
    const base = import.meta.env?.BASE_URL ?? "./";
    return `${base}${drawing.image}`;
  }

  function flushNote() {
    if (!pendingNote) return;
    const payload = pendingNote;
    pendingNote = null;
    showNote(payload.title, payload.text, payload.kicker);
  }

  function queueCeremony(info) {
    try {
      sessionStorage.setItem(
        "busca-fiesta",
        JSON.stringify({
          bookId: info.bookId,
          index: info.index,
          word: info.word || "",
          image: info.image || "",
        }),
      );
    } catch {
      /* Safari privado a veces no deja escribir. */
    }
  }

  function takeCeremony() {
    try {
      const raw = sessionStorage.getItem("busca-fiesta");
      sessionStorage.removeItem("busca-fiesta");
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || typeof data.bookId !== "string" || !Number.isInteger(data.index)) return null;
      return data;
    } catch {
      return null;
    }
  }

  function clearCeremony() {
    window.clearTimeout(ceremonyTimer);
    ceremonyTimer = 0;
    homeRoot.querySelector(".ceremony")?.remove();
  }

  function wireGear(view) {
    view.querySelector("#home-gear")?.addEventListener("click", () => {
      audio.unlock();
      syncHomeSettings();
      homeSettings.hidden = false;
      homeSettings.classList.add("is-in");
      homeSettingsClose.focus();
    });
  }

  function journalFrame(title, kicker) {
    const view = document.createElement("div");
    view.className = "desk";
    const journal = document.createElement("div");
    journal.className = "journal";
    const header = document.createElement("header");
    header.className = "journal-top";
    header.innerHTML = `<button type="button" class="back" id="screen-back">‹ Mapa</button><p class="eyebrow"></p><h1></h1>`;
    header.querySelector(".eyebrow").textContent = kicker;
    header.querySelector("h1").textContent = title;
    const body = document.createElement("div");
    body.className = "journal-body";
    journal.append(header, body);
    view.append(journal);
    return view;
  }
  function renderMap(pages, fiesta = null) {
    clearCeremony();
    const today = todayKey();
    const streak = streakEnding(progress.daily, today);
    const todayDone = progress.daily.includes(today);
    const primary = primaryCurrent(progress.completed, BOOKS);
    const finished = BOOKS.filter((book) => isBookComplete(progress.completed, book)).length;

    homeRoot.replaceChildren();
    const view = document.createElement("div");
    view.className = "desk";
    view.innerHTML = `
      <div class="journal" id="journal">
        <header class="journal-top">
          <div class="journal-title">
            <p class="eyebrow">Tu cuaderno</p>
            <h1>Busca y colorea</h1>
          </div>
          <button type="button" id="home-gear" class="gear" aria-label="Ajustes">${GEAR}</button>
        </header>
        <nav class="sticker-row" aria-label="Menú">
          <button type="button" id="daily-open" class="menu-sticker">
            <span class="flame-block">${flameMarkup()}<strong>Reto</strong></span>
            <small>${streakLabel(streak, todayDone)}</small>
          </button>
          <button type="button" id="gallery-open" class="menu-sticker">
            <strong>Álbum</strong>
            <small>${pages.length ? `${pages.length} páginas` : "Vacío"}</small>
          </button>
          <button type="button" id="free-open" class="menu-sticker">
            <strong>Libre</strong>
            <small>Tu palabra</small>
          </button>
          <button type="button" id="shelf-open" class="menu-sticker">
            <strong>Estante</strong>
            <small>${finished}/4</small>
          </button>
        </nav>
        <div class="pages" id="pages"></div>
      </div>
    `;
    const pagesEl = view.querySelector("#pages");
    BOOKS.forEach((book, bookIndex) => pagesEl.append(bookSpread(book, bookIndex, pages, primary, fiesta)));
    homeRoot.append(view);
    view.querySelector("#daily-open").addEventListener("click", () => showDaily());
    view.querySelector("#gallery-open").addEventListener("click", () => showGallery(pages));
    view.querySelector("#free-open").addEventListener("click", openFree);
    view.querySelector("#shelf-open").addEventListener("click", () => showShelf());
    wireGear(view);
    enterHome(!fiesta);
  }

  function bookSpread(book, bookIndex, pages, primary, fiesta) {
    const spread = document.createElement("section");
    spread.className = "spread";
    spread.id = `spread-${book.id}`;
    spread.style.setProperty("--tint", book.tint);
    spread.style.setProperty("--road", roadColor(book.id));
    const done = bookProgress(progress.completed, book);
    const trail = layoutTrail(book.levels.length, phaseFor(book.id));
    const ink = roadPath(trail.nodes.slice(0, reachedCount(progress.completed, book)));
    const head = document.createElement("div");
    head.className = "spread-head";
    const copy = document.createElement("div");
    const pageNo = document.createElement("p");
    pageNo.className = "page-no";
    pageNo.textContent = `pág. ${bookIndex + 1}`;
    const title = document.createElement("h2");
    title.textContent = book.name;
    const meta = document.createElement("p");
    meta.className = "hint";
    meta.textContent = `${done}/${book.levels.length} · ${book.blurb}`;
    copy.append(pageNo, title, meta);
    head.append(copy);
    head.insertAdjacentHTML("beforeend", sceneMarkup(book.id));
    const board = document.createElement("div");
    board.className = "trail";
    board.style.aspectRatio = `100 / ${trail.height}`;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "road");
    svg.setAttribute("viewBox", `0 0 100 ${trail.height}`);
    svg.setAttribute("preserveAspectRatio", "xMidYMin meet");
    svg.setAttribute("aria-hidden", "true");
    for (const [className, path] of [
      ["road-ghost", trail.road],
      ["road-ink", ink],
      ["road-dots", ink],
    ]) {
      if (!path) continue;
      const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
      line.setAttribute("class", className);
      line.setAttribute("d", path);
      svg.append(line);
    }
    board.append(svg);
    book.levels.forEach((level, index) => {
      const spot = trail.nodes[index];
      const status = nodeStatus(progress.completed, book, index, primary);
      const button = document.createElement("button");
      button.type = "button";
      button.className = `node is-${status}`;
      button.dataset.level = levelId(book.id, index);
      button.style.left = `${spot.x}%`;
      button.style.top = `${(spot.y / trail.height) * 100}%`;
      button.style.setProperty("--sticker", stickerColor(index));
      button.disabled = status === "locked";
      const state = status === "done" ? "hecha" : status === "locked" ? "cerrada" : "jugar";
      button.setAttribute("aria-label", `${level.word}, nivel ${index + 1}, ${state}`);
      const shot = latestShot(pages, book, index);
      const remembered = fiesta && fiesta.bookId === book.id && fiesta.index === index ? fiesta.image : "";
      const src = remembered || shot?.image || artSrc(level.word);
      const face = document.createElement("span");
      face.className = "node-disc";
      if (src) {
        const img = document.createElement("img");
        img.src = src;
        img.alt = "";
        img.draggable = false;
        face.append(img);
      }
      const word = document.createElement("span");
      word.className = "node-word";
      word.textContent = level.word;
      button.append(face, word);
      button.addEventListener("click", () => openLevel(book, index));
      board.append(button);
    });
    spread.append(head, board);
    return spread;
  }

  function showDaily() {
    clearCeremony();
    const today = todayKey();
    const spec = dailySpec(today);
    const streak = streakEnding(progress.daily, today);
    const todayDone = progress.daily.includes(today);
    const grid = gridById(spec.grid);
    const book = BOOKS.find((item) => item.id === spec.bookId);
    homeRoot.replaceChildren();
    const view = journalFrame("Reto de hoy", "Cada día");
    const body = view.querySelector(".journal-body");
    const hero = document.createElement("div");
    hero.className = "daily-hero";
    hero.innerHTML = `<span class="flame-block">${flameMarkup()}<strong></strong></span>`;
    hero.querySelector("strong").textContent = streakLabel(streak, todayDone);
    const lead = document.createElement("p");
    lead.className = "hint";
    lead.textContent = todayDone ? "Hoy ya pintaste. Puedes repasarlo." : "Una palabra, la misma para todo el mundo.";
    hero.append(lead);
    const card = document.createElement("div");
    card.className = "daily-card";
    const month = document.createElement("p");
    month.className = "eyebrow";
    month.textContent = monthTitle(today);
    const cal = document.createElement("div");
    cal.className = "cal cal-page";
    cal.setAttribute("aria-label", "Días hechos");
    for (const day of monthGrid(today)) {
      const cell = document.createElement("i");
      if (!day) cell.className = "empty";
      else {
        if (progress.daily.includes(day)) cell.classList.add("done");
        if (day === today) cell.classList.add("today");
      }
      cal.append(cell);
    }
    const word = document.createElement("p");
    word.className = "daily-word";
    word.textContent = spec.word;
    const detail = document.createElement("p");
    detail.className = "hint";
    detail.textContent = `${grid.label}${book ? ` · ${book.name}` : ""}`;
    const play = document.createElement("button");
    play.type = "button";
    play.className = "stamp";
    play.id = "daily-play";
    play.textContent = todayDone ? "Repasar" : "Pintar hoy";
    play.addEventListener("click", openDaily);
    card.append(month, cal, word, detail, play);
    body.append(hero, card);
    homeRoot.append(view);
    view.querySelector("#screen-back").addEventListener("click", () => showHome());
    enterHome();
  }

  function showShelf() {
    clearCeremony();
    homeRoot.replaceChildren();
    const view = journalFrame("Estantería", "Libros");
    const body = view.querySelector(".journal-body");
    const row = document.createElement("div");
    row.className = "shelf-scene";
    row.id = "shelf";
    for (const book of BOOKS) {
      const done = bookProgress(progress.completed, book);
      const cover = document.createElement("button");
      cover.type = "button";
      cover.className = "tome";
      if (isBookComplete(progress.completed, book)) cover.classList.add("is-complete");
      cover.style.setProperty("--tint", book.tint);
      const mark = document.createElement("span");
      mark.className = "tome-mark";
      mark.innerHTML = sceneMarkup(book.id);
      const name = document.createElement("span");
      name.className = "tome-name";
      name.textContent = book.name;
      const meta = document.createElement("span");
      meta.className = "tome-meta";
      meta.textContent = `${done}/${book.levels.length}`;
      cover.append(mark, name, meta);
      cover.addEventListener("click", () => {
        showHome().then(() => {
          document.getElementById(`spread-${book.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });
      row.append(cover);
    }
    const plank = document.createElement("div");
    plank.className = "shelf-plank";
    const note = document.createElement("p");
    note.className = "hint";
    note.textContent = "Toca un lomo para abrir esa página del cuaderno.";
    body.append(row, plank, note);
    homeRoot.append(view);
    view.querySelector("#screen-back").addEventListener("click", () => showHome());
    enterHome();
  }

  function showGallery(pages) {
    clearCeremony();
    homeRoot.replaceChildren();
    const view = journalFrame("Álbum", "Páginas");
    const body = view.querySelector(".journal-body");
    const grid = document.createElement("div");
    grid.className = "album";
    grid.id = "album";
    if (!pages.length) {
      const empty = document.createElement("div");
      empty.className = "polaroid is-empty";
      const photo = document.createElement("span");
      photo.className = "polaroid-photo";
      const caption = document.createElement("p");
      caption.textContent = "Cuando termines una partida, la página se queda aquí.";
      empty.append(photo, caption);
      grid.append(empty);
    }
    for (const page of pages) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "polaroid";
      const img = document.createElement("img");
      img.src = page.image;
      img.alt = page.title || page.word;
      const caption = document.createElement("span");
      caption.textContent = page.title || page.word;
      button.append(img, caption);
      button.addEventListener("click", () => openViewer(page));
      grid.append(button);
    }
    body.append(grid);
    homeRoot.append(view);
    view.querySelector("#screen-back").addEventListener("click", () => showHome());
    enterHome();
  }

  function playCeremony(fiesta) {
    const node = homeRoot.querySelector(`[data-level="${fiesta.bookId}:${fiesta.index}"]`);
    node?.scrollIntoView({ block: "center" });
    const layer = document.createElement("div");
    layer.className = "ceremony";
    const stage = document.createElement("div");
    stage.className = "ceremony-stage";
    const bloom = document.createElement("div");
    bloom.className = "bloom";
    bloom.setAttribute("aria-hidden", "true");
    STICKER_COLORS.forEach((color, index) => {
      const dot = document.createElement("i");
      const angle = (index / STICKER_COLORS.length) * Math.PI * 2;
      dot.style.background = color;
      dot.style.setProperty("--x", `${Math.round(Math.cos(angle) * 118)}px`);
      dot.style.setProperty("--y", `${Math.round(Math.sin(angle) * 86)}px`);
      bloom.append(dot);
    });
    const card = document.createElement("div");
    card.className = "polaroid ceremony-card";
    const tape = document.createElement("span");
    tape.className = "tape";
    const src = fiesta.image || artSrc(fiesta.word);
    if (src) {
      const img = document.createElement("img");
      img.src = src;
      img.alt = "";
      card.append(tape, img);
    } else card.append(tape);
    const caption = document.createElement("p");
    caption.textContent = fiesta.word || "Listo";
    card.append(caption);
    const line = document.createElement("p");
    line.className = "ceremony-caption";
    line.textContent = "Quedó en el cuaderno";
    stage.append(bloom, card, line);
    layer.append(stage);
    homeRoot.append(layer);
    requestAnimationFrame(() => layer.classList.add("is-in"));

    let ran = false;
    const finish = () => {
      if (ran || !layer.isConnected) return;
      ran = true;
      const target = node?.getBoundingClientRect();
      const from = card.getBoundingClientRect();
      if (target && from.width) {
        const dx = target.left + target.width / 2 - (from.left + from.width / 2);
        const dy = target.top + target.height / 2 - (from.top + from.height / 2);
        const scale = Math.max(0.18, target.width / from.width);
        card.style.transition = "transform 0.65s cubic-bezier(0.2, 0.8, 0.2, 1)";
        card.style.transform = `translate(${dx}px, ${dy}px) rotate(0deg) scale(${scale})`;
      }
      layer.classList.add("is-leaving");
      ceremonyTimer = window.setTimeout(() => {
        layer.remove();
        const next = homeRoot.querySelector(`[data-level="${fiesta.bookId}:${fiesta.index + 1}"]`);
        const focus = next || node;
        focus?.scrollIntoView({ behavior: "smooth", block: "center" });
        next?.classList.add("is-arriving");
        const ink = focus?.closest(".spread")?.querySelector(".road-ink");
        const length = ink?.getTotalLength?.() || 0;
        if (ink && length) {
          ink.style.strokeDasharray = `${length}`;
          ink.style.strokeDashoffset = `${Math.min(length * 0.35, 90)}`;
          requestAnimationFrame(() => {
            ink.style.transition = "stroke-dashoffset 0.9s ease";
            ink.style.strokeDashoffset = "0";
          });
        }
        flushNote();
      }, 720);
    };
    ceremonyTimer = window.setTimeout(finish, 1150);
    layer.addEventListener("click", () => {
      if (ran) return;
      window.clearTimeout(ceremonyTimer);
      finish();
    });
  }

  function openViewer(page) {
    viewing = page;
    viewerImg.src = page.image;
    viewerImg.alt = page.title || page.word;
    viewerTitle.textContent = page.title || page.word;
    viewer.hidden = false;
    viewer.classList.add("is-in");
    viewerClose.focus();
  }

  function closeViewer() {
    viewer.hidden = true;
    viewer.classList.remove("is-in");
    viewing = null;
  }

  function openPlay(session) {
    destroyGame();
    closeNote();
    closeViewer();
    homeRoot.hidden = true;
    playRoot.hidden = false;
    playRoot.replaceChildren();
    game = createGame(playRoot, {
      words,
      grids,
      homeSeed,
      audio,
      session,
      unlocked: unlocks,
      onExit: (result) => {
        if (result?.ceremony && session.kind === "level") {
          queueCeremony({
            bookId: session.bookId,
            index: session.levelIndex,
            word: session.word,
            image: lastSolved?.image || "",
          });
          clearUrl();
          showHome();
          return;
        }
        if (result?.next && session.kind === "level") {
          const book = BOOKS.find((item) => item.id === session.bookId);
          if (book && session.levelIndex + 1 < book.levels.length) {
            openLevel(book, session.levelIndex + 1);
            return;
          }
        }
        flushNote();
        clearUrl();
        showHome();
      },
      onSolved: (info) => {
        if (info.kind === "level" && info.bookId) {
          progress = withLevel(progress, levelId(info.bookId, info.levelIndex));
        }
        if (info.kind === "daily" && info.dateKey) progress = withDaily(progress, info.dateKey);
        const fresh = freshRewards(progress, BOOKS, todayKey());
        progress = withSeen(progress, fresh.map((reward) => reward.id));
        progress = saveProgress(progress);
        refreshUnlocks();
        if (info.image) {
          const title = info.kind === "free" ? `Juego libre · ${info.word}` : info.title || info.word;
          savePage({
            id: `${Date.now()}-${info.kind}-${info.word}`,
            at: Date.now(),
            word: info.word,
            title,
            kind: info.kind,
            bookId: info.bookId || "",
            levelIndex: info.levelIndex,
            dateKey: info.dateKey || "",
            image: info.image,
          }).catch(() => {});
        }
        lastSolved = info;
        if (fresh.length) {
          const stats = statsOf(progress, BOOKS, todayKey());
          const upcoming = nextReward(progress, BOOKS, todayKey());
          const names = fresh.map((reward) => reward.name).join(" y ");
          const more = upcoming ? `${gapText(upcoming, stats)} para ${upcoming.name}.` : "Por ahora no falta nada más.";
          const payload = { title: `Desbloqueaste ${names}`, text: more, kicker: "Nuevo" };
          if (info.kind === "level") pendingNote = payload;
          else showNote(payload.title, payload.text, payload.kicker);
        }
        return { streak: streakEnding(progress.daily, todayKey()), dates: [...progress.daily] };
      },
      onNotice: (item) => showNote(item.title, item.text, "Cuaderno"),
    });
  }

  function openLevel(book, index) {
    const level = book.levels[index];
    openPlay({
      kind: "level",
      word: level.word,
      gridId: level.grid,
      seed: levelSeed(book.id, index),
      bookId: book.id,
      levelIndex: index,
      levelCount: book.levels.length,
      hasNext: index + 1 < book.levels.length,
      eyebrow: `${book.name} · ${index + 1}/${book.levels.length}`,
      galleryTitle: `${book.name} · ${level.word}`,
    });
  }

  function openDaily() {
    const spec = dailySpec(todayKey());
    openPlay({
      kind: "daily",
      word: spec.word,
      gridId: spec.grid,
      seed: spec.seed,
      dateKey: spec.dateKey,
      dates: [...progress.daily],
      streak: streakEnding(progress.daily, spec.dateKey),
      eyebrow: "Reto de hoy",
      galleryTitle: `Reto · ${spec.word}`,
    });
  }

  function openFree() {
    clearUrl();
    openPlay({ kind: "free", eyebrow: "Juego libre" });
  }

  async function showHome() {
    destroyGame();
    closeViewer();
    const fiesta = takeCeremony();
    const pages = await listPages().catch(() => []);
    renderMap(pages, fiesta);
    if (fiesta) playCeremony(fiesta);
    else flushNote();
  }

  noteClose.addEventListener("click", closeNote);
  note.addEventListener("click", (event) => {
    if (event.target === note) closeNote();
  });
  viewerClose.addEventListener("click", closeViewer);
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) closeViewer();
  });
  viewerShare.addEventListener("click", () => {
    if (viewing) shareImage(viewing).catch(() => {});
  });
  viewerDownload.addEventListener("click", () => {
    if (viewing?.image) downloadImage(viewing.image, `colorea-${viewing.word || "pagina"}.jpg`);
  });
  homeVolume.addEventListener("input", () => {
    applyHomeSettings({ volume: Number(homeVolume.value) / 100 });
    audio.unlock();
  });
  homeSettingsClose.addEventListener("click", () => {
    homeSettings.hidden = true;
    homeSettings.classList.remove("is-in");
  });
  homeSettings.addEventListener("click", (event) => {
    if (event.target === homeSettings) {
      homeSettings.hidden = true;
      homeSettings.classList.remove("is-in");
    }
  });
  root.addEventListener("pointerdown", () => audio.unlock());

  const params = new URLSearchParams(location.search);
  const deepLink = params.get("palabra") || params.get("semilla") || params.get("tamano") || params.get("modo");
  if (deepLink) openPlay({ kind: "free", eyebrow: "Juego libre" });
  else showHome();
}
