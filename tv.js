// Cartoony retro-futuristic Synthwave neon-wireframe broadcast monitor.
// Local axes: the screen faces +z. The group origin sits on the table top.
import * as THREE from "three";
import { addNeonEdges } from "./synthwave.js";
import { FELIPE_ASCII } from "./ascii-portrait.js";
import { makePlantSat3U, makeSuchai1U, makeParsonsStack, makeDimirCoin } from "./models.js";
import { createMicroRoughnessMap } from "./theme.js";

export const WAVE_FORMULAS = [
  { id: "standing",  name: { es: "Onda Estacionaria 1D",    en: "1D Standing Wave" } },
  { id: "packet",    name: { es: "Paquete de Ondas Gauss",  en: "Gaussian Wave Packet" } },
  { id: "fourier",   name: { es: "Serie de Fourier",        en: "Fourier Square Synthesis" } },
  { id: "lissajous", name: { es: "Hélice de Lissajous 3D",  en: "3D Helical Lissajous" } },
];

const W = 768, H = 512;

function lines(g, text, maxW) {
  const out = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (const word of para.split(" ")) {
      const test = line ? line + " " + word : word;
      if (g.measureText(test).width > maxW && line) { out.push(line); line = word; } else line = test;
    }
    out.push(line);
  }
  return out;
}

export function createTV(profile, ui, initialLang = "es") {
  const group = new THREE.Group();

  // Matte dark-slate/charcoal molded broadcast CRT body with micro-grain roughness catching studio IBL
  const shellGrain = createMicroRoughnessMap(3, 3);
  const shell     = new THREE.MeshStandardMaterial({ color: 0x1e2532, roughness: 0.62, metalness: 0.34, roughnessMap: shellGrain });
  const shellMid  = new THREE.MeshStandardMaterial({ color: 0x2a3344, roughness: 0.54, metalness: 0.42, roughnessMap: shellGrain });
  const dark      = new THREE.MeshStandardMaterial({ color: 0x10151e, roughness: 0.68, metalness: 0.24 });
  const rimSteel  = 0x4b6a84;
  const rimGlass  = 0x3b8ca3;
  const neonPink  = new THREE.MeshBasicMaterial({ color: 0xd97ce8 });
  const neonCyan  = new THREE.MeshBasicMaterial({ color: 0x5fe0f5 });
  const neonYel   = new THREE.MeshBasicMaterial({ color: 0xf4cf6b });
  const neonMint  = new THREE.MeshBasicMaterial({ color: 0x56e6ae });

  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, edgeColor = null, edgeOpacity = 0.48) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    if (edgeColor !== null) addNeonEdges(m, edgeColor, edgeOpacity);
    group.add(m);
    return m;
  };

  // Solid matte-charcoal pedestal base & stabilizer feet with subtle steel edges & cyan foot accents
  add(new THREE.CylinderGeometry(1.6, 2.2, 0.45, 8), dark, 0, 0.225, 0.65, 0, 0, 0, rimSteel, 0.35);
  add(new THREE.CylinderGeometry(1.2, 1.45, 0.25, 8), shellMid, 0, 0.55, 0.65, 0, 0, 0, rimSteel, 0.4);
  for (const sx of [-1, 1]) {
    add(new THREE.BoxGeometry(0.95, 0.32, 1.45), dark, sx * 2.05, 0.16, 0.7, 0, sx * -0.25, 0, rimSteel, 0.38);
    add(new THREE.BoxGeometry(0.75, 0.08, 0.12), neonCyan, sx * 2.05, 0.24, 1.4, 0, sx * -0.25, 0);
  }

  // Main matte monitor chassis with subtle machined-steel bevel highlight
  add(new THREE.BoxGeometry(5.5, 3.85, 1.6), shell, 0, 2.6, 0.85, 0, 0, 0, rimSteel, 0.45);
  // Top visor hood + Sony PVM-style cooling vent slots + bottom control chin
  add(new THREE.BoxGeometry(5.75, 0.34, 1.85), shellMid, 0, 4.62, 0.92, 0, 0, 0, rimSteel, 0.55);
  for (let vi = -2; vi <= 2; vi++) {
    add(new THREE.BoxGeometry(0.72, 0.04, 0.55), dark, vi * 0.92, 4.8, 0.85);
  }
  add(new THREE.BoxGeometry(5.75, 0.42, 1.9), shellMid, 0, 0.78, 0.95, 0, 0, 0, rimSteel, 0.5);
  // Recessed hardware trough for the 4 engraved hologram buttons + subtle emerald standby LED
  add(new THREE.BoxGeometry(2.58, 0.30, 0.06), dark, -0.94, 0.78, 1.875, 0, 0, 0, rimSteel, 0.35);
  add(new THREE.BoxGeometry(0.10, 0.05, 0.05), neonMint, 2.68, 0.78, 1.92);
  // Subtle Sony PVM-style broadcast nameplate badge on the top visor lip
  {
    const npCv = document.createElement("canvas"); npCv.width = 256; npCv.height = 40;
    const npG = npCv.getContext("2d");
    npG.fillStyle = "#141a24"; npG.fillRect(0, 0, 256, 40);
    npG.strokeStyle = "rgba(158, 246, 255, 0.35)"; npG.lineWidth = 2; npG.strokeRect(2, 2, 252, 36);
    npG.fillStyle = "#9ef6ff"; npG.font = "700 17px monospace"; npG.textAlign = "center"; npG.textBaseline = "middle";
    npG.fillText("PVM-24 // CRT-FX", 128, 21);
    const npTex = new THREE.CanvasTexture(npCv); npTex.colorSpace = THREE.SRGBColorSpace;
    const npMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.18), new THREE.MeshBasicMaterial({ map: npTex }));
    npMesh.position.set(0, 4.62, 1.855);
    group.add(npMesh);
  }
  // 4 subtle machined-steel corner bezel screws
  const screwMat = new THREE.MeshStandardMaterial({ color: 0x6c8299, roughness: 0.32, metalness: 0.78 });
  for (const [sx, sy] of [[-2.34, 4.26], [2.34, 4.26], [-2.34, 1.14], [2.34, 1.14]]) {
    add(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 12), screwMat, sx, sy, 1.85, Math.PI / 2);
  }
  // Tapered classic CRT rear housing + industrial rear broadcast spec sticker (Easter egg)
  add(new THREE.CylinderGeometry(1.9, 3.25, 1.55, 4), shell, 0, 2.6, -0.72, Math.PI / 2, Math.PI / 4, 0, rimSteel, 0.35);
  for (const sy of [1.9, 2.6, 3.3]) {
    add(new THREE.BoxGeometry(2.6, 0.12, 0.2), dark, 0, sy, -1.48, 0, 0, 0, rimSteel, 0.3);
  }
  {
    const bkCv = document.createElement("canvas"); bkCv.width = 512; bkCv.height = 300;
    const bkG = bkCv.getContext("2d");
    bkG.fillStyle = "#10151e"; bkG.fillRect(0, 0, 512, 300);
    bkG.strokeStyle = "#5fe0f5"; bkG.lineWidth = 5; bkG.strokeRect(10, 10, 492, 280);
    bkG.fillStyle = "#1c2838"; bkG.fillRect(18, 18, 476, 52);
    bkG.fillStyle = "#9ef6ff"; bkG.font = "bold 22px Menlo, Consolas, monospace";
    bkG.fillText("MODEL PVM-24 // FELIPE SANHUEZA", 30, 52);
    bkG.fillStyle = "#ffe680"; bkG.font = "bold 18px Menlo, Consolas, monospace";
    bkG.fillText("YOU FOUND THE BACK OF THE CRT!", 30, 112);
    bkG.fillStyle = "#8ef6ff"; bkG.font = "bold 18px Menlo, Consolas, monospace";
    bkG.fillText("LinkedIn : linkedin.com/in/sanhuezafce", 28, 164, 456);
    bkG.fillStyle = "#ff7ad9"; bkG.font = "bold 13.5px Menlo, Consolas, monospace";
    bkG.fillText("Source   : github.com/Sanhuezafce/sanhuezafce.github.io", 28, 208, 456);
    bkG.fillStyle = "#56e6ae"; bkG.font = "bold 14px Menlo, Consolas, monospace";
    bkG.fillText(">_ CLI: copy linkedin | copy source | copy email", 28, 264, 456);
    const bkTex = new THREE.CanvasTexture(bkCv); bkTex.colorSpace = THREE.SRGBColorSpace;
    const bkPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(2.45, 1.44),
      new THREE.MeshBasicMaterial({ map: bkTex })
    );
    bkPlate.position.set(0, 2.6, -1.60);
    bkPlate.rotation.y = Math.PI;
    group.add(bkPlate);
  }

  // Deep recessed matte bezel frame around the CRT glass + subtle cool-teal inner glass catchlight
  add(new THREE.BoxGeometry(4.78, 3.24, 0.14), dark, 0, 2.7, 1.64, 0, 0, 0, rimGlass, 0.45);
  add(new THREE.BoxGeometry(4.86, 0.12, 0.22), shellMid, 0, 4.32, 1.74, 0, 0, 0, rimSteel, 0.48);
  add(new THREE.BoxGeometry(4.86, 0.12, 0.22), shellMid, 0, 1.08, 1.74, 0, 0, 0, rimSteel, 0.48);
  add(new THREE.BoxGeometry(0.12, 3.36, 0.22), shellMid, -2.4, 2.7, 1.74, 0, 0, 0, rimSteel, 0.48);
  add(new THREE.BoxGeometry(0.12, 3.36, 0.22), shellMid, 2.4, 2.7, 1.74, 0, 0, 0, rimSteel, 0.48);
  // Faint curved-glass specular reflection sheen over the CRT tube
  {
    const glCv = document.createElement("canvas"); glCv.width = 256; glCv.height = 170;
    const glG = glCv.getContext("2d");
    const glGrad = glG.createLinearGradient(0, 0, 210, 145);
    glGrad.addColorStop(0.0, "rgba(180, 240, 255, 0.22)");
    glGrad.addColorStop(0.28, "rgba(180, 240, 255, 0.06)");
    glGrad.addColorStop(0.55, "rgba(180, 240, 255, 0.0)");
    glGrad.addColorStop(1.0, "rgba(255, 190, 240, 0.05)");
    glG.fillStyle = glGrad;
    glG.fillRect(0, 0, 256, 170);
    const glMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(4.46, 2.98),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(glCv), transparent: true, opacity: 0.55, depthWrite: false })
    );
    glMesh.position.set(0, 2.7, 1.735);
    group.add(glMesh);
  }

  // Matte-charcoal side speaker enclosures with subtle steel edge highlights & audio-reactive woofers/bars
  const makeWooferGlowTex = (rgbStr) => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 128;
    const ctx = cv.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 30, 64, 64, 62);
    g.addColorStop(0.0, `rgba(${rgbStr}, 0)`);
    g.addColorStop(0.36, `rgba(${rgbStr}, 0)`);
    g.addColorStop(0.50, `rgba(${rgbStr}, 0.85)`);
    g.addColorStop(0.62, `rgba(${rgbStr}, 0.35)`);
    g.addColorStop(0.84, `rgba(${rgbStr}, 0.08)`);
    g.addColorStop(1.0, `rgba(${rgbStr}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const speakerBars = [[], []];
  const speakerWoofers = [];
  for (let sideIdx = 0; sideIdx < 2; sideIdx++) {
    const sx = sideIdx === 0 ? -1 : 1;
    const pod = new THREE.Group();
    pod.position.set(sx * 3.25, 2.62, 0.78);
    pod.rotation.y = sx * -0.22;
    const pAdd = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, edge = null, op = 0.42) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
      if (edge !== null) addNeonEdges(m, edge, op);
      pod.add(m); return m;
    };
    pAdd(new THREE.BoxGeometry(0.95, 3.1, 1.25), shell, 0, 0, 0, 0, 0, 0, rimSteel, 0.45);
    pAdd(new THREE.BoxGeometry(0.75, 2.75, 0.12), dark, 0, 0, 0.64, 0, 0, 0, rimSteel, 0.25);

    // Circular woofer cone + pulsing center dome + soft feathered rim glow (no hard ring edge)
    const accentHex = sx < 0 ? 0xd97ce8 : 0x5fe0f5;
    const accentRgb = sx < 0 ? "217, 124, 232" : "95, 224, 245";
    const cone = pAdd(new THREE.CylinderGeometry(0.28, 0.34, 0.14, 20), shellMid, 0, 0.68, 0.7, Math.PI / 2, 0, 0, rimSteel, 0.55);
    const domeMat = new THREE.MeshBasicMaterial({ color: accentHex });
    const dome = pAdd(new THREE.CylinderGeometry(0.14, 0.16, 0.18, 20), domeMat, 0, 0.68, 0.72, Math.PI / 2);
    const haloMat = new THREE.MeshBasicMaterial({
      map: makeWooferGlowTex(accentRgb),
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const halo = pAdd(new THREE.PlaneGeometry(0.96, 0.96), haloMat, 0, 0.68, 0.715);
    speakerWoofers.push({ cone, dome, domeMat, halo, haloMat, baseColor: new THREE.Color(accentHex), glowColor: new THREE.Color(0xffffff) });

    for (let i = 0; i < 5; i++) {
      const bar = pAdd(new THREE.BoxGeometry(0.56, 0.07, 0.08), i % 2 ? neonCyan : neonPink, 0, -0.05 - i * 0.24, 0.7);
      speakerBars[sideIdx].push(bar);
    }
    pAdd(new THREE.BoxGeometry(0.65, 0.22, 0.9), shellMid, 0, 1.64, 0, 0, 0, sx * -0.2, rimSteel, 0.42);
    group.add(pod);
  }

  // Bottom arcade control deck: generous invisible hitboxes so knobs, buttons & CRT reset are effortless to click
  const controls = [];
  const figButtons = [];
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const addHitbox = (w, h, d, x, y, z, ctrl) => {
    const hb = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hitMat);
    hb.position.set(x, y, z);
    hb.userData.tvControl = ctrl;
    group.add(hb);
    controls.push(hb);
  };

  const makeBtnFaceMat = (bgHex, iconKind) => {
    const cv = document.createElement("canvas");
    cv.width = 128; cv.height = 64;
    const ctx = cv.getContext("2d");
    // Dark broadcast keycap body with glowing top tally strip & crisp engraved icon
    ctx.fillStyle = "#141c28";
    ctx.fillRect(0, 0, 128, 64);
    ctx.fillStyle = bgHex;
    ctx.fillRect(6, 6, 116, 10);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 3;
    ctx.strokeRect(3, 3, 122, 58);
    ctx.strokeStyle = bgHex;
    ctx.fillStyle = bgHex;
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (iconKind === "plantsat") {
      // 3U tall CubeSat chassis with sprout leaf in top chamber
      ctx.strokeRect(50, 22, 28, 32);
      ctx.beginPath(); ctx.moveTo(50, 35); ctx.lineTo(78, 35); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(64, 33); ctx.lineTo(64, 25); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(59, 28, 4, 2.4, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(69, 28, 4, 2.4, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(55, 54); ctx.lineTo(47, 59); ctx.moveTo(73, 54); ctx.lineTo(81, 59); ctx.stroke();
    } else if (iconKind === "suchai") {
      // 1U CubeSat X-frame + antennas
      ctx.strokeRect(48, 25, 32, 26);
      ctx.beginPath(); ctx.moveTo(48, 25); ctx.lineTo(80, 51); ctx.moveTo(80, 25); ctx.lineTo(48, 51); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(53, 25); ctx.lineTo(45, 19); ctx.moveTo(75, 25); ctx.lineTo(83, 19); ctx.stroke();
    } else if (iconKind === "parsons") {
      // Indented Parsons code blocks
      ctx.fillRect(36, 24, 42, 6);
      ctx.fillRect(46, 35, 44, 6);
      ctx.fillRect(56, 46, 34, 6);
    } else {
      // Dimir {U/B} split coin / eye emblem
      ctx.beginPath(); ctx.arc(64, 38, 15, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(53, 49); ctx.lineTo(75, 27); ctx.stroke();
      ctx.beginPath(); ctx.arc(59, 33, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(69, 43, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshBasicMaterial({ map: tex });
  };
  [
    [neonPink, "#d97ce8", "plantsat"],
    [neonCyan, "#5fe0f5", "suchai"],
    [neonYel,  "#f4cf6b", "parsons"],
    [neonMint, "#56e6ae", "dimir"],
  ].forEach(([mat, hex, iconKind], i) => {
    const bx = -1.72 + i * 0.52;
    const ctrl = { action: "figure", index: i };
    const faceMat = makeBtnFaceMat(hex, iconKind);
    const btn = add(new THREE.BoxGeometry(0.40, 0.21, 0.16), [shellMid, shellMid, mat, shellMid, faceMat, shellMid], bx, 0.78, 1.95);
    btn.userData.tvControl = ctrl;
    controls.push(btn);
    figButtons.push(btn);
    addHitbox(0.50, 0.56, 0.45, bx, 0.78, 2.02, ctrl);
  });

  // Knurled brushed-metal rotary broadcast dials with recessed collar & sleek index pointer
  const knobMetal = new THREE.MeshStandardMaterial({ color: 0x263042, roughness: 0.34, metalness: 0.68, roughnessMap: shellGrain });
  const knobGroups = [];
  for (let i = 0; i < 2; i++) {
    const dx = 1.05 + i * 0.66;
    // Recessed dial collar ring on the chin plate
    add(new THREE.CylinderGeometry(0.22, 0.24, 0.06, 24), dark, dx, 0.78, 1.88, Math.PI / 2, 0, 0, rimSteel, 0.42);
    const kg = new THREE.Group();
    kg.position.set(dx, 0.78, 1.93);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.14, 24), knobMetal);
    cyl.rotation.x = Math.PI / 2;
    const notch = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.13, 0.05), i === 0 ? neonCyan : neonPink);
    notch.position.set(0, 0.055, 0.075);
    const ctrl = { action: "knob", side: i === 0 ? "left" : "right", index: i };
    cyl.userData.tvControl = ctrl;
    notch.userData.tvControl = ctrl;
    kg.add(cyl, notch);
    group.add(kg);
    controls.push(cyl, notch);
    addHitbox(0.60, 0.64, 0.50, dx, 0.78, 2.04, ctrl);
    knobGroups.push({ group: kg, targetRot: 0 });
  }

  // Bottom-right sleek collared CRT power/reset switch with coral-red LED ring
  const neonRed = new THREE.MeshBasicMaterial({ color: 0xe6536b });
  const resetCtrl = { action: "reset" };
  add(new THREE.CylinderGeometry(0.145, 0.16, 0.06, 24), dark, 2.34, 0.78, 1.88, Math.PI / 2, 0, 0, rimSteel, 0.4);
  add(new THREE.TorusGeometry(0.115, 0.015, 8, 24), neonRed, 2.34, 0.78, 1.925);
  const resetBtn = add(new THREE.CylinderGeometry(0.095, 0.105, 0.12, 24), knobMetal, 2.34, 0.78, 1.93, Math.PI / 2);
  resetBtn.userData.tvControl = resetCtrl;
  controls.push(resetBtn);
  addHitbox(0.56, 0.64, 0.50, 2.34, 0.78, 2.04, resetCtrl);

  // Holographic 3D gallery miniatures projected inside/in front of the TV screen when the 4 buttons are pressed
  const holoGroup = new THREE.Group();
  holoGroup.position.set(0, 2.72, 2.28);
  holoGroup.visible = false;
  group.add(holoGroup);
  const HOLO_LABELS = ["PLANTSAT 3U", "SUCHAI 1U", "PARSONS 3D", "DIMIR {U/B}"];
  const holoMeshes = [
    [makePlantSat3U, 0.72],
    [makeSuchai1U, 0.82],
    [makeParsonsStack, 0.76],
    [makeDimirCoin, 0.96],
  ].map(([make, sc]) => {
    const m = make();
    m.scale.multiplyScalar(sc);
    m.visible = false;
    holoGroup.add(m);
    return m;
  });
  let activeHolo = -1;
  let waveMode = 0;
  let crtResetT = -1;
  let crtSwappedIdle = false;

  // Futuristic top antenna dome + dual angled masts with glowing orbs & rising math broadcast waves
  add(new THREE.CylinderGeometry(0.55, 0.85, 0.34, 8), dark, 0, 4.94, 0.85, 0, 0, 0, 0x00e5ff);
  add(new THREE.CylinderGeometry(0.32, 0.45, 0.2, 8), neonCyan, 0, 5.18, 0.85);
  const orbs = [];
  for (const sx of [-1, 1]) {
    const angle = sx * 0.48;
    add(new THREE.CylinderGeometry(0.045, 0.065, 1.65, 6), shellMid, sx * 0.55, 5.55, 0.85, 0, 0, -angle, 0x00d8ff);
    const orb = add(new THREE.OctahedronGeometry(0.22, 0), sx < 0 ? neonPink : neonCyan, sx * 0.95, 6.28, 0.85);
    orbs.push(orb);
  }

  // Math-driven rising wave ribbon arcing from antenna to antenna (spawns every 3s, rises over 2s)
  const WAVE_SEGS = 56;
  const WAVE_PERIOD = 3.0;
  const WAVE_DURATION = 2.0;
  const waveColors = [new THREE.Color(0x00f5ff), new THREE.Color(0xff2ad4), new THREE.Color(0x05ffa1)];
  function makeWaveRibbon(colorHex, opacity) {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array((WAVE_SEGS + 1) * 2 * 3);
    const indices = [];
    for (let k = 0; k < WAVE_SEGS; k++) {
      const a = k * 2, b = a + 1, c = a + 2, d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setIndex(indices);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  }
  const waveBg = makeWaveRibbon(0x090418, 0.9); // dark contrast backing so wave pops against the bright sun
  const waveCore = makeWaveRibbon(0x00f5ff, 0.98);

  // Screen plane (4.4 x 2.95 crisp canvas)
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const screenMat = new THREE.MeshBasicMaterial({ map: tex });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.95), screenMat);
  screen.position.set(0, 2.7, 1.76);
  group.add(screen);

  const glow = new THREE.PointLight(0x00d8ff, 0, 28);
  glow.position.set(0, 2.7, 3.8);
  group.add(glow);

  let lang = initialLang;
  let on = false, t0 = 0, currentCard = null, currentIndex = 0;
  let qrState = null;

  function drawScanlinesAndVignette() {
    for (let y = 0; y < H; y += 4) { g.fillStyle = "rgba(0,0,0,.15)"; g.fillRect(0, y, W, 1.5); }
    const v = g.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.74);
    v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.46)");
    g.fillStyle = v; g.fillRect(0, 0, W, H);
    tex.needsUpdate = true;
  }

  function drawIdle() {
    const strings = ui[lang] || ui.es;
    // Calm dark-slate CRT phosphor backdrop (matches matte broadcast monitor reference)
    const bg = g.createRadialGradient(W * 0.5, H * 0.45, 40, W * 0.5, H * 0.5, W * 0.7);
    bg.addColorStop(0, "#15252e");
    bg.addColorStop(0.65, "#0b151b");
    bg.addColorStop(1, "#050a0d");
    g.fillStyle = bg; g.fillRect(0, 0, W, H);

    // Subtle cool horizontal CRT rule lines at bottom of screen
    g.strokeStyle = "rgba(120, 215, 232, 0.12)"; g.lineWidth = 1.5;
    for (let y = H * 0.64; y < H; y += 26) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
    }

    // Vibrant cyan-to-magenta Synthwave ASCII portrait on the left side of the matte CRT
    const rows = FELIPE_ASCII.length;
    const cols = FELIPE_ASCII[0].length;
    const aFontPx = Math.floor(Math.min(280 / (cols * 0.6), 392 / rows));
    const aLineH = aFontPx;
    const aStartY = 82 + (396 - rows * aLineH) / 2 + aFontPx * 0.7;
    g.font = `bold ${aFontPx}px Menlo, Consolas, monospace`;
    g.textBaseline = "alphabetic";
    g.textAlign = "center";
    for (let r = 0; r < rows; r++) {
      const t = r / Math.max(rows - 1, 1);
      g.fillStyle = `rgb(${Math.round(0 + 255 * t)}, ${Math.round(238 * (1 - t * 0.62))}, 255)`;
      g.fillText(FELIPE_ASCII[r], 172, aStartY + r * aLineH);
    }

    // Name + degrees + credentials cleanly framed on the right side (vivid Synthwave text)
    const rx = 528;
    const maxRightW = 415;
    g.textBaseline = "alphabetic"; g.textAlign = "center";
    let size = 58;
    do { g.font = `bold ${size}px Georgia`; size -= 2; } while (g.measureText(profile.name).width > maxRightW && size > 26);
    g.fillStyle = "#00e5ff"; g.fillText(profile.name, rx + 3, 188 + 3);
    g.fillStyle = "#ff55dc"; g.fillText(profile.name, rx, 188);

    const tagline = [].concat(profile.tagline[lang] || profile.tagline.es || []);
    tagline.forEach((tl, k) => {
      g.fillStyle = k < 2 ? "#ffe680" : "#8ef6ff";
      let ts = k < 2 ? 25 : 22;
      const weight = k < 2 ? "italic" : "bold";
      do { g.font = `${weight} ${ts}px Georgia`; ts -= 1; } while (g.measureText(tl).width > maxRightW && ts > 15);
      g.fillText(tl, rx, 246 + k * 38 + (k >= 2 ? 12 : 0));
    });

    g.font = "bold 22px monospace"; g.fillStyle = "#76d5e6"; g.textAlign = "left"; g.fillText("CH 00", 36, 52);
    g.textAlign = "right"; g.fillText(strings.standby, W - 36, 52); g.textAlign = "left";
    drawScanlinesAndVignette();
  }

  function drawFakeMiniDiorama(bx, by, bw, bh) {
    g.save();
    g.beginPath();
    g.rect(bx, by, bw, bh);
    g.clip();

    // Mini synthwave sky + sun
    const sky = g.createLinearGradient(bx, by, bx, by + bh);
    sky.addColorStop(0, "#12062e");
    sky.addColorStop(0.55, "#260b47");
    sky.addColorStop(1, "#080316");
    g.fillStyle = sky;
    g.fillRect(bx, by, bw, bh);

    // Mini retro sun
    const cx = bx + bw * 0.5, horizonY = by + bh * 0.48;
    const sunGrad = g.createLinearGradient(cx, horizonY - 46, cx, horizonY + 4);
    sunGrad.addColorStop(0, "#ffe66d");
    sunGrad.addColorStop(0.55, "#ff7b54");
    sunGrad.addColorStop(1, "#ff2a85");
    g.fillStyle = sunGrad;
    g.beginPath();
    g.arc(cx, horizonY - 6, 36, Math.PI, 0);
    g.fill();

    // Low-poly wireframe mountains (left + right)
    g.strokeStyle = "#00e5ff";
    g.fillStyle = "#0a0720";
    g.lineWidth = 1.4;
    const peaks = [
      [[bx, horizonY], [bx + 36, horizonY - 46], [bx + 76, horizonY]],
      [[bx + 44, horizonY], [bx + 82, horizonY - 28], [bx + 114, horizonY]],
      [[bx + bw - 114, horizonY], [bx + bw - 78, horizonY - 30], [bx + bw - 42, horizonY]],
      [[bx + bw - 74, horizonY], [bx + bw - 34, horizonY - 48], [bx + bw, horizonY]],
    ];
    for (const tri of peaks) {
      g.beginPath();
      g.moveTo(tri[0][0], tri[0][1]);
      g.lineTo(tri[1][0], tri[1][1]);
      g.lineTo(tri[2][0], tri[2][1]);
      g.closePath();
      g.fill();
      g.stroke();
    }

    // Subtle starfield + tiny glowing CRT silhouette floating in the upper sky
    g.fillStyle = "rgba(180, 240, 255, 0.65)";
    [[24, 18], [58, 30], [92, 14], [198, 22], [234, 16], [248, 36]].forEach(([sx, sy]) => {
      g.fillRect(bx + sx, by + sy, 2, 2);
    });
    g.save();
    g.translate(cx, by + 26);
    g.fillStyle = "rgba(16, 26, 42, 0.85)";
    g.strokeStyle = "rgba(95, 224, 245, 0.6)";
    g.lineWidth = 1.2;
    g.fillRect(-14, -9, 28, 18);
    g.strokeRect(-14, -9, 28, 18);
    g.fillStyle = "#ff55dc";
    g.fillRect(-8, -5, 16, 10);
    g.fillStyle = "#5fe0f5";
    g.fillRect(-4, -2, 8, 4);
    g.restore();

    // Tighter perspective playmat trapezoid
    const topL = bx + 54, topR = bx + bw - 54, botL = bx + 24, botR = bx + bw - 24;
    const matTop = horizonY + 6, matBot = by + bh - 26;
    g.fillStyle = "#0e0624";
    g.beginPath();
    g.moveTo(topL, matTop); g.lineTo(topR, matTop);
    g.lineTo(botR, matBot); g.lineTo(botL, matBot);
    g.closePath();
    g.fill();
    g.strokeStyle = "#ff3fd8";
    g.lineWidth = 1.8;
    g.stroke();

    // Perspective cyan grid lines on mini mat
    g.strokeStyle = "rgba(0,229,255,0.55)";
    g.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const f = i / 5;
      const y = matTop + (matBot - matTop) * f;
      const xl = topL + (botL - topL) * f;
      const xr = topR + (botR - topR) * f;
      g.beginPath(); g.moveTo(xl, y); g.lineTo(xr, y); g.stroke();
    }
    for (let i = 1; i <= 5; i++) {
      const f = i / 6;
      const xt = topL + (topR - topL) * f;
      const xb = botL + (botR - botL) * f;
      g.beginPath(); g.moveTo(xt, matTop); g.lineTo(xb, matBot); g.stroke();
    }

    // Mini low-poly CRT TV in center-back with fake recursive mini-screen
    const tvW = 64, tvH = 44, tvX = cx - tvW / 2, tvY = horizonY - 22;
    g.fillStyle = "#1d222c";
    g.strokeStyle = "#76d5e6";
    g.lineWidth = 1.5;
    g.fillRect(tvX, tvY, tvW, tvH);
    g.strokeRect(tvX, tvY, tvW, tvH);
    // Tiny speaker ears
    g.fillStyle = "#151923";
    g.fillRect(tvX - 10, tvY + 4, 9, tvH - 8);
    g.fillRect(tvX + tvW + 1, tvY + 4, 9, tvH - 8);
    // Tiny CRT glass + fake nested recursion frame inside!
    g.fillStyle = "#081b24";
    g.fillRect(tvX + 6, tvY + 5, tvW - 12, tvH - 12);
    g.strokeStyle = "#ff55dc";
    g.lineWidth = 1;
    g.strokeRect(tvX + 18, tvY + 11, tvW - 36, tvH - 24);
    g.fillStyle = "#00e5ff";
    g.fillRect(cx - 5, tvY + 16, 10, 6);
    // Tiny antennas
    g.strokeStyle = "#76d5e6";
    g.beginPath(); g.moveTo(cx, tvY); g.lineTo(cx - 14, tvY - 16); g.moveTo(cx, tvY); g.lineTo(cx + 14, tvY - 16); g.stroke();

    // Mini cream hardcover book on left
    g.fillStyle = "#f4ead5";
    g.fillRect(bx + 26, horizonY + 18, 34, 20);
    g.strokeStyle = "#7c2d42";
    g.strokeRect(bx + 26, horizonY + 18, 34, 20);
    g.beginPath(); g.moveTo(bx + 43, horizonY + 18); g.lineTo(bx + 43, horizonY + 38); g.stroke();

    // Mini gallery pedestal + tiny emerald crystal on right
    g.strokeStyle = "#ff3fd8";
    g.beginPath(); g.ellipse(bx + bw - 42, horizonY + 34, 14, 5, 0, 0, Math.PI * 2); g.stroke();
    g.fillStyle = "#05ffa1";
    g.fillRect(bx + bw - 46, horizonY + 14, 8, 18);

    // 4 tiny fanned matte data chips at the front
    const chipColors = ["#00e5ff", "#ffe680", "#ff9e64", "#ff55dc"];
    for (let i = 0; i < 4; i++) {
      const chX = cx - 54 + i * 30;
      const chY = matBot - 26;
      g.fillStyle = "#11141c";
      g.fillRect(chX, chY, 20, 26);
      g.strokeStyle = chipColors[i];
      g.lineWidth = 1.2;
      g.strokeRect(chX, chY, 20, 26);
    }

    g.restore();

    // Frame + meta label
    g.strokeStyle = "#00e5ff";
    g.lineWidth = 2;
    g.strokeRect(bx, by, bw, bh);
    g.fillStyle = "rgba(8, 16, 26, 0.88)";
    g.fillRect(bx + 2, by + bh - 24, bw - 4, 22);
    g.font = "bold 13px Menlo, Consolas, monospace";
    g.fillStyle = "#8ef6ff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("PORTFOLIO DIORAMA · CH 04", bx + bw / 2, by + bh - 13);
    g.textAlign = "left";
    g.textBaseline = "top";
  }

  function drawOn(c, index) {
    const strings = ui[lang] || ui.es;
    const loc = c[lang] || c.es;
    const bg = g.createRadialGradient(W * 0.5, H * 0.45, 40, W * 0.5, H * 0.5, W * 0.72);
    bg.addColorStop(0, "#14242d"); bg.addColorStop(1, "#060c10");
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.textBaseline = "top";
    g.font = "bold 24px monospace"; g.fillStyle = "#76d5e6";
    g.fillText(`CH ${String(index + 1).padStart(2, "0")}`, 36, 26);
    g.textAlign = "right"; g.fillText(strings.play, W - 36, 26); g.textAlign = "left";
    g.font = "bold 210px Menlo, Consolas, monospace"; g.fillStyle = "rgba(120, 215, 232, 0.06)"; g.textAlign = "right";
    g.fillText(String(index + 1).padStart(2, "0"), W - 32, 130); g.textAlign = "left";
    let ts = 72;
    do { g.font = `bold ${ts}px Georgia`; ts -= 2; } while (g.measureText(loc.title).width > W - 150 && ts > 38);
    g.fillStyle = "#8cecf6"; g.fillText(loc.title, 36, 79);
    let ss = 30;
    do { g.font = `italic ${ss}px Georgia`; ss -= 1; } while (g.measureText(loc.sub).width > W - 72 && ss > 20);
    g.fillStyle = "#ebd890"; g.fillText(loc.sub, 36, 174);

    const textMaxW = c.metaDiorama ? W - 356 : W - 72;
    let size = c.metaDiorama ? 26 : 32, ls;
    for (;;) {
      g.font = `${size}px Georgia`; ls = lines(g, loc.detail || loc.body, textMaxW);
      if (ls.length * size * 1.32 <= 255 || size <= 16) break;
      size -= 2;
    }
    g.fillStyle = "#f4ecff"; ls.forEach((l, k) => g.fillText(l, 36, 228 + k * size * 1.32));
    if (c.metaDiorama) {
      drawFakeMiniDiorama(W - 304, 216, 270, 252);
    }
    drawScanlinesAndVignette();
  }

  function drawHoloStage(idx) {
    const bg = g.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, W * 0.72);
    bg.addColorStop(0, "#12062d"); bg.addColorStop(1, "#04010d");
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(0,229,255,.16)"; g.lineWidth = 1.5;
    for (let x = 48; x < W; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 48; y < H; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.textBaseline = "top"; g.textAlign = "left";
    g.font = "bold 22px monospace"; g.fillStyle = "#00e5ff";
    g.fillText(`3D STAGE // ${HOLO_LABELS[idx] || `0${idx + 1}`}`, 34, 26);
    g.textAlign = "right"; g.fillStyle = "#ff55dc";
    g.fillText("HOLO", W - 34, 26);
    g.textAlign = "left";
    drawScanlinesAndVignette();
  }

  function drawQR(q) {
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#1c0a42"); bg.addColorStop(1, "#060214");
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(0,229,255,.14)"; g.lineWidth = 1.5;
    for (let x = 48; x < W; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 48; y < H; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }

    g.textBaseline = "top"; g.textAlign = "left";
    g.font = "bold 24px monospace"; g.fillStyle = "#00e5ff";
    g.fillText("CH QR", 34, 24);
    g.textAlign = "right"; g.fillStyle = "#ff55dc";
    g.fillText("REMOTE", W - 34, 24);
    g.textAlign = "left";

    // Crisp scanline-free QR code on the left side of the CRT screen
    const boxSize = Math.min(H - 120, 356);
    const boxX = 48;
    const boxY = Math.round((H - boxSize) / 2) + 14;
    g.fillStyle = "#ffffff";
    g.fillRect(boxX, boxY, boxSize, boxSize);

    if (typeof window !== "undefined" && typeof window.qrcode === "function" && q.url) {
      const qr = window.qrcode(0, "M");
      qr.addData(q.url);
      qr.make();
      const count = qr.getModuleCount();
      const quietModules = 2;
      const cell = Math.floor(boxSize / (count + quietModules * 2));
      const qrPx = cell * count;
      const pad = Math.floor((boxSize - qrPx) / 2);
      g.fillStyle = "#000000";
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (qr.isDark(r, c)) {
            g.fillRect(
              boxX + pad + c * cell,
              boxY + pad + r * cell,
              cell,
              cell
            );
          }
        }
      }
    }

    const tx = boxX + boxSize + 34;
    const maxW = W - tx - 30;
    g.font = "bold 36px Georgia";
    g.fillStyle = "#00e5ff"; g.fillText(q.title || "PHONE REMOTE", tx + 2, boxY + 6);
    g.fillStyle = "#ff55dc"; g.fillText(q.title || "PHONE REMOTE", tx, boxY + 4);

    g.font = "22px Georgia"; g.fillStyle = "#f4ecff";
    const descLines = lines(g, q.desc || "", maxW);
    descLines.forEach((l, k) => g.fillText(l, tx, boxY + 60 + k * 30));

    // Explicit 2-line connection security & zero-permissions note on the CRT QR screen
    const secLines = lang === "es"
      ? ["🔒 Cifrado HTTPS + WebRTC (DTLS)", "Sin permisos del teléfono · Sin datos guardados"]
      : ["🔒 Encrypted HTTPS + WebRTC (DTLS)", "No phone permissions · No personal data stored"];
    g.font = "bold 17px Menlo, Consolas, monospace";
    g.fillStyle = "#56e6ae";
    secLines.forEach((l, k) => g.fillText(l, tx, boxY + boxSize - 134 + k * 24, maxW));

    g.font = "bold 21px monospace";
    g.fillStyle = q.online ? "#05ffa1" : "#ffe680";
    const statusLines = lines(g, q.status || "", maxW);
    statusLines.forEach((l, k) => g.fillText(l, tx, boxY + boxSize - 68 + k * 28));

    tex.needsUpdate = true;
  }

  function redrawCurrentScreen() {
    if (activeHolo >= 0) drawHoloStage(activeHolo);
    else if (qrState) drawQR(qrState);
    else if (on && currentCard) drawOn(currentCard, currentIndex);
    else drawIdle();
  }

  function showQR(q) {
    qrState = q;
    customDraw = null;
    activeHolo = -1;
    holoGroup.visible = false;
    holoMeshes.forEach((m) => { m.visible = false; });
    figButtons.forEach((b) => { b.position.z = 1.95; });
    glow.intensity = 14;
    drawQR(qrState);
  }

  function clearQR() {
    if (!qrState) return;
    qrState = null;
    redrawCurrentScreen();
  }

  function setHolo(idx) {
    activeHolo = activeHolo === idx ? -1 : idx;
    holoGroup.visible = activeHolo >= 0;
    holoMeshes.forEach((m, i) => { m.visible = i === activeHolo; });
    figButtons.forEach((b, i) => { b.position.z = i === activeHolo ? 1.90 : 1.95; });
    redrawCurrentScreen();
    return activeHolo;
  }

  function spinKnob(side) {
    const k = knobGroups[side === "left" ? 0 : 1];
    if (k) k.targetRot -= Math.PI / 2;
  }

  function setWaveFormula(idx) {
    waveMode = ((idx % WAVE_FORMULAS.length) + WAVE_FORMULAS.length) % WAVE_FORMULAS.length;
    return WAVE_FORMULAS[waveMode];
  }

  let customDraw = null;
  let customAnimated = false;
  let lastCustomDrawT = -1;
  let crtUploads = 0;
  function markTexDirty() {
    tex.needsUpdate = true;
    crtUploads++;
  }
  function setCustomDraw(fn, { animated = true } = {}) {
    qrState = null;
    if (fn && activeHolo >= 0) {
      activeHolo = -1;
      holoGroup.visible = false;
      holoMeshes.forEach((m) => { m.visible = false; });
      figButtons.forEach((b) => { b.position.z = 1.95; });
    }
    customDraw = fn;
    customAnimated = Boolean(fn && animated);
    lastCustomDrawT = -1;
    if (fn) {
      const now = performance.now() / 1000;
      fn(g, W, H, now);
      lastCustomDrawT = now;
      markTexDirty();
    } else {
      redrawCurrentScreen();
    }
  }
  function clearCustomDraw() {
    if (!customDraw) return;
    customDraw = null;
    customAnimated = false;
    redrawCurrentScreen();
  }

  const _scrCorners = [
    new THREE.Vector3(), new THREE.Vector3(),
    new THREE.Vector3(), new THREE.Vector3(),
  ];
  function getScreenRect(camera) {
    screen.updateWorldMatrix(true, false);
    const hw = screen.geometry.parameters.width / 2 + 0.08;
    const hh = screen.geometry.parameters.height / 2 + 0.05;
    _scrCorners[0].set(-hw,  hh, 0);
    _scrCorners[1].set( hw,  hh, 0);
    _scrCorners[2].set(-hw, -hh, 0);
    _scrCorners[3].set( hw, -hh, 0);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const v of _scrCorners) {
      v.applyMatrix4(screen.matrixWorld).project(camera);
      const px = (v.x * 0.5 + 0.5) * window.innerWidth;
      const py = (-v.y * 0.5 + 0.5) * window.innerHeight;
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    return { left: minX, top: minY, width: Math.max(0, maxX - minX), height: Math.max(0, maxY - minY) };
  }

  function triggerCRTReset(now) {
    crtResetT = now;
    crtSwappedIdle = false;
    activeHolo = -1;
    qrState = null;
    customDraw = null;
    holoGroup.visible = false;
    holoMeshes.forEach((m) => { m.visible = false; });
    figButtons.forEach((b) => { b.position.z = 1.95; });
    on = false;
    currentCard = null;
  }

  drawIdle();
  glow.intensity = 10;
  return {
    group,
    screen,
    controls,
    setHolo,
    getActiveHolo: () => activeHolo,
    showQR,
    clearQR,
    isShowingQR: () => Boolean(qrState),
    setCustomDraw,
    clearCustomDraw,
    isCustomMode: () => Boolean(customDraw),
    getUploadCount: () => crtUploads,
    getScreenRect,
    spinKnob,
    getWaveFormula: () => WAVE_FORMULAS[waveMode],
    setWaveFormula,
    cycleWaveFormula: () => setWaveFormula(waveMode + 1),
    triggerCRTReset,
    turnOn(now, card, index) {
      activeHolo = -1;
      qrState = null;
      customDraw = null;
      holoGroup.visible = false;
      holoMeshes.forEach((m) => { m.visible = false; });
      figButtons.forEach((b) => { b.position.z = 1.95; });
      currentCard = card; currentIndex = index; drawOn(card, index); on = true; t0 = now;
    },
    turnOff() {
      on = false; currentCard = null;
      if (crtResetT < 0) {
        redrawCurrentScreen();
        screen.scale.set(1, 1, 1); glow.intensity = 10; screen.material.color.setScalar(1);
      }
    },
    setLang(nextLang) {
      if (nextLang === lang) return;
      lang = nextLang;
      redrawCurrentScreen();
    },
    update(now, audioBands = null) {
      if (customDraw && customAnimated && crtResetT < 0 && now - lastCustomDrawT >= 0.066) {
        customDraw(g, W, H, now);
        lastCustomDrawT = now;
        markTexDirty();
      }
      // Smoothly rotate TV knobs + spin any projected holographic 3D figure inside the TV
      knobGroups.forEach((k) => {
        k.group.rotation.z += (k.targetRot - k.group.rotation.z) * 0.18;
      });
      if (activeHolo >= 0) {
        const m = holoMeshes[activeHolo];
        m.rotation.y = now * 1.1;
        m.rotation.x = m.userData.upright ? 0 : Math.sin(now * 0.8) * 0.35;
        holoGroup.position.y = 2.72 + Math.sin(now * 2.2) * 0.08;
      }

      // Music-reactive side speaker bars & woofers (subtly pulse & glow when BGM plays; settle to rest when muted)
      const bass = audioBands ? Math.min(1, audioBands[0] * 0.65 + audioBands[1] * 0.35) : 0;
      for (let sideIdx = 0; sideIdx < 2; sideIdx++) {
        const w = speakerWoofers[sideIdx];
        const targetConeScale = 1.0 + bass * 0.09;
        const targetDomeScale = 1.0 + bass * 0.17;
        const targetZ = 0.70 + bass * 0.045;
        w.cone.scale.x += (targetConeScale - w.cone.scale.x) * 0.22;
        w.cone.scale.z += (targetConeScale - w.cone.scale.z) * 0.22;
        w.cone.position.z += (targetZ - w.cone.position.z) * 0.22;
        w.dome.scale.x += (targetDomeScale - w.dome.scale.x) * 0.24;
        w.dome.scale.z += (targetDomeScale - w.dome.scale.z) * 0.24;
        w.dome.position.z += ((targetZ + 0.025) - w.dome.position.z) * 0.24;
        w.domeMat.color.copy(w.baseColor).lerp(w.glowColor, bass * 0.38);
        const haloScale = 1.0 + bass * 0.12;
        w.halo.scale.x += (haloScale - w.halo.scale.x) * 0.2;
        w.halo.scale.y += (haloScale - w.halo.scale.y) * 0.2;
        w.halo.position.z = w.cone.position.z + 0.015;
        w.haloMat.opacity += ((0.18 + bass * 0.55) - w.haloMat.opacity) * 0.2;

        for (let i = 0; i < 5; i++) {
          const bar = speakerBars[sideIdx][i];
          const level = audioBands ? audioBands[i] : 0;
          const targetScaleX = 1.0 + level * 0.32;
          const targetScaleY = 1.0 + level * 0.45;
          bar.scale.x += (targetScaleX - bar.scale.x) * 0.24;
          bar.scale.y += (targetScaleY - bar.scale.y) * 0.24;
        }
      }

      // Rising math-driven broadcast wave: spawns every 3s, travels from antenna base to tips over 2s
      const cycleIdx = Math.floor(now / WAVE_PERIOD);
      const cycleT = now % WAVE_PERIOD;
      const active = cycleT <= WAVE_DURATION;
      waveCore.visible = active;
      waveBg.visible = active;
      if (active) {
        const p = cycleT / WAVE_DURATION;
        const yBase = 5.22 + p * (6.28 - 5.22);
        const halfSpan = 0.38 + p * (0.95 - 0.38);
        const fadeIn = Math.min(p / 0.14, 1);
        const fadeOut = Math.min((1 - p) / 0.22, 1);
        const alpha = fadeIn * fadeOut;
        const harm = 3 + 2 * (cycleIdx % 3);
        const col = waveColors[(cycleIdx + waveMode) % waveColors.length];
        waveCore.material.color.copy(col);
        waveCore.material.opacity = 0.98 * alpha;
        waveBg.material.opacity = 0.85 * alpha;

        const corePos = waveCore.geometry.attributes.position;
        const bgPos = waveBg.geometry.attributes.position;
        const amp = (0.17 + 0.10 * p) * Math.sin(Math.PI * Math.min(p * 1.15, 0.95));
        const halfW = 0.042;
        const bgHalfW = 0.075;
        for (let k = 0; k <= WAVE_SEGS; k++) {
          const u = k / WAVE_SEGS;
          const x = (u * 2 - 1) * halfSpan;
          const env = Math.sin(Math.PI * u);
          let dy = 0, dz = 0;
          if (waveMode === 0) {
            // 0: 1D Standing Wave Equation
            const phase = harm * Math.PI * u + now * 10.0;
            dy = env * amp * Math.sin(phase);
            dz = env * 0.06 * Math.cos(phase);
          } else if (waveMode === 1) {
            // 1: Gaussian Wave Packet sweeping left <-> right
            const center = 0.5 + 0.32 * Math.sin(now * 3.6);
            const gauss = Math.exp(-Math.pow((u - center) / 0.16, 2));
            dy = env * amp * 1.35 * gauss * Math.cos(16.0 * Math.PI * (u - center) - now * 12.0);
            dz = env * 0.06 * gauss;
          } else if (waveMode === 2) {
            // 2: Fourier Square-Wave Synthesis (odd harmonics 1, 3, 5, 7)
            let s = 0;
            for (let m = 1; m <= 7; m += 2) {
              s += Math.sin(m * (2.0 * Math.PI * u + now * 5.0)) / m;
            }
            dy = env * amp * (4 / Math.PI) * 0.85 * s;
            dz = env * 0.05 * Math.cos(2.0 * Math.PI * u + now * 5.0);
          } else {
            // 3: 3D Helical Lissajous Ribbon
            dy = env * amp * 1.15 * Math.sin(3.0 * Math.PI * u + now * 7.5);
            dz = env * 0.24 * Math.sin(5.0 * Math.PI * u + now * 5.2);
          }
          const y = yBase + dy;
          const z = 0.85 + dz;
          corePos.setXYZ(k * 2, x, y + halfW, z + 0.01);
          corePos.setXYZ(k * 2 + 1, x, y - halfW, z + 0.01);
          bgPos.setXYZ(k * 2, x, y + bgHalfW, z - 0.01);
          bgPos.setXYZ(k * 2 + 1, x, y - bgHalfW, z - 0.01);
        }
        corePos.needsUpdate = true;
        bgPos.needsUpdate = true;
      }
      orbs.forEach((o, i) => {
        o.rotation.y = now * (i === 0 ? 1.4 : -1.4);
        o.rotation.x = now * 0.8;
      });

      // Classic CRT collapse-to-dot & power-on reset animation (1.1s total)
      if (crtResetT >= 0) {
        const e = now - crtResetT;
        if (e < 0.18) {
          const t = e / 0.18;
          screen.scale.set(1, Math.max(1 - t * 0.985, 0.015), 1);
          screen.material.color.setScalar(1 + t * 2.2);
          glow.intensity = 28;
        } else if (e < 0.34) {
          const t = (e - 0.18) / 0.16;
          screen.scale.set(Math.max(1 - t * 0.97, 0.03), 0.015, 1);
          screen.material.color.setScalar(3.4 - t * 1.4);
          glow.intensity = 24 * (1 - t * 0.7);
        } else if (e < 0.62) {
          if (!crtSwappedIdle) { crtSwappedIdle = true; drawIdle(); }
          screen.scale.set(0.001, 0.001, 1);
          screen.material.color.setScalar(0);
          glow.intensity = 0;
        } else if (e < 0.78) {
          const t = (e - 0.62) / 0.16;
          screen.scale.set(Math.max(t, 0.02), 0.015, 1);
          screen.material.color.setScalar(2.8);
          glow.intensity = 22 * t;
        } else if (e < 1.08) {
          const t = (e - 0.78) / 0.3;
          screen.scale.set(1, 0.015 + t * 0.985, 1);
          screen.material.color.setScalar(1.8 - t * 0.8);
          glow.intensity = 10 + (1 - t) * 14;
        } else {
          crtResetT = -1;
          screen.scale.set(1, 1, 1);
          screen.material.color.setScalar(1);
          glow.intensity = 10;
        }
        return;
      }

      if (!on) { screen.material.color.setScalar(0.95 + 0.05 * Math.sin(now * 2)); return; }
      const e = now - t0;
      if (e < 0.15) { screen.scale.set(Math.max(e / 0.15, 0.01), 0.012, 1); screen.material.color.setScalar(2.4); }
      else if (e < 0.5) { screen.scale.set(1, 0.012 + ((e - 0.15) / 0.35) * 0.988, 1); screen.material.color.setScalar(1.4); }
      else { screen.scale.set(1, 1, 1); screen.material.color.setScalar(0.96 + 0.04 * Math.sin(now * 55)); }
      glow.intensity = 10 + Math.min(e / 0.5, 1) * 30;
    },
  };
}
