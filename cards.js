// Redesigned Synthwave collectible card textures (630x880 crisp canvas per card).
import * as THREE from "three";
import { UI } from "./cv-data.js";
import { FELIPE_ASCII } from "./ascii-portrait.js";

function measureWrap(ctx, text, maxW) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

const PALETTES = {
  programming: {
    borderA: "#00e5ff", borderB: "#05ffa1",
    bgTop: "#071828", bgBot: "#050914",
    panel: "rgba(5, 18, 28, 0.92)",
    accent: "#05ffa1", accent2: "#00e5ff",
    subInk: "#8cffd6", ink: "#eafcff",
    fontTitle: "'Segoe UI', system-ui, -apple-system, sans-serif",
    fontBody: "'Segoe UI', system-ui, -apple-system, sans-serif",
    fontMono: "Menlo, Consolas, monospace",
    tag: "TV // CODE",
  },
  academic: {
    borderA: "#ffe680", borderB: "#ff3fd8",
    bgTop: "#1f0b36", bgBot: "#090316",
    panel: "rgba(18, 6, 36, 0.92)",
    accent: "#ffe680", accent2: "#ff55dc",
    subInk: "#ffe680", ink: "#faf4ff",
    fontTitle: "Georgia, 'Times New Roman', serif",
    fontBody: "'Segoe UI', system-ui, -apple-system, sans-serif",
    fontMono: "Menlo, Consolas, monospace",
    tag: "ACAD // BOOK",
  },
  creative: {
    borderA: "#ff3fd8", borderB: "#00e5ff",
    bgTop: "#1e093d", bgBot: "#080318",
    panel: "rgba(14, 5, 34, 0.92)",
    accent: "#ff55dc", accent2: "#00e5ff",
    subInk: "#94f2ff", ink: "#f7f0ff",
    fontTitle: "'Segoe UI', system-ui, -apple-system, sans-serif",
    fontBody: "'Segoe UI', system-ui, -apple-system, sans-serif",
    fontMono: "Menlo, Consolas, monospace",
    tag: "DECK // 3D",
  },
};

function drawArtBackdrop(g, x, y, w, h, P) {
  const bg = g.createRadialGradient(x + w * 0.5, y + h * 0.45, 24, x + w * 0.5, y + h * 0.5, w * 0.72);
  bg.addColorStop(0, P.bgTop);
  bg.addColorStop(1, "#04010d");
  g.fillStyle = bg;
  g.fillRect(x, y, w, h);

  // Subtle synth perspective grid at bottom third
  g.save();
  g.strokeStyle = P.borderA;
  g.globalAlpha = 0.14;
  g.lineWidth = 1.5;
  const hy = y + h * 0.66;
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    const ly = hy + t * t * (h * 0.34);
    g.beginPath(); g.moveTo(x, ly); g.lineTo(x + w, ly); g.stroke();
  }
  const cx = x + w / 2;
  for (let i = -5; i <= 5; i++) {
    g.beginPath();
    g.moveTo(cx + i * 24, hy);
    g.lineTo(cx + i * 105, y + h);
    g.stroke();
  }
  g.restore();

  // Corner reticle marks
  g.save();
  g.strokeStyle = P.accent2;
  g.globalAlpha = 0.45;
  g.lineWidth = 2;
  const m = 16, d = 14;
  [[x + d, y + d, 1, 1], [x + w - d, y + d, -1, 1], [x + d, y + h - d, 1, -1], [x + w - d, y + h - d, -1, -1]].forEach(([px, py, sx, sy]) => {
    g.beginPath();
    g.moveTo(px + sx * m, py); g.lineTo(px, py); g.lineTo(px, py + sy * m);
    g.stroke();
  });
  g.restore();
}

function neonStroke(g, color, width, blur = 12) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.shadowColor = color;
  g.shadowBlur = blur;
}

function drawEmblem(g, id, x, y, w, h, P) {
  const cx = x + w / 2;
  const cy = y + h / 2 - 4;
  g.save();

  if (id === "Perfil") {
    // Felipe's real ASCII portrait in cyan->magenta gradient!
    const rows = FELIPE_ASCII.length;
    const cols = FELIPE_ASCII[0].length;
    const fontPx = Math.floor(Math.min((w - 20) / (cols * 0.6), (h - 20) / rows));
    const lineH = fontPx;
    const startY = y + (h - rows * lineH) / 2 + fontPx * 0.7;
    g.font = `bold ${fontPx}px Menlo, Consolas, monospace`;
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    for (let r = 0; r < rows; r++) {
      const t = r / Math.max(rows - 1, 1);
      g.fillStyle = `rgb(${Math.round(0 + 255 * t)}, ${Math.round(236 * (1 - t * 0.62))}, 255)`;
      g.fillText(FELIPE_ASCII[r], cx, startY + r * lineH);
    }
    g.restore();
    return;
  }

  if (id === "Frust") {
    // Isometric glowing cloud + rising FinOps optimization curve
    neonStroke(g, P.accent2, 5, 16);
    g.beginPath();
    g.arc(cx - 58, cy + 10, 44, Math.PI * 0.5, Math.PI * 1.55);
    g.arc(cx - 6, cy - 28, 56, Math.PI * 1.05, Math.PI * 1.92);
    g.arc(cx + 62, cy + 4, 46, Math.PI * 1.45, Math.PI * 0.5);
    g.closePath();
    g.fillStyle = "rgba(0, 229, 255, 0.1)";
    g.fill();
    g.stroke();

    // Optimization sparkline inside cloud
    neonStroke(g, P.accent, 5, 14);
    const pts = [[-78, 30], [-36, 14], [0, 24], [38, -18], [80, -40]];
    g.beginPath();
    pts.forEach(([px, py], i) => (i ? g.lineTo(cx + px, cy + py) : g.moveTo(cx + px, cy + py)));
    g.stroke();
    pts.forEach(([px, py]) => {
      g.fillStyle = "#ffffff";
      g.beginPath(); g.arc(cx + px, cy + py, 6, 0, Math.PI * 2); g.fill();
    });
  } else if (id === "FONIS & IMFD") {
    // Time-series axes + smooth forecast wave + confidence ribbon
    neonStroke(g, "rgba(0,229,255,0.45)", 2, 0);
    g.beginPath();
    g.moveTo(cx - 140, cy + 72); g.lineTo(cx + 145, cy + 72);
    g.moveTo(cx - 140, cy + 72); g.lineTo(cx - 140, cy - 82);
    g.stroke();

    g.fillStyle = "rgba(5, 255, 161, 0.14)";
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const px = cx - 130 + i * 6.8;
      const py = cy + 10 - Math.sin(i * 0.35) * 34 - i * 1.1;
      i ? g.lineTo(px, py - 18) : g.moveTo(px, py - 18);
    }
    for (let i = 40; i >= 0; i--) {
      const px = cx - 130 + i * 6.8;
      const py = cy + 10 - Math.sin(i * 0.35) * 34 - i * 1.1;
      g.lineTo(px, py + 18);
    }
    g.closePath(); g.fill();

    neonStroke(g, P.accent, 5, 14);
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const px = cx - 130 + i * 6.8;
      const py = cy + 10 - Math.sin(i * 0.35) * 34 - i * 1.1;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();

    // Data nodes
    g.shadowBlur = 10; g.fillStyle = "#00e5ff";
    for (let i = 0; i <= 40; i += 8) {
      const px = cx - 130 + i * 6.8;
      const py = cy + 10 - Math.sin(i * 0.35) * 34 - i * 1.1;
      g.beginPath(); g.arc(px, py, 6, 0, Math.PI * 2); g.fill();
    }
  } else if (id === "Lab. SPEL") {
    // SUCHAI CubeSat + solar wings + orbital ellipse
    neonStroke(g, P.accent2, 3, 10);
    g.beginPath();
    g.ellipse(cx, cy, 152, 56, -0.32, 0, Math.PI * 2);
    g.stroke();

    g.save();
    g.translate(cx, cy);
    g.rotate(-0.32);
    // Solar panels
    neonStroke(g, P.accent, 3.5, 12);
    g.fillStyle = "rgba(5, 255, 161, 0.14)";
    g.fillRect(-132, -24, 82, 48); g.strokeRect(-132, -24, 82, 48);
    g.fillRect(50, -24, 82, 48); g.strokeRect(50, -24, 82, 48);
    // CubeSat core
    neonStroke(g, "#ffffff", 4, 14);
    g.fillStyle = "#0c1e36";
    g.fillRect(-38, -38, 76, 76); g.strokeRect(-38, -38, 76, 76);
    // Lens + antenna
    neonStroke(g, P.accent2, 3, 10);
    g.beginPath(); g.arc(0, 0, 16, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(0, -38); g.lineTo(0, -76); g.stroke();
    g.fillStyle = "#ff55dc"; g.beginPath(); g.arc(0, -78, 7, 0, Math.PI * 2); g.fill();
    g.restore();
  } else if (id === "Habilidades") {
    // Layered neon hex-tech constellation
    const hex = (hx, hy, r, col) => {
      neonStroke(g, col, 3.5, 12);
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        const px = hx + Math.cos(a) * r, py = hy + Math.sin(a) * r;
        i ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.closePath();
      g.fillStyle = "rgba(0, 229, 255, 0.08)";
      g.fill(); g.stroke();
    };
    hex(cx, cy, 52, P.accent);
    hex(cx - 88, cy - 34, 34, P.accent2);
    hex(cx + 88, cy - 34, 34, P.accent2);
    hex(cx - 88, cy + 54, 34, "#ff55dc");
    hex(cx + 88, cy + 54, 34, "#ff55dc");
    g.fillStyle = P.accent; g.shadowBlur = 12;
    g.font = "bold 34px Menlo, Consolas, monospace";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("</>", cx, cy + 2);
  } else if (id === "Docencia") {
    // Open illuminated grimoire / lecture book + radiant rays
    neonStroke(g, P.accent, 4.5, 14);
    g.fillStyle = "rgba(255, 230, 128, 0.1)";
    // Left page
    g.beginPath();
    g.moveTo(cx, cy + 62);
    g.quadraticCurveTo(cx - 64, cy + 38, cx - 126, cy + 56);
    g.lineTo(cx - 114, cy - 48);
    g.quadraticCurveTo(cx - 56, cy - 64, cx, cy - 38);
    g.closePath(); g.fill(); g.stroke();
    // Right page
    g.beginPath();
    g.moveTo(cx, cy + 62);
    g.quadraticCurveTo(cx + 64, cy + 38, cx + 126, cy + 56);
    g.lineTo(cx + 114, cy - 48);
    g.quadraticCurveTo(cx + 56, cy - 64, cx, cy - 38);
    g.closePath(); g.fill(); g.stroke();
    // Radiant beams above open book
    neonStroke(g, P.accent2, 3.5, 14);
    for (let i = -2; i <= 2; i++) {
      g.beginPath();
      g.moveTo(cx + i * 18, cy - 62);
      g.lineTo(cx + i * 36, cy - 110 + Math.abs(i) * 10);
      g.stroke();
    }
  } else if (id === "Tesis Magíster") {
    // Interlocked Parsons code-puzzle blocks
    const blocks = [
      { bx: -115, by: -82, bw: 185, col: P.accent, lbl: "def solve(cs1):" },
      { bx: -85,  by: -26, bw: 205, col: P.accent2, lbl: "  scaffold(blocks)" },
      { bx: -85,  by: 30,  bw: 190, col: "#00e5ff", lbl: "  return mastery" },
    ];
    blocks.forEach((b) => {
      neonStroke(g, b.col, 3.5, 12);
      g.fillStyle = "rgba(18, 6, 40, 0.85)";
      g.beginPath(); g.roundRect(cx + b.bx, cy + b.by, b.bw, 42, 10); g.fill(); g.stroke();
      g.shadowBlur = 0; g.fillStyle = b.col;
      g.font = "bold 20px Menlo, Consolas, monospace";
      g.textAlign = "left"; g.textBaseline = "middle";
      g.fillText(b.lbl, cx + b.bx + 14, cy + b.by + 21);
    });
  } else if (id === "Educación") {
    // Stylized neon graduation cap + radiant crest
    neonStroke(g, P.accent, 4.5, 16);
    g.fillStyle = "rgba(255, 230, 128, 0.12)";
    g.beginPath();
    g.moveTo(cx, cy - 82);
    g.lineTo(cx + 132, cy - 26);
    g.lineTo(cx, cy + 28);
    g.lineTo(cx - 132, cy - 26);
    g.closePath(); g.fill(); g.stroke();

    neonStroke(g, P.accent2, 4, 14);
    g.beginPath();
    g.moveTo(cx - 72, cy + 4);
    g.lineTo(cx - 72, cy + 62);
    g.quadraticCurveTo(cx, cy + 96, cx + 72, cy + 62);
    g.lineTo(cx + 72, cy + 4);
    g.stroke();

    // Tassel
    neonStroke(g, "#00e5ff", 3.5, 12);
    g.beginPath(); g.moveTo(cx + 104, cy - 14); g.lineTo(cx + 114, cy + 66); g.stroke();
    g.fillStyle = "#00e5ff"; g.beginPath(); g.arc(cx + 114, cy + 72, 9, 0, Math.PI * 2); g.fill();
  } else if (id === "AWS SAA") {
    // Crowned cloud-shield badge + certification star
    neonStroke(g, P.accent, 5, 16);
    g.fillStyle = "rgba(255, 230, 128, 0.1)";
    g.beginPath();
    g.moveTo(cx, cy - 98);
    g.lineTo(cx + 96, cy - 60);
    g.lineTo(cx + 82, cy + 36);
    g.quadraticCurveTo(cx, cy + 106, cx, cy + 106);
    g.quadraticCurveTo(cx, cy + 106, cx - 82, cy + 36);
    g.lineTo(cx - 96, cy - 60);
    g.closePath(); g.fill(); g.stroke();

    g.fillStyle = P.accent2; g.shadowColor = P.accent2; g.shadowBlur = 16;
    g.font = "bold 46px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("AWS", cx, cy - 8);
    g.fillStyle = P.accent; g.font = "bold 24px Menlo, Consolas, monospace";
    g.fillText("★ SAA-C03 ★", cx, cy + 38);
  } else if (id === "ITiCSE 2024") {
    // ACM publication scroll + citation graph
    neonStroke(g, P.accent, 4, 14);
    g.fillStyle = "rgba(255, 230, 128, 0.08)";
    g.beginPath(); g.roundRect(cx - 88, cy - 92, 176, 184, 12); g.fill(); g.stroke();
    neonStroke(g, P.accent2, 3, 10);
    for (let i = 0; i < 5; i++) {
      const ly = cy - 48 + i * 28;
      g.beginPath(); g.moveTo(cx - 56, ly); g.lineTo(cx + (i === 4 ? 18 : 56), ly); g.stroke();
    }
    g.fillStyle = "#00e5ff"; g.shadowColor = "#00e5ff"; g.shadowBlur = 12;
    g.font = "bold 24px Menlo, Consolas, monospace"; g.textAlign = "center";
    g.fillText("ACM // 2024", cx, cy + 72);
  } else if (id === "Galería 3D") {
    // Faceted wireframe octahedron + orbital rings
    neonStroke(g, P.accent2, 3.5, 14);
    g.beginPath(); g.ellipse(cx, cy, 138, 42, -0.25, 0, Math.PI * 2); g.stroke();
    neonStroke(g, P.accent, 4, 16);
    const pts = [[0, -96], [86, 0], [0, 96], [-86, 0]];
    g.beginPath();
    pts.forEach(([px, py], i) => (i ? g.lineTo(cx + px, cy + py) : g.moveTo(cx + px, cy + py)));
    g.closePath();
    g.fillStyle = "rgba(255, 63, 216, 0.14)";
    g.fill(); g.stroke();
    g.beginPath();
    g.moveTo(cx, cy - 96); g.lineTo(cx + 24, cy + 12); g.lineTo(cx, cy + 96);
    g.moveTo(cx - 86, cy); g.lineTo(cx + 24, cy + 12); g.lineTo(cx + 86, cy);
    g.stroke();
  } else {
    // Contacto: neon broadcast dish + signal arcs
    neonStroke(g, P.accent2, 4.5, 16);
    for (let i = 1; i <= 3; i++) {
      g.beginPath();
      g.arc(cx, cy - 10, 32 * i, -Math.PI * 0.82, -Math.PI * 0.18);
      g.stroke();
    }
    neonStroke(g, P.accent, 4.5, 14);
    g.beginPath(); g.arc(cx, cy - 10, 14, 0, Math.PI * 2); g.fillStyle = P.accent; g.fill();
    g.beginPath();
    g.moveTo(cx, cy + 4); g.lineTo(cx - 46, cy + 88); g.lineTo(cx + 46, cy + 88); g.closePath();
    g.stroke();
  }
  g.restore();
}

export function cardTexture(c, curLang, index = 0, total = 12) {
  const P = PALETTES[c.style] || PALETTES.creative;
  const loc = c[curLang] || c.es;
  const themeLabel = (UI[curLang] || UI.es).themeLabels[c.style] || c.style.toUpperCase();
  const W = 630, H = 880;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d");

  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

  // 1. Outer obsidian card body + metallic neon gradient border
  rr(0, 0, W, H, 34);
  const borderGrad = g.createLinearGradient(0, 0, W, H);
  borderGrad.addColorStop(0, P.borderA);
  borderGrad.addColorStop(0.5, "#b967ff");
  borderGrad.addColorStop(1, P.borderB);
  g.fillStyle = borderGrad;
  g.fill();

  rr(12, 12, W - 24, H - 24, 24);
  const bodyGrad = g.createLinearGradient(0, 0, 0, H);
  bodyGrad.addColorStop(0, P.bgTop);
  bodyGrad.addColorStop(1, P.bgBot);
  g.fillStyle = bodyGrad;
  g.fill();

  // Inner hairline frame
  rr(22, 22, W - 44, H - 44, 18);
  g.strokeStyle = "rgba(255, 255, 255, 0.16)";
  g.lineWidth = 2;
  g.stroke();

  // 2. Top Header Bar: Title + Rank/Suit Badge
  rr(36, 36, W - 72, 68, 14);
  g.fillStyle = P.panel; g.fill();
  g.strokeStyle = P.borderA; g.lineWidth = 2.5; g.stroke();

  g.textBaseline = "middle"; g.textAlign = "left";
  let titlePx = 36;
  do {
    g.font = `800 ${titlePx}px ${P.fontTitle}`;
    titlePx -= 2;
  } while (g.measureText(loc.title).width > W - 210 && titlePx > 20);
  g.fillStyle = P.ink;
  g.fillText(loc.title, 54, 71);

  // Rank + Suit pill on right of header
  rr(W - 144, 48, 94, 44, 22);
  g.fillStyle = "rgba(255, 255, 255, 0.08)"; g.fill();
  g.strokeStyle = P.accent; g.lineWidth = 2.5; g.stroke();
  g.fillStyle = P.accent;
  g.font = `800 26px ${P.fontMono}`;
  g.textAlign = "center";
  g.fillText(`${c.rank}${c.suit}`, W - 97, 71);
  g.textAlign = "left";

  // 3. Custom Vector Art Window
  const ax = 38, ay = 118, aw = W - 76, ah = 368;
  g.save();
  rr(ax, ay, aw, ah, 14);
  g.clip();
  drawArtBackdrop(g, ax, ay, aw, ah, P);
  drawEmblem(g, c.es.title, ax, ay, aw, ah, P);
  g.restore();
  rr(ax, ay, aw, ah, 14);
  g.strokeStyle = P.borderB; g.lineWidth = 3; g.stroke();

  // 4. Subtitle Pill (Role / Years)
  rr(36, 502, W - 72, 54, 12);
  g.fillStyle = P.panel; g.fill();
  g.strokeStyle = "rgba(255,255,255,0.2)"; g.lineWidth = 2; g.stroke();

  g.fillStyle = P.subInk;
  g.textBaseline = "middle";
  let subPx = 24;
  do {
    g.font = `700 ${subPx}px ${P.fontBody}`;
    subPx -= 1;
  } while (g.measureText(loc.sub).width > W - 110 && subPx > 16);
  g.fillText(loc.sub, 54, 530);

  // 5. High-Contrast Description Box
  rr(36, 570, W - 72, 224, 14);
  g.fillStyle = P.panel; g.fill();
  g.strokeStyle = P.borderA; g.lineWidth = 2; g.stroke();

  g.fillStyle = P.ink;
  g.textBaseline = "alphabetic";
  let bodyPx = 29, wrapped = [], lineH = 38;
  for (; bodyPx >= 18; bodyPx -= 1) {
    g.font = `500 ${bodyPx}px ${P.fontBody}`;
    lineH = Math.round(bodyPx * 1.34);
    wrapped = measureWrap(g, loc.body, W - 114);
    if (wrapped.length * lineH <= 186) break;
  }
  const blockH = wrapped.length * lineH;
  const startY = 570 + (224 - blockH) / 2 + bodyPx * 0.85;
  wrapped.forEach((l, idx) => g.fillText(l, 56, startY + idx * lineH));

  // 6. Sleek Holofoil Footer Bar
  const footY = H - 56;
  const lineGrad = g.createLinearGradient(40, footY - 20, W - 40, footY - 20);
  lineGrad.addColorStop(0, P.borderA);
  lineGrad.addColorStop(1, P.borderB);
  g.fillStyle = lineGrad;
  g.fillRect(40, footY - 22, W - 80, 3);

  g.font = `700 20px ${P.fontMono}`;
  g.textBaseline = "middle";
  g.fillStyle = P.accent2;
  g.textAlign = "left";
  g.fillText(`${themeLabel}  //  ${P.tag}`, 44, footY + 4);
  g.fillStyle = P.accent;
  g.textAlign = "right";
  g.fillText(`${String(index + 1).padStart(2, "0")}/${String(total).padStart(2, "0")}`, W - 44, footY + 4);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
