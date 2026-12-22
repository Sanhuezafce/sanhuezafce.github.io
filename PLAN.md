# Plan

Status date: 21 December. The work so far is in `README.md`.

## Done

- Card hand with three card styles: academic, creative, programming, with auto-fitting text on card faces.
- 3D playmat with a 7 by 7 grid, an empty middle lane, and a raised table above a ground.
- Drag a card up, or click it, to play it into the middle cell of your side, with frame-rate-independent animations.
- Landing effect: a ring and sparks.
- Old TV as the main background. Shows the name on standby and card details when played.
- Lines with 90 degree turns from the card to the TV.
- Left certificate stand (4 items, including real ITiCSE 2024 paper title and clickable Credly / ACM DL links) and right 3D gallery (4 placeholder pieces with captions), both cyclable with arrows or buttons.
- Full Spanish / English (`ES` / `EN`) toggle for UI, cards, TV, certificates, and gallery captions, persisted in `localStorage`.
- Clickable links on the Contact TV view (Email, GitHub, LinkedIn) and a `Back` / `Volver` button for touch devices.
- TV edge hidden on left and right views.
- Responsive camera/hand framing for mobile (`375 px`) and desktop (`1440 px`), plus WebGL fallback UI and texture disposal on language switch.
- Vendored Three.js in `vendor/three/` so the site works on GitHub Pages with no build step.
- Automated Playwright smoke test (`npm test` / `tests/smoke.mjs`).

## Next

### 1. 3D gallery (when ready)
- Receive the first 3D creations (`.glb` recommended).
- Add `GLTFLoader` and replace the placeholder pieces in `decorations.js`.
- Auto-scale and center each model on the pedestal.

### 2. Optional polish
- Optional: lines from the card to the left and right decorations, as for the TV.
- Optional: sound effects, with a mute button.
- Optional: a downloadable PDF of the CV.
- Optional: a photo on the Perfil card or on the TV.

### 3. Publish to GitHub Pages
- Enable GitHub Pages on the repository (deploy from `main` branch root `/`).
- Run `URL=https://<user>.github.io/onepage-cv/ npm test` against the live URL.
- Optional: custom domain.

## Open questions

1. Should the contact details (email, phone) stay public on the site? They are on the Contacto card now.
2. Do you want a photo of yourself on the site?
3. Which format will the 3D creations have when ready (`.glb` recommended)?
