# Roadmap — Felipe Sanhueza Celis 3D Interactive CV

Live site: https://sanhuezafce.github.io/

## Shipped (v1.0 – v2.0)

- **Core 3D Synthwave Desk & Navigation:** 4 streamlined matte-black data chips (`Programming`, `Education`, `Certificates`, `Demo`), center reader bay with randomized branching circuit traces, wheel/trackpad + `← →` + `◀ ▶` section browsing, bilingual `ES`/`EN` toggle, WebGL fallback, and GitHub Pages auto-deploy.
- **Interactive CRT TV:** Molded matte-charcoal CRT with ice-cyan phosphor, pulsing feathered speaker woofers, 4 engraved model buttons projecting 3D holograms (**PlantSat 3U**, **SUCHAI 1U**, **3D Parsons Stack**, **Dimir `{U/B}` Coin**), playable 2-column **Parsons Problem** demo (ACM ITiCSE 2024), and programmable `>_ CLI` terminal (`neofetch`, `plot`, `shader`, `play`, `holo`).
- **Academic Book & Floating Diplomas:** Enlarged `1536×960` cream-paper 3D hardcover book with ASCII portrait, 6 chapters, and structured Contact spread; floating diplomas with direct Credly and ACM DL links.
- **Live GPU Math Diorama:** Interactive GPU mountain surfaces (`fBm`, `Gabor`, `Bessel`, `Chebyshev`), antenna wave equations, and perspective/gravity/hyperbolic grid shaders — clickable directly on the top-left equation chip and gallery plaques.
- **QR-Paired Phone Remote & Live DJ Synth (`remote.html`):** Zero-backend WebRTC phone controller (`RM-B1`) with touchpad, gyro tilt, CH/D-pad, Teletext hologram keys, and playable **DJ Synth** streaming over BGM.
- **Performance & Reliability:** Stutter-free `latencyHint: "playback"` audio engine, static CRT texture caching, zero steady-state DOM style thrash, automated Playwright smoke suite (`npm test`), and deterministic 6-scenario performance benchmark (`npm run perf`).

## Now (v2.1 — Onboarding & Discoverability)

- **Clear clickable math formula affordances:** Visible `↻ Click to switch` badge on the top-left equation chip and callout CTA on gallery math plaques with click flash feedback.
- **Skippable Intro Tourist Guide:** First-visit 5-step bilingual walkthrough with spotlight highlights, `Skip` on every step, `localStorage` persistence, and `? Guide` replay button in the top bar.

## Next (v2.2 — Personal Content & Polish)

- **Hobbies section with personal photos (#7):** Replace the MTG / Dimir `{U/B}` placeholder chapter in the 3D book with Felipe's personal photos and stories.
- **Additional BGM MP3 tracks:** Drop curated `.mp3` tracks into `assets/` and register them in `BGM_TRACKS` (`synth-audio.js`) for the audio deck switcher.
- **One-click Recruiter / Print PDF view:** Subtle `CV.pdf` / `TL;DR` button in the top bar for hiring managers who want a clean scannable 1-page resume to download or print.
- **Tactile synthesized UI SFX:** Optional Web Audio mechanical clicks (chip lock, TV knob tick, page turn, CRT degauss thump) tied to the mute toggle.

## Later (v3.0 — Deeper Engineering Showcases)

- **Custom `.glb` 3D showcase models:** Optional `GLTFLoader` pipeline for high-detail satellite or personal 3D assets on the gallery pedestal.
- **More Parsons Problems & CLI programs:** Multi-level CS1/CS2 Parsons challenges and shareable CRT CLI URL scripts (`?cmd=...`).
- **Performance budget CI gate:** Run `npm run perf` in GitHub Actions against a saved baseline to catch frame-time regressions automatically.
