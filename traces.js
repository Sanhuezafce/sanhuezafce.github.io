// Procedural randomized orthogonal PCB circuit traces that race from the flat center-table chip bay
// to the active destination (TV, left book/diploma station, or right 3D gallery).
import * as THREE from "three";

const WIDTH = 0.11;
const Y = 0.085;
const MAX_TRACES = 7;
const MAX_SEGS = 9;

const PALETTE_BY_TARGET = {
  tv:    [0x45e8ff, 0xff62d8, 0x56f0b8],
  book:  [0xf4cb66, 0xff925c, 0x62e6ff],
  left:  [0xf4cb66, 0xe87ee8, 0x62e6ff],
  right: [0xd97ce8, 0x45e8ff, 0x56f0b8],
};

function rand(min, max) {
  return min + Math.random() * (max - min);
}

// Build a randomized 90-degree Manhattan polyline from (sx, sz) to (ex, ez) with 2–3 random detours
function buildManhattanPath(targetKey, idx, count) {
  const spread = count > 1 ? (idx / (count - 1)) * 2 - 1 : 0; // -1 .. +1
  if (targetKey === "tv") {
    const sx = spread * 1.15 + rand(-0.18, 0.18);
    const sz = 2.95;
    const ex = spread * 2.5 + rand(-0.45, 0.45);
    const ez = -9.3;
    const z1 = rand(0.2, 1.9);
    const x1 = sx + (spread >= 0 ? 1 : -1) * rand(0.8, 3.6) + rand(-0.6, 0.6);
    const z2 = rand(-4.8, -1.6);
    const x2 = x1 + rand(-2.4, 2.4);
    const z3 = rand(-7.6, -5.6);
    return [
      [sx, sz],
      [sx, z1],
      [x1, z1],
      [x1, z2],
      [x2, z2],
      [x2, z3],
      [ex, z3],
      [ex, ez],
    ];
  }

  const dir = targetKey === "right" ? 1 : -1;
  const sx = dir * 1.35;
  const sz = 4.64 + spread * 1.05 + rand(-0.2, 0.2);
  const ex = dir * 9.5;
  const ez = spread * 0.9 + rand(-0.35, 0.35);
  const x1 = dir * rand(2.5, 4.4);
  const z1 = sz + rand(-2.8, 1.4);
  const x2 = dir * rand(5.2, 7.6);
  const z2 = ez + rand(-1.8, 1.8);
  const x3 = dir * rand(8.1, 8.9);
  return [
    [sx, sz],
    [x1, sz],
    [x1, z1],
    [x2, z1],
    [x2, z2],
    [x3, z2],
    [x3, ez],
    [ex, ez],
  ];
}

export function createTraces(scene) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);

  const segGeo = new THREE.PlaneGeometry(1, 1);
  const headGeo = new THREE.PlaneGeometry(0.36, 0.36);
  const viaGeo = new THREE.CircleGeometry(0.11, 10);

  const headMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  // Pre-allocate pooled trace meshes so randomizing on every play creates zero GC churn
  const pool = [];
  for (let i = 0; i < MAX_TRACES; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x45e8ff,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const segMeshes = [];
    const viaMeshes = [];
    for (let k = 0; k < MAX_SEGS; k++) {
      const m = new THREE.Mesh(segGeo, mat);
      m.rotation.x = -Math.PI / 2;
      m.renderOrder = 3;
      m.visible = false;
      group.add(m);
      segMeshes.push(m);

      const v = new THREE.Mesh(viaGeo, mat);
      v.rotation.x = -Math.PI / 2;
      v.renderOrder = 3;
      v.visible = false;
      group.add(v);
      viaMeshes.push(v);
    }
    const head = new THREE.Mesh(headGeo, headMat);
    head.rotation.x = -Math.PI / 2;
    head.renderOrder = 4;
    head.visible = false;
    group.add(head);

    pool.push({ mat, segMeshes, viaMeshes, head, segs: [], total: 1, delay: 0, active: false });
  }

  function randomize(targetKey = "tv") {
    const pal = PALETTE_BY_TARGET[targetKey] || PALETTE_BY_TARGET.tv;
    const count = 5 + Math.floor(Math.random() * 3); // 5–7 traces
    for (let i = 0; i < MAX_TRACES; i++) {
      const t = pool[i];
      t.segMeshes.forEach((m) => (m.visible = false));
      t.viaMeshes.forEach((v) => (v.visible = false));
      t.head.visible = false;
      if (i >= count) {
        t.active = false;
        continue;
      }
      t.active = true;
      t.mat.color.setHex(pal[i % pal.length]);
      t.delay = rand(0, 0.22);
      const pts = buildManhattanPath(targetKey, i, count);
      t.segs = [];
      let total = 0;
      for (let k = 0; k < pts.length - 1 && k < MAX_SEGS; k++) {
        const a = pts[k], b = pts[k + 1];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (len < 0.02) continue;
        t.segs.push({
          a,
          b,
          dx: Math.sign(b[0] - a[0]),
          dz: Math.sign(b[1] - a[1]),
          len,
          start: total,
          mesh: t.segMeshes[t.segs.length],
          via: t.viaMeshes[t.segs.length],
        });
        total += len;
      }
      t.total = Math.max(total, 0.01);
    }
  }

  randomize("tv");

  return {
    randomize,
    // p goes from 0 to 1. Each trace runs with its own slight random delay & glowing corner vias.
    update(p) {
      group.visible = p > 0;
      if (p <= 0) return;
      for (const t of pool) {
        if (!t.active) continue;
        const localP = Math.min(Math.max((p - t.delay) / Math.max(1 - t.delay, 0.2), 0), 1);
        const d = localP * t.total;
        let hx = t.segs[0]?.a[0] ?? 0;
        let hz = t.segs[0]?.a[1] ?? 0;
        t.segs.forEach((s, k) => {
          const vis = Math.min(Math.max(d - s.start, 0), s.len);
          s.mesh.visible = vis > 0;
          s.via.visible = k > 0 && vis > 0;
          if (vis <= 0) return;
          const ext = k > 0 ? WIDTH / 2 : 0;
          const len = vis + ext, mid = (vis - ext) / 2;
          s.mesh.position.set(s.a[0] + s.dx * mid, Y, s.a[1] + s.dz * mid);
          s.mesh.scale.set(s.dx ? len : WIDTH, s.dz ? len : WIDTH, 1);
          if (s.via.visible) s.via.position.set(s.a[0], Y + 0.005, s.a[1]);
          hx = s.a[0] + s.dx * vis;
          hz = s.a[1] + s.dz * vis;
        });
        t.head.visible = localP > 0 && localP < 1;
        t.head.position.set(hx, Y + 0.012, hz);
      }
    },
    hide() { group.visible = false; },
  };
}
