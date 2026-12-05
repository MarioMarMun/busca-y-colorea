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
  huerto: svg(
    `
    <path d="M28 60c2-22 4-28 4-28" fill="none" stroke="#6fa85a" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="32" cy="26" r="5" fill="#f6b73c" stroke="${INK}" stroke-width="1.3"/>
    <ellipse cx="32" cy="16" rx="3.4" ry="6" fill="#fff" stroke="${INK}" stroke-width="1.2"/>
    <ellipse cx="32" cy="36" rx="3.4" ry="6" fill="#fff" stroke="${INK}" stroke-width="1.2"/>
    <ellipse cx="22" cy="26" rx="6" ry="3.4" fill="#fff" stroke="${INK}" stroke-width="1.2"/>
    <ellipse cx="42" cy="26" rx="6" ry="3.4" fill="#fff" stroke="${INK}" stroke-width="1.2"/>
    <path d="M70 58c0-8 2-10 2-10" fill="none" stroke="#6fa85a" stroke-width="1.5" stroke-linecap="round"/>
    <circle cx="64" cy="42" r="7" fill="#9ccb62" stroke="${INK}" stroke-width="1.3"/>
    <circle cx="76" cy="40" r="8" fill="#b7d98a" stroke="${INK}" stroke-width="1.3"/>
    <path d="M104 58V34" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
    <ellipse cx="104" cy="28" rx="10" ry="7" fill="#f6b73c" stroke="${INK}" stroke-width="1.3"/>
    <ellipse cx="104" cy="22" rx="4" ry="3" fill="#6fa85a" stroke="${INK}" stroke-width="1.2"/>
    `,
    "Flor, uvas y una pera",
  ),
  cielo: svg(
    `
    <circle cx="28" cy="28" r="10" fill="#f6b73c" stroke="${INK}" stroke-width="1.4"/>
    <path d="M28 12v4M28 40v4M12 28h4M40 28h4M16 16l3 3M37 37l3 3M37 16l-3 3M16 37l3-3" stroke="#f6b73c" stroke-width="1.4" stroke-linecap="round"/>
    <ellipse cx="70" cy="36" rx="16" ry="8" fill="#fff" stroke="${INK}" stroke-width="1.4"/>
    <ellipse cx="58" cy="38" rx="10" ry="7" fill="#fff" stroke="${INK}" stroke-width="1.3"/>
    <ellipse cx="84" cy="38" rx="11" ry="7" fill="#fff" stroke="${INK}" stroke-width="1.3"/>
    <path d="M108 22c6 8 8 14 4 22-6-4-8-10-4-22z" fill="#f7f3ea" stroke="${INK}" stroke-width="1.3"/>
    <circle cx="112" cy="48" r="2" fill="none" stroke="${INK}" stroke-width="1.2"/>
    `,
    "Sol, nube y luna",
  ),
  bosque: svg(
    `
    <path d="M26 58l12-28 12 28z" fill="#6fa85a" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M22 58l16-36 16 36z" fill="#3f8a42" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <rect x="34" y="58" width="6" height="8" fill="#c47a3a" stroke="${INK}" stroke-width="1.1"/>
    <path d="M78 58c0-16 2-22 2-22" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M70 36c6-2 16-2 18 4 2 8-6 12-12 10-6 2-10-6-6-14z" fill="#d4534a" stroke="${INK}" stroke-width="1.3"/>
    <path d="M108 58c2-6 8-8 14-4" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
    <ellipse cx="112" cy="42" rx="8" ry="5" fill="#f6e2c4" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="110" cy="41" r="1" fill="${INK}"/>
    `,
    "Pino, seta y un búho",
  ),
  desierto: svg(
    `<path d="M16 58c18-16 40-8 70-2 16 4 28-2 38 2" fill="none" stroke="#e0a04a" stroke-width="2" stroke-linecap="round"/>
    <path d="M28 46c2-16 6-18 8-18 2 0 4 8 6 18" fill="#6fbf62" stroke="${INK}" stroke-width="1.3"/>
    <path d="M24 40h8M38 42h6" stroke="#3f8a42" stroke-width="1.4" stroke-linecap="round"/>
    <ellipse cx="78" cy="40" rx="14" ry="6" fill="#7ec8d4" stroke="${INK}" stroke-width="1.3"/>
    <path d="M108 58V28" stroke="#c4926a" stroke-width="2" stroke-linecap="round"/>
    <path d="M108 30c-12 2-16 8-10 10 8-2 12-6 10-10z" fill="#3f8a42" stroke="${INK}" stroke-width="1.2"/>`,
    "Cactus, oasis y palmera",
  ),
  montana: svg(
    `<path d="M18 58 L40 22 L62 58z" fill="#d5e4f0" stroke="${INK}" stroke-width="1.3"/>
    <path d="M40 22 L48 36 H32z" fill="#fff"/>
    <path d="M70 58 L96 28 L122 58z" fill="#8aa0b4" stroke="${INK}" stroke-width="1.3"/>
    <path d="M96 28 L104 42 H88z" fill="#fff"/>
    <path d="M48 58c8-4 16 2 24 0" fill="none" stroke="#6fa85a" stroke-width="1.4"/>`,
    "Dos picos con nieve",
  ),
  selva: svg(
    `<path d="M24 58c2-24 4-32 6-32" fill="none" stroke="#6a4630" stroke-width="2" stroke-linecap="round"/>
    <path d="M30 28c-14 2-18 8-12 10 8-4 12-6 12-10z" fill="#2f8a42" stroke="${INK}" stroke-width="1.2"/>
    <path d="M30 26c14 2 18 8 12 10-8-4-12-6-12-10z" fill="#6fbf62" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="78" cy="36" r="10" fill="#f6b73c" stroke="${INK}" stroke-width="1.3"/>
    <path d="M108 58c0-16 4-22 8-28" fill="none" stroke="#3f8a42" stroke-width="1.6" stroke-linecap="round"/>`,
    "Palmera y un loro",
  ),
  polo: svg(
    `<path d="M16 58 L36 28 L56 58z" fill="#f7fbfe" stroke="#7aa0b8" stroke-width="1.3"/>
    <path d="M64 58 L90 24 L116 58z" fill="#e7f4fb" stroke="#7aa0b8" stroke-width="1.3"/>
    <path d="M28 18c10-8 22-4 28 2" fill="none" stroke="#7ec4a0" stroke-width="2" stroke-linecap="round"/>
    <circle cx="40" cy="14" r="2" fill="#fff"/>`,
    "Icebergs y una aurora",
  ),
  espacio: svg(
    `<circle cx="32" cy="34" r="12" fill="#f0d48a" stroke="${INK}" stroke-width="1.3"/>
    <path d="M14 34c8-4 28-4 36 0" fill="none" stroke="#fff6e4" stroke-width="2"/>
    <circle cx="84" cy="28" r="8" fill="#e7eef8" stroke="${INK}" stroke-width="1.3"/>
    <path d="M108 48l6-16 6 16h-4l-2 8-2-8z" fill="#f6b73c" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="60" cy="16" r="1.4" fill="#fff"/><circle cx="100" cy="14" r="1" fill="#fff"/>`,
    "Planeta, luna y cohete",
  ),
  dulces: svg(
    `<circle cx="30" cy="36" r="12" fill="#f07098" stroke="${INK}" stroke-width="1.3"/>
    <circle cx="30" cy="36" r="4" fill="#fff6e8"/>
    <path d="M70 58V30" stroke="#f6e2c4" stroke-width="3" stroke-linecap="round"/>
    <circle cx="70" cy="26" r="10" fill="#f6b73c" stroke="${INK}" stroke-width="1.3"/>
    <path d="M100 40c8 0 14 6 14 12H100z" fill="#ec7aa6" stroke="${INK}" stroke-width="1.2"/>`,
    "Piruleta, helado y un donut",
  ),
  castillo: svg(
    `<path d="M22 58V30h16v28z" fill="#e7d7c0" stroke="${INK}" stroke-width="1.3"/>
    <path d="M22 30 L30 16 L38 30z" fill="#d45a4a"/>
    <path d="M70 58V24h22v34z" fill="#f4efe4" stroke="${INK}" stroke-width="1.3"/>
    <path d="M70 24 L81 10 L92 24z" fill="#d45a4a"/>
    <path d="M108 40h16l-4 6h-8z" fill="#f6c55a" stroke="${INK}" stroke-width="1.2"/>`,
    "Torres y una corona",
  ),
  pradera: svg(
    `<circle cx="28" cy="30" r="6" fill="#f6b73c" stroke="${INK}" stroke-width="1.2"/>
    <ellipse cx="28" cy="18" rx="4" ry="7" fill="#fff" stroke="${INK}" stroke-width="1.1"/>
    <ellipse cx="28" cy="42" rx="4" ry="7" fill="#fff" stroke="${INK}" stroke-width="1.1"/>
    <path d="M28 48v12" stroke="#6fa85a" stroke-width="1.6"/>
    <path d="M70 58c2-20 4-28 4-28s4 10 8 10 2-16 2-16 4 8 8 8" fill="none" stroke="#3f8a42" stroke-width="1.5" stroke-linecap="round"/>
    <ellipse cx="112" cy="40" rx="10" ry="6" fill="#ec7aa6" stroke="${INK}" stroke-width="1.2"/>`,
    "Margarita, hierba y amapola",
  ),
  granja: svg(
    `<path d="M16 58V34h28v24z" fill="#f0c48a" stroke="${INK}" stroke-width="1.3"/>
    <path d="M16 34 L30 18 L44 34z" fill="#a84838"/>
    <path d="M24 44h8v14h-8z" fill="#6a4630"/>
    <circle cx="78" cy="40" r="8" fill="#f7f1e4" stroke="${INK}" stroke-width="1.3"/>
    <path d="M78 32v16M70 40h16" stroke="#8a5a32" stroke-width="1.6"/>
    <path d="M108 58c0-16 2-20 2-20" stroke="#6fa85a" stroke-width="1.5"/>
    <ellipse cx="110" cy="32" rx="8" ry="5" fill="#f6b73c" stroke="${INK}" stroke-width="1.2"/>`,
    "Granero, molino y una gallina",
  ),
  circo: svg(
    `<path d="M18 58c6-22 16-30 28-30s22 8 28 30z" fill="#f07098" stroke="${INK}" stroke-width="1.3"/>
    <path d="M30 58c4-12 10-16 16-16s12 4 16 16" fill="#fff6e8"/>
    <circle cx="92" cy="36" r="10" fill="#f6b73c" stroke="${INK}" stroke-width="1.3"/>
    <path d="M112 58V22" stroke="${INK}" stroke-width="1.4"/>
    <path d="M112 24c10 4 14 10 10 16" fill="none" stroke="#45b3c8" stroke-width="1.4"/>`,
    "Carpa, pelota y trapecio",
  ),
  ciudad: svg(
    `<path d="M16 58V28h14v30z" fill="#d5e0ea" stroke="${INK}" stroke-width="1.2"/>
    <path d="M34 58V18h16v40z" fill="#f4f8fc" stroke="${INK}" stroke-width="1.2"/>
    <path d="M54 58V34h12v24z" fill="#c5d4e4" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="96" cy="30" r="6" fill="#f6b73c" stroke="${INK}" stroke-width="1.2"/>
    <path d="M96 36v22" stroke="${INK}" stroke-width="1.6"/>
    <path d="M112 58c8-6 16-6 20 0" fill="none" stroke="#6a8aaa" stroke-width="1.5"/>`,
    "Edificios y una farola",
  ),
  lago: svg(
    `<path d="M8 48c8-6 12 6 20 0s12 6 20 0 12 6 20 0 12 6 20 0 12 6 16 0" fill="none" stroke="#45b3c8" stroke-width="2" stroke-linecap="round"/>
    <path d="M24 40h36l-6 8H30z" fill="#f0c48a" stroke="${INK}" stroke-width="1.2"/>
    <path d="M40 40V22" stroke="#8a5a32" stroke-width="1.4"/>
    <path d="M40 24c10 2 14 8 12 12H40z" fill="#fff" stroke="${INK}" stroke-width="1.1"/>
    <path d="M100 56c2-18 4-24 2-30M112 58c1-16 2-22 0-28" fill="none" stroke="#3f8a42" stroke-width="1.6" stroke-linecap="round"/>`,
    "Olas, una barca y juncos",
  ),
  playa: svg(`<path d="M8 48c10-8 16 6 26 0s16 6 26 0 16 6 26 0 14 4 22 0" fill="none" stroke="#45b3c8" stroke-width="2" stroke-linecap="round"/><path d="M28 40c8-16 20-16 24 0" fill="#f6d36b" stroke="${INK}" stroke-width="1.2"/><circle cx="100" cy="28" r="8" fill="#f6b73c"/>`, "Ola y sombrilla"),
  dinosaurios: svg(`<path d="M20 58c8-20 20-28 36-20 8 4 10 14 4 20" fill="#8fbf62" stroke="${INK}" stroke-width="1.3"/><circle cx="48" cy="36" r="3" fill="${INK}"/><path d="M90 58c0-16 8-24 16-20" fill="none" stroke="#c47a3a" stroke-width="1.6"/>`, "Un dinosaurio"),
  piratas: svg(`<path d="M24 50h70l-10 12H34z" fill="#c4843a" stroke="${INK}" stroke-width="1.3"/><path d="M60 50V22" stroke="${INK}" stroke-width="1.5"/><path d="M60 24c16 4 20 12 16 18H60z" fill="#fff" stroke="${INK}" stroke-width="1.2"/>`, "Un galeón"),
  cocina: svg(`<path d="M30 58c0-16 4-20 16-20s16 4 16 20z" fill="#f0b48a" stroke="${INK}" stroke-width="1.3"/><path d="M36 28c-6-8 4-16 10-8" fill="none" stroke="#c4846a" stroke-width="1.4"/><circle cx="96" cy="36" r="12" fill="#f6d36b" stroke="${INK}" stroke-width="1.2"/>`, "Olla y un queso"),
  musica: svg(`<path d="M40 20v28" stroke="${INK}" stroke-width="1.6"/><ellipse cx="32" cy="48" rx="10" ry="6" fill="#c4a0d4" stroke="${INK}" stroke-width="1.2"/><path d="M80 24c16 4 22 16 16 24" fill="none" stroke="#a070b4" stroke-width="1.6"/><circle cx="108" cy="40" r="8" fill="#f6b73c" stroke="${INK}" stroke-width="1.2"/>`, "Notas y un disco"),
  deportes: svg(`<circle cx="36" cy="36" r="14" fill="#fff" stroke="${INK}" stroke-width="1.4"/><path d="M28 36h16M36 28v16" stroke="${INK}" stroke-width="1.2"/><path d="M80 50c10-18 28-18 32 0" fill="none" stroke="#3a9a62" stroke-width="2" stroke-linecap="round"/>`, "Un balón"),
  transporte: svg(`<path d="M16 46h40l8 10H22z" fill="#8eb4d4" stroke="${INK}" stroke-width="1.3"/><circle cx="28" cy="58" r="5" fill="${INK}"/><circle cx="50" cy="58" r="5" fill="${INK}"/><path d="M90 30h24v20H90z" fill="#f6b73c" stroke="${INK}" stroke-width="1.2"/>`, "Un coche"),
  jardin: svg(`<path d="M24 58c2-20 6-28 6-28s6 10 8 10" fill="none" stroke="#3a9a42" stroke-width="1.6" stroke-linecap="round"/><circle cx="70" cy="30" r="8" fill="#b07ad4" stroke="${INK}" stroke-width="1.2"/><path d="M70 38v20" stroke="#3a9a42" stroke-width="1.5"/><path d="M100 58c8-10 20-8 24 0" fill="#6fbf62" stroke="${INK}" stroke-width="1.2"/>`, "Lavanda y un seto"),
  invierno: svg(`<circle cx="40" cy="36" r="10" fill="#fff" stroke="#8ab0c8" stroke-width="1.3"/><circle cx="58" cy="40" r="8" fill="#fff" stroke="#8ab0c8" stroke-width="1.2"/><path d="M36 50v10M48 48v12" stroke="#c47a3a" stroke-width="1.4"/><circle cx="100" cy="24" r="2" fill="#fff"/><circle cx="112" cy="32" r="1.5" fill="#fff"/>`, "Un muñeco de nieve"),
  volcan: svg(`<path d="M20 58 L48 24 L76 58z" fill="#6a4030" stroke="${INK}" stroke-width="1.3"/><path d="M48 24c-6 8-4 14 0 18 4-6 8-8 6-16" fill="#e07848"/><circle cx="104" cy="30" r="8" fill="#f6d36b" stroke="${INK}" stroke-width="1.2"/>`, "Un volcán"),
  fiesta: svg(`<path d="M30 20l6 16h16l-12 10 4 16-14-10-14 10 4-16-12-10h16z" fill="#f6b73c" stroke="${INK}" stroke-width="1.2"/><circle cx="90" cy="36" r="10" fill="#e070a0" stroke="${INK}" stroke-width="1.2"/><path d="M108 50c6-10 14-8 16 2" fill="none" stroke="#45b3c8" stroke-width="1.6"/>`, "Estrella y un globo"),
  mercado: svg(`<path d="M20 40h80l-8 8H28z" fill="#e0a050" stroke="${INK}" stroke-width="1.3"/><path d="M30 40V28h16v12M54 40V24h16v16" stroke="${INK}" stroke-width="1.3"/><circle cx="100" cy="50" r="8" fill="#d4534a" stroke="${INK}" stroke-width="1.2"/>`, "Un puesto de fruta"),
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

function landmark(book, file) {
  const base = import.meta.env?.BASE_URL ?? "./";
  return `<img class="landmark" src="${base}mapas/${book}-${file}.png" alt="" draggable="false" />`;
}

const DECOR = {
  animales: [
    { x: 18, y: 34, markup: landmark("animales", "CONEJO"), delay: 0.2, size: 74 },
    { x: 50, y: 33, markup: PAW, delay: 0.5, size: 40 },
    { x: 84, y: 34, markup: landmark("animales", "FLOR"), delay: 0.9, size: 62 },
    { x: 16, y: 67, markup: landmark("animales", "PATO"), delay: 1.1, size: 70 },
    { x: 50, y: 67, markup: GRASS, delay: 0.3, size: 42 },
    { x: 84, y: 66, markup: landmark("animales", "RANA"), delay: 0.6, size: 66 },
  ],
  "animales-wide": [
    { x: 14, y: 13, markup: landmark("animales", "FLOR"), delay: 0.3, size: 64 },
    { x: 40, y: 12, markup: PAW, delay: 0.8, size: 42 },
    { x: 86, y: 13, markup: landmark("animales", "CONEJO"), delay: 0.2, size: 72 },
    { x: 16, y: 50, markup: landmark("animales", "PATO"), delay: 0.6, size: 78 },
    { x: 86, y: 50, markup: landmark("animales", "RANA"), delay: 1.1, size: 72 },
    { x: 28, y: 90, markup: GRASS, delay: 0.4, size: 48 },
    { x: 72, y: 90, markup: FLOWER, delay: 0.9, size: 50 },
  ],
  mar: [
    { x: 16, y: 13, markup: landmark("mar", "PEZ"), delay: 0.3, size: 70 },
    { x: 48, y: 12, markup: landmark("mar", "CONCHA"), delay: 0.8, size: 56 },
    { x: 82, y: 13, markup: landmark("mar", "BALLENA"), delay: 0.4, size: 80 },
    { x: 18, y: 50, markup: BOAT, delay: 0.2, size: 74 },
    { x: 86, y: 50, markup: landmark("mar", "CANGREJO"), delay: 0.9, size: 62 },
    { x: 14, y: 90, markup: WAVE, delay: 0, size: 60 },
    { x: 50, y: 91, markup: landmark("mar", "PULPO"), delay: 1.1, size: 52 },
    { x: 84, y: 90, markup: WAVE, delay: 0.6, size: 56 },
  ],
  otono: [
    { x: 16, y: 16, markup: landmark("otono", "HOJA"), delay: 0.2, size: 54 },
    { x: 48, y: 12, markup: landmark("otono", "CALABAZA"), delay: 0.7, size: 62 },
    { x: 84, y: 14, markup: landmark("otono", "BELLOTA"), delay: 0.4, size: 50 },
    { x: 16, y: 50, markup: landmark("otono", "SETA"), delay: 0.5, size: 60 },
    { x: 86, y: 50, markup: landmark("otono", "MANZANA"), delay: 1, size: 62 },
    { x: 18, y: 90, markup: MUSH, delay: 0.3, size: 48 },
    { x: 50, y: 91, markup: landmark("otono", "HOJA"), delay: 1.2, size: 48 },
    { x: 82, y: 90, markup: ACORN, delay: 0.6, size: 40 },
  ],
  navidad: [
    { x: 15, y: 13, markup: landmark("navidad", "COPO"), delay: 0.2, size: 56 },
    { x: 48, y: 12, markup: landmark("navidad", "CAMPANA"), delay: 0.7, size: 58 },
    { x: 84, y: 13, markup: landmark("navidad", "ESTRELLA"), delay: 1, size: 52 },
    { x: 16, y: 50, markup: landmark("navidad", "REGALO"), delay: 0.4, size: 64 },
    { x: 86, y: 50, markup: GIFT, delay: 0.9, size: 50 },
    { x: 16, y: 90, markup: landmark("navidad", "VELA"), delay: 1.1, size: 56 },
    { x: 50, y: 91, markup: SNOW, delay: 0.3, size: 42 },
    { x: 84, y: 90, markup: landmark("navidad", "ARBOL"), delay: 0.6, size: 64 },
  ],
  huerto: [
    { x: 16, y: 14, markup: FLOWER, delay: 0.2, size: 54 },
    { x: 50, y: 12, markup: BUSH, delay: 0.7, size: 58 },
    { x: 84, y: 14, markup: GRASS, delay: 0.4, size: 46 },
    { x: 16, y: 50, markup: LEAF, delay: 0.5, size: 48 },
    { x: 86, y: 50, markup: FLOWER, delay: 1, size: 52 },
    { x: 18, y: 90, markup: BUSH, delay: 0.3, size: 50 },
    { x: 50, y: 91, markup: GRASS, delay: 1.1, size: 44 },
    { x: 84, y: 90, markup: FLOWER, delay: 0.6, size: 46 },
  ],
  cielo: [
    { x: 16, y: 13, markup: icon(`<g ${S} stroke-width="1.6"><circle cx="40" cy="40" r="14" fill="#f6b73c"/><path d="M40 16v6M40 58v6M16 40h6M58 40h6M24 24l4 4M52 52l4 4M52 24l-4 4M24 52l4-4" stroke="#f6b73c" stroke-width="2"/></g>`), delay: 0.2, size: 52 },
    { x: 50, y: 12, markup: icon(`<g ${S} stroke-width="1.6" fill="#fff"><ellipse cx="28" cy="46" rx="16" ry="10"/><ellipse cx="48" cy="42" rx="18" ry="12"/><ellipse cx="40" cy="32" rx="14" ry="10"/></g>`), delay: 0.6, size: 64 },
    { x: 84, y: 14, markup: icon(`<g ${S} stroke-width="1.6"><path d="M48 18c10 14 12 24 4 40-12-8-14-20-4-40z" fill="#f7f3ea"/><circle cx="28" cy="36" r="6" fill="none"/></g>`), delay: 0.9, size: 48 },
    { x: 16, y: 52, markup: icon(`<g fill="none" stroke="#7eb6d6" stroke-width="1.8" stroke-linecap="round"><path d="M14 40c10-8 16 8 24 0s14 8 24 0"/></g>`), delay: 0.3, size: 56 },
    { x: 86, y: 50, markup: icon(`<g fill="#f6b73c" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"><path d="M40 14l5 12 13 2-10 8 3 13-11-7-11 7 3-13-10-8 13-2z"/></g>`), delay: 1.1, size: 40 },
    { x: 20, y: 90, markup: icon(`<g ${S} stroke-width="1.6" fill="#fff"><ellipse cx="30" cy="44" rx="14" ry="9"/><ellipse cx="50" cy="40" rx="16" ry="10"/></g>`), delay: 0.4, size: 58 },
    { x: 84, y: 90, markup: icon(`<g ${S} stroke-width="1.6"><circle cx="40" cy="40" r="10" fill="#f6b73c"/></g>`), delay: 0.8, size: 36 },
  ],
  bosque: [
    { x: 16, y: 14, markup: PINE, delay: 0.2, size: 58 },
    { x: 50, y: 12, markup: MUSH, delay: 0.7, size: 52 },
    { x: 84, y: 14, markup: LEAF, delay: 0.4, size: 48 },
    { x: 16, y: 50, markup: ACORN, delay: 0.5, size: 44 },
    { x: 86, y: 50, markup: PINE, delay: 1, size: 54 },
    { x: 18, y: 90, markup: GRASS, delay: 0.3, size: 46 },
    { x: 50, y: 91, markup: MUSH, delay: 1.2, size: 46 },
    { x: 82, y: 90, markup: BUSH, delay: 0.6, size: 50 },
  ],
  desierto: [
    { x: 16, y: 14, markup: icon(`<g ${S} stroke-width="1.6" fill="#6fbf62"><path d="M34 62V28c0-8 12-8 12 0v34z"/><path d="M36 44H22c-6 0-6-10 2-10h12z"/></g>`), delay: 0.2, size: 52 },
    { x: 50, y: 12, markup: icon(`<ellipse cx="40" cy="44" rx="22" ry="8" fill="#e7c48a" ${S} stroke-width="1.4"/>`), delay: 0.6, size: 64 },
    { x: 84, y: 14, markup: icon(`<ellipse cx="40" cy="40" rx="16" ry="8" fill="#7ec8d4" ${S} stroke-width="1.4"/>`), delay: 0.4, size: 48 },
    { x: 16, y: 52, markup: FLOWER, delay: 0.5, size: 40 },
    { x: 86, y: 50, markup: icon(`<g ${S} stroke-width="1.5" fill="#3f8a42"><path d="M40 62V24"/><path d="M40 28c-14 2-16 8-8 8 6-2 8-4 8-8z"/></g>`), delay: 1, size: 56 },
    { x: 18, y: 90, markup: GRASS, delay: 0.3, size: 42 },
    { x: 84, y: 90, markup: icon(`<circle cx="40" cy="40" r="10" fill="#f6b73c" ${S} stroke-width="1.4"/>`), delay: 0.8, size: 36 },
  ],
  montana: [
    { x: 16, y: 14, markup: icon(`<path d="M12 62 L40 16 L68 62z" fill="#d5e4f0" ${S} stroke-width="1.5"/>`), delay: 0.2, size: 58 },
    { x: 52, y: 12, markup: icon(`<path d="M16 64 L40 18 L64 64z" fill="#8aa0b4" ${S} stroke-width="1.5"/><path d="M40 18 L50 36 H30z" fill="#fff"/>`), delay: 0.6, size: 62 },
    { x: 84, y: 16, markup: PINE, delay: 0.4, size: 48 },
    { x: 16, y: 52, markup: icon(`<ellipse cx="40" cy="44" rx="18" ry="10" fill="#c5d4e0" ${S} stroke-width="1.4"/>`), delay: 0.5, size: 44 },
    { x: 86, y: 50, markup: BUSH, delay: 1, size: 46 },
    { x: 20, y: 90, markup: GRASS, delay: 0.3, size: 40 },
    { x: 84, y: 90, markup: PINE, delay: 0.8, size: 50 },
  ],
  selva: [
    { x: 16, y: 14, markup: icon(`<g ${S} stroke-width="1.5" fill="#2f8a42"><path d="M40 64c2-20 4-30 6-36"/><path d="M46 30c-16 2-20 10-12 10z"/><path d="M46 28c16 2 20 10 12 10z"/></g>`), delay: 0.2, size: 58 },
    { x: 50, y: 12, markup: FLOWER, delay: 0.7, size: 48 },
    { x: 84, y: 14, markup: LEAF, delay: 0.4, size: 46 },
    { x: 16, y: 52, markup: BUSH, delay: 0.5, size: 50 },
    { x: 86, y: 50, markup: icon(`<circle cx="40" cy="40" r="12" fill="#f6b73c" ${S} stroke-width="1.4"/>`), delay: 1, size: 40 },
    { x: 18, y: 90, markup: GRASS, delay: 0.3, size: 44 },
    { x: 84, y: 90, markup: LEAF, delay: 0.8, size: 42 },
  ],
  polo: [
    { x: 16, y: 14, markup: icon(`<path d="M16 62 L40 20 L64 62z" fill="#f7fbfe" stroke="#7aa0b8" stroke-width="1.5"/>`), delay: 0.2, size: 56 },
    { x: 52, y: 12, markup: SNOW, delay: 0.6, size: 48 },
    { x: 84, y: 14, markup: icon(`<path d="M20 24c12-10 28-6 36 4" fill="none" stroke="#7ec4a0" stroke-width="2" stroke-linecap="round"/>`), delay: 0.4, size: 52 },
    { x: 16, y: 52, markup: icon(`<circle cx="40" cy="40" r="8" fill="#fff" stroke="#7aa0b8" stroke-width="1.4"/>`), delay: 0.5, size: 36 },
    { x: 86, y: 50, markup: SNOW, delay: 1, size: 40 },
    { x: 20, y: 90, markup: icon(`<path d="M12 48h56" stroke="#c5d8ea" stroke-width="2" stroke-linecap="round"/>`), delay: 0.3, size: 48 },
    { x: 84, y: 90, markup: icon(`<path d="M24 56 L40 28 L56 56z" fill="#e7f4fb" stroke="#7aa0b8" stroke-width="1.4"/>`), delay: 0.8, size: 44 },
  ],
  espacio: [
    { x: 16, y: 14, markup: icon(`<circle cx="40" cy="40" r="14" fill="#f0d48a" ${S} stroke-width="1.4"/><path d="M16 40c8-4 40-4 48 0" fill="none" stroke="#fff" stroke-width="2"/>`), delay: 0.2, size: 52 },
    { x: 50, y: 12, markup: icon(`<path d="M40 14l4 10 11 1-8 7 2 11-9-6-9 6 2-11-8-7 11-1z" fill="#ffe7a8"/>`), delay: 0.6, size: 36 },
    { x: 84, y: 14, markup: icon(`<path d="M40 58l6-20 6 20h-4l-2 8-2-8z" fill="#f6b73c" ${S} stroke-width="1.3"/>`), delay: 0.4, size: 48 },
    { x: 16, y: 52, markup: icon(`<circle cx="40" cy="40" r="8" fill="#e7eef8" ${S} stroke-width="1.3"/>`), delay: 0.5, size: 36 },
    { x: 86, y: 50, markup: icon(`<path d="M40 16l3 8h8l-6 5 2 8-7-5-7 5 2-8-6-5h8z" fill="#fff"/>`), delay: 1, size: 32 },
    { x: 20, y: 90, markup: icon(`<circle cx="30" cy="40" r="3" fill="#fff"/><circle cx="50" cy="28" r="2" fill="#fff"/>`), delay: 0.3, size: 40 },
    { x: 84, y: 90, markup: icon(`<circle cx="40" cy="40" r="12" fill="#8a84b4" ${S} stroke-width="1.3"/>`), delay: 0.8, size: 40 },
  ],
  dulces: [
    { x: 16, y: 14, markup: icon(`<circle cx="40" cy="40" r="14" fill="#f07098" ${S} stroke-width="1.4"/><circle cx="40" cy="40" r="5" fill="#fff"/>`), delay: 0.2, size: 48 },
    { x: 50, y: 12, markup: icon(`<path d="M40 62V28" stroke="#f6e2c4" stroke-width="3"/><circle cx="40" cy="24" r="12" fill="#f6b73c" ${S} stroke-width="1.3"/>`), delay: 0.6, size: 52 },
    { x: 84, y: 14, markup: icon(`<path d="M22 40c8 0 14 8 18 8s10-8 18-8v16H22z" fill="#ec7aa6" ${S} stroke-width="1.3"/>`), delay: 0.4, size: 46 },
    { x: 16, y: 52, markup: icon(`<rect x="22" y="28" width="36" height="24" rx="4" fill="#c47a3a" ${S} stroke-width="1.3"/>`), delay: 0.5, size: 44 },
    { x: 86, y: 50, markup: FLOWER, delay: 1, size: 40 },
    { x: 20, y: 90, markup: icon(`<circle cx="40" cy="40" r="10" fill="#f6b73c" ${S} stroke-width="1.3"/>`), delay: 0.3, size: 36 },
    { x: 84, y: 90, markup: icon(`<circle cx="40" cy="40" r="12" fill="#fff" ${S} stroke-width="1.4"/><circle cx="40" cy="40" r="4" fill="#f07098"/>`), delay: 0.8, size: 40 },
  ],
  castillo: [
    { x: 16, y: 14, markup: icon(`<path d="M22 62V28h36v34z" fill="#e7d7c0" ${S} stroke-width="1.4"/><path d="M22 28 L40 12 L58 28z" fill="#d45a4a"/>`), delay: 0.2, size: 56 },
    { x: 50, y: 12, markup: icon(`<path d="M18 36h44l-6 10H24z" fill="#f6c55a" ${S} stroke-width="1.4"/>`), delay: 0.6, size: 44 },
    { x: 84, y: 14, markup: icon(`<path d="M28 62V24h24v38z" fill="#f4efe4" ${S} stroke-width="1.4"/><path d="M28 24 L40 10 L52 24z" fill="#d45a4a"/>`), delay: 0.4, size: 52 },
    { x: 16, y: 52, markup: icon(`<path d="M20 40h40v8H20z" fill="#c4a07a" ${S} stroke-width="1.3"/>`), delay: 0.5, size: 48 },
    { x: 86, y: 50, markup: icon(`<path d="M24 50h32l-4 8H28z" fill="#d45a4a" ${S} stroke-width="1.3"/>`), delay: 1, size: 40 },
    { x: 20, y: 90, markup: BUSH, delay: 0.3, size: 42 },
    { x: 84, y: 90, markup: icon(`<path d="M40 18v10M30 24h20" stroke="#8a5a32" stroke-width="1.6" stroke-linecap="round"/>`), delay: 0.8, size: 36 },
  ],
  pradera: [
    { x: 16, y: 14, markup: FLOWER, delay: 0.2, size: 52 },
    { x: 50, y: 12, markup: GRASS, delay: 0.6, size: 46 },
    { x: 84, y: 14, markup: icon(`<ellipse cx="40" cy="40" rx="12" ry="8" fill="#ec7aa6" ${S} stroke-width="1.3"/>`), delay: 0.4, size: 40 },
    { x: 16, y: 52, markup: BUSH, delay: 0.5, size: 48 },
    { x: 86, y: 50, markup: icon(`<g fill="none" stroke="#3f8a42" stroke-width="1.6" stroke-linecap="round"><path d="M24 56c2-16 6-22 6-22M40 58c1-20 4-28 2-32M54 56c2-14 4-18 3-24"/></g>`), delay: 1, size: 44 },
    { x: 18, y: 90, markup: LEAF, delay: 0.3, size: 40 },
    { x: 84, y: 90, markup: FLOWER, delay: 0.8, size: 42 },
  ],
  granja: [
    { x: 16, y: 14, markup: icon(`<path d="M14 60V32h40v28z" fill="#f0c48a" ${S} stroke-width="1.4"/><path d="M14 32 L34 14 L54 32z" fill="#a84838"/>`), delay: 0.2, size: 56 },
    { x: 50, y: 12, markup: icon(`<path d="M40 64V30" stroke="#8a5a32" stroke-width="2"/><path d="M40 32 L40 16M40 32 L58 42M40 32 L22 42" stroke="#c47a3a" stroke-width="2" stroke-linecap="round"/>`), delay: 0.6, size: 52 },
    { x: 84, y: 14, markup: icon(`<ellipse cx="40" cy="40" rx="16" ry="10" fill="#f6e2c4" ${S} stroke-width="1.4"/>`), delay: 0.4, size: 44 },
    { x: 16, y: 52, markup: GRASS, delay: 0.5, size: 42 },
    { x: 86, y: 50, markup: icon(`<circle cx="40" cy="36" r="10" fill="#f6b73c" ${S} stroke-width="1.3"/><path d="M40 46v14" stroke="#6fa85a" stroke-width="1.6"/>`), delay: 1, size: 40 },
    { x: 20, y: 90, markup: FLOWER, delay: 0.3, size: 40 },
    { x: 84, y: 90, markup: BUSH, delay: 0.8, size: 46 },
  ],
  circo: [
    { x: 16, y: 14, markup: icon(`<path d="M12 62c8-28 18-36 28-36s20 8 28 36z" fill="#f07098" ${S} stroke-width="1.4"/>`), delay: 0.2, size: 56 },
    { x: 50, y: 12, markup: icon(`<circle cx="40" cy="40" r="14" fill="#f6b73c" ${S} stroke-width="1.4"/>`), delay: 0.6, size: 40 },
    { x: 84, y: 14, markup: icon(`<path d="M40 16l3 8 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#ec7aa6"/>`), delay: 0.4, size: 36 },
    { x: 16, y: 52, markup: icon(`<path d="M24 58V20" stroke="${INK}" stroke-width="1.6"/><path d="M24 22c12 4 16 10 12 16" fill="none" stroke="#45b3c8" stroke-width="1.5"/>`), delay: 0.5, size: 48 },
    { x: 86, y: 50, markup: icon(`<circle cx="40" cy="40" r="12" fill="#fff" ${S} stroke-width="1.4"/><circle cx="34" cy="36" r="2" fill="${INK}"/><circle cx="46" cy="36" r="2" fill="${INK}"/><path d="M34 46c4 4 8 4 12 0" fill="none" stroke="${INK}"/>`), delay: 1, size: 44 },
    { x: 20, y: 90, markup: icon(`<rect x="22" y="30" width="36" height="22" rx="3" fill="#d45a4a" ${S} stroke-width="1.3"/>`), delay: 0.3, size: 42 },
    { x: 84, y: 90, markup: icon(`<circle cx="28" cy="40" r="6" fill="#f6b73c"/><circle cx="48" cy="32" r="5" fill="#45b3c8"/><circle cx="52" cy="48" r="4" fill="#ec7aa6"/>`), delay: 0.8, size: 40 },
  ],
  ciudad: [
    { x: 16, y: 14, markup: icon(`<path d="M16 64V24h20v40zM40 64V14h24v50z" fill="#d5e0ea" ${S} stroke-width="1.4"/>`), delay: 0.2, size: 56 },
    { x: 50, y: 12, markup: icon(`<circle cx="40" cy="22" r="8" fill="#f6b73c" ${S} stroke-width="1.3"/><path d="M40 30v32" stroke="${INK}" stroke-width="2"/>`), delay: 0.6, size: 48 },
    { x: 84, y: 14, markup: icon(`<path d="M18 48h44v10H18z" fill="#f6b73c" ${S} stroke-width="1.3"/>`), delay: 0.4, size: 44 },
    { x: 16, y: 52, markup: BUSH, delay: 0.5, size: 42 },
    { x: 86, y: 50, markup: icon(`<circle cx="28" cy="40" r="8" fill="#3a8a42"/><circle cx="52" cy="40" r="8" fill="#d45a4a" ${S} stroke-width="1.3"/>`), delay: 1, size: 40 },
    { x: 20, y: 90, markup: icon(`<path d="M14 44h52l-8 8H22z" fill="#f0c48a" ${S} stroke-width="1.3"/>`), delay: 0.3, size: 52 },
    { x: 84, y: 90, markup: GRASS, delay: 0.8, size: 40 },
  ],
  lago: [
    { x: 16, y: 14, markup: icon(`<g fill="none" stroke="#45b3c8" stroke-width="2" stroke-linecap="round"><path d="M8 36c8-6 14 6 22 0s14 6 22 0 12 4 20 0"/><path d="M8 50c8-5 14 5 22 0s14 5 22 0"/></g>`), delay: 0.2, size: 56 },
    { x: 50, y: 12, markup: icon(`<path d="M16 44h48l-8 10H24z" fill="#f0c48a" ${S} stroke-width="1.4"/><path d="M40 44V20" stroke="#8a5a32" stroke-width="2"/><path d="M40 22c12 2 16 8 12 14H40z" fill="#fff"/>`), delay: 0.6, size: 52 },
    { x: 84, y: 14, markup: icon(`<g fill="none" stroke="#3f8a42" stroke-width="2" stroke-linecap="round"><path d="M28 60c2-20 4-28 2-36M40 62c1-24 2-32 0-40M52 60c2-18 4-24 2-32"/></g>`), delay: 0.4, size: 48 },
    { x: 16, y: 52, markup: icon(`<ellipse cx="40" cy="40" rx="16" ry="8" fill="#8fd27a" ${S} stroke-width="1.3"/>`), delay: 0.5, size: 44 },
    { x: 86, y: 50, markup: icon(`<path d="M20 40c10-8 20-8 28 0-8 2-16 0-20 4-6-2-8-2-8-4z" fill="#fff" ${S} stroke-width="1.3"/>`), delay: 1, size: 46 },
    { x: 20, y: 90, markup: icon(`<path d="M10 40c8-4 12 4 18 0s10 4 16 0" fill="none" stroke="#7eb6d6" stroke-width="1.8" stroke-linecap="round"/>`), delay: 0.3, size: 48 },
    { x: 84, y: 90, markup: FLOWER, delay: 0.8, size: 40 },
  ],
};

function paperSheet(id, d, fill, edge) {
  return `<g>
    <path d="${d}" fill="rgba(42,28,16,0.4)" transform="translate(0 9)" filter="url(#${id}-shade)"/>
    <path d="${d}" fill="${edge}" transform="translate(0.4 -10)"/>
    <path d="${d}" fill="${fill}"/>
    <path d="${d}" fill="none" stroke="rgba(255,252,245,0.72)" stroke-width="0.7" transform="translate(0 -1.6)"/>
    <path d="${d}" fill="none" stroke="rgba(90,50,20,0.28)" stroke-width="0.45" transform="translate(0.8 1.2)"/>
  </g>`;
}

function ground(id, body) {
  return `<svg viewBox="0 0 100 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1">${body.sky}</linearGradient>
      <linearGradient id="${id}-a" x1="0" y1="0" x2="0" y2="1">${body.a}</linearGradient>
      <linearGradient id="${id}-b" x1="0" y1="0" x2="0" y2="1">${body.b}</linearGradient>
      <linearGradient id="${id}-c" x1="0" y1="0" x2="0" y2="1">${body.c}</linearGradient>
      <filter id="${id}-shade" x="-15%" y="-25%" width="130%" height="160%">
        <feGaussianBlur stdDeviation="0.85"/>
      </filter>
    </defs>
    <rect width="100" height="150" fill="url(#${id}-sky)"/>
    ${body.far}
    ${paperSheet(id, body.hillA, `url(#${id}-a)`, body.edge)}
    ${paperSheet(id, body.hillB, `url(#${id}-b)`, body.edge)}
    ${paperSheet(id, body.hillC, `url(#${id}-c)`, body.lip)}
    ${body.near}
  </svg>`;
}

const GROUND = {
  animales: ground("an", {
    sky: `<stop offset="0" stop-color="#fff4d8"/><stop offset="1" stop-color="#f7e7cf"/>`,
    a: `<stop offset="0" stop-color="#e7f3c8"/><stop offset="1" stop-color="#c9e4a4"/>`,
    b: `<stop offset="0" stop-color="#d5ebb4"/><stop offset="1" stop-color="#b4d68e"/>`,
    c: `<stop offset="0" stop-color="#c3e09a"/><stop offset="1" stop-color="#9ec87a"/>`,
    edge: "#6d9a52",
    lip: "#4f7a3c",
    hillA: "M0 74c6-10 11 6 16-2 7-12 8 8 16-4 9-14 10 10 18-2 8-12 12 8 18 0 7-8 14 4 18-2 6-8 10 2 14 0v82H0z",
    hillB: "M0 102c8-14 14 8 22-4 8-12 12 8 20-2 9-10 14 8 22 0 8-8 12 4 20-2 6-6 10 2 16 0v56H0z",
    hillC: "M0 124c10-10 16 6 26-2 8-8 14 6 24-1 10-8 16 4 28 0 8-4 12 2 22 0v28H0z",
    far: `<circle cx="58" cy="11" r="5.6" fill="#e7c56a"/><circle cx="58" cy="11" r="3.6" fill="#ffe7a3"/>
      <ellipse cx="9" cy="42" rx="7" ry="2.6" fill="#8fbf6a"/>
      <ellipse cx="9" cy="40" rx="6" ry="2.2" fill="#c5e6a4"/>
      <ellipse cx="93" cy="46" rx="6" ry="2.4" fill="#6f9a48"/>
      <ellipse cx="93" cy="44" rx="5" ry="2" fill="#b7d98a"/>`,
    near: `<ellipse cx="28" cy="118" rx="2.2" ry="1.1" fill="#f4826c" transform="rotate(-18 28 118)"/>
      <ellipse cx="74" cy="110" rx="1.8" ry="0.9" fill="#f6b73c" transform="rotate(16 74 110)"/>
      <ellipse cx="40" cy="134" rx="1.4" ry="0.7" fill="#f7b98f"/>`,
  }),
  mar: ground("ma", {
    sky: `<stop offset="0" stop-color="#f4fbfe"/><stop offset="1" stop-color="#d7f0f8"/>`,
    a: `<stop offset="0" stop-color="#d9f1f8"/><stop offset="1" stop-color="#b7e2f2"/>`,
    b: `<stop offset="0" stop-color="#bfe6f4"/><stop offset="1" stop-color="#8fd0e4"/>`,
    c: `<stop offset="0" stop-color="#f6e2c4"/><stop offset="1" stop-color="#e7c9a0"/>`,
    edge: "#6aa8bc",
    lip: "#d7b48a",
    hillA: "M0 62c8 8 14-10 24-2 10 8 14-12 24-2 12 8 14-6 22 2 8 6 12-4 18 2 6 4 8-2 12 2v86H0z",
    hillB: "M0 90c8-12 16 8 26 0 10-10 16 8 26 0 12-8 16 6 24-2 8-6 12 4 24 0v60H0z",
    hillC: "M0 120c10-8 18 6 30-2 12-8 16 6 28-1 10-6 16 4 28 0 8-3 10 2 14 0v32H0z",
    far: `<ellipse cx="24" cy="16" rx="11" ry="3.4" fill="#fff"/><ellipse cx="72" cy="20" rx="14" ry="3.6" fill="#fff"/>
      <path d="M70 46c6-8 14-6 16 2 2-8 10-6 12 2v6H66z" fill="#cfe8d4"/>
      <path d="M76 48c3-3 6-2 6 2" fill="none" stroke="#7eae78" stroke-width="0.5"/>`,
    near: `<g fill="none" stroke="#fff" stroke-width="0.7" stroke-linecap="round">
        <path d="M4 70c8-3 12 3 18 0s10 3 16 0 10 3 16 0"/>
        <path d="M8 96c8-3 14 3 20 0s10 3 18 0"/>
      </g>
      <circle cx="22" cy="74" r="0.9" fill="#fff"/>
      <circle cx="30" cy="70" r="0.55" fill="#fff"/>
      <circle cx="78" cy="100" r="0.7" fill="#fff"/>
      <ellipse cx="36" cy="128" rx="1.4" ry="0.7" fill="#e7c9a0"/>
      <ellipse cx="62" cy="124" rx="1.1" ry="0.55" fill="#f3d7b4"/>`,
  }),
  otono: ground("ot", {
    sky: `<stop offset="0" stop-color="#f8d7a8"/><stop offset="1" stop-color="#fbe7cf"/>`,
    a: `<stop offset="0" stop-color="#f6d2ae"/><stop offset="1" stop-color="#e2b184"/>`,
    b: `<stop offset="0" stop-color="#efc496"/><stop offset="1" stop-color="#d9a36e"/>`,
    c: `<stop offset="0" stop-color="#e2b07a"/><stop offset="1" stop-color="#c48958"/>`,
    edge: "#c48448",
    lip: "#a86830",
    hillA: "M0 80c8-16 12 8 20-6 8-14 12 10 20-4 10-14 12 10 20-2 8-10 14 6 22 0 6-6 10 2 18 0v78H0z",
    hillB: "M0 108c10-12 16 8 28-2 10-10 16 8 28 0 12-8 16 6 26-2 8-6 12 4 18 0v44H0z",
    hillC: "M0 128c12-8 18 6 30-2 10-6 16 4 28-1 12-6 16 4 26 0 8-3 10 2 16 0v24H0z",
    far: `<circle cx="70" cy="9" r="4.2" fill="#f6c56a"/><circle cx="70" cy="9" r="2.8" fill="#ffe29a"/>
      <ellipse cx="8" cy="48" rx="6.5" ry="3" fill="#d4925a"/>
      <ellipse cx="14" cy="46" rx="4.5" ry="2.4" fill="#e0a86a"/>
      <ellipse cx="94" cy="52" rx="5.5" ry="2.6" fill="#c47a4a"/>`,
    near: `<g fill="#c45a3a">
        <ellipse cx="34" cy="96" rx="2.2" ry="1.1" transform="rotate(-24 34 96)"/>
        <ellipse cx="72" cy="102" rx="1.8" ry="0.9" transform="rotate(18 72 102)"/>
        <ellipse cx="46" cy="136" rx="1.6" ry="0.8" transform="rotate(-12 46 136)"/>
      </g>
      <g fill="none" stroke="#a86838" stroke-width="0.55" stroke-linecap="round">
        <path d="M32 118c1-4 2-4 2.2 0M35 119c1-5 2-5 2 0M66 124c1-4 2-4 2 0"/>
      </g>
      <circle cx="24" cy="122" r="0.7" fill="#a86838"/><circle cx="80" cy="130" r="0.6" fill="#c47a3a"/>`,
  }),
  navidad: ground("nv", {
    sky: `<stop offset="0" stop-color="#e7f1f8"/><stop offset="1" stop-color="#f7fbfe"/>`,
    a: `<stop offset="0" stop-color="#f7fbfe"/><stop offset="1" stop-color="#e4f0f8"/>`,
    b: `<stop offset="0" stop-color="#e7f2fa"/><stop offset="1" stop-color="#d5e6f2"/>`,
    c: `<stop offset="0" stop-color="#d5e6f2"/><stop offset="1" stop-color="#c5d8ea"/>`,
    edge: "#c5d6e6",
    lip: "#aebfd0",
    hillA: "M0 82c8-14 14 8 24-4 10-12 14 8 24-2 10-10 16 6 22 0 8-6 14 4 18-1 6-6 10 2 12 0v70H0z",
    hillB: "M0 110c10-10 18 6 30-2 12-8 16 6 28 0 10-6 16 4 24-1 8-4 12 2 18 0v42H0z",
    hillC: "M0 130c12-6 20 4 32-2 12-6 18 4 30 0 10-4 16 2 24 0 8-2 10 2 14 0v20H0z",
    far: `<circle cx="62" cy="12" r="3.2" fill="#fff"/><circle cx="62" cy="12" r="1.6" fill="#f7f3ea"/>
      <g fill="#fff">
        <circle cx="14" cy="18" r="0.7"/><circle cx="28" cy="10" r="0.5"/><circle cx="40" cy="22" r="0.6"/>
        <circle cx="78" cy="16" r="0.55"/><circle cx="90" cy="26" r="0.7"/><circle cx="22" cy="32" r="0.45"/>
      </g>`,
    near: `<g fill="#fff">
        <circle cx="30" cy="96" r="0.7"/><circle cx="48" cy="104" r="0.5"/><circle cx="70" cy="98" r="0.6"/>
        <circle cx="18" cy="120" r="0.55"/><circle cx="84" cy="118" r="0.7"/><circle cx="56" cy="132" r="0.45"/>
      </g>
      <path d="M34 116c2-5 3-5 4 0" fill="none" stroke="#b7c9d6" stroke-width="0.45" stroke-linecap="round"/>`,
  }),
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
