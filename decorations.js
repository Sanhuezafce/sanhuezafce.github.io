// Synthwave neon-wireframe table decorations. Each one is a function that returns a THREE.Group.
// To add a new one: write a function here, then add a line to DECORATIONS.
// A decoration may set group.userData.update = (seconds) => {...} to animate.
import * as THREE from "three";
import { CERTIFICATES, GALLERY_ITEMS } from "./cv-data.js";
import { addNeonEdges } from "./synthwave.js";

function wrapLines(g, text, maxW) {
  const out = [];
  let line = "";
  for (const word of text.split(" ")) {
    const test = line ? `${line} ${word}` : word;
    if (g.measureText(test).width > maxW && line) {
      out.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) out.push(line);
  return out;
}

// ---------- Left: a stack of certificates (cycle with the arrows) ----------
function certTexture({ heading, title, line }) {
  const W = 768, H = 544, cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  g.fillStyle = "#f8f3ff"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "#ff71ce"; g.lineWidth = 10; g.strokeRect(20, 20, W - 40, H - 40);
  g.strokeStyle = "#01cdfe"; g.lineWidth = 3; g.strokeRect(38, 38, W - 76, H - 76);

  g.textAlign = "center"; g.fillStyle = "#2a1060";
  let hs = 50;
  do {
    g.font = `bold ${hs}px Georgia`;
    hs -= 2;
  } while (g.measureText(heading).width > W - 120 && hs > 28);
  g.fillText(heading, W / 2, 120);

  let ts = 34, titleLines = [];
  for (; ts >= 22; ts -= 2) {
    g.font = `italic ${ts}px Georgia`;
    titleLines = wrapLines(g, title, W - 130);
    if (titleLines.length <= 3) break;
  }
  const lineH = ts * 1.28;
  const titleBlockH = titleLines.length * lineH;
  const titleStartY = 215 - titleBlockH / 2 + ts * 0.7;
  titleLines.forEach((l, i) => g.fillText(l, W / 2, titleStartY + i * lineH));

  let ls = 25;
  do {
    g.font = `${ls}px Georgia`;
    ls -= 1;
  } while (g.measureText(line).width > W - 120 && ls > 17);
  g.fillText(line, W / 2, 338);

  g.beginPath(); g.arc(W / 2, 430, 40, 0, 7); g.fillStyle = "#b967ff"; g.fill();
  g.fillStyle = "#f8f3ff"; g.font = "bold 38px Georgia"; g.fillText("★", W / 2, 444);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

// userData: count, index, cycle(dir), goto(i), setLang(lang), getMeta(lang)
export function certificateStack(items, initialLang = "es") {
  let lang = initialLang;
  let textures = items.map((item) => certTexture(item[lang] || item.es));

  const group = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({ color: 0x160a30, roughness: 0.45, metalness: 0.35, flatShading: true });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.55, 0.14), dark);
  addNeonEdges(frame, 0xff3fd8, 0.9);
  const paper = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 2.35),
    new THREE.MeshBasicMaterial({ map: textures[0] })
  );
  paper.position.z = 0.08;

  const board = new THREE.Group();
  const sheet = new THREE.MeshStandardMaterial({ color: 0x200d48, roughness: 0.5, flatShading: true });
  [[-0.14, 0.05], [-0.26, -0.04]].forEach(([z, rz]) => {
    const s = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.55, 0.05), sheet);
    addNeonEdges(s, 0x00d8ff, 0.7);
    s.position.z = z; s.rotation.z = rz; board.add(s);
  });
  board.add(frame, paper);
  board.rotation.x = -0.12;
  const BASE_Y = 3.0;
  board.position.y = BASE_Y;

  // Pedestal + glowing neon post
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 1.15, 0.62, 8),
    new THREE.MeshStandardMaterial({ color: 0x160a30, roughness: 0.45, metalness: 0.35, flatShading: true })
  );
  addNeonEdges(base, 0x00d8ff, 0.9);
  base.position.y = 0.31;
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.09, 1.2, 8),
    new THREE.MeshBasicMaterial({ color: 0x00e5ff })
  );
  post.position.y = 1.2;
  group.add(base, post, board);

  let flip = null;
  group.userData.count = items.length;
  group.userData.index = 0;
  group.userData.goto = (i, dir = 1) => {
    const u = group.userData;
    if (i === u.index) return;
    u.index = i;
    flip = { t0: performance.now() / 1000, dir, swapped: false };
  };
  group.userData.cycle = (dir) => group.userData.goto((group.userData.index + dir + group.userData.count) % group.userData.count, dir);
  group.userData.setLang = (nextLang) => {
    if (nextLang === lang) return;
    lang = nextLang;
    const old = textures;
    textures = items.map((item) => certTexture(item[lang] || item.es));
    paper.material.map = textures[group.userData.index];
    paper.material.needsUpdate = true;
    old.forEach((t) => t.dispose());
  };
  group.userData.getMeta = (curLang = lang) => {
    const item = items[group.userData.index];
    const loc = item[curLang] || item.es;
    return {
      caption: loc.caption || loc.title,
      links: item.link ? [{ url: item.link.url, label: item.link.label[curLang] || item.link.label.es }] : [],
    };
  };
  group.userData.update = (t) => {
    board.position.y = BASE_Y + Math.sin(t * 0.9) * 0.25;
    if (!flip) return;
    const f = (t - flip.t0) / 0.5;
    if (f > 0.5 && !flip.swapped) {
      paper.material.map = textures[group.userData.index];
      paper.material.needsUpdate = true;
      flip.swapped = true;
    }
    board.rotation.y = f >= 1 ? 0 : f * Math.PI * 2 * flip.dir;
    if (f >= 1) flip = null;
  };
  return group;
}

// ---------- Right: Synthwave neon-wireframe gallery pedestal (cycle with the arrows) ----------
const mkPiece = (geo, fillColor, edgeColor) => {
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ color: fillColor, roughness: 0.35, metalness: 0.4, flatShading: true })
  );
  addNeonEdges(m, edgeColor, 0.95, 10);
  return m;
};

// Crisp neon-wireframe placeholder pieces. Replace each with your own model (for example a GLTF) later.
export const PLACEHOLDER_PIECES = [
  () => mkPiece(new THREE.TorusKnotGeometry(0.6, 0.22, 48, 8), 0x1b0b3e, 0xff3fd8),
  () => { const g = new THREE.Group(); g.add(mkPiece(new THREE.IcosahedronGeometry(0.7, 0), 0x0a1c3d, 0x00e5ff), new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 0), new THREE.MeshBasicMaterial({ color: 0xffd84d, wireframe: true }))); return g; },
  () => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const r = mkPiece(new THREE.TorusGeometry(0.45 + i * 0.18, 0.06, 8, 20), 0x160a30, i % 2 ? 0x00e5ff : 0xff3fd8); r.rotation.set(i * 1.0, i * 0.6, 0); g.add(r); } return g; },
  () => { const g = new THREE.Group(); [0.8, 0.55, 0.3].forEach((s, i) => { const o = mkPiece(new THREE.OctahedronGeometry(s, 0), 0x160a30, i % 2 ? 0xff3fd8 : 0x00e5ff); o.position.y = (i - 1) * 0.5; o.rotation.y = i; g.add(o); }); return g; },
];

// userData: count, index, cycle(dir), goto(i), setLang(lang), getMeta(lang)
export function gallery(pieces, items, initialLang = "es") {
  let lang = initialLang;
  const group = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 1.15, 0.62, 8),
    new THREE.MeshStandardMaterial({ color: 0x160a30, roughness: 0.45, metalness: 0.35, flatShading: true })
  );
  addNeonEdges(base, 0x00d8ff, 0.9);
  base.position.y = 0.31;
  group.add(base);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.04, 6, 20), new THREE.MeshBasicMaterial({ color: 0xff3fd8 }));
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.64;
  group.add(ring);
  const MOUNT_Y = 1.9;
  const objs = pieces.map((make) => { const o = make(); o.visible = false; group.add(o); return o; });
  objs[0].visible = true;
  let t0 = -10;
  group.userData.count = pieces.length;
  group.userData.index = 0;
  group.userData.goto = (i) => {
    const u = group.userData;
    if (i === u.index) return;
    objs[u.index].visible = false;
    u.index = i;
    objs[i].visible = true;
    t0 = performance.now() / 1000;
  };
  group.userData.cycle = (dir) => group.userData.goto((group.userData.index + dir + group.userData.count) % group.userData.count);
  group.userData.setLang = (nextLang) => { lang = nextLang; };
  group.userData.getMeta = (curLang = lang) => {
    const item = items[group.userData.index];
    return {
      caption: item ? (item[curLang] || item.es) : "",
      links: [],
    };
  };
  group.userData.update = (t) => {
    const o = objs[group.userData.index];
    const k = Math.min((t - t0) / 0.4, 1);
    o.scale.setScalar(Math.max(1 - Math.pow(1 - k, 3), 0.001));
    o.rotation.y = t * 0.8; o.rotation.x = t * 0.3;
    o.position.y = MOUNT_Y + Math.sin(t * 1.5) * 0.12;
  };
  return group;
}

// Where each decoration sits on the table. x < 0 is left, x > 0 is right.
// turn = 0.82 angles the camera outward so the wider TV stays completely out of frame on wide screens.
export const DECORATIONS = [
  { id: "left", x: -10.3, z: 0, turn: 0.82, focusY: 2.3, dist: 4.1,
    make: (lang) => certificateStack(CERTIFICATES, lang) },
  { id: "right", x: 10.3, z: 0, turn: 0.82, focusY: 1.7, dist: 4.4,
    make: (lang) => gallery(PLACEHOLDER_PIECES, GALLERY_ITEMS, lang) },
];
