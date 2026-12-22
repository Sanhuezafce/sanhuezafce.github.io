# onepage-cv

A one-page CV website for Felipe Sanhueza Celis. The page is a 3D card game table. Each CV entry is a card in your hand. You play a card, and the camera shows the content on a TV, a certificate stand, or a 3D gallery.

The site is plain HTML and JavaScript. It uses three.js. There is no build step.

The plan and backlog are in `PLAN.md`. The request history is in `HISTORY.md`. The CV text in plain form is in `cv.md`.

## Run it

```
python3 serve.py
```

Open http://localhost:8123.

- `serve.py` is a small static server. It tells the browser not to cache files.
- A double-click on `index.html` does not work. Browsers block JavaScript modules on `file://`.
- Three.js is vendored in `vendor/three/`, so the site runs statically (including on GitHub Pages) with no build step and no `npm install` needed to serve it.
- To run the automated smoke test: `npm install && npm test` (or `URL=https://... npm test` against a live URL).

## Files

| File | What it does |
|---|---|
| `index.html` | The page shell, the hint line, the ◀ ▶ buttons, and the import map for three.js. |
| `app.js` | The scene, the card faces, the hand, drag and click, the cameras, the landing effect, and the play sequence. |
| `cv-data.js` | The CV content: `PROFILE` and the list of `CARDS`. This is the file you edit most. |
| `decorations.js` | The left certificate stand and the right 3D gallery, plus the `DECORATIONS` list that places them. |
| `tv.js` | The old TV: its model, the standby name screen, and the CRT turn-on effect. |
| `traces.js` | The glowing 90 degree lines from the played card to the TV. |
| `serve.py` | The local server. |
| `cv.md` | The full CV in Markdown. |

## How it works

### The scene
- **Playmat:** an 18 by 18 unit mat. The grid has 7 columns and 7 rows. Rows 1 to 3 belong to the opponent. Row 4 is an empty middle lane. Rows 5 to 7 belong to you.
- **Table:** a purple checkerboard slab above a dark ground with a neon grid. The ground is 6 units below. This makes the table feel raised.
- **TV:** an old CRT TV at the far end of the table. It is the main background piece. It shows your name on a standby screen.
- **Decorations:** a certificate stand on the left and a gallery pedestal on the right. They float and move slowly.
- **Hand:** the cards fan out near the camera. The fan never grows wider than 8.5 units, so it does not cover the decorations.

### Controls
- Hover over a card to lift it.
- Click a card, or drag it above 55% of the screen height, to play it. `PLAY_LINE` in `app.js` sets that line.
- Esc, or a click anywhere else, returns the card to your hand.
- On the left and right views, ← and → cycle the items. The ◀ ▶ buttons do the same.

### What happens when you play a card
1. The card flies to the middle cell of your side (column 4, row 6). A ring and sparks play where it lands. The other hand cards fade out, so they do not clip into the top view.
2. The camera goes to the place that the card sends it to:
   - **TV:** the camera moves over the mat. Four lines run to the TV (about 0.6 s). The TV turns on with a CRT effect and shows the card. The camera then moves in front of the TV.
   - **Left stand or right gallery:** the camera moves in front of that decoration. No lines run, and the TV stays on standby. The cycle buttons appear.

### Card styles
The `style` field sets the look of a card:
- `academic`: parchment, serif font, ruled paper, a big Σ, and a seal.
- `creative`: vaporwave gradient, paint blobs, a striped sun, and a brush stroke.
- `programming`: a dark code editor with colored tokens and `{ }`.

The style also gives a default target: academic goes to the left, programming goes to the TV, and creative goes to the right. A card can override it with `target`.

## Edit the content

Open `cv-data.js`.

- `PROFILE`: the name and the tagline lines on the TV standby screen.
- Each entry in `CARDS` has these fields:
  - `style`: `academic`, `creative`, or `programming`.
  - `target`: optional. `tv`, `left`, or `right`.
  - `slot`: optional. The item the left stand or the right gallery opens on. 0 is the first item.
  - `rank`, `suit`, `title`, `sub`: the text on the card face.
  - `body`: the short text on the card. Keep it under about 200 characters.
  - `detail`: optional. The longer text on the TV. Use `\n` for a new line. The font shrinks until the text fits.
- Certificates: edit the list in `DECORATIONS` in `decorations.js`. Each item has `heading`, `title`, and `line`.
- 3D pieces: replace the functions in `PLACEHOLDER_PIECES` in `decorations.js`. Each function returns a three.js object.
- Add a decoration: write a function that returns a `THREE.Group`, then add an entry to `DECORATIONS`. A decoration can set `userData.update(t)` to animate. It can set `userData.cycle`, `goto`, `count`, and `index` to be cyclable.

## Current content

The 11 cards are: Perfil, Frust, Tesis Magíster, Laboratorio SPEL, Docencia, Habilidades, AWS SAA, ITiCSE 2024, Educación, Galería 3D, and Contacto.

The left stand holds 4 items: the AWS certificate, the ITiCSE publication, the Magíster, and the Ingeniería Civil degree. The right gallery holds 4 placeholder shapes.

## Decisions made so far

- Technology: three.js with plain JavaScript modules. It was chosen for the 3D playmat and the camera moves. There is no framework and no bundler.
- The look: Magic-style card layout (drawn with our own symbols and gradients, with no copied assets), and a vaporwave color palette.
- The TV shows the long text. The cards are small, so the card text is short.
- The lines to the TV exist only for the TV. The decorations on the sides get only a camera move for now.
- Language of the content: Spanish. The interface text (hints, "STANDBY", "PLAY") is still English.

## What was checked

All checks so far were done by hand with a headless browser (Playwright with Chromium), and the scripts were not saved in this folder.

- The page loads with no JavaScript errors.
- The TV standby screen, the Habilidades card on the TV, the Perfil card on the TV, and the ITiCSE card on the left stand (item 2 of 4) look right in screenshots.
- Earlier in the work: the left stand cycled by ← and by the button, and the right gallery cycled by the button.

There is no automated test in the project yet. See `PLAN.md`.

## Known issues and limits

- The interface text is in English.
- The edge of the big TV shows at the side of the frame on the left and right views.
- The 3D pieces in the gallery are placeholders.
- The certificate links (Credly, ACM) are in `cv.md` only. They are not clickable on the site.
- The ITiCSE certificate has no paper title yet.
- Mobile and touch layouts are not checked. Touch drag is enabled but not tested.
- The page needs WebGL. There is no fallback for browsers without it.
- `node_modules` is in `.gitignore`, and the import map points to it. A deploy needs the three.js file copied into the project first.
- The code is in the private repo https://github.com/Sanhuezafce/onepage-cv.
