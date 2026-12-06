/**
 * Una sola experiencia: inicio, colección, paywall, pista y álbum.
 * La partida sigue en createGame.
 */

import { createAudio } from "./audio.js";
import { BOOKS, bookById, bookProgress, isBookComplete, levelId, levelSeed } from "./books.js";
import { emptyProgress, loadProgress, saveProgress, withBestTime, withBonus, withDaily, withLevel, withMedal, withOwned, withPainted, withSeen, withStars } from "./campaign.js";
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
import { dioramaMarkup } from "./diorama.js";
import { mountColored } from "./preview.js";
import { drawingFor } from "./drawings.js";
import { displayWord, gridById } from "./levels.js";
import { createGame } from "./game.js";
import { downloadImage, listPages, savePage, shareImage } from "./gallery.js";
import { nextStop, starsFor, starsOn, chapterOpen } from "./journey.js";
import { layoutChapter, layoutWorlds, nodeStatus, roadColor, stickerColor } from "./map.js";
import { TURN_MS, classifyTurn, swipeCommit, turnPose, turnTarget } from "./page-turn.js";
import { loadDevDate, loadDevMode, saveDevDate, saveDevMode } from "./dev.js";
import { loadPremium, planById, PLANS, purchasePlan, restorePurchases, savePremium } from "./premium.js";
import { freshRewards, gapText, lockText, nextReward, openSets, statsOf } from "./rewards.js";
import { loadSettings, saveSettings } from "./settings.js";
import { mountSettingControls } from "./settings-panel.js";
import { TUTORIAL_ID, mountTutorial, tutorialPending } from "./tutorial.js";
import { albumOf } from "./album.js";
import { daysLeft, eventOn } from "./events.js";
import { language, resolveLanguage, setLanguage, t } from "./i18n.js";
import { puzzleWordFor } from "./lexicon.js";
import { reminderDue, maybeNotify } from "./reminders.js";
import { buyItem, canBuy, SHOP, starWallet } from "./shop.js";
import { applyStreakGifts } from "./streak-gifts.js";
import { applyA11y } from "./a11y.js";
import { track } from "./analytics.js";
import { buyProduct, loadPurse, startTrial, takeHint, trialActive, welcomeDue } from "./payments.js";
import { PALETTES } from "./palette.js";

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
  if (language() === "en") {
    const en = puzzleWordFor(word, "en");
    return en.charAt(0) + en.slice(1).toLocaleLowerCase("en-US");
  }
  return displayWord(word);
}

function worldLabel(book) {
  if (!book) return "";
  const key = `world.${book.id}`;
  const label = t(key);
  return label === key ? book.name : label;
}

function formatPainted(dateKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey || "")) return "";
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

const RETO_MARK = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.4" fill="#e4c48a"/><g fill="none" stroke="#b89a68" stroke-width="1.4" stroke-linecap="round"><path d="M12 3.6v2.1M12 18.3v2.1M3.6 12h2.1M18.3 12h2.1M6.1 6.1l1.5 1.5M16.4 16.4l1.5 1.5M17.9 6.1l-1.5 1.5M7.6 16.4 6.1 17.9"/></g></svg>`;
const SCROLL_LEAF = `<svg class="map-scroll-leaf" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2c3.2 4.6 7.2 6.4 7.2 11.2a7.2 7.2 0 0 1-14.4 0C4.8 8.6 8.8 6.8 12 2.2Z" fill="#9dcc78" stroke="#5f7d45" stroke-width="1.2" stroke-linejoin="round"/><path d="M12 8.2v9.2" stroke="#5f7d45" stroke-width="1.1" stroke-linecap="round"/></svg>`;
const SCROLL_HINT = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14l6-6 6 6" fill="none" stroke="#8a5a32" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const AMB_CLOUD = `<svg viewBox="0 0 64 32" aria-hidden="true"><ellipse cx="24" cy="20" rx="14" ry="8" fill="#fff"/><ellipse cx="40" cy="18" rx="16" ry="9" fill="#fff"/><ellipse cx="32" cy="13" rx="11" ry="8" fill="#fff"/></svg>`;
const AMB_WING = `<svg viewBox="0 0 36 20" aria-hidden="true"><g class="wing wing-l"><ellipse cx="10" cy="11" rx="9" ry="6" fill="#f3c3cf"/></g><g class="wing wing-r"><ellipse cx="26" cy="11" rx="9" ry="6" fill="#e4c4ee"/></g><rect x="16.2" y="6" width="2.4" height="10" rx="1.1" fill="#6b5344"/></svg>`;
const AMB_GULL = `<svg viewBox="0 0 40 18" aria-hidden="true"><path class="wing wing-l" d="M20 11C13 4 7 6 2 10" fill="none" stroke="#6f93ab" stroke-width="2" stroke-linecap="round"/><path class="wing wing-r" d="M20 11c7-7 13-5 18-1" fill="none" stroke="#6f93ab" stroke-width="2" stroke-linecap="round"/></svg>`;
const AMB_WAVE = `<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M14 3.2 16.2 11l8 2.2-8 2.4L14 23.4 11.8 15.6 4 13.2l7.8-2.2Z" fill="#f6e7a8"/></svg>`;
const AMB_LEAF = `<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M10 2c4 6 8 8 8 13a8 8 0 0 1-16 0C2 10 6 8 10 2Z" fill="#e0a05a"/><path d="M10 8v11" stroke="#a56b32" stroke-width="1.1" fill="none" stroke-linecap="round"/></svg>`;
const AMB_SPARK = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.2 9.2 5.6 13.6 6.8 9.2 8.2 8 12.8 6.8 8.2 2.4 6.8 6.8 5.6Z" fill="#f6d78a"/></svg>`;

const AMBIENT = {
  animales: [
    ["amb amb-cloud", AMB_CLOUD, "left:4%;top:8%"],
    ["amb amb-flutter", AMB_WING, "left:62%;top:16%"],
    ["amb amb-gull", AMB_GULL, "left:6%;top:28%"],
  ],
  mar: [
    ["amb amb-gull", AMB_GULL, "left:4%;top:12%"],
    ["amb amb-spark", AMB_WAVE, "left:18%;top:70%"],
    ["amb amb-spark amb-spark-b", AMB_WAVE, "left:62%;top:76%"],
    ["amb amb-spark amb-spark-c", AMB_WAVE, "left:40%;top:64%"],
  ],
  otono: [
    ["amb amb-leaf", AMB_LEAF, "left:8%;top:12%"],
    ["amb amb-flutter", AMB_WING, "left:58%;top:18%"],
    ["amb amb-cloud", AMB_CLOUD, "left:6%;top:34%"],
  ],
  navidad: [
    ["amb amb-spark", AMB_SPARK, "left:12%;top:14%"],
    ["amb amb-spark amb-spark-b", AMB_SPARK, "left:70%;top:22%"],
    ["amb amb-spark amb-spark-c", AMB_SPARK, "left:28%;top:36%"],
    ["amb amb-gull", AMB_GULL, "left:8%;top:48%"],
  ],
  huerto: [
    ["amb amb-leaf", AMB_LEAF, "left:8%;top:14%"],
    ["amb amb-flutter", AMB_WING, "left:62%;top:18%"],
    ["amb amb-cloud", AMB_CLOUD, "left:6%;top:36%"],
  ],
  cielo: [
    ["amb amb-cloud", AMB_CLOUD, "left:4%;top:10%"],
    ["amb amb-spark", AMB_SPARK, "left:68%;top:16%"],
    ["amb amb-gull", AMB_GULL, "left:10%;top:30%"],
  ],
  bosque: [
    ["amb amb-leaf", AMB_LEAF, "left:8%;top:16%"],
    ["amb amb-flutter", AMB_WING, "left:64%;top:14%"],
    ["amb amb-leaf", AMB_LEAF, "left:18%;top:34%"],
  ],
  desierto: [
    ["amb amb-spark", AMB_SPARK, "left:12%;top:12%"],
    ["amb amb-cloud", AMB_CLOUD, "left:58%;top:8%"],
    ["amb amb-gull", AMB_GULL, "left:8%;top:32%"],
  ],
  montana: [
    ["amb amb-cloud", AMB_CLOUD, "left:6%;top:10%"],
    ["amb amb-spark", AMB_SPARK, "left:70%;top:18%"],
    ["amb amb-gull", AMB_GULL, "left:14%;top:34%"],
  ],
  selva: [
    ["amb amb-leaf", AMB_LEAF, "left:8%;top:14%"],
    ["amb amb-flutter", AMB_WING, "left:66%;top:12%"],
    ["amb amb-leaf", AMB_LEAF, "left:20%;top:32%"],
  ],
  polo: [
    ["amb amb-spark", AMB_SPARK, "left:14%;top:12%"],
    ["amb amb-spark amb-spark-b", AMB_SPARK, "left:68%;top:20%"],
    ["amb amb-cloud", AMB_CLOUD, "left:8%;top:36%"],
  ],
  espacio: [
    ["amb amb-spark", AMB_SPARK, "left:10%;top:10%"],
    ["amb amb-spark amb-spark-b", AMB_SPARK, "left:72%;top:16%"],
    ["amb amb-spark amb-spark-c", AMB_SPARK, "left:40%;top:28%"],
  ],
  dulces: [
    ["amb amb-spark", AMB_SPARK, "left:12%;top:14%"],
    ["amb amb-flutter", AMB_WING, "left:64%;top:16%"],
    ["amb amb-cloud", AMB_CLOUD, "left:6%;top:34%"],
  ],
  castillo: [
    ["amb amb-cloud", AMB_CLOUD, "left:4%;top:10%"],
    ["amb amb-spark", AMB_SPARK, "left:70%;top:14%"],
    ["amb amb-gull", AMB_GULL, "left:12%;top:30%"],
  ],
  pradera: [
    ["amb amb-flutter", AMB_WING, "left:62%;top:14%"],
    ["amb amb-leaf", AMB_LEAF, "left:8%;top:16%"],
    ["amb amb-cloud", AMB_CLOUD, "left:6%;top:36%"],
  ],
  granja: [
    ["amb amb-cloud", AMB_CLOUD, "left:4%;top:10%"],
    ["amb amb-leaf", AMB_LEAF, "left:68%;top:18%"],
    ["amb amb-gull", AMB_GULL, "left:10%;top:32%"],
  ],
  circo: [
    ["amb amb-spark", AMB_SPARK, "left:12%;top:12%"],
    ["amb amb-spark amb-spark-b", AMB_SPARK, "left:70%;top:18%"],
    ["amb amb-flutter", AMB_WING, "left:8%;top:34%"],
  ],
  ciudad: [
    ["amb amb-cloud", AMB_CLOUD, "left:6%;top:8%"],
    ["amb amb-gull", AMB_GULL, "left:64%;top:16%"],
    ["amb amb-spark", AMB_SPARK, "left:18%;top:30%"],
  ],
  lago: [
    ["amb amb-gull", AMB_GULL, "left:8%;top:12%"],
    ["amb amb-cloud", AMB_CLOUD, "left:60%;top:8%"],
    ["amb amb-spark", AMB_WAVE, "left:16%;top:70%"],
  ],
  playa: [
    ["amb amb-gull", AMB_GULL, "left:8%;top:10%"],
    ["amb amb-spark", AMB_WAVE, "left:18%;top:68%"],
    ["amb amb-spark", AMB_SPARK, "left:70%;top:14%"],
  ],
  dinosaurios: [
    ["amb amb-leaf", AMB_LEAF, "left:10%;top:16%"],
    ["amb amb-cloud", AMB_CLOUD, "left:62%;top:10%"],
  ],
  piratas: [
    ["amb amb-gull", AMB_GULL, "left:8%;top:12%"],
    ["amb amb-spark", AMB_WAVE, "left:20%;top:70%"],
    ["amb amb-cloud", AMB_CLOUD, "left:60%;top:8%"],
  ],
  cocina: [
    ["amb amb-cloud", AMB_CLOUD, "left:6%;top:10%"],
    ["amb amb-spark", AMB_SPARK, "left:68%;top:16%"],
  ],
  musica: [
    ["amb amb-spark", AMB_SPARK, "left:12%;top:12%"],
    ["amb amb-spark amb-spark-b", AMB_SPARK, "left:70%;top:18%"],
    ["amb amb-flutter", AMB_WING, "left:8%;top:34%"],
  ],
  deportes: [
    ["amb amb-cloud", AMB_CLOUD, "left:6%;top:10%"],
    ["amb amb-leaf", AMB_LEAF, "left:66%;top:16%"],
  ],
  transporte: [
    ["amb amb-cloud", AMB_CLOUD, "left:4%;top:8%"],
    ["amb amb-gull", AMB_GULL, "left:64%;top:14%"],
  ],
  jardin: [
    ["amb amb-flutter", AMB_WING, "left:62%;top:12%"],
    ["amb amb-leaf", AMB_LEAF, "left:8%;top:16%"],
    ["amb amb-leaf", AMB_LEAF, "left:20%;top:34%"],
  ],
  invierno: [
    ["amb amb-spark", AMB_SPARK, "left:14%;top:12%"],
    ["amb amb-spark amb-spark-b", AMB_SPARK, "left:68%;top:18%"],
    ["amb amb-cloud", AMB_CLOUD, "left:8%;top:32%"],
  ],
  volcan: [
    ["amb amb-spark", AMB_SPARK, "left:16%;top:10%"],
    ["amb amb-cloud", AMB_CLOUD, "left:60%;top:8%"],
  ],
  fiesta: [
    ["amb amb-spark", AMB_SPARK, "left:10%;top:12%"],
    ["amb amb-spark amb-spark-b", AMB_SPARK, "left:72%;top:16%"],
    ["amb amb-flutter", AMB_WING, "left:8%;top:30%"],
  ],
  mercado: [
    ["amb amb-leaf", AMB_LEAF, "left:8%;top:14%"],
    ["amb amb-cloud", AMB_CLOUD, "left:62%;top:10%"],
    ["amb amb-gull", AMB_GULL, "left:12%;top:32%"],
  ],
};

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

const MAP_KEY = "busca-mapa";
const CURL_KEY = "busca-curl";

function mountWorldImage(img, id, sizes) {
  const base = import.meta.env?.BASE_URL ?? "./";
  img.src = `${base}mundos/${id}.jpg`;
  img.srcset = `${base}mundos/${id}.jpg 720w, ${base}mundos/${id}@2x.webp 1440w, ${base}mundos/${id}@4x.webp 2880w`;
  img.sizes = sizes;
  img.alt = "";
  img.draggable = false;
  img.decoding = "async";
}

function mapMode() {
  try {
    return localStorage.getItem(MAP_KEY) === "horizontal" ? "horizontal" : "vertical";
  } catch {
    return "vertical";
  }
}

function saveMapMode(mode) {
  try {
    localStorage.setItem(MAP_KEY, mode);
  } catch {
    /* Safari privado a veces no deja escribir. */
  }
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
  setLanguage(resolveLanguage(settings.language));
  applyA11y(settings);
  const audio = createAudio(settings);
  let progress = loadProgress();
  let premium = loadPremium();
  let devMode = loadDevMode();
  let devGesture = new URLSearchParams(location.search).get("dev") === "1";
  let logoTaps = 0;
  let game = null;
  let viewing = null;
  let liveSession = null;
  let pendingNote = null;
  let homeMode = "home";
  let chapterIndex = 0;
  let worldIndex = 0;
  let pageIndex = 0;
  let navGen = 0;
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
    if (devMode) {
      const override = loadDevDate();
      if (override) return override;
    }
    return madridDateKey();
  }

  function bookAccess(bookId) {
    return chapterOpen(bookId, premium || devMode || trialActive(loadPurse()));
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
    onDevToggle: (on) => {
      devMode = saveDevMode(on);
      game?.setDevMode?.(devMode);
      refreshUnlocks();
      syncHomeSettings();
      if (!playRoot.hidden) return;
      if (homeMode === "chapter") renderWorld(worldIndex);
      else if (homeMode === "home") renderHome();
    },
  });
  mountDevTools(homeControls.devBox);

  function syncHomeSettings() {
    homeControls.sync(settings, unlocks.brushes, unlocks.text, { devMode, devVisible: devMode || devGesture });
    homeVolume.value = String(Math.round(settings.volume * 100));
  }

  function mountDevTools(box) {
    const premiumRow = document.createElement("button");
    premiumRow.type = "button";
    premiumRow.className = "setting-row";
    premiumRow.dataset.dev = "premium";
    premiumRow.setAttribute("role", "switch");
    const premiumName = document.createElement("span");
    premiumName.textContent = "Premium de prueba";
    const premiumKnob = document.createElement("span");
    premiumKnob.className = "switch-ui";
    premiumKnob.setAttribute("aria-hidden", "true");
    premiumRow.append(premiumName, premiumKnob);
    premiumRow.addEventListener("click", () => {
      premium = savePremium(!premium);
      refreshUnlocks();
      syncDevTools();
      if (!playRoot.hidden) return;
      if (homeMode === "chapter") renderWorld(worldIndex);
      else if (homeMode === "home") renderHome();
    });

    const dateLabel = document.createElement("label");
    dateLabel.className = "dev-date";
    dateLabel.textContent = "Fecha del reto";
    const dateInput = document.createElement("input");
    dateInput.type = "date";
    dateInput.addEventListener("change", () => {
      saveDevDate(dateInput.value);
      if (playRoot.hidden && homeMode === "home") renderHome();
      else if (playRoot.hidden && homeMode === "daily") showDaily();
    });
    dateLabel.append(dateInput);

    const jumpLabel = document.createElement("label");
    jumpLabel.className = "dev-date";
    jumpLabel.textContent = "Ir a un nivel";
    const jumpSelect = document.createElement("select");
    for (const book of BOOKS) {
      book.levels.forEach((level, index) => {
        const option = document.createElement("option");
        option.value = `${book.id}:${index}`;
        option.textContent = `${worldLabel(book)} · ${index + 1} · ${titleWord(level.word)}`;
        jumpSelect.append(option);
      });
    }
    const jumpGo = document.createElement("button");
    jumpGo.type = "button";
    jumpGo.className = "stamp slim";
    jumpGo.textContent = "Abrir";
    jumpGo.addEventListener("click", () => {
      const [bookId, indexText] = jumpSelect.value.split(":");
      const book = bookById(bookId);
      if (!book) return;
      homeSettings.hidden = true;
      homeSettings.classList.remove("is-in");
      openLevel(book, Number(indexText));
    });
    jumpLabel.append(jumpSelect, jumpGo);

    const complete = document.createElement("button");
    complete.type = "button";
    complete.className = "stamp slim";
    complete.textContent = "Completar nivel";
    complete.addEventListener("click", () => {
      homeSettings.hidden = true;
      homeSettings.classList.remove("is-in");
      completeDevLevel();
    });

    const reset = document.createElement("button");
    reset.type = "button";
    reset.className = "stamp slim ghost";
    reset.textContent = "Borrar el progreso";
    reset.addEventListener("click", () => {
      progress = saveProgress({ ...emptyProgress(), seen: progress.seen });
      refreshUnlocks();
      homeSettings.hidden = true;
      homeSettings.classList.remove("is-in");
      showHome();
    });

    box.append(premiumRow, dateLabel, jumpLabel, complete, reset);

    function syncDevTools() {
      premiumRow.setAttribute("aria-checked", premium ? "true" : "false");
      dateInput.value = loadDevDate() || todayKey();
    }
    syncDevTools();
  }

  function completeDevLevel() {
    const session = liveSession;
    if (session?.kind === "daily") {
      const key = session.dateKey || todayKey();
      progress = withDaily(progress, key);
      progress = withStars(progress, `daily:${key}`, 3);
      progress = saveProgress(progress);
      destroyGame();
      showDaily();
      return;
    }
    let bookId = session?.kind === "level" ? session.bookId : null;
    let index = session?.kind === "level" ? session.levelIndex : null;
    if (!bookId) {
      const here = place();
      if (here.kind !== "level") return;
      bookId = here.book.id;
      index = here.index;
    }
    const id = levelId(bookId, index);
    progress = withLevel(progress, id);
    progress = withStars(progress, id, 3);
    progress = withPainted(progress, id, todayKey());
    progress = saveProgress(progress);
    refreshUnlocks();
    destroyGame();
    showChapter(Math.max(0, BOOKS.findIndex((item) => item.id === bookId)));
  }

  function applyHomeSettings(partial) {
    const previous = settings.language;
    settings = saveSettings({ ...settings, ...partial });
    setLanguage(resolveLanguage(settings.language));
    applyA11y(settings);
    if (partial.language && partial.language !== previous && playRoot.hidden) {
      if (homeMode === "home") renderHome();
      else if (homeMode === "shop") showShop();
      else if (homeMode === "album") showCollection();
      else if (homeMode === "chapter") renderWorld(worldIndex);
    }
    if (partial.reminder === true && typeof Notification !== "undefined" && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
    refreshUnlocks();
    syncHomeSettings();
    game?.refreshUnlocks();
  }

  function pingReminder() {
    const hour = Number(
      new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", hour: "2-digit", hourCycle: "h23" }).format(new Date()),
    );
    const today = todayKey();
    if (!reminderDue({ ...settings, hour, sentKey: progress.reminderSent, today })) return;
    if (maybeNotify({ reminder: true, title: t("daily.kicker"), body: t("app.name") }) !== "shown") return;
    progress = saveProgress({ ...progress, reminderSent: today });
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
        track("tutorial_done");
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
    { id: "huerto", x: 28 },
    { id: "cielo", x: 73 },
    { id: "bosque", x: 26 },
    { id: "desierto", x: 75 },
    { id: "montana", x: 28 },
    { id: "selva", x: 73 },
    { id: "polo", x: 26 },
    { id: "espacio", x: 74 },
    { id: "dulces", x: 28 },
    { id: "castillo", x: 72 },
    { id: "pradera", x: 30 },
    { id: "granja", x: 74 },
    { id: "circo", x: 27 },
    { id: "ciudad", x: 73 },
    { id: "lago", x: 26 },
    { id: "playa", x: 75 },
    { id: "dinosaurios", x: 28 },
    { id: "piratas", x: 73 },
    { id: "cocina", x: 26 },
    { id: "musica", x: 74 },
    { id: "deportes", x: 28 },
    { id: "transporte", x: 72 },
    { id: "jardin", x: 30 },
    { id: "invierno", x: 74 },
    { id: "volcan", x: 27 },
    { id: "fiesta", x: 73 },
    { id: "mercado", x: 26 },
  ];

  function stopMeta(stop, here) {
    const book = stop.soon ? null : bookById(stop.id);
    const locked = book ? !bookAccess(book.id) : false;
    const current = Boolean(book && here.book?.id === book.id);
    const done = book ? bookProgress(progress.completed, book) : 0;
    const stars = book ? starsFor(progress.completed, book, progress.stars) : 0;
    let label = stop.soon ? `${stop.soon}, pronto` : worldLabel(book);
    if (book && locked) label = `${worldLabel(book)}, con Premium`;
    else if (book) label = `${worldLabel(book)}, ${done} de ${book.levels.length}`;
    return {
      id: stop.id,
      name: book ? worldLabel(book) : stop.soon,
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
    const locked = book ? !bookAccess(book.id) : false;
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

  function layoutStops(mode, viewW, viewH, island) {
    const laid = layoutWorlds({
      mode,
      viewW,
      viewH,
      count: JOURNEY.length,
      island: island || Math.min(viewW * 0.52, 220),
    });
    const stops = JOURNEY.map((stop, index) => ({
      ...stop,
      x: laid.stops[index].x,
      y: laid.stops[index].y,
    }));
    return { ...laid, stops };
  }

  function roadPoints(layout, width, height) {
    const horizontal = layout.mode === "horizontal";
    return layout.stops.map((stop) => ({
      x: horizontal ? stop.x : (stop.x / 100) * width,
      y: horizontal ? stop.y : stop.y * (height / Math.max(1, layout.height || height)),
    }));
  }

  function stitchCurve(points, radius) {
    const cmds = [];
    for (let index = 1; index < points.length; index += 1) {
      const from = points[index - 1];
      const to = points[index];
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const reach = Math.min(radius, len * 0.46);
      const x0 = from.x + ux * reach;
      const y0 = from.y + uy * reach;
      const x1 = to.x - ux * reach;
      const y1 = to.y - uy * reach;
      const gap = Math.hypot(x1 - x0, y1 - y0);
      const bow = (index % 2 === 0 ? -1 : 1) * Math.min(16, Math.max(6, gap * 0.14));
      const mx = (x0 + x1) / 2 - uy * bow;
      const my = (y0 + y1) / 2 + ux * bow;
      cmds.push(`M ${x0.toFixed(1)} ${y0.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`);
    }
    return cmds.join(" ");
  }

  function blankRoad() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "atlas-road");
    svg.setAttribute("aria-hidden", "true");
    return svg;
  }

  function drawRoad(svg, layout, width, height, radius) {
    if (width < 20 || height < 20) return;
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("preserveAspectRatio", "none");
    const d = stitchCurve(roadPoints(layout, width, height), radius);
    svg.replaceChildren();
    const band = document.createElementNS("http://www.w3.org/2000/svg", "path");
    band.setAttribute("class", "atlas-band");
    band.setAttribute("d", d);
    band.setAttribute("fill", "none");
    band.setAttribute("stroke-width", "12");
    band.setAttribute("stroke-linecap", "round");
    band.setAttribute("stroke-linejoin", "round");
    const stitch = document.createElementNS("http://www.w3.org/2000/svg", "path");
    stitch.setAttribute("class", "atlas-stitch");
    stitch.setAttribute("d", d);
    stitch.setAttribute("fill", "none");
    stitch.setAttribute("stroke-width", "3");
    stitch.setAttribute("stroke-linecap", "round");
    stitch.setAttribute("stroke-linejoin", "round");
    stitch.setAttribute("stroke-dasharray", "7 10");
    svg.append(band, stitch);
  }

  function drawLife(layer, layout, width, height) {
    const points = roadPoints(layout, width, height);
    const marks = [
      ["map-bird", AMB_GULL, 0, 0.42, 1, 34, 16],
      ["map-cloud", AMB_CLOUD, 0, 0.64, -1, 78, 40],
      ["map-cloud map-cloud-1", AMB_CLOUD, 3, 0.5, 1, 78, 40],
      ["map-cloud map-cloud-2", AMB_CLOUD, 7, 0.5, -1, 78, 40],
      ["map-cloud map-cloud-3", AMB_CLOUD, 11, 0.5, 1, 78, 40],
    ];
    layer.replaceChildren();
    marks.forEach(([className, html, index, along, side, markW, markH], nth) => {
      const from = points[index];
      const to = points[index + 1];
      if (!from || !to) return;
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const len = Math.hypot(dx, dy) || 1;
      const off = (className.includes("bird") ? 48 : 62) * side;
      const x = from.x + dx * along + (-dy / len) * off;
      const y = from.y + dy * along + (dx / len) * off;
      const bit = document.createElement("span");
      bit.className = `map-amb ${className}`;
      bit.style.left = `${x - markW / 2}px`;
      bit.style.top = `${y - markH / 2}px`;
      bit.style.animationDelay = `${-nth * 3.2}s`;
      bit.innerHTML = html;
      layer.append(bit);
    });
  }

  function worldButton(stop, here, index, mode) {
    const meta = stopMeta(stop, here);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "isle world";
    if (meta.current) button.classList.add("is-here");
    if (meta.locked || stop.soon) button.classList.add("is-lock");
    if (stop.soon) button.classList.add("is-soon");
    button.style.left = mode === "horizontal" ? `${stop.x}px` : `${stop.x}%`;
    button.style.top = `${stop.y}px`;
    if (mode === "vertical") button.classList.add(index % 2 === 0 ? "is-side-left" : "is-side-right");
    else button.classList.add(index % 2 === 0 ? "is-row-up" : "is-row-down");
    button.style.animationDelay = `${(index % 7) * 0.45}s`;
    const art = document.createElement("span");
    art.className = "world-art";
    const img = document.createElement("img");
    mountWorldImage(img, stop.id, "(min-resolution: 2dppx) 480px, 280px");
    art.append(img);
    const name = document.createElement("span");
    name.className = "world-name";
    name.textContent = meta.name;
    if ((progress.medals || []).includes(stop.id)) {
      const medal = document.createElement("i");
      medal.className = "world-medal";
      medal.textContent = "★";
      medal.setAttribute("aria-label", t("album.medal"));
      name.append(medal);
    }
    button.append(art, name);
    if (meta.locked || stop.soon) {
      const mark = document.createElement("i");
      mark.className = "world-lock";
      mark.innerHTML = LOCK;
      mark.setAttribute("aria-hidden", "true");
      button.append(mark);
    }
    button.setAttribute("aria-label", meta.label);
    button.addEventListener("click", () => openStop(stop));
    return button;
  }

  function renderAtlas(here) {
    const atlas = document.createElement("div");
    atlas.className = "atlas";
    atlas.setAttribute("role", "group");
    atlas.setAttribute("aria-label", "Mapa de mundos");
    const toggle = document.createElement("div");
    toggle.className = "map-toggle";
    toggle.setAttribute("role", "group");
    toggle.setAttribute("aria-label", "Disposición del mapa");
    const vertical = document.createElement("button");
    vertical.type = "button";
    vertical.textContent = "Vertical";
    const horizontal = document.createElement("button");
    horizontal.type = "button";
    horizontal.textContent = "Horizontal";
    toggle.append(vertical, horizontal);
    const scroll = document.createElement("div");
    scroll.className = "atlas-scroll";
    const guide = mapGuide(scroll);
    const holder = document.createElement("span");
    holder.className = "inked-hold";
    if (here.level) mountColored(holder, here.level.word);
    const paint = (mode) => {
      vertical.setAttribute("aria-pressed", mode === "vertical" ? "true" : "false");
      horizontal.setAttribute("aria-pressed", mode === "horizontal" ? "true" : "false");
      scroll.className = `atlas-scroll is-${mode}`;
      const sheet = document.createElement("div");
      sheet.className = `atlas-sheet is-${mode}`;
      const road = blankRoad();
      const life = document.createElement("div");
      life.className = "map-life";
      life.setAttribute("aria-hidden", "true");
      const guessW = Math.max(280, scroll.clientWidth || window.innerWidth - 28);
      const guessH = Math.max(280, scroll.clientHeight || Math.round(window.innerHeight * 0.56));
      let layout = layoutStops(mode, guessW, guessH, Math.min(window.innerWidth * 0.52, 220));
      if (mode === "horizontal") sheet.style.width = `${layout.width}px`;
      else sheet.style.height = `${layout.height}px`;
      sheet.append(road, life);
      layout.stops.forEach((stop, index) => sheet.append(worldButton(stop, here, index, mode)));
      scroll.replaceChildren(sheet);
      const refit = () => {
        const viewW = scroll.clientWidth;
        const viewH = scroll.clientHeight;
        if (viewW < 40 || viewH < 40) return;
        const island = sheet.querySelector(".world")?.offsetWidth || Math.min(window.innerWidth * 0.52, 220);
        layout = layoutStops(mode, viewW, viewH, island);
        if (mode === "horizontal") sheet.style.width = `${layout.width}px`;
        else sheet.style.height = `${layout.height}px`;
        const buttons = [...sheet.querySelectorAll(".world")];
        layout.stops.forEach((stop, index) => {
          const button = buttons[index];
          if (!button) return;
          button.style.width = `${layout.island}px`;
          button.style.height = `${layout.island}px`;
          button.style.left = mode === "horizontal" ? `${stop.x}px` : `${stop.x}%`;
          button.style.top = `${stop.y}px`;
        });
        const width = sheet.clientWidth;
        const height = sheet.clientHeight;
        drawRoad(road, layout, width, height, island / 2);
        drawLife(life, layout, width, height);
        settleAtlas(atlas);
        guide.sync();
      };
      refit();
      requestAnimationFrame(() => requestAnimationFrame(refit));
    };
    vertical.addEventListener("click", () => {
      if (mapMode() === "vertical") return;
      saveMapMode("vertical");
      paint("vertical");
    });
    horizontal.addEventListener("click", () => {
      if (mapMode() === "horizontal") return;
      saveMapMode("horizontal");
      paint("horizontal");
    });
    atlas.append(toggle, scroll, guide.root, holder);
    paint(mapMode());
    return atlas;
  }

  function mapGuide(scroll) {
    const root = document.createElement("div");
    root.className = "map-scroll";
    root.hidden = true;
    root.setAttribute("aria-hidden", "true");
    const track = document.createElement("div");
    track.className = "map-scroll-track";
    const thumb = document.createElement("div");
    thumb.className = "map-scroll-thumb";
    thumb.innerHTML = SCROLL_LEAF;
    track.append(thumb);
    const hint = document.createElement("i");
    hint.className = "map-scroll-hint";
    hint.hidden = true;
    hint.innerHTML = SCROLL_HINT;
    root.append(track, hint);
    let hinted = false;
    try {
      hinted = sessionStorage.getItem("busca-map-hint") === "1";
    } catch {
      /* sesión privada */
    }

    const sync = () => {
      const vertical = scroll.classList.contains("is-vertical");
      root.classList.toggle("is-vertical", vertical);
      root.classList.toggle("is-horizontal", !vertical);
      const view = vertical ? scroll.clientHeight : scroll.clientWidth;
      const full = vertical ? scroll.scrollHeight : scroll.scrollWidth;
      const pos = vertical ? scroll.scrollTop : scroll.scrollLeft;
      const span = full - view;
      if (span <= 2 || view <= 0) {
        root.hidden = true;
        return;
      }
      root.hidden = false;
      const trackLen = vertical ? track.clientHeight : track.clientWidth;
      if (trackLen <= 0) {
        if (!root.dataset.wait) {
          root.dataset.wait = "1";
          requestAnimationFrame(() => {
            root.dataset.wait = "";
            sync();
          });
        }
        return;
      }
      const thumbLen = Math.max(48, Math.round((trackLen * view) / full));
      const room = Math.max(1, trackLen - thumbLen);
      const offset = Math.round((pos / span) * room);
      if (vertical) {
        thumb.style.width = "20px";
        thumb.style.height = `${thumbLen}px`;
        thumb.style.transform = `translate(-50%, ${offset}px)`;
      } else {
        thumb.style.width = `${thumbLen}px`;
        thumb.style.height = "20px";
        thumb.style.transform = `translate(${offset}px, -50%)`;
      }
      if (!hinted) {
        hinted = true;
        try {
          sessionStorage.setItem("busca-map-hint", "1");
        } catch {
          /* sesión privada */
        }
        const towardEnd = span - pos >= pos;
        hint.hidden = false;
        hint.classList.toggle("is-end", towardEnd);
        hint.style.setProperty("--hx", vertical ? "0px" : towardEnd ? "4px" : "-4px");
        hint.style.setProperty("--hy", vertical ? (towardEnd ? "4px" : "-4px") : "0px");
        const angle = vertical ? (towardEnd ? 180 : 0) : towardEnd ? 90 : -90;
        const arrow = hint.querySelector("svg");
        if (arrow) arrow.style.transform = `rotate(${angle}deg)`;
        window.setTimeout(() => {
          hint.hidden = true;
        }, 2800);
      }
    };

    scroll.addEventListener("scroll", sync, { passive: true });
    if (typeof ResizeObserver === "function") {
      const watcher = new ResizeObserver(() => sync());
      watcher.observe(scroll);
    }
    thumb.addEventListener("pointerdown", (event) => {
      if (event.button != null && event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      const vertical = scroll.classList.contains("is-vertical");
      const start = vertical ? event.clientY : event.clientX;
      const origin = vertical ? scroll.scrollTop : scroll.scrollLeft;
      const span = vertical ? scroll.scrollHeight - scroll.clientHeight : scroll.scrollWidth - scroll.clientWidth;
      const trackLen = vertical ? track.clientHeight : track.clientWidth;
      const thumbLen = vertical ? thumb.offsetHeight : thumb.offsetWidth;
      const room = Math.max(1, trackLen - thumbLen);
      const move = (ev) => {
        const delta = (vertical ? ev.clientY : ev.clientX) - start;
        const next = origin + (delta / room) * span;
        if (vertical) scroll.scrollTop = next;
        else scroll.scrollLeft = next;
      };
      const up = () => {
        thumb.classList.remove("is-drag");
        thumb.removeEventListener("pointermove", move);
        thumb.removeEventListener("pointerup", up);
        thumb.removeEventListener("pointercancel", up);
      };
      thumb.classList.add("is-drag");
      thumb.addEventListener("pointermove", move);
      thumb.addEventListener("pointerup", up);
      thumb.addEventListener("pointercancel", up);
      try {
        thumb.setPointerCapture(event.pointerId);
      } catch {
        /* el dedo sigue por los eventos de la ventana */
      }
    });
    return { root, sync };
  }

  function settleAtlas(atlas) {
    const scroll = atlas.querySelector(".atlas-scroll");
    if (!scroll) return;
    const here = scroll.querySelector(".isle.is-here") || scroll.querySelector(".isle");
    const horizontal = scroll.classList.contains("is-horizontal");
    const go = () => {
      const nodes = [...scroll.querySelectorAll(".isle")];
      const current = here && nodes.includes(here) ? here : nodes[0];
      if (!current || !scroll.clientHeight) {
        if (!horizontal) scroll.scrollTop = scroll.scrollHeight;
        return;
      }
      const next = nodes[nodes.indexOf(current) + 1];
      const frame = scroll.getBoundingClientRect();
      if (!next) {
        const box = current.getBoundingClientRect();
        if (horizontal) scroll.scrollLeft += box.left - frame.left - 14;
        else scroll.scrollTop += box.bottom - frame.bottom + 28;
        return;
      }
      const third = nodes[nodes.indexOf(current) + 2];
      const ahead = (third || next).getBoundingClientRect();
      const name = current.querySelector(".world-name");
      const nameBox = name ? name.getBoundingClientRect() : current.getBoundingClientRect();
      const cur = current.getBoundingClientRect();
      const nxt = next.getBoundingClientRect();
      if (horizontal) {
        const visible = ahead.width * (third ? 0.28 : 0.9);
        let delta = ahead.left - (frame.right - visible);
        const limit = cur.left - frame.left - 8;
        const keepNext = nxt.right - (frame.right - 6);
        if (keepNext <= limit) delta = Math.min(Math.max(delta, keepNext), limit);
        else delta = keepNext;
        scroll.scrollLeft += delta;
      } else {
        const visible = third ? Math.max(40, ahead.height * 0.22) : ahead.height * 0.92;
        let delta = ahead.bottom - (frame.top + visible);
        const nameAfter = nameBox.bottom - delta;
        if (nameAfter > frame.bottom - 6) delta = nameBox.bottom - (frame.bottom - 6);
        const nextTop = nxt.top - delta;
        if (nextTop < frame.top + 8) delta = nxt.top - (frame.top + 8);
        scroll.scrollTop += delta;
      }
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
    const gear = iconButton(t("home.settings"), GEAR);
    gear.addEventListener("click", openSettings);
    const logo = bubble("Busca y colorea", "logo-bub");
    logo.setAttribute("role", "heading");
    logo.setAttribute("aria-level", "1");
    if (albumOpen) {
      const album = iconButton(t("home.album"), ALBUM);
      album.addEventListener("click", () => showCollection());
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
    playName.textContent = t("home.play");
    const playSub = document.createElement("small");
    if (here.kind === "paywall") playSub.textContent = t("home.premium", { world: worldLabel(book) });
    else if (here.kind === "done") playSub.textContent = t("home.done");
    else playSub.textContent = t("home.level", { n: index + 1, world: worldLabel(book) });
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
    daily.setAttribute("aria-label", dailyDone ? t("daily.replay") : t("daily.play"));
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
    dailyKick.textContent = t("daily.kicker");
    const dailyDate = document.createElement("span");
    dailyDate.className = "daily-date";
    dailyDate.textContent = titleWord(spec.word);
    const dailyMeta = document.createElement("span");
    dailyMeta.className = "daily-meta";
    const chip = document.createElement("span");
    chip.className = dailyDone ? "free-chip is-done" : "free-chip";
    chip.textContent = dailyDone ? t("daily.done") : t("daily.free");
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

    const gifted = applyStreakGifts(progress, dailyStreak);
    if (gifted.gifts.length) progress = saveProgress(gifted.progress);
    const event = eventOn(today);
    view.append(header, atlas, play, daily);
    if (event) view.insertBefore(buildEventCard(event), daily);
    homeRoot.append(view);
    settleAtlas(atlas);
    armDailyClock();
    pingReminder();
    enterHome();
    if (welcomeDue(progress, loadPurse()) && !document.querySelector(".welcome-card")) showWelcome();
  }

  function buildEventCard(event) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "sheet flow-event";
    const art = document.createElement("span");
    art.className = "event-art";
    const img = document.createElement("img");
    mountWorldImage(img, event.worldId, "240px");
    img.alt = "";
    art.append(img);
    const copy = document.createElement("span");
    copy.className = "event-copy";
    const kick = document.createElement("span");
    kick.className = "kick kick-coral";
    kick.textContent = t("event.kicker");
    const name = document.createElement("b");
    const book = bookById(event.worldId);
    name.textContent = book ? worldLabel(book) : event.name;
    const left = daysLeft(event, todayKey());
    const more = document.createElement("small");
    more.textContent = left <= 0 ? t("event.lastday") : t("event.days", { n: left });
    copy.append(kick, name, more);
    button.append(art, copy);
    button.setAttribute("aria-label", `${t("event.kicker")} ${name.textContent}`);
    button.addEventListener("click", () => {
      audio.unlock();
      const index = BOOKS.findIndex((item) => item.id === event.worldId);
      if (index >= 0) showChapter(index);
    });
    return button;
  }

  function shopPreview(item) {
    const preview = document.createElement("span");
    preview.className = `shop-preview is-${item.kind}`;
    preview.setAttribute("aria-hidden", "true");
    if (item.kind === "palette") {
      const palette = PALETTES.find((entry) => entry.id === item.palette);
      for (const color of (palette?.colors || []).slice(0, 8)) {
        const dot = document.createElement("i");
        dot.style.background = color.color;
        preview.append(dot);
      }
    } else if (item.kind === "brush") {
      preview.dataset.brush = item.brush || "rotulador";
      const blot = document.createElement("i");
      blot.className = "shop-blot";
      preview.append(blot);
    } else {
      preview.dataset.album = item.id;
    }
    return preview;
  }

  function equipped(item) {
    if (item.kind === "palette") return settings.palette === item.palette;
    if (item.kind === "brush") return settings.brush === item.brush;
    if (item.id === "fondo-noche") return (progress.owned || []).includes(item.id);
    if (item.id === "fondo-papel") return (progress.owned || []).includes(item.id);
    return false;
  }

  function showShop() {
    homeMode = "shop";
    homeRoot.replaceChildren();
    const view = document.createElement("div");
    view.className = "desk flow";
    const header = document.createElement("header");
    header.className = "flow-hdr";
    const back = iconButton(t("home.back"), BACK);
    back.addEventListener("click", () => showHome());
    const logo = bubble(t("shop.title"), "logo-bub");
    const balance = document.createElement("span");
    balance.className = "shop-balance";
    balance.textContent = t("shop.balance", { n: starWallet(progress) });
    header.append(back, logo, balance);
    const list = document.createElement("div");
    list.className = "shop-cards";
    for (const item of SHOP) {
      const owned = (progress.owned || []).includes(item.id);
      const card = document.createElement("button");
      card.type = "button";
      card.className = owned ? "shop-card is-owned" : "shop-card";
      if (owned && equipped(item)) card.classList.add("is-using");
      const itemName = t(`shop.item.${item.id}`);
      const pretty = itemName.startsWith("shop.item.") ? item.name : itemName;
      card.setAttribute("aria-label", `${pretty}, ${owned ? t("shop.owned") : item.price}`);
      card.append(shopPreview(item));
      const label = document.createElement("span");
      label.className = "shop-name";
      label.textContent = pretty;
      const price = document.createElement("b");
      price.className = "shop-price";
      if (owned && equipped(item)) price.textContent = t("shop.using");
      else if (owned) price.textContent = t("shop.use");
      else if (canBuy(progress, item)) price.textContent = `★ ${item.price}`;
      else price.textContent = t("shop.short", { n: item.price - starWallet(progress) });
      card.append(label, price);
      card.addEventListener("click", () => {
        if (owned) {
          if (item.palette) settings = saveSettings({ ...settings, palette: item.palette });
          if (item.brush) settings = saveSettings({ ...settings, brush: item.brush });
          card.classList.add("is-pop");
          window.setTimeout(() => showShop(), 280);
          return;
        }
        if (!canBuy(progress, item)) return;
        progress = saveProgress(withOwned(progress, item.id, item.price));
        if (item.palette) settings = saveSettings({ ...settings, palette: item.palette });
        if (item.brush) settings = saveSettings({ ...settings, brush: item.brush });
        refreshUnlocks();
        card.classList.add("is-pop");
        window.setTimeout(() => showShop(), 320);
      });
      list.append(card);
    }
    view.append(header, list);
    homeRoot.append(view);
  }

  function showCollection() {
    homeMode = "album";
    homeRoot.replaceChildren();
    const view = document.createElement("div");
    view.className = "desk flow";
    const header = document.createElement("header");
    header.className = "flow-hdr";
    const back = iconButton("Inicio", BACK);
    back.addEventListener("click", () => showHome());
    const logo = bubble(t("album.title"), "logo-bub");
    const shop = iconButton(t("home.shop"), ALBUM);
    shop.addEventListener("click", () => showShop());
    header.append(back, logo, shop);
    const board = document.createElement("div");
    board.className = `collection${(progress.owned || []).includes("fondo-noche") ? " is-night" : ""}${(progress.owned || []).includes("fondo-papel") ? " is-paper" : ""}`;
    for (const world of albumOf(BOOKS, progress)) {
      const block = document.createElement("section");
      block.className = "album-world";
      const head = document.createElement("h2");
      const named = bookById(world.id);
      head.textContent = `${named ? worldLabel(named) : world.name} ${t("album.progress", { done: world.done, total: world.total })}`;
      if (world.medal) {
        const medal = document.createElement("i");
        medal.className = "world-medal";
        medal.textContent = "★";
        head.append(medal);
      }
      const grid = document.createElement("div");
      grid.className = "album-grid";
      for (const item of world.items) {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = item.painted ? "album-cell is-done" : "album-cell is-empty";
        if (item.finale) cell.classList.add("is-finale");
        const src = artSrc(item.word);
        if (src) {
          const img = document.createElement("img");
          img.src = src;
          img.alt = "";
          img.draggable = false;
          cell.append(img);
        }
        const caption = document.createElement("span");
        caption.textContent = item.painted ? titleWord(item.word) : t("album.empty");
        cell.append(caption);
        cell.addEventListener("click", () => {
          if (!item.painted) return;
          openAlbumPiece(world, item);
        });
        grid.append(cell);
      }
      block.append(head, grid);
      board.append(block);
    }
    view.append(header, board);
    homeRoot.append(view);
  }

  function openAlbumPiece(world, item) {
    const layer = document.createElement("div");
    layer.className = "sheet-layer is-in";
    const card = document.createElement("div");
    card.className = "sheet album-piece";
    const img = document.createElement("img");
    img.src = artSrc(item.word) || "";
    img.alt = titleWord(item.word);
    const share = document.createElement("button");
    share.type = "button";
    share.className = "stamp";
    share.textContent = t("album.share");
    share.addEventListener("click", async () => {
      const framed = await framedShare(img.src, titleWord(item.word));
      shareImage({ word: item.word, title: t("share.caption"), image: framed });
    });
    const close = document.createElement("button");
    close.type = "button";
    close.className = "stamp slim";
    close.textContent = "Cerrar";
    close.addEventListener("click", () => layer.remove());
    card.append(img, share, close);
    layer.append(card);
    homeRoot.append(layer);
  }

  function framedShare(src, title) {
    return new Promise((resolve) => {
      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement("canvas");
        const pad = 48;
        canvas.width = image.width + pad * 2;
        canvas.height = image.height + pad * 2 + 56;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#f7f1e6";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = "#e2b657";
        ctx.lineWidth = 8;
        ctx.strokeRect(16, 16, canvas.width - 32, canvas.height - 32);
        ctx.drawImage(image, pad, pad);
        ctx.fillStyle = "#2e2724";
        ctx.font = "28px sans-serif";
        ctx.fillText(title ? `${t("share.caption")} · ${title}` : t("share.caption"), pad, canvas.height - 28);
        resolve(canvas.toDataURL("image/png"));
      };
      image.onerror = () => resolve(src);
      image.src = src;
    });
  }

  function chapterNodes(book, layout, board) {
    const lockedBook = !bookAccess(book.id);
    const primary = { bookId: book.id, index: -1 };
    for (let index = 0; index < book.levels.length; index += 1) {
      if (
        !progress.completed.includes(levelId(book.id, index)) &&
        bookAccess(book.id)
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
      let status = lockedBook ? "locked" : natural;
      if (devMode && status === "locked") status = "ready";
      const button = document.createElement("button");
      button.type = "button";
      button.className = `lvl is-${status}${index === book.levels.length - 1 ? " is-finale" : ""}`;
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

  function placeScene(board, bookId) {
    const layer = document.createElement("div");
    layer.className = "chapter-scene";
    layer.setAttribute("aria-hidden", "true");
    const img = document.createElement("img");
    mountWorldImage(img, bookId, "(min-resolution: 2dppx) 1400px, 720px");
    layer.append(img);
    for (const [className, html, pos] of AMBIENT[bookId] || []) {
      const bit = document.createElement("span");
      bit.className = className;
      bit.style.cssText = pos;
      bit.innerHTML = html;
      layer.append(bit);
    }
    board.append(layer);
  }

  function pathSvg(layout, bookId) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "chapter-road");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    svg.style.setProperty("--road", roadColor(bookId));
    for (const [className, width, dash] of [
      ["trail trail-soft", "5", "0.5 9"],
      ["trail", "2.2", "1.5 5.4"],
    ]) {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("class", className);
      path.setAttribute("d", layout.road);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke-width", width);
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-linejoin", "round");
      path.setAttribute("stroke-dasharray", dash);
      path.setAttribute("vector-effect", "non-scaling-stroke");
      path.setAttribute("pathLength", "100");
      svg.append(path);
    }
    return svg;
  }

  function headingBits(stop, book) {
    const kick = document.createElement("p");
    kick.className = "kick on-wood";
    const name = document.createElement("h1");
    name.className = "flow-name";
    if (!book) {
      kick.textContent = "Pronto";
      name.textContent = stop.soon;
    } else {
      const bookIndex = BOOKS.findIndex((item) => item.id === book.id);
      kick.textContent = `Colección ${bookIndex + 1}`;
      name.textContent = worldLabel(book);
    }
    return [kick, name];
  }

  function badgeFace(stop, book) {
    const badge = document.createElement("div");
    badge.className = "star-badge";
    if (!book) {
      badge.setAttribute("aria-hidden", "true");
      const mark = document.createElement("i");
      mark.className = "hold-lock is-badge";
      mark.innerHTML = LOCK;
      badge.append(mark);
      return badge;
    }
    const stars = starsFor(progress.completed, book, progress.stars);
    badge.append(starIcon(stars > 0));
    badge.title = "Una por terminar, otra sin pista y otra si cada letra queda llena.";
    const badgeNum = document.createElement("b");
    badgeNum.textContent = String(stars);
    badge.append(badgeNum);
    return badge;
  }

  function footBits(book) {
    const done = bookProgress(progress.completed, book);
    const stars = starsFor(progress.completed, book, progress.stars);
    const maxStars = book.levels.length * 3;
    const footDone = document.createElement("span");
    footDone.textContent = `${done} de ${book.levels.length} completados`;
    const footStars = document.createElement("span");
    footStars.append(document.createTextNode(`${stars} / ${maxStars} `));
    footStars.append(starIcon(true));
    return [footDone, footStars];
  }

  function chromeFace(className) {
    const face = document.createElement("div");
    face.className = className ? `chrome-face ${className}` : "chrome-face";
    return face;
  }

  function worldHeader(stop, book) {
    const header = document.createElement("header");
    header.className = "flow-hdr";
    const back = iconButton("Inicio", BACK);
    back.addEventListener("click", () => showHome());
    const headingSlot = document.createElement("div");
    headingSlot.className = "chrome-slot is-heading";
    const headingShown = chromeFace("flow-heading is-shown");
    headingShown.append(...headingBits(stop, book));
    const headingNext = chromeFace("flow-heading");
    headingNext.style.opacity = "0";
    headingNext.setAttribute("aria-hidden", "true");
    headingSlot.append(headingShown, headingNext);
    const badgeSlot = document.createElement("div");
    badgeSlot.className = "chrome-slot is-badge";
    const badgeShown = badgeFace(stop, book);
    badgeShown.classList.add("chrome-face", "is-shown");
    const badgeNext = chromeFace("star-badge");
    badgeNext.style.opacity = "0";
    badgeNext.setAttribute("aria-hidden", "true");
    badgeSlot.append(badgeShown, badgeNext);
    header.append(back, headingSlot, badgeSlot);
    return header;
  }

  function worldFoot(book) {
    const foot = document.createElement("div");
    foot.className = "chapter-foot chrome-slot is-foot";
    const shown = chromeFace("is-shown");
    const next = chromeFace("");
    next.style.opacity = "0";
    next.setAttribute("aria-hidden", "true");
    if (book && bookAccess(book.id)) shown.append(...footBits(book));
    foot.append(shown, next);
    return foot;
  }

  function playablePaper(book) {
    const phone = layoutChapter(book.levels.length, 3, book.id);
    const tablet = layoutChapter(book.levels.length, 4, book.id);
    const paper = document.createElement("div");
    paper.className = "sheet flow-chapter paper-page map-sheet";
    paper.dataset.book = book.id;
    const phoneBoard = document.createElement("div");
    phoneBoard.className = "chapter-board is-phone";
    placeScene(phoneBoard, book.id);
    phoneBoard.append(pathSvg(phone, book.id));
    chapterNodes(book, phone, phoneBoard);
    const tabletBoard = document.createElement("div");
    tabletBoard.className = "chapter-board is-tablet";
    placeScene(tabletBoard, book.id);
    tabletBoard.append(pathSvg(tablet, book.id));
    chapterNodes(book, tablet, tabletBoard);
    paper.append(phoneBoard, tabletBoard);
    return paper;
  }

  function holdPaper(stop, book) {
    const locked = Boolean(book && !bookAccess(book.id));
    const paper = document.createElement("div");
    paper.className = "sheet flow-chapter paper-page map-sheet is-hold";
    paper.dataset.book = stop.id;
    const board = document.createElement("div");
    board.className = "chapter-board";
    placeScene(board, stop.id);
    const card = document.createElement("div");
    card.className = "hold-card";
    const title = document.createElement("h2");
    title.textContent = book ? worldLabel(book) : stop.soon;
    const copy = document.createElement("p");
    if (locked) {
      const mark = document.createElement("i");
      mark.className = "hold-lock";
      mark.innerHTML = LOCK;
      copy.textContent = "Esta colección es Premium.";
      const button = document.createElement("button");
      button.type = "button";
      button.className = "stamp";
      button.textContent = "Ver Premium";
      button.addEventListener("click", () => {
        audio.unlock();
        openPaywall();
      });
      card.append(mark, title, copy, button);
    } else {
      const kicker = document.createElement("p");
      kicker.className = "kick";
      kicker.textContent = "Pronto";
      copy.textContent = "Este mundo llega más adelante.";
      card.append(kicker, title, copy);
    }
    board.append(card);
    paper.append(board);
    return paper;
  }

  function mapSheet(index) {
    const stop = JOURNEY[Math.max(0, Math.min(JOURNEY.length - 1, index))];
    const book = stop.soon ? null : bookById(stop.id);
    return book && bookAccess(book.id) ? playablePaper(book) : holdPaper(stop, book);
  }

  function renderWorld(index, options = {}) {
    worldIndex = Math.max(0, Math.min(JOURNEY.length - 1, index));
    pageIndex = worldIndex;
    const stop = JOURNEY[worldIndex];
    const book = stop.soon ? null : bookById(stop.id);
    chapterIndex = book ? Math.max(0, BOOKS.findIndex((item) => item.id === book.id)) : chapterIndex;

    homeRoot.replaceChildren();
    const view = document.createElement("div");
    view.className = "desk flow";
    const bookEl = document.createElement("div");
    bookEl.className = "page-book";
    bookEl.dataset.world = stop.id;
    const stage = document.createElement("div");
    stage.className = "map-stage";
    const stack = document.createElement("div");
    stack.className = "map-stack";
    const base = document.createElement("div");
    base.className = "map-base";
    base.append(mapSheet(worldIndex));
    const shade = document.createElement("div");
    shade.className = "map-shade";
    const scene = document.createElement("div");
    scene.className = "map-scene";
    stack.append(base, shade, scene);
    stage.append(stack);
    bookEl.append(worldHeader(stop, book), stage, worldFoot(book));
    view.append(bookEl);
    homeRoot.append(view);
    bindPageTurn(bookEl, { greet: options.greet === true });
    preloadAround(worldIndex);
  }

  function preloadStop(index) {
    const stop = JOURNEY[index];
    if (!stop) return Promise.resolve();
    const img = new Image();
    mountWorldImage(img, stop.id, "(min-resolution: 2dppx) 1400px, 720px");
    const ready = img.decode ? img.decode() : Promise.resolve();
    return Promise.race([
      ready.catch(() => {}),
      new Promise((resolve) => window.setTimeout(resolve, 420)),
    ]);
  }

  function preloadAround(index) {
    preloadStop(index - 1);
    preloadStop(index);
    preloadStop(index + 1);
  }

  function decodeImages(root) {
    const imgs = [...root.querySelectorAll("img")];
    return Promise.all(
      imgs.map((img) => {
        const decoded = typeof img.decode === "function" ? img.decode().catch(() => {}) : Promise.resolve();
        return Promise.race([
          decoded,
          new Promise((resolve) => window.setTimeout(resolve, 2500)),
        ]);
      }),
    );
  }

  function curlVisits() {
    try {
      return Number(localStorage.getItem(CURL_KEY)) || 0;
    } catch {
      return 0;
    }
  }

  function noteCurlVisit() {
    const next = curlVisits() + 1;
    try {
      localStorage.setItem(CURL_KEY, String(next));
    } catch {
      /* Safari privado a veces no deja escribir. */
    }
    return next;
  }

  function bindPageTurn(bookEl, options = {}) {
    const gen = navGen;
    const stage = bookEl.querySelector(".map-stage");
    const base = bookEl.querySelector(".map-base");
    const scene = bookEl.querySelector(".map-scene");
    const shade = bookEl.querySelector(".map-shade");
    let drag = null;
    let busy = false;
    let curlTimer = 0;

    const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const makeLeaf = () => {
      const leaf = document.createElement("div");
      leaf.className = "map-leaf";
      const front = document.createElement("div");
      front.className = "map-front";
      const back = document.createElement("div");
      back.className = "map-back";
      back.setAttribute("aria-hidden", "true");
      leaf.append(front, back);
      return leaf;
    };

    // La lámina en reposo vive en la base. Si la vuelta anterior
    // la dejó en la hoja (ya en 0°), vuelve a la base sin cambiar píxeles.
    const parkRestingLeaf = () => {
      const turning = scene.querySelector(".map-leaf");
      if (!turning) return;
      const sheet = turning.querySelector(".map-front")?.firstElementChild;
      if (sheet) base.append(sheet);
      turning.remove();
    };

    const raiseLeaf = (angle) => {
      parkRestingLeaf();
      const sheet = base.firstElementChild;
      const leaf = makeLeaf();
      if (sheet) leaf.querySelector(".map-front").append(sheet);
      leaf.style.transformOrigin = "left center";
      leaf.style.transform = `rotateY(${angle}deg)`;
      scene.append(leaf);
      return leaf;
    };

    const spin = (leaf, from, to, duration) => {
      const origin = "left center";
      leaf.style.transition = "none";
      leaf.style.transformOrigin = origin;
      return leaf.animate(
        [
          { transform: `rotateY(${from}deg)`, transformOrigin: origin },
          { transform: `rotateY(${to}deg)`, transformOrigin: origin },
        ],
        { duration, easing: "ease-in-out", fill: "forwards" },
      );
    };

    const playNudge = (dir) => {
      if (navGen !== gen || reduce()) return;
      busy = true;
      window.clearTimeout(curlTimer);
      bookEl.classList.add("is-turning");
      const leaf = raiseLeaf(0);
      const sign = dir === "prev" ? 1 : -1;
      const anim = leaf.animate(
        [
          { transform: "rotateY(0deg)", transformOrigin: "left center" },
          { transform: `rotateY(${sign * 11}deg)`, offset: 0.42 },
          { transform: "rotateY(0deg)", transformOrigin: "left center" },
        ],
        { duration: 420, easing: "ease-in-out", fill: "forwards" },
      );
      let settled = false;
      const finishNudge = () => {
        if (settled || navGen !== gen) return;
        settled = true;
        parkRestingLeaf();
        bookEl.classList.remove("is-turning", "is-turn-prev");
        busy = false;
      };
      anim.onfinish = finishNudge;
      window.setTimeout(finishNudge, 520);
    };

    const paintHidden = (slot, target) => {
      const stop = JOURNEY[target];
      const book = stop?.soon ? null : bookById(stop?.id);
      const faces = [...slot.querySelectorAll(":scope > .chrome-face")];
      const shown = faces.find((el) => el.classList.contains("is-shown")) || faces[0];
      const hidden = faces.find((el) => el !== shown);
      if (!shown || !hidden) return;
      for (const el of faces) {
        const opacity = getComputedStyle(el).opacity;
        el.getAnimations().forEach((anim) => anim.cancel());
        el.style.opacity = opacity;
      }
      if (slot.classList.contains("is-heading")) {
        hidden.replaceChildren(...headingBits(stop, book));
      } else if (slot.classList.contains("is-badge")) {
        const built = badgeFace(stop, book);
        hidden.className = `${built.className} chrome-face`;
        hidden.replaceChildren(...built.childNodes);
        if (built.title) hidden.title = built.title;
        else hidden.removeAttribute("title");
      } else if (book && bookAccess(book.id)) {
        hidden.replaceChildren(...footBits(book));
      } else {
        hidden.replaceChildren();
      }
      hidden.style.opacity = "0";
      shown.style.opacity = "1";
      shown.animate([{ opacity: 1 }, { opacity: 0 }], { duration: TURN_MS, easing: "ease-in-out", fill: "forwards" });
      hidden.animate([{ opacity: 0 }, { opacity: 1 }], { duration: TURN_MS, easing: "ease-in-out", fill: "forwards" });
      shown.classList.remove("is-shown");
      hidden.classList.add("is-shown");
      shown.setAttribute("aria-hidden", "true");
      if (slot.classList.contains("is-badge") && !book) hidden.setAttribute("aria-hidden", "true");
      else hidden.removeAttribute("aria-hidden");
    };

    const fadeChrome = (target) => {
      bookEl.querySelectorAll(".chrome-slot").forEach((slot) => paintHidden(slot, target));
    };

    const finishTurn = (dir, target) => {
      if (dir === "next") scene.querySelector(".map-leaf")?.remove();
      else while (base.firstChild) base.removeChild(base.firstChild);
      bookEl.classList.remove("is-turning", "is-turn-prev");
      pageIndex = target;
      worldIndex = target;
      const stop = JOURNEY[target];
      const book = stop?.soon ? null : bookById(stop?.id);
      if (book) chapterIndex = Math.max(0, BOOKS.findIndex((item) => item.id === book.id));
      if (stop) {
        bookEl.dataset.world = stop.id;
        audio.scene(stop.soon ? "menu" : stop.id);
      }
      mountCurls();
      busy = false;
      bookEl.dataset.skip = "";
      preloadAround(target);
    };

    const playTurn = async (dir, target) => {
      if (navGen !== gen || busy) return;
      busy = true;
      window.clearTimeout(curlTimer);
      bookEl.dataset.skip = "1";
      if (reduce()) {
        showWorld(target, { enter: false });
        return;
      }
      const pose = turnPose(dir);
      let leaf;
      if (dir === "prev") {
        parkRestingLeaf();
        leaf = makeLeaf();
        leaf.querySelector(".map-front").append(mapSheet(target));
        leaf.style.transformOrigin = pose.origin;
        leaf.style.transform = `rotateY(${pose.from}deg)`;
        scene.append(leaf);
        await decodeImages(leaf);
      } else {
        leaf = raiseLeaf(pose.from);
        base.append(mapSheet(target));
        await decodeImages(base);
      }
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      if (navGen !== gen) {
        busy = false;
        return;
      }
      fadeChrome(target);
      shade.getAnimations().forEach((anim) => anim.cancel());
      shade.animate(
        [{ opacity: 0 }, { opacity: 1, offset: 0.32 }, { opacity: 0 }],
        { duration: TURN_MS, easing: "ease-in-out", fill: "forwards" },
      );
      bookEl.classList.add("is-turning");
      bookEl.classList.toggle("is-turn-prev", dir === "prev");
      const anim = spin(leaf, pose.from, pose.to, TURN_MS);
      let landed = false;
      const done = () => {
        if (landed || navGen !== gen) return;
        landed = true;
        finishTurn(dir, target);
      };
      anim.onfinish = done;
      window.setTimeout(done, TURN_MS + 90);
    };

    const mountCurls = () => {
      stage.querySelectorAll(".page-curl").forEach((node) => node.remove());
      if (pageIndex > 0) stage.append(makeCurl("prev"));
      if (pageIndex < JOURNEY.length - 1) stage.append(makeCurl("next"));
    };

    const makeCurl = (dir) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `page-curl is-${dir}`;
      button.setAttribute("aria-label", dir === "next" ? "Mundo siguiente" : "Mundo anterior");
      const peek = document.createElement("span");
      peek.className = "curl-peek";
      peek.setAttribute("aria-hidden", "true");
      const fold = document.createElement("span");
      fold.className = "curl-fold";
      fold.setAttribute("aria-hidden", "true");
      button.append(peek, fold);
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        audio.unlock();
        if (busy || navGen !== gen) return;
        const goal = turnTarget(dir, pageIndex, JOURNEY.length);
        if (goal.edge) {
          playNudge(dir);
          return;
        }
        playTurn(dir, goal.index);
      });
      return button;
    };

    mountCurls();
    if (options.greet && !reduce() && noteCurlVisit() <= 4) {
      curlTimer = window.setTimeout(() => {
        if (navGen !== gen || busy) return;
        bookEl.querySelectorAll(".page-curl").forEach((node) => node.classList.add("is-lift"));
      }, 2600);
    }

    const finish = (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const info = drag;
      drag = null;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      if (info.axis !== "x" || navGen !== gen) return;
      const dir = swipeCommit({
        dx: info.dx,
        dy: info.dy,
        speed: info.speed,
        width: bookEl.clientWidth || 1,
      });
      if (!dir) {
        bookEl.dataset.skip = "";
        return;
      }
      const goal = turnTarget(dir, pageIndex, JOURNEY.length);
      if (goal.edge) {
        playNudge(dir);
        return;
      }
      playTurn(dir, goal.index);
    };

    const onMove = (event) => {
      if (!drag || event.pointerId !== drag.id || busy) return;
      drag.dx = event.clientX - drag.x;
      drag.dy = event.clientY - drag.y;
      const now = performance.now();
      const dt = now - drag.lt;
      if (dt > 0) drag.speed = (event.clientX - drag.lx) / dt;
      drag.lx = event.clientX;
      drag.lt = now;
      if (!drag.axis) {
        drag.axis = classifyTurn(drag.dx, drag.dy);
        if (!drag.axis) return;
        if (drag.axis === "y") {
          drag = null;
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", finish);
          window.removeEventListener("pointercancel", finish);
          return;
        }
        bookEl.dataset.skip = "1";
      }
      if (drag?.axis === "x") event.preventDefault();
    };

    bookEl.addEventListener("pointerdown", (event) => {
      if (busy || event.isPrimary === false) return;
      if (event.button != null && event.button !== 0) return;
      bookEl.dataset.skip = "";
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        dx: 0,
        dy: 0,
        lx: event.clientX,
        lt: performance.now(),
        speed: 0,
        axis: "",
      };
      window.addEventListener("pointermove", onMove, { passive: false });
      window.addEventListener("pointerup", finish);
      window.addEventListener("pointercancel", finish);
    });
    bookEl.addEventListener(
      "click",
      (event) => {
        if (bookEl.dataset.skip !== "1") return;
        event.preventDefault();
        event.stopPropagation();
        bookEl.dataset.skip = "";
      },
      true,
    );
  }

  function albumPageSize() {
    return window.matchMedia("(min-width: 700px)").matches ? 9 : 6;
  }

  function paintedOn(page) {
    if (page?.kind === "level" && page.bookId != null && Number.isInteger(page.levelIndex)) {
      const stored = progress.painted?.[levelId(page.bookId, page.levelIndex)];
      if (stored) return stored;
    }
    if (page?.kind === "daily" && page.dateKey) {
      const stored = progress.painted?.[`daily:${page.dateKey}`];
      if (stored) return stored;
      if (/^\d{4}-\d{2}-\d{2}$/.test(page.dateKey)) return page.dateKey;
    }
    if (typeof page?.at === "number" && page.at > 0) {
      try {
        return madridDateKey(new Date(page.at));
      } catch {
        return "";
      }
    }
    return "";
  }

  function renderAlbum(pages) {
    albumPages = pages;
    const size = albumPageSize();
    const pageCount = Math.max(1, Math.ceil(pages.length / size) || 1);
    albumPage = Math.max(0, Math.min(albumPage, pageCount - 1));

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
      const viewport = document.createElement("div");
      viewport.className = "album-viewport";
      const track = document.createElement("div");
      track.className = "album-track";
      const tilts = [-2, 1.6, -1.2, 2, -1.8, 1.1];
      for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
        const sheet = document.createElement("div");
        sheet.className = "album-page";
        const pageGrid = document.createElement("div");
        pageGrid.className = "polaroid-grid";
        pages.slice(pageIndex * size, pageIndex * size + size).forEach((page, index) => {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "polaroid";
          button.style.setProperty("--tilt", `${tilts[index % tilts.length]}deg`);
          const photo = document.createElement("span");
          photo.className = "polaroid-photo";
          const img = document.createElement("img");
          img.src = page.image;
          img.alt = "";
          photo.append(img);
          const caption = document.createElement("b");
          caption.textContent = titleWord(page.word) || page.title || "Dibujo";
          button.append(photo, caption);
          const when = formatPainted(paintedOn(page));
          if (when || page.kind === "daily") {
            const foot = document.createElement("span");
            foot.className = "polaroid-foot";
            if (when) {
              const small = document.createElement("small");
              small.textContent = when;
              foot.append(small);
            }
            if (page.kind === "daily") {
              button.classList.add("is-reto");
              const mark = document.createElement("span");
              mark.className = "reto-mark";
              mark.innerHTML = `${RETO_MARK}<span>Reto</span>`;
              foot.append(mark);
            }
            button.append(foot);
          }
          button.addEventListener("click", () => openViewer(page));
          pageGrid.append(button);
        });
        sheet.append(pageGrid);
        track.append(sheet);
      }
      viewport.append(track);
      const dots = document.createElement("div");
      dots.className = "album-dots";
      const dotButtons = [];
      const placeTrack = (animate) => {
        const width = viewport.clientWidth || 1;
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        track.classList.toggle("is-snap", Boolean(animate) && !calm);
        track.style.transform = `translate3d(${-albumPage * width}px,0,0)`;
        dotButtons.forEach((button, index) => button.classList.toggle("on", index === albumPage));
      };
      if (pageCount > 1) {
        for (let dot = 0; dot < pageCount; dot += 1) {
          const button = document.createElement("button");
          button.type = "button";
          button.className = dot === albumPage ? "on" : "";
          button.setAttribute("aria-label", `Página ${dot + 1}`);
          button.addEventListener("click", () => {
            albumPage = dot;
            placeTrack(true);
          });
          dotButtons.push(button);
          dots.append(button);
        }
        let drag = null;
        let suppressClick = false;
        viewport.addEventListener("pointerdown", (event) => {
          if (event.button != null && event.button !== 0) return;
          drag = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, dy: 0, lock: "" };
          track.classList.remove("is-snap");
          try {
            viewport.setPointerCapture(event.pointerId);
          } catch {
            /* el dedo sigue aunque el gesto salga de la página */
          }
        });
        viewport.addEventListener("pointermove", (event) => {
          if (!drag || event.pointerId !== drag.id) return;
          drag.dx = event.clientX - drag.x;
          drag.dy = event.clientY - drag.y;
          if (!drag.lock && (Math.abs(drag.dx) > 8 || Math.abs(drag.dy) > 8)) {
            drag.lock = Math.abs(drag.dx) > Math.abs(drag.dy) ? "x" : "y";
          }
          if (drag.lock !== "x") return;
          const width = viewport.clientWidth || 1;
          let shift = -albumPage * width + drag.dx;
          const min = -(pageCount - 1) * width;
          if (shift > 0) shift *= 0.35;
          if (shift < min) shift = min + (shift - min) * 0.35;
          track.style.transform = `translate3d(${shift}px,0,0)`;
        });
        const endDrag = (event) => {
          if (!drag || event.pointerId !== drag.id) return;
          const width = viewport.clientWidth || 1;
          const horizontal = drag.lock === "x";
          if (horizontal && Math.abs(drag.dx) > 10) suppressClick = true;
          if (horizontal && Math.abs(drag.dx) > Math.max(48, width * 0.18)) {
            albumPage += drag.dx < 0 ? 1 : -1;
            albumPage = Math.max(0, Math.min(albumPage, pageCount - 1));
          }
          drag = null;
          placeTrack(true);
        };
        viewport.addEventListener("pointerup", endDrag);
        viewport.addEventListener("pointercancel", endDrag);
        viewport.addEventListener("click", (event) => {
          if (!suppressClick) return;
          event.preventDefault();
          event.stopPropagation();
          suppressClick = false;
        }, true);
        if (typeof ResizeObserver === "function") {
          const watcher = new ResizeObserver(() => placeTrack(false));
          watcher.observe(viewport);
        }
      }
      paper.append(viewport);
      if (pageCount > 1) paper.append(dots);
      requestAnimationFrame(() => placeTrack(false));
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
    track("paywall_view", { hint: Boolean(options.hint) });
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
    sub.textContent = t("pay.sub");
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
      const trialOpen = plan.trial && !loadPurse().trialUntil;
      cta.textContent = trialOpen ? t("pay.trial") : plan.trial ? plan.price : t("pay.monthly");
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
      const plan = planById(selectedPlan);
      track("purchase_mock", { id: plan.id });
      const trialOpen = plan.trial && !loadPurse().trialUntil;
      const result = trialOpen ? startTrial() : await purchasePlan(selectedPlan);
      cta.disabled = false;
      if (!result.ok) return;
      if (!trialOpen) premium = true;
      refreshUnlocks();
      if (liveSession) liveSession.hints = "open";
      const grantHint = hintAfterPremium;
      closePaywall();
      closeHint();
      if (grantHint) game?.showHint();
      else if (playRoot.hidden) {
        if (homeMode === "chapter") renderWorld(worldIndex);
        else if (homeMode === "album") showCollection();
        else if (homeMode === "shop") showShop();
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
      if (playRoot.hidden && homeMode === "chapter") renderWorld(worldIndex);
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
    const noAds = document.createElement("button");
    noAds.type = "button";
    noAds.className = "pay-once";
    noAds.textContent = loadPurse().noAds ? t("shop.owned") : `${t("pay.removeAds")} · 1,99 €`;
    noAds.setAttribute("aria-label", t("pay.removeAds"));
    noAds.addEventListener("click", () => {
      const bought = buyProduct("quitar-anuncios");
      track("purchase_mock", { id: "quitar-anuncios" });
      if (!bought.ok) return;
      noAds.textContent = t("shop.owned");
      noAds.classList.add("is-pop");
    });
    card.append(tape, close, hero, title, sub, list, plans, cta, noAds, fine, links);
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
    if (!liveSession || premium || trialActive(loadPurse()) || loadPurse().noAds) {
      game?.showHint();
      return;
    }
    const credit = takeHint();
    if (credit.ok) {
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
    copy.textContent = `Te mostramos dónde empieza la siguiente palabra «${titleWord(liveSession.word)}».`;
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
    viewerImg.alt = page.title || titleWord(page.word);
    viewerTitle.textContent = page.title || titleWord(page.word);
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
      devMode,
      onDevMode: (on) => {
        devMode = saveDevMode(on);
        refreshUnlocks();
        syncHomeSettings();
      },
      onExit: (result) => {
        if (result?.home && liveSession?.kind === "level") track("quit_level", { id: liveSession.bookId, index: liveSession.levelIndex });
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
          progress = withPainted(progress, id, madridDateKey());
        }
        if (info.kind === "level" && info.finale && info.bookId) {
          progress = withMedal(progress, info.bookId);
        }
        if (info.kind === "daily" && info.dateKey) {
          progress = withDaily(progress, info.dateKey);
          progress = withPainted(progress, `daily:${info.dateKey}`, info.dateKey);
        }
        const gifted = applyStreakGifts(progress, streakEnding(progress.daily, todayKey()));
        progress = gifted.progress;
        if (gifted.gifts.length) {
          pendingNote = {
            title: t("streak.gift", { days: gifted.gifts.at(-1).days, stars: gifted.gifts.reduce((sum, gift) => sum + gift.stars, 0) }),
            text: t("shop.title"),
            kicker: t("event.kicker"),
          };
        }
        const fresh = freshRewards(progress, BOOKS, todayKey());
        progress = withSeen(progress, fresh.map((reward) => reward.id));
        progress = saveProgress(progress);
        refreshUnlocks();
        if (info.image) {
          const title = info.kind === "free" ? `Juego libre · ${titleWord(info.word)}` : info.title || titleWord(info.word);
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
        if (info.kind === "level") track("level_complete", { id: info.bookId, index: info.levelIndex });
        if (welcomeDue(progress, loadPurse())) {
          pendingNote = null;
          showWelcome();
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
    if (session.kind === "level") track("level_start", { id: session.bookId, index: session.levelIndex });
  }

  function showWelcome() {
    const layer = document.createElement("div");
    layer.className = "sheet-layer is-in";
    const card = document.createElement("div");
    card.className = "sheet welcome-card";
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "true");
    const title = document.createElement("h2");
    title.textContent = t("pay.welcomeTitle");
    const copy = document.createElement("p");
    copy.textContent = t("pay.welcomeCopy");
    const yes = document.createElement("button");
    yes.type = "button";
    yes.className = "stamp";
    yes.textContent = t("pay.welcomeCta");
    yes.addEventListener("click", () => {
      const bought = buyProduct("pack-bienvenida");
      track("purchase_mock", { id: "pack-bienvenida" });
      if (bought.ok) {
        progress = saveProgress(withBonus(withOwned(withSeen(progress, ["pack-bienvenida"]), "paleta-neon", 0), 15));
        settings = saveSettings({ ...settings, palette: "neon" });
        refreshUnlocks();
      }
      layer.remove();
    });
    const later = document.createElement("button");
    later.type = "button";
    later.className = "stamp slim";
    later.textContent = t("pay.later");
    later.addEventListener("click", () => {
      progress = saveProgress(withSeen(progress, ["pack-bienvenida"]));
      layer.remove();
    });
    card.append(title, copy, yes, later);
    layer.append(card);
    root.append(layer);
  }

  function openLevel(book, index, options = {}) {
    navGen += 1;
    if (!bookAccess(book.id)) {
      openPaywall();
      return;
    }
    audio.scene(book.id);
    const level = book.levels[index];
    const grid = gridById(level.grid);
    openPlay({
      kind: "level",
      word: level.word,
      gridId: level.grid,
      count: level.count || grid.count,
      finale: index === book.levels.length - 1,
      seed: levelSeed(book.id, index),
      bookId: book.id,
      levelIndex: index,
      levelCount: book.levels.length,
      hasNext: index + 1 < book.levels.length,
      eyebrow: `${worldLabel(book)} · ${index + 1}/${book.levels.length}`,
      galleryTitle: `${worldLabel(book)} · ${titleWord(level.word)}`,
      tutorial: Boolean(options.tutorial),
    });
  }

  function dailyStars(dateKey) {
    const stored = Number(progress.stars?.[`daily:${dateKey}`]);
    if (stored >= 1 && stored <= 3) return Math.round(stored);
    return progress.daily.includes(dateKey) ? 1 : 0;
  }

  function showDaily(options = {}) {
    navGen += 1;
    homeMode = "daily";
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
    kick.textContent = done ? t("daily.done") : worldLabel(book);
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
      galleryTitle: `Reto · ${titleWord(spec.word)}`,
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
    if (result.finale) card.classList.add("is-finale");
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
    banner.textContent = book ? `${worldLabel(book)}, lista` : "Lista";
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
    audio.playStar?.();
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
    navGen += 1;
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
    const book = BOOKS[Math.max(0, Math.min(BOOKS.length - 1, index | 0))];
    const at = JOURNEY.findIndex((stop) => stop.id === book?.id);
    showWorld(at < 0 ? 0 : at);
  }

  function showWorld(index, options = {}) {
    navGen += 1;
    destroyGame();
    closeViewer();
    stopDailyClock();
    ceremony.hidden = true;
    homeMode = "chapter";
    const at = Math.max(0, Math.min(JOURNEY.length - 1, index | 0));
    renderWorld(at, { greet: options.enter !== false });
    const stop = JOURNEY[at];
    audio.scene(stop.soon ? "menu" : stop.id);
    flushNote();
    if (options.enter !== false) enterHome();
    else {
      homeRoot.hidden = false;
      homeRoot.classList.remove("screen-in");
    }
  }

  async function showAlbum() {
    navGen += 1;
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
  root.addEventListener("click", (event) => {
    if (!event.target.closest?.(".logo-bub")) return;
    logoTaps += 1;
    if (logoTaps < 7) return;
    logoTaps = 0;
    devGesture = true;
    syncHomeSettings();
  });
  document.addEventListener("busca-update", () => {
    if (document.querySelector(".update-bar")) return;
    const bar = document.createElement("button");
    bar.type = "button";
    bar.className = "update-bar";
    bar.textContent = t("update.title");
    bar.setAttribute("aria-label", t("update.action"));
    bar.addEventListener("click", () => location.reload());
    root.append(bar);
  });

  let albumWide = window.matchMedia("(min-width: 700px)").matches;
  window.addEventListener("resize", () => {
    const wide = window.matchMedia("(min-width: 700px)").matches;
    if (wide === albumWide || homeMode !== "album") {
      albumWide = wide;
      return;
    }
    albumWide = wide;
    showCollection();
  });

  const params = new URLSearchParams(location.search);
  const deepLink = params.get("palabra") || params.get("semilla") || params.get("tamano") || params.get("modo");
  if (deepLink) openPlay({ kind: "free", eyebrow: "Juego libre" });
  else if (tutorialPending(progress)) openLevel(BOOKS[0], 0, { tutorial: true });
  else showHome();
}
