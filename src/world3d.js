/**
 * Mapa y camino interior en una escena baja en polígonos.
 * Se carga aparte del arranque. Si no hay WebGL, el mapa sigue en el DOM.
 */

import {
  AmbientLight,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DodecahedronGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OrthographicCamera,
  PCFSoftShadowMap,
  Plane,
  PlaneGeometry,
  Raycaster,
  SRGBColorSpace,
  Scene,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";

const GAP = 5.2;
const ZIG = 1.15;
const VIEW_H = 12.6;
const CAM_LIFT = 10.5;
const CAM_Z = 12;
const LOOK_PAD = 0.2;

const BIOMES = {
  animales: { kind: "meadow", top: 0x8ed84e, side: 0x3d6e28, accent: 0xe24b3a, leaf: 0x2f9a3a },
  mar: { kind: "sea", top: 0xf6d39a, side: 0xc4924a, accent: 0x1e88d0, leaf: 0x2f9a48 },
  otono: { kind: "autumn", top: 0xe87830, side: 0x8a3e18, accent: 0xc4452d, leaf: 0xe25a28 },
  navidad: { kind: "snow", top: 0xf4f8fc, side: 0x8eacc4, accent: 0xd64545, leaf: 0x2a6e42 },
  huerto: { kind: "orchard", top: 0xd2e15a, side: 0x6e8a30, accent: 0xe23b32, leaf: 0x5a9a34 },
  cielo: { kind: "sky", top: 0xf7fbff, side: 0x8ec4ee, accent: 0xf6d76a, leaf: 0xffffff },
  bosque: { kind: "forest", top: 0x2a6e34, side: 0x14381c, accent: 0x6a4a32, leaf: 0x14381c },
  desierto: { kind: "desert", top: 0xf0c14e, side: 0xc4842c, accent: 0xd86a3a, leaf: 0x3e9a4a },
  montana: { kind: "mountain", top: 0x9aa6b4, side: 0x5c6a78, accent: 0xf7fbff, leaf: 0x3e5a40 },
  selva: { kind: "jungle", top: 0x18a04e, side: 0x0c5c30, accent: 0xf0c14e, leaf: 0x0e7038 },
  polo: { kind: "polar", top: 0xe7f6ff, side: 0x7eb4d0, accent: 0x6eb0d4, leaf: 0xd0e8f4 },
  espacio: { kind: "space", top: 0x4a3d86, side: 0x241848, accent: 0xf0d36a, leaf: 0x6a5ea8 },
  dulces: { kind: "candy", top: 0xff7eae, side: 0xe06090, accent: 0x7ec8f0, leaf: 0xffd0e4 },
  castillo: { kind: "castle", top: 0xd4c4ea, side: 0x6a5888, accent: 0xf0d06a, leaf: 0x5c4e84 },
  pradera: { kind: "prairie", top: 0xc6e06a, side: 0x7a9a38, accent: 0xf2d36a, leaf: 0x8ec85a },
};

export function webglOk() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function mix(a, b, t) {
  return a + (b - a) * t;
}

function kit() {
  const geos = new Map();
  const mats = new Map();
  const owned = [];
  const geo = (key, build) => {
    if (!geos.has(key)) {
      const value = build();
      geos.set(key, value);
      owned.push(value);
    }
    return geos.get(key);
  };
  const std = (color, rough = 0.78) => {
    const key = `${color}:${rough}`;
    if (!mats.has(key)) {
      const value = new MeshStandardMaterial({
        color,
        roughness: rough,
        metalness: 0,
        emissive: color,
        emissiveIntensity: 0.07,
      });
      mats.set(key, value);
      owned.push(value);
    }
    return mats.get(key);
  };
  return { geo, std, owned };
}

function makeRenderer(canvas) {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  return renderer;
}

function put(parent, child, x, y, z) {
  child.position.set(x, y, z);
  parent.add(child);
  return child;
}

function piece(parent, geometry, material, x, y, z, sx, sy, sz, land = false) {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  mesh.castShadow = sy > 0.22;
  mesh.receiveShadow = true;
  if (land) mesh.name = "land";
  parent.add(mesh);
  return mesh;
}

function landDisc(tools, radius, top, side, height = 0.98, oval = 0.82) {
  const group = new Group();
  const cliff = tools.geo("cliff", () => new CylinderGeometry(1, 1.12, 1, 8));
  const cap = tools.geo("cap", () => new CylinderGeometry(1, 1, 1, 12));
  piece(group, cliff, tools.std(side, 0.9), 0, height * 0.46, 0, radius, height, radius * oval, true);
  piece(group, cap, tools.std(top, 0.72), 0, height + 0.03, 0, radius * 0.92, 0.1, radius * oval * 0.92, true);
  return group;
}

function tree(tools, leaf, height = 1) {
  const g = new Group();
  const trunk = tools.geo("trunk", () => new CylinderGeometry(1, 1.15, 1, 5));
  const ball = tools.geo("ball", () => new SphereGeometry(1, 8, 6));
  piece(g, trunk, tools.std(0x8a5a32, 0.9), 0, 0.28 * height, 0, 0.11 * height, 0.52 * height, 0.11 * height);
  piece(g, ball, tools.std(leaf, 0.7), 0, 0.78 * height, 0, 0.42 * height, 0.34 * height, 0.42 * height);
  piece(g, ball, tools.std(leaf, 0.7), 0.12 * height, 1.02 * height, 0.06 * height, 0.26 * height, 0.22 * height, 0.26 * height);
  return g;
}

function pine(tools, leaf, height = 1) {
  const g = new Group();
  const trunk = tools.geo("trunk", () => new CylinderGeometry(1, 1.15, 1, 5));
  const cone = tools.geo("cone", () => new ConeGeometry(1, 1, 7));
  piece(g, trunk, tools.std(0x6a4630, 0.9), 0, 0.16 * height, 0, 0.09 * height, 0.32 * height, 0.09 * height);
  piece(g, cone, tools.std(leaf, 0.78), 0, 0.55 * height, 0, 0.42 * height, 0.58 * height, 0.42 * height);
  piece(g, cone, tools.std(leaf, 0.78), 0, 0.95 * height, 0, 0.28 * height, 0.42 * height, 0.28 * height);
  return g;
}

function palm(tools) {
  const g = new Group();
  const trunk = tools.geo("trunk", () => new CylinderGeometry(1, 1.2, 1, 5));
  const leaf = tools.geo("frond", () => new ConeGeometry(1, 1, 4));
  const stem = piece(g, trunk, tools.std(0xa56a3a, 0.85), 0, 0.42, 0, 0.09, 0.85, 0.09);
  stem.rotation.z = 0.18;
  for (let i = 0; i < 5; i += 1) {
    const frond = piece(g, leaf, tools.std(0x2f9a48, 0.65), Math.cos(i * 1.2) * 0.16, 0.9, Math.sin(i * 1.2) * 0.16, 0.16, 0.42, 0.14);
    frond.rotation.z = 1.15;
    frond.rotation.y = i * 1.25;
  }
  return g;
}

function cactus(tools) {
  const g = new Group();
  const cyl = tools.geo("trunk", () => new CylinderGeometry(1, 1, 1, 6));
  piece(g, cyl, tools.std(0x3e9a4a, 0.6), 0, 0.48, 0, 0.16, 0.9, 0.16);
  piece(g, cyl, tools.std(0x3e9a4a, 0.6), 0.22, 0.62, 0, 0.26, 0.1, 0.1);
  piece(g, cyl, tools.std(0x46a854, 0.6), 0.36, 0.78, 0, 0.08, 0.28, 0.08);
  return g;
}

function cottage(tools, wall, roof) {
  const g = new Group();
  const box = tools.geo("box", () => new BoxGeometry(1, 1, 1));
  const cone = tools.geo("cone", () => new ConeGeometry(1, 1, 4));
  piece(g, box, tools.std(wall, 0.72), 0, 0.32, 0, 0.62, 0.46, 0.5);
  const top = piece(g, cone, tools.std(roof, 0.66), 0, 0.72, 0, 0.5, 0.38, 0.46);
  top.rotation.y = Math.PI / 4;
  piece(g, box, tools.std(0xf2c14a, 0.5), 0, 0.34, 0.26, 0.16, 0.16, 0.04);
  return g;
}

function rock(tools, color, scale = 1) {
  const g = new Group();
  piece(g, tools.geo("gem", () => new DodecahedronGeometry(1, 0)), tools.std(color, 0.92), 0, 0.16 * scale, 0, 0.32 * scale, 0.24 * scale, 0.28 * scale);
  return g;
}

function flower(tools, color) {
  const g = new Group();
  piece(g, tools.geo("ball", () => new SphereGeometry(1, 7, 5)), tools.std(color, 0.5), 0, 0.16, 0, 0.16, 0.14, 0.16);
  piece(g, tools.geo("trunk", () => new CylinderGeometry(1, 1, 1, 4)), tools.std(0x3e8a32, 0.8), 0, 0.08, 0, 0.03, 0.16, 0.03);
  return g;
}

function cloudPuff(tools, scale = 1) {
  const g = new Group();
  const sph = tools.geo("ball", () => new SphereGeometry(1, 8, 6));
  const mat = tools.std(0xfffdf8, 0.96);
  piece(g, sph, mat, 0, 0.22 * scale, 0, 0.48 * scale, 0.26 * scale, 0.32 * scale);
  piece(g, sph, mat, 0.32 * scale, 0.26 * scale, 0.04, 0.3 * scale, 0.2 * scale, 0.22 * scale);
  piece(g, sph, mat, -0.3 * scale, 0.2 * scale, 0, 0.26 * scale, 0.18 * scale, 0.2 * scale);
  g.userData.cloud = true;
  return g;
}

function takeLands(group, lands) {
  group.traverse((child) => {
    if (child.name === "land") lands.push(child);
  });
}

function buildIsland(tools, kind, biome) {
  const g = new Group();
  const lands = [];
  const topY = 1.05;
  if (kind === "sea") {
    const sand = landDisc(tools, 1.55, 0xf6d39a, 0xd09a48, 0.92, 0.86);
    g.add(sand);
    takeLands(sand, lands);
    const lagoon = piece(g, tools.geo("cap", () => new CylinderGeometry(1, 1, 1, 12)), tools.std(0x1e88d0, 0.28), 0.35, topY + 0.06, -0.05, 0.55, 0.08, 0.38, true);
    lagoon.userData.water = true;
    lands.push(lagoon);
    put(g, palm(tools), -0.85, topY, 0.05);
    put(g, rock(tools, 0xd8c2a4, 0.85), 0.95, topY, -0.25);
    const boat = piece(g, tools.geo("box", () => new BoxGeometry(1, 1, 1)), tools.std(0xfff6ea, 0.55), 0.15, topY + 0.12, 0.55, 0.42, 0.12, 0.2);
    boat.rotation.y = -0.5;
    piece(g, tools.geo("box", () => new BoxGeometry(1, 1, 1)), tools.std(0xe24b3a, 0.5), 0.15, topY + 0.26, 0.55, 0.04, 0.22, 0.04);
  } else if (kind === "sky") {
    const puffA = cloudPuff(tools, 1.7);
    const puffB = cloudPuff(tools, 1.15);
    const puffC = cloudPuff(tools, 0.85);
    puffA.position.set(-0.1, 0.4, 0);
    puffB.position.set(0.85, 0.22, 0.15);
    puffC.position.set(-0.9, 0.18, 0.12);
    g.add(puffA, puffB, puffC);
    puffA.traverse((child) => {
      if (child.isMesh) {
        child.name = "land";
        lands.push(child);
      }
    });
    piece(g, tools.geo("ball", () => new SphereGeometry(1, 10, 8)), tools.std(0xf6d76a, 0.35), 0.1, 1.15, 0, 0.22, 0.22, 0.22);
    const ring = piece(g, tools.geo("ring", () => new TorusGeometry(0.42, 0.06, 6, 16)), tools.std(0xf6b7c8, 0.4), -0.55, 0.85, 0.1, 1, 1, 1);
    ring.rotation.x = 1.1;
  } else if (kind === "desert") {
    const base = landDisc(tools, 1.6, 0xf0c86a, 0xc4842c, 0.78, 0.95);
    g.add(base);
    takeLands(base, lands);
    const dune = tools.geo("ball", () => new SphereGeometry(1, 10, 6));
    piece(g, dune, tools.std(0xf8dc88, 0.9), -0.4, 0.95, -0.05, 0.85, 0.36, 0.55);
    piece(g, dune, tools.std(0xe8bc58, 0.9), 0.65, 0.88, 0.15, 0.55, 0.26, 0.42);
    put(g, cactus(tools), -0.95, 0.85, 0.28);
    put(g, cactus(tools), 1.0, 0.82, -0.2);
    put(g, rock(tools, 0xc46a3a, 0.7), 0.15, 0.82, -0.5);
  } else if (kind === "mountain") {
    const cone = tools.geo("cone", () => new ConeGeometry(1, 1, 7));
    const peak = piece(g, cone, tools.std(0x8b97a6, 0.86), -0.2, 0.9, 0, 0.95, 1.7, 0.8, true);
    const peakB = piece(g, cone, tools.std(0xb7c2ce, 0.86), 0.62, 0.7, 0.12, 0.62, 1.25, 0.54, true);
    lands.push(peak, peakB);
    piece(g, cone, tools.std(0xf7fbff, 0.65), -0.2, 1.55, 0, 0.32, 0.32, 0.28);
    piece(g, cone, tools.std(0xf7fbff, 0.65), 0.62, 1.15, 0.12, 0.22, 0.24, 0.2);
    put(g, pine(tools, 0x3e5a40, 0.7), 0.1, 0.15, 0.5);
    put(g, rock(tools, 0x5c6874, 0.85), -0.95, 0.08, 0.25);
  } else if (kind === "space") {
    const gem = tools.geo("gem", () => new DodecahedronGeometry(1, 0));
    const a = piece(g, gem, tools.std(0x4a3d86, 0.5), 0, 0.55, 0, 0.95, 0.62, 0.78, true);
    const b = piece(g, gem, tools.std(0x6a58b0, 0.48), 0.85, 0.4, 0.15, 0.42, 0.36, 0.38, true);
    lands.push(a, b);
    piece(g, tools.geo("ball", () => new SphereGeometry(1, 10, 8)), tools.std(0xf0d36a, 0.32), -0.85, 0.95, 0, 0.26, 0.26, 0.26);
    const ring = piece(g, tools.geo("ring", () => new TorusGeometry(0.4, 0.06, 6, 18)), tools.std(0xd4c6f4, 0.4), -0.85, 0.95, 0, 1, 1, 1);
    ring.rotation.x = 1.15;
    piece(g, tools.geo("ball", () => new SphereGeometry(1, 6, 5)), tools.std(0xfff6c8, 0.3), 0.95, 1.15, 0.2, 0.1, 0.1, 0.1);
  } else if (kind === "castle") {
    const box = tools.geo("box", () => new BoxGeometry(1, 1, 1));
    const yard = piece(g, box, tools.std(0xb7a8d4, 0.75), 0, 0.42, 0, 2.05, 0.78, 1.45, true);
    const cap = piece(g, box, tools.std(0xf4f0fa, 0.62), 0, 0.86, 0, 1.85, 0.12, 1.28, true);
    lands.push(yard, cap);
    const tower = tools.geo("cliff", () => new CylinderGeometry(1, 1.06, 1, 6));
    piece(g, tower, tools.std(0xeee6f6, 0.68), -0.95, 0.95, 0.05, 0.26, 0.85, 0.26);
    piece(g, tools.geo("cone", () => new ConeGeometry(1, 1, 6)), tools.std(0xf0d06a, 0.55), -0.95, 1.5, 0.05, 0.36, 0.32, 0.36);
    piece(g, tower, tools.std(0xeee6f6, 0.68), 0.95, 0.82, -0.1, 0.2, 0.65, 0.2);
    piece(g, tools.geo("cone", () => new ConeGeometry(1, 1, 6)), tools.std(0xd64545, 0.55), 0.95, 1.25, -0.1, 0.3, 0.28, 0.3);
    piece(g, box, tools.std(0x3a3050, 0.7), 0, 0.78, 0.55, 0.32, 0.36, 0.08);
  } else if (kind === "candy") {
    const base = landDisc(tools, 1.4, 0xff7eae, 0xe06090, 0.95, 0.9);
    g.add(base);
    takeLands(base, lands);
    piece(g, tools.geo("cap", () => new CylinderGeometry(1, 1, 1, 12)), tools.std(0xfff6fb, 0.4), 0, 1.08, 0, 1.2, 0.1, 1.05);
    piece(g, tools.geo("ball", () => new SphereGeometry(1, 8, 6)), tools.std(0xff4d88, 0.35), -0.45, 1.24, 0.1, 0.18, 0.16, 0.18);
    piece(g, tools.geo("ball", () => new SphereGeometry(1, 8, 6)), tools.std(0x7ec8f0, 0.35), 0.42, 1.24, -0.05, 0.15, 0.15, 0.15);
    piece(g, tools.geo("ball", () => new SphereGeometry(1, 8, 6)), tools.std(0xf6d76a, 0.35), 0.05, 1.28, 0.4, 0.13, 0.13, 0.13);
    piece(g, tools.geo("ball", () => new SphereGeometry(1, 8, 6)), tools.std(0xff5a92, 0.32), 0.85, 1.55, -0.15, 0.2, 0.2, 0.2);
    piece(g, tools.geo("trunk", () => new CylinderGeometry(1, 1, 1, 5)), tools.std(0xfffdf8, 0.45), 0.85, 1.22, -0.15, 0.045, 0.42, 0.045);
  } else if (kind === "prairie") {
    const base = landDisc(tools, 1.75, 0xd4e86a, 0x7a9a38, 0.7, 0.62);
    g.add(base);
    takeLands(base, lands);
    const blade = tools.geo("cone", () => new ConeGeometry(1, 1, 4));
    [[-0.85, 0.15], [-0.4, -0.2], [0.7, 0.2], [1.05, -0.15], [0.15, 0.4]].forEach(([x, z], index) => {
      piece(g, blade, tools.std(index % 2 ? 0x8ec85a : 0x6aaa3a, 0.8), x, 0.95, z, 0.07, 0.36, 0.07);
    });
    put(g, flower(tools, 0xf2d36a), -1.05, 0.78, 0.1);
    put(g, flower(tools, 0xf08ab0), 0.45, 0.78, 0.35);
    put(g, flower(tools, 0xfff6ea), 1.15, 0.78, 0);
    const mill = new Group();
    piece(mill, tools.geo("box", () => new BoxGeometry(1, 1, 1)), tools.std(0xf7f1e4, 0.7), 0, 0.5, 0, 0.26, 0.78, 0.26);
    piece(mill, tools.geo("cone", () => new ConeGeometry(1, 1, 4)), tools.std(0xc4453a, 0.6), 0, 0.98, 0, 0.24, 0.22, 0.24);
    const blades = new Group();
    piece(blades, tools.geo("box", () => new BoxGeometry(1, 1, 1)), tools.std(0xfff8ee, 0.55), 0, 0, 0.08, 0.7, 0.08, 0.04);
    piece(blades, tools.geo("box", () => new BoxGeometry(1, 1, 1)), tools.std(0xfff8ee, 0.55), 0, 0, 0.08, 0.08, 0.7, 0.04);
    blades.position.set(0, 0.78, 0);
    blades.userData.spin = true;
    mill.add(blades);
    mill.position.set(0.1, 0.72, -0.05);
    g.add(mill);
  } else if (kind === "snow") {
    const base = landDisc(tools, 1.45, 0xf7fbff, 0x8eacc4, 0.98, 0.84);
    g.add(base);
    takeLands(base, lands);
    put(g, pine(tools, 0x2a6e42, 1.2), -0.8, topY, -0.1);
    put(g, pine(tools, 0x347848, 0.85), -0.25, topY, 0.4);
    put(g, cottage(tools, 0xfffaf4, 0xd64545), 0.75, topY, -0.15);
    piece(g, tools.geo("box", () => new BoxGeometry(1, 1, 1)), tools.std(0xd64545, 0.5), 0.1, 0.85, 0.45, 0.26, 0.2, 0.26);
    piece(g, tools.geo("box", () => new BoxGeometry(1, 1, 1)), tools.std(0xf0d06a, 0.45), 0.1, 0.98, 0.45, 0.28, 0.06, 0.28);
  } else if (kind === "autumn") {
    const base = landDisc(tools, 1.45, 0xe87830, 0x8a3e18, 0.98, 0.8);
    g.add(base);
    takeLands(base, lands);
    put(g, tree(tools, 0xe25a28, 1.15), -0.75, topY, -0.1);
    put(g, tree(tools, 0xf0a03a, 0.9), 0.8, topY, 0.1);
    put(g, tree(tools, 0xc4452d, 0.7), -0.1, topY, 0.45);
    piece(g, tools.geo("trunk", () => new CylinderGeometry(1, 1, 1, 5)), tools.std(0xf4efe4, 0.7), 0.4, topY + 0.12, -0.4, 0.06, 0.16, 0.06);
    piece(g, tools.geo("ball", () => new SphereGeometry(1, 7, 5)), tools.std(0xc4453a, 0.5), 0.4, topY + 0.26, -0.4, 0.16, 0.08, 0.16);
  } else if (kind === "orchard") {
    const base = landDisc(tools, 1.55, 0xd2e15a, 0x6e8a30, 0.88, 0.58);
    g.add(base);
    takeLands(base, lands);
    [[-0.75, -0.1], [-0.15, 0.22], [0.45, -0.08], [0.95, 0.2]].forEach(([x, z], index) => {
      put(g, tree(tools, index % 2 ? 0x6aaa38 : 0x4e9a32, 0.72), x, 0.5, z);
      piece(g, tools.geo("ball", () => new SphereGeometry(1, 6, 4)), tools.std(0xe23b32, 0.4), x + 0.1, 1.05, z, 0.08, 0.08, 0.08);
    });
  } else if (kind === "forest") {
    const base = landDisc(tools, 1.4, 0x2a6e34, 0x14381c, 0.95, 0.86);
    g.add(base);
    takeLands(base, lands);
    put(g, pine(tools, 0x102818, 1.3), -0.7, 0.55, -0.15);
    put(g, pine(tools, 0x184828, 1.1), -0.1, 0.55, 0.2);
    put(g, pine(tools, 0x143820, 0.9), 0.65, 0.55, -0.1);
    const log = piece(g, tools.geo("trunk", () => new CylinderGeometry(1, 1, 1, 5)), tools.std(0x6a4630, 0.9), 0.9, 0.62, 0.3, 0.34, 0.08, 0.08);
    log.rotation.z = Math.PI / 2;
    put(g, rock(tools, 0x4a4038, 0.75), 0.15, 0.55, -0.45);
  } else if (kind === "jungle") {
    const base = landDisc(tools, 1.45, 0x18a04e, 0x0c5c30, 0.95, 0.88);
    g.add(base);
    takeLands(base, lands);
    put(g, palm(tools), -0.75, 0.55, 0);
    put(g, tree(tools, 0x0e7a40, 1.15), 0.7, 0.55, -0.15);
    const leaf = piece(g, tools.geo("frond", () => new ConeGeometry(1, 1, 4)), tools.std(0x0e6e38, 0.65), 0.05, 0.85, 0.45, 0.42, 0.1, 0.2);
    leaf.rotation.x = 1.3;
    const pool = piece(g, tools.geo("cap", () => new CylinderGeometry(1, 1, 1, 10)), tools.std(0x1a9a88, 0.28), -0.15, 0.62, -0.4, 0.32, 0.06, 0.22);
    pool.userData.water = true;
    put(g, flower(tools, 0xf0c14e), 0.25, 0.6, 0.15);
  } else if (kind === "polar") {
    const base = landDisc(tools, 1.5, 0xe7f6ff, 0x7eb4d0, 0.9, 0.9);
    g.add(base);
    takeLands(base, lands);
    piece(g, tools.geo("cone", () => new ConeGeometry(1, 1, 6)), tools.std(0xd4eef8, 0.5), -0.7, 0.75, 0, 0.42, 0.8, 0.36);
    piece(g, tools.geo("cone", () => new ConeGeometry(1, 1, 6)), tools.std(0xc5e4f4, 0.5), 0.7, 0.6, 0.15, 0.32, 0.58, 0.28);
    piece(g, tools.geo("ball", () => new SphereGeometry(1, 8, 6)), tools.std(0xf7fbff, 0.85), 0.05, 0.68, -0.2, 0.32, 0.24, 0.32);
    piece(g, tools.geo("box", () => new BoxGeometry(1, 1, 1)), tools.std(0x3a4a58, 0.6), 0.05, 0.58, -0.02, 0.1, 0.12, 0.04);
    put(g, rock(tools, 0x9ec4dc, 0.65), 1.0, 0.48, -0.2);
  } else {
    const base = landDisc(tools, 1.5, biome.top, biome.side, 0.98, 0.84);
    g.add(base);
    takeLands(base, lands);
    put(g, tree(tools, biome.leaf, 1.15), -0.85, topY, -0.2);
    put(g, tree(tools, 0x46b03e, 0.8), -0.2, topY, -0.45);
    put(g, cottage(tools, 0xfff6ee, 0xe24b3a), 0.78, topY, -0.2);
    put(g, rock(tools, 0x8a8078, 0.7), 0.95, topY, 0.35);
    put(g, flower(tools, 0xf2d36a), -0.55, topY, 0.4);
    put(g, flower(tools, 0xf08ab0), 0.2, topY, 0.5);
    const pond = piece(g, tools.geo("cap", () => new CylinderGeometry(1, 1, 1, 10)), tools.std(0x3aa0d8, 0.28), 0.15, topY + 0.04, -0.55, 0.38, 0.05, 0.22);
    pond.userData.water = true;
  }
  return { group: g, lands };
}

function bannerTexture(stop) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 220;
  const ctx = canvas.getContext("2d");
  const draw = () => {
    ctx.clearRect(0, 0, 512, 220);
    roundRect(ctx, 16, 24, 480, 172, 46);
    ctx.fillStyle = stop.current ? "#fff8ec" : "#f4efe4";
    ctx.fill();
    ctx.lineWidth = 12;
    ctx.strokeStyle = stop.current ? "#e7b15a" : "rgba(70, 52, 36, 0.18)";
    ctx.stroke();
    ctx.fillStyle = "#2a241f";
    ctx.font = "600 78px Fredoka, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(stop.name, 256, stop.meta ? 92 : 110);
    if (stop.meta) {
      ctx.fillStyle = "#6d6258";
      ctx.font = "600 36px Fredoka, sans-serif";
      ctx.fillText(stop.meta, 256, 150);
    }
  };
  draw();
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  if (document.fonts?.load) {
    document.fonts.load("600 78px Fredoka").then(() => {
      draw();
      texture.needsUpdate = true;
    }).catch(() => {});
  }
  return texture;
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function mixRgb(a, b, t) {
  return a.map((channel, index) => Math.round(mix(channel, b[index], t)));
}

function skyPalette(t) {
  const meadow = { top: [236, 248, 255], mid: [148, 206, 244], low: [92, 174, 228] };
  const high = { top: [214, 232, 250], mid: [118, 172, 224], low: [72, 138, 208] };
  const dusk = { top: [126, 118, 186], mid: [74, 82, 164], low: [46, 40, 118] };
  const space = { top: [14, 12, 36], mid: [36, 28, 86], low: [62, 42, 118] };
  const lerpSet = (p, q, u) => ({
    top: mixRgb(p.top, q.top, u),
    mid: mixRgb(p.mid, q.mid, u),
    low: mixRgb(p.low, q.low, u),
  });
  if (t < 0.34) return lerpSet(meadow, high, t / 0.34);
  if (t < 0.62) return lerpSet(high, dusk, (t - 0.34) / 0.28);
  return lerpSet(dusk, space, (t - 0.62) / 0.38);
}

function paintSky(ctx, width, height, t) {
  const { top, mid, low } = skyPalette(t);
  const css = (rgb) => `rgb(${rgb.join(",")})`;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, css(top));
  sky.addColorStop(0.52, css(mid));
  sky.addColorStop(1, css(low));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#fffdf8";
  const clouds = [
    [40, 70, 54, 18],
    [150, 110, 70, 22],
    [230, 48, 40, 14],
    [70, 200, 48, 16],
    [190, 240, 64, 18],
    [30, 320, 36, 12],
    [210, 360, 50, 14],
  ];
  clouds.forEach(([x, y, rx, ry], index) => {
    ctx.globalAlpha = t > 0.72 ? 0.08 : 0.55 + (index % 3) * 0.12;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.ellipse(x + rx * 0.6, y + 4, rx * 0.55, ry * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  if (t > 0.55) {
    ctx.globalAlpha = clamp((t - 0.55) * 2.2, 0, 1);
    ctx.fillStyle = "#fff6c8";
    for (let i = 0; i < 36; i += 1) {
      const x = (i * 97) % width;
      const y = (i * 53) % Math.floor(height * 0.72);
      const s = i % 5 === 0 ? 3 : 2;
      ctx.fillRect(x, y, s, s);
    }
  }
  ctx.globalAlpha = 1;
}

function shadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const glow = ctx.createRadialGradient(64, 64, 8, 64, 64, 64);
  glow.addColorStop(0, "rgba(24, 36, 58, 0.38)");
  glow.addColorStop(1, "rgba(24, 36, 58, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function ribbon(points, width) {
  const geometry = new BufferGeometry();
  const positions = [];
  const indices = [];
  for (let index = 0; index < points.length; index += 1) {
    const prev = points[Math.max(0, index - 1)];
    const next = points[Math.min(points.length - 1, index + 1)];
    const dx = next.x - prev.x;
    const dz = next.z - prev.z;
    const len = Math.hypot(dx, dz) || 1;
    const nx = (-dz / len) * width;
    const nz = (dx / len) * width;
    const p = points[index];
    positions.push(p.x + nx, p.y, p.z + nz, p.x - nx, p.y, p.z - nz);
    if (index > 0) {
      const a = (index - 1) * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function bezier(a, b, c, t) {
  const u = 1 - t;
  return new Vector3(
    u * u * a.x + 2 * u * t * c.x + t * t * b.x,
    u * u * a.y + 2 * u * t * c.y + t * t * b.y,
    u * u * a.z + 2 * u * t * c.z + t * t * b.z,
  );
}

function cssStops(bookId) {
  if (bookId === "mar") return ["#d7f0ff", "#8fd0f2", "#f6e2b8"];
  if (bookId === "otono") return ["#ffe7c8", "#f0b07a", "#e8a060"];
  if (bookId === "navidad") return ["#f4fbff", "#d5e8f8", "#e7eef6"];
  return ["#e7f6ff", "#9fd4f4", "#7ec0ea"];
}

export function mountWorld(host, { stops, onPick, animal, reduced }) {
  const canvas = document.createElement("canvas");
  canvas.className = "world";
  canvas.setAttribute("aria-hidden", "true");
  host.append(canvas);
  const tools = kit();
  const renderer = makeRenderer(canvas);
  const scene = new Scene();
  scene.background = new Color(0x9fd0f2);
  const camera = new OrthographicCamera(-4, 4, 6, -6, 0.1, 90);
  scene.add(camera);

  const skyCanvas = document.createElement("canvas");
  skyCanvas.width = 256;
  skyCanvas.height = 512;
  const skyCtx = skyCanvas.getContext("2d");
  paintSky(skyCtx, 256, 512, 0);
  const skyMap = new CanvasTexture(skyCanvas);
  skyMap.colorSpace = SRGBColorSpace;
  const sky = new Mesh(
    new PlaneGeometry(1, 1),
    new MeshBasicMaterial({ map: skyMap, depthWrite: false, toneMapped: false }),
  );
  sky.position.set(0, 0, -30);
  sky.renderOrder = -2;
  camera.add(sky);
  const sunOrb = new Mesh(
    new SphereGeometry(1, 12, 8),
    new MeshBasicMaterial({ color: 0xfff3c4, toneMapped: false }),
  );
  sunOrb.position.set(2.3, 3.4, -26);
  sunOrb.scale.setScalar(1.15);
  camera.add(sunOrb);
  const moonOrb = new Mesh(
    new SphereGeometry(1, 12, 8),
    new MeshBasicMaterial({ color: 0xf4f7ff, toneMapped: false }),
  );
  moonOrb.position.set(-2.1, 3.2, -26);
  moonOrb.scale.setScalar(0.7);
  moonOrb.visible = false;
  camera.add(moonOrb);
  tools.owned.push(skyMap, sky.material, sky.geometry, sunOrb.geometry, sunOrb.material, moonOrb.geometry, moonOrb.material);

  const shadeMap = shadowTexture();
  const shadeMat = new MeshBasicMaterial({
    map: shadeMap,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  tools.owned.push(shadeMap, shadeMat);

  const sun = new DirectionalLight(0xfff6e8, 1.45);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 48;
  sun.shadow.camera.left = -12;
  sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 12;
  sun.shadow.camera.bottom = -12;
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.05;
  const hemi = new HemisphereLight(0xe8f4ff, 0xc4a070, 0.72);
  scene.add(sun, sun.target, hemi, new AmbientLight(0xfff8ee, 0.38));

  const maxY = Math.max(0, (stops.length - 1) * GAP);
  const maxBottom = Math.max(0, stops.length - 3);
  const here = Math.max(0, stops.findIndex((stop) => stop.current));
  let focus = here * GAP;
  let target = focus;
  let velocity = 0;
  let frameIndex = clamp(here, 0, maxBottom);
  const lands = [];
  const islands = [];
  const motion = [];
  let hero = null;
  let heroMap = null;
  let skyBand = -1;

  stops.forEach((stop, index) => {
    const biome = BIOMES[stop.id] || BIOMES.animales;
    const built = buildIsland(tools, biome.kind, biome);
    const group = built.group;
    const side = index % 2 === 0 ? -ZIG : ZIG;
    group.position.set(side, index * GAP, 0);
    if (stop.locked) {
      const lock = new Group();
      piece(lock, tools.geo("box", () => new BoxGeometry(1, 1, 1)), tools.std(0x3a342e, 0.6), 0, 0.16, 0, 0.28, 0.22, 0.12);
      const shackle = piece(lock, tools.geo("ring", () => new TorusGeometry(0.16, 0.04, 6, 12)), tools.std(0xf0d78a, 0.4), 0, 0.32, 0, 1, 1, 1);
      shackle.rotation.x = Math.PI / 2;
      lock.position.set(side > 0 ? -0.15 : 0.15, 0.85, 1.05);
      group.add(lock);
    }
    for (const land of built.lands) {
      land.userData.id = stop.id;
      lands.push(land);
    }
    group.traverse((child) => {
      if (child.userData.water || child.userData.cloud || child.userData.spin) motion.push(child);
    });
    const shadow = new Mesh(new PlaneGeometry(1, 1), shadeMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, 0.02, 0);
    shadow.scale.set(3.3, 2.2, 1);
    shadow.renderOrder = -1;
    group.add(shadow);
    tools.owned.push(shadow.geometry);
    if (stop.current) {
      const ring = piece(group, tools.geo("halo", () => new TorusGeometry(1.35, 0.045, 6, 24)), tools.std(0xf0c14a, 0.35), 0, 0.7, 0, 1, 1, 1);
      ring.rotation.x = -Math.PI / 2;
      ring.castShadow = false;
    }
    const signTex = bannerTexture(stop);
    tools.owned.push(signTex);
    const sign = new Mesh(
      new PlaneGeometry(2.15, 0.86),
      new MeshBasicMaterial({ map: signTex, transparent: true, depthWrite: false, toneMapped: false, side: DoubleSide }),
    );
    tools.owned.push(sign.geometry, sign.material);
    sign.position.set(0, 2.05, 0.35);
    sign.userData.sign = true;
    sign.renderOrder = 2;
    group.add(sign);
    scene.add(group);
    islands.push(group);

    const hillColor = index < 4 ? 0x6ea85a : index < 8 ? 0x7f93a4 : index < 12 ? 0x5a4e86 : 0x2a2248;
    const hill = piece(
      scene,
      tools.geo("cone", () => new ConeGeometry(1, 1, 6)),
      tools.std(hillColor, 1),
      side > 0 ? -3.35 : 3.35,
      index * GAP + 0.7,
      -4.4,
      1.05,
      2.1,
      0.85,
    );
    hill.castShadow = false;
    group.userData.hill = hill;

    const puff = cloudPuff(tools, 0.95);
    puff.position.set(side > 0 ? -2.15 : 2.15, index * GAP + GAP * 0.48, -1.8);
    scene.add(puff);
    motion.push(puff);
    group.userData.puff = puff;
    const puffB = cloudPuff(tools, 0.7);
    puffB.position.set(side > 0 ? 2.45 : -2.45, index * GAP + GAP * 0.22, -2.6);
    scene.add(puffB);
    motion.push(puffB);
    group.userData.puffB = puffB;

    if (index < stops.length - 1) {
      const nextSide = (index + 1) % 2 === 0 ? -ZIG : ZIG;
      const y0 = index * GAP;
      const from = new Vector3(side * 0.3, y0 + 0.55, 0.85);
      const to = new Vector3(nextSide * 0.3, y0 + GAP + 0.55, 0.85);
      const bow = index % 2 === 0 ? 1.7 : -1.7;
      const control = new Vector3((from.x + to.x) / 2 + bow, y0 + GAP * 0.66, 0.85);
      const points = [];
      for (let step = 0; step <= 10; step += 1) points.push(bezier(from, to, control, step / 10));
      const bedMat = new MeshBasicMaterial({ color: 0xc48a52 });
      const stoneMat = new MeshBasicMaterial({ color: 0xfff6e4 });
      tools.owned.push(bedMat, stoneMat);
      const bed = new Mesh(ribbon(points, 0.14), bedMat);
      bed.castShadow = false;
      tools.owned.push(bed.geometry);
      scene.add(bed);
      const stones = [bed];
      points.forEach((point, step) => {
        if (step < 3 || step > 8) return;
        const wobble = step % 2 === 0 ? 0.22 : -0.22;
        const stone = piece(
          scene,
          tools.geo("cliff", () => new CylinderGeometry(1, 1, 1, 8)),
          stoneMat,
          point.x + wobble,
          point.y + 0.1,
          point.z,
          step % 2 === 0 ? 0.52 : 0.4,
          0.16,
          step % 2 === 0 ? 0.36 : 0.28,
        );
        stone.castShadow = false;
        stones.push(stone);
      });
      group.userData.road = stones;
    }
  });

  const heroHost = islands[here];
  if (heroHost && animal) {
    heroMap = new CanvasTexture(animal);
    heroMap.colorSpace = SRGBColorSpace;
    const material = new MeshBasicMaterial({
      map: heroMap,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      side: DoubleSide,
      alphaTest: 0.04,
    });
    tools.owned.push(heroMap, material);
    hero = new Mesh(new PlaneGeometry(1, 1), material);
    tools.owned.push(hero.geometry);
    hero.position.set(0, 1.5, 1.15);
    hero.visible = false;
    hero.renderOrder = 4;
    heroHost.add(hero);
    animal.addEventListener("inked", () => {
      hero.userData.ready = 0;
    });
  }

  const raycaster = new Raycaster();
  const pointer = new Vector2();
  let drag = 0;
  let lastY = 0;
  let active = false;
  const calm = reduced || reducedMotion();

  function resize() {
    const width = host.clientWidth || 1;
    const height = host.clientHeight || 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    const aspect = width / Math.max(1, height);
    const viewW = VIEW_H * aspect;
    camera.left = -viewW / 2;
    camera.right = viewW / 2;
    camera.top = VIEW_H / 2;
    camera.bottom = -VIEW_H / 2;
    camera.updateProjectionMatrix();
    sky.scale.set(viewW * 1.12, VIEW_H * 1.12, 1);
  }

  function lookY() {
    return frameIndex * GAP + GAP + LOOK_PAD;
  }

  function placeCamera() {
    const look = lookY();
    camera.position.set(0, look + CAM_LIFT, CAM_Z);
    camera.lookAt(0, look, 0);
    camera.updateMatrixWorld();
    sun.position.set(6, look + 14, 10);
    sun.target.position.set(0, look, 0);
    const band = maxY === 0 ? 0 : clamp(look / maxY, 0, 1);
    if (Math.abs(band - skyBand) > 0.035) {
      skyBand = band;
      paintSky(skyCtx, 256, 512, band);
      skyMap.needsUpdate = true;
      const [r, g, b] = skyPalette(band).mid;
      scene.background.setStyle(`rgb(${r}, ${g}, ${b})`);
    }
    sunOrb.visible = band < 0.58;
    moonOrb.visible = band >= 0.58;
    if (hero?.visible) hero.quaternion.copy(camera.quaternion);
    for (const group of islands) {
      const sign = group.children.find((child) => child.userData.sign);
      if (sign) sign.quaternion.copy(camera.quaternion);
    }
  }

  function syncHero() {
    if (!hero || !animal || animal.width < 2) return;
    if (hero.userData.ready === animal.width && hero.visible) return;
    const aspect = animal.width / Math.max(1, animal.height);
    const height = 1.85;
    hero.scale.set(height * aspect, height, 1);
    hero.position.set(0, 1.05 + height * 0.46, 0.95);
    heroMap.needsUpdate = true;
    hero.visible = true;
    hero.userData.ready = animal.width;
  }

  function frame(now) {
    if (!host.isConnected) {
      destroy();
      return;
    }
    if (!calm) {
      target += velocity;
      velocity *= 0.9;
    } else velocity = 0;
    target = clamp(target, 0, maxY);
    focus += (target - focus) * (calm ? 1 : 0.14);
    const desired = clamp(Math.round(focus / GAP), 0, maxBottom);
    frameIndex += (desired - frameIndex) * (calm ? 1 : 0.12);
    syncHero();
    placeCamera();
    const time = now * 0.001;
    const look = lookY();
    if (!calm) {
      for (const item of motion) {
        if (item.userData.water) {
          if (item.userData.baseX == null) {
            item.userData.baseX = item.scale.x;
            item.userData.baseZ = item.scale.z;
          }
          const pulse = 1 + Math.sin(time * 0.7 + item.id) * 0.015;
          item.scale.x = item.userData.baseX * pulse;
          item.scale.z = item.userData.baseZ * pulse;
        }
        if (item.userData.cloud && item.parent === scene) {
          if (item.userData.baseX == null) item.userData.baseX = item.position.x;
          item.position.x = item.userData.baseX + Math.sin(time * 0.18 + item.id) * 0.16;
        }
        if (item.userData.spin) item.rotation.z = time * 0.35;
      }
      sun.intensity = 1.4 + Math.sin(time * 0.3) * 0.04;
    }
    for (const group of islands) {
      const near = Math.abs(group.position.y - look) < GAP * 2.35;
      group.visible = near;
      if (group.userData.hill) group.userData.hill.visible = near;
      if (group.userData.puff) group.userData.puff.visible = near;
      if (group.userData.puffB) group.userData.puffB.visible = near;
      const road = group.userData.road;
      if (road) for (const mesh of road) mesh.visible = near;
    }
    renderer.render(scene, camera);
    host._frame = requestAnimationFrame(frame);
  }

  function onDown(event) {
    active = true;
    drag = 0;
    lastY = event.clientY;
    velocity = 0;
  }
  function onMove(event) {
    if (!active) return;
    const dy = event.clientY - lastY;
    lastY = event.clientY;
    drag += Math.abs(dy);
    target -= dy * 0.045;
    velocity = -dy * 0.03;
  }
  function onUp(event) {
    if (!active) return;
    active = false;
    if (drag > 8) return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(lands, false)[0];
    if (hit?.object.userData.id) onPick(hit.object.userData.id);
  }
  function onWheel(event) {
    event.preventDefault();
    const scale = event.deltaMode === 1 ? 16 : 1;
    velocity += event.deltaY * scale * 0.01;
  }

  canvas.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  placeCamera();
  host._frame = requestAnimationFrame(frame);

  function destroy() {
    cancelAnimationFrame(host._frame);
    observer.disconnect();
    canvas.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    canvas.removeEventListener("wheel", onWheel);
    renderer.dispose();
    for (const item of tools.owned) item.dispose?.();
  }

  host.climbTo = (unit) => {
    target = clamp(unit, 0, 1) * maxY;
    focus = target;
    velocity = 0;
    frameIndex = clamp(Math.round(focus / GAP), 0, maxBottom);
    syncHero();
    placeCamera();
    renderer.render(scene, camera);
  };
  host.destroyWorld = destroy;
  return { destroy };
}

function groundAt(camera, raycaster, ndcX, ndcY, plane) {
  raycaster.setFromCamera(new Vector2(ndcX, ndcY), camera);
  const hit = new Vector3();
  return raycaster.ray.intersectPlane(plane, hit) ? hit : new Vector3();
}

export function mountInterior(canvas, { bookId, nodes, reduced }) {
  const biome = BIOMES[bookId] || BIOMES.animales;
  const tools = kit();
  const renderer = makeRenderer(canvas);
  const scene = new Scene();
  const [skyTop] = cssStops(bookId);
  scene.background = new Color(skyTop);
  const camera = new OrthographicCamera(-6, 6, 8, -8, 0.1, 80);
  scene.add(camera);

  const skyCanvas = document.createElement("canvas");
  skyCanvas.width = 64;
  skyCanvas.height = 256;
  const ctx = skyCanvas.getContext("2d");
  const [top, mid, low] = cssStops(bookId);
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, top);
  grad.addColorStop(0.55, mid);
  grad.addColorStop(1, low);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 256);
  ctx.fillStyle = "rgba(255,253,248,0.9)";
  [[8, 40, 14, 5], [40, 70, 16, 6], [18, 120, 12, 4]].forEach(([x, y, rx, ry]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  const skyMap = new CanvasTexture(skyCanvas);
  skyMap.colorSpace = SRGBColorSpace;
  const sky = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: skyMap, depthWrite: false, toneMapped: false }));
  sky.position.set(0, 0, -28);
  camera.add(sky);
  tools.owned.push(skyMap, sky.material, sky.geometry);

  const sun = new DirectionalLight(0xfff4e4, 1.35);
  sun.position.set(6, 14, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 40;
  sun.shadow.camera.left = -12;
  sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 12;
  sun.shadow.camera.bottom = -12;
  scene.add(sun, new HemisphereLight(0xfff6ea, biome.top, 0.62), new AmbientLight(0xffffff, 0.32));

  const content = new Group();
  scene.add(content);
  const raycaster = new Raycaster();
  const plane = new Plane(new Vector3(0, 1, 0), 0);
  let built = false;
  const calm = reduced || reducedMotion();
  const board = canvas.parentElement || canvas;

  function buildPath() {
    content.clear();
    const spots = (nodes || []).map((node) => {
      const ndcX = (node.x / 100) * 2 - 1;
      const ndcY = 1 - (node.y / 100) * 2;
      const point = groundAt(camera, raycaster, ndcX, ndcY, plane);
      point.y = 0.2;
      return point;
    });
    if (!spots.length) return;
    let reach = 1;
    for (const spot of spots) reach = Math.max(reach, Math.hypot(spot.x, spot.z));
    const ground = piece(
      content,
      tools.geo("pad", () => new CylinderGeometry(1, 1.08, 1, 10)),
      tools.std(biome.side, 0.9),
      0,
      -0.45,
      0,
      reach * 1.22,
      0.7,
      reach * 1.05,
      true,
    );
    ground.receiveShadow = true;
    piece(
      content,
      tools.geo("cap", () => new CylinderGeometry(1, 1, 1, 12)),
      tools.std(biome.top, 0.78),
      0,
      -0.05,
      0,
      reach * 1.12,
      0.12,
      reach * 0.96,
      true,
    );
    const step = spots.length > 1 ? spots[0].distanceTo(spots[1]) : 1.4;
    spots.forEach((spot) => {
      piece(content, tools.geo("cliff", () => new CylinderGeometry(1, 1, 1, 8)), tools.std(0xfff6ea, 0.6), spot.x, 0.18, spot.z, step * 0.22, 0.08, step * 0.16);
    });
    if (spots.length > 1) {
      const curve = new CatmullRomCurve3(spots, false, "catmullrom", 0.45);
      const samples = curve.getPoints(48);
      const bedMat = new MeshBasicMaterial({ color: 0xc4894e });
      const stoneMat = new MeshBasicMaterial({ color: 0xfff6e4 });
      tools.owned.push(bedMat, stoneMat);
      const bed = new Mesh(ribbon(samples, step * 0.09), bedMat);
      tools.owned.push(bed.geometry);
      content.add(bed);
      samples.forEach((point, index) => {
        if (index % 2 !== 0) return;
        const nearNode = spots.some((spot) => spot.distanceTo(point) < step * 0.38);
        if (nearNode) return;
        const wobble = index % 4 === 0 ? step * 0.08 : -step * 0.08;
        piece(
          content,
          tools.geo("cliff", () => new CylinderGeometry(1, 1, 1, 8)),
          stoneMat,
          point.x + wobble,
          point.y + 0.1,
          point.z,
          step * 0.22,
          0.1,
          step * 0.16,
        );
      });
    }
    const corners = [
      [-0.82, -0.78],
      [0.82, -0.74],
      [-0.84, 0.7],
      [0.84, 0.74],
      [-0.55, 0.08],
      [0.58, -0.12],
      [0.1, -0.82],
      [-0.15, 0.78],
    ];
    corners.forEach((spot, index) => {
      const world = groundAt(camera, raycaster, spot[0], spot[1], plane);
      const far = spots.every((node) => Math.hypot(node.x - world.x, node.z - world.z) > step * 0.48);
      if (!far) return;
      let prop;
      if (biome.kind === "sea") prop = index % 2 === 0 ? palm(tools) : rock(tools, 0xe6d2b0, 1);
      else if (biome.kind === "snow") prop = index % 2 === 0 ? pine(tools, biome.leaf, 1.3) : cottage(tools, 0xfffaf4, 0xd64545);
      else if (biome.kind === "autumn") prop = tree(tools, index % 2 ? 0xf0a03a : 0xe25a28, 1.15);
      else prop = index % 2 === 0 ? tree(tools, biome.leaf, 1.2) : rock(tools, 0x8a8078, 1);
      prop.position.set(world.x, 0, world.z);
      prop.scale.setScalar(index % 2 === 0 ? 1.35 : 1.05);
      content.add(prop);
    });
    if (biome.kind === "meadow" || biome.kind === "sea") {
      const pond = groundAt(camera, raycaster, biome.kind === "sea" ? 0.35 : -0.55, 0.15, plane);
      const water = piece(content, tools.geo("cap", () => new CylinderGeometry(1, 1, 1, 12)), tools.std(biome.kind === "sea" ? 0x1e88d0 : 0x3aa0d8, 0.3), pond.x, 0.12, pond.z, step * 0.7, 0.05, step * 0.45);
      water.userData.water = true;
    }
    [[-0.2, 0.55], [0.25, -0.6], [0.62, 0.4]].forEach((spot, index) => {
      const world = groundAt(camera, raycaster, spot[0], spot[1], plane);
      const bloom = flower(tools, index === 1 ? 0xf08ab0 : 0xf2d36a);
      bloom.position.set(world.x, 0, world.z);
      bloom.scale.setScalar(1.4);
      content.add(bloom);
    });
  }

  function resize() {
    const width = board.clientWidth || 1;
    const height = board.clientHeight || 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    const viewH = 9.2;
    const viewW = viewH * (width / Math.max(1, height));
    camera.left = -viewW / 2;
    camera.right = viewW / 2;
    camera.top = viewH / 2;
    camera.bottom = -viewH / 2;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    sky.scale.set(viewW * 1.15, viewH * 1.15, 1);
    if (!built && width > 20 && height > 20) {
      buildPath();
      built = true;
    }
  }

  camera.position.set(0.4, 16, 9.5);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();

  function tick(now) {
    if (!canvas.isConnected) {
      destroy();
      return;
    }
    if (!calm) camera.position.x = 0.4 + Math.sin(now * 0.00025) * 0.08;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    canvas._frame = requestAnimationFrame(tick);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(board);
  resize();
  canvas._frame = requestAnimationFrame(tick);
  function destroy() {
    cancelAnimationFrame(canvas._frame);
    observer.disconnect();
    renderer.dispose();
    for (const item of tools.owned) item.dispose?.();
  }
  canvas.destroyWorld = destroy;
  return { destroy };
}
