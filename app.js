// 3D playmat CV. Each CV entry is a card in your hand.
// Click a card: it flies onto the mat and the camera moves above the board.
import * as THREE from "three";
import { CARDS, PROFILE } from "./cv-data.js";
import { DECORATIONS } from "./decorations.js";
import { createTV } from "./tv.js";
import { createTraces } from "./traces.js";

const CARD_W = 1.7, CARD_H = 2.38;           // 63:88 ratio, like a trading card
// Mat geometry. The grid is 7 x 7. Rows 4-6 are mine, so the middle cell of my side is column 3, row 5.
const MAT_SIZE = 18, GRID_N = 7;
const GRID_INSET = (50 / 1024) * MAT_SIZE;                       // matches the grid drawn in matTexture()
const CELL = (MAT_SIZE - 2 * GRID_INSET) / GRID_N;
const CELL_Z = -MAT_SIZE / 2 + GRID_INSET + 5.5 * CELL;          // center of that cell (x is 0)
const PLAYED_SCALE = (CELL * 0.92) / CARD_H;                     // the card fits inside the cell
const isRed = (s) => s === "♥" || s === "♦";
const ART = { "♠": ["#01cdfe", "#2a1060"], "♥": ["#ff71ce", "#4a1060"],
              "♦": ["#fffb96", "#b967ff"], "♣": ["#05ffa1", "#1b3a6b"] };

// ---------- Card face drawn on a 2D canvas, then used as a texture ----------
function wrap(ctx, text, x, y, maxW, lineH) {
  let line = "";
  for (const word of text.split(" ")) {
    const test = line + word + " ";
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y); line = word + " "; y += lineH; }
    else line = test;
  }
  ctx.fillText(line, x, y);
}

// ---------- Card themes: academic, creative, programming ----------
// c.style in cv-data.js picks the theme. Each theme sets colors and fonts, and draws its own art box.
const THEMES = {
  academic: { label: "ACADEMIC", outer: "#4a1230", frame: "#f1e7cf", bar: "#fbf6e6", edge: "#7a1f3d", ink: "#1f2a44",
    textBg: "#fbf6e6", font: "Georgia, 'Times New Roman', serif", titlePx: 36, bodyPx: 28, cost: "#7a1f3d", costInk: "#fbf6e6" },
  creative: { label: "CREATIVE", outer: "#1a0b2e", frame: "#ffd6f2", bar: "#fff3fb", edge: "#ff71ce", ink: "#2a1060",
    textBg: "#fff3fb", font: "'Marker Felt', 'Chalkboard SE', 'Comic Sans MS', cursive", titlePx: 36, bodyPx: 27, cost: "#ff71ce", costInk: "#2a1060" },
  programming: { label: "CODE", outer: "#03060a", frame: "#0f1c17", bar: "#0b1210", edge: "#00ff9c", ink: "#7dffc6",
    textBg: "#070d0b", font: "Menlo, Consolas, monospace", titlePx: 30, bodyPx: 23, cost: "#03060a", costInk: "#00ff9c" },
};

// Small seeded random generator, so a card always draws the same art.
function seeded(text) {
  let n = [...text].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) | 0, 7) >>> 0;
  return () => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296);
}

// Academic art: ruled notebook paper, a big sigma, and a seal.
function artAcademic(g, c, x, y, w, h) {
  const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, "#fbf6e6"); gr.addColorStop(1, "#e8dcbc");
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.strokeStyle = "rgba(70,110,170,.35)"; g.lineWidth = 2;
  for (let ly = y + 40; ly < y + h; ly += 34) { g.beginPath(); g.moveTo(x, ly); g.lineTo(x + w, ly); g.stroke(); }
  g.strokeStyle = "rgba(190,40,60,.5)"; g.beginPath(); g.moveTo(x + 70, y); g.lineTo(x + 70, y + h); g.stroke();
  g.textAlign = "center"; g.fillStyle = "rgba(31,42,68,.85)"; g.font = "italic bold 230px Georgia, serif";
  g.fillText("Σ", x + w / 2 + 20, y + h / 2 + 80);
  g.beginPath(); g.arc(x + w - 70, y + h - 70, 42, 0, 7); g.fillStyle = "#7a1f3d"; g.fill();
  g.fillStyle = "#fbf6e6"; g.font = "bold 40px Georgia, serif"; g.fillText("★", x + w - 70, y + h - 56);
  g.textAlign = "left";
}

// Creative art: vaporwave gradient, paint blobs, a striped sun, and a brush stroke.
function artCreative(g, c, x, y, w, h, rnd) {
  const [a, b] = ART[c.suit];
  const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, a); gr.addColorStop(1, b);
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  const paint = ["rgba(255,113,206,.55)", "rgba(1,205,254,.5)", "rgba(255,251,150,.5)", "rgba(185,103,255,.55)"];
  for (let i = 0; i < 9; i++) {
    g.fillStyle = paint[i % 4]; g.beginPath();
    g.ellipse(x + rnd() * w, y + rnd() * h, 30 + rnd() * 70, 20 + rnd() * 50, rnd() * 3, 0, 7); g.fill();
  }
  const cx = x + w / 2, cy = y + h / 2 + 10, r = 110;
  const sun = g.createLinearGradient(0, cy - r, 0, cy + r); sun.addColorStop(0, "#fffb96"); sun.addColorStop(1, "#ff71ce");
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip();
  g.fillStyle = sun; g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  g.fillStyle = "rgba(42,16,96,.95)";
  for (let k = 0; k < 6; k++) g.fillRect(cx - r, cy + 10 + k * 19, 2 * r, 3 + k * 2.5);   // stripes cut into the sun
  g.restore();
  g.strokeStyle = "#fffb96"; g.lineWidth = 11; g.lineCap = "round"; g.beginPath();
  g.moveTo(x + 24, y + h - 50);
  for (let px = 0; px <= w - 48; px += 20) g.lineTo(x + 24 + px, y + h - 50 + Math.sin(px / 26) * 14);
  g.stroke(); g.lineCap = "butt";
}

// Programming art: a dark code editor with line numbers and colored tokens.
function artCode(g, c, x, y, w, h, rnd) {
  g.fillStyle = "#070d0b"; g.fillRect(x, y, w, h);
  const cols = ["#00ff9c", "#01cdfe", "#ff71ce", "#fffb96", "#b967ff"];
  g.font = "20px Menlo, Consolas, monospace";
  let ly = y + 34;
  for (let i = 1; ly < y + h - 56; i++, ly += 30) {
    g.fillStyle = "#31453d"; g.textAlign = "right"; g.fillText(String(i), x + 44, ly); g.textAlign = "left";
    let lx = x + 62 + Math.floor(rnd() * 3) * 28;
    for (let k = 0, n = 2 + Math.floor(rnd() * 3); k < n; k++) {
      const wd = 30 + rnd() * 110;
      g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.globalAlpha = 0.85;
      g.beginPath(); g.roundRect(lx, ly - 14, wd, 14, 4); g.fill();
      lx += wd + 12; if (lx > x + w - 60) break;
    }
    g.globalAlpha = 1;
  }
  g.textAlign = "center"; g.fillStyle = "rgba(0,255,156,.13)"; g.font = "bold 240px Menlo, Consolas, monospace";
  g.fillText("{ }", x + w / 2, y + h / 2 + 70);
  g.fillStyle = "#03060a"; g.fillRect(x, y + h - 46, w, 46);
  g.fillStyle = "#00ff9c"; g.font = "bold 24px Menlo, Consolas, monospace"; g.textAlign = "left";
  g.fillText(`> ${c.title.toLowerCase()}.run()`, x + 16, y + h - 14);
}

function cardTexture(c) {
  const T = THEMES[c.style] || THEMES.creative;
  const W = 630, H = 880, cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  // A filled rounded box with the theme edge. Used for the bars and the text box.
  const box = (x, y, w, h, r, fill) => { rr(x, y, w, h, r); g.fillStyle = fill; g.fill(); g.strokeStyle = T.edge; g.lineWidth = 3; g.stroke(); };

  rr(0, 0, W, H, 34);
  if (c.style === "creative") { const o = g.createLinearGradient(0, 0, W, H); o.addColorStop(0, "#ff71ce"); o.addColorStop(1, "#01cdfe"); g.fillStyle = o; }
  else g.fillStyle = T.outer;
  g.fill();
  rr(24, 24, W - 48, H - 48, 18); g.fillStyle = T.frame; g.fill();
  if (c.style === "programming") { g.strokeStyle = T.edge; g.lineWidth = 3; g.stroke(); }
  if (c.style === "academic") { g.strokeStyle = T.edge; g.lineWidth = 2; rr(30, 30, W - 60, H - 60, 14); g.stroke(); }  // double rule

  // name bar + cost circle
  box(40, 40, W - 80, 64, 14, T.bar);
  g.textBaseline = "middle"; g.textAlign = "left"; g.fillStyle = T.ink; g.font = `bold ${T.titlePx}px ${T.font}`;
  g.fillText(c.title, 58, 73);
  g.beginPath(); g.arc(W - 80, 73, 26, 0, 7); g.fillStyle = T.cost; g.fill(); g.strokeStyle = T.edge; g.lineWidth = 3; g.stroke();
  g.fillStyle = T.costInk; g.font = "bold 28px Georgia"; g.textAlign = "center"; g.fillText(c.rank, W - 80, 74);
  g.textAlign = "left";

  // art box
  g.textBaseline = "alphabetic";
  const ax = 44, ay = 116, aw = W - 88, ah = 380, rnd = seeded(c.title + c.rank);
  g.save(); g.beginPath(); g.rect(ax, ay, aw, ah); g.clip();
  if (c.style === "academic") artAcademic(g, c, ax, ay, aw, ah);
  else if (c.style === "programming") artCode(g, c, ax, ay, aw, ah, rnd);
  else artCreative(g, c, ax, ay, aw, ah, rnd);
  g.restore();
  g.strokeStyle = T.edge; g.lineWidth = 4; g.strokeRect(ax, ay, aw, ah);

  // type line
  box(40, 508, W - 80, 52, 12, T.bar);
  g.fillStyle = T.ink; g.textBaseline = "middle"; g.font = `bold 26px ${T.font}`;
  g.fillText((c.style === "programming" ? "// " : "") + c.sub, 58, 535);

  // text box
  box(40, 572, W - 80, 230, 10, T.textBg);
  g.fillStyle = T.ink; g.font = `${T.bodyPx}px ${T.font}`; g.textBaseline = "alphabetic";
  wrap(g, (c.style === "programming" ? "// " : "") + c.body, 60, 616, W - 120, T.bodyPx + 9);

  // bottom bar
  g.fillStyle = c.style === "programming" ? "#00ff9c" : isRed(c.suit) ? "#c2187a" : T.ink;
  g.font = `bold 24px ${T.font}`;
  g.fillText(`${c.rank} ${c.suit}  ·  ${T.label}`, 46, H - 46);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

// ---------- Playmat texture ----------
function matTexture() {
  const S = 1024, cv = document.createElement("canvas"); cv.width = cv.height = S;
  const g = cv.getContext("2d");
  const grad = g.createRadialGradient(S/2, S/2, 80, S/2, S/2, S*0.75);
  grad.addColorStop(0, "#4a1d8c"); grad.addColorStop(1, "#120726");
  g.fillStyle = grad; g.fillRect(0, 0, S, S);
  g.strokeStyle = "#ff71ce"; g.shadowColor = "#ff71ce"; g.shadowBlur = 18; g.lineWidth = 6; g.strokeRect(30, 30, S - 60, S - 60);
  g.lineWidth = 2; g.strokeRect(50, 50, S - 100, S - 100);
  // Battlefield grid: 7 columns x 7 rows.
  // Rows 0-2 belong to the opponent, row 3 is the empty middle lane, rows 4-6 belong to you.
  const N = 7, a = 50, cell = (S - 100) / N, MID = 3;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(a, a + MID * cell, S - 2 * a, cell);   // dark middle lane
  g.shadowColor = "#01cdfe"; g.shadowBlur = 8; g.strokeStyle = "rgba(1,205,254,.7)"; g.lineWidth = 2;
  for (let r = 0; r < N; r++) {
    if (r === MID) continue;                                                           // no cells in the middle lane
    for (let c = 1; c < N; c++) {
      g.beginPath(); g.moveTo(a + c * cell, a + r * cell); g.lineTo(a + c * cell, a + (r + 1) * cell); g.stroke();
    }
  }
  for (let r = 1; r < N; r++) {
    const lane = r === MID || r === MID + 1;                                           // lane edges are pink
    g.strokeStyle = lane ? "#ff71ce" : "rgba(1,205,254,.7)";
    g.shadowColor = lane ? "#ff71ce" : "#01cdfe"; g.lineWidth = lane ? 4 : 2;
    g.beginPath(); g.moveTo(a, a + r * cell); g.lineTo(S - a, a + r * cell); g.stroke();
  }
  g.shadowBlur = 0;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------- Scene ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x140828);
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 100);

const mat = new THREE.Mesh(new THREE.PlaneGeometry(MAT_SIZE, MAT_SIZE),
  new THREE.MeshBasicMaterial({ map: matTexture() }));
mat.rotation.x = -Math.PI / 2;
scene.add(mat);

// Table surface around the mat, so decorations have a place to stand.
// A vaporwave checkerboard, so the table reads as a surface and not as empty space.
function tableTexture() {
  const S = 256, cv = document.createElement("canvas"); cv.width = cv.height = S;
  const g = cv.getContext("2d");
  g.fillStyle = "#3a1a7a"; g.fillRect(0, 0, S, S);
  g.fillStyle = "#2a1060"; g.fillRect(0, 0, S / 2, S / 2); g.fillRect(S / 2, S / 2, S / 2, S / 2);
  g.strokeStyle = "rgba(255,113,206,.35)"; g.lineWidth = 2; g.strokeRect(0, 0, S, S);
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(6.5, 7.5);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}
// The table is a thick slab (top at y = 0). The ground is far below it, so the table feels raised.
const side = new THREE.MeshBasicMaterial({ color: 0x4b1d7a });
const table = new THREE.Mesh(new THREE.BoxGeometry(26, 1.5, 30),
  [side, side, new THREE.MeshBasicMaterial({ map: tableTexture() }), side, side, side]);
table.position.set(0, -0.77, -3);
scene.add(table);

// Ground: dark floor with a neon grid, plus a soft shadow under the table.
function groundTexture() {
  const S = 256, cv = document.createElement("canvas"); cv.width = cv.height = S;
  const g = cv.getContext("2d");
  g.fillStyle = "#0c0418"; g.fillRect(0, 0, S, S);
  g.strokeStyle = "rgba(1,205,254,.55)"; g.lineWidth = 2; g.strokeRect(0, 0, S, S);
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(40, 40);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}
const GROUND_Y = -6;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshBasicMaterial({ map: groundTexture() }));
ground.rotation.x = -Math.PI / 2; ground.position.y = GROUND_Y;
scene.add(ground);
const gsc = document.createElement("canvas"); gsc.width = gsc.height = 128;
const gsg = gsc.getContext("2d"), grg = gsg.createRadialGradient(64, 64, 10, 64, 64, 64);
grg.addColorStop(0, "rgba(0,0,0,.85)"); grg.addColorStop(1, "rgba(0,0,0,0)");
gsg.fillStyle = grg; gsg.fillRect(0, 0, 128, 128);
const tableShadow = new THREE.Mesh(new THREE.PlaneGeometry(40, 36),
  new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gsc), transparent: true, depthWrite: false }));
tableShadow.rotation.x = -Math.PI / 2; tableShadow.position.y = GROUND_Y + 0.01;
scene.add(tableShadow);
scene.fog = new THREE.Fog(0x140828, 30, 80);

// Lights are only for the decorations. Cards and mat ignore them.
scene.add(new THREE.AmbientLight(0xb9a0ff, 0.9));
const pinkLight = new THREE.PointLight(0xff71ce, 120, 40); pinkLight.position.set(-6, 7, 6);
const cyanLight = new THREE.PointLight(0x01cdfe, 120, 40); cyanLight.position.set(6, 7, 6);
scene.add(pinkLight, cyanLight);

// Decorations from decorations.js
const decorById = {};
const decor = DECORATIONS.map((d) => {
  const obj = d.make();
  decorById[d.id] = obj;
  obj.scale.setScalar(0.75); obj.position.set(d.x, 0, d.z); obj.rotation.y = -Math.sign(d.x) * (d.turn || 0);
  scene.add(obj);
  // Soft dark blob under the object, so it looks like it rests on the table.
  const sc = document.createElement("canvas"); sc.width = sc.height = 128;
  const sg = sc.getContext("2d"), rg = sg.createRadialGradient(64, 64, 4, 64, 64, 64);
  rg.addColorStop(0, "rgba(0,0,0,.65)"); rg.addColorStop(1, "rgba(0,0,0,0)");
  sg.fillStyle = rg; sg.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.set(d.x, 0.01, d.z);
  scene.add(shadow);
  return obj;
});

// The TV stands on the table at the opponent end. The traces run from the played card to it.
const tv = createTV(PROFILE);
tv.group.scale.setScalar(2);                 // the TV is the main background piece
tv.group.position.set(0, 0, -12.5);          // front face at z = -9.3, just behind the mat
scene.add(tv.group);
const tvShadowCv = document.createElement("canvas"); tvShadowCv.width = tvShadowCv.height = 128;
const tsg = tvShadowCv.getContext("2d"), trg = tsg.createRadialGradient(64, 64, 4, 64, 64, 64);
trg.addColorStop(0, "rgba(0,0,0,.65)"); trg.addColorStop(1, "rgba(0,0,0,0)");
tsg.fillStyle = trg; tsg.fillRect(0, 0, 128, 128);
const tvShadow = new THREE.Mesh(new THREE.PlaneGeometry(14, 10),
  new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(tvShadowCv), transparent: true, depthWrite: false }));
tvShadow.rotation.x = -Math.PI / 2; tvShadow.position.set(0, 0.01, -12);
scene.add(tvShadow);
const traces = createTraces(scene);

// Camera poses: behind the hand, above the board, over the mat toward the TV, and in front of the TV.
// The TV screen center is at (-0.7, 4.6, -9.16).
const VIEW_HAND = { pos: new THREE.Vector3(0, 6, 13.5), look: new THREE.Vector3(0, 3, -1) };
const VIEW_TOP  = { pos: new THREE.Vector3(0, 8, CELL_Z + 0.01), look: new THREE.Vector3(0, 0, CELL_Z) };
const VIEW_MID = { pos: new THREE.Vector3(0, 13, 13), look: new THREE.Vector3(0, 1.5, -3) };
// Camera in front of a decoration, along the direction it faces.
function decorView(id) {
  const d = DECORATIONS.find((x) => x.id === id), obj = decorById[id];
  const n = new THREE.Vector3(Math.sin(obj.rotation.y), 0, Math.cos(obj.rotation.y));
  const look = new THREE.Vector3(d.x, d.focusY, d.z);
  return { pos: look.clone().addScaledVector(n, d.dist).add(new THREE.Vector3(0, 0.6, 0)), look };
}
const VIEW_LEFT = decorView("left"), VIEW_RIGHT = decorView("right");
const VIEW_TV  = { pos: new THREE.Vector3(-0.7, 4.7, -1.8), look: new THREE.Vector3(-0.7, 4.6, -9.16) };
let view = VIEW_HAND;
const camPos = VIEW_HAND.pos.clone(), camLook = VIEW_HAND.look.clone();

// ---------- Cards ----------
const geo = new THREE.PlaneGeometry(CARD_W, CARD_H);
const mid = (CARDS.length - 1) / 2;
const HAND_GAP = Math.min(1.15, 8.5 / Math.max(CARDS.length - 1, 1));   // the hand never grows wider than about 8.5 units
const cards = CARDS.map((data, i) => {
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
    map: cardTexture(data), transparent: true, side: THREE.DoubleSide }));
  mesh.userData = { i, hover: false, target: null, alpha: 1 };
  scene.add(mesh);
  return mesh;
});

// Target pose of a card sitting in the hand (fanned arc near the camera).
function handPose(i, hover) {
  const t = i - mid;
  const pos = new THREE.Vector3(t * HAND_GAP, 3.0 + (hover ? 0.6 : 0) - Math.abs(t) * 0.12, 5.2 + Math.abs(t) * 0.1 + i * 0.06 + (hover ? 0.4 : 0));
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.55, 0, -t * 0.1));
  return { pos, q, scale: hover ? 1.15 : 1 };
}
// Target pose of the played card: lying flat on the mat, facing up.
function playedPose() {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  return { pos: new THREE.Vector3(0, 0.08, CELL_Z), q, scale: PLAYED_SCALE };
}
cards.forEach((m, i) => { const p = handPose(i, false); m.position.copy(p.pos); m.quaternion.copy(p.q); });

// ---------- Landing effect: a shockwave ring and a burst of sparks ----------
const ring = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 64),
  new THREE.MeshBasicMaterial({ color: 0xff71ce, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.14, CELL_Z);
scene.add(ring);

const SPARKS = 90;
const sparkGeo = new THREE.BufferGeometry();
sparkGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(SPARKS * 3), 3));
const sparkCol = new Float32Array(SPARKS * 3);
for (let i = 0; i < SPARKS; i++) {
  const c = new THREE.Color(i % 2 ? 0xff71ce : 0x01cdfe);
  sparkCol.set([c.r, c.g, c.b], i * 3);
}
sparkGeo.setAttribute("color", new THREE.BufferAttribute(sparkCol, 3));
const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({
  size: 0.22, vertexColors: true, transparent: true, opacity: 0,
  blending: THREE.AdditiveBlending, depthWrite: false }));
sparks.frustumCulled = false; sparks.position.set(0, 0, CELL_Z);
scene.add(sparks);
const vel = Array.from({ length: SPARKS }, () => new THREE.Vector3());
let fxStart = -1, fxArmed = false;

function burst(now) {
  fxStart = now;
  const pos = sparkGeo.attributes.position;
  for (let i = 0; i < SPARKS; i++) {
    const a = Math.random() * Math.PI * 2, r = 2 + Math.random() * 5;
    vel[i].set(Math.cos(a) * r, 3 + Math.random() * 5, Math.sin(a) * r);
    pos.setXYZ(i, Math.cos(a) * 0.6, 0.2, Math.sin(a) * 0.6);
  }
}
function updateFx(now, dt) {
  if (fxStart < 0) return;
  const t = now - fxStart;                           // seconds since the card landed
  if (t > 1.2) { fxStart = -1; ring.material.opacity = 0; sparks.material.opacity = 0; return; }
  const k = t / 1.2;
  ring.scale.setScalar(1.2 + k * 5.5); ring.material.opacity = 1 - k;
  const pos = sparkGeo.attributes.position;
  for (let i = 0; i < SPARKS; i++) {
    vel[i].y -= 14 * dt;                              // gravity
    pos.setXYZ(i, pos.getX(i) + vel[i].x * dt, Math.max(0.05, pos.getY(i) + vel[i].y * dt), pos.getZ(i) + vel[i].z * dt);
  }
  pos.needsUpdate = true; sparks.material.opacity = 1 - k * k;
}

// Which card style sends the camera where: academic to the left stand, programming to the TV, creative to the right gallery.
const TARGETS = { academic: "left", programming: "tv", creative: "right" };
let target = null;
const cycleUI = document.getElementById("cycle"), cycleCount = document.getElementById("cycle-count");
function cycleBy(dir) {
  const d = decorById[target];
  if (!d || !d.userData.cycle) return;
  d.userData.cycle(dir);
  cycleCount.textContent = `${d.userData.index + 1} / ${d.userData.count}`;
}
document.getElementById("prev").addEventListener("click", () => cycleBy(-1));
document.getElementById("next").addEventListener("click", () => cycleBy(1));

// Play sequence, timed from the moment the card lands:
// 0.4 s camera moves over the mat, lines run for 0.6 s, 1.1 s the TV turns on, 1.6 s camera moves to the TV.
let seqT0 = -1, tvIsOn = false;
function updateSeq(now) {
  if (seqT0 < 0) return;
  const e = now - seqT0;
  if (target !== "tv") {                    // left or right: only the camera moves. No lines, and the TV stays on standby.
    if (e > 0.5 && view === VIEW_TOP) {
      view = target === "left" ? VIEW_LEFT : VIEW_RIGHT;
      const d = decorById[target].userData;
      const slot = CARDS[played.userData.i].slot;
      if (slot != null) d.goto(slot);                  // open the stand or gallery on this card's item
      cycleCount.textContent = `${d.index + 1} / ${d.count}`;
      cycleUI.hidden = false;
      hint.textContent = "← → to cycle · Esc or click to return";
    }
    return;
  }
  if (e > 0.4 && view === VIEW_TOP) view = VIEW_MID;
  traces.update(Math.min(Math.max((e - 0.4) / 0.6, 0), 1));
  if (e > 1.1 && !tvIsOn) { tvIsOn = true; tv.turnOn(now, CARDS[played.userData.i], played.userData.i); }
  if (e > 1.6 && view === VIEW_MID) { view = VIEW_TV; hint.textContent = "Esc or click to return to your hand"; }
}

let played = null;
const hint = document.getElementById("hint");
function play(m) {
  played = m; view = VIEW_TOP; fxArmed = true;
  const card = CARDS[m.userData.i];
  target = card.target || TARGETS[card.style] || "tv"; hint.textContent = "Esc or click the mat to return to your hand";
}
function back() {
  played = null; view = VIEW_HAND; fxArmed = false;
  seqT0 = -1; tvIsOn = false; tv.turnOff(); traces.hide(); target = null; cycleUI.hidden = true; hint.textContent = "Click or drag a card up to play it";
}

// ---------- Input ----------
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
function pick(e) {
  mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const hits = ray.intersectObjects(cards);
  return hits.length ? hits[0].object : null;
}
// Drag a card up past this fraction of the screen height to play it.
const PLAY_LINE = 0.55;
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -6.8);   // upright plane at the hand
let drag = null;                                                        // { m, x, y, moved, armed, point }

function aboveLine(e) { return e.clientY < innerHeight * PLAY_LINE; }

addEventListener("pointerdown", (e) => {
  if (played) return;
  const h = pick(e);
  if (h) drag = { m: h, x: e.clientX, y: e.clientY, moved: false, armed: false, point: h.position.clone() };
});
addEventListener("pointermove", (e) => {
  if (drag) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) drag.moved = true;
    if (drag.moved) {
      mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
      ray.setFromCamera(mouse, camera);
      ray.ray.intersectPlane(dragPlane, drag.point);
      drag.point.y = Math.max(drag.point.y, 0.6);
      drag.armed = aboveLine(e);
      hint.textContent = drag.armed ? "Release to play" : "Drag up to play";
    }
    return;
  }
  const h = played ? null : pick(e);
  cards.forEach((m) => (m.userData.hover = m === h));
  renderer.domElement.style.cursor = h ? "grab" : "default";
});
addEventListener("pointerup", (e) => {
  if (e.target.closest && e.target.closest("#cycle")) return;       // the cycle buttons do not return to the hand
  if (played) { back(); return; }
  if (!drag) return;
  const d = drag; drag = null;
  hint.textContent = "Click or drag a card up to play it";
  if (!d.moved || aboveLine(e)) play(d.m);       // a plain click also plays the card
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && played) back();
  if (played && (target === "left" || target === "right")) {
    if (e.key === "ArrowRight") cycleBy(1);
    if (e.key === "ArrowLeft") cycleBy(-1);
  }
});
addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// ---------- Loop: ease everything toward its target ----------
const k = 0.12;
let lastT = performance.now() / 1000;
function tick() {
  const now = performance.now() / 1000, dt = Math.min(now - lastT, 0.05); lastT = now;
  // Fire the effect once, when the played card arrives on the mat.
  if (fxArmed && played && played.position.distanceTo(playedPose().pos) < 0.4) { fxArmed = false; burst(now); seqT0 = now; }
  updateFx(now, dt);
  updateSeq(now);
  tv.update(now);
  cards.forEach((m, i) => {
    const dragged = drag && drag.moved && drag.m === m;
    const p = m === played ? playedPose()
      : dragged ? { pos: drag.point, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.2, 0, 0)), scale: drag.armed ? 1.4 : 1.2 }
      : handPose(i, m.userData.hover && !drag);
    m.position.lerp(p.pos, k);
    m.quaternion.slerp(p.q, k);
    m.scale.setScalar(m.scale.x + (p.scale - m.scale.x) * k);
    m.renderOrder = m === played || dragged ? 2 : 1;
    // The other cards fade out while one is played, so they never clip into the top-down view.
    const a = m.userData.alpha += (((played && m !== played) ? 0 : 1) - m.userData.alpha) * 0.2;
    m.material.opacity = a; m.visible = a > 0.02;
  });
  const t = performance.now() / 1000;
  decor.forEach((o) => o.userData.update?.(t));
  camPos.lerp(view.pos, 0.09); camLook.lerp(view.look, 0.09);
  camera.position.copy(camPos); camera.lookAt(camLook);
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
tick();
