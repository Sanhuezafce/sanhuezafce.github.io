# Roadmap — Felipe Sanhueza Celis 3D Interactive CV

Live site: https://sanhuezafce.github.io/  
Full technical & agent handover: `docs/HANDOVER.md`

## Shipped (v1.0 – v3.1)

- **Core 3D Synthwave Desk & Navigation:** 5 symmetric matte-black data chips (`Programming`, `Education`, `Certificates`, `Demo`, `Behind the Curtain`), center reader bay with randomized branching circuit traces, wheel/trackpad + `← →` + `◀ ▶` browsing, bilingual `ES`/`EN` toggle, bottom-right `#hint` pill, unified `renderActionDock()`, WebGL fallback, and GitHub Pages auto-deploy.
- **Cohesive v3 Look-Dev & Repo Structure:** Startup PMREM studio IBL, ACES Filmic tone mapping, baked radial contact shadows, shared procedural roughness (`src/theme.js`), and clean `src/` + `docs/` + `scripts/` + `tests/` layout.
- **Sony PVM-24 Broadcast CRT:** Recessed bezel, curved glass sheen, pulsing music-reactive speaker woofers, 4 hologram buttons, `CH 01` (`Frust ↗`), playable 2-column **Parsons Problem** demo (ACM ITiCSE 2024), programmable `>_ CLI` terminal (`neofetch`, `plot`, `shader`, `play`, `holo`, `copy`, `open`), and rear spec plate.
- **Academic Book & Floating Diplomas:** `1536×960` cream-paper 3D hardcover book with B&W archival portrait, physical two-sided textured page turn, 5 academic/professional chapters (`Profile`, `Degrees`, `Thesis`, `Teaching`, `Contact`), and reorganized Certificates chip (degrees → divider → AWS Solutions Architect Credly + ACM ITiCSE).
- **Behind the Curtain (Under-the-Playmat Hobbies, #34):** Smooth camera dive underneath `y = 0` to a warm tungsten maker's workbench with glowing underside code canopy and centered full-size editorial board (**Tabletop Games**, **Playing Music**, **Magic: The Gathering / House Dimir**, **Horror Movies**).
- **9-Model 3D Gallery:** Diorama Planetoid, PlantSat 3U, SUCHAI 1U, 3D Parsons Stack, FinOps Surface, Dimir `{U/B}` Signet, Tabletop d20, Synth Guitar, and Horror VHS — with 1-click bidirectional links between every hobby and its 3D build.
- **Live GPU Math Diorama & Onboarding:** Switchable GPU mountain/grid/antenna equations with `↻ Click to switch` badge and skippable 5-step bilingual tourist guide.
- **QR-Paired Phone Remote & Live DJ Synth (`remote.html`):** Zero-backend WebRTC DTLS phone controller (`RM-B1`) with touchpad, optional gyro tilt, D-pad, hologram keys, and playable **DJ Synth** over BGM.
- **Deterministic Performance & Smoke Verification:** Playwright E2E smoke suite (`npm test`), deterministic 7-scenario performance benchmark (`npm run perf`), recorded `docs/perf-v3-baseline.json`, and `docs/AGENTIC_TEMPLATE.md`.

## Next (Personal Content, UX & Audio Polish)

- **Personal hobby photos ([#7](https://github.com/Sanhuezafce/sanhuezafce.github.io/issues/7)):** Drop real photos into `assets/hobbies/*.jpg` and wire `photo` paths in `BACKSTAGE_ITEMS` (`src/cv-data.js`).
- **TV ↔ Phone Remote intuitiveness ([#32](https://github.com/Sanhuezafce/sanhuezafce.github.io/issues/32)):** Make the connection between the CRT QR code and mobile remote immediately obvious at a glance.
- **One-click Recruiter / Printable `CV.pdf` TL;DR view ([#27](https://github.com/Sanhuezafce/sanhuezafce.github.io/issues/27)):** Subtle top-bar button for hiring managers who want a clean scannable 1-page resume.
- **Additional BGM MP3 tracks ([#26](https://github.com/Sanhuezafce/sanhuezafce.github.io/issues/26)):** Add curated `.mp3` tracks in `assets/` and register them in `BGM_TRACKS` (`src/synth-audio.js`).
- **Tactile synthesized UI SFX ([#28](https://github.com/Sanhuezafce/sanhuezafce.github.io/issues/28)):** Optional Web Audio mechanical clicks (chip lock, TV knob tick, page turn, CRT degauss thump) tied to the mute toggle.

## Later (Deeper Engineering Showcases & CI)

- **Custom `.glb` 3D showcase models ([#29](https://github.com/Sanhuezafce/sanhuezafce.github.io/issues/29)):** Optional `GLTFLoader` pipeline for high-detail satellite or personal 3D assets on the gallery pedestal.
- **Multi-level Parsons Problems & shareable CLI URL scripts ([#30](https://github.com/Sanhuezafce/sanhuezafce.github.io/issues/30)):** More CS1/CS2 Parsons challenges and `?cmd=...` URL execution.
- **Performance budget CI gate ([#31](https://github.com/Sanhuezafce/sanhuezafce.github.io/issues/31)):** Run `npm run perf` in GitHub Actions against a saved 7-scenario baseline to block regressions automatically.
