# Agentic Fork-to-Template Guide

Use this document as context for an AI coding agent (Devin, Claude Code, Cursor, Codex, etc.) or a human contributor who forks this repository and wants to strip all personal identity and repurpose the 3D Synthwave diorama into their own interactive portfolio.

> **Attribution:** If you fork this project and use it for your own portfolio, please include a brief credit linking back to **Felipe Sanhueza Celis** ([Sanhuezafce/sanhuezafce.github.io](https://github.com/Sanhuezafce/sanhuezafce.github.io)) somewhere in your `README.md` or site footer/about notes.

## 1. Engine vs. Personal Content Boundary

The project is a zero-build static ES-module site (Three.js vendored under `vendor/`). Nearly all 3D rendering, audio, shaders, camera rigs, and phone-remote plumbing are person-agnostic:

- **Reusable Engine (keep as-is unless customizing visuals/UX):**
  - `src/app.js` — scene bootstrap, view state machine, camera rig, raycasting, input routing, and shared `renderActionDock()` bar
  - `src/theme.js` — 3-tier design tokens, procedural PMREM studio IBL, micro-roughness grain, and baked contact shadows
  - `src/synthwave.js` — switchable GLSL terrain/grid shaders, sunset horizon clipping, and half-res Gaussian bloom + ACES Filmic pass
  - `src/cards.js`, `src/traces.js` — matte data-chip cartridges and randomized tabletop circuit traces
  - `src/synth-audio.js` — buffered BGM player, live Web Audio DJ synth, and bass FFT woofer reactivity
  - `src/remote-host.js`, `src/remote.js` — zero-backend QR-paired WebRTC phone remote
- **Personalization Layer (replace or strip when templating):**
  - See the complete checklist in Section 2.

## 2. Exact Personal-Content Touchpoints to Strip / Replace

| File | Personal Data Currently Present | Template Replacement |
|---|---|---|
| `src/cv-data.js` | `PROFILE` (name, headlines), `UI.es`/`UI.en` `pageTitle`, `TOUR_STEPS` title, `CERTIFICATES` (AWS Credly, ACM ITiCSE, degrees), `TV_SLIDES`, `BOOK_CHAPTERS`, `CARDS` manifests, `GALLERY_ITEMS`, `getContactEmail()` char-code array, and external links (`frust.co`, LinkedIn, GitHub, Credly, ACM) | Replace with generic placeholder data (`Your Name`, placeholder roles, degrees, links, and char-code email) or the fork owner's CV |
| `assets/portrait-bw.jpg` | Owner's black-and-white portrait photo displayed on the Profile book spread | Replace with the new owner's B&W portrait (or a neutral placeholder image) |
| `src/ascii-portrait.js` | `FELIPE_ASCII` character matrix used on the CRT standby screen, CLI `neofetch`, and book fallback | Rename export (e.g. `PORTRAIT_ASCII`) and replace with a neutral geometric avatar or the new owner's ASCII portrait |
| `src/decorations.js` | Imports `FELIPE_ASCII`; hardcodes `FIG. 01 · FELIPE SANHUEZA CELIS — SANTIAGO, CL`, portrait credential subtitle (`Master's in Computer Science · AWS Solutions Architect`), and Contact book plate links (`github.com/sanhuezafce`, `linkedin.com/in/sanhuezafce`) | Read caption/links from `src/cv-data.js` or replace with template placeholders |
| `src/tv.js` | Imports `FELIPE_ASCII`; rear CRT spec plate (`MODEL PVM-24 // FELIPE SANHUEZA`, LinkedIn URL, GitHub repo URL) | Update rear spec plate strings to the fork owner's name, LinkedIn, and repository URL |
| `src/tv-apps.js` | Imports `FELIPE_ASCII`; CLI banner (`FelipeOS v3.0`), `whoami`, `cat thesis.bib`, `neofetch` metadata, `copy` targets (`linkedin`, `source`, `frust`, `email`), `open` targets (`github`, `linkedin`, `credly`, `acm`, `frust`), and Parsons Problem header | Replace CLI strings, URLs, and optional demo title with the fork owner's details (or generic template defaults) |
| `src/models.js` | Domain-specific 3D models (PlantSat 3U, SUCHAI 1U, Parsons Stack, FinOps Surface, Dimir Signet, Synthwave Planetoid) | Keep as starter 3D exhibits or swap individual factory functions for the fork owner's own projects |
| `index.html` | `<title>`, `#repo-link` href, WebGL fallback `<h1>` and GitHub/LinkedIn links | Update to the fork owner's name, repo URL, and social links |
| `remote.html` | `<title>` and `.brand-stamp` (`SANHUEZA · RM-B1`) | Update title and hardware stamp to the fork owner's name/handle |
| `docs/cv.md`, `docs/PLAN.md` | Original author's CV notes and roadmap | Delete `docs/cv.md` and reset `docs/PLAN.md` for the fork |
| `assets/evolution-v1.png`, `assets/evolution-v2.png`, `assets/evolution-v3.png` | Original author's showcase screenshots | Replace with screenshots of the fork or remove from `README.md` |
| `README.md` | Original author's bio, evolution table, live site URL, and Contact & Links | Rewrite for the forked portfolio |

> **Privacy note:** Never hardcode a personal phone number or plaintext email in static HTML; keep the runtime char-code helper (`getContactEmail()` in `src/cv-data.js`) if you want click-to-copy email without raw scraping.

## 3. Ready-to-Paste Agent Prompt (Strip to Clean Template)

Paste this prompt into your coding agent after forking the repository:

```text
Read docs/AGENTIC_TEMPLATE.md and strip all personal identity of the original author
(Felipe Sanhueza Celis / sanhuezafce / frust.co / ACM ITiCSE / Credly / portrait assets)
out of this repository so it becomes a clean, reusable 3D Synthwave portfolio template.

Requirements:
1. Update every touchpoint listed in Section 2 of docs/AGENTIC_TEMPLATE.md.
   - Replace personal CV data, links, CLI copy/open targets, rear CRT spec plate,
     book frontispiece caption/links, HTML titles/fallbacks, and remote brand stamp
     with clean, clearly marked template placeholders (or with my own CV attached below).
   - Replace assets/portrait-bw.jpg and src/ascii-portrait.js with a neutral placeholder
     (or my own photo / ASCII portrait).
   - Remove docs/cv.md.
2. Preserve the zero-build static ES-module architecture (no bundler, Three.js stays in vendor/),
   the 3-tier theme tokens in src/theme.js, the unified renderActionDock() helper in src/app.js,
   and the no-recursive-render-target constraint on the 3D gallery planetoid.
3. Update tests/smoke.mjs only if any assertion checks original author strings, keeping all
   end-to-end view, camera, CRT app, and remote assertions intact.
4. Add a brief attribution line in the forked `README.md` crediting the original 3D portfolio template to Felipe Sanhueza Celis (https://github.com/Sanhuezafce/sanhuezafce.github.io).
5. Run `grep -riE "sanhueza|felipe|frust\.co|credly" src/ index.html remote.html`
   to confirm zero residual personal references remain in the app code (keeping only the README attribution).
6. Run `npm test` and confirm `ALL SMOKE CHECKS PASSED` before opening a PR.
```

## 4. Performance Budget & Stress-Testing (`tests/perf.mjs`)

Use `tests/perf.mjs` as the deterministic performance reviewer before and after adding new 3D geometry, shaders, textures, or animations so you know how far you can push the diorama without introducing frame jank or audio stutter.

### Running & Comparing Against a Baseline

```bash
# 1. Record a baseline JSON before your change
PERF_OUT=/tmp/perf-base.json npm run perf

# 2. After implementing a feature, compare directly against the baseline
PERF_BASELINE=/tmp/perf-base.json npm run perf

# 3. Faster local iteration (custom frame window; default is 90 frames/scenario)
PERF_FRAMES=45 PERF_BASELINE=/tmp/perf-base.json npm run perf
```

### What the Benchmark Measures (6 Fixed Scenarios @ 1440×900)

`tests/perf.mjs` seeds `Math.random` (`421337`) and steps through `1. idle_hand`, `2. book_education`, `3. tv_programming`, `4. tv_parsons`, `5. tv_cli_plot`, and `6. demo_gallery`, reporting:

| Metric | What It Catches | Target Budget |
|---|---|---|
| `p50Ms` / `p95Ms` / `p99Ms` | Median & tail frame time regression | No regression > +10% on `p95Ms` vs. baseline |
| `jank33` / `jank50` / `longTasks` | Main-thread stalls that cause Web Audio BGM stutter | Keep `longTasks` at `0` on steady-state scenes |
| `domStyleWrites` | Per-frame DOM layout thrashing inside the rAF loop | `0`–minimal during idle/steady views (cache values before mutating `style`) |
| `crtUploads` | Redundant `CanvasTexture.needsUpdate = true` uploads | `0` on static TV channels; throttled only for animated CRT apps (`plot`, standby) |
| `drawCalls` | WebGL draw-call proliferation from new 3D props | Keep steady; merge/instance repeated geometry and avoid per-prop shadow maps |

### Recorded v3 Baseline (`docs/perf-v3-baseline.json`)

Captured on `main` via `PERF_FRAMES=30 PERF_OUT=docs/perf-v3-baseline.json npm run perf` (1440×900 headless Chromium with SwiftShader software WebGL — absolute FPS/ms reflect CPU software rendering; compare relative deltas and structural counters against `PERF_BASELINE=docs/perf-v3-baseline.json`):

| Scenario | Avg FPS (SwiftShader) | p50 ms | p95 ms | LongTasks | StyleWrites | CRT Uploads |
|---|---:|---:|---:|---:|---:|---:|
| `1. idle_hand` | 1.6 | 616.6 | 1666.6 | 0 | 0 | 0 |
| `2. book_education` | 1.3 | 733.2 | 1983.2 | 0 | 0 | 0 |
| `3. tv_programming` | 0.9 | 1216.6 | 2416.6 | 0 | 0 | 0 |
| `4. tv_parsons` | 0.9 | 983.2 | 2699.9 | 0 | 6 | 0 |
| `5. tv_cli_plot` | 0.9 | 1116.6 | 2116.6 | 0 | 0 | 29 |
| `6. demo_gallery` | 2.7 | 299.9 | 900.0 | 0 | 0 | 0 |

### Adding Future Features to the Performance Reviewer

Whenever you add a new interactive view, heavy 3D artifact, or shader effect (for example, a new camera mode or animated diorama prop):
1. Add a corresponding `measureScenario(page, "7. <feature_name>", async () => { ... })` entry in `tests/perf.mjs`.
2. Capture a `PERF_BASELINE` on `main`, run `PERF_BASELINE=... npm run perf` on your feature branch, and paste the delta table into your PR description.
3. Never add realtime shadow maps, per-frame PMREM regeneration, or recursive `WebGLRenderTarget` passes — use baked radial contact shadows and shared procedural roughness maps from `src/theme.js`.

## 5. Guardrails & Verification Checklist

- **Zero-build deployment:** GitHub Pages deploys `.` directly via `.github/workflows/pages.yml`. Keep `index.html` and `remote.html` at the repository root and ES modules under `src/`.
- **Asset paths:** `fetch()`, `Audio()`, and `Image.src` resolve relative to `index.html` (e.g., `assets/portrait-bw.jpg`, `./assets/bgm.mp3`), not relative to `src/`.
- **UI consistency:** Route all focused-view bottom bar controls through `renderActionDock()` in `src/app.js` instead of mutating `#action-bar` ad hoc.
- **Automated verification:**
  ```bash
  python3 scripts/serve.py   # local preview on http://localhost:8123
  npm test                   # Playwright end-to-end smoke suite
  npm run perf               # deterministic frame-time, CRT upload & DOM write benchmark
  ```
