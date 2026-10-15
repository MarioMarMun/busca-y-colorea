/**
 * Dioramas de papel, sin personajes: bosque, mar, otoño e invierno.
 * Cada pieza es un recorte con canto oscuro, para que se vea el grosor.
 */

function tree(leaf, dark) {
  return `<svg viewBox="0 0 90 120" aria-hidden="true">
    <ellipse cx="46" cy="112" rx="24" ry="5" fill="rgba(50,28,12,.2)"/>
    <path d="M40 114h12l-1-34h-10z" fill="#5c3a22"/>
    <path d="M38 112h12l-1-32h-10z" fill="#8d5a34"/>
    <path d="M45 86c-22 10-30-6-20-20-10-2-12-16-2-22 2-16 18-22 24-8 12-8 26 2 20 16 10 2 10 16-2 20-2 14-10 24-20 14z" fill="${dark}" transform="translate(0 9)"/>
    <path d="M45 82c-22 10-30-6-20-20-10-2-12-16-2-22 2-16 18-22 24-8 12-8 26 2 20 16 10 2 10 16-2 20-2 14-10 24-20 14z" fill="${leaf}"/>
    <path d="M36 70c8-2 14 2 16 8" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2" stroke-linecap="round"/>
  </svg>`;
}

function hill(color, dark, path) {
  return `<svg viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true">
    <path d="${path}" fill="rgba(42,28,16,0.38)" transform="translate(0 18)"/>
    <path d="${path}" fill="${dark}" transform="translate(0 12)"/>
    <path d="${path}" fill="${color}"/>
  </svg>`;
}

function wave(color, dark) {
  return `<svg viewBox="0 0 220 48" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 22c18-14 32 12 54 0s32 12 54 0 32 12 54 0 30 10 58 0v26H0z" fill="rgba(30,50,70,0.32)" transform="translate(0 14)"/>
    <path d="M0 20c18-14 32 12 54 0s32 12 54 0 32 12 54 0 30 10 58 0v28H0z" fill="${dark}" transform="translate(0 10)"/>
    <path d="M0 16c18-14 32 12 54 0s32 12 54 0 32 12 54 0 30 10 58 0v24H0z" fill="${color}"/>
  </svg>`;
}

function pine(leaf, dark) {
  return `<svg viewBox="0 0 80 120" aria-hidden="true">
    <ellipse cx="40" cy="114" rx="20" ry="4.5" fill="rgba(40,30,20,.18)"/>
    <path d="M36 116h10l-1-18h-8z" fill="#6a4a30"/>
    <path d="M40 100l26 6-26-28-26 28z" fill="${dark}" transform="translate(0 9)"/>
    <path d="M40 78l22 6-22-24-22 24z" fill="${dark}" transform="translate(0 9)"/>
    <path d="M40 58l18 5-18-22-18 22z" fill="${dark}" transform="translate(0 9)"/>
    <path d="M40 96l26 6-26-28-26 28z" fill="${leaf}"/>
    <path d="M40 74l22 6-22-24-22 24z" fill="#eef6fb"/>
    <path d="M40 54l18 5-18-22-18 22z" fill="${leaf}"/>
  </svg>`;
}

const HILL_A = "M0 46c22-28 40 8 70-8 24-12 40 16 70 2 18-8 36 6 60-2v42H0z";
const HILL_B = "M0 36c28-20 48 10 86-4 30-10 40 14 70 0 22-8 28 6 44-2v50H0z";

const WORLDS = {
  animales: {
    sky: "linear-gradient(180deg,#f6e7c4 0%,#d9f0c8 58%,#b7dd9a 100%)",
    pieces: [
      { style: "left:-6%;bottom:22%;width:114%;height:40%;--stand:52deg;--z:1;--d:0s", svg: hill("#c5e6ae", "#6f9a50", HILL_A) },
      { style: "left:-8%;bottom:0;width:118%;height:34%;--stand:32deg;--z:3;--d:.08s", svg: hill("#8ec96a", "#3f7a38", HILL_B) },
      { style: "left:-2%;bottom:20%;width:36%;--stand:58deg;--z:4;--d:.16s;--dur:5.6s", svg: tree("#6fbf62", "#2f6234") },
      { style: "right:-2%;bottom:24%;width:40%;--stand:54deg;--z:4;--d:.28s;--dur:6.1s", svg: tree("#8fd27a", "#3d7040") },
      { style: "left:34%;bottom:4%;width:24%;--stand:44deg;--z:5;--d:.2s", svg: tree("#b6e39a", "#5a9450") },
    ],
  },
  mar: {
    sky: "linear-gradient(180deg,#f3fbfe 0%,#c5ecf6 46%,#7ec4de 100%)",
    pieces: [
      { style: "left:-8%;bottom:34%;width:48%;height:26%;--stand:48deg;--z:1;--d:.05s", svg: hill("#d7f4c8", "#7eae6a", "M0 40c20-24 36 6 60-4 16-6 24 8 40 0v36H0z") },
      { style: "left:-6%;bottom:20%;width:112%;height:26%;--stand:38deg;--z:2;--d:0s", svg: wave("#7ec8e0", "#3d86a4") },
      { style: "left:-8%;bottom:8%;width:116%;height:24%;--stand:30deg;--z:3;--d:.12s", svg: wave("#b7e4c7", "#5a9a84") },
      { style: "left:-4%;bottom:0;width:108%;height:18%;--stand:24deg;--z:4;--d:.2s", svg: wave("#e7f7fb", "#9ec4d4") },
      {
        style: "right:6%;bottom:26%;width:30%;--stand:56deg;--z:5;--d:.18s;--dur:5.4s",
        svg: `<svg viewBox="0 0 90 70" aria-hidden="true">
          <ellipse cx="46" cy="64" rx="26" ry="4" fill="rgba(30,50,70,.18)"/>
          <path d="M16 46h58l-8 8H24z" fill="#c9844a" transform="translate(0 9)"/>
          <path d="M14 42h58l-8 8H22z" fill="#f0c48a"/>
          <path d="M46 42V16" stroke="#8a5a32" stroke-width="3"/>
          <path d="M46 18c16 4 22 14 18 22H46z" fill="#f7f1e4" transform="translate(1 2)"/>
          <path d="M46 16c16 4 22 14 18 22H46z" fill="#fffdf8"/>
        </svg>`,
      },
    ],
  },
  otono: {
    sky: "linear-gradient(180deg,#f8e0b4 0%,#f3c98a 52%,#e7a15a 100%)",
    pieces: [
      { style: "left:-6%;bottom:20%;width:114%;height:38%;--stand:50deg;--z:1", svg: hill("#e7b56a", "#b46830", HILL_A) },
      { style: "left:-6%;bottom:0;width:114%;height:30%;--stand:30deg;--z:2;--d:.06s", svg: hill("#dd8a48", "#8a4418", HILL_B) },
      { style: "left:-2%;bottom:18%;width:38%;--stand:56deg;--z:3;--d:.14s", svg: tree("#e07a32", "#8a3818") },
      { style: "right:0;bottom:20%;width:36%;--stand:52deg;--z:3;--d:.26s;--dur:5.8s", svg: tree("#f0a04a", "#a45418") },
      {
        style: "left:38%;bottom:10%;width:16%;--stand:30deg;--z:4;--d:.2s",
        svg: `<svg viewBox="0 0 60 70" aria-hidden="true">
          <ellipse cx="30" cy="64" rx="16" ry="4" fill="rgba(80,40,10,.18)"/>
          <path d="M30 60c-14 0-18-16-8-20 2-10 16-12 16-2 8-4 16 4 12 12 2 8-6 10-20 10z" fill="#c45a38" transform="translate(0 9)"/>
          <path d="M30 56c-14 0-18-16-8-20 2-10 16-12 16-2 8-4 16 4 12 12 2 8-6 10-20 10z" fill="#f07048"/>
          <rect x="27" y="28" width="6" height="8" rx="2" fill="#f6e2b8"/>
        </svg>`,
      },
      { flutter: true, style: "left:18%;top:12%;width:10%;--z:5;--d:.1s;--dur:3.4s", svg: leaf("#e25b2a") },
      { flutter: true, style: "left:62%;top:8%;width:8%;--z:5;--d:.6s;--dur:4.1s", svg: leaf("#f0a03a") },
      { flutter: true, style: "left:46%;top:18%;width:7%;--z:5;--d:1s;--dur:3.8s", svg: leaf("#c44828") },
    ],
  },
  navidad: {
    sky: "linear-gradient(180deg,#f7fbfe 0%,#d5e6f4 70%,#e7eef5 100%)",
    pieces: [
      { style: "left:-6%;bottom:18%;width:114%;height:36%;--stand:48deg;--z:1", svg: hill("#f4f8fb", "#b7c8d8", HILL_A) },
      { style: "left:-8%;bottom:0;width:116%;height:28%;--stand:30deg;--z:2;--d:.08s", svg: hill("#e7f0f7", "#9eb0c4", HILL_B) },
      { style: "left:2%;bottom:16%;width:32%;--stand:56deg;--z:3;--d:.12s", svg: pine("#3f8f62", "#1d5340") },
      { style: "right:4%;bottom:18%;width:36%;--stand:52deg;--z:3;--d:.24s;--dur:6s", svg: pine("#2f7a56", "#143828") },
      { flutter: true, style: "left:22%;top:10%;width:7%;--z:5;--d:.2s;--dur:4.4s", svg: flake() },
      { flutter: true, style: "left:70%;top:14%;width:6%;--z:5;--d:.8s;--dur:5s", svg: flake() },
      { flutter: true, style: "left:48%;top:6%;width:5%;--z:5;--d:1.3s;--dur:3.6s", svg: flake() },
    ],
  },
  cielo: {
    sky: "linear-gradient(180deg,#fff6e4 0%,#c5e4f8 46%,#8ec8ee 100%)",
    pieces: [
      { style: "left:-8%;bottom:18%;width:116%;height:36%;--stand:46deg;--z:1", svg: hill("#f7fbfe", "#9ec4de", HILL_A) },
      { style: "left:-6%;bottom:0;width:114%;height:28%;--stand:28deg;--z:2;--d:.08s", svg: hill("#d7eef8", "#6aa4c4", HILL_B) },
      { style: "left:8%;bottom:28%;width:28%;--stand:40deg;--z:3;--d:.12s", svg: cloud() },
      { style: "right:6%;bottom:34%;width:34%;--stand:48deg;--z:3;--d:.28s;--dur:6s", svg: cloud() },
      { style: "left:40%;bottom:46%;width:18%;--stand:20deg;--z:4;--d:.2s", svg: sunDisc() },
    ],
  },
  huerto: {
    sky: "linear-gradient(180deg,#fff3d4 0%,#d7efb4 50%,#8fce72 100%)",
    pieces: [
      { style: "left:-8%;bottom:16%;width:118%;height:38%;--stand:48deg;--z:1", svg: hill("#c6e59a", "#5e8a3a", HILL_A) },
      { style: "left:-6%;bottom:0;width:116%;height:26%;--stand:28deg;--z:2;--d:.06s", svg: hill("#8fce6a", "#3d6e28", HILL_B) },
      { style: "left:4%;bottom:18%;width:30%;--stand:52deg;--z:3;--d:.16s", svg: hedge("#6fbf62", "#2f6234") },
      { style: "right:2%;bottom:20%;width:34%;--stand:56deg;--z:4;--d:.26s;--dur:5.8s", svg: hedge("#8fd27a", "#3d7040") },
      { style: "left:38%;bottom:8%;width:22%;--stand:36deg;--z:5;--d:.2s", svg: bloom() },
    ],
  },
};

function cloud() {
  return `<svg viewBox="0 0 120 60" aria-hidden="true">
    <ellipse cx="60" cy="48" rx="40" ry="8" fill="rgba(40,60,80,.2)"/>
    <path d="M22 40c-14 0-16-16-4-20 0-12 16-14 22-4 8-10 24-6 28 4 12-2 20 10 12 18 4 8-6 12-16 12H22z" fill="#d5e8f4" transform="translate(0 8)"/>
    <path d="M20 34c-14 0-16-16-4-20 0-12 16-14 22-4 8-10 24-6 28 4 12-2 20 10 12 18 4 8-6 12-16 12H20z" fill="#fff"/>
  </svg>`;
}

function sunDisc() {
  return `<svg viewBox="0 0 70 70" aria-hidden="true">
    <ellipse cx="36" cy="62" rx="18" ry="5" fill="rgba(80,50,10,.22)"/>
    <circle cx="35" cy="40" r="18" fill="#e2b15a" transform="translate(0 6)"/>
    <circle cx="35" cy="36" r="18" fill="#ffe7a3"/>
  </svg>`;
}

function hedge(leaf, dark) {
  return `<svg viewBox="0 0 100 70" aria-hidden="true">
    <ellipse cx="50" cy="64" rx="36" ry="5" fill="rgba(30,50,10,.2)"/>
    <path d="M8 48c8-20 18-16 24-28 8 10 16 6 22-8 10 12 20 8 28 4 8 16 10 20 6 28H8z" fill="${dark}" transform="translate(0 8)"/>
    <path d="M8 42c8-20 18-16 24-28 8 10 16 6 22-8 10 12 20 8 28 4 8 16 10 20 6 28H8z" fill="${leaf}"/>
  </svg>`;
}

function bloom() {
  return `<svg viewBox="0 0 70 80" aria-hidden="true">
    <ellipse cx="36" cy="74" rx="16" ry="4" fill="rgba(40,30,10,.2)"/>
    <path d="M34 74V40" stroke="#3d6e28" stroke-width="4"/>
    <circle cx="36" cy="36" r="14" fill="#c45a48" transform="translate(0 5)"/>
    <circle cx="34" cy="30" r="14" fill="#f07060"/>
    <circle cx="34" cy="30" r="6" fill="#f6d36b"/>
  </svg>`;
}

export function atlasGround() {
  return `<div class="atlas-hill pop" style="left:-12%;bottom:-8%;width:124%;height:34%;--stand:42deg;--z:0;--d:0s">${hill("#d5efb0", "#4f7a34", HILL_A)}</div>
    <div class="atlas-hill pop" style="left:-14%;bottom:-18%;width:128%;height:26%;--stand:24deg;--z:0;--d:.1s">${hill("#8ec96a", "#2f6230", HILL_B)}</div>`;
}

function leaf(color) {
  return `<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="22" rx="10" ry="6" fill="#9a4a22" transform="rotate(-20 20 22) translate(0 2)"/><ellipse cx="20" cy="20" rx="10" ry="6" fill="${color}" transform="rotate(-18 20 20)"/></svg>`;
}

function flake() {
  return `<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15 4v22M6 9l18 12M6 21L24 9" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="15" cy="15" r="2" fill="#fff"/></svg>`;
}

function layers(bookId, withSky) {
  const world = WORLDS[bookId] || WORLDS.animales;
  const pieces = world.pieces
    .map((piece) => {
      const flutter = piece.flutter ? " is-flutter" : "";
      return `<div class="pop${flutter}" style="${piece.style}">${piece.svg}</div>`;
    })
    .join("");
  if (!withSky) return pieces;
  return `<div class="dio-sky" style="background:${world.sky}"></div>${pieces}<i class="dio-grain" aria-hidden="true"></i>`;
}

export function dioramaMarkup(bookId) {
  return layers(bookId, true);
}

export function standingMarkup(bookId) {
  return layers(bookId, false);
}
