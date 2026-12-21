# History

This file lists what you asked for, in order. It comes from the first Kiro session (27 to 30 November). The session title was "Build CV Website With OnePageLove".

## 27 November

1. Build a CV website. The reference was https://onepagelove.com.
2. Create the folder `onepage-cv` in Documents.
3. Ask: which technology do the onepagelove sites use?
4. Goal: a one-page CV that looks like a card game. Each card in the hand is data from the CV.
5. First step: a barebones setup, only to see the look.
6. Copy the Magic: The Gathering Online look: card shape, board, camera angle. A 3D playmat. Playing a card moves the camera over the board.
7. Use three.js.
8. Make the cards smaller. Add a grid on the battlefield.
9. Use vaporwave colors.
10. Add modular decorations on the table. A certificate with the paper on the left. A 3D piece on the right.
11. Divide the grid: 3 rows for each player, and an empty middle lane.
12. Put the decorations ON the table. Put the certificate on a stand with a slow up and down move. Make the decorations smaller.
13. Make the table look higher than the ground.
14. Add an effect when a card lands on the board.
15. Let the user drag a card. A card dragged high enough is played.
16. Put an old TV at the far end, where the opponent sits. Playing a card sends sharp 90 degree lines to the TV. The TV turns on, the camera focuses on it, and it shows the content.
17. Make the TV bigger and the line animation faster.
18. Play the card exactly in the middle cell of your side. Avoid clipping in the top view.
19. Make the TV the main background. Put the name tag inside the TV.
20. Fix: "I don't see anything".
21. Give the cards three styles: academic, creative, programming.
22. Academic goes left (certificate stack). Programming goes to the TV. Creative goes right (a gallery). The user can cycle the decorations.
23. Answers to the questions of the agent:
    - The right side is a gallery of the user's own 3D creations.
    - Cycle with buttons or arrows.
    - Academic cards move the camera left, with no lines for now.
    - The right side is barebones for now.
    - The TV stays on standby when the camera looks left or right.
24. The user pasted the PlushCV LaTeX resume. It is the source of the real content (see `cv.md` and `cv-data.js`).

## 30 November

25. "Add documentation of the work so far and the plan in that same folder". The result is `README.md` and `PLAN.md`.

## 14 December

26. Put the project in a private GitHub repo under the personal account `Sanhuezafce`, not the Frust organization.
27. Add this file. Fix the stale lines in `README.md` and `PLAN.md`.

## Not saved

The headless-browser checks (Playwright with Chromium) were short inline commands in the session. They were never saved as files. Step 1 of `PLAN.md` replaces them with a saved script.
