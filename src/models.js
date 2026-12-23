// Pure leaf 3D artifact factories (PlantSat 3U, SUCHAI 1U, 3D Parsons Stack, FinOps Surface, Dimir Coin, Mini Diorama).
// Shared by decorations.js (Right Gallery) and tv.js (TV Hologram Stage) with zero circular dependencies.
import * as THREE from "three";
import { addNeonEdges } from "./synthwave.js";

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

// 6. Dynamic low-poly Synthwave Planetoid (faceted globe with portfolio landmarks wrapped around the sphere)
function makeMiniDiorama() {
  const g = new THREE.Group();
  const R = 0.48;

  // Faceted deep royal-violet Synthwave planetoid core + luminous cyan wireframe facets
  const planetMat = new THREE.MeshStandardMaterial({
    color: 0x241452,
    emissive: 0x160936,
    emissiveIntensity: 0.55,
    roughness: 0.52,
    metalness: 0.28,
    flatShading: true,
  });
  const planet = new THREE.Mesh(new THREE.IcosahedronGeometry(R, 1), planetMat);
  addNeonEdges(planet, 0x3be8ff, 0.58);
  g.add(planet);

  // Tilted magenta-cyan orbital grid ring framing the planetoid
  const orbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.82, 0.012, 8, 44),
    new THREE.MeshBasicMaterial({ color: 0xff3fd8 })
  );
  orbitRing.rotation.set(Math.PI * 0.43, 0.18, -0.22);
  g.add(orbitRing);

  const upAxis = new THREE.Vector3(0, 1, 0);
  const placeOnGlobe = (obj, latDeg, lonDeg, radialOffset = 0, yaw = 0) => {
    const lat = (latDeg * Math.PI) / 180;
    const lon = (lonDeg * Math.PI) / 180;
    const dir = new THREE.Vector3(
      Math.cos(lat) * Math.sin(lon),
      Math.sin(lat),
      Math.cos(lat) * Math.cos(lon)
    ).normalize();
    obj.position.copy(dir).multiplyScalar(R + radialOffset);
    obj.quaternion.setFromUnitVectors(upAxis, dir);
    if (yaw) obj.rotateY(yaw);
    g.add(obj);
    return obj;
  };

  // Hero mini CRT broadcast monitor perched near the top-front crown
  const tvUnit = new THREE.Group();
  const tvBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.26, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x1d2534, roughness: 0.5, metalness: 0.38 })
  );
  addNeonEdges(tvBody, 0x5fe0f5, 0.85);
  tvBody.position.y = 0.13;
  tvUnit.add(tvBody);
  // Twin tiny speaker ears
  for (const sx of [-0.21, 0.21]) {
    const ear = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.20, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x141a26, roughness: 0.6 })
    );
    ear.position.set(sx, 0.13, 0);
    tvUnit.add(ear);
  }
  const tvGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.28, 0.18),
    new THREE.MeshBasicMaterial({ color: 0x12667c })
  );
  tvGlass.position.set(0, 0.13, 0.112);
  tvUnit.add(tvGlass);
  const tvInner = new THREE.Mesh(
    new THREE.PlaneGeometry(0.14, 0.08),
    new THREE.MeshBasicMaterial({ color: 0xff66e0 })
  );
  tvInner.position.set(0, 0.13, 0.115);
  tvUnit.add(tvInner);
  // Tiny bunny-ear antenna
  const antMat = new THREE.MeshBasicMaterial({ color: 0x5fe0f5 });
  for (const sx of [-1, 1]) {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 6), antMat);
    ant.position.set(sx * 0.05, 0.31, 0);
    ant.rotation.z = sx * -0.45;
    tvUnit.add(ant);
  }
  placeOnGlobe(tvUnit, 64, 0, -0.02, 0);

  // Twin 3-peak wireframe mountain ranges curving symmetrically along the east & west flanks
  const mtnMat = new THREE.MeshStandardMaterial({
    color: 0x2e1766,
    emissive: 0x1a0b42,
    emissiveIntensity: 0.5,
    roughness: 0.62,
    flatShading: true,
  });
  [
    // Western range (3 clustered jagged peaks)
    [28, -96, 0.14, 0.24],
    [36, -80, 0.18, 0.34],
    [24, -66, 0.13, 0.21],
    // Eastern range (3 clustered jagged peaks)
    [24, 66, 0.13, 0.21],
    [36, 80, 0.18, 0.34],
    [28, 96, 0.14, 0.24],
    // Rear horizon range
    [34, 165, 0.16, 0.28],
    [32, -162, 0.15, 0.25],
  ].forEach(([lat, lon, rad, h]) => {
    const peak = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 4), mtnMat);
    addNeonEdges(peak, 0x00e5ff, 0.9);
    placeOnGlobe(peak, lat, lon, h * 0.34);
  });

  // Mini open V-shaped hardcover book (burgundy cover + two angled cream pages) on the western curve
  const bookUnit = new THREE.Group();
  const bookCover = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.025, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x5c1d30, roughness: 0.72 })
  );
  bookCover.position.y = 0.015;
  bookUnit.add(bookCover);
  const pageMat = new THREE.MeshStandardMaterial({ color: 0xf6ecd8, roughness: 0.82 });
  for (const sx of [-1, 1]) {
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.022, 0.16), pageMat);
    leaf.position.set(sx * 0.062, 0.042, 0);
    leaf.rotation.z = sx * 0.22;
    bookUnit.add(leaf);
  }
  placeOnGlobe(bookUnit, 10, -48, 0.01, 0.25);

  // Mini gallery pedestal + glowing emerald crystal on the eastern curve
  const gemUnit = new THREE.Group();
  const miniPed = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.10, 0.07, 6),
    new THREE.MeshStandardMaterial({ color: 0x160a30, flatShading: true })
  );
  addNeonEdges(miniPed, 0xff3fd8, 0.85);
  miniPed.position.y = 0.035;
  const miniGem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.065, 0),
    new THREE.MeshBasicMaterial({ color: 0x05ffa1 })
  );
  miniGem.position.y = 0.14;
  gemUnit.add(miniPed, miniGem);
  placeOnGlobe(gemUnit, 10, 48, -0.01);

  // 4 color-coded data chips fanned cleanly along the front equator
  const chipCols = [0x00e5ff, 0xffe680, 0xff9e64, 0xff55dc];
  chipCols.forEach((col, i) => {
    const chip = new THREE.Mesh(
      new THREE.BoxGeometry(0.105, 0.155, 0.022),
      new THREE.MeshStandardMaterial({ color: 0x1c2138, emissive: col, emissiveIntensity: 0.22, roughness: 0.45 })
    );
    addNeonEdges(chip, col, 0.95);
    placeOnGlobe(chip, 12, -24 + i * 16, 0.075, 0);
  });

  // Orbiting Synthwave sun-moon floating freely outside the planetoid with its own tilted halo ring
  const sunMoon = new THREE.Group();
  const sunCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.17, 1),
    new THREE.MeshBasicMaterial({ color: 0xff9458 })
  );
  const sunHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.011, 8, 32),
    new THREE.MeshBasicMaterial({ color: 0xff3fd8 })
  );
  sunHalo.rotation.x = Math.PI * 0.36;
  sunHalo.rotation.y = 0.3;
  sunMoon.add(sunCore, sunHalo);
  sunMoon.position.set(-0.62, 0.62, -0.46);
  g.add(sunMoon);

  g.rotation.x = 0.16;
  return g;
}

// ---------- Hobby 3D Figures (Under-the-Playmat Workbench) ----------
function makeTabletopD20() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x261d28,
    emissive: 0x6b3a12,
    emissiveIntensity: 0.28,
    roughness: 0.32,
    metalness: 0.55,
    flatShading: true,
  });
  const d20 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.66, 0), bodyMat);
  addNeonEdges(d20, 0xf5b962, 0.95);
  g.add(d20);

  // Subtle orbiting hex-tile brass ring around the die
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.018, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xffd48a })
  );
  ring.rotation.x = Math.PI * 0.42;
  g.add(ring);

  g.userData.animate = (t) => {
    d20.rotation.y = t * 0.55;
    d20.rotation.x = Math.sin(t * 0.7) * 0.32;
    ring.rotation.z = -t * 0.35;
  };
  return g;
}

function makeMusicGuitar() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x241328,
    emissive: 0x5c104a,
    emissiveIntensity: 0.3,
    roughness: 0.28,
    metalness: 0.58,
  });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdbe6f5, roughness: 0.22, metalness: 0.88 });
  const neckMat = new THREE.MeshStandardMaterial({ color: 0x3b261e, roughness: 0.55, metalness: 0.15 });

  // Angular synth-rock electric guitar body
  const lower = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.11), bodyMat);
  lower.position.set(0, -0.34, 0);
  addNeonEdges(lower, 0xff55dc, 0.9);
  g.add(lower);

  const upperHorn = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.26, 0.1), bodyMat);
  upperHorn.position.set(-0.04, -0.02, 0);
  upperHorn.rotation.z = 0.16;
  addNeonEdges(upperHorn, 0xff55dc, 0.8);
  g.add(upperHorn);

  // Pickups + bridge
  [-0.2, -0.36].forEach((py) => {
    const pickup = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.13), chromeMat);
    pickup.position.set(0, py, 0.01);
    g.add(pickup);
  });
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.13), chromeMat);
  bridge.position.set(0, -0.49, 0.01);
  g.add(bridge);

  // Neck + glowing frets + headstock
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.88, 0.07), neckMat);
  neck.position.set(0, 0.44, 0.01);
  g.add(neck);
  for (let f = 0; f < 6; f++) {
    const fret = new THREE.Mesh(
      new THREE.BoxGeometry(0.135, 0.014, 0.078),
      new THREE.MeshBasicMaterial({ color: 0xff9ee8 })
    );
    fret.position.set(0, 0.1 + f * 0.13, 0.01);
    g.add(fret);
  }
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.24, 0.07), bodyMat);
  head.position.set(0.03, 0.96, 0.01);
  head.rotation.z = -0.18;
  addNeonEdges(head, 0x5be4fa, 0.9);
  g.add(head);

  // Pulsing soundwave halo ring behind the guitar
  const waveRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.76, 0.016, 8, 40),
    new THREE.MeshBasicMaterial({ color: 0xff55dc, transparent: true, opacity: 0.7 })
  );
  waveRing.position.z = -0.18;
  g.add(waveRing);

  g.rotation.z = -0.22;
  g.userData.animate = (t) => {
    g.rotation.y = Math.sin(t * 0.75) * 0.55 + t * 0.25;
    const s = 0.94 + Math.sin(t * 3.2) * 0.08;
    waveRing.scale.set(s, s, 1);
  };
  return g;
}

function makeHorrorVHS() {
  const g = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({
    color: 0x18131a,
    roughness: 0.52,
    metalness: 0.28,
  });
  const shell = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.74, 0.18), shellMat);
  addNeonEdges(shell, 0xe06278, 0.92);
  g.add(shell);

  // Top dust flap ridge
  const flap = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.1, 0.19), shellMat);
  flap.position.set(0, 0.34, 0);
  g.add(flap);

  // Center crimson/cream VHS label plate
  const label = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.44, 0.19),
    new THREE.MeshStandardMaterial({ color: 0xf4ece0, emissive: 0x45121c, emissiveIntensity: 0.25, roughness: 0.6 })
  );
  label.position.set(0, -0.02, 0.005);
  g.add(label);
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.1, 0.195),
    new THREE.MeshBasicMaterial({ color: 0xe04862 })
  );
  stripe.position.set(0, 0.12, 0.006);
  g.add(stripe);

  // Dual animated tape reels
  const reels = [-0.36, 0.36].map((rx) => {
    const reel = new THREE.Group();
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.15, 0.195, 16),
      new THREE.MeshStandardMaterial({ color: 0xdfd8cf, roughness: 0.4, metalness: 0.15 })
    );
    hub.rotation.x = Math.PI / 2;
    const spoke = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.04, 0.2),
      new THREE.MeshBasicMaterial({ color: 0xe06278 })
    );
    reel.add(hub, spoke);
    reel.position.set(rx, -0.02, 0);
    g.add(reel);
    return reel;
  });

  // Glowing red REC indicator dot
  const recDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xff2b4f })
  );
  recDot.position.set(0.5, 0.25, 0.1);
  g.add(recDot);

  g.userData.animate = (t) => {
    g.rotation.y = Math.sin(t * 0.65) * 0.42 + t * 0.22;
    g.rotation.x = Math.sin(t * 0.5) * 0.1;
    reels.forEach((r) => { r.rotation.z = -t * 2.2; });
    recDot.visible = Math.sin(t * 4.5) > -0.25;
  };
  return g;
}

export { makePlantSat3U, makeSuchai1U, makeParsonsStack, makeFinOpsSurface, makeDimirCoin, makeMiniDiorama };

export const GALLERY_MODEL_FACTORIES = [
  makeMiniDiorama,
  makePlantSat3U,
  makeSuchai1U,
  makeParsonsStack,
  makeFinOpsSurface,
  makeDimirCoin,
];

export const HOBBY_MODEL_FACTORIES = [
  makeTabletopD20,
  makeMusicGuitar,
  makeDimirCoin,
  makeHorrorVHS,
];
