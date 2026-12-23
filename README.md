# Felipe Sanhueza Celis — 3D Synthwave Portfolio Diorama

Live site: **[https://sanhuezafce.github.io/](https://sanhuezafce.github.io/)**

An interactive 3D Synthwave/Outrun portfolio built as a zero-build static web application using plain ES modules, Three.js, custom GLSL shaders, Web Audio, and peer-to-peer WebRTC. Visitors play matte-black data chips onto a 3D reader bay to explore Programming (inside a playable CRT TV), Education (inside a 3D hardcover book), verified Certificates, and a 3D Artifact & Math Gallery.

## Evolution: From First Prototype to v2.1

| Initial Prototype (v1.0) | Current Diorama (v2.1) |
|---|---|
| ![Initial prototype v1.0](assets/evolution-v1.png) | ![Current 3D diorama v2.1](assets/evolution-v2.png) |
| 11 individual cards fanned across the screen, basic flat TV, placeholder geometry, English-only chrome. | Streamlined 4-chip hand with wheel/keyboard/button browsing, custom GLSL terrain & bloom, embedded CRT Parsons/CLI apps, enlarged 3D book, custom CubeSat/Dimir/Mini-Diorama models, QR phone remote + DJ synth, and skippable bilingual tourist guide. |

## Architecture & Design Patterns

The codebase follows a **Model–Controller–Renderer** separation with zero framework or bundler overhead:

```mermaid
flowchart TB
  subgraph L1["1 · Inputs"]
    UI["Desktop & Touch<br/>Mouse · Wheel · Keyboard"]
    Remote["Phone Remote<br/>WebRTC · Touchpad · DJ Synth"]
  end

  subgraph L2["2 · Controller & State"]
    App["App Controller (app.js)<br/>View FSM · Camera Rig · Input Router"]
  end

  subgraph L3["3 · Data Model"]
    Data["Content Store (cv-data.js)<br/>Bilingual CV · Tour · Obfuscated Contact"]
  end

  subgraph L4["4 · Rendering & Interactive Views"]
    Scene["3D Stage<br/>CRT TV · Book · Gallery · Shaders"]
    Apps["CRT Apps<br/>Parsons Problem · >_ CLI"]
    Audio["Audio Engine<br/>BGM · DJ Synth · Bass FFT"]
  end

  L1 --> L2
  L3 --> L2
  L2 --> L4
```

### Key Architectural Patterns Used
- **Model–Controller–Renderer separation:** `cv-data.js` holds all bilingual content, section definitions, and obfuscated contact assembly; `app.js` owns the finite view state machine, camera interpolation, and input routing; dedicated rendering modules (`tv.js`, `decorations.js`, `synthwave.js`, `cards.js`, `traces.js`) encapsulate 3D geometry, textures, and shaders.
- **Finite View State Machine:** Navigation transitions deterministically across named camera states (`hand`, `top`, `mid`, `tv`, `book`, `left`, `right`, `math_*`, `overview`), decoupling input sources (mouse, wheel, keyboard, phone remote) from camera kinematics.
- **Factory & Strategy patterns:** Every 3D gallery artifact (`makePlantSat3U`, `makeSuchai1U`, `makeParsonsStack`, `makeFinOpsSurface`, `makeDimirCoin`, `makeMiniDiorama`) and live mathematical shader (`mountains`, `antenna`, `grid`) conforms to a uniform interface so items and equations swap cleanly at runtime without branching scene logic.
- **Observer / Command routing:** Keyboard shortcuts, mouse wheel, UI buttons, and WebRTC phone remote commands (`remote-host.js`) dispatch through shared navigation and synth handlers, keeping desktop and mobile controllers synchronized.
- **Dirty-Flag Caching & Object Pooling:** Static CRT textures upload to the GPU once (`0/s` steady-state), animated CLI plots are frame-throttled, and scratch Three.js vectors/quaternions are reused across frames to eliminate per-frame GC churn.

## Agentic Engineering Workflow

This site was built end-to-end using an **agentic engineering workflow**—directing an autonomous coding agent through scoped GitHub issues, live visual review, stacked pull requests, and deterministic test gates rather than writing boilerplate manually:

- **UX/UI & demo presentation:** Iterated from an 11-card prototype with placeholder shapes using concrete usability and demo-presentation principles—reducing choice overload to 4 browsable section chips, locking `◀ ▶` controls in a fixed screen position across slides, embedding interactive demos flush inside the CRT bezel instead of floating modals, adding explicit click affordances to live math formulas, and shipping a skippable first-visit walkthrough so visitors can explore immediately.
- **Agentic orchestration (issues & stacked PRs):** Work was decomposed into clear milestones and GitHub issues (`PLAN.md`), executed autonomously in stacked pull requests with automated review triage, and merged to `main` only after visual and functional sign-off.
- **Test-driven checks & performance:** Every agentic iteration is gated by an automated Playwright smoke suite (`npm test`). When audio stutter appeared under WebGL load, we specified a deterministic benchmark (`npm run perf`) so the agent could isolate and verify fixes for `AudioContext` playback latency, redundant 60 Hz CRT texture uploads, and per-frame DOM style writes.

## Run Locally & Verify

```bash
# 1. Serve statically (no build step required; Three.js is vendored in vendor/three/)
python3 serve.py
# Open http://localhost:8123

# 2. Run automated Playwright smoke suite
npm install
npm test

# 3. Run deterministic performance benchmark (p50/p95 frame times, CRT uploads, DOM writes)
npm run perf
```

## Project Layout

| File | Responsibility |
|---|---|
| `index.html` | Page shell, responsive HUD, tourist guide modal, CRT app panels, WebGL fallback, Three.js import map |
| `app.js` | Main controller: scene setup, view FSM, camera rig, raycasting, wheel/keyboard/touch routing, tourist guide |
| `cv-data.js` | Bilingual ES/EN CV data (`PROFILE`, `CARDS`, `TV_SLIDES`, `BOOK_CHAPTERS`, `CERT_ITEMS`, `GALLERY_ITEMS`, `TOUR_STEPS`) & obfuscated email helper |
| `tv.js` | Molded CRT TV model, standby ASCII portrait, slide renderer + meta low-poly preview, engraved hologram buttons, animated antenna waves |
| `tv-apps.js` | Interactive 2-column Parsons Problem (ACM ITiCSE 2024) and programmable `>_ CLI` sandbox projected flush onto the CRT glass |
| `decorations.js` | Enlarged hardcover 3D book, floating verified diplomas, and procedural 3D gallery factories (PlantSat 3U, SUCHAI 1U, Parsons, FinOps, Dimir, Mini-Diorama) |
| `synthwave.js` | Live switchable GLSL mountain/grid shaders and half-resolution Gaussian bloom post-processing |
| `synth-audio.js` | Playback-buffered BGM player, live Web Audio DJ synthesizer, and bass FFT analyser for speaker woofer glow |
| `remote-host.js`, `remote.html`, `remote.js` | Zero-backend QR-paired WebRTC phone remote (touchpad, gyroscope, teletext holo keys, DJ synth) |
| `tests/smoke.mjs`, `tests/perf.mjs` | Automated end-to-end smoke tests and seeded deterministic performance benchmark |
| `PLAN.md`, `cv.md` | Active product roadmap and plain-text Markdown CV |
