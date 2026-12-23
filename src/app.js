// 3D playmat CV. Each CV entry is a card in your hand.
// Click or drag a card up: it flies onto the mat and the camera focuses on the TV, certificate stand, or 3D gallery.
import * as THREE from "three";
import { BACKSTAGE_ITEMS, BOOK_CHAPTERS, CARDS, CERTIFICATES, DIORAMA_MATH_STOPS, GALLERY_ITEMS, PROFILE, TOUR_STEPS, TV_SLIDES, UI, getContactEmail } from "./cv-data.js";
import { createBackstageWall, createDecorations } from "./decorations.js";
import { THEME, createContactShadow, createMicroRoughnessMap, createSynthwaveEnvironment } from "./theme.js";
import { createTV } from "./tv.js";
import { createTraces } from "./traces.js";
import { addNeonEdges, createBloomPipeline, createOutrunBackdrop } from "./synthwave.js";
import { createRemoteHost } from "./remote-host.js";
import { cardTexture } from "./cards.js";
import { createTVApps } from "./tv-apps.js";
import { BGM_TRACKS, createAudioEngine } from "./synth-audio.js";

// ---------- Language state ----------
function initialLang() {
  try {
    const saved = localStorage.getItem("cv-lang");
    if (saved === "es" || saved === "en") return saved;
  } catch { /* ignore storage errors */ }
  return navigator.language && navigator.language.toLowerCase().startsWith("en") ? "en" : "es";
}
let lang = initialLang();
const tr = () => UI[lang] || UI.es;

// ---------- WebGL fallback ----------
const fallbackEl = document.getElementById("webgl-fallback");
function showFallback() {
  const s = tr();
  document.getElementById("fb-sub").textContent = (PROFILE.tagline[lang] || PROFILE.tagline.es).join(" · ");
  document.getElementById("fb-title").textContent = s.webglTitle;
  document.getElementById("fb-body").textContent = s.webglBody;
  const fbEmail = document.getElementById("fb-email");
  if (fbEmail) {
    fbEmail.textContent = lang === "en" ? "Copy Email" : "Copiar correo";
    fbEmail.onclick = () => copyEmailToButton(fbEmail);
  }
  fallbackEl.hidden = false;
}
function copyEmailToButton(btn) {
  const email = getContactEmail();
  const showCopied = () => { btn.textContent = `✓ ${email}`; };
  const showRevealed = () => { btn.textContent = email; };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(email).then(showCopied).catch(showRevealed);
  } else {
    showRevealed();
  }
}

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
} catch {
  showFallback();
  throw new Error("WebGL unavailable");
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight, false);
document.body.appendChild(renderer.domElement);

const CARD_W = 1.7, CARD_H = 2.38;
const MAT_SIZE = 18, GRID_N = 7;
const GRID_INSET = (50 / 1024) * MAT_SIZE;
const CELL = (MAT_SIZE - 2 * GRID_INSET) / GRID_N;
const CELL_Z = -MAT_SIZE / 2 + GRID_INSET + 5.5 * CELL;
const PLAYED_SCALE = (CELL * 0.92) / CARD_H;

// ---------- Playmat texture (crisp dark obsidian + glowing cyan/magenta laser grid) ----------
function matTexture() {
  const S = 1024, cv = document.createElement("canvas"); cv.width = cv.height = S;
  const g = cv.getContext("2d");
  const grad = g.createRadialGradient(S / 2, S / 2, 40, S / 2, S / 2, S * 0.72);
  grad.addColorStop(0, "#140732"); grad.addColorStop(1, "#060214");
  g.fillStyle = grad; g.fillRect(0, 0, S, S);
  g.strokeStyle = "#ff3fd8"; g.lineWidth = 8; g.strokeRect(28, 28, S - 56, S - 56);
  g.strokeStyle = "#00e5ff"; g.lineWidth = 3; g.strokeRect(48, 48, S - 96, S - 96);
  const N = 7, a = 50, cell = (S - 2 * a) / N, MID = 3;
  g.fillStyle = "rgba(255,63,216,.08)"; g.fillRect(a, a + MID * cell, S - 2 * a, cell);
  g.strokeStyle = "rgba(0,229,255,.78)"; g.lineWidth = 3;
  for (let r = 0; r < N; r++) {
    if (r === MID) continue;
    for (let c = 1; c < N; c++) {
      g.beginPath(); g.moveTo(a + c * cell, a + r * cell); g.lineTo(a + c * cell, a + (r + 1) * cell); g.stroke();
    }
  }
  for (let r = 1; r < N; r++) {
    const lane = r === MID || r === MID + 1;
    g.strokeStyle = lane ? "#ff3fd8" : "rgba(0,229,255,.78)";
    g.lineWidth = lane ? 5 : 3;
    g.beginPath(); g.moveTo(a, a + r * cell); g.lineTo(S - a, a + r * cell); g.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

// ---------- Scene ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color(THEME.bgHex);
scene.environment = createSynthwaveEnvironment(renderer);
if ("environmentIntensity" in scene) scene.environmentIntensity = THEME.envIntensity;
function responsiveFov(aspect) {
  return aspect < 1 ? Math.min(84, 55 / Math.pow(Math.max(aspect, 0.45), 0.45)) : 55;
}
const camera = new THREE.PerspectiveCamera(responsiveFov(innerWidth / innerHeight), innerWidth / innerHeight, 0.1, 160);
const bloom = createBloomPipeline(renderer, scene, camera);
const backdrop = createOutrunBackdrop(scene);

const mat = new THREE.Mesh(
  new THREE.PlaneGeometry(MAT_SIZE, MAT_SIZE),
  new THREE.MeshBasicMaterial({ map: matTexture() })
);
mat.rotation.x = -Math.PI / 2;
scene.add(mat);

const tableMat = new THREE.MeshStandardMaterial({
  color: THEME.deskHex,
  roughness: 0.78,
  metalness: 0.16,
  roughnessMap: createMicroRoughnessMap(6, 6),
  flatShading: true,
});
const table = new THREE.Mesh(new THREE.BoxGeometry(26, 1.5, 30), tableMat);
table.position.set(0, -0.77, -3);
addNeonEdges(table, THEME.magentaHex, 0.85);
scene.add(table);

scene.fog = new THREE.FogExp2(THEME.fogHex, 0.0085);

// Cohesive 3-point + Hemisphere lighting (replaces flat ambient wash)
scene.add(new THREE.HemisphereLight(THEME.hemiSkyHex, THEME.hemiGroundHex, 0.72));
const keyLight = new THREE.DirectionalLight(THEME.warmKeyHex, 1.35);
keyLight.position.set(-7, 13, 9);
const rimLight = new THREE.DirectionalLight(THEME.cyanHex, 1.55);
rimLight.position.set(9, 10, -11);
const pinkLight = new THREE.PointLight(THEME.magentaHex, 55, 38);
pinkLight.position.set(-8, 5.5, 5);
const cyanLight = new THREE.PointLight(THEME.cyanHex, 65, 38);
cyanLight.position.set(8, 6.5, 5);
scene.add(keyLight, rimLight, pinkLight, cyanLight);

// Unidirectional Model -> Controller -> View decoration setup
const DECORATIONS = createDecorations({
  bookChapters: BOOK_CHAPTERS,
  certificates: CERTIFICATES,
  galleryItems: GALLERY_ITEMS,
});
const decorById = {};
const decor = DECORATIONS.map((d) => {
  const obj = d.make(lang);
  decorById[d.id] = obj;
  obj.scale.setScalar(0.75); obj.position.set(d.x, 0, d.z); obj.rotation.y = -Math.sign(d.x) * (d.turn || 0);
  scene.add(obj);
  const shadow = createContactShadow(3.6, 3.6, 0.72);
  shadow.position.set(d.x, 0.01, d.z);
  scene.add(shadow);
  return obj;
});

const tv = createTV(PROFILE, UI, lang);
tv.group.scale.setScalar(2.25);
tv.group.position.set(0, 0, -13.1);
scene.add(tv.group);
const tvShadow = createContactShadow(18.5, 11.5, 0.74);
tvShadow.position.set(0, 0.01, -12.2);
scene.add(tvShadow);
const traces = createTraces(scene);

// Center-table flat parallel chip reader bay (chip lays flat & flush on the table, aligned with circuit traces)
const chipDock = new THREE.Group();
chipDock.position.set(0, 0, CELL_Z);
const dockShadow = createContactShadow(3.1, 3.1, 0.62);
dockShadow.position.set(0, 0.008, 0);
chipDock.add(dockShadow);
const dockBodyMat = new THREE.MeshStandardMaterial({ color: 0x161a22, roughness: 0.68, metalness: 0.28 });
const dockBedMat  = new THREE.MeshStandardMaterial({ color: 0x0c0f15, roughness: 0.8, metalness: 0.15 });
const dockTrimMat = new THREE.MeshStandardMaterial({ color: 0xb99446, roughness: 0.42, metalness: 0.65 });
const dockLedMat  = new THREE.MeshBasicMaterial({ color: 0x6cdaf0 });

const padW = CARD_W * PLAYED_SCALE + 0.56;
const padD = CARD_H * PLAYED_SCALE + 0.56;
const dockFrame = new THREE.Mesh(new THREE.BoxGeometry(padW, 0.08, padD), dockBodyMat);
dockFrame.position.y = 0.04;
chipDock.add(dockFrame);

const dockBed = new THREE.Mesh(new THREE.BoxGeometry(padW - 0.34, 0.05, padD - 0.34), dockBedMat);
dockBed.position.y = 0.065;
chipDock.add(dockBed);

// Subtle recessed ice-cyan inner trace ring on the flat reader pad
const padRingMat = new THREE.MeshBasicMaterial({ color: 0x56d8ee, transparent: true, opacity: 0.42 });
const ringW = padW - 0.42, ringD = padD - 0.42;
[
  [ringW, 0.03, 0, -ringD / 2],
  [ringW, 0.03, 0,  ringD / 2],
  [0.03, ringD, -ringW / 2, 0],
  [0.03, ringD,  ringW / 2, 0],
].forEach(([rw, rd, rx, rz]) => {
  const seg = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.015, rd), padRingMat);
  seg.position.set(rx, 0.095, rz);
  chipDock.add(seg);
});

// Subtle brushed-brass corner alignment brackets around the flat reader bay
for (const sx of [-1, 1]) {
  for (const sz of [-1, 1]) {
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.06), dockTrimMat);
    hBar.position.set(sx * (padW / 2 - 0.28), 0.095, sz * (padD / 2 - 0.08));
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.42), dockTrimMat);
    vBar.position.set(sx * (padW / 2 - 0.08), 0.095, sz * (padD / 2 - 0.28));
    chipDock.add(hBar, vBar);
  }
}
// Front status LED bar flush on the reader bay
const dockLed = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.03, 0.05), dockLedMat);
dockLed.position.set(0, 0.09, padD / 2 - 0.04);
chipDock.add(dockLed);
scene.add(chipDock);

const VIEW_HAND = { pos: new THREE.Vector3(0, 6.2, 15.2), look: new THREE.Vector3(0, 4.1, -1.5) };
const VIEW_TV   = { pos: new THREE.Vector3(0, 5.4, 1.5), look: new THREE.Vector3(0, 5.3, -9.14) };
const VIEW_TOP  = { pos: new THREE.Vector3(0, 8, CELL_Z + 0.01), look: new THREE.Vector3(0, 0, CELL_Z) };
const VIEW_MID  = { pos: new THREE.Vector3(0, 13, 13), look: new THREE.Vector3(0, 2.2, -3) };
function decorView(id, distOverride = null) {
  const d = DECORATIONS.find((x) => x.id === id), obj = decorById[id];
  const n = new THREE.Vector3(Math.sin(obj.rotation.y), 0, Math.cos(obj.rotation.y));
  const look = new THREE.Vector3(d.x, d.focusY, d.z);
  const elev = id === "left" ? 0.22 : 0.65;
  const dist = distOverride ?? d.dist;
  return { pos: look.clone().addScaledVector(n, dist).add(new THREE.Vector3(0, elev, 0)), look };
}
const VIEW_LEFT = decorView("left"), VIEW_RIGHT = decorView("right");
const VIEW_BOOK = (() => {
  const d = DECORATIONS.find((x) => x.id === "left"), obj = decorById.left;
  const n = new THREE.Vector3(Math.sin(obj.rotation.y), 0, Math.cos(obj.rotation.y));
  const look = new THREE.Vector3(d.x, d.bookFocusY, d.z).addScaledVector(n, 0.16);
  return { pos: look.clone().addScaledVector(n, d.bookDist).add(new THREE.Vector3(0, 1.32, 0)), look };
})();
// Behind the Curtain: 4th-wall backstage gallery wall placed behind the viewer (180° camera flip)
const backstageWall = createBackstageWall(BACKSTAGE_ITEMS, lang);
backstageWall.position.set(0, 5.0, 26.0);
backstageWall.rotation.y = Math.PI;
scene.add(backstageWall);
decor.push(backstageWall);
decorById.backstage = backstageWall;
const VIEW_BACKSTAGE = {
  pos: new THREE.Vector3(0, 5.0, 17.2),
  look: new THREE.Vector3(0, 4.95, 26.0),
};
function syncResponsiveCamera() {
  const aspect = innerWidth / innerHeight;
  camera.aspect = aspect;
  camera.fov = responsiveFov(aspect);
  camera.updateProjectionMatrix();
  VIEW_HAND.pos.set(0, aspect < 0.85 ? 6.8 : 6.2, aspect < 0.85 ? 17.5 : 15.2);
  const halfTanX = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * aspect;
  const safeHalfTanX = Math.max(halfTanX, 0.22);
  const tvDist = Math.max(10.8, 7.6 / safeHalfTanX);
  VIEW_TV.pos.set(0, 5.4, -9.14 + tvDist);

  // Pull left diploma & book cameras back on narrow portrait viewports so side text never clips
  const leftD = DECORATIONS.find((x) => x.id === "left"), leftObj = decorById.left;
  const n = new THREE.Vector3(Math.sin(leftObj.rotation.y), 0, Math.cos(leftObj.rotation.y));
  const leftDist = Math.max(leftD.dist, 1.55 / safeHalfTanX);
  VIEW_LEFT.pos.copy(VIEW_LEFT.look).addScaledVector(n, leftDist).add(new THREE.Vector3(0, 0.22, 0));
  const bookDist = Math.max(leftD.bookDist, 2.35 / safeHalfTanX);
  const bookElev = 0.92 * (bookDist / leftD.bookDist);
  VIEW_BOOK.pos.copy(VIEW_BOOK.look).addScaledVector(n, bookDist).add(new THREE.Vector3(0, bookElev, 0));
  const backDist = Math.max(8.8, 5.0 / safeHalfTanX);
  VIEW_BACKSTAGE.pos.set(0, 5.0, 26.0 - backDist);
}
syncResponsiveCamera();
const OVERVIEW_LOOK = new THREE.Vector3(0, 4.5, -14);
const OVERVIEW_VIEW = { pos: new THREE.Vector3(20, 23, 14), look: OVERVIEW_LOOK };
const orbitState = { yaw: 0.62, pitch: 0.52, dist: 39 };
function syncOverviewCamera() {
  const horiz = orbitState.dist * Math.cos(orbitState.pitch);
  OVERVIEW_VIEW.pos.set(
    OVERVIEW_LOOK.x + horiz * Math.sin(orbitState.yaw),
    OVERVIEW_LOOK.y + orbitState.dist * Math.sin(orbitState.pitch),
    OVERVIEW_LOOK.z + horiz * Math.cos(orbitState.yaw)
  );
}
syncOverviewCamera();

const MATH_STOP_VIEWS = {
  mountains: { pos: new THREE.Vector3(4.5, 9.2, -1.5),  look: new THREE.Vector3(25, 5.8, -26) },
  antenna:   { pos: new THREE.Vector3(0, 13.4, -3.2),   look: new THREE.Vector3(0, 12.8, -11.2) },
  grid:      { pos: new THREE.Vector3(0, 5.2, -15.5),   look: new THREE.Vector3(0, 2.5, -48) },
  overview:  OVERVIEW_VIEW,
};
let rightTourIndex = 0;
let tvSlideIndex = 0;
let view = VIEW_HAND;
const camPos = VIEW_HAND.pos.clone(), camLook = VIEW_HAND.look.clone();

// ---------- Cards (Physical Matte Data-Chip Cartridges) ----------
const geo = new THREE.BoxGeometry(CARD_W, CARD_H, 0.085);
const mid = (CARDS.length - 1) / 2;
function handGap() {
  const dist = Math.hypot(VIEW_HAND.pos.y - 2.85, VIEW_HAND.pos.z - 5.4);
  const visH = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const visW = visH * camera.aspect;
  const maxSpan = Math.max(3.2, visW * 0.86 - CARD_W * 1.15);
  return Math.min(2.15, maxSpan / Math.max(CARDS.length - 1, 1));
}
const chipEdgeMat = new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.65, metalness: 0.25 });
const chipBackMat = new THREE.MeshStandardMaterial({ color: 0x13161e, roughness: 0.72, metalness: 0.2 });
const cards = CARDS.map((data, i) => {
  const frontMat = new THREE.MeshBasicMaterial({
    map: cardTexture(data, lang, i, CARDS.length), transparent: true });
  const mesh = new THREE.Mesh(geo, [chipEdgeMat, chipEdgeMat, chipEdgeMat, chipEdgeMat, frontMat, chipBackMat]);
  mesh.userData = { i, hover: false, target: null, alpha: 1, frontMat };
  scene.add(mesh);
  return mesh;
});

const _handPos = new THREE.Vector3();
const _handEuler = new THREE.Euler();
const _handQuat = new THREE.Quaternion();
const _handOut = { pos: _handPos, q: _handQuat, scale: 1 };
const _dragQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.2, 0, 0));
function handPose(i, hover) {
  const t = i - mid;
  _handPos.set(
    t * handGap() * (hover ? 0.86 : 1),
    2.85 + (hover ? 1.15 : 0) - Math.abs(t) * 0.1,
    5.4 + Math.abs(t) * 0.09 + i * 0.06 + (hover ? 1.75 : 0)
  );
  _handEuler.set(hover ? -0.16 : -0.5, 0, hover ? 0 : -t * 0.075);
  _handQuat.setFromEuler(_handEuler);
  _handOut.scale = hover ? 1.42 : 1;
  return _handOut;
}
const _playedPose = {
  pos: new THREE.Vector3(0, 0.135, CELL_Z),
  q: new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)),
  scale: PLAYED_SCALE,
};
function playedPose() {
  return _playedPose;
}
cards.forEach((m, i) => { const p = handPose(i, false); m.position.copy(p.pos); m.quaternion.copy(p.q); });

// ---------- Landing effect ----------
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
  const t = now - fxStart;
  if (t > 1.2) { fxStart = -1; ring.material.opacity = 0; sparks.material.opacity = 0; return; }
  const k = t / 1.2;
  ring.scale.setScalar(1.2 + k * 5.5); ring.material.opacity = 1 - k;
  const pos = sparkGeo.attributes.position;
  for (let i = 0; i < SPARKS; i++) {
    vel[i].y -= 14 * dt;
    pos.setXYZ(i, pos.getX(i) + vel[i].x * dt, Math.max(0.05, pos.getY(i) + vel[i].y * dt), pos.getZ(i) + vel[i].z * dt);
  }
  pos.needsUpdate = true; sparks.material.opacity = 1 - k * k;
}

// ---------- UI & Action Bar ----------
const TARGETS = { academic: "left", programming: "tv", creative: "right" };
let target = null;
let played = null;

const hint = document.getElementById("hint");
const actionBar = document.getElementById("action-bar");
const captionEl = document.getElementById("caption");
const cycleUI = document.getElementById("cycle");
const cycleCount = document.getElementById("cycle-count");
const linksEl = document.getElementById("links");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const backBtn = document.getElementById("back-btn");
const langButtons = [...document.querySelectorAll("#lang-toggle button")];

// ---------- Background music + Track Switcher (#12) + Live DJ Synth (#16) ----------
const bgmBtn = document.getElementById("bgm-toggle");
const tracksBtn = document.getElementById("tracks-toggle");
const musicDrawer = document.getElementById("music-drawer");
const musicDrawerClose = document.getElementById("music-drawer-close");
const mdTracksEl = document.getElementById("md-tracks");
const spotifyToggle = document.getElementById("spotify-toggle");
const spotifyWrap = document.getElementById("spotify-embed-wrap");

const bgm = new Audio("./assets/bgm.mp3");
bgm.loop = true;
const audioEngine = createAudioEngine({ bgmEl: bgm });

function sampleAudioBands() {
  return audioEngine.sampleBands();
}

function syncBgmBtn() {
  const active = !audioEngine.isMuted();
  if (bgmBtn) {
    bgmBtn.setAttribute("aria-pressed", String(active));
    bgmBtn.textContent = active ? "♫ ON" : "♫ OFF";
  }
  if (mdTracksEl) {
    const cur = audioEngine.getTrackIndex();
    mdTracksEl.querySelectorAll(".md-track").forEach((b, i) => {
      b.classList.toggle("active", i === cur && active);
    });
  }
}

if (mdTracksEl) {
  BGM_TRACKS.forEach((tr, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "md-track";
    b.textContent = `${i + 1}. ${tr.name}`;
    b.addEventListener("click", () => {
      audioEngine.selectTrack(i);
      syncBgmBtn();
      remoteHost?.broadcast();
    });
    mdTracksEl.appendChild(b);
  });
}

if (tracksBtn && musicDrawer) {
  const setDrawerOpen = (open) => {
    musicDrawer.hidden = !open;
    tracksBtn.setAttribute("aria-expanded", String(open));
  };
  tracksBtn.addEventListener("click", () => setDrawerOpen(musicDrawer.hidden));
  if (musicDrawerClose) musicDrawerClose.addEventListener("click", () => setDrawerOpen(false));
}

if (bgmBtn) {
  bgmBtn.addEventListener("click", () => {
    audioEngine.setMuted(!audioEngine.isMuted());
    syncBgmBtn();
    remoteHost?.broadcast();
  });
}
syncBgmBtn();
audioEngine.tryStart();
const unlockBgm = () => {
  audioEngine.tryStart();
  if (!bgm.paused || audioEngine.isMuted() || audioEngine.getTrackIndex() !== 0) {
    removeEventListener("pointerdown", unlockBgm);
    removeEventListener("keydown", unlockBgm);
  }
};
addEventListener("pointerdown", unlockBgm);
addEventListener("keydown", unlockBgm);
const mathChip = document.getElementById("math-chip");
const mathNameEl = document.getElementById("math-name");
const mathEqEl = document.getElementById("math-eq");
const mathTEl = document.getElementById("math-t");
const mathCtaEl = document.getElementById("math-cta");
const formulaPlaque = document.getElementById("formula-plaque");
const plaqueKicker = document.getElementById("plaque-kicker");
const plaqueMath = document.getElementById("plaque-math");
const plaqueSub = document.getElementById("plaque-sub");
const plaqueCtaEl = document.getElementById("plaque-cta");
const guideBtn = document.getElementById("guide-toggle");
const tourOverlay = document.getElementById("tour-overlay");
const tourBadgeEl = document.getElementById("tour-badge");
const tourTitleEl = document.getElementById("tour-title");
const tourBodyEl = document.getElementById("tour-body");
const tourDotsEl = document.getElementById("tour-dots");
const tourPrevBtn = document.getElementById("tour-prev");
const tourNextBtn = document.getElementById("tour-next");
const tourSkipBtn = document.getElementById("tour-skip");

const FRAC = (num, den) => `<span class="math-frac"><span>${num}</span><span>${den}</span></span>`;
const MOUNTAIN_PLAQUES = {
  harmonic: {
    main: `<span class="math-var">y</span>(<span class="math-var">x, z, t</span>) = <span class="math-var">A</span>(<span class="math-var">x</span>) · (&Sigma;<sub>k=1</sub><sup>4</sup> ${FRAC("1", "2<sup>k&minus;1</sup>")} |sin(&omega;<sub>k</sub><span class="math-var">x</span> + &phi;<sub>k</sub><span class="math-var">z'</span>) cos(&psi;<sub>k</sub><span class="math-var">z'</span> &minus; &omega;<sub>k</sub><span class="math-var">x</span>)|)<sup>1.25</sup>`,
    sub: "z' = z + vt  (v = 2.2 u/s) · Ridged Harmonic fBm",
  },
  gabor: {
    main: `<span class="math-var">y</span>(<span class="math-var">x, z, t</span>) = <span class="math-var">A</span>(<span class="math-var">x</span>) · &Sigma; cos<sup>2</sup>(<span class="math-var">k<sub>x</sub>x</span> + <span class="math-var">k<sub>z</sub>z'</span>) · <span class="math-var">e</span><sup>&minus;&alpha; sin<sup>2</sup>(0.35z')</sup>`,
    sub: "z' = z + vt · 2D Gabor Wavelet Packets",
  },
  bessel: {
    main: `<span class="math-var">y</span>(<span class="math-var">x, z, t</span>) = <span class="math-var">A</span>(<span class="math-var">x</span>) · |<span class="math-var">J</span><sub>0</sub>(<span class="math-var">r</span><sub>1</sub>) + <span class="math-var">J</span><sub>0</sub>(<span class="math-var">r</span><sub>2</sub>)|`,
    sub: "J₀(r) ≈ cos(r − π/4) / √(1 + 0.25r) · Radial Interference",
  },
  chebyshev: {
    main: `<span class="math-var">y</span>(<span class="math-var">x, z, t</span>) = <span class="math-var">A</span>(<span class="math-var">x</span>) · |<span class="math-var">T</span><sub>3</sub>(sin 0.95<span class="math-var">x</span>) · <span class="math-var">T</span><sub>2</sub>(cos 0.85<span class="math-var">z'</span>)|`,
    sub: "T₃(u) = 4u³ − 3u,  T₂(u) = 2u² − 1 · Chebyshev Peaks",
  },
};
const ANTENNA_PLAQUES = {
  standing: {
    main: `${FRAC("&part;<sup>2</sup><span class='math-var'>u</span>", "&part;<span class='math-var'>t</span><sup>2</sup>")} = <span class="math-var">c</span><sup>2</sup> ${FRAC("&part;<sup>2</sup><span class='math-var'>u</span>", "&part;<span class='math-var'>x</span><sup>2</sup>")}`,
    sub: "u(x, t) = A·sin(πx/L)·sin(nπx/L + ωt) · 1D Standing Wave",
  },
  packet: {
    main: `&psi;(<span class="math-var">x, t</span>) = <span class="math-var">A</span>·<span class="math-var">e</span><sup>&minus;(<span class="math-var">x</span> &minus; <span class="math-var">x</span><sub>0</sub>(<span class="math-var">t</span>))<sup>2</sup> / 2&sigma;<sup>2</sup></sup> cos(<span class="math-var">kx</span> &minus; &omega;<span class="math-var">t</span>)`,
    sub: "x₀(t) = ½ + 0.32 sin(3.6t) · Gaussian Wave Packet",
  },
  fourier: {
    main: `<span class="math-var">f</span>(<span class="math-var">x, t</span>) = ${FRAC("4", "&pi;")} &Sigma;<sub>m=1</sub><sup>4</sup> ${FRAC("sin((2m&minus;1)(<span class='math-var'>kx</span> + &omega;<span class='math-var'>t</span>))", "2m &minus; 1")}`,
    sub: "Odd harmonic superposition · Fourier Square-Wave Synthesis",
  },
  lissajous: {
    main: `<span class="math-var">y</span> = <span class="math-var">A</span> sin(3&pi;<span class="math-var">u</span> + &omega;<sub>1</sub><span class="math-var">t</span>), &nbsp; <span class="math-var">z</span> = <span class="math-var">B</span> sin(5&pi;<span class="math-var">u</span> + &omega;<sub>2</sub><span class="math-var">t</span>)`,
    sub: "p : q = 3 : 5 · 3D Helical Lissajous Ribbon",
  },
};
const GRID_PLAQUES = {
  lattice: {
    main: `<span class="math-var">L</span>(<span class="math-var">x, z, t</span>) = 1 &minus; min${FRAC("|fract(<span class='math-var'>p</span> &minus; &frac12;) &minus; &frac12;|", "fwidth(<span class='math-var'>p</span>)")}`,
    sub: "p = (x / 2.6, (z + vt) / 2.6) · Perspective Euclidean Lattice",
  },
  gravity: {
    main: `<span class="math-var">p'</span> = <span class="math-var">p</span> + &alpha; ${FRAC("<span class='math-var'>c</span>", "‖<span class='math-var'>c</span>‖")} · ${FRAC("sin(0.42‖<span class='math-var'>c</span>‖ &minus; &omega;<span class='math-var'>t</span>)", "1 + 0.06‖<span class='math-var'>c</span>‖")}`,
    sub: "c = (x, z + 32) · Spacetime Gravity Well Metric",
  },
  hyperbolic: {
    main: `<span class="math-var">p'</span> = (<span class="math-var">p<sub>x</sub></span>(0.85 + 0.28 cosh <span class="math-var">z̃</span>), &nbsp; <span class="math-var">p<sub>z</sub></span> + 0.52 sin(0.24<span class="math-var">x</span> &minus; &omega;<span class="math-var">t</span>))`,
    sub: "Non-Euclidean hyperbolic warp lattice",
  },
};

function syncFormulaPlaque() {
  if (!formulaPlaque) return;
  if (!played || target !== "right") {
    formulaPlaque.hidden = true;
    return;
  }
  const galleryCount = decorById.right.userData.count;
  const stopIdx = rightTourIndex - galleryCount;
  if (stopIdx < 0) {
    formulaPlaque.hidden = true;
    return;
  }
  const stop = DIORAMA_MATH_STOPS[stopIdx];
  if (!stop || stop.noPlaque) {
    formulaPlaque.hidden = true;
    return;
  }
  const loc = stop[lang] || stop.es;
  plaqueKicker.textContent = loc.label;
  let eqData;
  if (stop.id === "mountains") {
    eqData = MOUNTAIN_PLAQUES[backdrop.getFormula().id] || MOUNTAIN_PLAQUES.harmonic;
  } else if (stop.id === "antenna") {
    eqData = ANTENNA_PLAQUES[tv.getWaveFormula().id] || ANTENNA_PLAQUES.standing;
  } else {
    eqData = GRID_PLAQUES[backdrop.getGridFormula().id] || GRID_PLAQUES.lattice;
  }
  plaqueMath.innerHTML = eqData.main;
  plaqueSub.textContent = eqData.sub;
  formulaPlaque.hidden = false;
}

function syncMathChip() {
  if (!mathChip) return;
  const fL = backdrop.getSideFormula("left");
  const fR = backdrop.getSideFormula("right");
  const nameL = fL.name[lang] || fL.name.es;
  const nameR = fR.name[lang] || fR.name.es;
  mathNameEl.textContent = fL.id === fR.id ? `f(x,z,t) · ${nameR}` : `L:${nameL} | R:${nameR}`;
  mathEqEl.textContent = fR.eq;
  syncFormulaPlaque();
}
let mathFlashTimer = 0;
function flashMathChip() {
  if (!mathChip) return;
  mathChip.classList.add("math-flash");
  clearTimeout(mathFlashTimer);
  mathFlashTimer = setTimeout(() => mathChip.classList.remove("math-flash"), 280);
}
if (mathChip) {
  mathChip.addEventListener("click", () => {
    backdrop.cycleFormula();
    syncMathChip();
    flashMathChip();
  });
}
if (formulaPlaque) {
  formulaPlaque.addEventListener("click", () => {
    const galleryCount = decorById.right.userData.count;
    const stop = DIORAMA_MATH_STOPS[rightTourIndex - galleryCount];
    if (!stop) return;
    if (stop.id === "mountains") backdrop.cycleFormula();
    else if (stop.id === "antenna") tv.cycleWaveFormula();
    else if (stop.id === "grid") backdrop.cycleGridFormula();
    syncMathChip();
  });
}

function renderLinks(links) {
  linksEl.textContent = "";
  if (!links || !links.length) {
    linksEl.hidden = true;
    return;
  }
  for (const l of links) {
    if (l.action === "copy-email") {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "neon-btn";
      btn.dataset.action = "copy-email";
      btn.textContent = l.label;
      btn.addEventListener("click", () => copyEmailToButton(btn));
      linksEl.appendChild(btn);
      continue;
    }
    const a = document.createElement("a");
    a.className = "neon-btn";
    a.href = l.url;
    a.textContent = l.label;
    if (!l.url.startsWith("mailto:")) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    linksEl.appendChild(a);
  }
  linksEl.hidden = false;
}

let qrViewActive = false;

function makeActionBtn(label, onClick) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "neon-btn";
  btn.textContent = label;
  btn.addEventListener("click", onClick);
  return btn;
}

// Unified bottom action dock renderer so QR, TV, Book, Certificates, and Gallery
// share identical layout, spacing, caption handling, and back-button behavior.
function renderActionDock({ showCycle = false, counter = "", caption = "", links = [], actions = [] } = {}) {
  cycleUI.hidden = !showCycle;
  if (showCycle) cycleCount.textContent = counter;
  captionEl.textContent = caption || "";
  captionEl.hidden = !caption;
  renderLinks(links);
  if (actions.length) {
    for (const act of actions) linksEl.appendChild(makeActionBtn(act.label, act.onClick));
    linksEl.hidden = false;
  }
  backBtn.textContent = tr().backLabel;
  actionBar.hidden = false;
  syncFormulaPlaque();
}

function renderQRPairingActions(screenData) {
  const copyLabel = screenData.copyLabel || "Copy link";
  const copiedLabel = screenData.copiedLabel || "Copied!";
  renderActionDock({
    showCycle: false,
    caption: screenData.title || (lang === "es" ? "Control Remoto (QR)" : "Phone Remote (QR)"),
    actions: [{
      label: copyLabel,
      onClick: async (e) => {
        const btn = e.currentTarget;
        try {
          await navigator.clipboard.writeText(screenData.url);
          btn.textContent = copiedLabel;
          setTimeout(() => { btn.textContent = copyLabel; }, 1600);
        } catch { /* ignore */ }
      },
    }],
  });
}

function jumpToTVSlide(slideIdx) {
  const tvCard = cards.find((c) => CARDS[c.userData.i].target === "tv");
  if (!tvCard) return;
  qrViewActive = false;
  tv.clearQR();
  tvApps?.closeAll(true);
  played = tvCard; target = "tv"; seqT0 = -1; fxArmed = false; tvIsOn = true;
  tvSlideIndex = ((slideIdx % TV_SLIDES.length) + TV_SLIDES.length) % TV_SLIDES.length;
  tv.turnOn(performance.now() / 1000, TV_SLIDES[tvSlideIndex], tvSlideIndex);
  view = VIEW_TV;
  syncActionBar();
  syncHint();
  remoteHost?.broadcast();
}

function jumpToGalleryModel(modelIdx) {
  const galCard = cards.find((c) => CARDS[c.userData.i].target === "right");
  if (!galCard) return;
  qrViewActive = false;
  tv.clearQR();
  tvApps?.closeAll(true);
  played = galCard; target = "right"; seqT0 = -1; fxArmed = false; tvIsOn = false; tv.turnOff();
  rightTourIndex = modelIdx;
  applyRightTourView();
  syncActionBar();
  syncHint();
  remoteHost?.broadcast();
}

function jumpToBackstage(itemIdx = 0) {
  const bsCard = cards.find((c) => CARDS[c.userData.i].target === "backstage");
  if (!bsCard) return;
  qrViewActive = false;
  tv.clearQR();
  tvApps?.closeAll(true);
  played = bsCard; target = "backstage"; seqT0 = -1; fxArmed = false; tvIsOn = false; tv.turnOff();
  backstageWall.userData.goto(itemIdx);
  view = VIEW_BACKSTAGE;
  syncActionBar();
  syncHint();
  remoteHost?.broadcast();
}
function jumpToBookChapter(chapterIdx) {
  const bookCard = cards.find((c) => CARDS[c.userData.i].target === "book");
  if (!bookCard) return;
  qrViewActive = false;
  tv.clearQR();
  tvApps?.closeAll(true);
  played = bookCard; target = "book"; seqT0 = -1; fxArmed = false; tvIsOn = false; tv.turnOff();
  decorById.left.userData.book.setIndex(chapterIdx);
  view = VIEW_BOOK;
  syncActionBar();
  syncHint();
  remoteHost?.broadcast();
}

function syncActionBar() {
  if (qrViewActive) {
    const data = remoteHost?.getScreenData();
    if (data) renderQRPairingActions(data);
    return;
  }
  if (!played) {
    actionBar.hidden = true;
    cycleUI.hidden = true;
    captionEl.hidden = true;
    linksEl.hidden = true;
    syncFormulaPlaque();
    return;
  }
  if (target === "backstage") {
    const bs = backstageWall.userData;
    const meta = bs.getMeta ? bs.getMeta(lang) : { caption: "", links: [] };
    const actions = bs.index === 2
      ? [{ label: lang === "es" ? "🧊 Ver Sello Dimir 3D" : "🧊 View 3D Dimir Signet", onClick: () => jumpToGalleryModel(5) }]
      : [];
    renderActionDock({ showCycle: true, counter: `${bs.index + 1} / ${bs.count}`, caption: meta.caption, links: meta.links, actions });
    return;
  }
  if (target === "book") {
    const b = decorById.left.userData.book;
    const meta = b.getMeta ? b.getMeta(lang) : { caption: "", links: [] };
    const actions = BOOK_CHAPTERS[b.index]?.parsonsChapter
      ? [{ label: lang === "es" ? "🧩 Demo Parsons (TV)" : "🧩 Parsons Demo (TV)", onClick: () => tvApps.openParsons() }]
      : [];
    renderActionDock({ showCycle: true, counter: `${b.index + 1} / ${b.count}`, caption: meta.caption, links: meta.links, actions });
    return;
  }
  if (target === "left") {
    const d = decorById.left.userData;
    const meta = d.getMeta ? d.getMeta(lang) : { caption: "", links: [] };
    renderActionDock({ showCycle: true, counter: `${d.index + 1} / ${d.count}`, caption: meta.caption, links: meta.links });
    return;
  }
  if (target === "right") {
    const d = decorById.right.userData;
    const total = d.count + DIORAMA_MATH_STOPS.length;
    if (rightTourIndex < d.count) {
      const meta = d.getMeta ? d.getMeta(lang) : { caption: "", links: [] };
      const actionsByModel = {
        0: [
          { label: lang === "es" ? "📺 Ver en TV (Diorama)" : "📺 View on TV (Diorama)", onClick: () => jumpToTVSlide(3) },
          { label: ">_ CLI (TV)", onClick: () => tvApps.openCli() },
        ],
        1: [{ label: lang === "es" ? "📺 Ver en TV (SPEL)" : "📺 View on TV (SPEL)", onClick: () => jumpToTVSlide(2) }],
        2: [{ label: lang === "es" ? "📺 Ver en TV (SPEL)" : "📺 View on TV (SPEL)", onClick: () => jumpToTVSlide(2) }],
        3: [
          { label: "🧩 Parsons (TV)", onClick: () => tvApps.openParsons() },
          { label: lang === "es" ? "📖 Ver tesis (Libro)" : "📖 View Thesis (Book)", onClick: () => jumpToBookChapter(2) },
        ],
        4: [{ label: lang === "es" ? "📺 Ver en TV (FinOps)" : "📺 View on TV (FinOps)", onClick: () => jumpToTVSlide(0) }],
        5: [{ label: lang === "es" ? "🎭 Detrás del Telón (Dimir)" : "🎭 Behind the Curtain (Dimir)", onClick: () => jumpToBackstage(2) }],
      };
      renderActionDock({
        showCycle: true,
        counter: `${rightTourIndex + 1} / ${total}`,
        caption: meta.caption,
        links: meta.links,
        actions: actionsByModel[rightTourIndex] || [],
      });
    } else {
      const stop = DIORAMA_MATH_STOPS[rightTourIndex - d.count];
      const loc = stop[lang] || stop.es;
      renderActionDock({
        showCycle: true,
        counter: `${rightTourIndex + 1} / ${total}`,
        caption: loc.caption,
        actions: [{ label: ">_ CLI (TV)", onClick: () => tvApps.openCli() }],
      });
    }
    return;
  }
  if (target === "tv" && view === VIEW_TV) {
    const slide = TV_SLIDES[tvSlideIndex] || TV_SLIDES[0];
    const loc = slide[lang] || slide.es;
    const links = (slide.links || []).map((l) => ({ url: l.url, label: l.label[lang] || l.label.es }));
    const modelForSlide = { 0: 4, 2: 1, 3: 0 }[tvSlideIndex];
    const actions = modelForSlide !== undefined
      ? [{ label: lang === "es" ? "🧊 Ver modelo 3D" : "🧊 View 3D Model", onClick: () => jumpToGalleryModel(modelForSlide) }]
      : [];
    renderActionDock({
      showCycle: true,
      counter: `${tvSlideIndex + 1} / ${TV_SLIDES.length}`,
      caption: `${loc.title} · ${loc.sub}`,
      links,
      actions,
    });
  }
}

function syncHint() {
  const s = tr();
  if (qrViewActive) {
    hint.textContent = s.hintTV;
  } else if (!played) {
    hint.textContent = s.hintIdle;
  } else if (target !== "tv" && view !== VIEW_TOP) {
    hint.textContent = s.hintCycle;
  } else if (target === "tv" && view === VIEW_TV) {
    hint.textContent = s.hintCycle;
  } else {
    hint.textContent = s.hintMat;
  }
}

function applyLangUI() {
  const s = tr();
  document.documentElement.lang = lang;
  document.title = s.pageTitle;
  prevBtn.setAttribute("aria-label", s.prevLabel);
  nextBtn.setAttribute("aria-label", s.nextLabel);
  backBtn.textContent = s.backLabel;
  if (mathCtaEl) mathCtaEl.textContent = s.mathCta;
  if (plaqueCtaEl) plaqueCtaEl.textContent = s.plaqueCta;
  if (guideBtn) guideBtn.textContent = s.guideBtn;
  langButtons.forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang)));
  syncHint();
  syncActionBar();
  syncMathChip();
  if (tourOpen) renderTourStep();
}

// ---------- Skippable Intro Tourist Guide ----------
let tourOpen = false;
let tourStep = 0;
let spotlightEl = null;
function clearSpotlight() {
  if (spotlightEl) {
    spotlightEl.classList.remove("tour-spotlight");
    spotlightEl = null;
  }
}
function renderTourStep() {
  if (!tourOverlay) return;
  const s = tr();
  const step = TOUR_STEPS[tourStep] || TOUR_STEPS[0];
  const loc = step[lang] || step.es;
  tourBadgeEl.textContent = `${s.tourBadge} · ${tourStep + 1} / ${TOUR_STEPS.length}`;
  tourTitleEl.textContent = loc.title;
  tourBodyEl.textContent = loc.body;
  tourSkipBtn.textContent = s.tourSkip;
  tourPrevBtn.textContent = s.tourPrev;
  tourPrevBtn.hidden = tourStep === 0;
  tourNextBtn.textContent = tourStep === TOUR_STEPS.length - 1 ? s.tourDone : s.tourNext;
  tourDotsEl.textContent = "";
  TOUR_STEPS.forEach((_, idx) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "tour-dot" + (idx === tourStep ? " active" : "");
    dot.setAttribute("aria-label", `${idx + 1} / ${TOUR_STEPS.length}`);
    dot.addEventListener("click", () => { tourStep = idx; renderTourStep(); });
    tourDotsEl.appendChild(dot);
  });
  clearSpotlight();
  if (step.spotlight) {
    const el = document.querySelector(step.spotlight);
    if (el) {
      el.classList.add("tour-spotlight");
      spotlightEl = el;
    }
  }
}
function openTour(startIdx = 0) {
  if (!tourOverlay) return;
  tourStep = Math.max(0, Math.min(startIdx, TOUR_STEPS.length - 1));
  tourOpen = true;
  tourOverlay.hidden = false;
  renderTourStep();
  tourNextBtn?.focus();
}
function closeTour(markSeen = true) {
  if (!tourOverlay) return;
  tourOpen = false;
  tourOverlay.hidden = true;
  clearSpotlight();
  if (markSeen) {
    try { localStorage.setItem("cv-tour-done", "1"); } catch { /* ignore */ }
  }
}
guideBtn?.addEventListener("click", () => openTour(0));
tourSkipBtn?.addEventListener("click", () => closeTour(true));
tourPrevBtn?.addEventListener("click", () => {
  if (tourStep > 0) { tourStep--; renderTourStep(); }
});
tourNextBtn?.addEventListener("click", () => {
  if (tourStep < TOUR_STEPS.length - 1) { tourStep++; renderTourStep(); }
  else closeTour(true);
});
tourOverlay?.addEventListener("click", (e) => {
  if (e.target === tourOverlay) closeTour(true);
});

let remoteHost = null;

function setLang(nextLang) {
  if (nextLang !== "es" && nextLang !== "en") return;
  if (nextLang === lang) return;
  lang = nextLang;
  try { localStorage.setItem("cv-lang", lang); } catch { /* ignore */ }
  cards.forEach((m, i) => {
    const old = m.userData.frontMat.map;
    m.userData.frontMat.map = cardTexture(CARDS[i], lang, i, CARDS.length);
    m.userData.frontMat.needsUpdate = true;
    if (old) old.dispose();
  });
  tv.setLang(lang);
  decor.forEach((o) => o.userData.setLang?.(lang));
  applyLangUI();
  remoteHost?.syncLang();
  remoteHost?.broadcast();
}

langButtons.forEach((btn) => {
  btn.addEventListener("click", () => setLang(btn.dataset.lang));
});

function applyRightTourView() {
  const d = decorById.right.userData;
  if (rightTourIndex < d.count) {
    d.goto(rightTourIndex);
    view = VIEW_RIGHT;
  } else {
    const stop = DIORAMA_MATH_STOPS[rightTourIndex - d.count];
    view = MATH_STOP_VIEWS[stop.id] || VIEW_RIGHT;
  }
}

function cycleBy(dir) {
  if (target === "tv") {
    tvSlideIndex = (tvSlideIndex + dir + TV_SLIDES.length) % TV_SLIDES.length;
    tv.turnOn(performance.now() / 1000, TV_SLIDES[tvSlideIndex], tvSlideIndex);
    syncActionBar();
    remoteHost?.broadcast();
    return;
  }
  if (target === "book") {
    decorById.left.userData.book.cycle(dir);
    syncActionBar();
    return;
  }
  if (target === "right") {
    const total = decorById.right.userData.count + DIORAMA_MATH_STOPS.length;
    rightTourIndex = (rightTourIndex + dir + total) % total;
    applyRightTourView();
    syncActionBar();
    return;
  }
  const d = decorById[target];
  if (!d || !d.userData.cycle) return;
  d.userData.cycle(dir);
  syncActionBar();
}
prevBtn.addEventListener("click", () => cycleBy(-1));
nextBtn.addEventListener("click", () => cycleBy(1));
backBtn.addEventListener("click", () => back());

// ---------- Play sequence ----------
let seqT0 = -1, tvIsOn = false;
function updateSeq(now) {
  if (seqT0 < 0) return;
  const e = now - seqT0;
  if (target !== "tv") {
    traces.update(Math.min(Math.max((e - 0.12) / 0.55, 0), 1));
    if (e > 0.65 && view === VIEW_TOP) {
      if (target === "right") {
        rightTourIndex = 0;
        applyRightTourView();
      } else if (target === "backstage") {
        view = VIEW_BACKSTAGE;
        backstageWall.userData.goto(0);
      } else if (target === "book") {
        view = VIEW_BOOK;
        const b = decorById.left.userData.book;
        const slot = CARDS[played.userData.i].slot;
        if (slot != null) b.goto(slot);
      } else {
        view = VIEW_LEFT;
        const d = decorById.left.userData;
        const slot = CARDS[played.userData.i].slot;
        if (slot != null) d.goto(slot);
      }
      syncActionBar();
      syncHint();
    }
    return;
  }
  if (e > 0.4 && view === VIEW_TOP) view = VIEW_MID;
  traces.update(Math.min(Math.max((e - 0.32) / 0.68, 0), 1));
  if (e > 1.1 && !tvIsOn) {
    tvIsOn = true;
    tvSlideIndex = 0;
    tv.turnOn(now, TV_SLIDES[tvSlideIndex], tvSlideIndex);
  }
  if (e > 1.6 && view === VIEW_MID) {
    view = VIEW_TV;
    syncActionBar();
    syncHint();
  }
}

function play(m) {
  qrViewActive = false;
  tv.clearQR();
  tvApps?.closeAll(true);
  played = m; view = VIEW_TOP; fxArmed = true;
  const card = CARDS[m.userData.i];
  target = card.target || TARGETS[card.style] || "tv";
  traces.randomize(target);
  syncHint();
}
function back() {
  qrViewActive = false;
  tv.clearQR();
  tvApps?.closeAll(true);
  played = null; view = VIEW_HAND; fxArmed = false;
  seqT0 = -1; tvIsOn = false; tv.turnOff(); traces.hide(); target = null;
  syncActionBar();
  syncHint();
  remoteHost?.broadcast();
}

// ---------- Input ----------
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
function pick(e) {
  mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const hits = ray.intersectObjects(cards);
  return hits.length ? hits[0].object : null;
}
function pickTVControl(e) {
  mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const hits = ray.intersectObjects(tv.controls, false);
  return hits.length ? hits[0].object.userData.tvControl : null;
}

function activateTVControl(ctrl) {
  if (!ctrl) return;
  if (ctrl.action === "knob") {
    tv.spinKnob(ctrl.side);
    backdrop.cycleSideFormula(ctrl.side);
    syncMathChip();
  } else if (ctrl.action === "figure") {
    tv.setHolo(ctrl.index);
  } else if (ctrl.action === "reset") {
    tv.triggerCRTReset(performance.now() / 1000);
    back();
  }
  remoteHost?.broadcast();
}

const PLAY_LINE = 0.55;
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -6.8);
let drag = null;
let tvCtrlDown = null;
let orbitDrag = null;

function aboveLine(e) { return e.clientY < innerHeight * PLAY_LINE; }
function isUIEvent(e) {
  return Boolean(e.target && e.target.closest && e.target.closest("#action-bar, #top-controls, #top-menu, #math-chip, #formula-plaque, #remote-modal, #parsons-overlay, #cli-overlay, #music-drawer, #tour-overlay"));
}

addEventListener("pointerdown", (e) => {
  if (isUIEvent(e)) return;
  if (view === OVERVIEW_VIEW) {
    orbitDrag = { x: e.clientX, y: e.clientY };
    renderer.domElement.style.cursor = "grabbing";
    return;
  }
  const ctrl = (!played || target === "tv") ? pickTVControl(e) : null;
  if (ctrl) { tvCtrlDown = ctrl; return; }
  if (played || qrViewActive) return;
  const h = pick(e);
  if (h) drag = { m: h, x: e.clientX, y: e.clientY, moved: false, armed: false, point: h.position.clone() };
});
addEventListener("pointermove", (e) => {
  if (orbitDrag) {
    const dx = e.clientX - orbitDrag.x;
    const dy = e.clientY - orbitDrag.y;
    orbitDrag.x = e.clientX;
    orbitDrag.y = e.clientY;
    orbitState.yaw -= dx * 0.007;
    orbitState.pitch = THREE.MathUtils.clamp(orbitState.pitch + dy * 0.0055, 0.14, 1.32);
    syncOverviewCamera();
    return;
  }
  if (drag) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) drag.moved = true;
    if (drag.moved) {
      mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
      ray.setFromCamera(mouse, camera);
      ray.ray.intersectPlane(dragPlane, drag.point);
      drag.point.y = Math.max(drag.point.y, 0.6);
      drag.armed = aboveLine(e);
      hint.textContent = drag.armed ? tr().hintRelease : tr().hintDragUp;
    }
    return;
  }
  if (view === OVERVIEW_VIEW) {
    renderer.domElement.style.cursor = "grab";
    return;
  }
  const ctrl = (!played || target === "tv") && !isUIEvent(e) ? pickTVControl(e) : null;
  const h = played || qrViewActive || isUIEvent(e) || ctrl ? null : pick(e);
  cards.forEach((m) => (m.userData.hover = m === h));
  renderer.domElement.style.cursor = ctrl ? "pointer" : h ? "grab" : "default";
});
addEventListener("pointerup", (e) => {
  if (orbitDrag) {
    orbitDrag = null;
    renderer.domElement.style.cursor = view === OVERVIEW_VIEW ? "grab" : "default";
    return;
  }
  if (isUIEvent(e)) return;
  if (tvCtrlDown) {
    const ctrl = tvCtrlDown; tvCtrlDown = null;
    activateTVControl(ctrl);
    return;
  }
  if (view === OVERVIEW_VIEW) return;
  if (played || qrViewActive) { back(); return; }
  if (!drag) return;
  const d = drag; drag = null;
  syncHint();
  if (!d.moved || aboveLine(e)) play(d.m);
});
let lastWheelT = 0;
let lastWheelEvtT = 0;
let wheelLocked = false;
addEventListener("wheel", (e) => {
  if (tourOpen || e.ctrlKey || e.metaKey) return;
  const scale = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 300 : 1;
  const dy = e.deltaY * scale;
  const dx = e.deltaX * scale;
  if (view === OVERVIEW_VIEW) {
    e.preventDefault();
    orbitState.dist = THREE.MathUtils.clamp(orbitState.dist + dy * 0.03, 14, 82);
    syncOverviewCamera();
    return;
  }
  if (
    played &&
    (target === "tv" || target === "left" || target === "right" || target === "book" || target === "backstage") &&
    !tvApps?.isActive()
  ) {
    const delta = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
    if (Math.abs(delta) < 8) return;
    e.preventDefault();
    const now = performance.now();
    if (now - lastWheelEvtT > 140) wheelLocked = false;
    lastWheelEvtT = now;
    if (wheelLocked && (now - lastWheelT < 320 || Math.abs(delta) < 80)) return;
    wheelLocked = true;
    lastWheelT = now;
    cycleBy(delta > 0 ? 1 : -1);
  }
}, { passive: false });
addEventListener("keydown", (e) => {
  if (tourOpen) {
    if (e.key === "Escape") { closeTour(true); return; }
    if (e.key === "ArrowRight" || (e.key === "Enter" && !(e.target && e.target.closest && e.target.closest("#tour-overlay button")))) {
      e.preventDefault();
      if (tourStep < TOUR_STEPS.length - 1) { tourStep++; renderTourStep(); }
      else closeTour(true);
      return;
    }
    if (e.key === "ArrowLeft" && tourStep > 0) {
      e.preventDefault();
      tourStep--;
      renderTourStep();
      return;
    }
    return;
  }
  if (e.key === "Escape" && (played || qrViewActive || tvApps?.isActive())) back();
  if (played && (target === "tv" || target === "left" || target === "right" || target === "book" || target === "backstage") && !tvApps?.isActive()) {
    if (e.key === "ArrowRight") cycleBy(1);
    if (e.key === "ArrowLeft") cycleBy(-1);
  }
});
addEventListener("resize", () => {
  syncResponsiveCamera();
  bloom.resize(innerWidth, innerHeight);
});

applyLangUI();
try {
  if (!localStorage.getItem("cv-tour-done")) openTour(0);
} catch { /* ignore */ }

function jumpToOverview() {
  const galleryCard = cards.find((m) => CARDS[m.userData.i].target === "right");
  if (!galleryCard) return;
  if (!played || target !== "right") {
    if (played) back();
    play(galleryCard);
    seqT0 = -1;
    fxArmed = false;
  }
  const galleryCount = decorById.right.userData.count;
  rightTourIndex = galleryCount + DIORAMA_MATH_STOPS.length - 1;
  applyRightTourView();
  syncActionBar();
  syncHint();
}

function getRemoteSnapshot() {
  const galleryCount = decorById.right.userData.count;
  const totalRight = galleryCount + DIORAMA_MATH_STOPS.length;
  const isOverview = view === OVERVIEW_VIEW;
  let nowLabel = "";
  if (played) {
    const c = CARDS[played.userData.i];
    const loc = c[lang] || c.es;
    nowLabel = loc.title;
    if (target === "right") {
      if (rightTourIndex >= galleryCount) {
        const st = DIORAMA_MATH_STOPS[rightTourIndex - galleryCount];
        nowLabel = (st[lang] || st.es).label;
      } else {
        nowLabel = `${loc.title} (${rightTourIndex + 1}/${totalRight})`;
      }
    }
  }
  return {
    lang,
    bgmOn: !audioEngine.isMuted(),
    trackIndex: audioEngine.getTrackIndex(),
    trackName: audioEngine.getTrack().name,
    djState: audioEngine.getDjState(),
    playedIndex: played ? played.userData.i : null,
    target,
    isOverview,
    nowLabel,
    view: view === VIEW_HAND ? "hand" : view === VIEW_TV ? "tv" : view === VIEW_LEFT ? "left"
      : view === VIEW_BOOK ? "book"
      : view === VIEW_BACKSTAGE ? "backstage"
      : view === VIEW_RIGHT || Object.values(MATH_STOP_VIEWS).includes(view) ? "right" : "transition",
    cycleIndex: target === "tv" ? tvSlideIndex : target === "right" ? rightTourIndex : target === "book" ? decorById.left.userData.book.index : (target && decorById[target] ? decorById[target].userData.index : null),
    cycleCount: target === "tv" ? TV_SLIDES.length : target === "right" ? totalRight : target === "book" ? decorById.left.userData.book.count : (target && decorById[target] ? decorById[target].userData.count : null),
    leftMountain: backdrop.getSideFormula("left").id,
    leftMountainName: backdrop.getSideFormula("left").name[lang] || backdrop.getSideFormula("left").name.es,
    rightMountain: backdrop.getSideFormula("right").id,
    rightMountainName: backdrop.getSideFormula("right").name[lang] || backdrop.getSideFormula("right").name.es,
    waveFormula: tv.getWaveFormula().id,
    gridFormula: backdrop.getGridFormula().id,
    activeHolo: tv.getActiveHolo(),
    cards: CARDS.map((c, i) => ({
      i,
      rank: c.rank,
      suit: c.suit,
      style: c.style,
      title: (c[lang] || c.es).title,
    })),
  };
}

function handleRemoteCmd(msg) {
  if (!msg || typeof msg.action !== "string") return;
  if (msg.action === "playCard" && cards[msg.index]) {
    if (played && played !== cards[msg.index]) back();
    play(cards[msg.index]);
  } else if (msg.action === "back") {
    if (played || qrViewActive) back();
  } else if (msg.action === "tvControl" && msg.ctrl) {
    activateTVControl(msg.ctrl);
  } else if (msg.action === "cycle") {
    if (played && (target === "tv" || target === "left" || target === "right" || target === "book" || target === "backstage")) cycleBy(msg.delta || 1);
  } else if (msg.action === "cycleFormula") {
    if (played && target === "right" && formulaPlaque && !formulaPlaque.hidden) {
      formulaPlaque.click();
    } else {
      backdrop.cycleFormula();
      syncMathChip();
    }
  } else if (msg.action === "setLang" && (msg.lang === "es" || msg.lang === "en")) {
    setLang(msg.lang);
    remoteHost.syncLang();
  } else if (msg.action === "toggleBgm") {
    if (bgmBtn) bgmBtn.click();
  } else if (msg.action === "nextTrack") {
    audioEngine.nextTrack();
    syncBgmBtn();
    remoteHost?.broadcast();
  } else if (msg.action === "selectTrack" && Number.isInteger(msg.index)) {
    audioEngine.selectTrack(msg.index);
    syncBgmBtn();
    remoteHost?.broadcast();
  } else if (msg.action === "djNoteOn" && typeof msg.midi === "number") {
    audioEngine.djNoteOn(msg.midi, msg.voice);
  } else if (msg.action === "djNoteOff" && typeof msg.midi === "number") {
    audioEngine.djNoteOff(msg.midi);
  } else if (msg.action === "djChord" && Array.isArray(msg.notes)) {
    audioEngine.djChord(msg.notes);
  } else if (msg.action === "djDrum" && typeof msg.kind === "string") {
    audioEngine.djDrum(msg.kind);
  } else if (msg.action === "djFx" && typeof msg.kind === "string") {
    audioEngine.djFx(msg.kind);
  } else if (msg.action === "djParam" && msg.patch) {
    audioEngine.setDjParam(msg.patch);
  } else if (msg.action === "jumpOverview") {
    jumpToOverview();
  } else if (msg.action === "orbitDelta") {
    if (view !== OVERVIEW_VIEW && msg.autoOverview) jumpToOverview();
    if (view === OVERVIEW_VIEW) {
      if (typeof msg.dyaw === "number") orbitState.yaw += msg.dyaw;
      if (typeof msg.dpitch === "number") {
        orbitState.pitch = THREE.MathUtils.clamp(orbitState.pitch + msg.dpitch, 0.14, 1.32);
      }
      if (typeof msg.ddist === "number") {
        orbitState.dist = THREE.MathUtils.clamp(orbitState.dist + msg.ddist, 14, 82);
      }
      syncOverviewCamera();
    }
  }
}

function showRemoteQROnTV(screenData) {
  if (!screenData) return;
  if (qrViewActive) {
    back();
    return;
  }
  if (played) back();
  tvApps?.closeAll(true);
  qrViewActive = true;
  target = "tv";
  view = VIEW_TV;
  tv.showQR(screenData);
  renderQRPairingActions(screenData);
  syncHint();
}

remoteHost = createRemoteHost({
  getSnapshot: getRemoteSnapshot,
  onCommand: handleRemoteCmd,
  getLang: () => lang,
  onToggleTV: showRemoteQROnTV,
  onStatusChange: (screenData) => {
    if (qrViewActive && screenData) tv.showQR(screenData);
  },
});

let tvApps = null;
tvApps = createTVApps({
  tv,
  cards: CARDS,
  getLang: () => lang,
  onFocusTV: () => {
    qrViewActive = false;
    tv.clearQR();
    seqT0 = -1;
    fxArmed = false;
    tvIsOn = false;
    played = null;
    target = "tv";
    view = VIEW_TV;
    actionBar.hidden = true;
    syncFormulaPlaque();
    syncHint();
  },
  onExitTV: () => {
    back();
  },
  onPlayCard: (idx) => {
    if (cards[idx]) play(cards[idx]);
  },
  onCycleMountain: (side) => {
    tv.spinKnob(side);
    backdrop.cycleSideFormula(side);
    syncMathChip();
  },
});

const cliToggleBtn = document.getElementById("cli-toggle");
const menuToggleBtn = document.getElementById("menu-toggle");
const topMenu = document.getElementById("top-menu");
function setTopMenuOpen(open) {
  if (!topMenu || !menuToggleBtn) return;
  if (open && musicDrawer && !musicDrawer.hidden) {
    musicDrawer.hidden = true;
    tracksBtn?.setAttribute("aria-expanded", "false");
  }
  topMenu.hidden = !open;
  menuToggleBtn.setAttribute("aria-expanded", String(open));
}
if (menuToggleBtn && topMenu) {
  menuToggleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    setTopMenuOpen(topMenu.hidden);
  });
  topMenu.addEventListener("click", (e) => {
    if (e.target.closest("#tracks-toggle, #cli-toggle, #guide-toggle, #repo-link")) {
      setTopMenuOpen(false);
    }
  });
  addEventListener("pointerdown", (e) => {
    if (!topMenu.hidden && !topMenu.contains(e.target) && !menuToggleBtn.contains(e.target)) {
      setTopMenuOpen(false);
    }
  });
}
if (cliToggleBtn) {
  cliToggleBtn.addEventListener("click", () => {
    if (tvApps.getMode() === "cli") tvApps.closeAll();
    else tvApps.openCli();
  });
}
addEventListener("keydown", (e) => {
  const tag = e.target?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA") return;
  if (e.key === "/") {
    e.preventDefault();
    tvApps.openCli();
  }
});

// Test/inspection helper (read-only state + deterministic play trigger for smoke tests)
window.__CV__ = {
  getState: () => ({
    lang,
    bloom: bloom.isEnabled(),
    cardsCount: cards.length,
    playedIndex: played ? played.userData.i : null,
    target,
    view: view === VIEW_HAND ? "hand" : view === VIEW_TV ? "tv" : view === VIEW_LEFT ? "left"
      : view === VIEW_BOOK ? "book"
      : view === VIEW_BACKSTAGE ? "backstage"
      : view === VIEW_RIGHT || Object.values(MATH_STOP_VIEWS).includes(view) ? "right" : "transition",
    cycleIndex: target === "tv" ? tvSlideIndex : target === "book" ? decorById.left.userData.book.index : (target && decorById[target] ? decorById[target].userData.index : null),
    cycleCount: target === "tv" ? TV_SLIDES.length : target === "book" ? decorById.left.userData.book.count : (target && decorById[target] ? decorById[target].userData.count : null),
    leftMountain: backdrop.getSideFormula("left").id,
    rightMountain: backdrop.getSideFormula("right").id,
    waveFormula: tv.getWaveFormula().id,
    gridFormula: backdrop.getGridFormula().id,
    activeHolo: tv.getActiveHolo(),
    orbit: { ...orbitState },
    remoteRoomId: remoteHost.getRoomId(),
    remoteUrl: remoteHost.getRemoteUrl(),
    tvShowingQR: tv.isShowingQR(),
    tvAppMode: tvApps.getMode(),
    trackIndex: audioEngine.getTrackIndex(),
    trackName: audioEngine.getTrack().name,
  }),
  playCard: (i) => { if (cards[i]) play(cards[i]); },
  triggerTVControl: (ctrl) => activateTVControl(ctrl),
  handleRemoteCmd,
  openParsons: () => tvApps.openParsons(),
  solveParsonsForTest: () => tvApps.solveParsonsForTest(),
  openCli: () => tvApps.openCli(),
  runCliCommand: (cmd) => tvApps.runCliCommand(cmd),
  closeTVApps: () => tvApps.closeAll(),
  openTour: (idx = 0) => openTour(idx),
  closeTour: (markSeen = true) => closeTour(markSeen),
  getTourState: () => ({ open: tourOpen, step: tourStep, total: TOUR_STEPS.length }),
  getPerfInfo: () => ({
    calls: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
    crtUploads: tv.getUploadCount(),
  }),
};

// ---------- Loop ----------
let lastT = performance.now() / 1000;
let lastMathT = "";
let prevView = view;
let backstageSweep = null;
function startBackstageSweep(fromPos, fromLook, toView, entering, now) {
  const d0 = fromLook.clone().sub(fromPos);
  const len0 = Math.max(d0.length(), 0.001);
  const d1 = toView.look.clone().sub(toView.pos);
  const len1 = Math.max(d1.length(), 0.001);
  const startYaw = Math.atan2(d0.x, d0.z);
  const endYaw = Math.atan2(d1.x, d1.z);
  let deltaYaw = endYaw - startYaw;
  while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
  while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
  if (Math.abs(Math.abs(deltaYaw) - Math.PI) < 0.2) deltaYaw = entering ? Math.PI : -Math.PI;
  backstageSweep = {
    t0: now,
    dur: 0.9,
    fromPos: fromPos.clone(),
    toView,
    startYaw,
    deltaYaw,
    startPitch: Math.asin(THREE.MathUtils.clamp(d0.y / len0, -0.99, 0.99)),
    endPitch: Math.asin(THREE.MathUtils.clamp(d1.y / len1, -0.99, 0.99)),
    startDist: len0,
    endDist: len1,
  };
}
function tick() {
  requestAnimationFrame(tick);
  if (document.hidden) { lastT = performance.now() / 1000; return; }
  const now = performance.now() / 1000, dt = Math.min(now - lastT, 0.1); lastT = now;
  const k = 1 - Math.exp(-7.7 * dt);
  const camK = 1 - Math.exp(-5.7 * dt);
  const alphaK = 1 - Math.exp(-13.4 * dt);
  if (fxArmed && played && played.position.distanceTo(playedPose().pos) < 0.4) { fxArmed = false; burst(now); seqT0 = now; }
  updateFx(now, dt);
  updateSeq(now);
  tv.update(now, sampleAudioBands());
  if (tvApps?.isActive()) tvApps.syncScreenRect(tv.getScreenRect(camera));
  backdrop.update(now);
  if (mathTEl) {
    const tStr = `t=${now.toFixed(1)}s`;
    if (tStr !== lastMathT) { lastMathT = tStr; mathTEl.textContent = tStr; }
  }
  cards.forEach((m, i) => {
    const dragged = drag && drag.moved && drag.m === m;
    const isHovered = m.userData.hover && !drag && !played;
    const p = m === played ? playedPose()
      : dragged ? { pos: drag.point, q: _dragQuat, scale: drag.armed ? 1.4 : 1.2 }
      : handPose(i, isHovered);
    m.position.lerp(p.pos, k);
    m.quaternion.slerp(p.q, k);
    m.scale.setScalar(m.scale.x + (p.scale - m.scale.x) * k);
    m.renderOrder = m === played || dragged ? 2 : isHovered ? 3 : 1;
    const a = m.userData.alpha += (((played && m !== played) ? 0 : 1) - m.userData.alpha) * alphaK;
    m.userData.frontMat.opacity = a; m.visible = a > 0.02;
  });
  dockLedMat.color.setHex(played ? 0x29e5ff : 0xd4a44a);
  const t = performance.now() / 1000;
  decor.forEach((o) => o.userData.update?.(t));
  if (view !== prevView) {
    if (view === VIEW_BACKSTAGE || prevView === VIEW_BACKSTAGE) {
      startBackstageSweep(camPos, camLook, view, view === VIEW_BACKSTAGE, now);
    } else {
      backstageSweep = null;
    }
    prevView = view;
  }
  if (backstageSweep) {
    const u = Math.min((now - backstageSweep.t0) / backstageSweep.dur, 1);
    const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camPos.lerpVectors(backstageSweep.fromPos, backstageSweep.toView.pos, e);
    camPos.y += Math.sin(u * Math.PI) * 0.9;
    const yaw = backstageSweep.startYaw + backstageSweep.deltaYaw * e;
    const pitch = backstageSweep.startPitch + (backstageSweep.endPitch - backstageSweep.startPitch) * e;
    const dist = backstageSweep.startDist + (backstageSweep.endDist - backstageSweep.startDist) * e;
    const cp = Math.cos(pitch);
    camLook.set(
      camPos.x + Math.sin(yaw) * cp * dist,
      camPos.y + Math.sin(pitch) * dist,
      camPos.z + Math.cos(yaw) * cp * dist
    );
    if (u >= 1) {
      camPos.copy(backstageSweep.toView.pos);
      camLook.copy(backstageSweep.toView.look);
      backstageSweep = null;
    }
  } else {
    camPos.lerp(view.pos, camK);
    camLook.lerp(view.look, camK);
  }
  camera.position.copy(camPos); camera.lookAt(camLook);
  bloom.render();
}
tick();
