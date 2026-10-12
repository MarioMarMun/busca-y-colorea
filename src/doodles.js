/**
 * Escenas pequeñas, a tinta, para el margen de cada libro.
 * No tapan el camino: viven en la cabecera de la página.
 */

const INK = "#2e2724";

function svg(body, label) {
  return `<svg class="doodle" viewBox="0 0 140 78" aria-hidden="true" focusable="false"><title>${label}</title>${body}</svg>`;
}

const SCENES = {
  animales: svg(
    `
    <path d="M18 58c8-2 16 2 22 0" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M34 46c0-10 8-16 16-14 8-2 16 4 16 14 0 8-6 14-16 14S34 54 34 46z" fill="#f7b98f" stroke="${INK}" stroke-width="1.6"/>
    <path d="M40 36l4-10 8 8M60 34l6-10-2 12" fill="#f4826c" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
    <circle cx="44" cy="46" r="1.4" fill="${INK}"/><circle cx="56" cy="46" r="1.4" fill="${INK}"/>
    <path d="M48 52h6" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M92 60c6-14 14-22 22-24 2 8-2 16-8 22" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M108 30c6-2 10 4 8 8-4 1-8-2-8-8z" fill="#6fcbae" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="112" cy="34" r="1" fill="${INK}"/>
    `,
    "Un gato y un pájaro",
  ),
  mar: svg(
    `
    <path d="M8 50c8-6 12 6 20 0s12 6 20 0 12 6 20 0 12 6 20 0 12 6 20 0 10 6 16 0" fill="none" stroke="#45b3c8" stroke-width="2" stroke-linecap="round"/>
    <path d="M8 60c8-5 12 5 20 0s12 5 20 0 12 5 20 0 12 5 20 0 12 5 20 0 10 5 16 0" fill="none" stroke="#6fcbae" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M96 36c8 0 14 4 16 8-8 2-14-2-18-6-2-4 0-2 2-2z" fill="#f7b98f" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
    <circle cx="108" cy="40" r="1" fill="${INK}"/>
    <path d="M28 34c4-8 12-8 14 0-6 2-10 0-14 0z" fill="#f4826c" stroke="${INK}" stroke-width="1.3"/>
    `,
    "Olas y un pez",
  ),
  otono: svg(
    `
    <path d="M34 58c8-16 10-28 8-40" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M42 28c8-10 18-8 16 4-8 2-14 0-16-4z" fill="#f4826c" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M70 58c0-16 2-22 2-22" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M62 36c6-2 16-2 18 4 2 8-6 12-12 10-6 2-10-6-6-14z" fill="#f6b73c" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="74" cy="30" r="5" fill="#ec7aa6" stroke="${INK}" stroke-width="1.3"/>
    <path d="M104 58c2-14 6-18 8-18 2 0 6 4 8 18" fill="#9ccb62" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M108 40c4-8 10-8 8 0" fill="#6fcbae" stroke="${INK}" stroke-width="1.3"/>
    `,
    "Hoja, seta y bellota",
  ),
  navidad: svg(
    `
    <path d="M28 22l3 8h8l-6 5 2 8-7-5-7 5 2-8-6-5h8z" fill="#f6b73c" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M70 58V34" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M70 40c-8 2-10 10-4 12 6-4 8-8 4-12z" fill="#ec7aa6" stroke="${INK}" stroke-width="1.3"/>
    <path d="M64 56h12" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="108" cy="30" r="8" fill="none" stroke="#45b3c8" stroke-width="1.5"/>
    <path d="M108 18v24M96 30h24M100 22l16 16M100 38l16-16" stroke="#45b3c8" stroke-width="1.2" stroke-linecap="round"/>
    `,
    "Estrella, vela y copo",
  ),
};

export function sceneMarkup(bookId) {
  return SCENES[bookId] ?? SCENES.animales;
}

function icon(body) {
  return `<svg viewBox="0 0 80 80" aria-hidden="true">${body}</svg>`;
}

const S = `stroke="${INK}" stroke-linecap="round" stroke-linejoin="round"`;

const PAW = icon(
  `<g class="paw" fill="#f4c7a4" ${S} stroke-width="1.7"><ellipse cx="40" cy="50" rx="14" ry="11"/><ellipse cx="22" cy="30" rx="5.2" ry="6.2"/><ellipse cx="34" cy="22" rx="5.4" ry="6.4"/><ellipse cx="48" cy="22" rx="5.4" ry="6.4"/><ellipse cx="58" cy="32" rx="4.6" ry="5.6"/></g>`,
);
const GRASS = icon(
  `<g class="grass" fill="#b7d98a" ${S} stroke-width="1.6"><path d="M18 62c2-16 8-28 8-28s6 14 4 28z"/><path d="M30 64c1-22 8-34 8-34s7 16 4 34z" fill="#9ccb62"/><path d="M44 62c2-18 9-30 9-30s6 14 3 30z"/><path d="M56 64c2-14 7-22 7-22s5 10 2 22z" fill="#9ccb62"/></g>`,
);
const FLOWER = icon(
  `<g ${S} stroke-width="1.6"><circle cx="40" cy="28" r="6" fill="#f6b73c"/><ellipse cx="40" cy="16" rx="5" ry="8" fill="#fff"/><ellipse cx="40" cy="40" rx="5" ry="8" fill="#fff"/><ellipse cx="28" cy="28" rx="8" ry="5" fill="#fff"/><ellipse cx="52" cy="28" rx="8" ry="5" fill="#fff"/><path d="M40 46c2 10 1 18 0 24" fill="none" stroke="#6fa85a" stroke-width="1.8"/><path d="M40 58c8-2 12 2 14 6" fill="none" stroke="#6fa85a"/></g>`,
);
const BUSH = icon(
  `<g ${S} stroke-width="1.6"><ellipse cx="28" cy="46" rx="16" ry="12" fill="#9ccb62"/><ellipse cx="48" cy="42" rx="18" ry="14" fill="#b7d98a"/><ellipse cx="40" cy="50" rx="20" ry="10" fill="#7eae58"/><path d="M22 58c6 6 30 6 38-2" fill="none" stroke="#6fa85a"/></g>`,
);
const WAVE = icon(
  `<g class="wave">${[
    [18, "#d7f1f8", 2.2],
    [32, "#8fd0e4", 2.4],
    [46, "#45b3c8", 2.2],
    [58, "#6fcbae", 1.8],
  ].map(([y, color, w]) => `<path d="M4 ${y}c8-8 14 8 22 0s14 8 22 0 14 8 22 0" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`).join("")}<circle cx="16" cy="24" r="1.3" fill="#fff"/><circle cx="48" cy="40" r="1.2" fill="#fff"/><circle cx="64" cy="28" r="1.1" fill="#fff"/></g>`,
);
const SHELL = icon(
  `<g class="shell" ${S} stroke-width="1.6"><path d="M40 64c-18-4-26-22-20-36 8 6 14 16 20 36z" fill="#f6d3b0"/><path d="M40 64c18-4 26-22 20-36-8 6-14 16-20 36z" fill="#f7b98f"/><path d="M40 30c-2 10-2 22 0 34" fill="none"/><path d="M32 34c-1 10 2 20 6 28" fill="none"/><path d="M48 34c1 10-2 20-6 28" fill="none"/><path d="M26 40c2 8 6 16 12 22" fill="none"/><path d="M54 40c-2 8-6 16-12 22" fill="none"/></g>`,
);
const BOAT = icon(
  `<g class="boat" ${S} stroke-width="1.6"><path d="M10 48h60l-8 14H18z" fill="#f7b98f"/><path d="M18 48h44" fill="none"/><path d="M24 54h32" fill="none" stroke-width="1.2"/><circle cx="28" cy="52" r="2.2" fill="#fff"/><path d="M40 48V16" fill="none"/><path d="M40 18l22 26H40z" fill="#fff"/><path d="M40 22L22 44h18z" fill="#f4fbff"/><path d="M40 14l6 4h-6" fill="#f4826c"/><path d="M8 66c8-4 12 3 18 0s10 3 16 0 10 3 16 0 8 2 14-2" fill="none" stroke="#45b3c8" stroke-width="1.5"/></g>`,
);
const STARFISH = icon(
  `<g ${S} stroke-width="1.6" fill="#f6b73c"><path d="M40 10l6 16 18 4-14 12 4 18-14-10-14 10 4-18L12 30l18-4z"/></g>`,
);
const CORAL = icon(
  `<g ${S} stroke-width="1.6" fill="#ec7aa6"><path d="M34 66c0-14 2-18 2-18s2 6 6 6 4-16 4-16 4 10 8 10 0 18 0 18z"/><circle cx="36" cy="46" r="5"/><circle cx="48" cy="36" r="5.5"/><circle cx="58" cy="48" r="4.5"/></g>`,
);
const FISH = icon(
  `<g ${S} stroke-width="1.6"><path d="M14 40c12-14 28-16 40-8 6 4 10 4 14 2-2 6-2 12 0 16-8-2-14 0-18 6-10 4-24 2-36-6 6-2 8-6 0-10z" fill="#45b3c8"/><path d="M18 40c8-2 14-2 20 0" fill="none" stroke="#fff" stroke-width="1.3"/><circle cx="46" cy="36" r="1.3" fill="${INK}"/></g>`,
);
const BUBBLES = icon(
  `<g fill="none" stroke="#45b3c8" stroke-width="1.5"><circle cx="28" cy="48" r="8"/><circle cx="48" cy="30" r="6"/><circle cx="58" cy="52" r="4"/><circle cx="36" cy="22" r="3"/></g>`,
);
const LEAF = icon(
  `<g class="leaf" ${S} stroke-width="1.6"><path d="M18 58c6-28 22-40 46-42-4 22-16 38-40 44-4 1-6 0-6-2z" fill="#e07a4c"/><path d="M24 52c10-12 22-18 34-20" fill="none"/><path d="M28 46c6 4 8 12 8 18" fill="none"/><path d="M34 40c4 6 4 12 2 18" fill="none"/></g>`,
);
const MAPLE = icon(
  `<g ${S} stroke-width="1.5" fill="#d4842f"><path d="M40 8l4 12 14-4-8 12 12 6-14 2 4 14-12-8-12 8 4-14-14-2 12-6-8-12 14 4z"/></g>`,
);
const MUSH = icon(
  `<g class="mushroom" ${S} stroke-width="1.6"><path d="M12 40c2-16 12-26 28-26s26 10 28 26z" fill="#d4534a"/><path d="M18 40c2-10 10-16 22-16s20 6 22 16" fill="none" stroke="#fff" stroke-width="1.2"/><ellipse cx="26" cy="32" rx="3.2" ry="2.2" fill="#fff" stroke="none"/><ellipse cx="40" cy="26" rx="2.6" ry="1.8" fill="#fff" stroke="none"/><ellipse cx="52" cy="33" rx="3" ry="2" fill="#fff" stroke="none"/><path d="M32 40h16v18c0 4-4 6-8 6s-8-2-8-6z" fill="#f6e2c4"/><path d="M36 46v12M44 46v12" fill="none" stroke-width="1.1"/></g>`,
);
const ACORN = icon(
  `<g ${S} stroke-width="1.6"><path d="M22 34h36c0 8-6 12-18 12S22 42 22 34z" fill="#c47a3a"/><path d="M24 34h32M26 30h28" fill="none"/><path d="M28 46c2 16 6 24 12 24s10-8 12-24" fill="#f6d3b0"/></g>`,
);
const SNOW = icon(
  `<g class="snow" fill="none" stroke="#7eb6d6" stroke-width="1.7" stroke-linecap="round"><path d="M40 8v64M14 22l52 36M14 58l52-36"/><path d="M40 16l-6-4M40 16l6-4M40 64l-6 4M40 64l6 4M22 28l-6 2M22 28l2-6M58 52l6-2M58 52l-2 6M22 52l-6-2M22 52l2 6M58 28l6 2M58 28l-2-6"/></g>`,
);
const GIFT = icon(
  `<g class="gift" ${S} stroke-width="1.6"><rect x="14" y="32" width="52" height="34" rx="3" fill="#ec7aa6"/><path d="M14 44h52"/><path d="M40 32v34" stroke="#fff" stroke-width="3"/><path d="M40 32c-8-12-20-8-16 0h16z" fill="#f6b73c"/><path d="M40 32c8-12 20-8 16 0H40z" fill="#f6b73c"/><path d="M22 50h10M50 58h8" stroke="#fff" stroke-width="1.2"/></g>`,
);
const PINE = icon(
  `<g ${S} stroke-width="1.6" fill="#6fa85a"><path d="M40 8l16 20H28z"/><path d="M40 22l22 24H22z"/><path d="M40 38l26 26H18z"/><rect x="36" y="64" width="8" height="10" rx="1" fill="#c47a3a" stroke="${INK}"/></g>`,
);
const BAUBLE = icon(
  `<g ${S} stroke-width="1.6"><path d="M36 16h8l-1 6h-6z" fill="#f6b73c"/><circle cx="40" cy="44" r="18" fill="#45b3c8"/><path d="M30 36c4 2 8 2 14-2" fill="none" stroke="#fff" stroke-width="1.4"/></g>`,
);

const DECOR = {
  animales: [
    { x: 16, y: 35, markup: GRASS, delay: 0, size: 58 },
    { x: 40, y: 33, markup: PAW, delay: 0.4, size: 46 },
    { x: 68, y: 35, markup: FLOWER, delay: 1.1, size: 50 },
    { x: 90, y: 34, markup: BUSH, delay: 0.6, size: 56 },
    { x: 14, y: 66, markup: BUSH, delay: 1.4, size: 54 },
    { x: 42, y: 67, markup: GRASS, delay: 0.2, size: 52 },
    { x: 66, y: 66, markup: FLOWER, delay: 1.6, size: 46 },
    { x: 88, y: 67, markup: PAW, delay: 0.9, size: 44 },
  ],
  "animales-wide": [
    { x: 12, y: 14, markup: FLOWER, delay: 0.3, size: 48 },
    { x: 36, y: 12, markup: PAW, delay: 0.8, size: 44 },
    { x: 62, y: 14, markup: GRASS, delay: 0.2, size: 56 },
    { x: 88, y: 13, markup: BUSH, delay: 1.1, size: 58 },
    { x: 18, y: 50, markup: BUSH, delay: 0.6, size: 64 },
    { x: 84, y: 50, markup: GRASS, delay: 1.3, size: 60 },
    { x: 34, y: 90, markup: PAW, delay: 0.4, size: 46 },
    { x: 70, y: 90, markup: FLOWER, delay: 0.9, size: 50 },
  ],
  mar: [
    { x: 14, y: 13, markup: BUBBLES, delay: 0.4, size: 42 },
    { x: 42, y: 12, markup: FISH, delay: 1, size: 54 },
    { x: 72, y: 13, markup: SHELL, delay: 0.6, size: 48 },
    { x: 20, y: 50, markup: BOAT, delay: 0.2, size: 82 },
    { x: 90, y: 49, markup: CORAL, delay: 0.8, size: 54 },
    { x: 12, y: 90, markup: WAVE, delay: 0, size: 62 },
    { x: 48, y: 91, markup: STARFISH, delay: 1.2, size: 46 },
    { x: 84, y: 90, markup: WAVE, delay: 0.7, size: 58 },
  ],
  otono: [
    { x: 16, y: 13, markup: MAPLE, delay: 0.2, size: 44 },
    { x: 44, y: 12, markup: LEAF, delay: 0.9, size: 50 },
    { x: 74, y: 13, markup: ACORN, delay: 0.4, size: 42 },
    { x: 18, y: 50, markup: MUSH, delay: 0.6, size: 62 },
    { x: 84, y: 50, markup: LEAF, delay: 1.2, size: 58 },
    { x: 16, y: 90, markup: MAPLE, delay: 1.4, size: 42 },
    { x: 48, y: 91, markup: MUSH, delay: 0.3, size: 56 },
    { x: 80, y: 90, markup: ACORN, delay: 0.8, size: 44 },
  ],
  navidad: [
    { x: 14, y: 13, markup: SNOW, delay: 0, size: 42 },
    { x: 42, y: 12, markup: BAUBLE, delay: 0.7, size: 44 },
    { x: 74, y: 13, markup: SNOW, delay: 1.1, size: 40 },
    { x: 18, y: 50, markup: PINE, delay: 0.4, size: 66 },
    { x: 86, y: 49, markup: GIFT, delay: 0.9, size: 58 },
    { x: 16, y: 90, markup: GIFT, delay: 1.3, size: 50 },
    { x: 48, y: 91, markup: SNOW, delay: 0.5, size: 44 },
    { x: 82, y: 90, markup: PINE, delay: 0.2, size: 58 },
  ],
};

const GROUND = {
  animales: `<svg viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 78c18-10 28 8 46 2 16-6 24 10 40 4 8-4 12 2 14 0v56H0z" fill="#e7f6d8"/>
    <path d="M0 104c22-12 36 6 54-2 14-6 28 8 46 2v36H0z" fill="#d3edb8"/>
    <path d="M0 124c20-6 40 4 60-2 16-4 28 4 40 0v16H0z" fill="#c3e4a4"/>
    <circle cx="12" cy="24" r="1.1" fill="#f6b73c" opacity="0.7"/>
    <circle cx="88" cy="18" r="0.9" fill="#f4826c" opacity="0.55"/>
  </svg>`,
  mar: `<svg viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 36c16 6 28-8 46-2 18 6 30-6 54 2v104H0z" fill="#e5f6fb"/>
    <path d="M0 62c14-8 26 8 42 2 18-8 28 8 42 0 8-4 12 2 16 0v76H0z" fill="#d2eef6"/>
    <path d="M0 92c18-10 32 8 50 0 16-8 30 6 50-2v48H0z" fill="#bfe6f3"/>
    <path d="M0 118c20-6 34 6 52-2 14-6 28 4 48 0v22H0z" fill="#a9dceb"/>
    <g fill="none" stroke="#fff" stroke-width="0.7" stroke-linecap="round" opacity="0.85">
      <path d="M4 58c8-3 12 3 18 0s10 3 16 0 10 3 16 0 8 2 14 0"/>
      <path d="M6 86c10-4 14 4 22 0s12 4 20 0 12 3 18 0"/>
      <path d="M8 112c8-3 14 3 20 0s10 3 18 0 12 2 16 0"/>
    </g>
  </svg>`,
  otono: `<svg viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 84c20-12 34 8 52 0 16-8 30 8 48 2v54H0z" fill="#f8e6cf"/>
    <path d="M0 108c24-10 40 8 58 0 14-6 26 6 42 2v30H0z" fill="#f0d2ae"/>
    <path d="M0 126c18-4 36 4 58-2 16-2 28 4 42 0v14H0z" fill="#e4c096"/>
    <circle cx="22" cy="20" r="1.2" fill="#e07a4c" opacity="0.45"/>
    <circle cx="74" cy="14" r="1" fill="#d4842f" opacity="0.4"/>
  </svg>`,
  navidad: `<svg viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 80c16-8 30 6 48 0 18-6 28 8 52 2v58H0z" fill="#f7fbfe"/>
    <path d="M0 106c22-8 36 6 56-2 16-6 28 6 44 2v34H0z" fill="#e7f2fa"/>
    <g fill="#d5e8f6">
      <circle cx="18" cy="22" r="1.1"/><circle cx="40" cy="14" r="0.8"/><circle cx="66" cy="26" r="1"/>
      <circle cx="84" cy="16" r="0.7"/><circle cx="28" cy="48" r="0.8"/><circle cx="72" cy="52" r="0.9"/>
    </g>
  </svg>`,
};

/** Fondo del capítulo: colinas, mar o nieve, a todo el papel. */
export function chapterScene(bookId) {
  return GROUND[bookId] || GROUND.animales;
}

/** Pegatinas del camino. Cada capítulo tiene las suyas. No hay gatos nuevos. */
export function pathDecor(bookId, columns = 3) {
  const wide = columns >= 4 ? DECOR[`${bookId}-wide`] : null;
  return (wide || DECOR[bookId] || DECOR.animales).map((bit) => ({ ...bit }));
}
