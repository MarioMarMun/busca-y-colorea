/**
 * Tutorial corto, encima de la partida. No cambia las reglas del tablero.
 * Se salta, y al terminar no vuelve solo.
 */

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
    pick: ["canvas.scene", "#board-view"],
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
  const actions = document.createElement("div");
  actions.className = "coach-actions";
  const skip = document.createElement("button");
  skip.type = "button";
  skip.className = "coach-skip";
  skip.textContent = "Saltar";
  const next = document.createElement("button");
  next.type = "button";
  next.className = "coach-next stamp";
  actions.append(skip, next);
  note.append(kicker, title, copy, actions);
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
    kicker.textContent = `${step + 1} de ${STEPS.length}`;
    title.textContent = current.title;
    copy.textContent = current.copy;
    next.textContent = step === STEPS.length - 1 ? "Listo" : "Siguiente";
    hand.className = `coach-hand ${current.hand}`;
    const found = targetsFor(host, current.pick);
    const spot = boxOf(found, host);
    hole.style.left = `${spot.left}px`;
    hole.style.top = `${spot.top}px`;
    hole.style.width = `${spot.width}px`;
    hole.style.height = `${spot.height}px`;
    const hostBox = host.getBoundingClientRect();
    const noteWidth = Math.min(300, hostBox.width - 28);
    let noteLeft = spot.left + spot.width / 2 - noteWidth / 2;
    noteLeft = Math.max(14, Math.min(noteLeft, hostBox.width - noteWidth - 14));
    const noteHeight = 132;
    const below = spot.top + spot.height + 10;
    let noteTop;
    if (spot.height > hostBox.height * 0.42) {
      noteTop = Math.min(spot.top + 18, hostBox.height - noteHeight - 12);
    } else if (below + noteHeight < hostBox.height - 8) {
      noteTop = below;
    } else {
      noteTop = Math.max(12, spot.top - noteHeight - 8);
    }
    note.style.width = `${noteWidth}px`;
    note.style.left = `${noteLeft}px`;
    note.style.top = `${noteTop}px`;
    const handLeft = Math.max(8, Math.min(spot.left + spot.width * 0.62, hostBox.width - 78));
    let handTop = spot.top + Math.min(spot.height * 0.62, spot.height - 86);
    if (handTop < noteTop + noteHeight && handTop + 72 > noteTop) handTop = Math.min(noteTop + noteHeight + 6, spot.top + spot.height - 76);
    hand.style.left = `${handLeft}px`;
    hand.style.top = `${Math.max(8, handTop)}px`;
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
