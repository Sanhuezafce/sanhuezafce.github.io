// Crisp Synthwave / Outrun visual kit:
// - Refined native-resolution Gaussian bloom (crisp neon glow, zero wash-out)
// - Outrun backdrop: segmented sunset sun, GPU math-driven scrolling wireframe mountains,
//   anti-aliased scrolling magenta perspective grid, starfield
// - Helper to add crisp glowing neon edge wireframes to 3D meshes
import * as THREE from "three";

export const TERRAIN_FORMULAS = [
  {
    id: "harmonic",
    name: { es: "fBm Armónico", en: "Harmonic fBm" },
    eq: "y(x,z,t) = A(x)·(Σ 2⁻ᵏ|sin(ωₖx+φₖz')cos(ψₖz'−ωₖx)|)^1.25",
  },
  {
    id: "gabor",
    name: { es: "Ondículas Gabor", en: "Gabor Wavelets" },
    eq: "y(x,z,t) = A(x)·Σ cos²(kₓx+k_z z')·exp(−α·sin²(0.08z'))",
  },
  {
    id: "bessel",
    name: { es: "Interferencia Bessel", en: "Bessel Interference" },
    eq: "y(x,z,t) = A(x)·|J₀(r₁) + J₀(r₂)|  (z' = z + vt)",
  },
  {
    id: "chebyshev",
    name: { es: "Picos Chebyshev", en: "Chebyshev Peaks" },
    eq: "y(x,z,t) = A(x)·|T₃(sin 0.16x)·T₂(cos 0.13z')| + ½|sin(0.3z')|",
  },
];

export const GRID_FORMULAS = [
  { id: "lattice",    name: { es: "Retícula Perspectiva", en: "Perspective Lattice" } },
  { id: "gravity",    name: { es: "Pozo Gravitacional",   en: "Gravity Well Metric" } },
  { id: "hyperbolic", name: { es: "Malla Hiperbólica",    en: "Hyperbolic Warp Grid" } },
];

export const ATTRACTOR_FORMULAS = [
  { id: "lorenz", name: { es: "Atractor de Lorenz",      en: "Lorenz Strange Attractor" } },
  { id: "torus",  name: { es: "Nudo Tórico (3,5)",       en: "Parametric (3,5) Torus Knot" } },
  { id: "rose",   name: { es: "Rosa Esférica de Maurer", en: "Spherical Maurer Rose" } },
];

export function addNeonEdges(mesh, color = 0x01cdfe, opacity = 0.9, thresholdAngle = 22) {
  const edges = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle);
  const mat = new THREE.LineBasicMaterial({
    color,
    transparent: opacity < 1,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const lines = new THREE.LineSegments(edges, mat);
  lines.scale.setScalar(1.003);
  mesh.add(lines);
  return lines;
}

const SCROLL_SPEED = 2.2;

// Shared GLSL terrain height function so solid fill and cyan wireframe stay locked together on the GPU
const TERRAIN_GLSL = `
  uniform float uTime;
  uniform float uMode;
  uniform float uSide;
  uniform float uWidth;

  float cheb2(float x) { return 2.0 * x * x - 1.0; }
  float cheb3(float x) { return 4.0 * x * x * x - 3.0 * x; }

  float terrainHeight(vec2 localXZ) {
    // u = 0 at inner corridor edge, 1 at outer mountain peak
    float u = uSide < 0.0 ? (uWidth * 0.5 - localXZ.x) / uWidth : (localXZ.x + uWidth * 0.5) / uWidth;
    float env = pow(max(u - 0.04, 0.0), 1.32);
    float zTaper = 1.0 - max(0.0, (-localXZ.y - 24.0) / 14.0) * 0.5;
    float x = localXZ.x * 0.19;
    float z = (localXZ.y + uTime * ${SCROLL_SPEED.toFixed(2)}) * 0.19;

    float h = 0.0;
    if (uMode < 0.5) {
      // 0: Ridged 4-octave Harmonic fBm
      float s = 0.0;
      s += 1.000 * abs(sin(x * 1.15 + z * 0.85) * cos(z * 1.05 - x * 0.95));
      s += 0.500 * abs(sin(x * 2.30 - z * 1.90 + 1.2) * cos(z * 2.10 + x * 1.70));
      s += 0.250 * abs(sin(x * 4.40 + z * 3.70 + 2.4));
      s += 0.125 * abs(cos(x * 7.80 - z * 6.20));
      h = pow(s, 1.25) * 16.5;
    } else if (uMode < 1.5) {
      // 1: 2D Gabor Wavelet Packets (explicit squaring avoids undefined GLSL pow(neg, 2.0))
      float c1 = cos(x * 1.9 + z * 1.4);
      float s1 = sin(z * 0.35);
      float c2 = cos(x * 2.7 - z * 2.1 + 0.8);
      float s2 = sin(x * 0.5 + z * 0.25);
      float w1 = (c1 * c1) * exp(-1.6 * (s1 * s1));
      float w2 = (c2 * c2) * exp(-1.2 * (s2 * s2));
      float w3 = 0.35 * abs(sin(x * 4.1 + z * 3.3));
      h = (w1 * 12.5 + w2 * 9.5 + w3 * 4.5);
    } else if (uMode < 2.5) {
      // 2: Bessel-like Radial Interference (J0 approximation: cos(r - pi/4)/sqrt(1 + 0.35r))
      vec2 p = vec2(x, mod(z + 6.0, 12.0) - 6.0);
      float r1 = length(p - vec2(1.4 * uSide, -1.5)) * 2.2;
      float r2 = length(p - vec2(-0.8 * uSide, 2.2)) * 2.4;
      float j1 = cos(r1 - 0.785) / sqrt(1.0 + 0.25 * r1);
      float j2 = cos(r2 - 0.785) / sqrt(1.0 + 0.25 * r2);
      float ridge = 0.35 * abs(sin(x * 2.2 + z * 1.6));
      h = (abs(j1 + j2) * 13.5 + ridge * 6.0);
    } else {
      // 3: Standing Chebyshev Polynomial Peaks
      float t3 = cheb3(sin(x * 0.95));
      float t2 = cheb2(cos(z * 0.85));
      float harmonic = 0.5 * abs(sin(z * 1.8 - x * 1.1));
      h = (abs(t3 * t2) * 15.0 + harmonic * 7.0);
    }
    return max(0.0, env * zTaper * (3.2 + h));
  }
`;

// ---------- Outrun Backdrop (Sun, GPU Math Mountains, Laser Grid, Stars) ----------
export function createOutrunBackdrop(scene) {
  const group = new THREE.Group();
  scene.add(group);

  let leftMode = 0, rightMode = 0, gridMode = 0, attractorMode = 0;
  const sideUniforms = { left: null, right: null };
  const sharedUniforms = [];

  // 1. Segmented Outrun Sunset Sun (crisp orange-coral-magenta with horizontal dark cutouts)
  const sunMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);

        float halo = exp(-max(r - 0.56, 0.0) * 6.5) * 0.32;
        vec3 haloCol = mix(vec3(0.95, 0.08, 0.58), vec3(1.0, 0.42, 0.10), clamp(p.y * 0.7 + 0.5, 0.0, 1.0));

        float disc = 1.0 - smoothstep(0.56, 0.574, r);
        float t = clamp((p.y + 0.57) / 1.14, 0.0, 1.0);
        vec3 bot = vec3(0.78, 0.03, 0.44);
        vec3 mid = vec3(0.94, 0.14, 0.24);
        vec3 top = vec3(0.98, 0.48, 0.04);
        vec3 sunCol = t < 0.48 ? mix(bot, mid, t / 0.48) : mix(mid, top, (t - 0.48) / 0.52);

        float stripeMask = 1.0;
        if (p.y < 0.16 && p.y > -0.58) {
          float yNorm = (0.16 - p.y) / 0.74;
          float phase = fract(yNorm * 7.0 - uTime * 0.05);
          float gapWidth = mix(0.10, 0.48, yNorm);
          stripeMask = smoothstep(gapWidth - 0.02, gapWidth + 0.02, phase);
        }

        float discAlpha = disc * stripeMask;
        vec3 col = haloCol * halo * (1.0 - discAlpha * 0.65) + sunCol * discAlpha;
        float alpha = clamp(halo + discAlpha, 0.0, 1.0);
        if (alpha < 0.005) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(58, 58), sunMat);
  sun.position.set(0, 17.8, -58);
  sun.renderOrder = -2;
  group.add(sun);

  // Subtle horizon magenta mist band
  const horizonMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: `
      varying vec2 vUv;
      void main() {
        float y = abs(vUv.y - 0.5) * 2.0;
        float glow = exp(-y * 4.8) * 0.28;
        float xFade = 1.0 - smoothstep(0.55, 1.0, abs(vUv.x - 0.5) * 2.0);
        gl_FragColor = vec4(vec3(0.95, 0.06, 0.72) * glow * xFade, glow * xFade);
      }
    `,
  });
  const horizon = new THREE.Mesh(new THREE.PlaneGeometry(140, 18), horizonMat);
  horizon.position.set(0, 3.2, -57);
  horizon.renderOrder = -3;
  group.add(horizon);

  // 2. Crisp Glowing Hot-Magenta Perspective Synthwave Grid (3 switchable GPU equations)
  const gridMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    uniforms: { uTime: { value: 0 }, uGridMode: { value: 0 } },
    vertexShader: `
      varying vec3 vWorld;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uGridMode;
      varying vec3 vWorld;
      void main() {
        vec2 coord = vec2(vWorld.x / 2.6, (vWorld.z + uTime * ${SCROLL_SPEED.toFixed(2)}) / 2.6);
        if (uGridMode > 0.5 && uGridMode < 1.5) {
          vec2 c = vec2(vWorld.x, vWorld.z + 32.0);
          float r = length(c) + 0.001;
          float ripple = 0.72 * sin(r * 0.42 - uTime * 2.8) / (1.0 + 0.06 * r);
          coord += (c / r) * ripple;
        } else if (uGridMode >= 1.5) {
          float zNorm = clamp((vWorld.z + 32.0) * 0.032, -1.5, 1.5);
          coord.x *= 0.85 + 0.28 * cosh(zNorm);
          coord.y += 0.52 * sin(vWorld.x * 0.24 - uTime * 2.1);
        }
        vec2 grid = abs(fract(coord - 0.5) - 0.5);
        vec2 fw = max(fwidth(coord), vec2(0.002));
        vec2 aa = grid / fw;
        float line = 1.0 - min(min(aa.x, aa.y), 1.0);

        float distToLine = min(grid.x, grid.y);
        float halo = exp(-distToLine * 22.0) * 0.34;

        float distZ = clamp((-vWorld.z - 2.0) / 60.0, 0.0, 1.0);
        float horizonFade = 1.0 - smoothstep(0.68, 1.0, distZ);
        float sideFade = 1.0 - smoothstep(32.0, 62.0, abs(vWorld.x));
        float fade = horizonFade * sideFade;

        vec3 base = vec3(0.002, 0.001, 0.018);
        vec3 coreCol = uGridMode < 0.5 ? vec3(0.92, 0.06, 0.78)
          : uGridMode < 1.5 ? vec3(0.04, 0.85, 0.98)
          : vec3(0.65, 0.18, 1.0);
        vec3 haloCol = coreCol * 0.55;
        vec3 col = base + (coreCol * line + haloCol * halo) * fade;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const gridFloor = new THREE.Mesh(new THREE.PlaneGeometry(140, 110), gridMat);
  gridFloor.rotation.x = -Math.PI / 2;
  gridFloor.position.set(0, -1.65, -26);
  group.add(gridFloor);

  // 3. GPU Math-Driven Moving Low-Poly Wireframe Mountains
  function buildMathMountainRange(side) {
    const segX = 20, segZ = 30;
    const width = 44, depth = 74;
    const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
    geo.rotateX(-Math.PI / 2);

    const uniforms = {
      uTime: { value: 0 },
      uMode: { value: 0 },
      uSide: { value: side },
      uWidth: { value: width },
    };
    sideUniforms[side < 0 ? "left" : "right"] = uniforms;
    sharedUniforms.push(uniforms);

    const fillMat = new THREE.ShaderMaterial({
      uniforms,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
      vertexShader: `
        ${TERRAIN_GLSL}
        varying float vH;
        void main() {
          vec3 p = position;
          p.y = terrainHeight(p.xz);
          vH = p.y;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        varying float vH;
        void main() {
          float peak = clamp(vH / 20.0, 0.0, 1.0);
          vec3 col = mix(vec3(0.0012, 0.0035, 0.022), vec3(0.003, 0.011, 0.058), peak);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    // Build crisp quad-grid LineSegments using exact same vertex positions
    const pos = geo.attributes.position;
    const gridPos = [];
    const stride = segX + 1;
    const pushEdge = (a, b) => {
      gridPos.push(pos.getX(a), 0, pos.getZ(a), pos.getX(b), 0, pos.getZ(b));
    };
    for (let iz = 0; iz <= segZ; iz++) {
      for (let ix = 0; ix <= segX; ix++) {
        const idx = iz * stride + ix;
        if (ix < segX) pushEdge(idx, idx + 1);
        if (iz < segZ) pushEdge(idx, idx + stride);
      }
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(gridPos, 3));

    const lineMat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        ${TERRAIN_GLSL}
        varying float vH;
        varying float vZ;
        void main() {
          vec3 p = position;
          p.y = terrainHeight(p.xz);
          vH = p.y;
          vZ = p.z;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        varying float vH;
        varying float vZ;
        void main() {
          float peak = clamp(vH / 16.0, 0.0, 1.0);
          float farFade = 1.0 - smoothstep(20.0, 37.0, -vZ);
          vec3 low = vec3(0.0, 0.16, 0.88);
          vec3 high = vec3(0.0, 0.78, 1.0);
          vec3 col = mix(low, high, peak);
          gl_FragColor = vec4(col, (0.62 + 0.38 * peak) * farFade);
        }
      `,
    });

    const mGroup = new THREE.Group();
    mGroup.add(new THREE.Mesh(geo, fillMat));
    mGroup.add(new THREE.LineSegments(lineGeo, lineMat));
    mGroup.position.set(side * 31.5, -1.65, -27);
    return mGroup;
  }
  group.add(buildMathMountainRange(-1));
  group.add(buildMathMountainRange(1));

  // 4. Crisp Starfield in the deep night sky
  const starCount = 260;
  const starPos = new Float32Array(starCount * 3);
  const starCol = new Float32Array(starCount * 3);
  const palette = [
    new THREE.Color(0xffffff),
    new THREE.Color(0x01cdfe),
    new THREE.Color(0xff71ce),
    new THREE.Color(0xfffb96),
  ];
  let seed = 42;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (rnd() - 0.5) * 140;
    starPos[i * 3 + 1] = 7 + rnd() * 44;
    starPos[i * 3 + 2] = -46 - rnd() * 24;
    const c = palette[Math.floor(rnd() * palette.length)];
    starCol[i * 3] = c.r; starCol[i * 3 + 1] = c.g; starCol[i * 3 + 2] = c.b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute("color", new THREE.BufferAttribute(starCol, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ size: 0.34, vertexColors: true, transparent: true, opacity: 0.8, fog: false })
  );
  group.add(stars);

  // 5. Hidden Rear Diorama Parametric Attractor Sculpture (behind the TV & horizon, visible on the back tour!)
  const ATTR_N = 520;
  const attrGroup = new THREE.Group();
  attrGroup.position.set(0, 6.2, -31);
  const attrPositions = new Float32Array(ATTR_N * 3);
  const attrColors = new Float32Array(ATTR_N * 3);
  const attrGeo = new THREE.BufferGeometry();
  attrGeo.setAttribute("position", new THREE.BufferAttribute(attrPositions, 3));
  attrGeo.setAttribute("color", new THREE.BufferAttribute(attrColors, 3));
  const attrLine = new THREE.Line(
    attrGeo,
    new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.95 })
  );
  const attrPoints = new THREE.Points(
    attrGeo,
    new THREE.PointsMaterial({ size: 0.22, vertexColors: true, transparent: true, opacity: 0.9 })
  );
  attrGroup.add(attrLine, attrPoints);
  group.add(attrGroup);

  const lorenzPts = new Float32Array(ATTR_N * 3);
  {
    let lx = 0.1, ly = 0.0, lz = 0.0;
    const sigma = 10, rho = 28, beta = 8 / 3, dt = 0.0085;
    for (let i = 0; i < 400; i++) {
      lx += sigma * (ly - lx) * dt;
      ly += (lx * (rho - lz) - ly) * dt;
      lz += (lx * ly - beta * lz) * dt;
    }
    for (let i = 0; i < ATTR_N; i++) {
      const dx = sigma * (ly - lx), dy = lx * (rho - lz) - ly, dz = lx * ly - beta * lz;
      lx += dx * dt; ly += dy * dt; lz += dz * dt;
      lorenzPts[i * 3] = lx * 0.22;
      lorenzPts[i * 3 + 1] = (lz - 25) * 0.22;
      lorenzPts[i * 3 + 2] = ly * 0.22;
    }
  }

  const cCyan = new THREE.Color(0x00f5ff);
  const cPink = new THREE.Color(0xff3fd8);
  const cMint = new THREE.Color(0x05ffa1);
  const cTmp = new THREE.Color();

  function updateAttractor(now) {
    const pos = attrGeo.attributes.position;
    const col = attrGeo.attributes.color;
    for (let i = 0; i < ATTR_N; i++) {
      const u = i / (ATTR_N - 1);
      let x = 0, y = 0, z = 0;
      if (attractorMode === 0) {
        const idx = (i + Math.floor(now * 28)) % ATTR_N;
        x = lorenzPts[idx * 3];
        y = lorenzPts[idx * 3 + 1];
        z = lorenzPts[idx * 3 + 2];
      } else if (attractorMode === 1) {
        const th = u * Math.PI * 2 + now * 0.35;
        const p = 3, q = 5;
        const R = 3.2, r = 1.25 + 0.25 * Math.sin(now * 1.4);
        const rr = R + r * Math.cos(q * th);
        x = rr * Math.cos(p * th);
        y = r * Math.sin(q * th) * 1.6;
        z = rr * Math.sin(p * th);
      } else {
        const th = u * Math.PI * 4;
        const k = 5;
        const rho = 4.2 * Math.cos(k * th + now * 0.7);
        const phi = 0.7 * Math.sin(3 * th - now * 0.5);
        x = rho * Math.cos(th) * Math.cos(phi);
        y = 3.4 * Math.sin(phi) + 0.8 * Math.sin(k * th);
        z = rho * Math.sin(th) * Math.cos(phi);
      }
      pos.setXYZ(i, x, y, z);
      const pulse = 0.5 + 0.5 * Math.sin(u * Math.PI * 6 - now * 3.5);
      cTmp.copy(attractorMode === 2 ? cMint : cCyan).lerp(cPink, pulse);
      col.setXYZ(i, cTmp.r, cTmp.g, cTmp.b);
    }
    pos.needsUpdate = true;
    col.needsUpdate = true;
    attrGroup.rotation.y = now * 0.32;
    attrGroup.rotation.x = Math.sin(now * 0.4) * 0.22;
  }

  function setSideFormula(side, idx) {
    const next = ((idx % TERRAIN_FORMULAS.length) + TERRAIN_FORMULAS.length) % TERRAIN_FORMULAS.length;
    if (side === "left") {
      leftMode = next;
      if (sideUniforms.left) sideUniforms.left.uMode.value = next;
    } else {
      rightMode = next;
      if (sideUniforms.right) sideUniforms.right.uMode.value = next;
    }
    return TERRAIN_FORMULAS[next];
  }

  function setFormula(idx) {
    setSideFormula("left", idx);
    return setSideFormula("right", idx);
  }

  function setGridFormula(idx) {
    gridMode = ((idx % GRID_FORMULAS.length) + GRID_FORMULAS.length) % GRID_FORMULAS.length;
    gridMat.uniforms.uGridMode.value = gridMode;
    return GRID_FORMULAS[gridMode];
  }

  function setAttractorFormula(idx) {
    attractorMode = ((idx % ATTRACTOR_FORMULAS.length) + ATTRACTOR_FORMULAS.length) % ATTRACTOR_FORMULAS.length;
    return ATTRACTOR_FORMULAS[attractorMode];
  }

  return {
    group,
    getFormula: () => TERRAIN_FORMULAS[rightMode],
    getSideFormula: (side) => TERRAIN_FORMULAS[side === "left" ? leftMode : rightMode],
    setSideFormula,
    cycleSideFormula: (side) => setSideFormula(side, (side === "left" ? leftMode : rightMode) + 1),
    setFormula,
    cycleFormula: () => setFormula(rightMode + 1),
    getGridFormula: () => GRID_FORMULAS[gridMode],
    setGridFormula,
    cycleGridFormula: () => setGridFormula(gridMode + 1),
    getAttractorFormula: () => ATTRACTOR_FORMULAS[attractorMode],
    setAttractorFormula,
    cycleAttractorFormula: () => setAttractorFormula(attractorMode + 1),
    resetAllFormulas() {
      setFormula(0);
      setGridFormula(0);
      setAttractorFormula(0);
    },
    update(now) {
      sunMat.uniforms.uTime.value = now;
      gridMat.uniforms.uTime.value = now;
      sharedUniforms.forEach((u) => { u.uTime.value = now; });
      updateAttractor(now);
    },
  };
}

// ---------- Refined Native-Resolution Gaussian Bloom Pipeline ----------
export function createBloomPipeline(renderer, scene, camera) {
  let enabled = true;

  const mkRT = (w, h, samples = 0) => new THREE.WebGLRenderTarget(w, h, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    samples,
  });

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let fullW = Math.max(1, Math.floor(window.innerWidth * dpr));
  let fullH = Math.max(1, Math.floor(window.innerHeight * dpr));
  let bloomW = Math.max(1, Math.floor(fullW / 4));
  let bloomH = Math.max(1, Math.floor(fullH / 4));

  const maxSamples = Math.min(4, renderer.capabilities.maxSamples || 0);
  let sceneRT = mkRT(fullW, fullH, maxSamples);
  let bloomA = mkRT(bloomW, bloomH, 0);
  let bloomB = mkRT(bloomW, bloomH, 0);

  const quadGeo = new THREE.PlaneGeometry(2, 2);
  const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const vtx = `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
  `;

  // Tight neon-only bright extract (high threshold + strong saturation preference keeps cards & text razor crisp)
  const brightMat = new THREE.ShaderMaterial({
    uniforms: { tDiffuse: { value: null }, uThreshold: { value: 0.78 } },
    vertexShader: vtx,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform float uThreshold;
      varying vec2 vUv;
      void main() {
        vec3 c = texture2D(tDiffuse, vUv).rgb;
        float maxC = max(c.r, max(c.g, c.b));
        float minC = min(c.r, min(c.g, c.b));
        float sat = maxC > 0.001 ? (maxC - minC) / maxC : 0.0;
        float energy = maxC * (0.3 + 0.85 * sat);
        float soft = smoothstep(uThreshold - 0.10, uThreshold + 0.22, energy);
        gl_FragColor = vec4(c * soft, 1.0);
      }
    `,
    depthTest: false, depthWrite: false,
  });

  // 9-tap separable Gaussian blur
  const blurMat = new THREE.ShaderMaterial({
    uniforms: { tDiffuse: { value: null }, uDir: { value: new THREE.Vector2(1, 0) } },
    vertexShader: vtx,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform vec2 uDir;
      varying vec2 vUv;
      void main() {
        vec3 sum = texture2D(tDiffuse, vUv).rgb * 0.227027;
        sum += texture2D(tDiffuse, vUv + uDir * 1.384615).rgb * 0.316216;
        sum += texture2D(tDiffuse, vUv - uDir * 1.384615).rgb * 0.316216;
        sum += texture2D(tDiffuse, vUv + uDir * 3.230769).rgb * 0.070270;
        sum += texture2D(tDiffuse, vUv - uDir * 3.230769).rgb * 0.070270;
        gl_FragColor = vec4(sum, 1.0);
      }
    `,
    depthTest: false, depthWrite: false,
  });

  // Refined additive composite (crisp neon glow, zero milky haze)
  const compMat = new THREE.ShaderMaterial({
    uniforms: {
      tScene: { value: null },
      tBloom: { value: null },
      uStrength: { value: 0.34 },
    },
    vertexShader: vtx,
    fragmentShader: `
      uniform sampler2D tScene;
      uniform sampler2D tBloom;
      uniform float uStrength;
      varying vec2 vUv;
      void main() {
        vec3 base = texture2D(tScene, vUv).rgb;
        vec3 bloom = texture2D(tBloom, vUv).rgb;
        vec3 col = base + bloom * uStrength;
        col = col / (vec3(1.0) + max(col - vec3(0.96), vec3(0.0)) * 0.3);
        col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    depthTest: false, depthWrite: false,
  });

  const makePass = (mat) => {
    const s = new THREE.Scene();
    s.add(new THREE.Mesh(quadGeo, mat));
    return s;
  };
  const brightScene = makePass(brightMat);
  const blurScene = makePass(blurMat);
  const compScene = makePass(compMat);

  function resize(w, h) {
    const curDpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(curDpr);
    renderer.setSize(w, h, false);
    fullW = Math.max(1, Math.floor(w * curDpr));
    fullH = Math.max(1, Math.floor(h * curDpr));
    bloomW = Math.max(1, Math.floor(fullW / 4));
    bloomH = Math.max(1, Math.floor(fullH / 4));
    sceneRT.setSize(fullW, fullH);
    bloomA.setSize(bloomW, bloomH);
    bloomB.setSize(bloomW, bloomH);
  }

  function render() {
    if (!enabled) {
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
      return;
    }

    renderer.setRenderTarget(sceneRT);
    renderer.render(scene, camera);

    brightMat.uniforms.tDiffuse.value = sceneRT.texture;
    renderer.setRenderTarget(bloomA);
    renderer.render(brightScene, orthoCam);

    // Tight two-pass blur for crisp, well-defined neon halos
    for (let pass = 0; pass < 2; pass++) {
      const spread = pass === 0 ? 0.75 : 1.35;
      blurMat.uniforms.tDiffuse.value = bloomA.texture;
      blurMat.uniforms.uDir.value.set(spread / bloomW, 0);
      renderer.setRenderTarget(bloomB);
      renderer.render(blurScene, orthoCam);

      blurMat.uniforms.tDiffuse.value = bloomB.texture;
      blurMat.uniforms.uDir.value.set(0, spread / bloomH);
      renderer.setRenderTarget(bloomA);
      renderer.render(blurScene, orthoCam);
    }

    compMat.uniforms.tScene.value = sceneRT.texture;
    compMat.uniforms.tBloom.value = bloomA.texture;
    renderer.setRenderTarget(null);
    renderer.render(compScene, orthoCam);
  }

  return {
    render,
    resize,
    setEnabled(flag) { enabled = !!flag; },
    isEnabled() { return enabled; },
  };
}
