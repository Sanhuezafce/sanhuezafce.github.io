# Felipe Sanhueza Celis — 3D Synthwave Portfolio Diorama

**Live interactive portfolio:** [sanhuezafce.github.io](https://sanhuezafce.github.io/) · **CV:** [View CV on LinkedIn](https://www.linkedin.com/in/sanhuezafce/overlay/1765813246083/single-media-viewer/?profileId=ACoAADPZlkIBINBoOvBw4DKBLPOCtX1yd6vPhPU) · **Profile:** [LinkedIn](https://www.linkedin.com/in/sanhuezafce)

This repository is the source code for my interactive one-page portfolio—designed as an explorable 3D Synthwave desk instead of a static resume. Visitors play matte-black data chips onto a reader bay to browse my engineering work (inside a playable CRT TV), academic background (inside a 3D hardcover book), verified credentials, and a 3D artifact & mathematical shader gallery. Everything runs as a zero-build static web app using plain ES modules, Three.js, custom GLSL shaders, Web Audio, and peer-to-peer WebRTC.

## Evolution: v1.0 → v2.1 → v3.0

| Initial Prototype (v1.0) | Interactive Diorama (v2.1) | Cohesive Look-Dev & Broadcast CRT (v3.0) |
|---|---|---|
| ![Initial prototype v1.0](assets/evolution-v1.png) | ![Interactive 3D diorama v2.1](assets/evolution-v2.png) | ![Cohesive look-dev & Sony PVM CRT v3.0](assets/evolution-v3.png) |
| 11 overlapping white cards, flat TV primitives, placeholder geometry, English-only chrome. | Streamlined 4-chip hand, enlarged 3D book, custom 3D artifacts, embedded CRT Parsons/CLI apps, QR phone remote + DJ synth, and skippable guide. | Procedural PMREM studio IBL, 3-point + hemisphere lighting, ACES Filmic grade, Sony PVM broadcast CRT hardware, low-poly Synthwave planetoid, and uncluttered 3-pill HUD. |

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
python3 scripts/serve.py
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
| `index.html`, `remote.html` | Static entrypoints, responsive HUD, tourist guide, CRT app panels, and phone remote UI |
| `src/app.js` | Main controller: scene setup, view FSM, camera rig, raycasting, input routing, and unified action dock |
| `src/cv-data.js` | Bilingual ES/EN CV data (`PROFILE`, `CARDS`, `TV_SLIDES`, `BOOK_CHAPTERS`, `CERT_ITEMS`, `GALLERY_ITEMS`, `TOUR_STEPS`) |
| `src/tv.js` | Sony PVM-style CRT TV hardware, standby ASCII portrait, rear spec plate, QR pairing screen, hologram keys, and antenna waves |
| `src/tv-apps.js` | Interactive drag-and-drop Parsons Problem (ACM ITiCSE 2024) and programmable `>_ CLI` sandbox flush on the CRT glass |
| `src/decorations.js` | Hardcover 3D book (B&W archival portrait, two-sided physical page turn), floating diplomas, and right gallery stage |
| `src/models.js` | Pure leaf 3D artifact factories (Synthwave Planetoid, PlantSat 3U, SUCHAI 1U, Parsons, FinOps, Dimir) |
| `src/theme.js` | Shared 3-tier design tokens, procedural PMREM studio IBL, micro-roughness grain, and baked contact shadows |
| `src/synthwave.js` | Switchable GLSL mountain/grid shaders, horizon-clipped sunset, and half-resolution Gaussian bloom + ACES grade |
| `src/synth-audio.js` | Playback-buffered BGM player, live Web Audio DJ synthesizer, and bass FFT analyser for speaker woofer glow |
| `src/remote-host.js`, `src/remote.js` | Zero-backend QR-paired WebRTC phone remote (touchpad, gyroscope, teletext holo keys, DJ synth) |
| `src/cards.js`, `src/traces.js`, `src/ascii-portrait.js` | Matte data-chip cartridges, randomized circuit traces, and ASCII portrait data |
| `tests/smoke.mjs`, `tests/perf.mjs` | Automated Playwright smoke suite and seeded deterministic performance benchmark |
| `docs/` | Agent continuation handover ([`HANDOVER.md`](docs/HANDOVER.md)), roadmap ([`PLAN.md`](docs/PLAN.md)), fork-to-template guide ([`AGENTIC_TEMPLATE.md`](docs/AGENTIC_TEMPLATE.md)), 7-scenario perf baseline (`perf-v3-baseline.json`), and CV reference (`cv.md`) |

## Contact & Links

- **CV (LinkedIn):** [View CV](https://www.linkedin.com/in/sanhuezafce/overlay/1765813246083/single-media-viewer/?profileId=ACoAADPZlkIBINBoOvBw4DKBLPOCtX1yd6vPhPU)
- **LinkedIn:** [linkedin.com/in/sanhuezafce](https://www.linkedin.com/in/sanhuezafce)
- **GitHub:** [github.com/sanhuezafce](https://github.com/sanhuezafce)
- **AWS Certification (Credly):** [AWS Solutions Architect – Associate](https://www.credly.com/badges/25c1858d-81ee-4d40-a3f1-2b8d7f3e47f8/linked_in?t=syosmu)
- **Publication:** [ACM ITiCSE 2024 — Parsons Problems](https://dl.acm.org/doi/10.1145/3649217.3653590)
