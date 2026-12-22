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

  // Warm physical cream ivory paper with soft central binding gutter shadow (zero neon!)
  const bg = g.createLinearGradient(0, 0, W, 0);
  bg.addColorStop(0, "#ede4d1");
  bg.addColorStop(0.06, "#f7f1e3");
  bg.addColorStop(0.45, "#f5efe0");
  bg.addColorStop(0.495, "#cfc1a6");
  bg.addColorStop(0.5, "#b3a386");
  bg.addColorStop(0.505, "#cfc1a6");
  bg.addColorStop(0.55, "#f5efe0");
  bg.addColorStop(0.94, "#f7f1e3");
  bg.addColorStop(1, "#ede4d1");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);

  // Classic understated bookplate double rule in muted warm umber
  g.strokeStyle = "rgba(105, 82, 58, 0.34)"; g.lineWidth = 2;
  g.strokeRect(26, 26, W / 2 - 44, H - 52);
  g.strokeRect(W / 2 + 18, 26, W / 2 - 44, H - 52);
  g.strokeStyle = "rgba(124, 45, 66, 0.18)"; g.lineWidth = 1;
  g.strokeRect(34, 34, W / 2 - 60, H - 68);
  g.strokeRect(W / 2 + 26, 34, W / 2 - 60, H - 68);

  // ---- LEFT PAGE: Chapter header + title + ASCII portrait (Perfil) or summary ----
  const lx = 54, lw = W / 2 - 102;
  g.textBaseline = "top"; g.textAlign = "left";
  g.fillStyle = "#7c2d42"; g.font = "bold 17px Menlo, Consolas, monospace";
  g.fillText(`CH. ${String(pageIdx + 1).padStart(2, "0")}  ·  ${curLang === "en" ? "DOSSIER" : "ARCHIVO"}`, lx, 52);

  let ts = 46;
  do {
    g.font = `bold ${ts}px Georgia, serif`;
    ts -= 2;
  } while (g.measureText(loc.title).width > lw && ts > 26);
  g.fillStyle = "#1d1816"; g.fillText(loc.title, lx, 86);

  let ss = 23;
  do {
    g.font = `italic ${ss}px Georgia, serif`;
    ss -= 1;
  } while (g.measureText(loc.sub).width > lw && ss > 16);
  g.fillStyle = "#6c3645"; g.fillText(loc.sub, lx, 146);

  // Fine warm ink divider rule
  g.strokeStyle = "rgba(124, 45, 66, 0.4)"; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(lx, 186); g.lineTo(lx + lw, 186); g.stroke();

  if (chapter.es.title === "Perfil") {
    // Crisp dark-ink ASCII etching on warm cream book page!
    const rows = FELIPE_ASCII.length;
    const cols = FELIPE_ASCII[0].length;
    const fontPx = Math.floor(Math.min(lw / (cols * 0.6), 340 / rows));
    const lineH = fontPx;
    const startY = 204 + (350 - rows * lineH) / 2 + fontPx * 0.7;
    g.font = `bold ${fontPx}px Menlo, Consolas, monospace`;
    g.textAlign = "center"; g.textBaseline = "alphabetic";
    for (let r = 0; r < rows; r++) {
      g.fillStyle = "#26201c";
      g.fillText(FELIPE_ASCII[r], lx + lw / 2, startY + r * lineH);
    }
    g.textAlign = "left"; g.textBaseline = "top";
  } else {
    g.fillStyle = "#2c2521";
    g.font = "italic 26px Georgia, serif";
    const summaryLines = wrapLines(g, loc.body, lw);
    summaryLines.forEach((l, i) => g.fillText(l, lx, 222 + i * 38));

    // Subtle embossed FSC monogram crest at bottom of left page
    const cx = lx + lw / 2, cy = 468;
    g.strokeStyle = "rgba(124, 45, 66, 0.24)"; g.lineWidth = 2;
    g.beginPath(); g.arc(cx, cy, 46, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(cx, cy, 38, 0, Math.PI * 2); g.stroke();
    g.fillStyle = "rgba(124, 45, 66, 0.28)";
    g.font = "bold 24px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("FSC", cx, cy + 1);
    g.textAlign = "left"; g.textBaseline = "top";
  }

  g.fillStyle = "rgba(70, 56, 44, 0.65)"; g.font = "bold 16px Georgia, serif";
  g.fillText(`${pageIdx * 2 + 1}`, lx, H - 62);

  // ---- RIGHT PAGE: Clean dark-ink editorial body text (or structured calling card for Contact) ----
  const rx = W / 2 + 48, rw = W / 2 - 98;
  const isContact = chapter.es.title === "Contacto";
  g.fillStyle = "#7c2d42"; g.font = "bold 17px Menlo, Consolas, monospace";
  g.fillText(
    isContact
      ? (curLang === "en" ? "DIRECT CHANNELS" : "CANALES DIRECTOS")
      : (curLang === "en" ? "NOTES & DETAILS" : "DETALLE Y TRAYECTORIA"),
    rx,
    52
  );

  g.strokeStyle = "rgba(105, 82, 58, 0.35)"; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(rx, 84); g.lineTo(rx + rw, 84); g.stroke();

  if (isContact) {
    const entries = [
      { k: "EMAIL",    v: "fesanhue@dcc.uchile.cl" },
      { k: curLang === "en" ? "PHONE" : "TELÉFONO", v: "+56 9 5670 5786" },
      { k: "GITHUB",   v: "github.com/sanhuezafce" },
      { k: "LINKEDIN", v: "linkedin.com/in/sanhuezafce" },
    ];
    entries.forEach((row, idx) => {
      const y = 112 + idx * 96;
      g.fillStyle = "rgba(124, 45, 66, 0.08)";
      g.fillRect(rx, y, rw, 78);
      g.fillStyle = "#7c2d42";
      g.fillRect(rx, y, 5, 78);
      g.font = "bold 14px Menlo, Consolas, monospace";
      g.fillText(row.k, rx + 18, y + 12);
      g.fillStyle = "#1f1916";
      g.font = "bold 22px Georgia, serif";
      g.fillText(row.v, rx + 18, y + 36);
    });
    g.fillStyle = "#6c3645";
    g.font = "italic 18px Georgia, serif";
    g.fillText(
      curLang === "en"
        ? "Use the quick-action dock below to open directly."
        : "Usa los botones de abajo para abrir cada enlace.",
      rx,
      514
    );
  } else {
    let bSize = 25, detailLines = [];
    for (; bSize >= 17; bSize -= 1) {
      g.font = `${bSize}px Georgia, serif`;
      detailLines = wrapLines(g, loc.detail || loc.body, rw);
      if (detailLines.length * (bSize * 1.44) <= H - 178) break;
    }
    const lh = Math.round(bSize * 1.44);
    g.fillStyle = "#221d1a";
    detailLines.forEach((l, i) => g.fillText(l, rx, 108 + i * lh));
  }

  g.fillStyle = "rgba(70, 56, 44, 0.65)"; g.font = "bold 16px Georgia, serif";
  g.textAlign = "right";
  g.fillText(`${pageIdx * 2 + 2} / ${total * 2}`, rx + rw, H - 62);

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
  const dark = new THREE.MeshStandardMaterial({ color: 0x201d24, roughness: 0.72, metalness: 0.22 });
  const coverMat = new THREE.MeshStandardMaterial({ color: 0x4b1b29, roughness: 0.78, metalness: 0.12 });
  const pageMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.88, metalness: 0.04 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xc59b46, roughness: 0.4, metalness: 0.65 });

  // Matte lectern pedestal (no neon edges — calm physical contrast)
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.35, 0.56, 8), dark);
  base.position.y = 0.28;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.86, 8), dark);
  stem.position.y = 0.88;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.1, 8), brassMat);
  collar.position.y = 0.58;
  group.add(base, stem, collar);

  // Open Physical Hardcover Book (oxblood cloth cover + cream ivory pages + ribbon bookmark)
  const bookGroup = new THREE.Group();
  bookGroup.position.set(0, 1.68, 0.22);
  bookGroup.rotation.x = -0.34;

  const cover = new THREE.Mesh(new THREE.BoxGeometry(4.42, 2.78, 0.14), coverMat);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.82, 0.2), coverMat);
  spine.position.z = -0.02;

  const pageBlock = new THREE.Mesh(new THREE.BoxGeometry(4.18, 2.58, 0.15), pageMat);
  pageBlock.position.z = 0.12;

  // Satin burgundy ribbon bookmark peeking below the spine
  const ribbon = new THREE.Mesh(
    new THREE.PlaneGeometry(0.14, 0.55),
    new THREE.MeshBasicMaterial({ color: 0x8f223d, side: THREE.DoubleSide })
  );
  ribbon.position.set(0.08, -1.52, 0.16);
  ribbon.rotation.z = 0.08;

  const spreadMat = new THREE.MeshBasicMaterial({ map: bookTextures[0] });
  const spreadPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.12, 2.52), spreadMat);
  spreadPlane.position.z = 0.205;

  // Animated 3D turning cream paper leaf hinged along the spine
  const turnPivot = new THREE.Group();
  turnPivot.position.set(0, 0, 0.22);
  turnPivot.visible = false;
  const leafGeo = new THREE.PlaneGeometry(2.04, 2.5);
  leafGeo.translate(1.02, 0, 0);
  const leafMesh = new THREE.Mesh(
    leafGeo,
    new THREE.MeshBasicMaterial({ color: 0xf2ead7, side: THREE.DoubleSide })
  );
  turnPivot.add(leafMesh);

  bookGroup.add(cover, spine, pageBlock, ribbon, spreadPlane, turnPivot);
  group.add(bookGroup);

  // Calmer Floating Diplomas hovering gracefully above the open book (matte brass frame)
  const frame = new THREE.Mesh(new THREE.BoxGeometry(3.45, 2.45, 0.14), dark);
  addNeonEdges(frame, 0xd8b25a, 0.72);
  const paper = new THREE.Mesh(
    new THREE.PlaneGeometry(3.28, 2.28),
    new THREE.MeshBasicMaterial({ map: certTextures[0] })
  );
  paper.position.z = 0.08;

  const board = new THREE.Group();
  const sheet = new THREE.MeshStandardMaterial({ color: 0x1e1a26, roughness: 0.65 });
  [[-0.14, 0.05], [-0.26, -0.04]].forEach(([z, rz]) => {
    const s = new THREE.Mesh(new THREE.BoxGeometry(3.45, 2.45, 0.05), sheet);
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

// ---------- Right: Real Portfolio 3D Gallery (PlantSat 3U, SUCHAI 1U, Parsons Block Stack, FinOps Surface) ----------
function makePlantSat3U() {
  const g = new THREE.Group();
  const aluMat = new THREE.MeshStandardMaterial({ color: 0xc8d0da, roughness: 0.32, metalness: 0.78 });
  const darkRailMat = new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.55, metalness: 0.45 });
  const solarMat = new THREE.MeshStandardMaterial({ color: 0x1b1c22, roughness: 0.25, metalness: 0.65 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0xb87645, roughness: 0.4, metalness: 0.72 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xd8f4ff, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false,
  });
  const plantMat = new THREE.MeshStandardMaterial({ color: 0x22c852, emissive: 0x0a4a1c, roughness: 0.55, metalness: 0.08 });
  const antennaMat = new THREE.MeshStandardMaterial({ color: 0xd4d2c8, roughness: 0.35, metalness: 0.85 });

  const W = 0.76, H = 2.08;
  // 4 full-height vertical aluminum corner rails
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.065, H, 0.065), aluMat);
      rail.position.set(sx * (W / 2 - 0.03), 0, sz * (W / 2 - 0.03));
      g.add(rail);
      // Corner standoffs at top and bottom
      for (const sy of [-1, 1]) {
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.06, 0.075), darkRailMat);
        foot.position.set(sx * (W / 2 - 0.03), sy * (H / 2 + 0.02), sz * (W / 2 - 0.03));
        g.add(foot);
      }
    }
  }
  // Horizontal structural frames at 0U, 1U, 2U, 3U
  [-H / 2, -H / 6, H / 6, H / 2].forEach((y) => {
    for (const sz of [-1, 1]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(W, 0.05, 0.05), aluMat);
      bar.position.set(0, y, sz * (W / 2 - 0.025));
      g.add(bar);
    }
    for (const sx of [-1, 1]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, W), aluMat);
      bar.position.set(sx * (W / 2 - 0.025), y, 0);
      g.add(bar);
    }
  });

  // Lower 2U core bus + flush dark solar panels with copper tabs on all 4 faces
  const lowerCore = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, (H * 2) / 3 - 0.04, W - 0.1), darkRailMat);
  lowerCore.position.y = -H / 6;
  g.add(lowerCore);

  const unitYs = [-H / 3, 0];
  for (let side = 0; side < 4; side++) {
    const face = new THREE.Group();
    face.rotation.y = (side * Math.PI) / 2;
    unitYs.forEach((uy) => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(W - 0.14, H / 3 - 0.1, 0.03), solarMat);
      panel.position.set(0, uy, W / 2 - 0.02);
      addNeonEdges(panel, 0x5c7c99, 0.35);
      face.add(panel);
      // Copper corner/edge solar bus tabs
      for (const tx of [-0.22, 0.22]) {
        const tab = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.045, 0.038), copperMat);
        tab.position.set(tx, uy + H / 6 - 0.075, W / 2 - 0.015);
        face.add(tab);
      }
      const midLine = new THREE.Mesh(new THREE.BoxGeometry(W - 0.16, 0.015, 0.036), copperMat);
      midLine.position.set(0, uy, W / 2 - 0.015);
      face.add(midLine);
    });
    g.add(face);
  }

  // Top 1U transparent plant chamber (machined manifold plate + glass panes + green Tillandsia star plant)
  const plate = new THREE.Mesh(new THREE.BoxGeometry(W - 0.12, 0.12, W - 0.12), aluMat);
  plate.position.y = H / 6 + 0.07;
  g.add(plate);
  for (let i = 0; i < 4; i++) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.08, 10), darkRailMat);
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    knob.position.set(Math.cos(a) * 0.16, H / 6 + 0.14, Math.sin(a) * 0.16);
    g.add(knob);
  }
  const glassBox = new THREE.Mesh(new THREE.BoxGeometry(W - 0.09, H / 3 - 0.08, W - 0.09), glassMat);
  glassBox.position.y = H / 3;
  addNeonEdges(glassBox, 0x8ef6ff, 0.35);
  g.add(glassBox);

  // Vibrant green plant rosette inside the top chamber
  const plant = new THREE.Group();
  plant.position.set(0, H / 3 + 0.08, 0);
  const leafGeo = new THREE.ConeGeometry(0.048, 0.28, 4);
  for (let i = 0; i < 10; i++) {
    const leaf = new THREE.Mesh(leafGeo, plantMat);
    const az = (i / 10) * Math.PI * 2;
    const tilt = i % 2 === 0 ? 0.55 : 1.05;
    leaf.rotation.set(Math.cos(az) * tilt, az, Math.sin(az) * tilt);
    leaf.position.set(Math.sin(az) * 0.04, 0.02, Math.cos(az) * 0.04);
    plant.add(leaf);
  }
  g.add(plant);

  // Top solar lid
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(W - 0.12, 0.03, W - 0.12), solarMat);
  topCap.position.y = H / 2 + 0.015;
  g.add(topCap);

  // 4 deployed bottom dipole whip antennas anchored to the bottom plate, splaying outward & downward
  const upVec = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const len = 0.88;
    const dir = new THREE.Vector3(Math.cos(a) * 0.72, -0.69, Math.sin(a) * 0.72).normalize();
    const anchor = new THREE.Vector3(Math.cos(a) * 0.22, -H / 2 + 0.01, Math.sin(a) * 0.22);
    const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.007, len, 6), antennaMat);
    whip.quaternion.setFromUnitVectors(upVec, dir);
    whip.position.copy(anchor).addScaledVector(dir, len / 2);
    g.add(whip);
  }

  g.rotation.z = -0.16;
  g.scale.setScalar(0.84);
  return g;
}

function makeSuchai1U() {
  const g = new THREE.Group();
  const aluMat = new THREE.MeshStandardMaterial({ color: 0xcfd6df, roughness: 0.3, metalness: 0.8 });
  const footMat = new THREE.MeshStandardMaterial({ color: 0x454442, roughness: 0.65, metalness: 0.3 });
  const pcbGreen = new THREE.MeshStandardMaterial({ color: 0x1e8f48, roughness: 0.5, metalness: 0.18 });
  const pcbBlue = new THREE.MeshStandardMaterial({ color: 0x163864, roughness: 0.5, metalness: 0.22 });
  const icMat = new THREE.MeshStandardMaterial({ color: 0x181b20, roughness: 0.6, metalness: 0.2 });
  const solarMat = new THREE.MeshStandardMaterial({ color: 0x262120, roughness: 0.22, metalness: 0.7 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0xd46a34, roughness: 0.45, metalness: 0.65 });
  const wireColors = [0xd93838, 0x2a76e8, 0xf2c94c];

  const S = 1.06;
  // 4 corner rails + dark rubberized standoffs
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.095, S, 0.095), aluMat);
      rail.position.set(sx * (S / 2 - 0.045), 0, sz * (S / 2 - 0.045));
      g.add(rail);
      for (const sy of [-1, 1]) {
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.11), footMat);
        foot.position.set(sx * (S / 2 - 0.045), sy * (S / 2 + 0.04), sz * (S / 2 - 0.045));
        g.add(foot);
      }
    }
  }
  // Top & bottom perimeter frames + X-braces on open front/back/top faces
  for (const sy of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(S, 0.065, 0.065), aluMat);
      b.position.set(0, sy * (S / 2 - 0.03), sz * (S / 2 - 0.03));
      g.add(b);
    }
    for (const sx of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.065, S), aluMat);
      b.position.set(sx * (S / 2 - 0.03), sy * (S / 2 - 0.03), 0);
      g.add(b);
    }
  }
  // Signature aluminum X-frame cutouts on front (+Z) and back (-Z)
  for (const sz of [-1, 1]) {
    const zPos = sz * (S / 2 - 0.02);
    for (const ang of [Math.PI / 4, -Math.PI / 4]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(S * 1.18, 0.09, 0.04), aluMat);
      strut.position.set(0, 0, zPos);
      strut.rotation.z = ang;
      g.add(strut);
    }
    const hub = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.045, 8, 18), aluMat);
    hub.position.set(0, 0, zPos);
    g.add(hub);
  }

  // Stacked internal PCBs (2 green + 1 bottom navy) with black headers & chips
  [
    { y: 0.14, mat: pcbGreen },
    { y: -0.14, mat: pcbGreen },
    { y: -0.36, mat: pcbBlue },
  ].forEach(({ y, mat }, idx) => {
    const board = new THREE.Mesh(new THREE.BoxGeometry(S - 0.22, 0.045, S - 0.22), mat);
    board.position.y = y;
    g.add(board);
    const chip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.24), icMat);
    chip.position.set(idx % 2 ? 0.12 : -0.14, y + 0.045, 0.05);
    g.add(chip);
    const header = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.34), icMat);
    header.position.set(-0.28, y + 0.07, -0.06);
    g.add(header);
  });

  // Tiny colored internal jumper wires
  wireColors.forEach((col, i) => {
    const w = new THREE.Mesh(
      new THREE.TorusGeometry(0.16 + i * 0.03, 0.014, 6, 16, Math.PI),
      new THREE.MeshBasicMaterial({ color: col })
    );
    w.position.set(0.05, 0.22, -0.04 + i * 0.06);
    w.rotation.y = i * 0.4;
    g.add(w);
  });

  // Flush dark glossy solar panels on left (-X) and right (+X) sides with copper tabs
  for (const sx of [-1, 1]) {
    for (const py of [0.22, -0.22]) {
      const cell = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.4, S - 0.2), solarMat);
      cell.position.set(sx * (S / 2 - 0.01), py, 0);
      addNeonEdges(cell, 0x8da0b2, 0.35);
      g.add(cell);
    }
    for (const tz of [-0.22, 0, 0.22]) {
      const tab = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.09), copperMat);
      tab.position.set(sx * (S / 2 + 0.005), 0.44, tz);
      g.add(tab);
    }
  }

  // Thin lateral whip antennas
  for (const sx of [-1, 1]) {
    const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.95, 6), aluMat);
    whip.rotation.z = sx * (Math.PI / 2 - 0.12);
    whip.position.set(sx * (S / 2 + 0.42), 0.08 * sx, -0.15);
    g.add(whip);
  }

  g.scale.setScalar(0.95);
  return g;
}

function makeParsonsBlockTexture(code, accentHex, isDistractor = false) {
  const cv = document.createElement("canvas");
  cv.width = 512; cv.height = 112;
  const g = cv.getContext("2d");
  g.fillStyle = isDistractor ? "#241422" : "#121824";
  g.fillRect(0, 0, 512, 112);
  g.fillStyle = accentHex;
  g.fillRect(0, 0, 18, 112);
  g.strokeStyle = isDistractor ? "rgba(255, 108, 140, 0.7)" : accentHex;
  g.lineWidth = 4;
  g.strokeRect(4, 4, 504, 104);
  g.fillStyle = isDistractor ? "#ffb4c4" : "#e8f3fa";
  g.font = "bold 30px Menlo, Consolas, monospace";
  g.textBaseline = "middle";
  g.fillText(code, 34, 58);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeParsonsStack() {
  const g = new THREE.Group();
  const blocks = [
    { code: "def max_two(a, b):", indent: 0, color: "#45e8ff", hex: 0x45e8ff },
    { code: "if a > b:",          indent: 1, color: "#f4cb66", hex: 0xf4cb66 },
    { code: "return a",           indent: 2, color: "#56e6ae", hex: 0x56e6ae },
    { code: "return b",           indent: 1, color: "#56e6ae", hex: 0x56e6ae },
    { code: "# distractor: a<b",  indent: 0, color: "#ff5c8a", hex: 0xff5c8a, distractor: true },
  ];
  const sideMat = new THREE.MeshStandardMaterial({ color: 0x181f2c, roughness: 0.55, metalness: 0.35 });
  blocks.forEach((b, i) => {
    const tex = makeParsonsBlockTexture(b.code, b.color, b.distractor);
    const faceMat = new THREE.MeshBasicMaterial({ map: tex });
    const mats = [sideMat, sideMat, sideMat, sideMat, faceMat, sideMat];
    const w = b.distractor ? 1.18 : 1.32;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.25, 0.22), mats);
    if (b.distractor) {
      mesh.position.set(-0.55, -0.58, 0.32);
      mesh.rotation.set(0.14, 0.25, -0.18);
    } else {
      mesh.position.set(-0.2 + b.indent * 0.24, 0.58 - i * 0.34, 0);
    }
    addNeonEdges(mesh, b.hex, b.distractor ? 0.8 : 0.65);
    g.add(mesh);
  });
  return g;
}

function makeFinOpsSurface() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 0.1, 1.35),
    new THREE.MeshStandardMaterial({ color: 0x141a24, roughness: 0.6, metalness: 0.35 })
  );
  base.position.y = -0.45;
  addNeonEdges(base, 0x4b6a84, 0.6);
  g.add(base);

  // Cost-optimization column grid (descending left-to-right from peak spend to right-sized FinOps curve)
  const cols = 5, rows = 4;
  for (let ix = 0; ix < cols; ix++) {
    for (let iz = 0; iz < rows; iz++) {
      const t = ix / (cols - 1);
      const h = Math.max(0.16, 1.05 * Math.exp(-t * 1.35) + 0.18 * Math.sin(iz * 1.4 + ix));
      const color = t < 0.35 ? 0xd97ce8 : t < 0.7 ? 0x45e8ff : 0x56e6ae;
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, h, 0.18),
        new THREE.MeshStandardMaterial({ color: 0x16202e, emissive: color, emissiveIntensity: 0.22, roughness: 0.4, metalness: 0.4 })
      );
      bar.position.set((ix - (cols - 1) / 2) * 0.3, -0.4 + h / 2, (iz - (rows - 1) / 2) * 0.28);
      addNeonEdges(bar, color, 0.75);
      g.add(bar);
    }
  }
  return g;
}

// 5. Floating 3D Dimir {U/B} Mana Coin / House Dimir Signet (Magic: The Gathering · #7)
function makeDimirCoinFace(side) {
  const S = 512, cx = S / 2, cy = S / 2, R = 240;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const g = cv.getContext("2d");

  g.fillStyle = "#111622";
  g.fillRect(0, 0, S, S);

  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.clip();

  if (side === "mana") {
    // Authentic MTG Blue / Black hybrid mana split ({U/B}):
    // top-left light cerulean blue, bottom-right warm muted slate-taupe
    g.fillStyle = "#b3e0f2";
    g.beginPath();
    g.moveTo(0, 0); g.lineTo(S, 0); g.lineTo(0, S);
    g.closePath();
    g.fill();

    g.fillStyle = "#c2bab6";
    g.beginPath();
    g.moveTo(S, 0); g.lineTo(S, S); g.lineTo(0, S);
    g.closePath();
    g.fill();

    // Subtle coin bevel gradient
    const sheen = g.createLinearGradient(0, 0, S, S);
    sheen.addColorStop(0, "rgba(255,255,255,0.14)");
    sheen.addColorStop(0.5, "rgba(255,255,255,0)");
    sheen.addColorStop(1, "rgba(0,0,0,0.16)");
    g.fillStyle = sheen;
    g.fillRect(0, 0, S, S);

    // Top-left: authentic MTG Blue mana teardrop with curved tip & glossy crescent
    g.save();
    g.translate(168, 170);
    g.fillStyle = "#0b141a";
    g.beginPath();
    g.moveTo(22, -124);
    g.bezierCurveTo(14, -76, 68, -22, 68, 34);
    g.bezierCurveTo(68, 84, 34, 112, -8, 112);
    g.bezierCurveTo(-54, 112, -82, 76, -82, 26);
    g.bezierCurveTo(-82, -32, -26, -86, 22, -124);
    g.closePath();
    g.fill();
    // Lower-right glossy specular crescent inside droplet
    g.fillStyle = "#b3e0f2";
    g.beginPath();
    g.moveTo(34, -2);
    g.bezierCurveTo(54, 16, 56, 50, 38, 60);
    g.bezierCurveTo(22, 68, 18, 50, 26, 32);
    g.bezierCurveTo(32, 18, 30, 6, 34, -2);
    g.closePath();
    g.fill();
    g.restore();

    // Bottom-right: authentic MTG Swamp skull
    g.save();
    g.translate(344, 336);
    g.fillStyle = "#0c0a0b";
    // Cranium + cheekbones + 3-tooth notched jaw
    g.beginPath();
    g.moveTo(0, -104);
    g.bezierCurveTo(64, -104, 102, -62, 102, -6);
    g.bezierCurveTo(102, 26, 86, 44, 54, 46);
    g.lineTo(48, 48);
    g.lineTo(48, 96);
    g.lineTo(30, 99);
    g.lineTo(25, 76);
    g.lineTo(14, 86);
    g.lineTo(10, 66);
    g.lineTo(-2, 66);
    g.lineTo(-8, 98);
    g.lineTo(-24, 96);
    g.lineTo(-28, 68);
    g.lineTo(-34, 96);
    g.lineTo(-50, 92);
    g.lineTo(-48, 48);
    g.lineTo(-54, 46);
    g.bezierCurveTo(-86, 44, -102, 26, -102, -6);
    g.bezierCurveTo(-102, -62, -64, -104, 0, -104);
    g.closePath();
    g.fill();

    // Skull cracks on forehead
    g.fillStyle = "#c2bab6";
    g.beginPath();
    g.moveTo(-64, -84); g.lineTo(-52, -88); g.lineTo(-48, -62); g.lineTo(-20, -48); g.lineTo(-58, -56);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(64, -82); g.lineTo(74, -74); g.lineTo(36, -60);
    g.closePath();
    g.fill();

    // Large expressive tilted eye sockets
    g.beginPath();
    g.moveTo(-78, 8);
    g.bezierCurveTo(-78, -22, -52, -36, -34, -26);
    g.bezierCurveTo(-16, -16, -16, 12, -30, 22);
    g.bezierCurveTo(-48, 30, -78, 24, -78, 8);
    g.closePath();
    g.fill();

    g.beginPath();
    g.moveTo(78, 8);
    g.bezierCurveTo(78, -22, 52, -36, 34, -26);
    g.bezierCurveTo(16, -16, 16, 12, 30, 22);
    g.bezierCurveTo(48, 30, 78, 24, 78, 8);
    g.closePath();
    g.fill();

    // Split vertical nasal cavity
    g.beginPath();
    g.moveTo(-3, 6); g.lineTo(-16, 46); g.lineTo(-4, 48); g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(3, 6); g.lineTo(16, 46); g.lineTo(4, 48); g.closePath();
    g.fill();
    g.restore();
  } else {
    // Back face: House Dimir Signet (Sello Dimir — carved dark stone + glowing cyan spider-eye crest)
    const bg = g.createRadialGradient(cx, cy, 18, cx, cy, R);
    bg.addColorStop(0, "#192b42");
    bg.addColorStop(0.62, "#0d1624");
    bg.addColorStop(1, "#060910");
    g.fillStyle = bg;
    g.fillRect(0, 0, S, S);

    // Subtle carved concentric stone ring
    g.strokeStyle = "rgba(61, 216, 255, 0.22)";
    g.lineWidth = 4;
    g.beginPath(); g.arc(cx, cy, R - 20, 0, Math.PI * 2); g.stroke();

    // Glowing Dimir spider-eye guild crest matching Sello Dimir
    g.save();
    g.translate(cx, cy + 4);
    g.strokeStyle = "#3fe0ff";
    g.fillStyle = "#102133";
    g.lineWidth = 7;
    g.lineJoin = "round";
    g.shadowColor = "#2cd8ff";
    g.shadowBlur = 20;

    // 3 pairs of razor-curved spider legs radiating symmetrically
    [-1, 1].forEach((d) => {
      // Upper sweeping horn-leg
      g.beginPath();
      g.moveTo(d * 34, -56);
      g.bezierCurveTo(d * 78, -124, d * 144, -92, d * 158, -32);
      g.bezierCurveTo(d * 124, -64, d * 88, -68, d * 56, -24);
      g.closePath();
      g.fill(); g.stroke();

      // Mid hooked blade-leg
      g.beginPath();
      g.moveTo(d * 54, -14);
      g.bezierCurveTo(d * 128, -42, d * 172, 16, d * 134, 86);
      g.bezierCurveTo(d * 126, 36, d * 94, 16, d * 52, 20);
      g.closePath();
      g.fill(); g.stroke();

      // Lower inward pincer-fang
      g.beginPath();
      g.moveTo(d * 42, 30);
      g.bezierCurveTo(d * 98, 66, d * 86, 134, d * 28, 154);
      g.bezierCurveTo(d * 56, 114, d * 48, 76, d * 20, 56);
      g.closePath();
      g.fill(); g.stroke();
    });

    // 3 sharp crown spikes atop the eye body
    g.beginPath();
    g.moveTo(-34, -64); g.lineTo(-42, -112); g.lineTo(-14, -78);
    g.lineTo(0, -132); g.lineTo(14, -78);
    g.lineTo(42, -112); g.lineTo(34, -64);
    g.closePath();
    g.fill(); g.stroke();

    // Central Dimir shield/eye body
    g.beginPath();
    g.ellipse(0, -2, 54, 72, 0, 0, Math.PI * 2);
    g.fill(); g.stroke();

    // Glowing cyan eye almond + dark slit pupil
    g.fillStyle = "#8ff6ff";
    g.beginPath();
    g.moveTo(-38, -2);
    g.quadraticCurveTo(0, -28, 38, -2);
    g.quadraticCurveTo(0, 24, -38, -2);
    g.closePath();
    g.fill();

    g.fillStyle = "#071018";
    g.shadowBlur = 0;
    g.beginPath();
    g.ellipse(0, -2, 10, 14, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  g.restore();

  // Metallic coin bezel rim
  g.strokeStyle = side === "mana" ? "#344257" : "#35b9e0";
  g.lineWidth = 14;
  g.beginPath();
  g.arc(cx, cy, R - 4, 0, Math.PI * 2);
  g.stroke();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeDimirCoin() {
  const g = new THREE.Group();
  g.userData.upright = true;

  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x2a3548,
    metalness: 0.82,
    roughness: 0.26,
  });
  const frontMat = new THREE.MeshStandardMaterial({
    map: makeDimirCoinFace("mana"),
    metalness: 0.28,
    roughness: 0.36,
  });
  const backMat = new THREE.MeshStandardMaterial({
    map: makeDimirCoinFace("signet"),
    emissive: 0x16445e,
    emissiveIntensity: 0.42,
    metalness: 0.38,
    roughness: 0.32,
  });

  // Coin rim cylinder oriented along Z
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.82, 0.82, 0.14, 48, 1, true),
    rimMat
  );
  rim.rotation.x = Math.PI / 2;
  g.add(rim);

  // Upright front (+Z) and back (-Z) faces using CircleGeometry so UVs are 100% upright
  const front = new THREE.Mesh(new THREE.CircleGeometry(0.82, 48), frontMat);
  front.position.z = 0.071;
  g.add(front);

  const back = new THREE.Mesh(new THREE.CircleGeometry(0.82, 48), backMat);
  back.rotation.y = Math.PI;
  back.position.z = -0.071;
  g.add(back);

  return g;
}

export { makePlantSat3U, makeSuchai1U, makeParsonsStack, makeFinOpsSurface, makeDimirCoin };

export const PLACEHOLDER_PIECES = [
  makePlantSat3U,
  makeSuchai1U,
  makeParsonsStack,
  makeFinOpsSurface,
  makeDimirCoin,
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
  const objs = pieces.map((make) => {
    const o = make();
    o.userData.baseScale = o.scale.x || 1;
    o.visible = false;
    group.add(o);
    return o;
  });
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
    o.scale.setScalar((o.userData.baseScale || 1) * Math.max(1 - Math.pow(1 - k, 3), 0.001));
    o.rotation.y = t * 0.65;
    o.rotation.x = o.userData.upright ? 0 : Math.sin(t * 0.7) * 0.14;
    o.position.y = MOUNT_Y + Math.sin(t * 1.5) * 0.1;
  };
  return group;
}

const HOBBIES_CHAPTER = {
  style: "creative",
  rank: "06",
  suit: "UB",
  target: "book",
  es: {
    title: "Hobbies · Dimir {U/B}",
    sub: "Magic: The Gathering · Próximamente fotos",
    body: "Espacio reservado para fotos e historias personales — guiño a Magic: The Gathering y la Casa Dimir (Azul/Negro).",
    detail: "Sección en preparación para sumar fotos personales.\n\nMientras tanto, un guiño a Magic: The Gathering y los colores Dimir {U/B} (Azul/Negro — estrategia, información y control). También puedes ver la moneda 3D flotante del Sello Dimir en la Galería 3D a la derecha.",
  },
  en: {
    title: "Hobbies · Dimir {U/B}",
    sub: "Magic: The Gathering · Photos coming soon",
    body: "Placeholder reserved for personal photos & stories — with a nod to Magic: The Gathering and House Dimir (Blue/Black).",
    detail: "Section on standby for personal photos.\n\nIn the meantime, a nod to Magic: The Gathering and Dimir {U/B} colors (Blue/Black — strategy, knowledge, and control). Check out the floating 3D Dimir Signet / {U/B} mana coin in the 3D Gallery on the right.",
  },
};

const BOOK_CHAPTERS = [...CARDS.filter((c) => c.target === "book"), HOBBIES_CHAPTER];

// Where each decoration sits on the table. x < 0 is left, x > 0 is right.
// turn = 0.82 angles the camera outward so the wider TV stays completely out of frame on wide screens.
export const DECORATIONS = [
  { id: "left", x: -10.3, z: 0, turn: 0.82, focusY: 3.55, dist: 3.0, bookFocusY: 1.28, bookDist: 3.75,
    make: (lang) => academicStation(CERTIFICATES, BOOK_CHAPTERS, lang) },
  { id: "right", x: 10.3, z: 0, turn: 0.82, focusY: 1.42, dist: 3.85,
    make: (lang) => gallery(PLACEHOLDER_PIECES, GALLERY_ITEMS, lang) },
];
