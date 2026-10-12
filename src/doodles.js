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
