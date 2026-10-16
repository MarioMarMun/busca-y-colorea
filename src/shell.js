/**
 * Una sola experiencia: inicio, colección, paywall, pista y álbum.
 * La partida sigue en createGame.
 */

import { createAudio } from "./audio.js";
import { BOOKS, bookById, bookProgress, isBookComplete, levelId, levelSeed } from "./books.js";
import { loadProgress, saveProgress, withBestTime, withDaily, withLevel, withSeen, withStars } from "./campaign.js";
import {
  countdownLabel,
  dailySpec,
  flameMarkup,
  formatTime,
  longDate,
  madridDateKey,
  msUntilNextMadridDay,
  streakEnding,
  streakLabel,
  weekStrip,
} from "./daily.js";
import { chapterScene, pathDecor } from "./doodles.js";
import { dioramaMarkup, islandMarkup, trailMarkup } from "./diorama.js";
import { mountColored } from "./preview.js";
import { drawingFor } from "./drawings.js";
import { createGame } from "./game.js";
import { downloadImage, listPages, savePage, shareImage } from "./gallery.js";
import { nextStop, starsFor, starsOn, chapterOpen } from "./journey.js";
import { layoutChapter, nodeStatus, roadColor, stickerColor } from "./map.js";
import { loadPremium, planById, PLANS, purchasePlan, restorePurchases } from "./premium.js";
import { freshRewards, gapText, lockText, nextReward, openSets, statsOf } from "./rewards.js";
import { loadSettings, saveSettings } from "./settings.js";
import { mountSettingControls } from "./settings-panel.js";
import { TUTORIAL_ID, mountTutorial, tutorialPending } from "./tutorial.js";

const INK = "#2E2724";
const BUBBLE = ["#F4826C", "#F6B73C", "#6FCBAE", "#B69CE0", "#fffdf8", "#45B3C8", "#EC7AA6"];

const GEAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Z" fill="#fff" stroke="${INK}" stroke-width="1.7"/><path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.5-2-3.4-2.3.9a7.5 7.5 0 0 0-2.6-1.5L14 2.6h-4l-.5 2.4A7.5 7.5 0 0 0 6.9 6.5l-2.3-.9-2 3.4 2 1.5a7.6 7.6 0 0 0 0 3l-2 1.5 2 3.4 2.3-.9a7.5 7.5 0 0 0 2.6 1.5l.5 2.4h4l.5-2.4a7.5 7.5 0 0 0 2.6-1.5l2.3.9 2-3.4Z" fill="#FBE3B8" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.2" fill="#fff" stroke="${INK}" stroke-width="1.7"/></svg>`;
const ALBUM = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="12" height="14" rx="1.5" transform="rotate(-8 9 12)" fill="#CFEFE4" stroke="${INK}" stroke-width="1.6"/><rect x="8" y="4" width="12.5" height="15" rx="1.5" transform="rotate(6 14 12)" fill="#fff" stroke="${INK}" stroke-width="1.6"/><path d="M10 14.5l2.5-3 2 2 1.5-1.5 2 2.5" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round" transform="rotate(6 14 12)"/><circle cx="16.5" cy="8.3" r="1.3" fill="#F6B73C" stroke="${INK}" stroke-width="1.1"/></svg>`;
const BACK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const CHEV_R = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6l6 6-6 6" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const PLAY = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.7l-10-6.5A1 1 0 0 0 8 5.5Z" fill="#fff"/></svg>`;
const BULB = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.1V17h5v-1.1c0-.8.4-1.6 1.1-2.1A6 6 0 0 0 12 3Z" fill="#FFE29A" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.8 20h4.4M10.5 17v-3.2M13.5 17v-3.2" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/></svg>`;
const LOCK = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.6" fill="#F6D58A" stroke="${INK}" stroke-width="1.8"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="${INK}" stroke-width="1.8"/><circle cx="12" cy="15.4" r="1.4" fill="${INK}"/></svg>`;
const CLOSE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/></svg>`;
const STAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.6l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8Z" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
const BOOK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5C10 5 7 4.6 3.5 5v13c3.5-.4 6.5 0 8.5 1.5 2-1.5 5-1.9 8.5-1.5V5C17 4.6 14 5 12 6.5Z" fill="#CFEFE4" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 6.5v13" stroke="${INK}" stroke-width="1.6"/></svg>`;
const PAL = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0 0 18c1.4 0 2.1-.9 2.1-1.9 0-.6-.3-1-.6-1.4-.3-.4-.5-.8-.5-1.3 0-1 .8-1.7 1.8-1.7h2.1A4.1 4.1 0 0 0 21 10.6C21 6.4 17 3 12 3Z" fill="#fff" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="7.6" cy="11.4" r="1.6" fill="#F4826C"/><circle cx="10.2" cy="7.4" r="1.6" fill="#F6B73C"/><circle cx="14.8" cy="7.4" r="1.6" fill="#6FCBAE"/><circle cx="17.4" cy="11.2" r="1.6" fill="#B69CE0"/></svg>`;
const TV = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="12.5" rx="3" fill="#fff" stroke="${INK}" stroke-width="1.7"/><path d="M10.3 9.3v5.4l4.5-2.7Z" fill="${INK}"/><path d="M8.5 21h7" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/></svg>`;
const CROWN = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5l4 3.5 4-6 4 6 4-3.5-1.6 9.5H5.6Z" fill="#F6C55A" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="14.5" r="1.3" fill="#fff"/></svg>`;
const CHECK = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 8.2 6.4 11.4 12.8 4.6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function clearUrl() {
  const url = new URL(location.href);
  if (!url.search) return;
  url.search = "";
  history.replaceState(null, "", url);
}

function titleWord(word) {
  const text = String(word || "");
  if (!text) return "";
  return text.charAt(0) + text.slice(1).toLocaleLowerCase("es-ES");
}

function bubble(text, className = "") {
  const el = document.createElement("span");
  el.className = className ? `bub ${className}` : "bub";
  let index = 0;
  for (const ch of text) {
    const span = document.createElement("span");
    if (ch === " ") {
      span.textContent = "\u00a0";
      span.style.color = "transparent";
    } else {
      span.textContent = ch;
      span.style.color = BUBBLE[index % BUBBLE.length];
      index += 1;
    }
    el.append(span);
  }
  return el;
}

function starIcon(on) {
  const wrap = document.createElement("span");
  wrap.className = on ? "star on" : "star";
  wrap.innerHTML = STAR;
  wrap.querySelector("path").setAttribute("fill", on ? "#F6C55A" : "#EFE6D6");
  return wrap;
}

function iconButton(label, svg, className = "round-btn") {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.setAttribute("aria-label", label);
  button.innerHTML = svg;
  return button;
}

function weekPills(dates, today) {
  const strip = document.createElement("span");
  strip.className = "week-pills";
  strip.setAttribute("aria-hidden", "true");
  for (const day of weekStrip(dates, today)) {
    const pill = document.createElement("i");
    pill.className = ["day-pill", day.done ? "is-done" : "", day.today ? "is-today" : ""].filter(Boolean).join(" ");
    if (day.done) pill.innerHTML = CHECK;
    strip.append(pill);
  }
  return strip;
}

function artSrc(word) {
  const drawing = drawingFor(word);
  if (!drawing) return "";
  const base = import.meta.env?.BASE_URL ?? "./";
  return `${base}${drawing.image}`;
}

export function createShell(root, { words, grids, homeSeed }) {
  root.innerHTML = `
    <div id="home-root" class="is-fit"></div>
    <div id="play-root" hidden></div>
    <div id="paywall" class="sheet-layer" hidden></div>
    <div id="ceremony" class="sheet-layer" hidden></div>
    <div id="hint-gate" class="sheet-layer" hidden></div>
    <div id="ad-sim" class="sheet-layer" hidden></div>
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
        <p class="eyebrow">Ajustes</p>
        <h2 id="home-settings-title">Ajustes</h2>
        <div id="home-settings-body" class="settings-body"></div>
        <label class="setting-volume">
          <span>Volumen de la música</span>
          <input id="home-volume" type="range" min="0" max="100" step="1" />
        </label>
        <p class="hint">Dentro deja el dibujo en el tablero, en un sitio distinto según el nivel. Al final, sale cuando terminas las palabras.</p>
        <button type="button" id="home-settings-close" class="stamp">Listo</button>
      </div>
    </div>
  `;

  const homeRoot = root.querySelector("#home-root");
  const playRoot = root.querySelector("#play-root");
  const paywall = root.querySelector("#paywall");
  const ceremony = root.querySelector("#ceremony");
  const hintGate = root.querySelector("#hint-gate");
  const adSim = root.querySelector("#ad-sim");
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
  let premium = loadPremium();
  let game = null;
  let viewing = null;
  let liveSession = null;
  let pendingNote = null;
  let homeMode = "home";
  let chapterIndex = 0;
  let albumPage = 0;
  let albumPages = [];
  let selectedPlan = "yearly";
  let hintAfterPremium = false;
  let adTimer = 0;
  let adGrant = false;
  let dailyTimer = 0;
  let celeTimers = [];
  let coach = null;
  const unlocks = { palettes: [], brushes: [], text: {} };

  function todayKey() {
    return madridDateKey();
  }

  function refreshUnlocks() {
    const open = openSets(progress, BOOKS, todayKey(), premium);
    unlocks.palettes = open.palettes;
    unlocks.brushes = open.brushes;
    unlocks.text = lockText(progress, BOOKS, todayKey(), premium);
    if (!unlocks.palettes.includes(settings.palette)) settings = saveSettings({ ...settings, palette: "tropical" });
    if (!unlocks.brushes.includes(settings.brush)) settings = saveSettings({ ...settings, brush: "rotulador" });
    audio.apply(settings);
    game?.refreshUnlocks();
  }

  refreshUnlocks();

  const homeControls = mountSettingControls(root.querySelector("#home-settings-body"), {
    onChange: (partial) => applyHomeSettings(partial),
    onLocked: (text) => showNote("Todavía cerrado", text, "Colección"),
    onTutorial: () => {
      homeSettings.hidden = true;
      homeSettings.classList.remove("is-in");
      openLevel(BOOKS[0], 0, { tutorial: true });
    },
  });

  function syncHomeSettings() {
    homeControls.sync(settings, unlocks.brushes, unlocks.text);
    homeVolume.value = String(Math.round(settings.volume * 100));
  }

  function applyHomeSettings(partial) {
    settings = saveSettings({ ...settings, ...partial });
    refreshUnlocks();
    syncHomeSettings();
    game?.refreshUnlocks();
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

  function flushNote() {
    if (!pendingNote) return;
    const payload = pendingNote;
    pendingNote = null;
    showNote(payload.title, payload.text, payload.kicker);
  }

  function destroyGame() {
    endCoach();
    game?.destroy();
    game = null;
    liveSession = null;
    playRoot.hidden = true;
  }

  function enterHome() {
    homeRoot.hidden = false;
    homeRoot.scrollTop = 0;
    homeRoot.classList.remove("screen-in");
    void homeRoot.offsetWidth;
    homeRoot.classList.add("screen-in");
  }

  function place() {
    const stop = nextStop(progress.completed, BOOKS, premium);
    const book = bookById(stop.bookId) ?? BOOKS[0];
    const index = Math.min(stop.index, book.levels.length - 1);
    return { ...stop, book, index, level: book.levels[index] };
  }

  function openSettings() {
    audio.unlock();
    syncHomeSettings();
    homeSettings.hidden = false;
    homeSettings.classList.add("is-in");
    homeSettingsClose.focus();
  }

  function endCoach() {
    coach?.destroy();
    coach = null;
  }

  function startCoach() {
    endCoach();
    coach = mountTutorial(playRoot, {
      onDone: () => {
        coach = null;
        progress = saveProgress(withSeen(progress, [TUTORIAL_ID]));
      },
    });
  }

  function queueUnlocks() {
    if (pendingNote) return;
    if (progress.completed.length >= 1 && !progress.seen.includes("album")) {
      progress = saveProgress(withSeen(progress, ["album"]));
      pendingNote = {
        title: "El álbum",
        text: "Tu dibujo se queda aquí, para verlo cuando quieras.",
        kicker: "Nuevo",
      };
    }
  }

  const JOURNEY = [
    { id: "animales", x: 27 },
    { id: "mar", x: 74 },
    { id: "otono", x: 26 },
    { id: "navidad", x: 75 },
    { id: "huerto", x: 28, soon: "Huerto" },
    { id: "cielo", x: 73, soon: "Cielo" },
    { id: "bosque", x: 26, soon: "Bosque" },
    { id: "desierto", x: 75, soon: "Desierto" },
    { id: "montana", x: 28, soon: "Montaña" },
    { id: "selva", x: 73, soon: "Selva" },
    { id: "polo", x: 26, soon: "Polo" },
    { id: "espacio", x: 74, soon: "Espacio" },
    { id: "dulces", x: 28, soon: "Dulces" },
    { id: "castillo", x: 72, soon: "Castillo" },
    { id: "pradera", x: 30, soon: "Pradera" },
  ];

  function layoutJourney() {
    const step = 198;
    const padTop = 110;
    const padBottom = 200;
    const count = JOURNEY.length;
    const height = padTop + padBottom + step * (count - 1);
    const stops = JOURNEY.map((stop, index) => {
      const fromTop = count - 1 - index;
      return {
        ...stop,
        y: padTop + fromTop * step,
        far: fromTop < 5,
        mist: fromTop < 2,
      };
    });
    return { stops, height };
  }

  function channelX(stop) {
    return stop.x < 50 ? Math.min(47, stop.x + 16) : Math.max(53, stop.x - 16);
  }

  function journeyCurve(stops) {
    const first = channelX(stops[0]);
    let d = `M ${first} ${stops[0].y}`;
    for (let index = 1; index < stops.length; index += 1) {
      const previous = stops[index - 1];
      const next = stops[index];
      const ax = channelX(previous);
      const bx = channelX(next);
      const midY = (previous.y + next.y) / 2;
      const bow = [ -8, 10, -4, 7 ][index % 4];
      const midX = Math.min(62, Math.max(38, (ax + bx) / 2 + bow));
      d += ` C ${ax + bow * 0.3} ${previous.y + (midY - previous.y) * 0.35}, ${midX} ${previous.y + (midY - previous.y) * 0.2}, ${midX} ${midY}`;
      d += ` C ${midX} ${midY + (next.y - midY) * 0.25}, ${bx - bow * 0.2} ${midY + (next.y - midY) * 0.6}, ${bx} ${next.y}`;
    }
    return d;
  }

  function atlasRoad(stops, height) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "atlas-road");
    svg.setAttribute("viewBox", `0 0 100 ${height}`);
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    const d = journeyCurve(stops);
    const layers = [
      ["atlas-shadow", "46", "translate(0 16)"],
      ["atlas-lip", "36", ""],
      ["atlas-bed", "26", ""],
      ["atlas-fold", "9", "translate(-1.4 0)"],
      ["atlas-top", "2.2", ""],
      ["atlas-stone", "7", ""],
    ];
    for (const [className, width, transform] of layers) {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("class", className);
      path.setAttribute("d", d);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke-width", width);
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-linejoin", "round");
      path.setAttribute("vector-effect", "non-scaling-stroke");
      if (transform) path.setAttribute("transform", transform);
      svg.append(path);
    }
    return svg;
  }

  function stopMeta(stop, here) {
    const book = stop.soon ? null : bookById(stop.id);
    const locked = book ? !chapterOpen(book.id, premium) : false;
    const current = Boolean(book && here.book?.id === book.id);
    const done = book ? bookProgress(progress.completed, book) : 0;
    const stars = book ? starsFor(progress.completed, book, progress.stars) : 0;
    let label = stop.soon ? `${stop.soon}, pronto` : book.name;
    if (book && locked) label = `${book.name}, con Premium`;
    else if (book) label = `${book.name}, ${done} de ${book.levels.length}`;
    return {
      id: stop.id,
      name: book ? book.name : stop.soon,
      soon: Boolean(stop.soon),
      locked,
      current,
      meta: book ? `${done}/${book.levels.length} · ${stars}` : "Pronto",
      label,
      book,
    };
  }

  function openStop(stop) {
    audio.unlock();
    const book = stop.soon ? null : bookById(stop.id);
    const locked = book ? !chapterOpen(book.id, premium) : false;
    if (stop.soon) {
      showNote("Pronto", "Este mundo llega más adelante.", "Mapa");
      return;
    }
    if (locked) {
      openPaywall();
      return;
    }
    showChapter(BOOKS.findIndex((item) => item.id === book.id));
  }

  function flatSheet(stops, here) {
    const { height } = layoutJourney();
    const sheet = document.createElement("div");
    sheet.className = "atlas-sheet";
    sheet.style.height = `${height}px`;
    sheet.append(atlasRoad(stops, height));
    const meadow = ["tree", "flower", "pine", "flower", "tree", "bird"];
    const sky = ["cloud", "bird", "star", "cloud", "bird", "confetti"];
    const space = ["star", "planet", "cloud", "star", "confetti", "bird"];
    const count = Math.round(height / 78);
    for (let index = 0; index < count; index += 1) {
      const y = 36 + (index * (height - 90)) / count;
      const band = y / height;
      const kinds = band < 0.22 ? space : band < 0.55 ? sky : meadow;
      const kind = kinds[index % kinds.length];
      const bit = document.createElement("span");
      const flutter = kind === "bird" || kind === "star" || kind === "confetti" || kind === "cloud";
      bit.className = flutter ? "atlas-bit pop is-flutter" : "atlas-bit pop";
      const side = index % 2 === 0 ? 6 + (index % 3) * 4 : 82 + (index % 3) * 4;
      bit.style.left = `${side}%`;
      bit.style.top = `${y}px`;
      bit.style.width = kind === "star" || kind === "confetti" ? "28px" : kind === "cloud" ? "78px" : "48px";
      bit.style.setProperty("--stand", flutter ? "8deg" : "34deg");
      bit.style.setProperty("--z", "2");
      bit.style.setProperty("--d", `${(index % 7) * 0.4}s`);
      bit.innerHTML = trailMarkup(kind);
      bit.setAttribute("aria-hidden", "true");
      sheet.append(bit);
    }
    const fog = document.createElement("div");
    fog.className = "atlas-fog";
    fog.setAttribute("aria-hidden", "true");
    sheet.append(fog);
    stops.forEach((stop, index) => {
      const meta = stopMeta(stop, here);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "isle";
      if (meta.current) button.classList.add("is-here");
      if (meta.locked) button.classList.add("is-lock");
      if (stop.soon) button.classList.add("is-soon");
      if (stop.far) button.classList.add("is-far");
      if (stop.mist) button.classList.add("is-mist");
      button.style.left = `${stop.x}%`;
      button.style.top = `${stop.y}px`;
      button.style.zIndex = String(Math.round(stop.y) + (meta.current ? 40 : 0));
      button.style.animationDelay = `${index * 0.35}s`;
      const stage = document.createElement("span");
      stage.className = "isle-stage";
      stage.innerHTML = islandMarkup(stop.id);
      button.append(stage);
      if (meta.current && here.level) {
        const figure = document.createElement("span");
        figure.className = "isle-figure";
        mountColored(figure, here.level.word);
        button.append(figure);
      }
      const plate = document.createElement("span");
      plate.className = "isle-plate";
      const name = document.createElement("b");
      name.textContent = meta.name;
      plate.append(name);
      const note = document.createElement("small");
      if (meta.book) {
        note.append(starIcon(Number(meta.meta.split("·")[1]) > 0));
        const text = document.createElement("span");
        text.textContent = meta.meta;
        note.append(text);
      } else note.textContent = "Pronto";
      plate.append(note);
      button.append(plate);
      if (meta.locked || stop.soon) {
        const mark = document.createElement("i");
        mark.className = stop.soon ? "isle-flap" : "isle-lock";
        if (meta.locked) mark.innerHTML = LOCK;
        mark.setAttribute("aria-hidden", "true");
        button.append(mark);
      }
      button.setAttribute("aria-label", meta.label);
      button.addEventListener("click", () => openStop(stop));
      sheet.append(button);
    });
    return sheet;
  }

  function renderAtlas(here) {
    const { stops } = layoutJourney();
    const atlas = document.createElement("div");
    atlas.className = "atlas";
    atlas.setAttribute("role", "group");
    atlas.setAttribute("aria-label", "Mapa de mundos");
    const view = document.createElement("div");
    view.className = "atlas-view";
    atlas.append(view);
    const holder = document.createElement("span");
    holder.className = "inked-hold";
    if (here.level) mountColored(holder, here.level.word);
    atlas.append(holder);
    const nav = document.createElement("div");
    nav.className = "atlas-nav";
    stops.forEach((stop) => {
      const meta = stopMeta(stop, here);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "isle";
      if (meta.current) button.classList.add("is-here");
      if (meta.locked) button.classList.add("is-lock");
      if (stop.soon) button.classList.add("is-soon");
      button.setAttribute("aria-label", meta.label);
      button.addEventListener("click", () => openStop(stop));
      nav.append(button);
    });
    atlas.append(nav);
    const spec = stops.map((stop) => stopMeta(stop, here));
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("./world3d.js")
      .then((mod) => {
        if (!atlas.isConnected || !mod.webglOk()) throw new Error("nowebgl");
        mod.mountWorld(view, {
          stops: spec,
          reduced: calm,
          animal: holder.querySelector("canvas"),
          onPick: (id) => {
            const stop = stops.find((item) => item.id === id);
            if (stop) openStop(stop);
          },
        });
      })
      .catch(() => {
        if (!atlas.isConnected) return;
        atlas.classList.add("is-flat");
        view.replaceChildren(flatSheet(stops, here));
        settleAtlas(atlas);
      });
    return atlas;
  }

  function settleAtlas(atlas) {
    if (!atlas.classList.contains("is-flat")) return;
    const here = atlas.querySelector(".atlas-sheet .isle.is-here");
    const go = () => {
      if (!here || !atlas.clientHeight) {
        atlas.scrollTop = atlas.scrollHeight;
        return;
      }
      const top = here.offsetTop - atlas.clientHeight + here.offsetHeight + 16;
      atlas.scrollTop = Math.max(0, top);
    };
    go();
    requestAnimationFrame(go);
  }

  function renderHome() {
    const here = place();
    let { book, level, index } = here;
    if (here.kind === "done") {
      book = BOOKS[BOOKS.length - 1];
      index = book.levels.length - 1;
      level = book.levels[index];
    }
    const today = todayKey();
    const spec = dailySpec(today);
    const albumOpen = progress.completed.length >= 1;

    homeRoot.replaceChildren();
    const view = document.createElement("div");
    view.className = "desk flow";

    const header = document.createElement("header");
    header.className = "flow-hdr";
    const gear = iconButton("Ajustes", GEAR);
    gear.addEventListener("click", openSettings);
    const logo = bubble("Busca y colorea", "logo-bub");
    logo.setAttribute("role", "heading");
    logo.setAttribute("aria-level", "1");
    if (albumOpen) {
      const album = iconButton("Álbum", ALBUM);
      album.addEventListener("click", () => showAlbum());
      header.append(gear, logo, album);
    } else {
      const ghost = document.createElement("span");
      ghost.className = "round-btn is-ghost";
      ghost.setAttribute("aria-hidden", "true");
      header.append(gear, logo, ghost);
    }

    const atlas = renderAtlas({ ...here, book, level, index });

    const play = document.createElement("button");
    play.type = "button";
    play.className = "flow-play";
    const playIcon = document.createElement("span");
    playIcon.className = "play-disc";
    playIcon.innerHTML = PLAY;
    const playText = document.createElement("span");
    playText.className = "play-copy";
    const playName = document.createElement("b");
    playName.textContent = "Jugar";
    const playSub = document.createElement("small");
    if (here.kind === "paywall") playSub.textContent = `${book.name} · Premium`;
    else if (here.kind === "done") playSub.textContent = "Todas las colecciones";
    else playSub.textContent = `Nivel ${index + 1} · ${book.name}`;
    playText.append(playName, playSub);
    play.append(playIcon, playText);
    play.addEventListener("click", () => {
      audio.unlock();
      if (here.kind === "paywall") openPaywall();
      else if (here.kind === "done") showChapter(BOOKS.length - 1);
      else openLevel(book, index);
    });

    const dailyDone = progress.daily.includes(today);
    const dailyStreak = streakEnding(progress.daily, today);
    const dailyArt = artSrc(spec.word) || artSrc("GATO");
    const daily = document.createElement("button");
    daily.type = "button";
    daily.className = dailyDone ? "sheet flow-daily is-done" : "sheet flow-daily";
    daily.setAttribute("aria-label", dailyDone ? "Reto de hoy, hecho" : "Jugar el reto de hoy");
    const main = document.createElement("span");
    main.className = "daily-main";
    const artBox = document.createElement("span");
    artBox.className = "daily-art";
    if (dailyArt) {
      const img = document.createElement("img");
      img.src = dailyArt;
      img.alt = "";
      img.draggable = false;
      artBox.append(img);
    }
    const dailyCopy = document.createElement("span");
    dailyCopy.className = "daily-copy";
    const dailyKick = document.createElement("span");
    dailyKick.className = "kick kick-coral";
    dailyKick.textContent = "Reto de hoy";
    const dailyDate = document.createElement("span");
    dailyDate.className = "daily-date";
    dailyDate.textContent = titleWord(spec.word);
    const dailyMeta = document.createElement("span");
    dailyMeta.className = "daily-meta";
    const chip = document.createElement("span");
    chip.className = dailyDone ? "free-chip is-done" : "free-chip";
    chip.textContent = dailyDone ? "Hecho" : "Gratis";
    const when = document.createElement("span");
    when.className = "daily-when";
    when.textContent = longDate(today);
    dailyMeta.append(chip, when);
    const streak = document.createElement("span");
    streak.className = "daily-streak";
    streak.innerHTML = flameMarkup();
    const streakText = document.createElement("span");
    streakText.textContent = streakLabel(dailyStreak, dailyDone);
    streak.append(streakText);
    const clock = document.createElement("span");
    clock.className = "daily-clock";
    clock.dataset.countdown = "1";
    clock.textContent = countdownLabel(msUntilNextMadridDay());
    dailyCopy.append(dailyKick, dailyDate, dailyMeta, streak, clock);
    main.append(artBox, dailyCopy);
    const week = weekPills(progress.daily, today);
    const go = document.createElement("span");
    go.className = "daily-go";
    go.innerHTML = CHEV_R;
    const top = document.createElement("span");
    top.className = "daily-top";
    top.append(main, go);
    daily.append(top, week);
    daily.addEventListener("click", () => {
      audio.unlock();
      showDaily();
    });

    view.append(header, atlas, play, daily);
    homeRoot.append(view);
    settleAtlas(atlas);
    armDailyClock();
    enterHome();
  }

  function chapterNodes(book, layout, board) {
    const lockedBook = !chapterOpen(book.id, premium);
    const primary = { bookId: book.id, index: -1 };
    for (let index = 0; index < book.levels.length; index += 1) {
      if (
        !progress.completed.includes(levelId(book.id, index)) &&
        chapterOpen(book.id, premium)
      ) {
        const open = nodeStatus(progress.completed, book, index, null) !== "locked";
        if (open) {
          primary.index = index;
          break;
        }
      }
    }
    book.levels.forEach((level, index) => {
      const spot = layout.nodes[index];
      const natural = nodeStatus(progress.completed, book, index, primary.index === index ? primary : null);
      const status = lockedBook ? "locked" : natural;
      const button = document.createElement("button");
      button.type = "button";
      button.className = `lvl is-${status}`;
      button.style.left = `${spot.x}%`;
      button.style.top = `${spot.y}%`;
      button.style.setProperty("--node", status === "done" ? stickerColor(index) : "#F4826C");
      const playable = !lockedBook && status !== "locked";
      button.disabled = !lockedBook && status === "locked";
      const state = lockedBook ? "con Premium" : status === "done" ? "hecha" : status === "locked" ? "cerrada" : "jugar";
      button.setAttribute("aria-label", `${titleWord(level.word)}, nivel ${index + 1}, ${state}`);
      if (status === "current") {
        const here = document.createElement("span");
        here.className = "lvl-here";
        here.textContent = "¡Aquí!";
        button.append(here);
      }
      const disc = document.createElement("span");
      disc.className = "lvl-disc";
      disc.textContent = String(index + 1);
      button.append(disc);
      if (status === "done" || status === "current") {
        const earned = status === "done"
          ? starsOn(progress.stars, levelId(book.id, index), progress.completed)
          : 0;
        const row = document.createElement("span");
        row.className = "lvl-stars";
        row.setAttribute("aria-label", earned === 1 ? "1 estrella" : `${earned} estrellas`);
        for (let star = 0; star < 3; star += 1) row.append(starIcon(star < earned));
        button.append(row);
      }
      const name = document.createElement("span");
      name.className = "lvl-name";
      name.textContent = titleWord(level.word);
      button.append(name);
      button.addEventListener("click", () => {
        audio.unlock();
        if (lockedBook) {
          openPaywall();
          return;
        }
        if (!playable) return;
        openLevel(book, index);
      });
      board.append(button);
    });
  }

  function placeScene(board, bookId, layout) {
    const layer = document.createElement("div");
    layer.className = "chapter-scene";
    layer.innerHTML = chapterScene(bookId);
    layer.setAttribute("aria-hidden", "true");
    board.append(layer);
    const gl = document.createElement("canvas");
    gl.className = "path-gl";
    gl.setAttribute("aria-hidden", "true");
    board.append(gl);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wide = window.matchMedia("(min-width: 700px)").matches;
    const shown = wide ? board.classList.contains("is-tablet") : board.classList.contains("is-phone");
    if (!shown) return;
    import("./world3d.js")
      .then((mod) => {
        if (!board.isConnected || !mod.webglOk()) return;
        mod.mountInterior(gl, { bookId, nodes: layout?.nodes || [], reduced: calm });
        board.classList.add("has-gl");
      })
      .catch(() => {});
    const edge = {
      animales: ["tree", "flower", "pine", "flower"],
      mar: ["cloud", "palm", "bird", "flower"],
      otono: ["tree", "flower", "pine", "confetti"],
      navidad: ["pine", "star", "pine", "cloud"],
    }[bookId] || ["tree", "flower", "cloud", "star"];
    [
      { x: 5, y: 14, w: 64 },
      { x: 95, y: 18, w: 58 },
      { x: 7, y: 86, w: 52 },
      { x: 93, y: 80, w: 56 },
    ].forEach((spot, index) => {
      const el = document.createElement("span");
      el.className = "scene-bit drift chapter-pop";
      el.style.left = `${spot.x}%`;
      el.style.top = `${spot.y}%`;
      el.style.setProperty("--bit", `${spot.w}px`);
      el.style.animationDelay = `${index * 0.4}s`;
      el.innerHTML = trailMarkup(edge[index]);
      el.setAttribute("aria-hidden", "true");
      board.append(el);
    });
  }

  function placeDecor(board, bookId, columns) {
    for (const bit of pathDecor(bookId, columns)) {
      const el = document.createElement("span");
      el.className = "scene-bit drift";
      el.style.left = `${bit.x}%`;
      el.style.top = `${bit.y}%`;
      el.style.animationDelay = `${bit.delay || 0}s`;
      if (bit.size) el.style.setProperty("--bit", `${bit.size}px`);
      el.innerHTML = bit.markup;
      el.setAttribute("aria-hidden", "true");
      board.append(el);
    }
  }

  function pathSvg(layout, bookId) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "chapter-road");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    svg.style.setProperty("--road", roadColor(bookId));
    const layers = [
      ["road-shadow", "34", "translate(0 2)"],
      ["road-lip", "26", ""],
      ["road-bed", "18", ""],
      ["road-crease", "2.4", ""],
      ["road-dash", "2.4", ""],
      ["road-stone", "11", ""],
    ];
    for (const [className, width, transform] of layers) {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("class", className);
      path.setAttribute("d", layout.road);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke-width", width);
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-linejoin", "round");
      path.setAttribute("vector-effect", "non-scaling-stroke");
      path.setAttribute("pathLength", "100");
      if (transform) path.setAttribute("transform", transform);
      svg.append(path);
    }
    return svg;
  }

  function renderPeek(index) {
    const next = BOOKS[index + 1];
    if (!next) {
      const end = document.createElement("p");
      end.className = "fold is-end";
      end.textContent = "Fin del camino";
      return end;
    }
    const ready = isBookComplete(progress.completed, BOOKS[index]);
    const open = ready && chapterOpen(next.id, premium);
    const premiumLock = ready && !chapterOpen(next.id, premium);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "fold";
    if (premiumLock) button.classList.add("is-lock");
    if (!ready) button.classList.add("is-soon");
    button.disabled = !ready;
    const state = premiumLock ? "con Premium" : ready ? "seguir" : "se abre al terminar esta colección";
    button.setAttribute("aria-label", `${next.name}, ${state}`);
    const sheet = document.createElement("span");
    sheet.className = "fold-sheet";
    const mini = document.createElement("span");
    mini.className = "fold-dio";
    mini.innerHTML = dioramaMarkup(next.id);
    const label = document.createElement("span");
    label.className = "fold-name";
    label.textContent = next.name;
    sheet.append(mini, label);
    if (premiumLock) {
      const lock = document.createElement("i");
      lock.className = "fold-lock";
      lock.innerHTML = LOCK;
      sheet.append(lock);
    }
    button.append(sheet);
    button.addEventListener("click", () => {
      audio.unlock();
      if (premiumLock) openPaywall();
      else if (open) showChapter(index + 1);
    });
    return button;
  }

  function renderChapter(index) {
    chapterIndex = Math.max(0, Math.min(BOOKS.length - 1, index));
    const book = BOOKS[chapterIndex];
    const done = bookProgress(progress.completed, book);
    const stars = starsFor(progress.completed, book, progress.stars);
    const maxStars = book.levels.length * 3;
    const phone = layoutChapter(book.levels.length, 3, book.id);
    const tablet = layoutChapter(book.levels.length, 4, book.id);

    homeRoot.replaceChildren();
    const view = document.createElement("div");
    view.className = "desk flow";

    const header = document.createElement("header");
    header.className = "flow-hdr";
    const back = iconButton("Inicio", BACK);
    back.addEventListener("click", () => showHome());
    const heading = document.createElement("div");
    heading.className = "flow-heading";
    const kick = document.createElement("p");
    kick.className = "kick on-wood";
    kick.textContent = `Colección ${chapterIndex + 1} de ${BOOKS.length}`;
    const name = document.createElement("h1");
    name.className = "flow-name";
    name.textContent = book.name;
    heading.append(kick, name);
    const badge = document.createElement("div");
    badge.className = "star-badge";
    badge.append(starIcon(stars > 0));
    badge.title = "Una por terminar, otra sin pista y otra si cada letra queda llena.";
    const badgeNum = document.createElement("b");
    badgeNum.textContent = String(stars);
    badge.append(badgeNum);
    header.append(back, heading, badge);

    const paper = document.createElement("div");
    paper.className = "sheet flow-chapter paper-page";
    paper.dataset.book = book.id;
    const phoneBoard = document.createElement("div");
    phoneBoard.className = "chapter-board is-phone";
    placeScene(phoneBoard, book.id, phone);
    phoneBoard.append(pathSvg(phone, book.id));
    placeDecor(phoneBoard, book.id, 3);
    chapterNodes(book, phone, phoneBoard);
    const tabletBoard = document.createElement("div");
    tabletBoard.className = "chapter-board is-tablet";
    placeScene(tabletBoard, book.id, tablet);
    tabletBoard.append(pathSvg(tablet, book.id));
    placeDecor(tabletBoard, book.id, 4);
    chapterNodes(book, tablet, tabletBoard);
    const foot = document.createElement("div");
    foot.className = "chapter-foot";
    const footDone = document.createElement("span");
    footDone.textContent = `${done} de ${book.levels.length} completados`;
    const footStars = document.createElement("span");
    footStars.append(document.createTextNode(`${stars} / ${maxStars} `));
    footStars.append(starIcon(true));
    foot.append(footDone, footStars);
    paper.append(phoneBoard, tabletBoard, foot);

    const peek = renderPeek(chapterIndex);

    view.append(header, paper, peek);
    homeRoot.append(view);
    enterHome();
  }

  function albumPageSize() {
    return window.matchMedia("(min-width: 700px)").matches ? 9 : 6;
  }

  function renderAlbum(pages) {
    albumPages = pages;
    const size = albumPageSize();
    const pageCount = Math.max(1, Math.ceil(pages.length / size) || 1);
    albumPage = Math.max(0, Math.min(albumPage, pageCount - 1));
    const slice = pages.slice(albumPage * size, albumPage * size + size);

    homeRoot.replaceChildren();
    const view = document.createElement("div");
    view.className = "desk flow";
    const header = document.createElement("header");
    header.className = "flow-hdr";
    const back = iconButton("Inicio", BACK);
    back.addEventListener("click", () => showHome());
    const heading = document.createElement("div");
    heading.className = "flow-heading";
    const kick = document.createElement("p");
    kick.className = "kick on-wood";
    kick.textContent = pages.length ? `${pages.length} dibujos` : "Todavía vacío";
    const name = document.createElement("h1");
    name.className = "flow-name";
    name.textContent = "Mi álbum";
    heading.append(kick, name);
    const mark = document.createElement("div");
    mark.className = "round-btn";
    mark.setAttribute("aria-hidden", "true");
    mark.innerHTML = ALBUM;
    header.append(back, heading, mark);

    const paper = document.createElement("div");
    paper.className = "sheet flow-album";
    const grid = document.createElement("div");
    grid.className = "polaroid-grid";
    if (!pages.length) {
      const empty = document.createElement("div");
      empty.className = "polaroid is-empty";
      const photo = document.createElement("span");
      photo.className = "polaroid-photo";
      const src = artSrc("GATO");
      if (src) {
        const img = document.createElement("img");
        img.src = src;
        img.alt = "";
        photo.append(img);
      }
      const caption = document.createElement("b");
      caption.textContent = "Tu primer dibujo";
      const small = document.createElement("small");
      small.textContent = "Termina un nivel";
      empty.append(photo, caption, small);
      grid.append(empty);
      const line = document.createElement("p");
      line.className = "album-empty";
      line.textContent = "Cuando termines un nivel, la página se queda aquí.";
      paper.append(grid, line);
    } else {
      slice.forEach((page, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "polaroid";
        button.style.setProperty("--tilt", `${[-2, 1.6, -1.2, 2, -1.8, 1.1][index % 6]}deg`);
        const photo = document.createElement("span");
        photo.className = "polaroid-photo";
        const img = document.createElement("img");
        img.src = page.image;
        img.alt = "";
        photo.append(img);
        const caption = document.createElement("b");
        caption.textContent = titleWord(page.word) || page.title || "Dibujo";
        const small = document.createElement("small");
        const stored =
          page.kind === "level"
            ? starsOn(progress.stars, levelId(page.bookId, page.levelIndex), progress.completed) || page.stars || 1
            : 0;
        small.textContent =
          page.kind === "level" ? (stored === 1 ? "1 estrella" : `${stored} estrellas`) : page.title || "Reto";
        button.append(photo, caption, small);
        button.addEventListener("click", () => openViewer(page));
        grid.append(button);
      });
      paper.append(grid);
      if (pageCount > 1) {
        const dots = document.createElement("div");
        dots.className = "album-dots";
        for (let dot = 0; dot < pageCount; dot += 1) {
          const button = document.createElement("button");
          button.type = "button";
          button.className = dot === albumPage ? "on" : "";
          button.setAttribute("aria-label", `Página ${dot + 1}`);
          button.addEventListener("click", () => {
            albumPage = dot;
            renderAlbum(albumPages);
          });
          dots.append(button);
        }
        paper.append(dots);
      }
    }
    view.append(header, paper);
    homeRoot.append(view);
    enterHome();
  }

  function closePaywall() {
    paywall.hidden = true;
    paywall.replaceChildren();
    hintAfterPremium = false;
  }

  function openPaywall(options = {}) {
    hintAfterPremium = Boolean(options.hint);
    audio.unlock();
    paywall.replaceChildren();
    const card = document.createElement("div");
    card.className = "sheet pay-card";
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "true");
    card.setAttribute("aria-labelledby", "pay-title");
    const tape = document.createElement("i");
    tape.className = "tape tape-mid";
    const close = iconButton("Cerrar", CLOSE, "round-btn pay-close");
    close.addEventListener("click", () => {
      hintAfterPremium = false;
      closePaywall();
    });
    const hero = document.createElement("div");
    const lockedWorld = place();
    const worldId = lockedWorld.kind === "paywall" ? lockedWorld.book.id : "mar";
    hero.className = "pay-hero dio";
    hero.dataset.world = worldId;
    hero.innerHTML = dioramaMarkup(worldId);
    const stand = document.createElement("div");
    stand.className = "standee";
    const src = artSrc(lockedWorld.level?.word || "PEZ");
    if (src) {
      const img = document.createElement("img");
      img.src = src;
      img.alt = "";
      img.draggable = false;
      stand.append(img);
    }
    const lock = document.createElement("span");
    lock.className = "paper-lock";
    lock.innerHTML = LOCK;
    stand.append(lock);
    hero.append(stand);
    const title = bubble("Premium", "pay-bub");
    title.id = "pay-title";
    const sub = document.createElement("p");
    sub.className = "pay-sub";
    sub.textContent = "Todas las colecciones, sin anuncios";
    const list = document.createElement("ul");
    list.className = "pay-benefits";
    for (const [icon, name, detail] of [
      [BOOK, "Todas las colecciones", "Mar, Otoño y Navidad"],
      [PAL, "Todas las paletas", "Tropical, Pastel, Neón y más"],
      [BULB, "Pistas sin anuncios", "Pide ayuda cuando quieras"],
    ]) {
      const item = document.createElement("li");
      const mark = document.createElement("span");
      mark.className = "pay-icon";
      mark.innerHTML = icon;
      const copy = document.createElement("span");
      const strong = document.createElement("b");
      strong.textContent = name;
      const small = document.createElement("small");
      small.textContent = detail;
      copy.append(strong, small);
      item.append(mark, copy);
      list.append(item);
    }
    const plans = document.createElement("div");
    plans.className = "pay-plans";
    const planButtons = [];
    function paintPlans() {
      for (const button of planButtons) {
        const on = button.dataset.plan === selectedPlan;
        button.classList.toggle("on", on);
        button.setAttribute("aria-checked", on ? "true" : "false");
      }
      const plan = planById(selectedPlan);
      cta.textContent = plan.trial ? "Probar 7 días gratis" : "Elegir mensual";
    }
    for (const plan of PLANS) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "plan";
      button.dataset.plan = plan.id;
      button.setAttribute("role", "radio");
      if (plan.badge) {
        const badge = document.createElement("span");
        badge.className = "plan-badge";
        badge.textContent = plan.badge;
        button.append(badge);
      }
      const radio = document.createElement("span");
      radio.className = "plan-radio";
      radio.innerHTML = "<i></i>";
      const label = document.createElement("span");
      label.className = "plan-name";
      const strong = document.createElement("b");
      strong.textContent = plan.name;
      const small = document.createElement("small");
      small.textContent = plan.detail;
      label.append(strong, small);
      const price = document.createElement("span");
      price.className = "plan-price";
      const amount = document.createElement("b");
      amount.textContent = plan.perMonth;
      const unit = document.createElement("small");
      unit.textContent = `${plan.perMonthNote}*`;
      price.append(amount, unit);
      button.append(radio, label, price);
      button.addEventListener("click", () => {
        selectedPlan = plan.id;
        paintPlans();
      });
      plans.append(button);
      planButtons.push(button);
    }
    const cta = document.createElement("button");
    cta.type = "button";
    cta.className = "flow-play pay-cta";
    cta.addEventListener("click", async () => {
      cta.disabled = true;
      const result = await purchasePlan(selectedPlan);
      cta.disabled = false;
      if (!result.ok) return;
      premium = true;
      refreshUnlocks();
      if (liveSession) liveSession.hints = "open";
      const grantHint = hintAfterPremium;
      closePaywall();
      closeHint();
      if (grantHint) game?.showHint();
      else if (playRoot.hidden) {
        if (homeMode === "chapter") renderChapter(chapterIndex);
        else if (homeMode === "album") renderAlbum(albumPages);
        else renderHome();
      }
    });
    const fine = document.createElement("p");
    fine.className = "pay-fine";
    fine.textContent = "Cancela cuando quieras. *Precios de ejemplo. Todavía no hay cobro.";
    const links = document.createElement("div");
    links.className = "pay-links";
    const restore = document.createElement("button");
    restore.type = "button";
    restore.textContent = "Restaurar compras";
    restore.addEventListener("click", async () => {
      const result = await restorePurchases();
      if (!result.premium) {
        showNote("Restaurar compras", "No hay compras que restaurar en este dispositivo.", "Premium");
        return;
      }
      premium = true;
      refreshUnlocks();
      if (liveSession) liveSession.hints = "open";
      showNote("Premium", "Premium ya está en este dispositivo.", "Premium");
      if (playRoot.hidden && homeMode === "chapter") renderChapter(chapterIndex);
      else if (playRoot.hidden && homeMode === "home") renderHome();
    });
    const terms = document.createElement("button");
    terms.type = "button";
    terms.textContent = "Términos";
    terms.addEventListener("click", () => {
      showNote("Términos", "Los términos se publicarán cuando la tienda esté conectada.", "Premium");
    });
    const privacy = document.createElement("button");
    privacy.type = "button";
    privacy.textContent = "Privacidad";
    privacy.addEventListener("click", () => {
      showNote("Privacidad", "La partida se guarda solo en este dispositivo. No hay cuenta.", "Premium");
    });
    links.append(restore, terms, privacy);
    card.append(tape, close, hero, title, sub, list, plans, cta, fine, links);
    paywall.append(card);
    paywall.hidden = false;
    paintPlans();
    close.focus();
  }

  function closeHint() {
    hintGate.hidden = true;
    hintGate.replaceChildren();
  }

  function openHintSheet() {
    if (!liveSession || premium) {
      game?.showHint();
      return;
    }
    hintAfterPremium = false;
    hintGate.replaceChildren();
    const card = document.createElement("div");
    card.className = "sheet hint-card";
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "true");
    card.setAttribute("aria-labelledby", "hint-title");
    const tape = document.createElement("i");
    tape.className = "tape tape-mid";
    const close = iconButton("Cerrar", CLOSE, "round-btn pay-close");
    close.addEventListener("click", () => closeHint());
    const bulb = document.createElement("div");
    bulb.className = "hint-bulb";
    bulb.innerHTML = BULB;
    const title = document.createElement("h2");
    title.id = "hint-title";
    title.textContent = "¿Una pista?";
    const copy = document.createElement("p");
    copy.textContent = `Te mostramos dónde empieza la siguiente palabra «${liveSession.word}».`;
    const ad = document.createElement("button");
    ad.type = "button";
    ad.className = "flow-play hint-ad";
    const tv = document.createElement("span");
    tv.className = "hint-tv";
    tv.innerHTML = TV;
    const adLabel = document.createElement("span");
    adLabel.textContent = "Ver un anuncio para obtener una pista";
    ad.append(tv, adLabel);
    ad.addEventListener("click", () => startAd());
    const or = document.createElement("p");
    or.className = "hint-or";
    or.textContent = "o";
    const prem = document.createElement("button");
    prem.type = "button";
    prem.className = "hint-prem";
    const crown = document.createElement("span");
    crown.innerHTML = CROWN;
    const premCopy = document.createElement("span");
    const premName = document.createElement("b");
    premName.textContent = "Hazte Premium";
    const premSmall = document.createElement("small");
    premSmall.textContent = "Pistas sin anuncios y todas las colecciones";
    premCopy.append(premName, premSmall);
    prem.append(crown, premCopy);
    prem.addEventListener("click", () => {
      closeHint();
      openPaywall({ hint: true });
    });
    const fine = document.createElement("p");
    fine.className = "pay-fine";
    fine.textContent = "El anuncio es opcional. No hay más anuncios en el juego.";
    card.append(tape, close, bulb, title, copy, ad, or, prem, fine);
    hintGate.append(card);
    hintGate.hidden = false;
    close.focus();
  }

  function finishAd(grant) {
    window.clearTimeout(adTimer);
    adTimer = 0;
    adSim.hidden = true;
    adSim.replaceChildren();
    if (grant && adGrant) game?.showHint();
    adGrant = false;
  }

  function startAd() {
    closeHint();
    adGrant = true;
    adSim.replaceChildren();
    const card = document.createElement("div");
    card.className = "sheet ad-card";
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "true");
    card.setAttribute("aria-labelledby", "ad-title");
    const kick = document.createElement("p");
    kick.className = "kick";
    kick.textContent = "Anuncio de ejemplo";
    const title = document.createElement("h2");
    title.id = "ad-title";
    title.textContent = "Un momento";
    const copy = document.createElement("p");
    copy.textContent = "Esto simula un anuncio voluntario. No hay un anuncio de verdad.";
    const bar = document.createElement("span");
    bar.className = "ad-bar";
    const fill = document.createElement("i");
    bar.append(fill);
    const close = document.createElement("button");
    close.type = "button";
    close.className = "stamp ghost";
    close.textContent = "Cerrar";
    close.addEventListener("click", () => finishAd(false));
    card.append(kick, title, copy, bar, close);
    adSim.append(card);
    adSim.hidden = false;
    requestAnimationFrame(() => fill.classList.add("is-run"));
    adTimer = window.setTimeout(() => finishAd(true), 2200);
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
    closePaywall();
    closeHint();
    stopDailyClock();
    clearCeleTimers();
    ceremony.hidden = true;
    homeRoot.hidden = true;
    playRoot.hidden = false;
    playRoot.replaceChildren();
    liveSession = { ...session, hints: premium || session.kind === "free" ? "open" : "gated" };
    game = createGame(playRoot, {
      words,
      grids,
      homeSeed,
      audio,
      session: liveSession,
      unlocked: unlocks,
      onHintGate: () => openHintSheet(),
      onReplayTutorial: () => startCoach(),
      onExit: (result) => {
        clearUrl();
        if (result?.dailyDone && result.dateKey) {
          const id = `daily:${result.dateKey}`;
          progress = withStars(progress, id, result.stars || 1);
          progress = withBestTime(progress, id, result.elapsed || 0);
          progress = saveProgress(progress);
          destroyGame();
          showDaily({ celebrate: true });
          return;
        }
        if (result?.ceremony) {
          showCeremony(result);
          return;
        }
        const bookId = liveSession?.bookId;
        if (liveSession?.kind === "level" && !result?.home) {
          showChapter(Math.max(0, BOOKS.findIndex((item) => item.id === bookId)));
        } else showHome();
      },
      onSolved: (info) => {
        if (info.kind === "level" && info.bookId) {
          const id = levelId(info.bookId, info.levelIndex);
          progress = withLevel(progress, id);
          progress = withStars(progress, id, info.stars || 1);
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
            stars: info.stars || 0,
            image: info.image,
          }).catch(() => {});
        }
        if (fresh.length && !premium) {
          const stats = statsOf(progress, BOOKS, todayKey());
          const upcoming = nextReward(progress, BOOKS, todayKey());
          const names = fresh.map((reward) => reward.name).join(" y ");
          const more = upcoming ? `${gapText(upcoming, stats)} para ${upcoming.name}.` : "Por ahora no falta nada más.";
          pendingNote = { title: `Desbloqueaste ${names}`, text: more, kicker: "Nuevo" };
        }
        return { streak: streakEnding(progress.daily, todayKey()), dates: [...progress.daily] };
      },
      onNotice: (item) => showNote(item.title, item.text, "Colección"),
    });
    if (session.tutorial) requestAnimationFrame(() => requestAnimationFrame(() => startCoach()));
  }

  function openLevel(book, index, options = {}) {
    if (!chapterOpen(book.id, premium)) {
      openPaywall();
      return;
    }
    audio.scene(book.id);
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
      tutorial: Boolean(options.tutorial),
    });
  }

  function dailyStars(dateKey) {
    const stored = Number(progress.stars?.[`daily:${dateKey}`]);
    if (stored >= 1 && stored <= 3) return Math.round(stored);
    return progress.daily.includes(dateKey) ? 1 : 0;
  }

  function showDaily(options = {}) {
    const today = todayKey();
    const spec = dailySpec(today);
    const book = bookById(spec.bookId) ?? BOOKS[0];
    const done = progress.daily.includes(today);
    const dailyStreak = streakEnding(progress.daily, today);
    const stars = dailyStars(today);
    const best = Number(progress.times?.[`daily:${today}`]) || 0;
    const src = artSrc(spec.word) || artSrc("GATO");

    homeRoot.replaceChildren();
    const view = document.createElement("div");
    view.className = "desk flow daily-desk";
    view.dataset.book = book.id;

    const header = document.createElement("header");
    header.className = "flow-hdr";
    const back = iconButton("Inicio", BACK);
    back.addEventListener("click", () => showHome());
    const logo = bubble("Reto de hoy", "logo-bub");
    logo.setAttribute("role", "heading");
    logo.setAttribute("aria-level", "1");
    const balance = document.createElement("span");
    balance.className = "round-btn is-ghost";
    balance.setAttribute("aria-hidden", "true");
    header.append(back, logo, balance);

    const stage = document.createElement("section");
    stage.className = ["sheet", "daily-stage", done ? "is-done" : "", options.celebrate ? "is-celebrate" : ""]
      .filter(Boolean)
      .join(" ");
    const tape = document.createElement("i");
    tape.className = "tape tape-mid";
    const kick = document.createElement("p");
    kick.className = "kick kick-coral";
    kick.textContent = done ? "Listo por hoy" : book.name;
    const when = document.createElement("p");
    when.className = "daily-when is-lead";
    when.textContent = longDate(today);
    const frame = document.createElement("div");
    frame.className = "daily-hero";
    if (src) {
      const img = document.createElement("img");
      img.src = src;
      img.alt = "";
      img.draggable = false;
      frame.append(img);
    }
    const word = document.createElement("h2");
    word.className = "daily-word";
    word.textContent = titleWord(spec.word);

    const stats = document.createElement("div");
    stats.className = "daily-stats";
    const streak = document.createElement("p");
    streak.className = "daily-streak";
    streak.innerHTML = flameMarkup();
    const streakText = document.createElement("span");
    streakText.textContent = streakLabel(dailyStreak, done);
    streak.append(streakText);
    const starRow = document.createElement("p");
    starRow.className = "daily-stars";
    starRow.setAttribute("aria-label", stars === 1 ? "1 estrella" : `${stars} estrellas`);
    for (let index = 1; index <= 3; index += 1) starRow.append(starIcon(index <= stars));
    const time = document.createElement("p");
    time.className = "daily-best";
    time.textContent = best ? `Mejor tiempo ${formatTime(best)}` : "Todavía sin tiempo";
    stats.append(streak, starRow, time);

    const note = document.createElement("p");
    note.className = "daily-note";
    note.textContent = done
      ? "Mañana hay otra palabra. Puedes repetir esta si te apetece."
      : "Una palabra, el dibujo dentro de la sopa, y el día cuenta para la racha.";

    const play = document.createElement("button");
    play.type = "button";
    play.className = done ? "flow-play is-quiet" : "flow-play";
    play.textContent = done ? "Otra vez" : "Jugar";
    play.addEventListener("click", () => {
      audio.unlock();
      openDaily();
    });
    const clock = document.createElement("p");
    clock.className = "daily-clock is-live";
    clock.dataset.countdown = "1";
    clock.textContent = countdownLabel(msUntilNextMadridDay());

    stage.append(tape, kick, when, frame, word, stats, weekPills(progress.daily, today), note, play, clock);
    view.append(header, stage);
    homeRoot.append(view);
    armDailyClock();
    enterHome();
  }

  function openDaily() {
    audio.scene("diario");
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

  function stopDailyClock() {
    window.clearInterval(dailyTimer);
    dailyTimer = 0;
  }

  function armDailyClock() {
    stopDailyClock();
    const tick = () => {
      const label = homeRoot.querySelector("[data-countdown]");
      if (!label) {
        stopDailyClock();
        return;
      }
      label.textContent = countdownLabel(msUntilNextMadridDay());
    };
    tick();
    dailyTimer = window.setInterval(tick, 1000);
  }

  function clearCeleTimers() {
    for (const id of celeTimers) window.clearTimeout(id);
    celeTimers = [];
  }

  function showCeremony(result) {
    clearCeleTimers();
    stopDailyClock();
    const bookId = result.bookId;
    const stars = Math.max(1, Math.min(3, Number(result.stars) || 1));
    destroyGame();
    closeViewer();
    closePaywall();
    closeHint();
    homeRoot.hidden = true;
    ceremony.replaceChildren();
    ceremony.hidden = false;
    const book = bookById(bookId);
    const bookDone = Boolean(book && isBookComplete(progress.completed, book));
    const card = document.createElement("div");
    card.className = bookDone ? "sheet cele-card is-craft is-book" : "sheet cele-card is-craft";
    card.dataset.world = bookId || "animales";
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "true");
    card.setAttribute("aria-labelledby", "cele-title");
    const kicker = document.createElement("p");
    kicker.className = "kick";
    kicker.textContent = bookDone ? "Colección lista" : "Nivel listo";
    const title = document.createElement("h2");
    title.id = "cele-title";
    title.textContent = titleWord(result.word) || "Qué bien";
    const banner = document.createElement("p");
    banner.className = "cele-banner";
    banner.textContent = book ? `${book.name}, lista` : "Lista";
    banner.hidden = !bookDone;
    const stage = document.createElement("div");
    stage.className = "cele-stage dio";
    stage.innerHTML = dioramaMarkup(bookId || "animales");
    const stand = document.createElement("div");
    stand.className = "standee is-rise";
    const img = document.createElement("img");
    img.alt = "";
    img.src = result.image || artSrc(result.word) || artSrc("GATO");
    stand.append(img);
    stage.append(stand);
    const row = document.createElement("div");
    row.className = "cele-stars";
    row.setAttribute("aria-label", stars === 1 ? "1 estrella" : `${stars} estrellas`);
    const names = ["Hecho", "Sin pista", "Lleno"];
    const starNodes = names.map((name) => {
      const item = document.createElement("span");
      item.className = "cele-slot";
      const icon = starIcon(false);
      icon.classList.add("cele-star");
      const caption = document.createElement("small");
      caption.textContent = name;
      item.append(icon, caption);
      row.append(item);
      return icon;
    });
    const rule = document.createElement("p");
    rule.className = "cele-rule";
    rule.textContent = "Una por terminar · otra sin pista · la tercera si cada letra queda llena.";
    const next = document.createElement("button");
    next.type = "button";
    next.className = "stamp";
    next.textContent = "Continuar";
    next.addEventListener("click", () => {
      clearCeleTimers();
      ceremony.hidden = true;
      ceremony.replaceChildren();
      showChapter(Math.max(0, BOOKS.findIndex((item) => item.id === bookId)));
    });
    card.append(kicker, title, banner, stage, row, rule, next);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (let spark = 0; spark < 5; spark += 1) {
        const bit = document.createElement("i");
        bit.className = "cele-spark";
        bit.style.left = `${18 + spark * 15}%`;
        bit.style.animationDelay = `${spark * 0.18}s`;
        card.append(bit);
      }
    }
    ceremony.append(card);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    starNodes.forEach((node, index) => {
      if (index >= stars) return;
      const light = () => {
        node.classList.add("is-lit");
        node.querySelector("path")?.setAttribute("fill", "#F6C55A");
      };
      if (reduce) light();
      else celeTimers.push(window.setTimeout(light, 280 + index * 420));
    });
    next.focus();
  }

  function showHome() {
    destroyGame();
    closeViewer();
    closePaywall();
    closeHint();
    ceremony.hidden = true;
    homeMode = "home";
    queueUnlocks();
    renderHome();
    audio.scene("menu");
    flushNote();
  }

  function showChapter(index) {
    destroyGame();
    closeViewer();
    stopDailyClock();
    ceremony.hidden = true;
    homeMode = "chapter";
    renderChapter(index);
    audio.scene(BOOKS[Math.max(0, Math.min(BOOKS.length - 1, index))]?.id || "menu");
    flushNote();
  }

  async function showAlbum() {
    destroyGame();
    closeViewer();
    stopDailyClock();
    ceremony.hidden = true;
    homeMode = "album";
    const pages = await listPages().catch(() => []);
    renderAlbum(pages);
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
  paywall.addEventListener("click", (event) => {
    if (event.target === paywall) closePaywall();
  });
  hintGate.addEventListener("click", (event) => {
    if (event.target === hintGate) closeHint();
  });
  root.addEventListener("pointerdown", () => audio.unlock());

  let albumWide = window.matchMedia("(min-width: 700px)").matches;
  window.addEventListener("resize", () => {
    const wide = window.matchMedia("(min-width: 700px)").matches;
    if (wide === albumWide || homeMode !== "album") {
      albumWide = wide;
      return;
    }
    albumWide = wide;
    renderAlbum(albumPages);
  });

  const params = new URLSearchParams(location.search);
  const deepLink = params.get("palabra") || params.get("semilla") || params.get("tamano") || params.get("modo");
  if (deepLink) openPlay({ kind: "free", eyebrow: "Juego libre" });
  else if (tutorialPending(progress)) openLevel(BOOKS[0], 0, { tutorial: true });
  else showHome();
}
