import * as THREE from "three";
import { FELIPE_ASCII } from "./ascii-portrait.js";

function wrap(ctx, text, x, y, maxW, lh, maxLines = 10) {
  let lines = 0;
  for (const para of String(text).split("\n")) {
    let line = "";
    for (const word of para.split(" ")) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, y); y += lh; lines++; line = word;
        if (lines >= maxLines) return y;
      } else line = test;
    }
    if (line && lines < maxLines) {
      ctx.fillText(line, x, y); y += lh; lines++;
      if (lines >= maxLines) return y;
    }
  }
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

// Matte-black carbon chip colorways with distinct section contrast + subtle ambient backlight
const PALETTES = {
  programming: {
    accent: "#0d5568",
    accent2: "#187a90",
    accentLine: "#5be4fa",
    rim: "rgba(91, 228, 250, 0.42)",
    glow: "rgba(56, 214, 240, 0.16)",
    led: "#5be4fa",
    ink: "#e4eef4",
    subInk: "#7ee8fa",
    windowBg: "#0b141c",
    shellTop: "#222936",
    shellBot: "#12161e",
    tagES: "SYS // TV",
    tagEN: "SYS // TV",
  },
  academic: {
    accent: "#6e293d",
    accent2: "#983e4e",
    accentLine: "#f4cb66",
    rim: "rgba(244, 203, 102, 0.44)",
    glow: "rgba(244, 203, 102, 0.14)",
    led: "#f4cb66",
    ink: "#f2ece2",
    subInk: "#f4cb66",
    windowBg: "#171219",
    shellTop: "#26212c",
    shellBot: "#141219",
    tagES: "DOC // LIBRO",
    tagEN: "DOC // BOOK",
  },
  creative: {
    accent: "#482a78",
    accent2: "#6b3ba8",
    accentLine: "#e288f0",
    rim: "rgba(226, 136, 240, 0.42)",
    glow: "rgba(218, 120, 238, 0.15)",
    led: "#e288f0",
    ink: "#ece7f4",
    subInk: "#e4a4f2",
    windowBg: "#131121",
    shellTop: "#232034",
    shellBot: "#13121e",
    tagES: "IO // PERFIL",
    tagEN: "IO // PROFILE",
  },
  backstage: {
    accent: "#7a3b18",
    accent2: "#b86426",
    accentLine: "#f5b962",
    rim: "rgba(245, 185, 98, 0.58)",
    glow: "rgba(245, 185, 98, 0.22)",
    led: "#f5b962",
    ink: "#f6eee2",
    subInk: "#ffd48a",
    windowBg: "#1a1216",
    shellTop: "#2b1d20",
    shellBot: "#140d11",
    tagES: "4ª PARED // 180°",
    tagEN: "4TH WALL // 180°",
  },
};

function drawArt(g, c, pal, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2;
  const id = c.es.title;

  g.save();
  rrect(g, x, y, w, h, 10);
  g.clip();

  // Matte recessed dark schematic bay + subtle soft radial backlight so the emblem pops
  g.fillStyle = pal.windowBg;
  g.fillRect(x, y, w, h);
  const backGlow = g.createRadialGradient(cx, cy, 8, cx, cy, w * 0.56);
  backGlow.addColorStop(0, pal.glow);
  backGlow.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = backGlow;
  g.fillRect(x, y, w, h);

  // Subtle technical etched grid
  g.strokeStyle = "rgba(255, 255, 255, 0.045)";
  g.lineWidth = 1;
  for (let gx = x + 22; gx < x + w; gx += 24) {
    g.beginPath(); g.moveTo(gx, y); g.lineTo(gx, y + h); g.stroke();
  }
  for (let gy = y + 22; gy < y + h; gy += 24) {
    g.beginPath(); g.moveTo(x, gy); g.lineTo(x + w, gy); g.stroke();
  }

  g.lineCap = "round";
  g.lineJoin = "round";

  if (id === "Perfil") {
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
      g.fillStyle = `rgb(${Math.round(130 + 35 * (1 - t))}, ${Math.round(220 - 16 * t)}, ${Math.round(238 - 10 * t)})`;
      g.fillText(FELIPE_ASCII[r], cx, startY + r * lineH);
    }
    g.textAlign = "left";
  } else if (id === "Frust") {
    g.strokeStyle = pal.accentLine;
    g.lineWidth = 3.5;
    g.beginPath();
    g.arc(cx - 38, cy - 2, 22, Math.PI * 0.5, Math.PI * 1.5);
    g.arc(cx - 12, cy - 24, 28, Math.PI * 1.05, Math.PI * 1.9);
    g.arc(cx + 28, cy - 12, 24, Math.PI * 1.25, Math.PI * 0.5);
    g.closePath();
    g.fillStyle = "rgba(108, 218, 240, 0.08)";
    g.fill(); g.stroke();

    g.strokeStyle = "#e5c36e";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x + 36, y + h - 22);
    g.lineTo(x + 115, y + h - 38);
    g.lineTo(x + 190, y + h - 30);
    g.lineTo(x + 265, y + h - 62);
    g.lineTo(x + w - 36, y + h - 78);
    g.stroke();
    [[115, -38], [190, -30], [265, -62], [w - 36, -78]].forEach(([px, dy]) => {
      g.fillStyle = "#ffffff";
      g.beginPath(); g.arc(x + px, y + h + dy, 4, 0, Math.PI * 2); g.fill();
    });
  } else if (id === "FONIS & IMFD") {
    g.strokeStyle = "rgba(255, 255, 255, 0.2)";
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(x + 32, y + 20); g.lineTo(x + 32, y + h - 22); g.lineTo(x + w - 26, y + h - 22);
    g.stroke();

    g.fillStyle = "rgba(108, 218, 240, 0.1)";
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
    g.closePath(); g.fill();

    g.strokeStyle = pal.accentLine;
    g.lineWidth = 3.5;
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const px = x + 38 + t * (w - 72);
      const py = cy + Math.sin(t * Math.PI * 3.2) * 26 - t * 14;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
  } else if (id === "Lab. SPEL") {
    g.save();
    g.translate(cx, cy + 4);
    g.rotate(-0.34);
    g.strokeStyle = pal.accentLine;
    g.fillStyle = "rgba(108, 218, 240, 0.1)";
    g.lineWidth = 2.6;
    g.fillRect(-108, -18, 72, 36); g.strokeRect(-108, -18, 72, 36);
    g.fillRect(36, -18, 72, 36); g.strokeRect(36, -18, 72, 36);
    for (let k = 1; k <= 2; k++) {
      g.beginPath(); g.moveTo(-108 + k * 24, -18); g.lineTo(-108 + k * 24, 18); g.stroke();
      g.beginPath(); g.moveTo(36 + k * 24, -18); g.lineTo(36 + k * 24, 18); g.stroke();
    }
    g.fillStyle = "#222936";
    g.strokeStyle = "#dce6ef";
    g.lineWidth = 3;
    g.fillRect(-26, -26, 52, 52); g.strokeRect(-26, -26, 52, 52);
    g.fillStyle = "#e5c36e";
    g.beginPath(); g.arc(0, 0, 9, 0, Math.PI * 2); g.fill();
    g.strokeStyle = pal.accentLine;
    g.beginPath(); g.moveTo(0, -26); g.lineTo(0, -50); g.stroke();
    g.fillStyle = pal.accentLine;
    g.beginPath(); g.arc(0, -54, 4.5, 0, Math.PI * 2); g.fill();
    g.restore();
  } else if (id === "Habilidades") {
    const hex = (hx, hy, rad, stroke, fill) => {
      g.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3 - Math.PI / 6;
        const px = hx + Math.cos(a) * rad, py = hy + Math.sin(a) * rad;
        if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.closePath();
      g.fillStyle = fill; g.fill();
      g.strokeStyle = stroke; g.lineWidth = 2.6; g.stroke();
    };
    hex(cx - 56, cy - 22, 26, pal.accentLine, "rgba(108, 218, 240, 0.08)");
    hex(cx + 56, cy - 22, 26, "rgba(255,255,255,0.35)", "rgba(255,255,255,0.04)");
    hex(cx - 56, cy + 28, 26, "rgba(255,255,255,0.35)", "rgba(255,255,255,0.04)");
    hex(cx + 56, cy + 28, 26, pal.accentLine, "rgba(108, 218, 240, 0.08)");
    hex(cx, cy + 2, 34, "#e6eef5", "#18202b");
    g.fillStyle = "#e6eef5";
    g.font = "bold 24px monospace";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("</>", cx, cy + 3);
    g.textAlign = "left"; g.textBaseline = "alphabetic";
  } else if (id === "Docencia") {
    g.strokeStyle = pal.accentLine;
    g.fillStyle = "rgba(229, 195, 110, 0.08)";
    g.lineWidth = 3;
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
    g.strokeStyle = "rgba(235, 230, 220, 0.45)";
    g.lineWidth = 2;
    for (let k = -1; k <= 1; k++) {
      g.beginPath(); g.moveTo(cx - 72, cy + k * 16); g.lineTo(cx - 18, cy + k * 16 - 4); g.stroke();
      g.beginPath(); g.moveTo(cx + 18, cy + k * 16 - 4); g.lineTo(cx + 72, cy + k * 16); g.stroke();
    }
  } else if (id === "Tesis Magíster") {
    const blocks = [
      { dx: -92, dy: -46, bw: 162, col: pal.accentLine, txt: "def solve(n):" },
      { dx: -68, dy: -12, bw: 166, col: "#dde7ee", txt: "  for i in range(n):" },
      { dx: -44, dy: 22, bw: 158, col: "#6cdaf0", txt: "    acc += step(i)" },
    ];
    blocks.forEach((b) => {
      rrect(g, cx + b.dx, cy + b.dy, b.bw, 26, 5);
      g.fillStyle = "rgba(255, 255, 255, 0.05)";
      g.fill();
      g.strokeStyle = b.col; g.lineWidth = 2; g.stroke();
      g.fillStyle = b.col; g.font = "bold 12px monospace";
      g.fillText(b.txt, cx + b.dx + 10, cy + b.dy + 17);
    });
  } else if (id === "Educación") {
    g.strokeStyle = pal.accentLine;
    g.fillStyle = "rgba(229, 195, 110, 0.1)";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(cx, cy - 42); g.lineTo(cx + 88, cy - 8); g.lineTo(cx, cy + 22); g.lineTo(cx - 88, cy - 8);
    g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "#ebe6dc"; g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(cx - 50, cy + 6); g.lineTo(cx - 50, cy + 36);
    g.quadraticCurveTo(cx, cy + 54, cx + 50, cy + 36); g.lineTo(cx + 50, cy + 6);
    g.stroke();
    g.strokeStyle = pal.accentLine;
    g.beginPath(); g.moveTo(cx + 76, cy - 4); g.lineTo(cx + 76, cy + 36); g.stroke();
    g.fillStyle = pal.accentLine;
    g.beginPath(); g.arc(cx + 76, cy + 40, 5.5, 0, Math.PI * 2); g.fill();
  } else if (id === "AWS SAA") {
    g.strokeStyle = pal.accentLine;
    g.fillStyle = "rgba(229, 195, 110, 0.09)";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(cx, cy - 52); g.lineTo(cx + 54, cy - 30); g.lineTo(cx + 46, cy + 22);
    g.quadraticCurveTo(cx, cy + 58, cx, cy + 58);
    g.quadraticCurveTo(cx, cy + 58, cx - 46, cy + 22);
    g.lineTo(cx - 54, cy - 30); g.closePath();
    g.fill(); g.stroke();
    g.fillStyle = "#f2eee6"; g.font = "bold 28px monospace"; g.textAlign = "center";
    g.fillText("AWS", cx, cy + 4);
    g.fillStyle = pal.accentLine; g.font = "bold 13px monospace";
    g.fillText("SAA-C03", cx, cy + 26);
    g.textAlign = "left";
  } else if (id === "ITiCSE 2024") {
    rrect(g, cx - 54, cy - 50, 108, 100, 6);
    g.fillStyle = "rgba(255, 255, 255, 0.05)"; g.fill();
    g.strokeStyle = pal.accentLine; g.lineWidth = 2.6; g.stroke();
    g.strokeStyle = "#e6e0d6"; g.lineWidth = 2.2;
    for (let k = 0; k < 4; k++) {
      g.beginPath();
      g.moveTo(cx - 34, cy - 26 + k * 15);
      g.lineTo(cx + (k === 3 ? 12 : 34), cy - 26 + k * 15);
      g.stroke();
    }
    g.fillStyle = pal.accentLine; g.font = "bold 12px monospace"; g.textAlign = "center";
    g.fillText("ACM · ITiCSE", cx, cy + 38);
    g.textAlign = "left";
  } else if (id === "Galería 3D") {
    const top = [cx, cy - 50], bot = [cx, cy + 50];
    const left = [cx - 56, cy], right = [cx + 56, cy];
    const mid = [cx + 12, cy + 16];
    g.fillStyle = "rgba(201, 139, 230, 0.1)";
    g.beginPath(); g.moveTo(...top); g.lineTo(...right); g.lineTo(...bot); g.lineTo(...left); g.closePath(); g.fill();
    g.strokeStyle = pal.accentLine; g.lineWidth = 2.6;
    [[top, left], [top, right], [bot, left], [bot, right], [left, right], [top, mid], [bot, mid], [left, mid], [right, mid]].forEach(([a, b]) => {
      g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
    });
  } else if (id === "Detrás del Telón") {
    // 4th-wall stage curtain + 180° camera flip arc emblem
    g.strokeStyle = pal.accentLine;
    g.fillStyle = "rgba(245, 185, 98, 0.12)";
    g.lineWidth = 3;
    // Left & right parted stage curtains
    g.beginPath();
    g.moveTo(cx - 78, cy - 52); g.lineTo(cx - 18, cy - 52);
    g.quadraticCurveTo(cx - 46, cy, cx - 70, cy + 48);
    g.lineTo(cx - 78, cy + 48); g.closePath();
    g.fill(); g.stroke();
    g.beginPath();
    g.moveTo(cx + 78, cy - 52); g.lineTo(cx + 18, cy - 52);
    g.quadraticCurveTo(cx + 46, cy, cx + 70, cy + 48);
    g.lineTo(cx + 78, cy + 48); g.closePath();
    g.fill(); g.stroke();
    // 180° flip arrow in the center opening
    g.strokeStyle = "#ffe7b8"; g.lineWidth = 3.2;
    g.beginPath(); g.arc(cx, cy + 4, 24, Math.PI * 1.12, Math.PI * 0.12, false); g.stroke();
    g.beginPath();
    g.moveTo(cx + 18, cy - 4); g.lineTo(cx + 24, cy + 12); g.lineTo(cx + 9, cy + 10);
    g.stroke();
    g.fillStyle = pal.accentLine; g.font = "bold 13px monospace"; g.textAlign = "center";
    g.fillText("180°", cx, cy + 44);
    g.textAlign = "left";
  } else {
    g.strokeStyle = pal.accentLine; g.lineWidth = 2.6;
    [22, 40, 58].forEach((r) => {
      g.beginPath(); g.arc(cx, cy + 16, r, Math.PI * 1.18, Math.PI * 1.82); g.stroke();
    });
    g.strokeStyle = "#e6e2ee"; g.lineWidth = 3.2;
    g.beginPath();
    g.moveTo(cx, cy + 16); g.lineTo(cx - 24, cy + 48); g.lineTo(cx + 24, cy + 48); g.closePath();
    g.stroke();
    g.fillStyle = pal.accentLine;
    g.beginPath(); g.arc(cx, cy + 16, 6.5, 0, Math.PI * 2); g.fill();
  }

  g.restore();

  rrect(g, x, y, w, h, 10);
  g.strokeStyle = "rgba(255, 255, 255, 0.1)";
  g.lineWidth = 2;
  g.stroke();
}

export function cardTexture(c, curLang, index = 0, total = 12) {
  const W = 512, H = 720;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  const d = c[curLang];
  const pal = PALETTES[c.style] || PALETTES.creative;

  // 1. Matte black / carbon molded chip body
  const shellGrad = g.createLinearGradient(0, 0, 0, H);
  shellGrad.addColorStop(0, pal.shellTop);
  shellGrad.addColorStop(0.84, pal.shellBot);
  shellGrad.addColorStop(1, "#0d1016");
  rrect(g, 8, 8, W - 16, H - 16, 26);
  g.fillStyle = shellGrad;
  g.fill();

  // Subtle category-tinted outer chamfer rim so overlapping matte-black chips clearly separate
  g.strokeStyle = pal.rim;
  g.lineWidth = 3;
  g.stroke();
  rrect(g, 5, 5, W - 10, H - 10, 29);
  g.strokeStyle = "#080a0f";
  g.lineWidth = 4;
  g.stroke();

  // 2. Subtle matte top tactile ridges
  for (let i = 0; i < 3; i++) {
    g.fillStyle = "rgba(255, 255, 255, 0.06)";
    rrect(g, 42, 24 + i * 11, W - 84, 4, 2);
    g.fill();
  }

  // 3. Recessed matte-charcoal faceplate
  const lx = 26, ly = 64, lw = W - 52, lh = H - 166;
  rrect(g, lx, ly, lw, lh, 14);
  g.fillStyle = "#171b24";
  g.fill();
  g.strokeStyle = "rgba(255, 255, 255, 0.09)";
  g.lineWidth = 2;
  g.stroke();

  // Rich category gradient header band + crisp glowing hairline separator
  g.save();
  rrect(g, lx, ly, lw, lh, 14);
  g.clip();
  const hGrad = g.createLinearGradient(lx, ly, lx + lw, ly + 68);
  hGrad.addColorStop(0, pal.accent);
  hGrad.addColorStop(1, pal.accent2);
  g.fillStyle = hGrad;
  g.fillRect(lx, ly, lw, 68);
  g.fillStyle = pal.accentLine;
  g.fillRect(lx, ly + 65, lw, 3);
  g.restore();

  // Tiny status LED + crisp title
  g.fillStyle = pal.led;
  g.beginPath(); g.arc(lx + 24, ly + 34, 6, 0, Math.PI * 2); g.fill();

  let titleSize = 31;
  do {
    g.font = `800 ${titleSize}px system-ui, -apple-system, sans-serif`;
    titleSize -= 1;
  } while (g.measureText(d.title).width > lw - 135 && titleSize > 18);
  g.fillStyle = "#f4f6f9";
  g.fillText(d.title, lx + 42, ly + 45);

  const serial = `CH·${String(index + 1).padStart(2, "0")}`;
  rrect(g, lx + lw - 88, ly + 16, 72, 34, 7);
  g.fillStyle = "rgba(0, 0, 0, 0.35)";
  g.fill();
  g.fillStyle = "#dbe4ec";
  g.font = "bold 16px monospace";
  g.textAlign = "center";
  g.fillText(serial, lx + lw - 52, ly + 39);
  g.textAlign = "left";

  // 4. Emblem schematic window
  drawArt(g, c, pal, lx + 16, ly + 82, lw - 32, 184);

  // 5. Subtitle strip
  rrect(g, lx + 16, ly + 280, lw - 32, 38, 7);
  g.fillStyle = "rgba(255, 255, 255, 0.045)";
  g.fill();
  g.fillStyle = pal.subInk;
  let subSize = 18;
  do {
    g.font = `700 ${subSize}px system-ui, -apple-system, sans-serif`;
    subSize -= 1;
  } while (g.measureText(d.sub).width > lw - 54 && subSize > 13);
  g.fillText(d.sub, lx + 28, ly + 305);

  // 6. Crisp in-universe index / manifest on matte black
  g.fillStyle = pal.ink;
  const isList = String(d.body).includes("\n");
  g.font = isList ? "600 21px system-ui, -apple-system, sans-serif" : "500 22px system-ui, -apple-system, sans-serif";
  wrap(g, d.body, lx + 20, ly + (isList ? 346 : 350), lw - 40, isList ? 29 : 30, 6);

  // Footer metadata line
  g.fillStyle = "rgba(220, 230, 240, 0.45)";
  g.font = "bold 13px monospace";
  const tag = curLang === "es" ? pal.tagES : pal.tagEN;
  g.fillText(tag, lx + 20, ly + lh - 14);
  g.textAlign = "right";
  g.fillText(`CHIP ${String(index + 1).padStart(2, "0")}/${total}`, lx + lw - 20, ly + lh - 14);
  g.textAlign = "left";

  // 7. Subtle brushed-gold PCB contact pads along the bottom edge
  const pcbX = 62, pcbY = H - 80, pcbW = W - 124, pcbH = 58;
  rrect(g, pcbX, pcbY, pcbW, pcbH, 8);
  g.fillStyle = "#0e1316";
  g.fill();
  g.strokeStyle = "rgba(255, 255, 255, 0.08)";
  g.lineWidth = 2;
  g.stroke();

  const pins = 12;
  const padX = 16;
  const step = (pcbW - padX * 2) / pins;
  for (let p = 0; p < pins; p++) {
    const px = pcbX + padX + p * step + 3;
    const pw = step - 6;
    const pinGrad = g.createLinearGradient(px, pcbY + 10, px, pcbY + pcbH - 8);
    pinGrad.addColorStop(0, "#d8b45c");
    pinGrad.addColorStop(0.6, "#a68032");
    pinGrad.addColorStop(1, "#6f521c");
    rrect(g, px, pcbY + 10, pw, pcbH - 18, 3);
    g.fillStyle = pinGrad;
    g.fill();
  }

  // Subtle corner alignment micro-screws
  [[26, 46], [W - 26, 46]].forEach(([rx, ry]) => {
    g.fillStyle = "rgba(255, 255, 255, 0.14)";
    g.beginPath(); g.arc(rx, ry, 4, 0, Math.PI * 2); g.fill();
  });

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
