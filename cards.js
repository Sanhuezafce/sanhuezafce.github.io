import * as THREE from "three";
import { UI } from "./cv-data.js";
import { FELIPE_ASCII } from "./ascii-portrait.js";

function wrap(ctx, text, x, y, maxW, lh, maxLines = 10) {
  let line = "", lines = 0;
  for (const word of text.split(" ")) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y); y += lh; lines++; line = word;
      if (lines >= maxLines) return y;
    } else line = test;
  }
  if (line && lines < maxLines) { ctx.fillText(line, x, y); y += lh; }
  return y;
}

function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Restrained physical-material colorways that contrast calmly against the neon world
const PALETTES = {
  programming: {
    accent: "#0d6b78",
    accentDark: "#084852",
    led: "#29d8e8",
    ink: "#15232b",
    subInk: "#284c57",
    paper: "#f5f2ea",
    shellTop: "#ebe6da",
    shellBot: "#d9d2c2",
    tagES: "SYS // TV",
    tagEN: "SYS // TV",
  },
  academic: {
    accent: "#7c2d42",
    accentDark: "#531b2b",
    led: "#e8b84b",
    ink: "#23191e",
    subInk: "#662839",
    paper: "#f7f3e8",
    shellTop: "#ede7da",
    shellBot: "#dcd3c1",
    tagES: "DOC // LIBRO",
    tagEN: "DOC // BOOK",
  },
  creative: {
    accent: "#483578",
    accentDark: "#2e2052",
    led: "#df5da3",
    ink: "#1c1829",
    subInk: "#4a3875",
    paper: "#f5f1eb",
    shellTop: "#eae5dc",
    shellBot: "#d8d0c5",
    tagES: "IO // PERFIL",
    tagEN: "IO // PROFILE",
  },
};

function drawArt(g, c, pal, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2;
  const id = c.es.title;

  g.save();
  rrect(g, x, y, w, h, 10);
  g.clip();

  // Warm recessed matte inset window (clean technical schematic feel)
  g.fillStyle = pal.paper;
  g.fillRect(x, y, w, h);

  // Very faint technical blueprint dot/grid
  g.strokeStyle = "rgba(25, 32, 42, 0.065)";
  g.lineWidth = 1;
  for (let gx = x + 20; gx < x + w; gx += 22) {
    g.beginPath(); g.moveTo(gx, y); g.lineTo(gx, y + h); g.stroke();
  }
  for (let gy = y + 20; gy < y + h; gy += 22) {
    g.beginPath(); g.moveTo(x, gy); g.lineTo(x + w, gy); g.stroke();
  }

  g.lineCap = "round";
  g.lineJoin = "round";

  if (id === "Perfil") {
    // Crisp dark-ink ASCII portrait on matte warm ivory — maximum readability
    g.fillStyle = "#191c26";
    g.fillRect(x, y, w, h);
    const rows = FELIPE_ASCII.length;
    const cols = FELIPE_ASCII[0].length;
    const fontPx = Math.floor(Math.min((w - 18) / (cols * 0.6), (h - 14) / rows));
    const lineH = fontPx;
    const startY = y + (h - rows * lineH) / 2 + fontPx * 0.72;
    g.font = `bold ${fontPx}px Menlo, Consolas, monospace`;
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    for (let r = 0; r < rows; r++) {
      const t = r / Math.max(rows - 1, 1);
      // Warm ivory-to-soft-amber monochrome terminal tint
      const R = Math.round(238 - 18 * t);
      const G = Math.round(232 - 36 * t);
      const B = Math.round(216 - 52 * t);
      g.fillStyle = `rgb(${R}, ${G}, ${B})`;
      g.fillText(FELIPE_ASCII[r], cx, startY + r * lineH);
    }
    g.textAlign = "left";
  } else if (id === "Frust") {
    // Cloud + FinOps telemetry curve
    g.strokeStyle = pal.accent;
    g.lineWidth = 4.5;
    g.beginPath();
    g.arc(cx - 38, cy - 2, 22, Math.PI * 0.5, Math.PI * 1.5);
    g.arc(cx - 12, cy - 24, 28, Math.PI * 1.05, Math.PI * 1.9);
    g.arc(cx + 28, cy - 12, 24, Math.PI * 1.25, Math.PI * 0.5);
    g.closePath();
    g.fillStyle = "rgba(13, 107, 120, 0.11)";
    g.fill();
    g.stroke();

    g.strokeStyle = "#b85d19";
    g.lineWidth = 3.5;
    g.beginPath();
    g.moveTo(x + 36, y + h - 22);
    g.lineTo(x + 115, y + h - 38);
    g.lineTo(x + 190, y + h - 30);
    g.lineTo(x + 265, y + h - 62);
    g.lineTo(x + w - 36, y + h - 78);
    g.stroke();
    [[115, -38], [190, -30], [265, -62], [w - 36, -78]].forEach(([px, dy]) => {
      g.fillStyle = pal.ink;
      g.beginPath(); g.arc(x + px, y + h + dy, 4.5, 0, Math.PI * 2); g.fill();
    });
  } else if (id === "FONIS & IMFD") {
    // Time-series graph + confidence band
    g.strokeStyle = "rgba(21, 35, 43, 0.25)";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x + 32, y + 20); g.lineTo(x + 32, y + h - 22); g.lineTo(x + w - 26, y + h - 22);
    g.stroke();

    g.fillStyle = "rgba(13, 107, 120, 0.14)";
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const px = x + 38 + t * (w - 72);
      const py = cy + Math.sin(t * Math.PI * 3.2) * 26 - t * 14 - 14;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    for (let i = 40; i >= 0; i--) {
      const t = i / 40;
      const px = x + 38 + t * (w - 72);
      const py = cy + Math.sin(t * Math.PI * 3.2) * 26 - t * 14 + 14;
      g.lineTo(px, py);
    }
    g.closePath();
    g.fill();

    g.strokeStyle = pal.accent;
    g.lineWidth = 4;
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const px = x + 38 + t * (w - 72);
      const py = cy + Math.sin(t * Math.PI * 3.2) * 26 - t * 14;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
  } else if (id === "Lab. SPEL") {
    // SUCHAI CubeSat schematic
    g.save();
    g.translate(cx, cy + 4);
    g.rotate(-0.34);

    g.strokeStyle = pal.accent;
    g.fillStyle = "rgba(13, 107, 120, 0.13)";
    g.lineWidth = 3;
    g.fillRect(-108, -18, 72, 36); g.strokeRect(-108, -18, 72, 36);
    g.fillRect(36, -18, 72, 36); g.strokeRect(36, -18, 72, 36);
    for (let k = 1; k <= 2; k++) {
      g.beginPath(); g.moveTo(-108 + k * 24, -18); g.lineTo(-108 + k * 24, 18); g.stroke();
      g.beginPath(); g.moveTo(36 + k * 24, -18); g.lineTo(36 + k * 24, 18); g.stroke();
    }

    g.fillStyle = pal.ink;
    g.strokeStyle = pal.ink;
    g.lineWidth = 3.5;
    g.fillRect(-26, -26, 52, 52);
    g.strokeRect(-26, -26, 52, 52);

    g.fillStyle = "#e8b84b";
    g.beginPath(); g.arc(0, 0, 10, 0, Math.PI * 2); g.fill();
    g.strokeStyle = pal.accent;
    g.beginPath(); g.moveTo(0, -26); g.lineTo(0, -50); g.stroke();
    g.fillStyle = pal.accent;
    g.beginPath(); g.arc(0, -54, 5, 0, Math.PI * 2); g.fill();
    g.restore();
  } else if (id === "Habilidades") {
    // Hex cluster
    const hex = (hx, hy, rad, stroke, fill) => {
      g.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3 - Math.PI / 6;
        const px = hx + Math.cos(a) * rad, py = hy + Math.sin(a) * rad;
        if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.closePath();
      g.fillStyle = fill; g.fill();
      g.strokeStyle = stroke; g.lineWidth = 3; g.stroke();
    };
    hex(cx - 56, cy - 22, 26, pal.accent, "rgba(13, 107, 120, 0.12)");
    hex(cx + 56, cy - 22, 26, pal.ink, "rgba(21, 35, 43, 0.08)");
    hex(cx - 56, cy + 28, 26, pal.ink, "rgba(21, 35, 43, 0.08)");
    hex(cx + 56, cy + 28, 26, pal.accent, "rgba(13, 107, 120, 0.12)");
    hex(cx, cy + 2, 34, pal.ink, "#ebe6da");
    g.fillStyle = pal.ink;
    g.font = "bold 24px monospace";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("</>", cx, cy + 3);
    g.textAlign = "left";
    g.textBaseline = "alphabetic";
  } else if (id === "Docencia") {
    // Open book schematic
    g.strokeStyle = pal.accent;
    g.fillStyle = "rgba(124, 45, 66, 0.08)";
    g.lineWidth = 3.5;
    g.beginPath();
    g.moveTo(cx, cy + 36);
    g.quadraticCurveTo(cx - 48, cy + 22, cx - 92, cy + 32);
    g.lineTo(cx - 92, cy - 34);
    g.quadraticCurveTo(cx - 48, cy - 46, cx, cy - 28);
    g.quadraticCurveTo(cx + 48, cy - 46, cx + 92, cy - 34);
    g.lineTo(cx + 92, cy + 32);
    g.quadraticCurveTo(cx + 48, cy + 22, cx, cy + 36);
    g.fill(); g.stroke();
    g.beginPath(); g.moveTo(cx, cy - 28); g.lineTo(cx, cy + 36); g.stroke();
    g.strokeStyle = "rgba(35, 25, 30, 0.45)";
    g.lineWidth = 2.5;
    for (let k = -1; k <= 1; k++) {
      g.beginPath(); g.moveTo(cx - 72, cy + k * 16); g.lineTo(cx - 18, cy + k * 16 - 4); g.stroke();
      g.beginPath(); g.moveTo(cx + 18, cy + k * 16 - 4); g.lineTo(cx + 72, cy + k * 16); g.stroke();
    }
  } else if (id === "Tesis Magíster") {
    // Parsons code blocks
    const blocks = [
      { dx: -92, dy: -46, bw: 162, col: pal.accent, txt: "def solve(n):" },
      { dx: -68, dy: -12, bw: 166, col: pal.ink, txt: "  for i in range(n):" },
      { dx: -44, dy: 22, bw: 158, col: "#9a6c16", txt: "    acc += step(i)" },
    ];
    blocks.forEach((b) => {
      rrect(g, cx + b.dx, cy + b.dy, b.bw, 26, 5);
      g.fillStyle = "rgba(255, 255, 255, 0.8)";
      g.fill();
      g.strokeStyle = b.col;
      g.lineWidth = 2.5;
      g.stroke();
      g.fillStyle = b.col;
      g.font = "bold 12px monospace";
      g.fillText(b.txt, cx + b.dx + 10, cy + b.dy + 17);
    });
  } else if (id === "Educación") {
    // Mortarboard crest
    g.strokeStyle = pal.accent;
    g.fillStyle = "rgba(124, 45, 66, 0.12)";
    g.lineWidth = 3.5;
    g.beginPath();
    g.moveTo(cx, cy - 42);
    g.lineTo(cx + 88, cy - 8);
    g.lineTo(cx, cy + 22);
    g.lineTo(cx - 88, cy - 8);
    g.closePath();
    g.fill(); g.stroke();

    g.strokeStyle = pal.ink;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(cx - 50, cy + 6);
    g.lineTo(cx - 50, cy + 36);
    g.quadraticCurveTo(cx, cy + 54, cx + 50, cy + 36);
    g.lineTo(cx + 50, cy + 6);
    g.stroke();
    g.strokeStyle = "#b07d18";
    g.beginPath(); g.moveTo(cx + 76, cy - 4); g.lineTo(cx + 76, cy + 36); g.stroke();
    g.fillStyle = "#b07d18";
    g.beginPath(); g.arc(cx + 76, cy + 40, 6, 0, Math.PI * 2); g.fill();
  } else if (id === "AWS SAA") {
    // Brass & charcoal certification shield
    g.strokeStyle = "#9e6f14";
    g.fillStyle = "rgba(180, 128, 24, 0.12)";
    g.lineWidth = 3.5;
    g.beginPath();
    g.moveTo(cx, cy - 52);
    g.lineTo(cx + 54, cy - 30);
    g.lineTo(cx + 46, cy + 22);
    g.quadraticCurveTo(cx, cy + 58, cx, cy + 58);
    g.quadraticCurveTo(cx, cy + 58, cx - 46, cy + 22);
    g.lineTo(cx - 54, cy - 30);
    g.closePath();
    g.fill(); g.stroke();
    g.fillStyle = pal.ink;
    g.font = "bold 28px monospace";
    g.textAlign = "center";
    g.fillText("AWS", cx, cy + 4);
    g.fillStyle = pal.accent;
    g.font = "bold 13px monospace";
    g.fillText("SAA-C03", cx, cy + 26);
    g.textAlign = "left";
  } else if (id === "ITiCSE 2024") {
    // Publication scroll
    rrect(g, cx - 54, cy - 50, 108, 100, 6);
    g.fillStyle = "#fffdf8";
    g.fill();
    g.strokeStyle = pal.accent;
    g.lineWidth = 3;
    g.stroke();
    g.strokeStyle = pal.ink;
    g.lineWidth = 2.5;
    for (let k = 0; k < 4; k++) {
      g.beginPath();
      g.moveTo(cx - 34, cy - 26 + k * 15);
      g.lineTo(cx + (k === 3 ? 12 : 34), cy - 26 + k * 15);
      g.stroke();
    }
    g.fillStyle = pal.accent;
    g.font = "bold 12px monospace";
    g.textAlign = "center";
    g.fillText("ACM · ITiCSE", cx, cy + 38);
    g.textAlign = "left";
  } else if (id === "Galería 3D") {
    // Wireframe octahedron
    const top = [cx, cy - 50], bot = [cx, cy + 50];
    const left = [cx - 56, cy], right = [cx + 56, cy];
    const mid = [cx + 12, cy + 16];
    g.fillStyle = "rgba(72, 53, 120, 0.12)";
    g.beginPath(); g.moveTo(...top); g.lineTo(...right); g.lineTo(...bot); g.lineTo(...left); g.closePath(); g.fill();
    g.strokeStyle = pal.accent;
    g.lineWidth = 3;
    [[top, left], [top, right], [bot, left], [bot, right], [left, right], [top, mid], [bot, mid], [left, mid], [right, mid]].forEach(([a, b]) => {
      g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
    });
  } else {
    // Contacto: signal dish
    g.strokeStyle = pal.accent;
    g.lineWidth = 3;
    [22, 40, 58].forEach((r) => {
      g.beginPath();
      g.arc(cx, cy + 16, r, Math.PI * 1.18, Math.PI * 1.82);
      g.stroke();
    });
    g.strokeStyle = pal.ink;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(cx, cy + 16); g.lineTo(cx - 24, cy + 48); g.lineTo(cx + 24, cy + 48); g.closePath();
    g.stroke();
    g.fillStyle = pal.accent;
    g.beginPath(); g.arc(cx, cy + 16, 7, 0, Math.PI * 2); g.fill();
  }

  g.restore();

  // Recessed bevel border around emblem window
  rrect(g, x, y, w, h, 10);
  g.strokeStyle = "rgba(25, 28, 36, 0.28)";
  g.lineWidth = 2.5;
  g.stroke();
}

export function cardTexture(c, curLang, index = 0, total = 12) {
  const W = 512, H = 720;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  const d = c[curLang];
  const pal = PALETTES[c.style] || PALETTES.creative;

  // 1. Matte ceramic/ivory molded cartridge body
  const shellGrad = g.createLinearGradient(0, 0, 0, H);
  shellGrad.addColorStop(0, pal.shellTop);
  shellGrad.addColorStop(0.84, pal.shellBot);
  shellGrad.addColorStop(1, "#c7bfb0");
  rrect(g, 8, 8, W - 16, H - 16, 26);
  g.fillStyle = shellGrad;
  g.fill();

  // Subtle physical chamfer outline (no neon glow!)
  g.strokeStyle = "rgba(255, 255, 255, 0.72)";
  g.lineWidth = 3;
  g.stroke();
  rrect(g, 5, 5, W - 10, H - 10, 29);
  g.strokeStyle = "#222630";
  g.lineWidth = 5;
  g.stroke();

  // 2. Top grip grooves (classic physical cartridge detail)
  for (let i = 0; i < 3; i++) {
    g.fillStyle = "rgba(30, 34, 42, 0.16)";
    rrect(g, 40, 24 + i * 11, W - 80, 5, 3);
    g.fill();
  }

  // 3. Recessed printed cartridge label plate
  const lx = 26, ly = 64, lw = W - 52, lh = H - 166;
  rrect(g, lx, ly, lw, lh, 14);
  g.fillStyle = "#faf7f0";
  g.fill();
  g.strokeStyle = "rgba(25, 30, 40, 0.22)";
  g.lineWidth = 2;
  g.stroke();

  // Solid color-coded top header bar on the label
  g.save();
  rrect(g, lx, ly, lw, lh, 14);
  g.clip();
  g.fillStyle = pal.accent;
  g.fillRect(lx, ly, lw, 68);
  g.restore();

  // Tiny recessed status LED + crisp cartridge title
  g.fillStyle = pal.led;
  g.beginPath();
  g.arc(lx + 24, ly + 34, 6.5, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "rgba(0, 0, 0, 0.35)";
  g.lineWidth = 1.5;
  g.stroke();

  let titleSize = 31;
  do {
    g.font = `800 ${titleSize}px system-ui, -apple-system, sans-serif`;
    titleSize -= 1;
  } while (g.measureText(d.title).width > lw - 135 && titleSize > 18);
  g.fillStyle = "#faf8f2";
  g.fillText(d.title, lx + 42, ly + 45);

  // Serial badge on right of header bar
  const serial = `CH·${String(index + 1).padStart(2, "0")}`;
  rrect(g, lx + lw - 88, ly + 16, 72, 34, 7);
  g.fillStyle = pal.accentDark;
  g.fill();
  g.fillStyle = "#f5efe2";
  g.font = "bold 16px monospace";
  g.textAlign = "center";
  g.fillText(serial, lx + lw - 52, ly + 39);
  g.textAlign = "left";

  // 4. Emblem schematic window
  drawArt(g, c, pal, lx + 16, ly + 82, lw - 32, 184);

  // 5. Subtitle strip
  rrect(g, lx + 16, ly + 280, lw - 32, 38, 7);
  g.fillStyle = "rgba(25, 32, 42, 0.06)";
  g.fill();
  g.fillStyle = pal.subInk;
  let subSize = 18;
  do {
    g.font = `700 ${subSize}px system-ui, -apple-system, sans-serif`;
    subSize -= 1;
  } while (g.measureText(d.sub).width > lw - 54 && subSize > 13);
  g.fillText(d.sub, lx + 28, ly + 305);

  // 6. Clean charcoal description copy on warm ivory
  g.fillStyle = pal.ink;
  g.font = "500 22px system-ui, -apple-system, sans-serif";
  wrap(g, d.body, lx + 22, ly + 350, lw - 44, 30, 5);

  // Footer metadata line inside label
  g.fillStyle = "rgba(25, 32, 42, 0.55)";
  g.font = "bold 13px monospace";
  const tag = curLang === "es" ? pal.tagES : pal.tagEN;
  g.fillText(tag, lx + 20, ly + lh - 14);
  g.textAlign = "right";
  g.fillText(`${c.rank}${c.suit} · ${String(index + 1).padStart(2, "0")}/${total}`, lx + lw - 20, ly + lh - 14);
  g.textAlign = "left";

  // 7. Bottom PCB Edge-Connector Pins (unmistakable plug-in data chip!)
  const pcbX = 56, pcbY = H - 84, pcbW = W - 112, pcbH = 66;
  // Dark PCB lip
  rrect(g, pcbX, pcbY, pcbW, pcbH, 8);
  g.fillStyle = "#1c2824";
  g.fill();
  g.strokeStyle = "#0e1513";
  g.lineWidth = 3;
  g.stroke();

  // 14 metallic gold contact pins
  const pins = 14;
  const padX = 16;
  const step = (pcbW - padX * 2) / pins;
  for (let p = 0; p < pins; p++) {
    const px = pcbX + padX + p * step + 3;
    const pw = step - 6;
    const pinGrad = g.createLinearGradient(px, pcbY + 10, px, pcbY + pcbH - 6);
    pinGrad.addColorStop(0, "#f2d680");
    pinGrad.addColorStop(0.55, "#c99832");
    pinGrad.addColorStop(1, "#8d6418");
    rrect(g, px, pcbY + 10, pw, pcbH - 16, 3);
    g.fillStyle = pinGrad;
    g.fill();
  }

  // Insertion notches on left & right of cartridge bottom
  g.fillStyle = "#14161e";
  rrect(g, 18, H - 72, 24, 44, 5); g.fill();
  rrect(g, W - 42, H - 72, 24, 44, 5); g.fill();

  // Subtle corner alignment rivets
  [[26, 46], [W - 26, 46]].forEach(([rx, ry]) => {
    g.fillStyle = "rgba(30, 34, 42, 0.25)";
    g.beginPath(); g.arc(rx, ry, 4.5, 0, Math.PI * 2); g.fill();
  });

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
