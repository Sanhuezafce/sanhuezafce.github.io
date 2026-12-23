// Shared Synthwave Design System & Zero-Cost Look-Dev Utilities.
// Centralizes the 3-tier cohesive palette plus one-time procedural IBL (PMREM),
// micro-roughness surface grain, and baked radial contact shadows.
import * as THREE from "three";

export const THEME = {
  // Tier 1 — Deep midnight-indigo base surfaces
  bgHex: 0x060212,
  fogHex: 0x09031b,
  deskHex: 0x0c0720,
  casingHex: 0x181d28,
  // Tier 2 — Cool ice-cyan primary accents & rim highlights
  cyanHex: 0x3be8ff,
  cyanCss: "#3be8ff",
  iceCss: "#9ef6ff",
  // Tier 3 — Warm coral-amber sunset key highlights
  warmKeyHex: 0xffbe88,
  amberCss: "#ffd884",
  // Focus / Energy accent (reserved for active states & neon trim)
  magentaHex: 0xff3fd8,
  magentaCss: "#ff3fd8",
  // Lighting intensities
  envIntensity: 0.9,
  hemiSkyHex: 0x4b5ca8,
  hemiGroundHex: 0x18072b,
};

/**
 * Generates a lightweight procedural Synthwave studio environment map once at startup
 * via PMREMGenerator (0 ms per-frame cost). Gives all metallic/matte PBR materials
 * real warm-sunset + cool-cyan + soft-violet reflections instead of flat plastic shading.
 */
export function createSynthwaveEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b0520);

  // Overhead cool-indigo softbox
  const topBox = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshBasicMaterial({ color: 0x4b74c9, side: THREE.DoubleSide })
  );
  topBox.position.set(0, 9, 0);
  topBox.rotation.x = Math.PI / 2;
  envScene.add(topBox);

  // Rear warm sunset horizon panel
  const sunPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 8),
    new THREE.MeshBasicMaterial({ color: 0xff8a5b, side: THREE.DoubleSide })
  );
  sunPanel.position.set(0, 2.5, -10);
  envScene.add(sunPanel);

  // Right cool cyan rim softbox
  const cyanPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 9),
    new THREE.MeshBasicMaterial({ color: 0x2be6ff, side: THREE.DoubleSide })
  );
  cyanPanel.position.set(11, 3.5, 1);
  cyanPanel.rotation.y = -Math.PI / 2;
  envScene.add(cyanPanel);

  // Left soft magenta/violet fill panel
  const magentaPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 9),
    new THREE.MeshBasicMaterial({ color: 0xd938c4, side: THREE.DoubleSide })
  );
  magentaPanel.position.set(-11, 3.5, 1);
  magentaPanel.rotation.y = Math.PI / 2;
  envScene.add(magentaPanel);

  // Dark violet desk bounce floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshBasicMaterial({ color: 0x170930, side: THREE.DoubleSide })
  );
  floor.position.set(0, -6, 0);
  floor.rotation.x = -Math.PI / 2;
  envScene.add(floor);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  envScene.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) obj.material.dispose();
  });
  return rt.texture;
}

let cachedRoughnessTex = null;

/**
 * Tileable 256×256 procedural matte-grain / brushed-anodized roughness texture
 * generated once at startup to break up flat CG surfaces.
 */
export function createMicroRoughnessMap(repeatX = 4, repeatY = 4) {
  if (!cachedRoughnessTex) {
    const S = 256;
    const cv = document.createElement("canvas");
    cv.width = cv.height = S;
    const g = cv.getContext("2d");
    const img = g.createImageData(S, S);
    const d = img.data;
    // Deterministic LCG noise with subtle horizontal brush streaks
    let seed = 133791;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };
    for (let y = 0; y < S; y++) {
      const rowBias = (rand() - 0.5) * 16;
      for (let x = 0; x < S; x++) {
        const idx = (y * S + x) * 4;
        const v = Math.max(115, Math.min(235, Math.round(176 + rowBias + (rand() - 0.5) * 28)));
        d[idx] = d[idx + 1] = d[idx + 2] = v;
        d[idx + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    cachedRoughnessTex = new THREE.CanvasTexture(cv);
    cachedRoughnessTex.wrapS = THREE.RepeatWrapping;
    cachedRoughnessTex.wrapT = THREE.RepeatWrapping;
  }
  const tex = cachedRoughnessTex.clone();
  tex.needsUpdate = true;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

/**
 * Baked soft elliptical contact shadow plane (zero shadow-map GPU cost)
 * to visually ground 3D objects onto the playmat desk.
 */
export function createContactShadow(width = 3.2, depth = 3.2, opacity = 0.68) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  const g = cv.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 6, 64, 64, 64);
  grad.addColorStop(0, `rgba(2, 1, 8, ${opacity})`);
  grad.addColorStop(0.55, `rgba(4, 2, 14, ${(opacity * 0.48).toFixed(2)})`);
  grad.addColorStop(1, "rgba(4, 2, 14, 0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);

  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(cv),
      transparent: true,
      depthWrite: false,
    })
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}
