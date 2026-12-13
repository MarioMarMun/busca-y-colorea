/**
 * Tutorial corto, encima de la partida. No cambia las reglas del tablero.
 * Se salta, y al terminar no vuelve solo.
 */

import { language, t } from "./i18n.js";

export const TUTORIAL_ID = "tutorial";

export function tutorialPending(progress) {
  const completed = progress?.completed || [];
  const seen = progress?.seen || [];
  return completed.length === 0 && !seen.includes(TUTORIAL_ID);
}

const HAND = `<svg viewBox="0 0 86 86" aria-hidden="true">
  <path d="M34 70c-8-2-16-12-14-24 1-8 6-14 12-16l2-16c1-6 8-8 12-4l2 14 4-8c2-5 8-6 11-2 2 3 1 8-1 11l-2 6 6-4c4-3 9-1 11 3 2 4 0 9-4 11l-8 6c-2 8-10 20-22 23-4 1-8 1-9 0z" fill="#c9a36a" transform="translate(1 3)"/>
  <path d="M32 66c-8-2-16-12-14-24 1-8 6-14 12-16l2-16c1-6 8-8 12-4l2 14 4-8c2-5 8-6 11-2 2 3 1 8-1 11l-2 6 6-4c4-3 9-1 11 3 2 4 0 9-4 11l-8 6c-2 8-10 20-22 23-4 1-8 1-9 0z" fill="#f7ead4" stroke="#2e2724" stroke-width="1.7" stroke-linejoin="round"/>
</svg>`;

const STEPS = [
  {
    title: "Busca la palabra",
    copy: "Arrastra el dedo en línea recta por sus letras.",
    hand: "is-drag",
    pick: ["#board-view"],
  },
  {
    title: "Pinta la letra",
    copy: "La palabra coge un color. Cada letra se pinta a mano.",
    hand: "is-tap",
    pick: ["#palette", "#board-view"],
  },
  {
    title: "Luego, el dibujo",
    copy: "Cuando las encuentres todas, pinta el dibujo del centro.",
    hand: "is-paint",
    pick: ["canvas.scene"],
  },
  {
    title: "Pista y lupa",
    copy: "La pista señala una letra. La lupa acerca el dibujo.",
    hand: "is-point",
    pick: ["#hint-btn", "#zoom-btn"],
  },
];

function boxOf(nodes, host) {
  const hostBox = host.getBoundingClientRect();
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (const node of nodes) {
    const rect = node.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) continue;
    left = Math.min(left, rect.left);
    top = Math.min(top, rect.top);
    right = Math.max(right, rect.right);
    bottom = Math.max(bottom, rect.bottom);
  }
  if (right <= left || bottom <= top) {
    return { left: 18, top: hostBox.height * 0.28, width: hostBox.width - 36, height: hostBox.height * 0.34 };
  }
  const pad = 8;
  return {
    left: left - hostBox.left - pad,
    top: top - hostBox.top - pad,
    width: right - left + pad * 2,
    height: bottom - top + pad * 2,
  };
}

/** The note sits in the free band above or below the area it teaches. */
export function noteBand({ spotTop, spotHeight, hostHeight, noteHeight }) {
  const aboveTop = spotTop - noteHeight - 8;
  const belowTop = spotTop + spotHeight + 8;
  const roomAbove = spotTop - 8;
  const roomBelow = hostHeight - (spotTop + spotHeight) - 8;
  if (roomAbove >= noteHeight) return { top: Math.max(8, aboveTop), side: "above" };
  if (roomBelow >= noteHeight) return { top: belowTop, side: "below" };
  if (roomAbove >= roomBelow) return { top: Math.max(4, aboveTop), side: "above" };
  return { top: belowTop, side: "below" };
}

function targetsFor(host, pick) {
  const found = [];
  for (const selector of pick) {
    const node = host.querySelector(selector);
    if (!node || node.hidden) continue;
    const rect = node.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) continue;
    found.push(node);
  }
  return found;
}

export function mountTutorial(host, { onDone }) {
  const layer = document.createElement("div");
  layer.className = "coach";
  layer.setAttribute("role", "dialog");
  layer.setAttribute("aria-modal", "true");
  layer.setAttribute("aria-labelledby", "coach-title");
  const scrim = document.createElement("div");
  scrim.className = "coach-scrim";
  const hole = document.createElement("div");
  hole.className = "coach-hole";
  const hand = document.createElement("div");
  hand.className = "coach-hand";
  hand.innerHTML = HAND;
  const note = document.createElement("div");
  note.className = "coach-note";
  const kicker = document.createElement("p");
  kicker.className = "kick";
  const title = document.createElement("h2");
  title.id = "coach-title";
  const copy = document.createElement("p");
  const arrow = document.createElement("i");
  arrow.className = "coach-arrow";
  arrow.setAttribute("aria-hidden", "true");
  const actions = document.createElement("div");
  actions.className = "coach-actions";
  const skip = document.createElement("button");
  skip.type = "button";
  skip.className = "coach-skip";
  skip.textContent = language() === "en" ? t("tutorial.skip") : "Saltar";
  const next = document.createElement("button");
  next.type = "button";
  next.className = "coach-next stamp";
  actions.append(skip, next);
  note.append(kicker, title, copy, actions, arrow);
  layer.append(scrim, hole, hand, note);
  host.append(layer);

  let step = 0;
  let closed = false;

  function finish() {
    if (closed) return;
    closed = true;
    layer.remove();
    onDone?.();
  }

  function place() {
    const current = STEPS[step];
    layer.dataset.step = String(step);
    const keys = ["find", "paint", "draw", "tools"];
    kicker.textContent = `${step + 1} / ${STEPS.length}`;
    title.textContent = t(`tutorial.${keys[step]}`);
    copy.textContent = t(`tutorial.${keys[step]}Copy`);
    next.textContent = step === STEPS.length - 1 ? t("tutorial.done") : t("tutorial.next");
    hand.className = `coach-hand ${current.hand}`;
    const board = host.querySelector("#board-view");
    let found = targetsFor(host, current.pick);
    if (!found.length && board) found = [board];
    const spot = boxOf(found, host);
    const blocked = board ? boxOf([board, ...found], host) : spot;
    hole.style.left = `${spot.left}px`;
    hole.style.top = `${spot.top}px`;
    hole.style.width = `${spot.width}px`;
    hole.style.height = `${spot.height}px`;
    const hostBox = host.getBoundingClientRect();
    const gap = 14;
    const word = host.querySelector("#word");
    const wordRight = word ? word.getBoundingClientRect().right - hostBox.left + 10 : 14;
    let noteWidth = Math.min(268, hostBox.width - 28);
    let noteLeft = spot.left + spot.width / 2 - noteWidth / 2;
    const boardBottom = board ? board.getBoundingClientRect().bottom - hostBox.top : 0;
    const targetTop = found.length
      ? Math.min(...found.map((node) => node.getBoundingClientRect().top - hostBox.top))
      : blocked.top;
    const dock = board && found.length > 0 && targetTop >= boardBottom + 40
      ? { top: boardBottom + 4, limit: targetTop - 4 }
      : null;
    note.classList.remove("is-tight", "is-dock");
    if (dock) {
      note.classList.add("is-dock");
      noteLeft = 14;
      noteWidth = hostBox.width - 28;
    } else if (wordRight + 168 < hostBox.width - 14) {
      noteLeft = wordRight;
      noteWidth = Math.min(noteWidth, hostBox.width - 14 - noteLeft);
    } else {
      noteLeft = Math.max(14, Math.min(noteLeft, hostBox.width - noteWidth - 14));
    }
    note.style.width = `${noteWidth}px`;
    let noteHeight = Math.max(note.offsetHeight, dock ? 64 : 96);
    let band = dock
      ? { top: dock.limit - noteHeight, side: "above" }
      : noteBand({
        spotTop: blocked.top,
        spotHeight: blocked.height,
        hostHeight: hostBox.height,
        noteHeight,
      });
    const room = dock
      ? dock.limit - dock.top
      : band.side === "above"
        ? blocked.top - gap - 4
        : hostBox.height - (blocked.top + blocked.height + gap) - 4;
    if (!dock && noteHeight > room) {
      note.classList.add("is-tight");
      noteHeight = Math.max(note.offsetHeight, 84);
      band = noteBand({
        spotTop: blocked.top,
        spotHeight: blocked.height,
        hostHeight: hostBox.height,
        noteHeight,
      });
    }
    if (dock && noteHeight > room) {
      note.classList.remove("is-dock");
      note.classList.add("is-tight");
      noteLeft = wordRight + 168 < hostBox.width - 14 ? wordRight : 14;
      noteWidth = Math.min(268, hostBox.width - 14 - noteLeft);
      note.style.width = `${noteWidth}px`;
      noteHeight = Math.max(note.offsetHeight, 84);
      band = noteBand({
        spotTop: blocked.top,
        spotHeight: blocked.height,
        hostHeight: hostBox.height,
        noteHeight,
      });
    }
    if (band.side === "above" && !note.classList.contains("is-dock")) band.top = Math.min(band.top, blocked.top - gap - noteHeight);
    else if (band.side === "below") band.top = Math.max(band.top, blocked.top + blocked.height + gap);
    else if (note.classList.contains("is-dock")) band.top = Math.max(dock.top, dock.limit - noteHeight);
    band.top = Math.max(4, band.top);
    note.style.left = `${noteLeft}px`;
    note.style.top = `${band.top}px`;
    note.classList.toggle("is-above", band.side === "above");
    note.classList.toggle("is-below", band.side === "below");
    const aim = spot.left + spot.width / 2 - noteLeft - 9;
    arrow.style.left = `${Math.max(16, Math.min(aim, noteWidth - 28))}px`;
    arrow.style.top = "";
    const handSize = spot.top > hostBox.height - 140 ? 52 : 72;
    hand.style.width = `${handSize}px`;
    hand.style.height = `${handSize}px`;
    const handLeft = Math.max(8, Math.min(spot.left + spot.width * 0.62, hostBox.width - handSize - 8));
    let handTop = spot.top + Math.min(spot.height * 0.42, 64);
    if (note.classList.contains("is-dock")) handTop = Math.max(handTop, band.top + noteHeight - 8);
    handTop = Math.max(8, Math.min(handTop, hostBox.height - handSize - 10));
    hand.style.left = `${handLeft}px`;
    hand.style.top = `${handTop}px`;
  }

  function go(nextStep) {
    if (nextStep >= STEPS.length) {
      finish();
      return;
    }
    step = nextStep;
    place();
    next.focus();
  }

  skip.addEventListener("click", finish);
  next.addEventListener("click", () => go(step + 1));
  hole.addEventListener("click", () => go(step + 1));
  requestAnimationFrame(place);

  return {
    destroy() {
      closed = true;
      layer.remove();
    },
  };
}
