// Synthwave neon-wireframe table decorations. Each one is a function that returns a THREE.Group.
// Left station: open 3D Synthwave hardcover book (non-programming/academia) + redesigned floating diplomas hovering above it.
// Right station: rotating neon-wireframe 3D gallery pedestal.
import * as THREE from "three";
import { CARDS, CERTIFICATES, GALLERY_ITEMS } from "./cv-data.js";
import { addNeonEdges } from "./synthwave.js";
import { FELIPE_ASCII } from "./ascii-portrait.js";

function wrapLines(g, text, maxW) {
  const out = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (const word of para.split(" ")) {
      const test = line ? `${line} ${word}` : word;
      if (g.measureText(test).width > maxW && line) {
        out.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    out.push(line);
  }
  return out;
}

// ---------- Redesigned Synthwave Floating Diploma texture ----------
function certTexture({ heading, title, line }) {
  const W = 768, H = 544, cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d");

  const bg = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.72);
  bg.addColorStop(0, "#1d0b3e");
  bg.addColorStop(1, "#070214");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);

  // Subtle geometric lattice
  g.strokeStyle = "rgba(255, 230, 128, 0.08)"; g.lineWidth = 1.5;
  for (let x = 48; x < W; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 48; y < H; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }

  // Double gold + magenta filigree frame
  g.strokeStyle = "#ffe680"; g.lineWidth = 6; g.strokeRect(18, 18, W - 36, H - 36);
  g.strokeStyle = "#ff3fd8"; g.lineWidth = 2.5; g.strokeRect(32, 32, W - 64, H - 64);

  // Corner ornaments
  g.fillStyle = "#ffe680";
  [[32, 32], [W - 32, 32], [32, H - 32], [W - 32, H - 32]].forEach(([cx, cy]) => {
    g.beginPath(); g.arc(cx, cy, 7, 0, Math.PI * 2); g.fill();
  });

  g.textAlign = "center";
  g.fillStyle = "#00e5ff"; g.font = "bold 18px Menlo, Consolas, monospace";
  g.fillText("★  VERIFIED CREDENTIAL  ★", W / 2, 68);

  let hs = 46;
  do {
    g.font = `bold ${hs}px Georgia, serif`;
    hs -= 2;
  } while (g.measureText(heading).width > W - 120 && hs > 26);
  g.fillStyle = "#00e5ff"; g.fillText(heading, W / 2 + 2, 134 + 2);
  g.fillStyle = "#ffe680"; g.fillText(heading, W / 2, 134);

  let ts = 31, titleLines = [];
  for (; ts >= 20; ts -= 2) {
    g.font = `italic ${ts}px Georgia, serif`;
    titleLines = wrapLines(g, title, W - 130);
    if (titleLines.length <= 3) break;
  }
  g.fillStyle = "#f5eeff";
  const lineH = ts * 1.3;
  const titleBlockH = titleLines.length * lineH;
  const titleStartY = 232 - titleBlockH / 2 + ts * 0.7;
  titleLines.forEach((l, i) => g.fillText(l, W / 2, titleStartY + i * lineH));

  let ls = 22;
  do {
    g.font = `600 ${ls}px 'Segoe UI', system-ui, sans-serif`;
    ls -= 1;
  } while (g.measureText(line).width > W - 120 && ls > 15);
  g.fillStyle = "#8ef6ff";
  g.fillText(line, W / 2, 352);

  // Glowing neon seal
  g.beginPath(); g.arc(W / 2, 434, 40, 0, Math.PI * 2);
  g.fillStyle = "rgba(255, 63, 216, 0.2)"; g.fill();
  g.strokeStyle = "#ffe680"; g.lineWidth = 4; g.stroke();
  g.beginPath(); g.arc(W / 2, 434, 31, 0, Math.PI * 2);
  g.strokeStyle = "#ff3fd8"; g.lineWidth = 2; g.stroke();
  g.fillStyle = "#ffe680"; g.font = "bold 36px Georgia, serif";
  g.fillText("★", W / 2, 447);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

// ---------- Open 3D Synthwave Book two-page spread texture ----------
function bookSpreadTexture(chapter, curLang, pageIdx, total) {
  const W = 1024, H = 640, cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  const loc = chapter[curLang] || chapter.es;

  // Deep illuminated indigo-parchment pages
  const bg = g.createLinearGradient(0, 0, W, 0);
  bg.addColorStop(0, "#12062a");
  bg.addColorStop(0.47, "#1a0a38");
  bg.addColorStop(0.5, "#080214");
  bg.addColorStop(0.53, "#1a0a38");
  bg.addColorStop(1, "#12062a");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);

  // Spine crease shadow & golden filigree border on both pages
  g.strokeStyle = "rgba(255, 230, 128, 0.55)"; g.lineWidth = 3;
  g.strokeRect(24, 24, W / 2 - 42, H - 48);
  g.strokeRect(W / 2 + 18, 24, W / 2 - 42, H - 48);
  g.strokeStyle = "rgba(255, 63, 216, 0.3)"; g.lineWidth = 1.5;
  g.strokeRect(34, 34, W / 2 - 62, H - 68);
  g.strokeRect(W / 2 + 28, 34, W / 2 - 62, H - 68);

  // ---- LEFT PAGE: Chapter header + title + ASCII portrait (Perfil) or summary ----
  const lx = 54, lw = W / 2 - 102;
  g.textBaseline = "top"; g.textAlign = "left";
  g.fillStyle = "#00e5ff"; g.font = "bold 19px Menlo, Consolas, monospace";
  g.fillText(`CH. ${String(pageIdx + 1).padStart(2, "0")} // ${chapter.rank}${chapter.suit}`, lx, 52);

  let ts = 48;
  do {
    g.font = `bold ${ts}px Georgia, serif`;
    ts -= 2;
  } while (g.measureText(loc.title).width > lw && ts > 26);
  g.fillStyle = "#00e5ff"; g.fillText(loc.title, lx + 2, 88 + 2);
  g.fillStyle = "#ffe680"; g.fillText(loc.title, lx, 88);

  let ss = 24;
  do {
    g.font = `italic ${ss}px Georgia, serif`;
    ss -= 1;
  } while (g.measureText(loc.sub).width > lw && ss > 16);
  g.fillStyle = "#ff71ce"; g.fillText(loc.sub, lx, 150);

  // Golden divider rule
  g.strokeStyle = "rgba(255, 230, 128, 0.45)"; g.lineWidth = 2;
  g.beginPath(); g.moveTo(lx, 192); g.lineTo(lx + lw, 192); g.stroke();

  if (chapter.es.title === "Perfil") {
    // Draw Felipe's crisp ASCII portrait inside the left page of the book!
    const rows = FELIPE_ASCII.length;
    const cols = FELIPE_ASCII[0].length;
    const fontPx = Math.floor(Math.min(lw / (cols * 0.6), 340 / rows));
    const lineH = fontPx;
    const startY = 208 + (350 - rows * lineH) / 2 + fontPx * 0.7;
    g.font = `bold ${fontPx}px Menlo, Consolas, monospace`;
    g.textAlign = "center"; g.textBaseline = "alphabetic";
    for (let r = 0; r < rows; r++) {
      const t = r / Math.max(rows - 1, 1);
      g.fillStyle = `rgb(${Math.round(0 + 255 * t)}, ${Math.round(238 * (1 - t * 0.62))}, 255)`;
      g.fillText(FELIPE_ASCII[r], lx + lw / 2, startY + r * lineH);
    }
    g.textAlign = "left"; g.textBaseline = "top";
  } else {
    g.fillStyle = "#f4ecff";
    g.font = "italic 27px Georgia, serif";
    const summaryLines = wrapLines(g, loc.body, lw);
    summaryLines.forEach((l, i) => g.fillText(l, lx, 226 + i * 38));

    // Decorative chapter glyph at bottom of left page
    g.fillStyle = "rgba(255, 230, 128, 0.22)";
    g.font = "bold 136px Georgia, serif"; g.textAlign = "center";
    g.fillText(chapter.suit, lx + lw / 2, 412);
    g.textAlign = "left";
  }

  g.fillStyle = "rgba(185, 160, 255, 0.75)"; g.font = "bold 17px Menlo, Consolas, monospace";
  g.fillText(`${pageIdx * 2 + 1}`, lx, H - 64);

  // ---- RIGHT PAGE: Full readable detail text ----
  const rx = W / 2 + 48, rw = W / 2 - 98;
  g.fillStyle = "#ffe680"; g.font = "bold 19px Menlo, Consolas, monospace";
  g.fillText(curLang === "en" ? "NOTES & DETAILS" : "DETALLE Y TRAYECTORIA", rx, 52);

  g.strokeStyle = "rgba(0, 229, 255, 0.4)"; g.lineWidth = 2;
  g.beginPath(); g.moveTo(rx, 86); g.lineTo(rx + rw, 86); g.stroke();

  let bSize = 25, detailLines = [];
  for (; bSize >= 17; bSize -= 1) {
    g.font = `${bSize}px 'Segoe UI', Georgia, sans-serif`;
    detailLines = wrapLines(g, loc.detail || loc.body, rw);
    if (detailLines.length * (bSize * 1.42) <= H - 178) break;
  }
  const lh = Math.round(bSize * 1.42);
  g.fillStyle = "#f5eeff";
  detailLines.forEach((l, i) => g.fillText(l, rx, 108 + i * lh));

  g.fillStyle = "rgba(185, 160, 255, 0.75)"; g.font = "bold 17px Menlo, Consolas, monospace";
  g.textAlign = "right";
  g.fillText(`${pageIdx * 2 + 2} / ${total * 2}`, rx + rw, H - 64);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

// ---------- Left Station: Open 3D Book + Floating Diplomas hovering above ----------
export function academicStation(certItems, bookChapters, initialLang = "es") {
  let lang = initialLang;
  let certTextures = certItems.map((item) => certTexture(item[lang] || item.es));
  let bookTextures = bookChapters.map((ch, idx) => bookSpreadTexture(ch, lang, idx, bookChapters.length));

  const group = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({ color: 0x160a30, roughness: 0.45, metalness: 0.35, flatShading: true });
  const coverMat = new THREE.MeshStandardMaterial({ color: 0x240c4c, roughness: 0.4, metalness: 0.45, flatShading: true });
  const pageMat = new THREE.MeshStandardMaterial({ color: 0x1c0b3a, roughness: 0.65, flatShading: true });

  // Pedestal lectern base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.35, 0.56, 8), dark);
  addNeonEdges(base, 0x00d8ff, 0.9);
  base.position.y = 0.28;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.86, 8), coverMat);
  addNeonEdges(stem, 0xff3fd8, 0.85);
  stem.position.y = 0.88;
  group.add(base, stem);

  // Open 3D Synthwave Hardcover Book on angled lectern (y ~ 1.65)
  const bookGroup = new THREE.Group();
  bookGroup.position.set(0, 1.68, 0.22);
  bookGroup.rotation.x = -0.34;

  const cover = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.75, 0.14), coverMat);
  addNeonEdges(cover, 0xffe680, 0.95);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.78, 0.2), dark);
  addNeonEdges(spine, 0xff3fd8, 0.9);
  spine.position.z = -0.02;

  const pageBlock = new THREE.Mesh(new THREE.BoxGeometry(4.18, 2.58, 0.14), pageMat);
  addNeonEdges(pageBlock, 0x00e5ff, 0.65);
  pageBlock.position.z = 0.12;

  const spreadMat = new THREE.MeshBasicMaterial({ map: bookTextures[0] });
  const spreadPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.12, 2.52), spreadMat);
  spreadPlane.position.z = 0.2;

  // Animated 3D turning page leaf hinged along the spine
  const turnPivot = new THREE.Group();
  turnPivot.position.set(0, 0, 0.22);
  turnPivot.visible = false;
  const leafGeo = new THREE.PlaneGeometry(2.04, 2.5);
  leafGeo.translate(1.02, 0, 0);
  const leafMesh = new THREE.Mesh(
    leafGeo,
    new THREE.MeshBasicMaterial({ color: 0x2b1258, side: THREE.DoubleSide })
  );
  addNeonEdges(leafMesh, 0xffe680, 0.95);
  turnPivot.add(leafMesh);

  bookGroup.add(cover, spine, pageBlock, spreadPlane, turnPivot);
  group.add(bookGroup);

  // Redesigned Floating Diplomas hovering gracefully above the open book
  const frame = new THREE.Mesh(new THREE.BoxGeometry(3.45, 2.45, 0.14), dark);
  addNeonEdges(frame, 0xffe680, 0.95);
  const paper = new THREE.Mesh(
    new THREE.PlaneGeometry(3.28, 2.28),
    new THREE.MeshBasicMaterial({ map: certTextures[0] })
  );
  paper.position.z = 0.08;

  const board = new THREE.Group();
  const sheet = new THREE.MeshStandardMaterial({ color: 0x200d48, roughness: 0.5, flatShading: true });
  [[-0.14, 0.05], [-0.26, -0.04]].forEach(([z, rz]) => {
    const s = new THREE.Mesh(new THREE.BoxGeometry(3.45, 2.45, 0.05), sheet);
    addNeonEdges(s, 0x00d8ff, 0.7);
    s.position.z = z; s.rotation.z = rz; board.add(s);
  });
  board.add(frame, paper);
  board.rotation.x = -0.08;
  const BASE_Y = 4.65;
  board.position.set(0, BASE_Y, -0.2);
  group.add(board);

  // Diploma cycling state (left station primary API)
  let certFlip = null;
  group.userData.count = certItems.length;
  group.userData.index = 0;
  group.userData.goto = (i, dir = 1) => {
    const u = group.userData;
    if (i === u.index) return;
    u.index = i;
    certFlip = { t0: performance.now() / 1000, dir, swapped: false };
  };
  group.userData.cycle = (dir) => group.userData.goto((group.userData.index + dir + group.userData.count) % group.userData.count, dir);

  // Book chapter cycling state (book sub-API)
  let pageTurn = null;
  const bookApi = {
    count: bookChapters.length,
    index: 0,
    goto(i, dir = 1) {
      const next = ((i % bookChapters.length) + bookChapters.length) % bookChapters.length;
      if (next === this.index) return;
      this.index = next;
      pageTurn = { t0: performance.now() / 1000, dir, swapped: false };
      turnPivot.visible = true;
    },
    cycle(dir) {
      this.goto((this.index + dir + this.count) % this.count, dir);
    },
    getMeta(curLang = lang) {
      const ch = bookChapters[this.index];
      const loc = ch[curLang] || ch.es;
      const links = (ch.links || []).map((l) => ({ url: l.url, label: l.label[curLang] || l.label.es }));
      return { caption: `${loc.title} — ${loc.sub}`, links };
    },
  };
  group.userData.book = bookApi;

  group.userData.setLang = (nextLang) => {
    if (nextLang === lang) return;
    lang = nextLang;
    const oldCerts = certTextures;
    certTextures = certItems.map((item) => certTexture(item[lang] || item.es));
    paper.material.map = certTextures[group.userData.index];
    paper.material.needsUpdate = true;
    oldCerts.forEach((t) => t.dispose());

    const oldBooks = bookTextures;
    bookTextures = bookChapters.map((ch, idx) => bookSpreadTexture(ch, lang, idx, bookChapters.length));
    spreadMat.map = bookTextures[bookApi.index];
    spreadMat.needsUpdate = true;
    oldBooks.forEach((t) => t.dispose());
  };

  group.userData.getMeta = (curLang = lang) => {
    const item = certItems[group.userData.index];
    const loc = item[curLang] || item.es;
    return {
      caption: loc.caption || loc.title,
      links: item.link ? [{ url: item.link.url, label: item.link.label[curLang] || item.link.label.es }] : [],
    };
  };

  group.userData.update = (t) => {
    // Gentle floating bob for diplomas above the book
    board.position.y = BASE_Y + Math.sin(t * 0.9) * 0.2;
    if (certFlip) {
      const f = (t - certFlip.t0) / 0.5;
      if (f > 0.5 && !certFlip.swapped) {
        paper.material.map = certTextures[group.userData.index];
        paper.material.needsUpdate = true;
        certFlip.swapped = true;
      }
      board.rotation.y = f >= 1 ? 0 : f * Math.PI * 2 * certFlip.dir;
      if (f >= 1) certFlip = null;
    }

    // Smooth 3D page turn animation across the book spine
    if (pageTurn) {
      const f = Math.min((t - pageTurn.t0) / 0.45, 1);
      if (f > 0.5 && !pageTurn.swapped) {
        spreadMat.map = bookTextures[bookApi.index];
        spreadMat.needsUpdate = true;
        pageTurn.swapped = true;
      }
      const angle = pageTurn.dir >= 0 ? -f * Math.PI : -(1 - f) * Math.PI;
      turnPivot.rotation.y = angle;
      if (f >= 1) {
        turnPivot.visible = false;
        pageTurn = null;
      }
    }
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

const BOOK_CHAPTERS = CARDS.filter((c) => c.target === "book");

// Where each decoration sits on the table. x < 0 is left, x > 0 is right.
// turn = 0.82 angles the camera outward so the wider TV stays completely out of frame on wide screens.
export const DECORATIONS = [
  { id: "left", x: -10.3, z: 0, turn: 0.82, focusY: 4.55, dist: 4.1, bookFocusY: 1.78, bookDist: 4.2,
    make: (lang) => academicStation(CERTIFICATES, BOOK_CHAPTERS, lang) },
  { id: "right", x: 10.3, z: 0, turn: 0.82, focusY: 1.7, dist: 4.4,
    make: (lang) => gallery(PLACEHOLDER_PIECES, GALLERY_ITEMS, lang) },
];
