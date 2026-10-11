/**
 * Estantería, libros, reto del día y galería.
 * La partida sigue en createGame.
 */

import { createAudio } from "./audio.js";
import {
  BOOKS,
  bookProgress,
  isBookComplete,
  isLevelOpen,
  levelId,
  levelSeed,
} from "./books.js";
import { loadProgress, saveProgress, withDaily, withLevel, withSeen, withSolved, withTutorial, withTutorialDone } from "./campaign.js";
import { countdownLabel, dailySpec, flameMarkup, madridDateKey, streakEnding, streakLabel } from "./daily.js";
import { drawingFor, drawingMarkup } from "./drawings.js";
import { createGame } from "./game.js";
import { downloadImage, listPages, savePage, shareImage } from "./gallery.js";
import { gridById } from "./levels.js";
import { mascotMarkup, mountMascot } from "./mascot.js";
import { syncAchievements } from "./native/game-center.js";
import { publishWidget } from "./native/widget.js";
import { freshRewards, gapText, lockText, nextReward, openSets, statsOf } from "./rewards.js";
import { loadSettings, saveSettings } from "./settings.js";
import { mountSettingControls } from "./settings-panel.js";
import { applyDocumentPrefs } from "./theme.js";
import { TUTORIAL } from "./tutorial.js";

const GEAR = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 8.4a3.6 3.6 0 1 0 .1 7.2 3.6 3.6 0 0 0-.1-7.2Zm7.8 2.5-.8-.2a6.4 6.4 0 0 0-.5-1.3l.5-.7a1 1 0 0 0-.1-1.3l-.8-.8a1 1 0 0 0-1.3-.1l-.7.5a6.4 6.4 0 0 0-1.3-.5l-.2-.8a1 1 0 0 0-1-.8h-1.1a1 1 0 0 0-1 .8l-.2.8a6.4 6.4 0 0 0-1.3.5l-.7-.5a1 1 0 0 0-1.3.1l-.8.8a1 1 0 0 0-.1 1.3l.5.7c-.2.4-.4.8-.5 1.3l-.8.2a1 1 0 0 0-.8 1v1.1c0 .5.3.9.8 1l.8.2c.1.5.3.9.5 1.3l-.5.7a1 1 0 0 0 .1 1.3l.8.8a1 1 0 0 0 1.3.1l.7-.5c.4.2.8.4 1.3.5l.2.8a1 1 0 0 0 1 .8h1.1a1 1 0 0 0 1-.8l.2-.8c.5-.1.9-.3 1.3-.5l.7.5a1 1 0 0 0 1.3-.1l.8-.8a1 1 0 0 0 .1-1.3l-.5-.7c.2-.4.4-.8.5-1.3l.8-.2a1 1 0 0 0 .8-1v-1.1a1 1 0 0 0-.8-1Z"/></svg>`;

function clearUrl() {
  const url = new URL(location.href);
  if (!url.search) return;
  url.search = "";
  history.replaceState(null, "", url);
}

export function createShell(root, { words, grids, homeSeed }) {
  root.innerHTML = `
    <a class="skip" href="#contenido">Saltar al contenido</a>
    <div id="home-root"></div>
    <div id="play-root" class="play-host" hidden></div>
    <div id="note" class="note" hidden>
      <div class="note-card" role="dialog" aria-modal="true" aria-labelledby="note-title">
        <div id="note-mascot"></div>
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
        <p class="hint">Dentro pone el dibujo en la esquina. Al final, sale cuando terminas las palabras. El tema Auto sigue al teléfono.</p>
        <button type="button" id="replay-tutorial" class="stamp ghost">Ver el tutorial</button>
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
  const replayTutorial = root.querySelector("#replay-tutorial");
  const noteMascot = root.querySelector("#note-mascot");

  let settings = loadSettings();
  const audio = createAudio(settings);
  let progress = loadProgress();
  let game = null;
  let viewing = null;
  const unlocks = { palettes: [], brushes: [], text: {} };

  function todayKey() {
    return madridDateKey();
  }

  function refreshUnlocks() {
    const open = openSets(progress, BOOKS, todayKey());
    unlocks.palettes = open.palettes;
    unlocks.brushes = open.brushes;
    unlocks.text = lockText(progress, BOOKS, todayKey());
    if (!unlocks.palettes.includes(settings.palette)) settings = saveSettings({ ...settings, palette: "pastel" });
    if (!unlocks.brushes.includes(settings.brush)) settings = saveSettings({ ...settings, brush: "rotulador" });
    audio.apply(settings);
    applyDocumentPrefs(settings);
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
    applyDocumentPrefs(settings);
  }

  function syncNative() {
    const today = todayKey();
    publishWidget(progress, today);
    return syncAchievements(progress, BOOKS, today);
  }

  function showNote(title, text, kicker = "Nuevo") {
    noteKicker.textContent = kicker;
    noteTitle.textContent = title;
    noteCopy.textContent = text;
    mountMascot(noteMascot, kicker === "Logro" ? "hint" : "celebrate", "Lila celebra");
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

  function pointSkip(element) {
    for (const node of root.querySelectorAll("#contenido")) {
      if (node === element) continue;
      node.removeAttribute("id");
      if (node === playRoot) node.id = "play-root";
    }
    element.id = "contenido";
  }

  function enterHome() {
    homeRoot.hidden = false;
    const main = homeRoot.querySelector(".home");
    main?.setAttribute("role", "main");
    if (main) pointSkip(main);
    homeRoot.classList.remove("screen-in");
    void homeRoot.offsetWidth;
    homeRoot.classList.add("screen-in");
  }

  function latestShot(pages, book, index) {
    return pages.find((page) => page.kind === "level" && page.bookId === book.id && page.levelIndex === index) || null;
  }

  function renderHome(pages) {
    const today = todayKey();
    const streak = streakEnding(progress.daily, today);
    const todayDone = progress.daily.includes(today);
    const active = BOOKS.filter((book) => !isBookComplete(progress.completed, book));
    const finished = BOOKS.filter((book) => isBookComplete(progress.completed, book));

    homeRoot.replaceChildren();
    const view = document.createElement("div");
    view.className = "home";

    const header = document.createElement("header");
    header.className = "top home-banner";
    header.innerHTML = `
      <button type="button" id="home-gear" class="gear" aria-label="Ajustes">${GEAR}</button>
      <div class="banner-art">
        ${mascotMarkup("wave", "Lila saluda")}
        <div class="banner-copy">
          <p class="eyebrow">Tu cuaderno</p>
          <h1>Busca y colorea</h1>
          <p class="hero-lead">Pinta las letras. El dibujo cobra vida.</p>
        </div>
      </div>
    `;
    view.append(header);

    const daily = document.createElement("button");
    daily.type = "button";
    daily.id = "daily-open";
    daily.className = "daily-hero";
    daily.innerHTML = `
      <span class="daily-flame">${flameMarkup()}</span>
      <span class="daily-copy">
        <strong>Reto diario</strong>
        <span class="daily-streak">${streakLabel(streak, todayDone)}</span>
        <span class="daily-count">${todayDone ? "Hecho hoy" : countdownLabel()}</span>
      </span>
    `;
    daily.addEventListener("click", openDaily);

    const actions = document.createElement("div");
    actions.className = "home-actions";

    const gallery = document.createElement("button");
    gallery.type = "button";
    gallery.id = "gallery-open";
    gallery.className = "action-card";
    gallery.innerHTML = `<strong>Galería</strong><small>${pages.length ? `${pages.length} páginas` : "El álbum"}</small>`;
    gallery.addEventListener("click", () => showGallery());

    const free = document.createElement("button");
    free.type = "button";
    free.id = "free-open";
    free.className = "action-card";
    free.innerHTML = `<strong>Juego libre</strong><small>Palabra y tamaño</small>`;
    free.addEventListener("click", openFree);

    actions.append(gallery, free);
    view.append(daily);

    const story = active.filter((book) => !book.season);
    const season = active.filter((book) => book.season);

    function appendBooks(title, books, id) {
      if (!books.length && id !== "book-map") return;
      const heading = document.createElement("h2");
      heading.className = "section-title";
      heading.id = `${id}-title`;
      heading.textContent = title;
      view.append(heading);
      const map = document.createElement("div");
      map.className = "book-map";
      map.id = id;
      map.setAttribute("aria-labelledby", heading.id);
      if (!books.length) {
        const empty = document.createElement("p");
        empty.className = "hint";
        empty.textContent = "Todos los libros están en la estantería.";
        map.append(empty);
      }
      for (const book of books) {
        const done = bookProgress(progress.completed, book);
        const total = book.levels.length;
        const pct = Math.round((done / total) * 100);
        const card = document.createElement("button");
        card.type = "button";
        card.className = "book-card tome";
        card.style.setProperty("--tint", book.tint);
        const art = drawingMarkup(drawingFor(book.levels[0].word));
        card.innerHTML = `
          <span class="spine" aria-hidden="true"></span>
          <span class="tome-face">
            <span class="book-art">${art || `<span class="book-missing" aria-hidden="true">○</span>`}</span>
            <span class="book-name">${book.name}</span>
            <span class="book-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}" aria-label="${done} de ${total}">
              <span class="book-progress-fill" style="width:${pct}%"></span>
            </span>
            <span class="book-meta">${done} de ${total} · ${book.blurb}</span>
          </span>
        `;
        card.addEventListener("click", () => showBook(book, pages));
        map.append(card);
      }
      view.append(map);
    }

    appendBooks("Libros", story, "book-map");
    appendBooks("De temporada", season, "season-map");
    view.append(actions);

    const shelfTitle = document.createElement("h2");
    shelfTitle.className = "section-title";
    shelfTitle.textContent = "Estantería";
    view.append(shelfTitle);

    const shelf = document.createElement("div");
    shelf.className = "shelf";
    shelf.id = "shelf";
    if (!finished.length) {
      const empty = document.createElement("p");
      empty.className = "hint shelf-empty";
      empty.textContent = "Cuando termines un libro, su portada se queda aquí con lo que pintaste.";
      shelf.append(empty);
    }
    for (const book of finished) {
      const cover = document.createElement("button");
      cover.type = "button";
      cover.className = "cover";
      cover.style.setProperty("--tint", book.tint);
      const art = document.createElement("span");
      art.className = "cover-art";
      book.levels.slice(0, 4).forEach((level, index) => {
        const shot = latestShot(pages, book, index);
        if (shot?.image) {
          const img = document.createElement("img");
          img.src = shot.image;
          img.alt = `${book.name}, ${level.word} pintado`;
          art.append(img);
        } else {
          const holder = document.createElement("span");
          holder.className = "cover-line";
          holder.innerHTML = drawingMarkup(drawingFor(level.word));
          art.append(holder);
        }
      });
      const name = document.createElement("span");
      name.className = "cover-name";
      name.textContent = book.name;
      cover.append(art, name);
      cover.addEventListener("click", () => showBook(book, pages));
      shelf.append(cover);
    }
    view.append(shelf);
    homeRoot.append(view);
    view.querySelector("#home-gear").addEventListener("click", () => {
      audio.unlock();
      syncHomeSettings();
      homeSettings.hidden = false;
      homeSettings.classList.add("is-in");
      homeSettingsClose.focus();
    });
    enterHome();
  }

  function showBook(book, pages) {
    homeRoot.replaceChildren();
    const view = document.createElement("div");
    view.className = "home book-screen";
    const done = bookProgress(progress.completed, book);
    view.innerHTML = `
      <header class="top">
        <div class="eyebrow-row">
          <button type="button" class="back" id="book-back">Estantería</button>
          <p class="eyebrow">${done}/${book.levels.length}</p>
        </div>
        <h1>${book.name}</h1>
        <p class="hint">${book.blurb}</p>
      </header>
    `;
    const list = document.createElement("div");
    list.className = "level-path";
    list.id = "level-path";
    book.levels.forEach((level, index) => {
      const open = isLevelOpen(progress.completed, book.id, index);
      const finished = progress.completed.includes(levelId(book.id, index));
      const row = document.createElement("button");
      row.type = "button";
      row.className = "level-row";
      row.disabled = !open;
      if (finished) row.classList.add("is-done");
      if (!open) row.classList.add("is-locked");
      const grid = gridById(level.grid);
      const state = finished ? "Hecho" : open ? "Jugar" : "Cerrado";
      row.innerHTML = `
        <span class="level-n">${index + 1}</span>
        <span class="level-copy"><strong>${level.word}</strong><small>${grid.label}</small></span>
        <span class="level-state">${state}</span>
      `;
      row.addEventListener("click", () => {
        if (!open) return;
        openLevel(book, index);
      });
      list.append(row);
    });
    view.append(list);
    homeRoot.append(view);
    view.querySelector("#book-back").addEventListener("click", () => showHome());
    enterHome();
  }

  async function showGallery() {
    const pages = await listPages().catch(() => []);
    homeRoot.replaceChildren();
    const view = document.createElement("div");
    view.className = "home";
    view.innerHTML = `
      <header class="top">
        <div class="eyebrow-row">
          <button type="button" class="back" id="gallery-back">Estantería</button>
          <p class="eyebrow">Álbum</p>
        </div>
        <h1>Galería</h1>
      </header>
    `;
    const grid = document.createElement("div");
    grid.className = "album";
    grid.id = "album";
    if (!pages.length) {
      const empty = document.createElement("p");
      empty.className = "hint";
      empty.textContent = "Cuando termines una partida, el dibujo se queda aquí. Puedes abrirlo, compartirlo o descargarlo.";
      grid.append(empty);
    }
    for (const page of pages) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "album-card";
      const img = document.createElement("img");
      img.src = page.image;
      img.alt = page.title || page.word;
      const caption = document.createElement("span");
      caption.textContent = page.title || page.word;
      button.append(img, caption);
      button.addEventListener("click", () => openViewer(page));
      grid.append(button);
    }
    view.append(grid);
    homeRoot.append(view);
    view.querySelector("#gallery-back").addEventListener("click", () => showHome());
    enterHome();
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
    playRoot.setAttribute("role", "main");
    pointSkip(playRoot);
    playRoot.replaceChildren();
    game = createGame(playRoot, {
      words,
      grids,
      homeSeed,
      audio,
      session,
      unlocked: unlocks,
      onExit: (result) => {
        if (session.kind === "tutorial") progress = saveProgress(withTutorial(progress, true));
        if (result?.next && session.kind === "level") {
          const book = BOOKS.find((item) => item.id === session.bookId);
          if (book && session.levelIndex + 1 < book.levels.length) {
            openLevel(book, session.levelIndex + 1);
            return;
          }
        }
        clearUrl();
        showHome();
      },
      onSolved: async (info) => {
        if (info.kind === "tutorial") progress = withTutorialDone(progress);
        else progress = withSolved(progress);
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
          await savePage({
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
        const logros = syncNative();
        if (fresh.length) {
          const stats = statsOf(progress, BOOKS, todayKey());
          const upcoming = nextReward(progress, BOOKS, todayKey());
          const names = fresh.map((reward) => reward.name).join(" y ");
          const more = upcoming ? `${gapText(upcoming, stats)} para ${upcoming.name}.` : "Por ahora no falta nada más.";
          showNote(`Desbloqueaste ${names}`, more, "Nuevo");
        } else if (logros.length) {
          showNote(logros[0].title, logros[0].detail, "Logro");
        }
        return { streak: streakEnding(progress.daily, todayKey()), dates: [...progress.daily] };
      },
      onNotice: (item) => showNote(item.title, item.text, "Cuaderno"),
    });
  }

  function openTutorial() {
    openPlay({
      kind: "tutorial",
      word: TUTORIAL.word,
      gridId: "8",
      rows: TUTORIAL.rows,
      cols: TUTORIAL.cols,
      count: TUTORIAL.count,
      seed: TUTORIAL.seed,
      eyebrow: "Tu primera página",
      galleryTitle: "Tutorial · SOL",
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
    syncNative();
    const pages = await listPages().catch(() => []);
    renderHome(pages);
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
  replayTutorial.addEventListener("click", () => {
    homeSettings.hidden = true;
    homeSettings.classList.remove("is-in");
    openTutorial();
  });
  root.addEventListener("pointerdown", () => audio.unlock());

  const params = new URLSearchParams(location.search);
  if (params.get("tema") === "oscuro") settings = { ...settings, theme: "oscuro" };
  if (params.get("tema") === "claro") settings = { ...settings, theme: "claro" };
  applyDocumentPrefs(settings);
  const deepLink = params.get("palabra") || params.get("semilla") || params.get("tamano") || params.get("modo");
  const fresh = !progress.tutorial && progress.completed.length === 0 && progress.daily.length === 0;
  if (params.get("atajo") === "reto") openDaily();
  else if (params.get("atajo") === "libre" || deepLink) openFree();
  else if (params.get("tutorial") === "1" || (fresh && !deepLink)) openTutorial();
  else showHome();
}
