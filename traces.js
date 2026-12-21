// Glowing circuit lines that run from the played card to the TV.
// Every line moves along the mat and turns only at 90 degree angles.
// Points are [x, z] on the mat. The card sits in my middle cell (z = 4.64), the TV front is at z = -9.3.
import * as THREE from "three";

const WIDTH = 0.14, Y = 0.1;
const LEFT = [
  [[-0.6, 3.6], [-0.6, 0.6], [-3.6, 0.6], [-3.6, -4.9], [-1.6, -4.9], [-1.6, -9.3]],
  [[-0.2, 3.6], [-0.2, -0.8], [-2.4, -0.8], [-2.4, -3.1], [-0.9, -3.1], [-0.9, -9.3]],
];
const mirror = (p) => p.map(([x, z]) => [-x, z]);
const PATHS = [...LEFT, ...LEFT.map(mirror)];

export function createTraces(scene) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);
  const geo = new THREE.PlaneGeometry(1, 1);
  const mk = (color) => new THREE.MeshBasicMaterial({ color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const colors = [mk(0xff71ce), mk(0x01cdfe)];
  const headMat = mk(0xffffff);

  const traces = PATHS.map((pts, i) => {
    const segs = []; let total = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const a = pts[k], b = pts[k + 1];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const mesh = new THREE.Mesh(geo, colors[i % 2]);
      mesh.rotation.x = -Math.PI / 2; mesh.renderOrder = 3;
      group.add(mesh);
      segs.push({ a, dx: Math.sign(b[0] - a[0]), dz: Math.sign(b[1] - a[1]), len, start: total, mesh });
      total += len;
    }
    const head = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), headMat);
    head.rotation.x = -Math.PI / 2; head.renderOrder = 4;
    group.add(head);
    return { segs, total, head };
  });

  return {
    // p goes from 0 to 1. Each line is drawn up to p of its own length.
    update(p) {
      group.visible = p > 0;
      for (const t of traces) {
        const d = p * t.total;
        let hx = t.segs[0].a[0], hz = t.segs[0].a[1];
        t.segs.forEach((s, k) => {
          const vis = Math.min(Math.max(d - s.start, 0), s.len);
          s.mesh.visible = vis > 0;
          if (vis <= 0) return;
          const ext = k > 0 ? WIDTH / 2 : 0;               // fill the outer corner
          const len = vis + ext, mid = (vis - ext) / 2;
          s.mesh.position.set(s.a[0] + s.dx * mid, Y, s.a[1] + s.dz * mid);
          s.mesh.scale.set(s.dx ? len : WIDTH, s.dz ? len : WIDTH, 1);
          hx = s.a[0] + s.dx * vis; hz = s.a[1] + s.dz * vis;
        });
        t.head.visible = p > 0 && p < 1;
        t.head.position.set(hx, Y + 0.01, hz);
      }
    },
    hide() { group.visible = false; },
  };
}
