/**
 * Dioramas de origami, sin personajes.
 * Cada pieza es un recorte con canto oscuro, para que se vea el pliegue.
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
        style: "right:2%;bottom:22%;width:34%;--stand:56deg;--z:5;--d:.18s;--dur:5.4s",
        svg: boat(),
      },
      { style: "left:8%;bottom:18%;width:22%;--stand:52deg;--z:5;--d:.12s", svg: lighthouse() },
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
      { style: "left:22%;bottom:6%;width:14%;--stand:32deg;--z:5;--d:.4s", svg: bloom() },
    ],
  },
  bosque: {
    sky: "linear-gradient(180deg,#e7f3d4 0%,#8fbf6a 46%,#3e6b34 100%)",
    pieces: [
      { style: "left:-8%;bottom:18%;width:120%;height:40%;--stand:50deg;--z:1", svg: hill("#6f9a48", "#2f5228", HILL_A) },
      { style: "left:-6%;bottom:0;width:116%;height:28%;--stand:28deg;--z:2", svg: hill("#3f6e32", "#1d3a18", HILL_B) },
      { style: "left:-4%;bottom:16%;width:34%;--stand:58deg;--z:3;--d:.1s", svg: pine("#2f6a40", "#143022") },
      { style: "left:28%;bottom:22%;width:30%;--stand:54deg;--z:4;--d:.2s", svg: pine("#3f8a52", "#1d4030") },
      { style: "right:-2%;bottom:18%;width:38%;--stand:56deg;--z:4;--d:.32s;--dur:6s", svg: pine("#245c38", "#102818") },
      { style: "left:18%;bottom:4%;width:28%;--stand:24deg;--z:5;--d:.16s", svg: bridge() },
    ],
  },
  desierto: {
    sky: "linear-gradient(180deg,#fff6df 0%,#f6d7a0 55%,#e7b56a 100%)",
    pieces: [
      { style: "left:-10%;bottom:16%;width:124%;height:42%;--stand:46deg;--z:1", svg: dune("#f0c98a", "#c4924a") },
      { style: "left:-8%;bottom:0;width:120%;height:30%;--stand:26deg;--z:2", svg: dune("#e7b56a", "#a86e30") },
      { style: "left:8%;bottom:20%;width:18%;--stand:52deg;--z:4;--d:.14s", svg: cactus() },
      { style: "right:10%;bottom:24%;width:22%;--stand:56deg;--z:4;--d:.28s;--dur:5.8s", svg: cactus() },
      { style: "left:42%;bottom:42%;width:16%;--stand:18deg;--z:3;--d:.2s", svg: sunDisc() },
    ],
  },
  montana: {
    sky: "linear-gradient(180deg,#f4f8fc 0%,#d5e4f2 48%,#c5d6c8 100%)",
    pieces: [
      { style: "left:-8%;bottom:8%;width:70%;height:70%;--stand:58deg;--z:2;--d:.08s", svg: peak("#d5e0ea", "#8aa0b4", "#fff") },
      { style: "right:-10%;bottom:4%;width:64%;height:62%;--stand:52deg;--z:3;--d:.2s", svg: peak("#c5d4e4", "#6e8aa4", "#f7fbfe") },
      { style: "left:18%;bottom:0;width:70%;height:28%;--stand:24deg;--z:4", svg: hill("#9bb89a", "#4e6e48", HILL_B) },
      { style: "left:30%;bottom:6%;width:36%;--stand:22deg;--z:5;--d:.16s", svg: bridge() },
    ],
  },
  selva: {
    sky: "linear-gradient(180deg,#e7f6c8 0%,#7ec86a 40%,#2f6a34 100%)",
    pieces: [
      { style: "left:-8%;bottom:10%;width:120%;height:36%;--stand:44deg;--z:1", svg: hill("#3f8a42", "#1d4a22", HILL_A) },
      { style: "left:-4%;bottom:18%;width:36%;--stand:56deg;--z:3;--d:.1s", svg: palm() },
      { style: "right:-2%;bottom:14%;width:42%;--stand:52deg;--z:4;--d:.26s;--dur:5.6s", svg: palm() },
      { style: "left:34%;bottom:8%;width:28%;--stand:48deg;--z:4;--d:.18s", svg: palm() },
      { style: "left:20%;bottom:2%;width:24%;--stand:30deg;--z:5", svg: bloom() },
    ],
  },
  polo: {
    sky: "linear-gradient(180deg,#f7fbfe 0%,#d5eaf6 42%,#c5ddd8 100%)",
    pieces: [
      { style: "left:-8%;bottom:20%;width:78%;height:46%;--stand:50deg;--z:2", svg: berg() },
      { style: "right:-6%;bottom:14%;width:64%;height:40%;--stand:46deg;--z:3;--d:.18s", svg: berg() },
      { style: "left:-6%;bottom:0;width:116%;height:24%;--stand:22deg;--z:4", svg: hill("#f7fbfe", "#b7cfe0", HILL_B) },
      { style: "left:8%;top:8%;width:84%;height:18%;--stand:16deg;--z:1;--d:.1s", svg: aurora() },
    ],
  },
  espacio: {
    sky: "linear-gradient(180deg,#2c3358 0%,#4a4570 55%,#6a5878 100%)",
    pieces: [
      { style: "left:6%;bottom:28%;width:28%;--stand:24deg;--z:3;--d:.12s", svg: planet("#f0d48a", "#c4924a") },
      { style: "right:8%;bottom:18%;width:34%;--stand:30deg;--z:3;--d:.28s", svg: planet("#e7eef8", "#8aa0c4") },
      { style: "left:38%;bottom:46%;width:16%;--stand:12deg;--z:4;--d:.2s", svg: planet("#f6e2c4", "#d4a06a") },
      { flutter: true, style: "left:18%;top:14%;width:8%;--z:5;--d:.2s", svg: paperStar() },
      { flutter: true, style: "left:62%;top:10%;width:6%;--z:5;--d:.7s", svg: paperStar() },
      { flutter: true, style: "left:78%;top:28%;width:5%;--z:5;--d:1.1s", svg: paperStar() },
    ],
  },
  dulces: {
    sky: "linear-gradient(180deg,#fff0f4 0%,#f7d0dc 48%,#f0c6a0 100%)",
    pieces: [
      { style: "left:-8%;bottom:16%;width:118%;height:38%;--stand:46deg;--z:1", svg: hill("#f7c2d4", "#d4899a", HILL_A) },
      { style: "left:-6%;bottom:0;width:116%;height:26%;--stand:26deg;--z:2", svg: hill("#f0d0a4", "#c4926a", HILL_B) },
      { style: "left:2%;bottom:16%;width:26%;--stand:54deg;--z:4;--d:.1s", svg: candy("#ec7aa6") },
      { style: "left:34%;bottom:28%;width:30%;--stand:48deg;--z:5;--d:.18s", svg: candy("#f6b73c") },
      { style: "right:0;bottom:18%;width:28%;--stand:58deg;--z:4;--d:.28s", svg: candy("#f07098") },
      { style: "left:22%;bottom:6%;width:20%;--stand:36deg;--z:5;--d:.22s", svg: candy("#f7b98f") },
    ],
  },
  castillo: {
    sky: "linear-gradient(180deg,#f8efe2 0%,#e7d3b4 50%,#c4a882 100%)",
    pieces: [
      { style: "left:-8%;bottom:0;width:120%;height:32%;--stand:28deg;--z:1", svg: hill("#c4b49a", "#8a7860", HILL_B) },
      { style: "left:0;bottom:10%;width:36%;--stand:60deg;--z:3;--d:.1s", svg: tower() },
      { style: "left:30%;bottom:16%;width:42%;--stand:64deg;--z:5;--d:.18s", svg: tower() },
      { style: "right:-2%;bottom:10%;width:34%;--stand:58deg;--z:4;--d:.3s", svg: tower() },
      { style: "left:22%;bottom:8%;width:56%;height:16%;--stand:18deg;--z:2", svg: bridge() },
    ],
  },
  pradera: {
    sky: "linear-gradient(180deg,#fff8e8 0%,#e7f3c4 55%,#c5e09a 100%)",
    pieces: [
      { style: "left:-8%;bottom:14%;width:120%;height:40%;--stand:44deg;--z:1", svg: hill("#d7eeb0", "#7eaa58", HILL_A) },
      { style: "left:-6%;bottom:0;width:116%;height:26%;--stand:24deg;--z:2", svg: hill("#b7dd8a", "#5e8a40", HILL_B) },
      { style: "left:0;bottom:14%;width:34%;--stand:52deg;--z:4;--d:.1s", svg: tree("#8fd27a", "#3d7040") },
      { style: "right:0;bottom:16%;width:32%;--stand:56deg;--z:4;--d:.22s", svg: tree("#6fbf62", "#2f6234") },
      { style: "left:28%;bottom:8%;width:18%;--stand:34deg;--z:5;--d:.16s", svg: bloom() },
      { style: "left:48%;bottom:12%;width:16%;--stand:30deg;--z:5;--d:.3s", svg: bloom() },
    ],
  },
  granja: {
    sky: "linear-gradient(180deg,#fff6df 0%,#f3e2b4 48%,#d7c48a 100%)",
    pieces: [
      { style: "left:-8%;bottom:14%;width:120%;height:40%;--stand:46deg;--z:1", svg: hill("#e7d7a0", "#b89648", HILL_A) },
      { style: "left:-6%;bottom:0;width:116%;height:26%;--stand:24deg;--z:2", svg: hill("#c6b06a", "#8a6e30", HILL_B) },
      { style: "left:8%;bottom:16%;width:34%;--stand:58deg;--z:4;--d:.12s", svg: barn() },
      { style: "right:4%;bottom:18%;width:28%;--stand:52deg;--z:4;--d:.26s", svg: windmill() },
      { style: "left:42%;bottom:8%;width:18%;--stand:30deg;--z:5;--d:.18s", svg: bloom() },
    ],
  },
  circo: {
    sky: "linear-gradient(180deg,#fff0f6 0%,#f7d0e0 46%,#f0c6a8 100%)",
    pieces: [
      { style: "left:-8%;bottom:12%;width:120%;height:36%;--stand:42deg;--z:1", svg: hill("#f3c6d4", "#d4899a", HILL_A) },
      { style: "left:-6%;bottom:0;width:116%;height:24%;--stand:22deg;--z:2", svg: hill("#f0d0a4", "#c4926a", HILL_B) },
      { style: "left:18%;bottom:14%;width:42%;--stand:60deg;--z:5;--d:.12s", svg: bigtop() },
      { flutter: true, style: "left:8%;top:12%;width:10%;--z:4;--d:.2s", svg: confetti() },
      { flutter: true, style: "right:10%;top:16%;width:8%;--z:4;--d:.8s", svg: confetti() },
      { style: "left:6%;bottom:10%;width:16%;--stand:36deg;--z:4;--d:.2s", svg: candy("#ec7aa6") },
    ],
  },
  ciudad: {
    sky: "linear-gradient(180deg,#f4f8fc 0%,#d5e4f2 50%,#c5d4e0 100%)",
    pieces: [
      { style: "left:-8%;bottom:0;width:120%;height:30%;--stand:24deg;--z:1", svg: hill("#c5d4e0", "#8aa0b4", HILL_B) },
      { style: "left:4%;bottom:12%;width:22%;--stand:62deg;--z:4;--d:.1s", svg: tower() },
      { style: "left:28%;bottom:16%;width:26%;--stand:70deg;--z:5;--d:.18s", svg: block() },
      { style: "right:6%;bottom:14%;width:24%;--stand:64deg;--z:4;--d:.28s", svg: block() },
      { style: "left:18%;bottom:6%;width:40%;--stand:20deg;--z:3", svg: bridge() },
    ],
  },
  lago: {
    sky: "linear-gradient(180deg,#f4fbfe 0%,#c5e4f4 46%,#8ec8e4 100%)",
    pieces: [
      { style: "left:-8%;bottom:18%;width:120%;height:36%;--stand:40deg;--z:1", svg: hill("#d7eef8", "#7eb6d0", HILL_A) },
      { style: "left:-6%;bottom:0;width:118%;height:28%;--stand:22deg;--z:2", svg: hill("#8ec8e4", "#3a88a8", HILL_B) },
      { style: "left:8%;bottom:16%;width:28%;--stand:36deg;--z:4;--d:.12s", svg: boat() },
      { style: "right:6%;bottom:20%;width:22%;--stand:48deg;--z:4;--d:.24s", svg: reeds() },
      { style: "left:36%;bottom:22%;width:18%;--stand:30deg;--z:3;--d:.16s", svg: bird() },
    ],
  },
  playa: {
    sky: "linear-gradient(180deg,#fff6df 0%,#c5e8f4 48%,#7ec4de 100%)",
    pieces: [
      { style: "left:-8%;bottom:16%;width:120%;height:34%;--stand:36deg;--z:1", svg: hill("#f6e2b4", "#e0c48a", HILL_A) },
      { style: "left:-6%;bottom:0;width:118%;height:26%;--stand:20deg;--z:2", svg: hill("#7ec8e4", "#2a88a8", HILL_B) },
      { style: "left:8%;bottom:18%;width:26%;--stand:40deg;--z:4;--d:.12s", svg: boat() },
      { style: "right:8%;bottom:28%;width:22%;--stand:30deg;--z:3;--d:.2s", svg: sunDisc() },
      { style: "left:40%;bottom:14%;width:18%;--stand:24deg;--z:4", svg: reeds() },
    ],
  },
  dinosaurios: {
    sky: "linear-gradient(180deg,#fff3d8 0%,#e7d2a4 55%,#c4a574 100%)",
    pieces: [
      { style: "left:-8%;bottom:12%;width:120%;height:42%;--stand:48deg;--z:1", svg: hill("#d7c48a", "#a48448", HILL_A) },
      { style: "left:-6%;bottom:0;width:116%;height:24%;--stand:22deg;--z:2", svg: hill("#b49258", "#6a4a28", HILL_B) },
      { style: "left:10%;bottom:16%;width:22%;--stand:40deg;--z:4;--d:.14s", svg: peak("#efe2c4", "#8a6840", "#fff") },
      { style: "right:8%;bottom:18%;width:28%;--stand:52deg;--z:4;--d:.26s", svg: tree("#6f9a48", "#3a5a28") },
    ],
  },
  piratas: {
    sky: "linear-gradient(180deg,#fff6e4 0%,#f0d8a8 50%,#e0b878 100%)",
    pieces: [
      { style: "left:-8%;bottom:14%;width:120%;height:36%;--stand:40deg;--z:1", svg: hill("#e7c98a", "#c4a05a", HILL_A) },
      { style: "left:-6%;bottom:0;width:118%;height:24%;--stand:20deg;--z:2", svg: hill("#7eb6d0", "#3a7090", HILL_B) },
      { style: "left:12%;bottom:16%;width:34%;--stand:36deg;--z:4;--d:.12s", svg: boat() },
      { style: "right:6%;bottom:22%;width:20%;--stand:48deg;--z:4;--d:.24s", svg: palm() },
    ],
  },
  cocina: {
    sky: "linear-gradient(180deg,#fff6ee 0%,#f6e0c8 55%,#f0c4a0 100%)",
    pieces: [
      { style: "left:-8%;bottom:12%;width:120%;height:36%;--stand:40deg;--z:1", svg: hill("#f6d8b4", "#e0b48a", HILL_A) },
      { style: "left:-6%;bottom:0;width:116%;height:24%;--stand:20deg;--z:2", svg: hill("#e8c49a", "#c49060", HILL_B) },
      { style: "left:16%;bottom:16%;width:22%;--stand:50deg;--z:4;--d:.12s", svg: candy("#f0a070") },
      { style: "right:12%;bottom:18%;width:24%;--stand:46deg;--z:4;--d:.24s", svg: candy("#e07050") },
    ],
  },
  musica: {
    sky: "linear-gradient(180deg,#f8eef8 0%,#e4d0ee 50%,#c4a8d8 100%)",
    pieces: [
      { style: "left:-8%;bottom:14%;width:120%;height:36%;--stand:42deg;--z:1", svg: hill("#e4d0ee", "#b090c4", HILL_A) },
      { style: "left:-6%;bottom:0;width:116%;height:24%;--stand:20deg;--z:2", svg: hill("#c4a8d4", "#806090", HILL_B) },
      { flutter: true, style: "left:18%;top:16%;width:8%;--z:4;--d:.2s", svg: paperStar() },
      { flutter: true, style: "right:16%;top:20%;width:7%;--z:4;--d:.8s", svg: paperStar() },
      { style: "left:30%;bottom:16%;width:28%;--stand:36deg;--z:4", svg: bloom() },
    ],
  },
  deportes: {
    sky: "linear-gradient(180deg,#f4fbe8 0%,#d4eeb0 50%,#8ec46a 100%)",
    pieces: [
      { style: "left:-8%;bottom:14%;width:120%;height:38%;--stand:44deg;--z:1", svg: hill("#c6e59a", "#6aaa48", HILL_A) },
      { style: "left:-6%;bottom:0;width:116%;height:24%;--stand:20deg;--z:2", svg: hill("#8ec46a", "#3a7828", HILL_B) },
      { style: "left:8%;bottom:16%;width:24%;--stand:40deg;--z:4;--d:.12s", svg: tree("#6fbf62", "#2f6234") },
      { style: "right:8%;bottom:18%;width:22%;--stand:36deg;--z:4;--d:.22s", svg: bloom() },
    ],
  },
  transporte: {
    sky: "linear-gradient(180deg,#f4f8fc 0%,#d5e4f2 50%,#b7cce0 100%)",
    pieces: [
      { style: "left:-8%;bottom:10%;width:120%;height:34%;--stand:36deg;--z:1", svg: hill("#d5e0ea", "#8aa8c0", HILL_A) },
      { style: "left:-6%;bottom:0;width:116%;height:22%;--stand:18deg;--z:2", svg: hill("#b7c8d8", "#6a849c", HILL_B) },
      { style: "left:16%;bottom:14%;width:36%;--stand:28deg;--z:4;--d:.12s", svg: bridge() },
      { style: "right:8%;bottom:20%;width:22%;--stand:50deg;--z:4;--d:.22s", svg: tower() },
    ],
  },
  jardin: {
    sky: "linear-gradient(180deg,#fff8e4 0%,#e4f4c4 50%,#a8d878 100%)",
    pieces: [
      { style: "left:-8%;bottom:14%;width:120%;height:38%;--stand:44deg;--z:1", svg: hill("#d4eeb0", "#7eb85a", HILL_A) },
      { style: "left:-6%;bottom:0;width:116%;height:24%;--stand:20deg;--z:2", svg: hill("#8ec46a", "#3a7828", HILL_B) },
      { style: "left:6%;bottom:16%;width:28%;--stand:48deg;--z:4;--d:.1s", svg: hedge("#8fd27a", "#3d7040") },
      { style: "right:4%;bottom:18%;width:26%;--stand:52deg;--z:4;--d:.24s", svg: bloom() },
      { style: "left:40%;bottom:10%;width:16%;--stand:30deg;--z:5", svg: bloom() },
    ],
  },
  invierno: {
    sky: "linear-gradient(180deg,#f7fbfe 0%,#e4eef6 48%,#d0e0ec 100%)",
    pieces: [
      { style: "left:-8%;bottom:16%;width:120%;height:40%;--stand:46deg;--z:1", svg: hill("#f7fbfe", "#c5d6e6", HILL_A) },
      { style: "left:-6%;bottom:0;width:116%;height:24%;--stand:20deg;--z:2", svg: hill("#e7f2fa", "#a8c0d4", HILL_B) },
      { style: "left:8%;bottom:16%;width:28%;--stand:54deg;--z:4;--d:.12s", svg: pine("#d5e6f2", "#8aa8c0") },
      { flutter: true, style: "left:40%;top:12%;width:6%;--z:5;--d:.3s", svg: flake() },
      { flutter: true, style: "right:18%;top:18%;width:5%;--z:5;--d:.9s", svg: flake() },
    ],
  },
  volcan: {
    sky: "linear-gradient(180deg,#fff0e0 0%,#f0c0a0 46%,#e09070 100%)",
    pieces: [
      { style: "left:-10%;bottom:8%;width:70%;height:62%;--stand:58deg;--z:2", svg: peak("#f6d0b0", "#a06040", "#e07848") },
      { style: "right:-8%;bottom:4%;width:64%;height:56%;--stand:52deg;--z:3;--d:.18s", svg: peak("#e8b898", "#8a4030", "#f0a060") },
      { style: "left:20%;bottom:0;width:70%;height:24%;--stand:20deg;--z:4", svg: hill("#c47848", "#6a3018", HILL_B) },
    ],
  },
  fiesta: {
    sky: "linear-gradient(180deg,#fff0f6 0%,#f7d0e4 48%,#f0b8d0 100%)",
    pieces: [
      { style: "left:-8%;bottom:12%;width:120%;height:34%;--stand:40deg;--z:1", svg: hill("#f7c6dc", "#e090b0", HILL_A) },
      { style: "left:-6%;bottom:0;width:116%;height:22%;--stand:18deg;--z:2", svg: hill("#f0d0a4", "#d0a070", HILL_B) },
      { flutter: true, style: "left:12%;top:14%;width:8%;--z:5;--d:.2s", svg: confetti() },
      { flutter: true, style: "right:14%;top:18%;width:8%;--z:5;--d:.7s", svg: confetti() },
      { style: "left:28%;bottom:14%;width:24%;--stand:46deg;--z:4", svg: candy("#e070a0") },
      { style: "right:10%;bottom:16%;width:22%;--stand:40deg;--z:4;--d:.2s", svg: candy("#f6b73c") },
    ],
  },
  mercado: {
    sky: "linear-gradient(180deg,#fff6e4 0%,#f6e0b8 50%,#e8c888 100%)",
    pieces: [
      { style: "left:-8%;bottom:14%;width:120%;height:36%;--stand:42deg;--z:1", svg: hill("#f0d8a0", "#d0a860", HILL_A) },
      { style: "left:-6%;bottom:0;width:116%;height:22%;--stand:18deg;--z:2", svg: hill("#e0c080", "#b08040", HILL_B) },
      { style: "left:10%;bottom:16%;width:28%;--stand:48deg;--z:4;--d:.12s", svg: barn() },
      { style: "right:8%;bottom:18%;width:22%;--stand:40deg;--z:4;--d:.22s", svg: bloom() },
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

function bridge() {
  return `<svg viewBox="0 0 140 50" aria-hidden="true">
    <path d="M8 28c20-18 40-18 62 0 16 12 32 10 58-4v16H8z" fill="#6a4630" transform="translate(0 8)"/>
    <path d="M6 24c20-18 40-18 62 0 16 12 32 10 58-4v14H6z" fill="#c4a07a"/>
    <path d="M6 24c20-18 40-18 62 0" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2"/>
    <path d="M20 30v12M40 22v16M62 26v14M86 28v12M110 24v12" stroke="#8a6248" stroke-width="2"/>
  </svg>`;
}

function cactus() {
  return `<svg viewBox="0 0 70 110" aria-hidden="true">
    <ellipse cx="36" cy="102" rx="18" ry="4" fill="rgba(80,50,10,.2)"/>
    <path d="M28 96V40c0-10 16-10 16 0v56z" fill="#2f6a34" transform="translate(0 6)"/>
    <path d="M28 92V36c0-10 16-10 16 0v56z" fill="#6fbf62"/>
    <path d="M30 58H16c-8 0-8-14 2-14h12z" fill="#3f8a42"/>
    <path d="M42 48h14c8 0 8 14-2 14H42z" fill="#8fd27a"/>
    <path d="M34 40v40" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.5"/>
  </svg>`;
}

function dune(color, dark) {
  return `<svg viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 50c30-28 50 8 90-6 28-10 40 16 70 4 16-6 28 4 40-2v34H0z" fill="${dark}" transform="translate(0 12)"/>
    <path d="M0 44c30-28 50 8 90-6 28-10 40 16 70 4 16-6 28 4 40-2v30H0z" fill="${color}"/>
    <path d="M10 46c24-16 40 4 70-4" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="2"/>
  </svg>`;
}

function peak(snow, rock, cap) {
  return `<svg viewBox="0 0 120 100" aria-hidden="true">
    <path d="M10 96 L60 18 L110 96z" fill="#5c6e7c" transform="translate(0 8)"/>
    <path d="M14 92 L60 16 L106 92z" fill="${rock}"/>
    <path d="M60 16 L78 48 H42z" fill="${snow}"/>
    <path d="M60 20 L72 42 H48z" fill="${cap}"/>
    <path d="M60 16 L66 40" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.4"/>
  </svg>`;
}

function palm() {
  return `<svg viewBox="0 0 90 120" aria-hidden="true">
    <ellipse cx="46" cy="112" rx="16" ry="4" fill="rgba(40,30,10,.2)"/>
    <path d="M42 110c2-30 4-52 8-70" fill="none" stroke="#6a4630" stroke-width="7" stroke-linecap="round"/>
    <path d="M40 108c2-30 4-52 8-70" fill="none" stroke="#c4926a" stroke-width="4" stroke-linecap="round"/>
    <path d="M46 40c-22 4-30 16-24 18 10-8 20-8 24 0z" fill="#1d4a22" transform="translate(0 6)"/>
    <path d="M46 36c-22 4-30 16-24 18 10-8 20-8 24 0z" fill="#3f8a42"/>
    <path d="M46 36c22 4 30 16 24 18-10-8-20-8-24 0z" fill="#6fbf62"/>
    <path d="M46 34c-4-16 6-24 8-26-2 10 2 16 8 18-8 2-14 4-16 8z" fill="#8fd27a"/>
  </svg>`;
}

function berg() {
  return `<svg viewBox="0 0 120 90" aria-hidden="true">
    <path d="M8 80 L40 28 L70 80z" fill="#9ec4de" transform="translate(0 8)"/>
    <path d="M8 76 L40 22 L72 76z" fill="#e7f4fb"/>
    <path d="M48 76 L78 18 L112 76z" fill="#b7d4ea"/>
    <path d="M50 72 L78 16 L110 72z" fill="#f7fbfe"/>
    <path d="M40 22 L52 48 H30z" fill="#fff"/>
    <path d="M78 16 L90 40 H66z" fill="#fff"/>
  </svg>`;
}

function aurora() {
  return `<svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 24c20-16 30 8 50-4s28 10 48-2 30 8 52-6 28 6 50 0v18H0z" fill="rgba(126,196,160,.55)"/>
    <path d="M0 20c24-14 28 10 54-2s24 8 46 0 32 6 50-4 28 4 50 2v10H0z" fill="rgba(196,160,220,.4)"/>
  </svg>`;
}

function planet(color, dark) {
  return `<svg viewBox="0 0 80 80" aria-hidden="true">
    <ellipse cx="40" cy="62" rx="22" ry="5" fill="rgba(10,8,20,.28)"/>
    <circle cx="40" cy="40" r="18" fill="${dark}" transform="translate(0 4)"/>
    <circle cx="40" cy="36" r="18" fill="${color}"/>
    <path d="M8 36c10-8 54-8 64 0-8 6-56 6-64 0z" fill="none" stroke="#fff6e4" stroke-width="3"/>
    <path d="M18 28c8-4 20-4 28 0" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2"/>
  </svg>`;
}

function paperStar() {
  return `<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15 3l3 8h8l-6 5 2 8-7-5-7 5 2-8-6-5h8z" fill="#ffe7a8"/></svg>`;
}

function candy(color) {
  return `<svg viewBox="0 0 60 90" aria-hidden="true">
    <ellipse cx="30" cy="84" rx="12" ry="3" fill="rgba(80,40,20,.18)"/>
    <path d="M28 80V36" stroke="#f6e2c4" stroke-width="4"/>
    <circle cx="30" cy="36" r="16" fill="#a85a48" transform="translate(0 5)"/>
    <circle cx="30" cy="32" r="16" fill="${color}"/>
    <path d="M22 26c6 2 12 2 16-2" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="2"/>
    <circle cx="30" cy="32" r="5" fill="#fff6e8"/>
  </svg>`;
}

function tower() {
  return `<svg viewBox="0 0 70 110" aria-hidden="true">
    <ellipse cx="36" cy="104" rx="22" ry="4" fill="rgba(40,30,10,.2)"/>
    <path d="M16 100V42h40v58z" fill="#8a7860" transform="translate(0 6)"/>
    <path d="M14 96V38h40v58z" fill="#e7d7c0"/>
    <path d="M14 38 L34 12 L54 38z" fill="#a84848" transform="translate(0 4)"/>
    <path d="M14 36 L34 10 L54 36z" fill="#d45a4a"/>
    <path d="M22 52h8v10h-8zM38 52h8v10h-8zM28 74h12v22H28z" fill="#6a5340"/>
    <path d="M34 10v-8" stroke="#c4a07a" stroke-width="2"/>
    <path d="M34 4h10l-3 4H34z" fill="#f6e2b8"/>
  </svg>`;
}

function stone() {
  return `<svg viewBox="0 0 50 36" aria-hidden="true">
    <ellipse cx="26" cy="28" rx="16" ry="5" fill="rgba(40,30,10,.2)"/>
    <path d="M8 24c2-10 10-14 18-14s16 6 18 14z" fill="#8a7860" transform="translate(0 4)"/>
    <path d="M8 22c2-10 10-14 18-14s16 6 18 14z" fill="#d9c8b0"/>
  </svg>`;
}

function boat() {
  return `<svg viewBox="0 0 90 70" aria-hidden="true">
    <ellipse cx="46" cy="64" rx="26" ry="4" fill="rgba(30,50,70,.18)"/>
    <path d="M16 46h58l-8 8H24z" fill="#c9844a" transform="translate(0 9)"/>
    <path d="M14 42h58l-8 8H22z" fill="#f0c48a"/>
    <path d="M46 42V16" stroke="#8a5a32" stroke-width="3"/>
    <path d="M46 18c16 4 22 14 18 22H46z" fill="#f7f1e4" transform="translate(1 2)"/>
    <path d="M46 16c16 4 22 14 18 22H46z" fill="#fffdf8"/>
  </svg>`;
}

function lighthouse() {
  return `<svg viewBox="0 0 60 110" aria-hidden="true">
    <ellipse cx="30" cy="104" rx="16" ry="4" fill="rgba(20,40,60,.22)"/>
    <path d="M16 100 L22 46 h16 l6 54z" fill="#c45a48" transform="translate(0 4)"/>
    <path d="M18 96 L23 42 h14 l5 54z" fill="#f4efe4"/>
    <path d="M23 70h14M23 56h14" stroke="#e25b4a" stroke-width="4"/>
    <path d="M20 42h20l-2 8H22z" fill="#3d6e88"/>
    <path d="M24 28h12v12H24z" fill="#ffe7a3"/>
    <path d="M22 26h16l-8-10z" fill="#d45a4a"/>
    <path d="M30 16v-8" stroke="#8a5a32" stroke-width="2"/>
  </svg>`;
}

function bird() {
  return `<svg viewBox="0 0 80 36" aria-hidden="true">
    <path d="M6 20c14-2 22-12 30-12 6 8 14 12 24 8-10 2-16 10-24 12C24 32 12 28 6 20z" fill="#f7f1e4" transform="translate(0 3)"/>
    <path d="M8 18c14-2 22-12 30-12 6 8 14 12 24 8-10 2-16 10-24 12C26 30 14 26 8 18z" fill="#fffdf8"/>
    <path d="M40 10c12-8 26-4 32 4-12 0-22 2-32 0z" fill="#e7c9a0"/>
    <path d="M14 18c8 2 14 2 20 0" fill="none" stroke="#c4a07a" stroke-width="1.4"/>
  </svg>`;
}

function barn() {
  return `<svg viewBox="0 0 90 80" aria-hidden="true">
    <ellipse cx="46" cy="74" rx="28" ry="4" fill="rgba(80,50,10,.18)"/>
    <path d="M10 70V36h56v34z" fill="#c4844a" transform="translate(0 4)"/>
    <path d="M8 66V32h56v34z" fill="#f0c48a"/>
    <path d="M8 32 L36 8 L64 32z" fill="#a84838"/>
    <path d="M24 46h12v20H24z" fill="#6a4630"/>
    <path d="M44 42h10v10H44z" fill="#fff6e4"/>
  </svg>`;
}

function windmill() {
  return `<svg viewBox="0 0 80 100" aria-hidden="true">
    <ellipse cx="40" cy="94" rx="16" ry="4" fill="rgba(40,30,10,.18)"/>
    <path d="M32 90V48h16v42z" fill="#f4efe4"/>
    <path d="M32 48 L40 36 L48 48z" fill="#d45a4a"/>
    <g stroke="#8a5a32" stroke-width="4" stroke-linecap="round">
      <path d="M40 42 L40 16"/><path d="M40 42 L62 54"/><path d="M40 42 L18 54"/><path d="M40 42 L28 22"/>
    </g>
    <circle cx="40" cy="42" r="4" fill="#f6c55a"/>
  </svg>`;
}

function bigtop() {
  return `<svg viewBox="0 0 110 90" aria-hidden="true">
    <ellipse cx="55" cy="82" rx="36" ry="5" fill="rgba(80,30,40,.16)"/>
    <path d="M14 70c8-28 22-40 41-40s33 12 41 40z" fill="#f07098"/>
    <path d="M28 70c6-18 14-26 27-26s21 8 27 26" fill="#fff6e8"/>
    <path d="M55 30v-12" stroke="#c45a48" stroke-width="2"/>
    <path d="M55 18h12l-4 6H55z" fill="#f6b73c"/>
    <path d="M40 58h30" stroke="#fff" stroke-width="3"/>
  </svg>`;
}

function block() {
  return `<svg viewBox="0 0 70 100" aria-hidden="true">
    <ellipse cx="36" cy="94" rx="22" ry="4" fill="rgba(30,40,50,.16)"/>
    <path d="M10 90V28h48v62z" fill="#d5e0ea"/>
    <path d="M10 28h48v8H10z" fill="#8aa0b4"/>
    <path d="M18 44h8v10h-8zM32 44h8v10h-8zM46 44h6v10h-6zM18 62h8v10h-8zM32 62h8v10h-8zM46 62h6v10h-6z" fill="#f7fbfe"/>
  </svg>`;
}

function reeds() {
  return `<svg viewBox="0 0 70 80" aria-hidden="true">
    <ellipse cx="36" cy="74" rx="22" ry="4" fill="rgba(20,50,60,.16)"/>
    <path d="M18 72c2-28 4-40 2-48M30 74c1-36 2-48 0-56M44 72c2-30 6-42 4-50M56 70c1-24 3-34 2-42" fill="none" stroke="#3f8a42" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="20" cy="22" rx="5" ry="3" fill="#6fbf62"/>
    <ellipse cx="30" cy="16" rx="5" ry="3" fill="#8fd27a"/>
    <ellipse cx="48" cy="20" rx="5" ry="3" fill="#6fbf62"/>
  </svg>`;
}

function confetti() {
  return `<svg viewBox="0 0 28 28" aria-hidden="true">
    <rect x="8" y="8" width="12" height="12" rx="1" fill="#f6b73c" transform="rotate(18 14 14)"/>
    <rect x="11" y="4" width="6" height="6" fill="#ec7aa6" transform="rotate(-20 14 7)"/>
  </svg>`;
}

const ISLE_INK = {
  animales: ["#8ed45f", "#d7f0b4", "#3d6e32"],
  mar: ["#6ec4e4", "#d7f4fb", "#2a6e8c"],
  otono: ["#e8943a", "#f6d7a4", "#8a4418"],
  navidad: ["#f7fbfe", "#d5e6f4", "#7a94aa"],
  huerto: ["#8fd27a", "#e7f6c8", "#3d6e28"],
  cielo: ["#d7eef8", "#fff", "#6aa4c4"],
  bosque: ["#3f8a42", "#b7dd8a", "#1d3a18"],
  desierto: ["#f0c46a", "#fff0c8", "#a86e30"],
  montana: ["#d5e4f0", "#f7fbfe", "#5c7388"],
  selva: ["#2f8a42", "#b7e08a", "#145028"],
  polo: ["#f7fbfe", "#d5eaf4", "#7aa0b8"],
  espacio: ["#8a84b4", "#d4cee8", "#2a2448"],
  dulces: ["#f48ab0", "#ffe0c4", "#c45a78"],
  castillo: ["#e4d2b4", "#f7efe2", "#8a6848"],
  pradera: ["#b7e07a", "#f3f8d4", "#5e8a38"],
  granja: ["#e7c56a", "#fff3d0", "#a07830"],
  circo: ["#f07098", "#ffe0ea", "#c44868"],
  ciudad: ["#c5d4e4", "#f4f8fc", "#6a849c"],
  lago: ["#8ec8e4", "#e7f6fb", "#2a7090"],
  playa: ["#7ec8e4", "#fff6df", "#2a88a4"],
  dinosaurios: ["#c4a574", "#efe2c4", "#6a4a28"],
  piratas: ["#e0b060", "#f7e6c4", "#8a5a28"],
  cocina: ["#f0b48a", "#fff0e0", "#a06040"],
  musica: ["#c4a0d4", "#f6e8f8", "#684878"],
  deportes: ["#7ec48a", "#e8f6d8", "#2a6840"],
  transporte: ["#8eb4d4", "#e8f2f8", "#3a5878"],
  jardin: ["#8ec46a", "#eef8d4", "#3a6828"],
  invierno: ["#d5e6f2", "#f7fbfe", "#6a88a0"],
  volcan: ["#e07848", "#f6d0b0", "#6a2818"],
  fiesta: ["#e070a0", "#ffe0ee", "#882850"],
  mercado: ["#e0a050", "#fff0d0", "#8a5820"],
};

const ISLE_CUT = [
  "M30 78c-16-6-18-28-2-40 14-14 28-8 40-16 18-10 40-6 58 4 16 8 28 6 40-2 10 16 8 36-6 46-16 14-40 18-70 16-22-2-42 0-60-8z",
  "M22 74c-8-18 6-36 24-42 16-8 24-18 46-18 20 2 36 8 52 2 18-6 32 4 40 18 8 18-2 38-16 48-18 12-48 16-78 10-20-4-52-4-68-18z",
  "M36 84c-18-4-24-26-10-40 8-12 14-22 36-26 22-4 30 6 48 4 16-2 28 6 36 16 10 16 6 34-8 44-18 14-46 16-72 10-12-2-22-4-30-8z",
];

function islandBase(bookId) {
  const [top, mid, lip] = ISLE_INK[bookId] || ISLE_INK.animales;
  let n = 0;
  for (const ch of bookId) n += ch.charCodeAt(0);
  const d = ISLE_CUT[n % ISLE_CUT.length];
  return `<svg class="isle-land" viewBox="0 0 200 120" aria-hidden="true">
    <path d="${d}" fill="${lip}" transform="translate(0 9)"/>
    <path d="${d}" fill="${mid}" transform="translate(1.5 4)"/>
    <path d="${d}" fill="${top}"/>
    <path d="M62 46l28 26-34 10z" fill="#fff" opacity=".28"/>
    <path d="M108 42l34 18-16 22z" fill="${lip}" opacity=".45"/>
    <path d="M64 48l26 22M108 44l30 16" fill="none" stroke="rgba(255,252,245,.75)" stroke-width="1.7" stroke-linecap="round"/>
    <path d="M90 70l22 8" fill="none" stroke="rgba(50,28,12,.28)" stroke-width="1.3"/>
  </svg>`;
}

/** Recortes pequeños para el sendero del mapa. */
export function trailMarkup(kind) {
  const bank = {
    tree: tree("#7dba62", "#3c6a34"),
    flower: bloom(),
    cloud: cloud(),
    bridge: bridge(),
    pine: pine("#3f8f62", "#1d5340"),
    cactus: cactus(),
    peak: peak("#e7f2fb", "#8aa0b4", "#fff"),
    palm: palm(),
    candy: candy("#f0a0b4"),
    tower: tower(),
    stone: stone(),
    bird: bird(),
    star: paperStar(),
    confetti: confetti(),
    planet: planet("#f0d48a", "#c4924a"),
  };
  return bank[kind] || bank.tree;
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

/** Isla suelta: terreno irregular y los recortes, sin el rectángulo del cielo. */
export function islandMarkup(bookId) {
  const world = WORLDS[bookId] || WORLDS.animales;
  const props = world.pieces
    .filter((piece) => {
      const width = Number((piece.style.match(/width:\s*(\d+)/) || [])[1] || 0);
      return width > 0 && width < 80;
    })
    .map((piece) => {
      const flutter = piece.flutter ? " is-flutter" : "";
      return `<div class="pop${flutter}" style="${piece.style}">${piece.svg}</div>`;
    })
    .join("");
  return `${islandBase(bookId)}${props}`;
}

export function standingMarkup(bookId) {
  return layers(bookId, false);
}
