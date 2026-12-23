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
| `docs/cv.md`, `docs/PLAN.md`, `docs/HISTORY.md` | Original author's CV notes, roadmap, and development history | Delete `docs/cv.md` and `docs/HISTORY.md`, and reset `docs/PLAN.md` for the fork |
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
   - Remove docs/cv.md and docs/HISTORY.md.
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

## 4. Guardrails & Verification Checklist

- **Zero-build deployment:** GitHub Pages deploys `.` directly via `.github/workflows/pages.yml`. Keep `index.html` and `remote.html` at the repository root and ES modules under `src/`.
- **Asset paths:** `fetch()`, `Audio()`, and `Image.src` resolve relative to `index.html` (e.g., `assets/portrait-bw.jpg`, `./assets/bgm.mp3`), not relative to `src/`.
- **UI consistency:** Route all focused-view bottom bar controls through `renderActionDock()` in `src/app.js` instead of mutating `#action-bar` ad hoc.
- **Performance:** Keep PMREM IBL generated once at startup, contact shadows baked, and 3D gallery models free of recursive render targets.
- **Automated verification:**
  ```bash
  python3 scripts/serve.py   # local preview on http://localhost:8123
  npm test                   # Playwright end-to-end smoke suite
  npm run perf               # deterministic frame-time, CRT upload & DOM write benchmark
  ```
