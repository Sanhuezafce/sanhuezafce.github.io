// Table decorations. Each one is a function that returns a THREE.Group.
// To add a new one: write a function here, then add a line to DECORATIONS.
// A decoration may set group.userData.update = (seconds) => {...} to animate.
import * as THREE from "three";

// ---------- Left: a stack of certificates (cycle with the arrows) ----------
function certTexture({ heading, title, line }) {
  const W = 768, H = 544, cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  g.fillStyle = "#f8f3ff"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "#ff71ce"; g.lineWidth = 10; g.strokeRect(20, 20, W - 40, H - 40);
  g.strokeStyle = "#01cdfe"; g.lineWidth = 3; g.strokeRect(38, 38, W - 76, H - 76);
  g.textAlign = "center"; g.fillStyle = "#2a1060";
  g.font = "bold 54px Georgia"; g.fillText(heading, W / 2, 130);
  g.font = "italic 34px Georgia"; g.fillText(title, W / 2, 250);
  g.font = "26px Georgia"; g.fillText(line, W / 2, 310);
  g.beginPath(); g.arc(W / 2, 420, 42, 0, 7); g.fillStyle = "#b967ff"; g.fill();
  g.fillStyle = "#f8f3ff"; g.font = "bold 40px Georgia"; g.fillText("★", W / 2, 435);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

// userData: count, index, cycle(dir). A cycle makes the board spin once and swap the certificate.
export function certificateStack(items) {
  const textures = items.map(certTexture);
  const group = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a1060, roughness: 0.4 });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.55, 0.12), dark);
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.35), new THREE.MeshBasicMaterial({ map: textures[0] }));
  paper.position.z = 0.07;

  const board = new THREE.Group();
  const sheet = new THREE.MeshStandardMaterial({ color: 0xf8f3ff, roughness: 0.8 });
  [[-0.12, 0.05], [-0.24, -0.04]].forEach(([z, rz]) => {                  // two sheets behind: the "stack"
    const s = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.55, 0.05), sheet);
    s.position.z = z; s.rotation.z = rz; board.add(s);
  });
  board.add(frame, paper);
  board.rotation.x = -0.12;
  const BASE_Y = 3.0;
  board.position.y = BASE_Y;

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 0.6, 32),
    new THREE.MeshStandardMaterial({ color: 0x2a1060, roughness: 0.3, metalness: 0.5 }));
  base.position.y = 0.3;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.2, 16),
    new THREE.MeshStandardMaterial({ color: 0x01cdfe, emissive: 0x035a70, metalness: 0.6, roughness: 0.3 }));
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
  group.userData.update = (t) => {
    board.position.y = BASE_Y + Math.sin(t * 0.9) * 0.25;
    if (!flip) return;
    const f = (t - flip.t0) / 0.5;
    if (f > 0.5 && !flip.swapped) { paper.material.map = textures[group.userData.index]; flip.swapped = true; }
    board.rotation.y = f >= 1 ? 0 : f * Math.PI * 2 * flip.dir;
    if (f >= 1) flip = null;
  };
  return group;
}

// ---------- Right: a gallery pedestal for 3D creations (cycle with the arrows) ----------
const pink = () => new THREE.MeshStandardMaterial({ color: 0xff71ce, emissive: 0x7a1d6a, roughness: 0.25, metalness: 0.6 });
const cyan = () => new THREE.MeshStandardMaterial({ color: 0x01cdfe, emissive: 0x035a70, roughness: 0.25, metalness: 0.6 });
const wire = () => new THREE.MeshBasicMaterial({ color: 0xfffb96, wireframe: true });

// Placeholder pieces. Replace each with your own model (for example a GLTF) later.
export const PLACEHOLDER_PIECES = [
  () => new THREE.Mesh(new THREE.TorusKnotGeometry(0.6, 0.2, 128, 16), pink()),
  () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 0), cyan()), new THREE.Mesh(new THREE.IcosahedronGeometry(0.85, 1), wire())); return g; },
  () => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.45 + i * 0.18, 0.05, 12, 48), i % 2 ? cyan() : pink()); r.rotation.set(i * 1.0, i * 0.6, 0); g.add(r); } return g; },
  () => { const g = new THREE.Group(); [0.8, 0.55, 0.3].forEach((s, i) => { const o = new THREE.Mesh(new THREE.OctahedronGeometry(s), i % 2 ? pink() : cyan()); o.position.y = (i - 1) * 0.5; o.rotation.y = i; g.add(o); }); return g; },
];

// userData: count, index, cycle(dir). A cycle swaps the piece with a short pop-in.
export function gallery(pieces) {
  const group = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 0.6, 32),
    new THREE.MeshStandardMaterial({ color: 0x2a1060, roughness: 0.3, metalness: 0.5 }));
  base.position.y = 0.3;
  group.add(base);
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
  group.userData.update = (t) => {
    const o = objs[group.userData.index];
    const k = Math.min((t - t0) / 0.4, 1);
    o.scale.setScalar(Math.max(1 - Math.pow(1 - k, 3), 0.001));      // pop-in
    o.rotation.y = t * 0.8; o.rotation.x = t * 0.3;
    o.position.y = MOUNT_Y + Math.sin(t * 1.5) * 0.12;
  };
  return group;
}

// Where each decoration sits on the table. x < 0 is left, x > 0 is right.
// focusY and dist set the camera when a card sends the view here.
export const DECORATIONS = [
  { id: "left", x: -10.3, z: 0, turn: 0.45, focusY: 2.3, dist: 4.2,
    make: () => certificateStack([
      { heading: "AWS CERTIFIED", title: "Solutions Architect – Associate", line: "Emitida 27 jun 2025 · Expira 27 jun 2028" },
      { heading: "PUBLICACIÓN", title: "ITiCSE 2024", line: "3 de julio de 2024 · ACM Digital Library" },
      { heading: "MAGÍSTER", title: "Ciencias, Mención Computación", line: "Universidad de Chile · 2022 – 2024" },
      { heading: "TÍTULO", title: "Ingeniería Civil en Computación", line: "Universidad de Chile · 2015 – 2021" },
    ]) },
  { id: "right", x: 10.3, z: 0, turn: 0.45, focusY: 1.7, dist: 4.6,
    make: () => gallery(PLACEHOLDER_PIECES) },
];
