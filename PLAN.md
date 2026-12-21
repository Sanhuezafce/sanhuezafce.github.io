# Plan

Status date: 27 November. The work so far is in `README.md`.

## Done

- Card hand with three card styles: academic, creative, programming.
- 3D playmat with a 7 by 7 grid, an empty middle lane, and a raised table above a ground.
- Drag a card up, or click it, to play it into the middle cell of your side.
- Landing effect: a ring and sparks.
- Old TV as the main background. It shows the name on standby and the card text when you play a programming-style card.
- Lines with 90 degree turns from the card to the TV.
- Left certificate stand (4 items) and right 3D gallery (4 placeholder pieces), both cyclable with the arrows or buttons.
- Real CV content in `cv-data.js` and `decorations.js`. The full CV is in `cv.md`.
- Documentation (`README.md`, this file).

## Next

Each step has a check that a program can run. I write the check first and watch it fail.

### 1. Automated check (do this first)
Today the checks are by hand. A small check protects the next steps.
- Save a Playwright script in the project (for example `tests/smoke.mjs`).
- Check: the page loads with no console errors. One card exists for each entry in `CARDS`. Playing a card of each style moves the camera and shows the cycle buttons for the left and right targets. ← and → change the counter. Esc returns to the hand. The page has no horizontal scroll at 375 px and 1440 px width.
- Ask first: install Playwright as a dev dependency of the project.

### 2. Content and language
- Decide the language of the interface text: Spanish, English, or a switch.
- Add the real ITiCSE paper title to the certificate.
- Make the certificate links clickable (Credly and ACM). For example, a button next to the cycle buttons that opens the link of the current item.
- Review the card text on the real screen. Cut any text that does not fit.
- Optional: a photo on the Perfil card or on the TV.

### 3. 3D gallery
- Receive the first 3D creations. Decide the format. A `.glb` file is the easiest.
- Add a loader (three.js `GLTFLoader`) and replace the placeholder pieces.
- Fit each piece to the pedestal automatically (scale and center).
- Optional: a caption for each piece on the screen.

### 4. Polish
- Hide the edge of the TV on the side views, or move the camera.
- Check and adjust the layout on a phone and a tablet. Check touch drag.
- Add a message for browsers without WebGL.
- Free the GPU memory of unused textures when the page changes (low priority).
- Optional: lines from the card to the left and right decorations, as for the TV.
- Optional: sound effects, with a mute button.
- Optional: a downloadable PDF of the CV.

### 5. Publish
Decisions needed from you: the host and the domain.
- The site is static, so Amplify, or S3 with CloudFront, both work.
- Copy `three.module.js` (and the files it imports) into a `vendor/` folder and point the import map to it. Today the import map points to `node_modules`, which is not deployed.
- The project is in a private git repository (done). Check again that no secret is in the files before you make it public.
- Check the page at the live URL (the same smoke check from step 1).
- Optional: a custom domain.

## Open questions

1. Interface language: Spanish, English, or both?
2. Where to host the site, and which domain?
3. Which format will the 3D creations have?
4. Should the contact details (email, phone) stay public on the site? They are on the Contacto card now.
5. Do you want a photo of yourself on the site?

## Risks

- WebGL support and speed differ between devices. A weak phone may run the scene slowly. The check in step 4 covers this.
- Long card text can overflow the card. The TV shrinks the text, but the card face does not.
- The three.js version is pinned only by `package-lock.json`. An update can change the behavior.
