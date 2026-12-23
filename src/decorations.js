// Synthwave neon-wireframe table decorations. Each one is a function that returns a THREE.Group.
// Left station: open 3D Synthwave hardcover book (non-programming/academia) + redesigned floating diplomas hovering above it.
// Right station: rotating neon-wireframe 3D gallery pedestal.
import * as THREE from "three";
import { GALLERY_MODEL_FACTORIES, HOBBY_MODEL_FACTORIES } from "./models.js";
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

  // Refined metallic gold + satin orchid filigree frame (avoids bloom shimmer on thin lines)
  g.strokeStyle = "#d8bd72"; g.lineWidth = 6; g.strokeRect(18, 18, W - 36, H - 36);
  g.strokeStyle = "#b84aa8"; g.lineWidth = 2.5; g.strokeRect(32, 32, W - 64, H - 64);

  // Corner ornaments
  g.fillStyle = "#d8bd72";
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

  // Soft gold seal
  g.beginPath(); g.arc(W / 2, 434, 40, 0, Math.PI * 2);
  g.fillStyle = "rgba(184, 74, 168, 0.18)"; g.fill();
  g.strokeStyle = "#d8bd72"; g.lineWidth = 4; g.stroke();
  g.beginPath(); g.arc(W / 2, 434, 31, 0, Math.PI * 2);
  g.strokeStyle = "#b84aa8"; g.lineWidth = 2; g.stroke();
  g.fillStyle = "#e6cd86"; g.font = "bold 36px Georgia, serif";
  g.fillText("★", W / 2, 447);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

const BOOK_PORTRAIT_IMG = new Image();
let bookPortraitReady = false;
const bookPortraitListeners = [];
BOOK_PORTRAIT_IMG.onload = () => {
  bookPortraitReady = true;
  bookPortraitListeners.forEach((fn) => fn());
};
BOOK_PORTRAIT_IMG.src = "assets/portrait-bw.jpg";

// ---------- Open 3D Synthwave Book two-page spread texture ----------
function bookSpreadTexture(chapter, curLang, pageIdx, total) {
  const W = 1536, H = 960, cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  const loc = chapter[curLang] || chapter.es;

  // High-contrast warm ivory paper with soft central binding gutter shadow (zero neon)
  const bg = g.createLinearGradient(0, 0, W, 0);
  bg.addColorStop(0, "#efe6d4");
  bg.addColorStop(0.05, "#fbf6ea");
  bg.addColorStop(0.46, "#faf4e6");
  bg.addColorStop(0.495, "#cfc1a6");
  bg.addColorStop(0.5, "#b3a386");
  bg.addColorStop(0.505, "#cfc1a6");
  bg.addColorStop(0.54, "#faf4e6");
  bg.addColorStop(0.95, "#fbf6ea");
  bg.addColorStop(1, "#efe6d4");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);

  // Crisp classic bookplate border in warm umber
  g.strokeStyle = "rgba(105, 82, 58, 0.34)"; g.lineWidth = 3;
  g.strokeRect(36, 36, W / 2 - 60, H - 72);
  g.strokeRect(W / 2 + 24, 36, W / 2 - 60, H - 72);

  // ---- LEFT PAGE: Chapter header + bold title + ASCII portrait (Perfil) or large summary ----
  const lx = 74, lw = W / 2 - 138;
  g.textBaseline = "top"; g.textAlign = "left";

  // Chapter pill badge
  g.fillStyle = "rgba(124, 45, 66, 0.12)";
  g.fillRect(lx, 66, 280, 38);
  g.fillStyle = "#7c2d42"; g.font = "bold 22px Menlo, Consolas, monospace";
  g.fillText(`CH. ${String(pageIdx + 1).padStart(2, "0")} · ${curLang === "en" ? "DOSSIER" : "ARCHIVO"}`, lx + 14, 74);

  let ts = 66;
  do {
    g.font = `bold ${ts}px Georgia, serif`;
    ts -= 2;
  } while (g.measureText(loc.title).width > lw && ts > 36);
  g.fillStyle = "#161210"; g.fillText(loc.title, lx, 126);

  let ss = 31;
  do {
    g.font = `italic 600 ${ss}px Georgia, serif`;
    ss -= 1;
  } while (g.measureText(loc.sub).width > lw && ss > 22);
  g.fillStyle = "#6c2a3c"; g.fillText(loc.sub, lx, 212);

  // Warm ink divider rule
  g.strokeStyle = "rgba(124, 45, 66, 0.45)"; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(lx, 266); g.lineTo(lx + lw, 266); g.stroke();

  if (chapter.es.title === "Perfil") {
    // Framed editorial monograph frontispiece plate with B&W archival portrait photo
    const px = lx + 52, py = 286, pw = lw - 104, ph = 474;
    g.fillStyle = "#efe6d3";
    g.fillRect(px, py, pw, ph);
    g.strokeStyle = "rgba(124, 45, 66, 0.58)"; g.lineWidth = 2.5;
    g.strokeRect(px, py, pw, ph);
    g.strokeStyle = "rgba(70, 56, 44, 0.32)"; g.lineWidth = 1.5;
    g.strokeRect(px + 8, py + 8, pw - 16, ph - 16);

    const ix = px + 14, iy = py + 14, iw = pw - 28, ih = ph - 28;
    if (bookPortraitReady && BOOK_PORTRAIT_IMG.naturalWidth > 0) {
      g.save();
      g.beginPath();
      g.rect(ix, iy, iw, ih);
      g.clip();
      const s = Math.max(iw / BOOK_PORTRAIT_IMG.naturalWidth, ih / BOOK_PORTRAIT_IMG.naturalHeight);
      const dw = BOOK_PORTRAIT_IMG.naturalWidth * s;
      const dh = BOOK_PORTRAIT_IMG.naturalHeight * s;
      g.drawImage(BOOK_PORTRAIT_IMG, ix + (iw - dw) / 2, iy + (ih - dh) * 0.25, dw, dh);
      // Subtle editorial print inner border shadow
      g.strokeStyle = "rgba(28, 22, 18, 0.28)";
      g.lineWidth = 3;
      g.strokeRect(ix + 1.5, iy + 1.5, iw - 3, ih - 3);
      g.restore();
    } else {
      const rows = FELIPE_ASCII.length;
      const cols = FELIPE_ASCII[0].length;
      const fontPx = Math.floor(Math.min((iw - 20) / (cols * 0.6), (ih - 20) / rows));
      const lineH = fontPx;
      const startY = iy + (ih - rows * lineH) / 2 + fontPx * 0.72;
      g.font = `bold ${fontPx}px Menlo, Consolas, monospace`;
      g.textAlign = "center"; g.textBaseline = "alphabetic";
      for (let r = 0; r < rows; r++) {
        g.fillStyle = "#16110e";
        g.fillText(FELIPE_ASCII[r], px + pw / 2, startY + r * lineH);
      }
    }

    // Editorial figure caption & credential line below the plate
    g.textAlign = "center"; g.textBaseline = "top";
    g.fillStyle = "#7c2d42"; g.font = "bold 19px Menlo, Consolas, monospace";
    g.fillText("FIG. 01 · FELIPE SANHUEZA CELIS — SANTIAGO, CL", lx + lw / 2, py + ph + 16);
    g.fillStyle = "#3a2f28"; g.font = "italic 23px Georgia, serif";
    g.fillText(
      curLang === "en" ? "Master's in Computer Science · AWS Solutions Architect" : "Magíster en Computación · AWS Solutions Architect",
      lx + lw / 2,
      py + ph + 44
    );
    g.textAlign = "left"; g.textBaseline = "top";
  } else {
    // Support crisp scannable bullet points & multi-line paragraphs on the left page with auto-fit sizing
    const leftParas = String(loc.body || "").split("\n").filter((p, idx, arr) => p.trim() || (idx > 0 && arr[idx - 1].trim()));
    let lSize = 31;
    let lBlocks = [];
    for (; lSize >= 22; lSize -= 1) {
      g.font = `${lSize}px Georgia, serif`;
      const lh = Math.round(lSize * 1.38);
      lBlocks = [];
      let totalH = 0;
      for (const p of leftParas) {
        if (!p.trim()) {
          const gap = Math.round(lSize * 0.45);
          lBlocks.push({ gap });
          totalH += gap;
          continue;
        }
        const isBullet = p.trim().startsWith("•");
        const padX = isBullet ? 18 : 0;
        const wrapped = wrapLines(g, p.trim(), lw - padX - 4);
        const bh = wrapped.length * lh + (isBullet ? 14 : 4);
        lBlocks.push({ isBullet, lines: wrapped, lh, bh });
        totalH += bh + 10;
      }
      if (totalH <= H - 454) break;
    }
    let ly = 294;
    g.font = `${lSize}px Georgia, serif`;
    for (const blk of lBlocks) {
      if (blk.gap) { ly += blk.gap; continue; }
      if (blk.isBullet) {
        g.fillStyle = "rgba(124, 45, 66, 0.065)";
        g.fillRect(lx, ly - 4, lw, blk.bh);
        g.fillStyle = "#7c2d42";
        g.fillRect(lx, ly - 4, 5, blk.bh);
        g.fillStyle = "#1d1714";
        blk.lines.forEach((line, idx) => g.fillText(line, lx + 18, ly + 4 + idx * blk.lh));
      } else {
        g.fillStyle = "#221c18";
        blk.lines.forEach((line, idx) => g.fillText(line, lx, ly + idx * blk.lh));
      }
      ly += blk.bh + 10;
    }

    // Compact chapter navigation hint at bottom of left page
    g.fillStyle = "rgba(108, 42, 60, 0.72)";
    g.font = "bold 21px Menlo, Consolas, monospace";
    g.fillText(
      curLang === "en"
        ? `SECTION ${pageIdx + 1} OF ${total} · USE ◀ ▶`
        : `CAPÍTULO ${pageIdx + 1} DE ${total} · USA ◀ ▶`,
      lx,
      H - 134
    );
  }

  g.fillStyle = "rgba(70, 56, 44, 0.75)"; g.font = "bold 22px Georgia, serif";
  g.fillText(`${pageIdx * 2 + 1}`, lx, H - 84);

  // ---- RIGHT PAGE: Large, scannable dark-ink editorial body text (or calling cards for Contact) ----
  const rx = W / 2 + 64, rw = W / 2 - 132;
  const isContact = chapter.es.title === "Contacto";
  const isTeaching = chapter.es.title === "Docencia";
  g.fillStyle = "#7c2d42"; g.font = "bold 23px Menlo, Consolas, monospace";
  g.fillText(
    isContact
      ? (curLang === "en" ? "DIRECT CHANNELS" : "CANALES DIRECTOS")
      : isTeaching
        ? (curLang === "en" ? "CHALLENGES & SKILLS" : "DESAFÍOS Y HABILIDADES")
        : (curLang === "en" ? "KEY DETAILS" : "DETALLE Y TRAYECTORIA"),
    rx,
    74
  );

  g.strokeStyle = "rgba(105, 82, 58, 0.42)"; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(rx, 118); g.lineTo(rx + rw, 118); g.stroke();

  if (isContact) {
    const entries = [
      { k: "EMAIL",    v: curLang === "en" ? "Click 'Copy Email' below" : "Usa «Copiar correo» abajo" },
      { k: "GITHUB",   v: "github.com/sanhuezafce" },
      { k: "LINKEDIN", v: "linkedin.com/in/sanhuezafce" },
    ];
    entries.forEach((row, idx) => {
      const y = 176 + idx * 176;
      g.fillStyle = "rgba(124, 45, 66, 0.09)";
      g.fillRect(rx, y, rw, 134);
      g.fillStyle = "#7c2d42";
      g.fillRect(rx, y, 8, 134);
      g.font = "bold 21px Menlo, Consolas, monospace";
      g.fillText(row.k, rx + 26, y + 22);
      g.fillStyle = "#161210";
      g.font = "bold 32px Georgia, serif";
      g.fillText(row.v, rx + 26, y + 60);
    });
    g.fillStyle = "#6c2a3c";
    g.font = "italic 26px Georgia, serif";
    g.fillText(
      curLang === "en"
        ? "Use the quick-action dock below to open directly."
        : "Usa los botones de abajo para abrir cada enlace.",
      rx,
      768
    );
  } else {
    const paragraphs = (loc.detail || loc.body).split("\n").filter((p, idx, arr) => p.trim() || (idx > 0 && arr[idx - 1].trim()));
    let bSize = 34;
    let blocks = [];
    for (; bSize >= 23; bSize -= 1) {
      g.font = `${bSize}px Georgia, serif`;
      const lh = Math.round(bSize * 1.42);
      blocks = [];
      let totalH = 0;
      for (const p of paragraphs) {
        if (!p.trim()) {
          totalH += Math.round(bSize * 0.55);
          blocks.push({ gap: Math.round(bSize * 0.55) });
          continue;
        }
        const isBullet = p.trim().startsWith("•");
        const padX = isBullet ? 20 : 0;
        const wrapped = wrapLines(g, p.trim(), rw - padX - 8);
        const bh = wrapped.length * lh + (isBullet ? 18 : 6);
        blocks.push({ isBullet, lines: wrapped, lh, bh });
        totalH += bh + 12;
      }
      if (totalH <= H - 230) break;
    }

    let cy = 152;
    g.font = `${bSize}px Georgia, serif`;
    for (const blk of blocks) {
      if (blk.gap) { cy += blk.gap; continue; }
      if (blk.isBullet) {
        g.fillStyle = "rgba(124, 45, 66, 0.065)";
        g.fillRect(rx, cy - 6, rw, blk.bh);
        g.fillStyle = "#7c2d42";
        g.fillRect(rx, cy - 6, 5, blk.bh);
      }
      g.fillStyle = "#181310";
      blk.lines.forEach((l, i) => g.fillText(l, rx + (blk.isBullet ? 20 : 0), cy + 4 + i * blk.lh));
      cy += blk.bh + 12;
    }
  }

  g.fillStyle = "rgba(70, 56, 44, 0.75)"; g.font = "bold 22px Georgia, serif";
  g.textAlign = "right";
  g.fillText(`${pageIdx * 2 + 2} / ${total * 2}`, rx + rw, H - 84);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

// ---------- Left Station: Open 3D Book + Floating Diplomas hovering above ----------
export function academicStation(certItems, bookChapters, initialLang = "es") {
  let lang = initialLang;
  let certTextures = certItems.map((item) => certTexture(item[lang] || item.es));
  const bookPortraitIdx = bookChapters.findIndex((ch) => ch.es.title === "Perfil");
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

  // Enlarged Open Physical Hardcover Book (oxblood cloth cover + cream ivory pages + ribbon bookmark)
  const bookGroup = new THREE.Group();
  bookGroup.position.set(0, 1.92, 0.25);
  bookGroup.rotation.x = -0.25;

  const cover = new THREE.Mesh(new THREE.BoxGeometry(5.55, 3.55, 0.16), coverMat);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.60, 0.22), coverMat);
  spine.position.z = -0.02;

  const pageBlock = new THREE.Mesh(new THREE.BoxGeometry(5.30, 3.34, 0.17), pageMat);
  pageBlock.position.z = 0.13;

  // Satin burgundy ribbon bookmark peeking below the spine
  const ribbon = new THREE.Mesh(
    new THREE.PlaneGeometry(0.16, 0.62),
    new THREE.MeshBasicMaterial({ color: 0x8f223d, side: THREE.DoubleSide })
  );
  ribbon.position.set(0.10, -1.94, 0.17);
  ribbon.rotation.z = 0.08;

  // Split book spread into left & right half-page planes (UVs 0..0.5 and 0.5..1)
  // so turning a page reveals the incoming half underneath with zero white flash.
  function makeHalfPageGeo(half, w, h) {
    const geo = new THREE.PlaneGeometry(w, h);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i);
      uv.setX(i, half === "left" ? u * 0.5 : 0.5 + u * 0.5);
    }
    return geo;
  }

  const leftPageMat = new THREE.MeshBasicMaterial({ map: bookTextures[0] });
  const rightPageMat = new THREE.MeshBasicMaterial({ map: bookTextures[0] });
  const leftPageMesh = new THREE.Mesh(makeHalfPageGeo("left", 2.61, 3.26), leftPageMat);
  leftPageMesh.position.set(-1.305, 0, 0.225);
  const rightPageMesh = new THREE.Mesh(makeHalfPageGeo("right", 2.61, 3.26), rightPageMat);
  rightPageMesh.position.set(1.305, 0, 0.225);

  // Two-sided textured turning leaf hinged along the spine (real printed front & back)
  const turnPivot = new THREE.Group();
  turnPivot.position.set(0, 0, 0.236);
  turnPivot.visible = false;

  const leafFrontGeo = makeHalfPageGeo("right", 2.61, 3.26);
  leafFrontGeo.translate(1.305, 0, 0.003);
  const leafFrontMat = new THREE.MeshBasicMaterial({ map: bookTextures[0], side: THREE.FrontSide });
  const leafFrontMesh = new THREE.Mesh(leafFrontGeo, leafFrontMat);

  const leafBackGeo = makeHalfPageGeo("left", 2.61, 3.26);
  leafBackGeo.rotateY(Math.PI);
  leafBackGeo.translate(1.305, 0, -0.003);
  const leafBackMat = new THREE.MeshBasicMaterial({ map: bookTextures[0], side: THREE.FrontSide });
  const leafBackMesh = new THREE.Mesh(leafBackGeo, leafBackMat);

  turnPivot.add(leafFrontMesh, leafBackMesh);

  bookGroup.add(cover, spine, pageBlock, ribbon, leftPageMesh, rightPageMesh, turnPivot);
  group.add(bookGroup);

  // Calmer Floating Diplomas hovering gracefully above the enlarged book (matte brass frame)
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
  const BASE_Y = 5.25;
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

  function setStaticSpread(idx) {
    leftPageMat.map = bookTextures[idx];
    rightPageMat.map = bookTextures[idx];
    leftPageMat.needsUpdate = true;
    rightPageMat.needsUpdate = true;
  }

  bookPortraitListeners.push(() => {
    if (bookPortraitIdx < 0) return;
    const oldTex = bookTextures[bookPortraitIdx];
    bookTextures[bookPortraitIdx] = bookSpreadTexture(bookChapters[bookPortraitIdx], lang, bookPortraitIdx, bookChapters.length);
    if (bookApi.index === bookPortraitIdx && !pageTurn) setStaticSpread(bookPortraitIdx);
    oldTex?.dispose();
  });

  // Book chapter cycling state (book sub-API)
  let pageTurn = null;
  const bookApi = {
    count: bookChapters.length,
    index: 0,
    setIndex(i) {
      const next = ((i % bookChapters.length) + bookChapters.length) % bookChapters.length;
      this.index = next;
      pageTurn = null;
      turnPivot.visible = false;
      setStaticSpread(next);
    },
    goto(i, dir = 1) {
      const next = ((i % bookChapters.length) + bookChapters.length) % bookChapters.length;
      if (next === this.index) return;
      const prev = this.index;
      this.index = next;
      if (dir >= 0) {
        // Flip right page over to left: left stays prev, right reveals next, leaf carries prev-right / next-left
        leftPageMat.map = bookTextures[prev];
        rightPageMat.map = bookTextures[next];
        leafFrontMat.map = bookTextures[prev];
        leafBackMat.map = bookTextures[next];
        turnPivot.rotation.y = 0;
      } else {
        // Flip left page back to right: left reveals next, right stays prev, leaf carries next-right / prev-left
        leftPageMat.map = bookTextures[next];
        rightPageMat.map = bookTextures[prev];
        leafFrontMat.map = bookTextures[next];
        leafBackMat.map = bookTextures[prev];
        turnPivot.rotation.y = -Math.PI;
      }
      leftPageMat.needsUpdate = rightPageMat.needsUpdate = true;
      leafFrontMat.needsUpdate = leafBackMat.needsUpdate = true;
      pageTurn = { t0: performance.now() / 1000, dir, next };
      turnPivot.visible = true;
    },
    cycle(dir) {
      this.goto((this.index + dir + this.count) % this.count, dir);
    },
    getMeta(curLang = lang) {
      const ch = bookChapters[this.index];
      const loc = ch[curLang] || ch.es;
      const links = (ch.links || []).map((l) => ({
        url: l.url,
        action: l.action,
        label: l.label[curLang] || l.label.es,
      }));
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
    pageTurn = null;
    turnPivot.visible = false;
    setStaticSpread(bookApi.index);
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
    // Calm, low-amplitude hover so thin diploma borders never shimmer under bloom
    board.position.y = BASE_Y + Math.sin(t * 0.55) * 0.06;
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

    // Smooth physical 3D two-sided page turn across the book spine
    if (pageTurn) {
      const raw = Math.min((t - pageTurn.t0) / 0.48, 1);
      // Cubic ease-in-out for natural paper momentum
      const f = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
      const angle = pageTurn.dir >= 0 ? -f * Math.PI : -(1 - f) * Math.PI;
      turnPivot.rotation.y = angle;
      // Subtle paper fold shading as the leaf passes vertical
      const shade = 1 - 0.16 * Math.sin(f * Math.PI);
      leafFrontMat.color.setScalar(shade);
      leafBackMat.color.setScalar(shade);
      if (raw >= 1) {
        leafFrontMat.color.setScalar(1);
        leafBackMat.color.setScalar(1);
        setStaticSpread(pageTurn.next);
        turnPivot.visible = false;
        pageTurn = null;
      }
    }
  };
  return group;
}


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

// ---- Behind the Curtain: 4th-wall backstage photo-editorial wall ----
const backstagePhotoCache = new Map();

function loadBackstagePhoto(src, onLoad) {
  if (!src) return null;
  let entry = backstagePhotoCache.get(src);
  if (!entry) {
    const img = new Image();
    entry = { img, ready: false, listeners: [] };
    img.onload = () => {
      entry.ready = true;
      entry.listeners.forEach((fn) => fn());
    };
    img.onerror = () => { /* graceful fallback to illustrated plate */ };
    img.src = src;
    backstagePhotoCache.set(src, entry);
  }
  if (onLoad) entry.listeners.push(onLoad);
  return entry;
}

function drawBackstageEmblem(g, id, cx, cy, accent) {
  g.save();
  g.strokeStyle = accent;
  g.fillStyle = "rgba(255, 255, 255, 0.06)";
  g.lineWidth = 5;
  g.lineCap = "round";
  g.lineJoin = "round";
  if (id === "tabletop") {
    // Isometric d20 / die silhouette
    const r = 92;
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 3;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (k === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.closePath(); g.fill(); g.stroke();
    g.beginPath();
    g.moveTo(cx, cy - r); g.lineTo(cx - r * 0.56, cy + r * 0.24); g.lineTo(cx + r * 0.56, cy + r * 0.24); g.closePath();
    g.stroke();
    g.fillStyle = "#ffe7b8"; g.font = "bold 46px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("20", cx, cy + 8);
  } else if (id === "music") {
    // Waveform + vinyl disc
    g.beginPath(); g.arc(cx, cy, 86, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.arc(cx, cy, 52, 0, Math.PI * 2); g.lineWidth = 2.5; g.stroke();
    g.beginPath(); g.arc(cx, cy, 22, 0, Math.PI * 2); g.fillStyle = accent; g.fill();
    g.beginPath(); g.arc(cx, cy, 6, 0, Math.PI * 2); g.fillStyle = "#160e18"; g.fill();
  } else if (id === "mtg") {
    // House Dimir {U/B} split mana sigil
    g.beginPath(); g.arc(cx - 46, cy, 56, 0, Math.PI * 2); g.fillStyle = "rgba(91, 228, 250, 0.14)"; g.fill();
    g.strokeStyle = "#5be4fa"; g.lineWidth = 5; g.stroke();
    g.beginPath(); g.arc(cx + 46, cy, 56, 0, Math.PI * 2); g.fillStyle = "rgba(180, 120, 255, 0.16)"; g.fill();
    g.strokeStyle = "#c888ff"; g.lineWidth = 5; g.stroke();
    g.fillStyle = "#e8f6ff"; g.font = "bold 36px Menlo, Consolas, monospace"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("U", cx - 46, cy + 2);
    g.fillText("B", cx + 46, cy + 2);
  } else {
    // Analog VHS / cinema reel
    g.strokeRect(cx - 108, cy - 64, 216, 128);
    g.fillRect(cx - 108, cy - 64, 216, 128);
    g.beginPath(); g.arc(cx - 48, cy, 34, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(cx + 48, cy, 34, 0, Math.PI * 2); g.stroke();
    g.fillStyle = "#ffd6dc"; g.font = "bold 20px Menlo, Consolas, monospace"; g.textAlign = "center";
    g.fillText("REC ● 24FPS", cx, cy - 82);
  }
  g.restore();
}

function backstageCardTexture(item, curLang, idx, total, photoEntry) {
  const W = 2048, H = 1200;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  const loc = item[curLang] || item.es;

  // Warm dark backstage studio corkboard backdrop + top tungsten lamp wash
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#241b20");
  bg.addColorStop(0.55, "#191318");
  bg.addColorStop(1, "#110c11");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  const lamp = g.createRadialGradient(W * 0.5, 0, 40, W * 0.5, 160, W * 0.62);
  lamp.addColorStop(0, "rgba(255, 206, 134, 0.24)");
  lamp.addColorStop(0.5, "rgba(245, 166, 86, 0.08)");
  lamp.addColorStop(1, "rgba(0, 0, 0, 0)");
  g.fillStyle = lamp;
  g.fillRect(0, 0, W, H);

  // Subtle dark cork / fabric grain lines
  g.strokeStyle = "rgba(255, 232, 198, 0.025)";
  g.lineWidth = 2;
  for (let y = 24; y < H; y += 36) {
    g.beginPath(); g.moveTo(40, y); g.lineTo(W - 40, y); g.stroke();
  }

  // Top-left backstage brass plate header
  g.fillStyle = "rgba(245, 185, 98, 0.14)";
  g.fillRect(68, 48, 560, 46);
  g.strokeStyle = "rgba(245, 185, 98, 0.55)";
  g.lineWidth = 2;
  g.strokeRect(68, 48, 560, 46);
  g.fillStyle = "#ffd998";
  g.font = "bold 21px Menlo, Consolas, monospace";
  g.textBaseline = "middle";
  g.fillText(curLang === "es" ? "DETRÁS DEL TELÓN // 4ª PARED" : "BEHIND THE CURTAIN // 4TH WALL", 92, 71);

  g.fillStyle = "rgba(235, 215, 190, 0.58)";
  g.textAlign = "right";
  g.fillText(`${String(idx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`, W - 72, 71);
  g.textAlign = "left";
  g.textBaseline = "top";

  // ---- LEFT: Pinned Polaroid / Archival Photo Frame ----
  g.save();
  g.translate(495, 635);
  g.rotate(-0.032);
  const pw = 760, ph = 840;
  // Soft drop shadow
  g.fillStyle = "rgba(0, 0, 0, 0.52)";
  g.fillRect(-pw / 2 + 16, -ph / 2 + 22, pw, ph);
  // Warm cream Polaroid mount
  g.fillStyle = "#f4ead7";
  g.fillRect(-pw / 2, -ph / 2, pw, ph);
  g.strokeStyle = "rgba(60, 45, 36, 0.25)";
  g.lineWidth = 3;
  g.strokeRect(-pw / 2, -ph / 2, pw, ph);

  // Inner photo viewport
  const fx = -pw / 2 + 36, fy = -ph / 2 + 36, fw = pw - 72, fh = 620;
  const plateGrad = g.createLinearGradient(fx, fy, fx + fw, fy + fh);
  plateGrad.addColorStop(0, "#1c1524");
  plateGrad.addColorStop(1, "#0f0b14");
  g.fillStyle = plateGrad;
  g.fillRect(fx, fy, fw, fh);

  if (photoEntry && photoEntry.ready && photoEntry.img.naturalWidth > 0) {
    g.save();
    g.beginPath(); g.rect(fx, fy, fw, fh); g.clip();
    const s = Math.max(fw / photoEntry.img.naturalWidth, fh / photoEntry.img.naturalHeight);
    const dw = photoEntry.img.naturalWidth * s;
    const dh = photoEntry.img.naturalHeight * s;
    g.drawImage(photoEntry.img, fx + (fw - dw) / 2, fy + (fh - dh) / 2, dw, dh);
    g.restore();
  } else {
    drawBackstageEmblem(g, item.id, fx + fw / 2, fy + fh / 2 - 22, item.accent || "#f5b962");
    g.fillStyle = "rgba(235, 222, 204, 0.62)";
    g.font = "600 20px Menlo, Consolas, monospace";
    g.textAlign = "center";
    g.fillText(item.photo || "", fx + fw / 2, fy + fh - 56);
    g.textAlign = "left";
  }
  g.strokeStyle = "rgba(30, 22, 18, 0.35)";
  g.lineWidth = 3;
  g.strokeRect(fx, fy, fw, fh);

  // Italic archival caption under photo
  g.fillStyle = "#362b25";
  g.font = "italic 30px Georgia, serif";
  g.textAlign = "center";
  g.fillText(loc.caption, 0, fy + fh + 48, pw - 80);
  g.textAlign = "left";

  // Metallic brass thumbtack pin at top-center
  g.fillStyle = "rgba(0,0,0,0.45)";
  g.beginPath(); g.arc(4, -ph / 2 + 12, 20, 0, Math.PI * 2); g.fill();
  const pinG = g.createRadialGradient(-6, -ph / 2 + 2, 3, 0, -ph / 2 + 8, 20);
  pinG.addColorStop(0, "#ffe8b0");
  pinG.addColorStop(1, "#a8621c");
  g.fillStyle = pinG;
  g.beginPath(); g.arc(0, -ph / 2 + 8, 18, 0, Math.PI * 2); g.fill();
  g.restore();

  // ---- RIGHT: Pinned Cream-Paper Editorial Card (book-grade readability) ----
  g.save();
  g.translate(1455, 625);
  g.rotate(0.014);
  const nw = 960, nh = 840;
  g.fillStyle = "rgba(0, 0, 0, 0.48)";
  g.fillRect(-nw / 2 + 14, -nh / 2 + 20, nw, nh);
  g.fillStyle = "#f4ead7";
  g.fillRect(-nw / 2, -nh / 2, nw, nh);
  g.strokeStyle = "rgba(70, 50, 40, 0.24)";
  g.lineWidth = 3;
  g.strokeRect(-nw / 2, -nh / 2, nw, nh);

  // Masking tape strip across top-right corner
  g.save();
  g.translate(nw / 2 - 120, -nh / 2 + 6);
  g.rotate(0.16);
  g.fillStyle = "rgba(245, 198, 118, 0.56)";
  g.fillRect(-75, -18, 150, 36);
  g.restore();

  const lx = -nw / 2 + 64, lw = nw - 128;
  let y = -nh / 2 + 56;
  g.fillStyle = "#7c2d42";
  g.font = "bold 22px Menlo, Consolas, monospace";
  g.fillText(loc.kicker, lx, y);

  y += 42;
  g.fillStyle = "#191311";
  g.font = "bold 56px Georgia, serif";
  g.fillText(loc.title, lx, y, lw);

  y += 72;
  g.fillStyle = "#5f493e";
  g.font = "italic 28px Georgia, serif";
  g.fillText(loc.sub, lx, y, lw);

  y += 50;
  g.strokeStyle = "rgba(124, 45, 66, 0.35)";
  g.lineWidth = 2;
  g.beginPath(); g.moveTo(lx, y); g.lineTo(lx + lw, y); g.stroke();
  y += 34;

  // Scannable burgundy-bordered bullet cards
  g.font = "30px Georgia, serif";
  const lh = 42;
  for (const b of loc.bullets || []) {
    const lines = wrapLines(g, b, lw - 38);
    const bh = lines.length * lh + 26;
    g.fillStyle = "rgba(124, 45, 66, 0.07)";
    g.fillRect(lx, y, lw, bh);
    g.fillStyle = "#7c2d42";
    g.fillRect(lx, y, 7, bh);
    g.fillStyle = "#1f1815";
    lines.forEach((line, li) => g.fillText(line, lx + 24, y + 14 + li * lh));
    y += bh + 20;
  }

  // Footer tag
  g.fillStyle = "#756054";
  g.font = "bold 20px Menlo, Consolas, monospace";
  g.fillText(loc.tag || "OFF THE CLOCK", lx, nh / 2 - 58);
  g.restore();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function studioPegboardTexture() {
  const W = 1024, H = 512, cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  const bg = g.createRadialGradient(W * 0.42, H * 0.2, 40, W * 0.5, H * 0.55, W * 0.72);
  bg.addColorStop(0, "#312328");
  bg.addColorStop(0.55, "#1b141a");
  bg.addColorStop(1, "#0f0b12");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // Subtle maker's pegboard perforation grid
  g.fillStyle = "rgba(255, 210, 140, 0.08)";
  for (let y = 26; y < H; y += 28) {
    for (let x = 24; x < W; x += 28) {
      g.beginPath(); g.arc(x, y, 2.2, 0, Math.PI * 2); g.fill();
    }
  }
  // Subtle warm vertical studio slats / shadows
  g.strokeStyle = "rgba(245, 185, 98, 0.09)"; g.lineWidth = 2;
  for (let x = 128; x < W; x += 128) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke();
  }
  // Subtle workbench header stencil
  g.fillStyle = "rgba(245, 185, 98, 0.28)";
  g.font = "bold 18px monospace";
  g.fillText("// UNDER THE PLAYMAT · WORKBENCH BAY 05", 34, 42);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function underMatCodeTexture() {
  const W = 1024, H = 768, cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  g.fillStyle = "#090612"; g.fillRect(0, 0, W, H);
  // Glowing PCB / underside playmat circuit traces
  g.strokeStyle = "rgba(0, 229, 255, 0.34)"; g.lineWidth = 3;
  for (let x = 64; x < W; x += 96) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke();
  }
  g.strokeStyle = "rgba(245, 185, 98, 0.36)"; g.lineWidth = 2.5;
  for (let y = 72; y < H; y += 96) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
  }
  // Glowing solder vias
  for (let y = 72; y < H; y += 96) {
    for (let x = 64; x < W; x += 96) {
      g.fillStyle = (x + y) % 192 === 0 ? "#f5b962" : "#29e5ff";
      g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill();
    }
  }
  // Live code snippets etched onto the underside of the playmat
  const lines = [
    "0x05 // BEHIND_THE_CURTAIN :: PLAYMAT_UNDERSIDE",
    "const mat = scene.getObjectByName('synthwave_playmat');",
    "traces.route({ bus: 'BACKSTAGE', voltage: 5.0, accent: '#f5b962' });",
    "camera.diveUnder(mat, { depth: -5.4, ease: 'cubicInOut' });",
    "workbench.mount([tabletopD20, musicGuitar, dimirSignet, horrorVHS]);",
    "shader.mountains.uniforms.uTime += dt; // running overhead",
  ];
  g.font = "bold 22px monospace";
  lines.forEach((ln, idx) => {
    g.fillStyle = idx === 0 ? "#ffd48a" : idx % 2 ? "rgba(102, 232, 255, 0.85)" : "rgba(245, 185, 98, 0.8)";
    g.fillText(ln, 46, 128 + idx * 102);
  });
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBackstageWall(items, initialLang = "es") {
  let lang = initialLang;
  const group = new THREE.Group();
  const W = 8.9, H = 5.1;

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x4b3830, roughness: 0.42, metalness: 0.52 });
  const benchMat = new THREE.MeshStandardMaterial({ color: 0x22181d, roughness: 0.68, metalness: 0.18 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xc9964c, roughness: 0.32, metalness: 0.78 });

  // 1. Warm maker's studio pegboard backdrop (eliminates empty dark void)
  const wallBg = new THREE.Mesh(
    new THREE.PlaneGeometry(16.8, 8.6),
    new THREE.MeshBasicMaterial({ map: studioPegboardTexture() })
  );
  wallBg.position.set(0.15, -0.1, -1.55);
  group.add(wallBg);

  // 2. Underside of the neon playmat overhead with etched circuit & code lines (angled slightly so code buses gleam in frame)
  const codeCanopy = new THREE.Mesh(
    new THREE.PlaneGeometry(16.8, 5.2),
    new THREE.MeshBasicMaterial({ map: underMatCodeTexture() })
  );
  codeCanopy.rotation.x = Math.PI * 0.34;
  codeCanopy.position.set(0.15, 3.85, 0.25);
  group.add(codeCanopy);

  // Animated glowing data-pulse strips running along the underside code bus
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0x29e5ff });
  const pulseStripA = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.045, 0.09), pulseMat);
  pulseStripA.position.set(0, 3.25, -0.55);
  const pulseStripB = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.045, 0.09), new THREE.MeshBasicMaterial({ color: 0xf5b962 }));
  pulseStripB.position.set(0, 3.55, -0.15);
  group.add(pulseStripA, pulseStripB);

  // 3. Solid maker's workbench tabletop + brushed brass edge rail
  const desk = new THREE.Mesh(new THREE.BoxGeometry(16.4, 0.32, 5.4), benchMat);
  desk.position.set(0.15, -2.78, 0.8);
  group.add(desk);
  const deskTrim = new THREE.Mesh(new THREE.BoxGeometry(16.44, 0.06, 0.08), brassMat);
  deskTrim.position.set(0.15, -2.62, 3.5);
  group.add(deskTrim);

  // 4. Left 75% Hero: Large framed photo-editorial Hobbies board + tungsten picture lamp
  const boardGroup = new THREE.Group();
  boardGroup.position.set(-1.35, -0.02, -0.82);
  const back = new THREE.Mesh(new THREE.BoxGeometry(W + 0.32, H + 0.32, 0.22), frameMat);
  back.position.z = -0.13;
  boardGroup.add(back);

  const lampBar = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.09, 0.15), frameMat);
  lampBar.position.set(0, H / 2 + 0.28, 0.44);
  boardGroup.add(lampBar);
  const lampBulb = new THREE.Mesh(
    new THREE.BoxGeometry(3.5, 0.04, 0.07),
    new THREE.MeshBasicMaterial({ color: 0xffd796 })
  );
  lampBulb.position.set(0, H / 2 + 0.22, 0.44);
  boardGroup.add(lampBulb);
  [-1.4, 1.4].forEach((sx) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.48), frameMat);
    arm.position.set(sx, H / 2 + 0.28, 0.2);
    boardGroup.add(arm);
  });

  // Soft local tungsten fill light (no shadow map — zero extra shadow pass)
  const warmLight = new THREE.PointLight(0xffc278, 2.2, 18, 1.5);
  warmLight.position.set(0.6, 2.2, 3.2);
  group.add(warmLight);

  let textures = null;
  let screenMat = null;
  const photoEntries = items.map((it, i) =>
    loadBackstagePhoto(it.photo, () => {
      if (!textures || !screenMat) return;
      const old = textures[i];
      textures[i] = backstageCardTexture(items[i], lang, i, items.length, photoEntries[i]);
      if (api.index === i) screenMat.map = textures[i];
      screenMat.needsUpdate = true;
      old?.dispose();
    })
  );

  textures = items.map((it, i) => backstageCardTexture(it, lang, i, items.length, photoEntries[i]));
  screenMat = new THREE.MeshBasicMaterial({ map: textures[0] });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(W, H), screenMat);
  screen.position.z = 0.01;
  boardGroup.add(screen);
  group.add(boardGroup);

  // 5. Right 25% Accent: Ceiling elevator hatch + compact brass pedestal + dropping 3D hobby figures
  const figStage = new THREE.Group();
  figStage.position.set(4.65, -2.62, 0.2);

  // Ceiling hatch opening directly above pedestal (figure drops down through this hole from the tabletop)
  const hatchWell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.98, 1.06, 0.28, 28),
    new THREE.MeshStandardMaterial({ color: 0x0b0812, roughness: 0.7, metalness: 0.35 })
  );
  hatchWell.position.y = 5.65;
  figStage.add(hatchWell);
  const hatchRimMat = new THREE.MeshBasicMaterial({ color: 0xf5b962 });
  const hatchRim = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.048, 10, 32), hatchRimMat);
  hatchRim.rotation.x = Math.PI / 2;
  hatchRim.position.y = 5.52;
  figStage.add(hatchRim);

  // Soft downward elevator light beam that pulses bright while the 3D figure descends from the hatch
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xf5b962,
    transparent: true,
    opacity: 0.06,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dropBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.78, 5.2, 24, 1, true), beamMat);
  dropBeam.position.y = 2.9;
  figStage.add(dropBeam);

  const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.08, 0.24, 24), frameMat);
  pedBase.position.y = 0.12;
  figStage.add(pedBase);
  const pedRingMat = new THREE.MeshBasicMaterial({ color: 0xf5b962 });
  const pedRing = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.028, 10, 32), pedRingMat);
  pedRing.rotation.x = Math.PI / 2;
  pedRing.position.y = 0.24;
  figStage.add(pedRing);

  const figHolder = new THREE.Group();
  figHolder.position.y = 1.48;
  figStage.add(figHolder);
  const hobbyMeshes = items.map((it, idx) => {
    const factory = HOBBY_MODEL_FACTORIES[idx % HOBBY_MODEL_FACTORIES.length];
    const m = factory();
    m.scale.setScalar(0.9);
    m.visible = idx === 0;
    figHolder.add(m);
    return m;
  });
  group.add(figStage);

  let swapT0 = -10;
  let dropT0 = -10;
  const api = {
    index: 0,
    count: items.length,
    triggerDrop() {
      dropT0 = performance.now() / 1000;
    },
    goto(i) {
      const next = ((i % items.length) + items.length) % items.length;
      if (next === api.index) return;
      api.index = next;
      screenMat.map = textures[next];
      screenMat.needsUpdate = true;
      hobbyMeshes.forEach((m, idx) => { m.visible = idx === next; });
      const hex = parseInt((items[next]?.accent || "#f5b962").replace("#", ""), 16);
      if (!Number.isNaN(hex)) {
        pedRingMat.color.setHex(hex);
        hatchRimMat.color.setHex(hex);
        beamMat.color.setHex(hex);
      }
      swapT0 = performance.now() / 1000;
      dropT0 = swapT0;
    },
    cycle(dir) {
      api.goto(api.index + dir);
    },
    setLang(nextLang) {
      lang = nextLang;
      const prev = textures;
      textures = items.map((it, i) => backstageCardTexture(it, lang, i, items.length, photoEntries[i]));
      screenMat.map = textures[api.index];
      screenMat.needsUpdate = true;
      prev.forEach((t) => t.dispose());
    },
    getMeta(curLang = lang) {
      const it = items[api.index];
      const loc = it?.[curLang] || it?.es;
      return {
        caption: loc ? `${loc.title} — ${loc.sub}` : "",
        links: [],
      };
    },
    update(t) {
      const k = Math.min((t - swapT0) / 0.32, 1);
      const ease = 1 - Math.pow(1 - k, 3);
      screen.scale.set(0.985 + 0.015 * ease, 0.985 + 0.015 * ease, 1);

      // Animate 3D hobby figure descending through the ceiling hatch onto the pedestal
      const d = Math.min(Math.max((t - dropT0) / 0.95, 0), 1);
      const dropEase = 1 - Math.pow(1 - d, 3);
      const hoverY = 1.48 + Math.sin(t * 1.9) * 0.07;
      figHolder.position.y = d < 1 ? 5.65 + (hoverY - 5.65) * dropEase : hoverY;
      beamMat.opacity = d < 1 ? 0.06 + Math.sin(d * Math.PI) * 0.22 : 0.05;

      const activeFig = hobbyMeshes[api.index];
      if (activeFig) {
        if (activeFig.userData.animate) activeFig.userData.animate(t);
        else activeFig.rotation.y = t * 0.55;
      }
      // Slide glowing code data-pulses along underside canopy
      pulseStripA.position.x = -6.5 + ((t * 3.4) % 13.0);
      pulseStripB.position.x = 6.5 - ((t * 2.7) % 13.0);
    },
  };
  group.userData = api;
  return group;
}

// Where each decoration sits on the table. x < 0 is left, x > 0 is right.
// turn = 0.82 angles the camera outward so the wider TV stays completely out of frame on wide screens.
export function createDecorations({ bookChapters, certificates, galleryItems }) {
  return [
    { id: "left", x: -10.3, z: 0, turn: 0.82, focusY: 3.98, dist: 3.0, bookFocusY: 1.44, bookDist: 3.55,
      make: (lang) => academicStation(certificates, bookChapters, lang) },
    { id: "right", x: 10.3, z: 0, turn: 0.82, focusY: 1.42, dist: 3.85,
      make: (lang) => gallery(GALLERY_MODEL_FACTORIES, galleryItems, lang) },
  ];
}
