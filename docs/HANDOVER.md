# Agent Handover Document — Felipe Sanhueza Celis 3D Interactive CV

**Repository:** `Sanhuezafce/sanhuezafce.github.io` (production branch: `main`, commit baseline: `60eb430`)  
**Live site:** https://sanhuezafce.github.io/  
**Deployment:** Automatic GitHub Pages static deploy of the repository root (`.`) via `.github/workflows/pages.yml` on every push to `main`.  
**Related docs:** `docs/PLAN.md` (roadmap), `docs/AGENTIC_TEMPLATE.md` (fork-to-template guide for third parties), `docs/perf-v3-baseline.json` (saved v3 benchmark JSON).

---

## 1. Mission, Aesthetic Benchmark & Owner Preferences

This is **not** a conventional resume page — it is an interactive 3D Synthwave/Outrun tabletop portfolio built to showcase programming skill, systems judgment, and visual taste.

- **Visual quality benchmark:** Match the Sony PVM broadcast CRT (`src/tv.js`) — recessed bezel, curved glass sheen, vents, tactile hardware controls, grounded contact shadows, coherent matte materials.
- **Palette & lighting (`src/theme.js`):** Deep midnight-indigo surfaces, ice-cyan UI/rim highlights, warm coral/amber key light, hot magenta reserved for focus/energy states.
- **Editorial readability:** The 3D hardcover book (`Education`) and Under-the-Playmat Hobbies board (`Behind the Curtain`) use warm cream paper (`#f4ead7`) and dark ink with scannable bullet cards — never neon text on neon backgrounds.
- **Non-negotiable content & privacy rules:**
  - **Never publish a phone number.** Email stays assembled at runtime via `getContactEmail()` char-codes in `src/cv-data.js` (never raw plaintext in HTML/README/docs).
  - Use **"Master's Degree in Computer Science"** (never "Master of Science").
  - Keep security/privacy notes (HTTPS + WebRTC DTLS on the phone remote) matter-of-fact, not headline claims.
  - Keep the 3D Gallery planetoid lightweight and non-recursive (**never** add recursive `WebGLRenderTarget` passes or call it "meta").
  - Always maintain **bilingual `ES` / `EN`** parity across `src/cv-data.js` and UI labels.
  - Use PRs targeting `main`; **never merge to `main` without Felipe's explicit approval**.

---

## 2. Technologies Involved

Zero-build, static ES-module web application — **no bundler, no framework, no backend server**.

| Layer | Technology / Library | Notes & Location |
|---|---|---|
| **3D Engine** | **Three.js `^0.187.0`** (vendored ES modules) | Served directly from `vendor/three/` via `<script type="importmap">` in `index.html` |
| **Rendering & Look-Dev** | WebGL2, procedural **PMREM** studio IBL, **ACES Filmic** tone mapping, custom **GLSL** shaders | `src/theme.js` (PMREM generated once at startup, baked radial contact shadows, shared procedural roughness maps) + `src/synthwave.js` (half-res Gaussian bloom + vignette/dither composite pass, switchable GPU terrain/grid/antenna equations) |
| **2D/Editorial Textures** | HTML5 **Canvas 2D** → `THREE.CanvasTexture` | High-DPI offscreen canvases for CRT screen, hardcover book spreads, floating diplomas, matte data chips, and Under-the-Playmat hobby board |
| **Audio & Live Synth** | **Web Audio API** (`latencyHint: "playback"`) | `src/synth-audio.js` — buffered MP3 BGM player (`assets/bgm.mp3`), real-time FFT bass extraction driving CRT speaker woofers, and playable polyphonic DJ Synth |
| **Phone Remote (`remote.html`)** | **PeerJS** + **WebRTC DataChannel (DTLS)** + QR generator | Vendored under `vendor/peerjs/` and `vendor/qr/`. Zero backend; random room ID; optional `DeviceOrientationEvent.requestPermission()` only on explicit gyro toggle. Zero camera/mic/location/clipboard permissions |
| **Interactive CRT Apps** | Pure DOM + Canvas 2D overlay (`src/tv-apps.js`) | Playable 2-column **Parsons Problem** (ACM ITiCSE 2024, DOM drag-and-drop with zero extra WebGL cost) and programmable `>_ CLI` terminal (`neofetch`, `plot`, `shader`, `play`, `holo`, `copy`, `open`) |
| **Automated Testing** | **Node.js ESM** + **Playwright (`playwright-core ^1.66.1`)** | `tests/smoke.mjs` (`npm test`) and `tests/perf.mjs` (`npm run perf`) with built-in zero-dep Node HTTP static server |
| **Hosting & CI** | **GitHub Pages** | `.github/workflows/pages.yml` deploys `.` directly. `index.html` and `remote.html` must stay at repo root; all asset paths resolve relative to `index.html` |

---

## 3. Repository & Module Map

```text
.
├── index.html                  # Main 3D portfolio entry point, importmap, HUD, WebGL fallback
├── remote.html                 # RM-B1 handheld WebRTC phone remote page (served at /remote.html)
├── package.json                # npm test (smoke) & npm run perf (deterministic benchmark)
├── src/
│   ├── app.js                  # Scene bootstrap, camera rig, state machine, raycasting, renderActionDock()
│   ├── cv-data.js              # All bilingual CV/portfolio data (PROFILE, CARDS, TV_SLIDES, BOOK_CHAPTERS, CERTIFICATES, GALLERY_ITEMS, BACKSTAGE_ITEMS, TOUR_STEPS)
│   ├── theme.js                # Design tokens, startup PMREM IBL, procedural roughness, baked contact shadows
│   ├── synthwave.js            # GLSL mountain surfaces (fBm/Gabor/Bessel/Chebyshev), grid shaders, bloom + ACES composite
│   ├── tv.js                   # Sony PVM-24 broadcast CRT, woofers, 4 hologram buttons, rear spec plate, QR standby
│   ├── tv-apps.js              # Playable Parsons Problem (2-col DOM) + FelipeOS CRT CLI sandbox
│   ├── decorations.js          # 3D hardcover book (two-sided physical page turn), floating diplomas, Under-the-Playmat workbench & centered Hobbies board
│   ├── models.js               # 9 bespoke low-poly 3D Gallery models (Diorama Planetoid, PlantSat 3U, SUCHAI 1U, Parsons Stack, FinOps Surface, Dimir Signet, Tabletop d20, Synth Guitar, Horror VHS)
│   ├── cards.js                # 5 matte-black data-chip cartridges in symmetric hand arc
│   ├── traces.js               # Randomized branching tabletop circuit traces
│   ├── synth-audio.js          # BGM track player, FFT bass woofer drive, live Web Audio DJ synth
│   ├── remote-host.js          # Desktop WebRTC host + QR pairing
│   ├── remote.js               # Mobile RM-B1 controller (touchpad, gyro, D-pad, DJ synth)
│   └── ascii-portrait.js       # FELIPE_ASCII matrix for CRT standby, CLI neofetch & fallback
├── tests/
│   ├── smoke.mjs               # End-to-end Playwright smoke suite + optional SCREENSHOT_DIR capture
│   └── perf.mjs                # Deterministic 7-scenario performance benchmark & baseline diff tool
├── docs/
│   ├── HANDOVER.md             # This document (agent continuation handover)
│   ├── PLAN.md                 # Living roadmap & open issue tracker
│   ├── AGENTIC_TEMPLATE.md     # Fork-to-template identity stripping guide
│   ├── perf-v3-baseline.json   # Recorded v3 baseline JSON for PERF_BASELINE comparisons
│   └── cv.md                   # Reference CV notes
├── assets/                     # bgm.mp3, portrait-bw.jpg, ascii-portrait.*, evolution-v1..v3.png
├── vendor/                     # Vendored three/, peerjs/, qr/ (zero CDN runtime dependency)
└── scripts/serve.py            # Local static server (http://localhost:8123)
```

---

## 4. Deterministic Performance Test Suite (`tests/perf.mjs`)

`tests/perf.mjs` is the project's deterministic performance reviewer. Use it before and after adding any 3D geometry, shader, canvas texture, or animation loop logic.

### How Determinism Works
- Launches headless Chromium at fixed **1440×900** viewport against a local static server.
- Seeds `Math.random` with a fixed LCG seed (`421337`) via `page.addInitScript` so randomized traces and particle phases are repeatable.
- Instruments `requestAnimationFrame` deltas, `PerformanceObserver("longtask")`, DOM `CSSStyleDeclaration` writes, CRT `CanvasTexture.needsUpdate` uploads, and `renderer.info.render.calls` (WebGL draw calls).
- Steps through **7 fixed scenarios** in order:
  1. `1. idle_hand` — default 5-chip hand & Synthwave diorama
  2. `2. book_education` — zoomed-in 3D hardcover book
  3. `3. tv_programming` — CRT TV on static slide channel
  4. `4. tv_parsons` — CRT TV running interactive Parsons Problem
  5. `5. tv_cli_plot` — CRT TV running animated CLI `plot`
  6. `6. demo_gallery` — right-side 3D Gallery pedestal (9 models)
  7. `7. backstage_hobbies` — Under-the-Playmat camera dive & centered Hobbies board

### Commands

```bash
# Run all 7 deterministic scenarios (default: 90 frames per scenario)
npm run perf

# Save a baseline JSON before your change
PERF_FRAMES=30 PERF_OUT=/tmp/perf-base.json npm run perf

# Compare your branch directly against a saved baseline (or docs/perf-v3-baseline.json)
PERF_FRAMES=30 PERF_BASELINE=docs/perf-v3-baseline.json npm run perf

# Benchmark live production site directly
URL=https://sanhuezafce.github.io npm run perf
```

### Recorded v3 Baseline (`docs/perf-v3-baseline.json`) & Post-PR #40 7-Scenario Run

> **Hardware caveat:** Both tables below were captured on a CPU-only Linux VM running Chromium **SwiftShader** software WebGL (`PERF_FRAMES=30`). Absolute FPS/ms reflect software rasterization, **not** real GPU performance. Use **relative deltas** (`PERF_BASELINE`) and the **structural counters** (`LongTasks`, `StyleWrites`, `CRT Uploads`, `Draw Calls`) as hard gates; run `npm run perf` on a GPU machine for true 60 FPS measurements.

| Scenario | Avg FPS (SwiftShader) | p50 ms | p95 ms | p99 ms | LongTasks | StyleWrites | CRT Uploads | Draw Calls |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `1. idle_hand` | 1.8 | 516.7 | 950.0 | 1133.2 | 0 | 0 | 0 | 1 |
| `2. book_education` | 1.3 | 750.0 | 1683.2 | 2433.2 | 0 | 0 | 0 | 1 |
| `3. tv_programming` | 1.0 | 983.2 | 1966.7 | 2733.3 | 0 | 0 | 0 | 1 |
| `4. tv_parsons` | 0.9 | 1049.9 | 2699.9 | 3249.9 | 0 | 6 | 0 | 1 |
| `5. tv_cli_plot` | 0.8 | 1433.4 | 2716.6 | 3016.5 | 0 | 6 | 29 | 1 |
| `6. demo_gallery` | 3.2 | 283.3 | 700.0 | 816.6 | 0 | 0 | 0 | 1 |
| `7. backstage_hobbies` | 4.5 | 183.3 | 516.7 | 633.3 | 0 | 0 | 0 | 1 |

*(Note: `docs/perf-v3-baseline.json` holds scenarios 1–6 from v3 before `7. backstage_hobbies` was added in PR #40. Refresh `docs/perf-v3-baseline.json` when establishing a new 7-scenario baseline.)*

### Hard Performance Guardrails (Do Not Regress)
- **`longTasks`:** Must remain `0` on steady-state scenes (stalls cause Web Audio BGM stutter).
- **`domStyleWrites`:** `0` on idle/static views (`1`, `2`, `3`, `6`, `7`) — cache DOM values before mutating `element.style`.
- **`crtUploads`:** `0` on static CRT channels; upload `CanvasTexture` only when an animated CRT app (`plot`, standby) or user interaction mutates pixels.
- **`p95Ms`:** No > +10% regression vs. baseline on the same machine.
- **Render architecture:** Never add realtime shadow maps, per-frame PMREM regeneration, extra post-processing passes, or recursive `WebGLRenderTarget` renders. Use baked radial contact shadows and shared procedural roughness maps from `src/theme.js`.
- **New heavy views/features:** Always append a new `measureScenario(...)` in `tests/perf.mjs` and report the baseline delta in your PR.

---

## 5. End-to-End Smoke Tests & Local Preview

```bash
# Local preview server (http://localhost:8123)
python3 scripts/serve.py

# Syntax check edited modules
node --check src/app.js src/decorations.js src/models.js src/cv-data.js

# Full Playwright E2E smoke suite (checks zero console/page errors, all 5 chips, views, cycling, CRT apps, gallery, backstage)
npm test

# Capture visual inspection screenshots during smoke run
SCREENSHOT_DIR=/tmp/cv-shots npm test
```

*(If `node` is not on the default shell `PATH`, load NVM first: `export PATH="$HOME/.nvm/versions/node/$(ls $HOME/.nvm/versions/node | tail -n 1)/bin:$PATH"`.)*

---

## 6. Current Shipped State (`main` @ `60eb430`)

- **5-chip symmetric hand:** `Programming` (CRT TV), `Education` (5-chapter hardcover book), `Certificates` (floating diplomas with degrees → divider → AWS Solutions Architect + ACM ITiCSE), `Demo` (9-model 3D Gallery), and `Behind the Curtain` (Under-the-Playmat Hobbies).
- **Under-the-Playmat Hobbies (`Behind the Curtain`, #34 / PR #40):** Smooth camera dive underneath `y = 0` to a warm tungsten-lit maker's workbench with glowing underside playmat code canopy and a full-focus centered editorial board (`10.6 × 6.1`) covering **Tabletop Games**, **Playing Music**, **Magic: The Gathering (House Dimir `{U/B}`)**, and **Horror Movies**.
- **9-Model 3D Gallery with bidirectional hobby cross-links:** Diorama Planetoid, PlantSat 3U, SUCHAI 1U, 3D Parsons Stack, FinOps Surface, Dimir `{U/B}` Signet, Tabletop d20, Synth Guitar, and Horror VHS — every hobby card links directly to its 3D build in the Gallery and back.
- **Sony PVM-24 CRT + Interactive Demos:** `CH 01` (`Frust ↗`), playable 2-column Parsons Problem, `>_ CLI` (`copy`/`open` targets including `frust`, `linkedin`, `source`, `email`), pulsing music-reactive speaker woofers, rear spec sticker, and QR-paired RM-B1 phone remote with live DJ Synth.
- **HUD & Onboarding:** Bottom-right `#hint` pill beside the chips (clear of the CRT antenna wave), clickable math formula chip (`↻ Click to switch`), skippable 5-step tourist guide, and unified `renderActionDock()` bottom bar across all focused views.

---

## 7. Roadmap & Open GitHub Issues

All open backlog items on `Sanhuezafce/sanhuezafce.github.io`:

| Priority / Phase | Issue | Title & Scope |
|---|---|---|
| **Next — Personal Content & UX** | [#7](https://github.com/Sanhuezafce/sanhuezafce.github.io/issues/7) | **Add personal hobby photos:** Drop real photos into `assets/hobbies/*.jpg` and set `photo` paths on `BACKSTAGE_ITEMS` in `src/cv-data.js` (currently `photo: null` with clean procedural Polaroid fallback plates so zero 404s occur). |
| **Next — Personal Content & UX** | [#32](https://github.com/Sanhuezafce/sanhuezafce.github.io/issues/32) | **Part 2: Make TV ↔ Phone Remote relationship immediately intuitive:** Clarify visually how scanning the CRT QR controls the 3D scene & DJ Synth from a phone. |
| **Next — Personal Content & UX** | [#27](https://github.com/Sanhuezafce/sanhuezafce.github.io/issues/27) | **One-click Recruiter / Printable `CV.pdf` TL;DR view:** Subtle top-bar button opening a clean, scannable 1-page printable/downloadable resume for hiring managers. |
| **Next — Audio & Tactile Polish** | [#26](https://github.com/Sanhuezafce/sanhuezafce.github.io/issues/26) | **Curated BGM MP3 tracks:** Add more `.mp3` tracks in `assets/` and register them in `BGM_TRACKS` (`src/synth-audio.js`). |
| **Next — Audio & Tactile Polish** | [#28](https://github.com/Sanhuezafce/sanhuezafce.github.io/issues/28) | **Tactile synthesized Web Audio UI SFX:** Subtle procedural mechanical clicks (chip lock, TV knob tick, page turn, CRT degauss thump) tied to the mute toggle. |
| **Later — Deeper Engineering** | [#29](https://github.com/Sanhuezafce/sanhuezafce.github.io/issues/29) | **Custom `.glb` 3D showcase models:** Optional `GLTFLoader` pipeline for high-detail satellite or personal 3D assets on the gallery pedestal. |
| **Later — Deeper Engineering** | [#30](https://github.com/Sanhuezafce/sanhuezafce.github.io/issues/30) | **Multi-level Parsons challenges & shareable CRT CLI URL scripts:** Additional CS1/CS2 Parsons problems and `?cmd=...` URL execution. |
| **Later — CI & Reliability** | [#31](https://github.com/Sanhuezafce/sanhuezafce.github.io/issues/31) | **Automated `npm run perf` performance budget gate in CI:** Run `tests/perf.mjs` in GitHub Actions against `docs/perf-v3-baseline.json` (updated to all 7 scenarios) to block regressions automatically. |

---

## 8. Quick Checklist for the Incoming Agent

1. Read `docs/HANDOVER.md` (this file) and `src/cv-data.js` before editing.
2. Route any new focused-view bottom bar UI through `renderActionDock()` in `src/app.js` — never mutate `#action-bar` ad hoc.
3. Keep `tests/smoke.mjs` green (`npm test`) and inspect screenshots (`SCREENSHOT_DIR=/tmp/shots npm test`) for any visual or camera change (including narrow/short viewports).
4. Run `PERF_FRAMES=30 PERF_BASELINE=docs/perf-v3-baseline.json npm run perf` whenever touching 3D geometry, shaders, textures, or the rAF loop.
5. Open focused PRs to `main` and wait for Felipe's explicit approval before merging.
