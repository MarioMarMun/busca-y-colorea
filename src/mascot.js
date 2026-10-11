/**
 * Lila, el gatito con boina. SVG propio, cuatro poses.
 * Saluda, celebra, piensa y da la pista.
 */

export const POSES = ["wave", "celebrate", "think", "hint"];

const SVG = `
<svg class="mascot-svg" viewBox="0 0 120 150" fill="none" aria-hidden="true">
  <path d="M96 112c14 6 22-8 16-18" stroke="#c9b3a2" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="60" cy="118" rx="32" ry="22" fill="#fff6ee" stroke="#2a2118" stroke-width="2.5"/>
  <ellipse cx="44" cy="136" rx="10" ry="6" fill="#fff6ee" stroke="#2a2118" stroke-width="2.5"/>
  <ellipse cx="76" cy="136" rx="10" ry="6" fill="#fff6ee" stroke="#2a2118" stroke-width="2.5"/>
  <path d="M30 58 24 24l26 18z" fill="#fff6ee" stroke="#2a2118" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M90 58 96 24 70 42z" fill="#fff6ee" stroke="#2a2118" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M32 50 28 30l16 12z" fill="#f0b4c6"/>
  <path d="M88 50 92 30 76 42z" fill="#f0b4c6"/>
  <circle cx="60" cy="70" r="34" fill="#fff6ee" stroke="#2a2118" stroke-width="2.5"/>
  <ellipse cx="72" cy="40" rx="28" ry="13" fill="#d4654e" stroke="#2a2118" stroke-width="2.5"/>
  <circle cx="98" cy="34" r="6.5" fill="#d4654e" stroke="#2a2118" stroke-width="2.5"/>
  <path d="M50 44c8-8 24-9 36-2" stroke="#2a2118" stroke-width="2" stroke-linecap="round" opacity=".35"/>
  <ellipse cx="38" cy="80" rx="7" ry="4.5" fill="#f0b4c6"/>
  <ellipse cx="82" cy="80" rx="7" ry="4.5" fill="#f0b4c6"/>
  <g class="pose pose-wave">
    <ellipse cx="48" cy="70" rx="4.5" ry="5.5" fill="#2a2118"/>
    <ellipse cx="74" cy="70" rx="4.5" ry="5.5" fill="#2a2118"/>
    <circle cx="49.5" cy="68" r="1.5" fill="#fff"/>
    <circle cx="75.5" cy="68" r="1.5" fill="#fff"/>
    <path d="M57 82h6l-3 3z" fill="#d4654e"/>
    <path d="M50 90c4 5 16 5 20 0" stroke="#2a2118" stroke-width="2.2" stroke-linecap="round"/>
    <g class="paw-wave">
      <path d="M92 96c8-16 6-30-2-36" stroke="#2a2118" stroke-width="2.5" stroke-linecap="round"/>
      <ellipse cx="90" cy="56" rx="9" ry="8" fill="#fff6ee" stroke="#2a2118" stroke-width="2.5"/>
    </g>
  </g>
  <g class="pose pose-celebrate">
    <path d="M42 70c3-5 8-5 11 0" stroke="#2a2118" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M67 70c3-5 8-5 11 0" stroke="#2a2118" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M57 82h6l-3 3z" fill="#d4654e"/>
    <path d="M48 88c5 8 19 8 24 0" stroke="#2a2118" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M28 92c-6-14-2-28 8-32" stroke="#2a2118" stroke-width="2.5" stroke-linecap="round"/>
    <ellipse cx="34" cy="56" rx="8" ry="7" fill="#fff6ee" stroke="#2a2118" stroke-width="2.5"/>
    <path d="M92 92c6-14 2-28-8-32" stroke="#2a2118" stroke-width="2.5" stroke-linecap="round"/>
    <ellipse cx="86" cy="56" rx="8" ry="7" fill="#fff6ee" stroke="#2a2118" stroke-width="2.5"/>
    <path d="M18 40l4 6 4-6-4-6z" fill="#f0d48a"/>
    <path d="M104 48l3 5 3-5-3-4z" fill="#9ec9de"/>
  </g>
  <g class="pose pose-think">
    <ellipse cx="46" cy="66" rx="4.2" ry="5" fill="#2a2118"/>
    <ellipse cx="70" cy="64" rx="4.2" ry="5" fill="#2a2118"/>
    <circle cx="47" cy="64.5" r="1.4" fill="#fff"/>
    <circle cx="71" cy="62.5" r="1.4" fill="#fff"/>
    <path d="M57 84h6l-3 3z" fill="#d4654e"/>
    <path d="M54 92h12" stroke="#2a2118" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M86 104c10 2 16-8 12-16" stroke="#2a2118" stroke-width="2.5" stroke-linecap="round"/>
    <ellipse cx="96" cy="84" rx="8" ry="7" fill="#fff6ee" stroke="#2a2118" stroke-width="2.5"/>
  </g>
  <g class="pose pose-hint">
    <ellipse cx="48" cy="70" rx="4.5" ry="5.5" fill="#2a2118"/>
    <circle cx="49.5" cy="68" r="1.5" fill="#fff"/>
    <path d="M68 70c3-4 10-4 13 0" stroke="#2a2118" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M57 82h6l-3 3z" fill="#d4654e"/>
    <path d="M52 90c4 4 14 4 18 0" stroke="#2a2118" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M90 100c16-4 22-18 14-28" stroke="#2a2118" stroke-width="2.5" stroke-linecap="round"/>
    <ellipse cx="108" cy="68" rx="8" ry="7" fill="#fff6ee" stroke="#2a2118" stroke-width="2.5"/>
    <path d="M112 64l8-2" stroke="#d4654e" stroke-width="2" stroke-linecap="round"/>
  </g>
</svg>`;

export function mascotMarkup(pose = "wave", label = "Lila, el gatito del cuaderno") {
  const safe = POSES.includes(pose) ? pose : "wave";
  return `<div class="mascot" data-pose="${safe}" role="img" aria-label="${label}">${SVG}</div>`;
}

export function mountMascot(slot, pose = "wave", label) {
  if (!slot) return null;
  slot.innerHTML = mascotMarkup(pose, label);
  return slot.querySelector(".mascot");
}

export function setMascotPose(slot, pose) {
  const mascot = slot?.classList?.contains("mascot") ? slot : slot?.querySelector?.(".mascot");
  if (!mascot) return;
  mascot.dataset.pose = POSES.includes(pose) ? pose : "wave";
}
