// Automated smoke test for onepage-cv.
// Usage:
//   npm test                          (starts a temporary local server)
//   URL=https://... npm test          (tests a live deployed URL)
//   SCREENSHOT_DIR=/tmp/shots npm test (also saves screenshots)
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { CARDS, CERTIFICATES, DIORAMA_MATH_STOPS, GALLERY_ITEMS } from "../src/cv-data.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".mp3": "audio/mpeg",
  ".glb": "model/gltf-binary",
};

function findBrowser() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  const candidates = [
    "/home/ubuntu/.local/bin/google-chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  ];
  return candidates.find((p) => fs.existsSync(p));
}

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || "/").split("?")[0];
      const rel = cleanUrl === "/" ? "/index.html" : cleanUrl;
      const filePath = path.resolve(ROOT, "." + rel);
      if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(filePath);
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream", "Cache-Control": "no-store" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, url: `http://127.0.0.1:${port}` });
    });
  });
}

async function waitForView(page, expected, timeout = 8000) {
  await page.waitForFunction((v) => window.__CV__?.getState().view === v, expected, { timeout });
  await page.waitForTimeout(700); // let camera easing settle
}

async function main() {
  const shotDir = process.env.SCREENSHOT_DIR;
  if (shotDir) fs.mkdirSync(shotDir, { recursive: true });
  const snap = async (page, name) => {
    if (shotDir) await page.screenshot({ path: path.join(shotDir, `${name}.png`) });
  };

  let serverInfo = null;
  const targetUrl = process.env.URL || (serverInfo = await startStaticServer()).url;

  const executablePath = findBrowser();
  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: [
      "--no-sandbox",
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-webgl",
      "--ignore-gpu-blocklist",
    ],
  });

  const errors = [];
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: "es-CL" });
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
    });

    await page.goto(targetUrl, { waitUntil: "networkidle" });
    await page.waitForFunction(() => Boolean(window.__CV__));
    await page.waitForTimeout(500);

    // 0. Intro Tourist Guide auto-opens on first visit, highlights formulas, is skippable, and reopens via ? Guide
    const tourInit = await page.evaluate(() => window.__CV__.getTourState());
    assert.equal(tourInit.open, true, "Tourist guide should open automatically on first visit");
    assert.equal(tourInit.step, 0);
    await snap(page, "00-intro-tour-es");
    await page.click("#tour-next");
    await page.click("#tour-next");
    await page.click("#tour-next");
    const tourStep3 = await page.evaluate(() => ({
      state: window.__CV__.getTourState(),
      spotlight: document.getElementById("math-chip")?.classList.contains("tour-spotlight"),
    }));
    assert.equal(tourStep3.state.step, 3, "Tour should advance to formula spotlight step");
    assert.equal(tourStep3.spotlight, true, "Step 4 should spotlight #math-chip");
    await page.click("#tour-skip");
    const afterSkip = await page.evaluate(() => ({
      state: window.__CV__.getTourState(),
      seen: localStorage.getItem("cv-tour-done"),
      mathCta: document.getElementById("math-cta")?.textContent?.trim(),
    }));
    assert.equal(afterSkip.state.open, false, "Skip button should close the tourist guide");
    assert.equal(afterSkip.seen, "1", "Skipping should persist cv-tour-done");
    assert.ok(afterSkip.mathCta && afterSkip.mathCta.length > 0, "#math-chip should show clickable CTA badge");
    await page.click("#menu-toggle");
    await page.click("#guide-toggle");
    assert.equal((await page.evaluate(() => window.__CV__.getTourState())).open, true, "? Guide should reopen tour");
    await page.keyboard.press("Escape");
    assert.equal((await page.evaluate(() => window.__CV__.getTourState())).open, false, "Escape should close tour");

    // 1. Card count matches CARDS & no horizontal overflow at 1440px
    const initial = await page.evaluate(() => window.__CV__.getState());
    assert.equal(initial.cardsCount, CARDS.length, "card mesh count should match CARDS.length");
    assert.equal(initial.lang, "es", "default language for es-CL locale should be es");
    const overflow1440 = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.equal(overflow1440, false, "no horizontal scroll at 1440px");
    await snap(page, "01-hand-es-1440");

    // 2. Language toggle ES -> EN -> ES
    await page.click("#menu-toggle");
    await page.click('#lang-toggle button[data-lang="en"]');
    await page.click("#menu-toggle");
    await page.waitForTimeout(250);
    const afterEn = await page.evaluate(() => ({
      state: window.__CV__.getState(),
      htmlLang: document.documentElement.lang,
      hint: document.getElementById("hint").textContent,
    }));
    assert.equal(afterEn.state.lang, "en");
    assert.equal(afterEn.htmlLang, "en");
    assert.match(afterEn.hint, /Click or drag/i);
    await snap(page, "02-hand-en-1440");

    // 3. Play Book chip (Education) -> enlarged 3D Book view + cycle to Contact chapter (3 links), and TV chip (Programming) -> TV slides
    const bookIdx = CARDS.findIndex((c) => c.target === "book");
    const tvIdx = CARDS.findIndex((c) => c.target === "tv");
    const certIdx = CARDS.findIndex((c) => c.target === "left");
    const galleryIdx = CARDS.findIndex((c) => c.target === "right");
    const backstageIdx = CARDS.findIndex((c) => c.target === "backstage");
    assert.equal(CARDS.length, 5, "Hand should have 4 work chips + Behind the Curtain 5th chip");
    assert.ok(backstageIdx >= 0, "Behind the Curtain chip should exist");

    await page.evaluate((i) => window.__CV__.playCard(i), bookIdx);
    await waitForView(page, "book");
    await snap(page, "03-book-profile-en");
    // Cycle to Contact chapter (slot 4: 0->1->2->3->4) and confirm obfuscated copy-email button + 2 links (GitHub, LinkedIn)
    for (let step = 0; step < 4; step++) {
      await page.click("#next");
      await page.waitForTimeout(220);
    }
    const bookLinks = await page.locator("#links a").count();
    assert.equal(bookLinks, 2, "Contact book chapter should render GitHub and LinkedIn links");
    const copyEmailBtn = page.locator('#links button[data-action="copy-email"]');
    assert.equal(await copyEmailBtn.count(), 1, "Contact book chapter should render click-to-copy email button");
    await copyEmailBtn.click();
    await page.waitForTimeout(150);
    const revealed = await copyEmailBtn.textContent();
    assert.ok(revealed.includes("@gmail.com"), "Clicking copy-email should reveal assembled GitHub email");
    await page.keyboard.press("Escape");
    await waitForView(page, "hand");

    // 3b. Play Behind the Curtain chip (5th chip) -> 180° 4th-wall flip to Backstage Hobbies wall
    await page.evaluate((i) => window.__CV__.playCard(i), backstageIdx);
    await waitForView(page, "backstage");
    await page.waitForTimeout(900);
    assert.equal(await page.locator("#cycle-count").textContent(), "1 / 4", "Backstage wall should start at 1 / 4 (Tabletop Games)");
    await snap(page, "03a-backstage-tabletop-en");
    await page.click("#next");
    await page.waitForTimeout(300);
    assert.equal(await page.locator("#cycle-count").textContent(), "2 / 4", "Backstage next should advance to Playing Music");
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(300);
    assert.equal(await page.locator("#cycle-count").textContent(), "3 / 4", "ArrowRight should advance to Magic: The Gathering");
    await snap(page, "03a2-backstage-mtg-en");
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(300);
    assert.equal(await page.locator("#cycle-count").textContent(), "4 / 4", "Wheel should advance to Horror Movies");
    await page.keyboard.press("Escape");
    await waitForView(page, "hand");

    await page.evaluate((i) => window.__CV__.playCard(i), tvIdx);
    await waitForView(page, "tv");
    assert.equal(await page.locator("#cycle-count").textContent(), "1 / 5", "Programming TV should expose 5 slides including Portfolio Diorama 3D");
    await page.click("#next");
    await page.waitForTimeout(350);
    assert.equal(await page.locator("#cycle-count").textContent(), "2 / 5", "TV next button should advance slide");
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(350);
    assert.equal(await page.locator("#cycle-count").textContent(), "3 / 5", "Mouse wheel should advance TV slide");
    await snap(page, "03b-tv-programming-en");

    // Esc returns to hand
    await page.keyboard.press("Escape");
    await waitForView(page, "hand");
    assert.equal(await page.locator("#action-bar").isHidden(), true, "action-bar should hide on return");

    // 4. Play Certificates chip -> Left stand (AWS SAA slot 0 -> ArrowRight to ITiCSE 2024 slot 1)
    await page.evaluate((i) => window.__CV__.playCard(i), certIdx);
    await waitForView(page, "left");
    assert.equal(await page.locator("#cycle-count").textContent(), `1 / ${CERTIFICATES.length}`);
    const credlyHref = await page.locator("#links a").first().getAttribute("href");
    assert.match(credlyHref || "", /credly\.com/, "AWS certificate should link to Credly");

    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(600);
    assert.equal(await page.locator("#cycle-count").textContent(), `2 / ${CERTIFICATES.length}`);
    const acmHref = await page.locator("#links a").first().getAttribute("href");
    assert.match(acmHref || "", /dl\.acm\.org/, "ITiCSE certificate should link to ACM DL");
    await snap(page, "04-left-iticse-en");

    // ArrowLeft back to AWS SAA (slot 0) and switch to ES
    await page.keyboard.press("ArrowLeft");
    await page.waitForTimeout(600);
    assert.equal(await page.locator("#cycle-count").textContent(), `1 / ${CERTIFICATES.length}`);

    // Switch back to ES while viewing the certificate stand
    await page.click("#menu-toggle");
    await page.click('#lang-toggle button[data-lang="es"]');
    await page.click("#menu-toggle");
    await page.waitForTimeout(300);
    const esBtnText = await page.locator("#links a").first().textContent();
    assert.match(esBtnText || "", /Credly/, "Credly button should stay localized in ES");
    await snap(page, "05-left-aws-es");

    await page.click("#back-btn");
    await waitForView(page, "hand");

    // 5. Play Right gallery card (Galería 3D) -> Right view + cycle through 3D pieces AND diorama math stops
    const rightTotal = GALLERY_ITEMS.length + DIORAMA_MATH_STOPS.length;
    await page.evaluate((i) => window.__CV__.playCard(i), galleryIdx);
    await waitForView(page, "right");
    assert.equal(await page.locator("#cycle-count").textContent(), `1 / ${rightTotal}`);
    await page.click("#next");
    await page.waitForTimeout(400);
    assert.equal(await page.locator("#cycle-count").textContent(), `2 / ${rightTotal}`);
    await snap(page, "06-right-gallery-es");

    // Step to the 5th 3D gallery piece (Dimir {U/B} Mana Coin / Signet) and snap it
    for (let k = 0; k < GALLERY_ITEMS.length - 2; k++) await page.click("#next");
    await page.waitForTimeout(450);
    assert.equal(await page.locator("#cycle-count").textContent(), `${GALLERY_ITEMS.length} / ${rightTotal}`);
    await snap(page, "06a-dimir-coin");

    // Jump to Moving Mountains (first math stop) and TV Antenna Wave (second math stop)
    const mathStart = GALLERY_ITEMS.length + 1;
    await page.click("#next");
    await page.waitForTimeout(900);
    assert.equal(await page.locator("#cycle-count").textContent(), `${mathStart} / ${rightTotal}`);
    assert.equal(await page.locator("#formula-plaque").isVisible(), true, "Mountains stop should show B&W formula plaque");
    await snap(page, "06b-math-mountains");

    await page.click("#next");
    await page.waitForTimeout(900);
    assert.equal(await page.locator("#cycle-count").textContent(), `${mathStart + 1} / ${rightTotal}`);
    assert.equal(await page.locator("#formula-plaque").isVisible(), true, "Antenna stop should show B&W formula plaque");
    // Click plaque to cycle antenna wave equation live
    await page.click("#formula-plaque");
    await page.waitForTimeout(200);
    assert.equal((await page.evaluate(() => window.__CV__.getState().waveFormula)), "packet");
    await snap(page, "06c-math-antenna");

    // Advance to Grid (third math stop)
    await page.click("#next");
    await page.waitForTimeout(400);
    await page.click("#formula-plaque");
    assert.equal((await page.evaluate(() => window.__CV__.getState().gridFormula)), "gravity");

    // Advance to Sky Overview (fourth math stop) -> plaque hidden, panoramic orbit view
    await page.click("#next");
    await page.waitForTimeout(900);
    assert.equal(await page.locator("#cycle-count").textContent(), `${mathStart + 3} / ${rightTotal}`);
    assert.equal(await page.locator("#formula-plaque").isVisible(), false, "Sky overview stop should not cover view with plaque");
    await snap(page, "06f-sky-overview");

    await page.keyboard.press("Escape");
    await waitForView(page, "hand");

    // 5b. Test TV knobs (independent left/right mountains), 4 holo buttons, and CRT reset
    await page.evaluate(() => window.__CV__.triggerTVControl({ action: "knob", side: "left" }));
    assert.equal((await page.evaluate(() => window.__CV__.getState().leftMountain)), "gabor");
    assert.equal((await page.evaluate(() => window.__CV__.getState().rightMountain)), "harmonic");
    await page.evaluate(() => window.__CV__.triggerTVControl({ action: "figure", index: 0 }));
    await page.waitForTimeout(300);
    assert.equal((await page.evaluate(() => window.__CV__.getState().activeHolo)), 0);
    await snap(page, "06e-tv-holo-figure");
    await page.evaluate(() => window.__CV__.triggerTVControl({ action: "reset" }));
    assert.equal((await page.evaluate(() => window.__CV__.getState().activeHolo)), -1);
    assert.equal((await page.evaluate(() => window.__CV__.getState().leftMountain)), "gabor", "TV reset should only reset the screen, not mountains");

    // 5c. Phone Remote zooms onto 3D TV and renders scannable QR on CRT screen
    await page.click("#remote-toggle");
    await waitForView(page, "tv");
    const qrState = await page.evaluate(() => window.__CV__.getState());
    assert.equal(qrState.tvShowingQR, true, "TV should display QR code on CRT screen");
    assert.match(qrState.remoteUrl, /remote\.html#cv-[a-z0-9]{6}$/, "Remote URL should contain room hash");
    await snap(page, "06g-tv-qr-remote");
    await page.keyboard.press("Escape");
    await waitForView(page, "hand");
    assert.equal((await page.evaluate(() => window.__CV__.getState().tvShowingQR)), false, "Esc should clear QR screen");

    await page.evaluate(() => {
      window.__CV__.handleRemoteCmd({ action: "jumpOverview" });
      window.__CV__.handleRemoteCmd({ action: "orbitDelta", dyaw: 0.4, dpitch: 0.1, ddist: -4 });
    });
    const afterRemote = await page.evaluate(() => window.__CV__.getState());
    assert.equal(afterRemote.view, "right", "jumpOverview should enter diorama overview");
    assert.ok(Math.abs(afterRemote.orbit.yaw - 1.02) < 0.01, "orbitDelta should update yaw");
    await page.evaluate(() => window.__CV__.handleRemoteCmd({ action: "back" }));
    await waitForView(page, "hand");

    // 5b. Interactive TV Apps: 2-column Parsons Problem (#15) & CRT CLI Sandbox (#14)
    await page.evaluate(() => window.__CV__.openParsons());
    await waitForView(page, "tv");
    assert.equal(await page.locator("#parsons-overlay").isVisible(), true, "Parsons overlay should be visible");
    assert.equal(await page.locator("#parsons-overlay .parsons-tray .p-block").count(), 6, "Parsons tray should have 4 valid + 2 distractor blocks");
    const solved = await page.evaluate(() => window.__CV__.solveParsonsForTest());
    assert.equal(solved, true, "Solving Parsons Problem with valid order & indentation should pass");
    await page.waitForTimeout(250);
    await snap(page, "06h-tv-parsons-demo");

    await page.evaluate(() => {
      window.__CV__.openCli();
      window.__CV__.runCliCommand("plot sin(x*3 - t*2) * cos(x*0.7)");
    });
    await page.waitForTimeout(250);
    assert.equal(await page.locator("#cli-overlay").isVisible(), true, "CLI overlay should be visible");
    await snap(page, "06i-tv-cli-sandbox");
    await page.evaluate(() => window.__CV__.closeTVApps());
    await waitForView(page, "hand");

    // 5c. Music Track Switcher (#12) + DJ synth remote commands (#16)
    const initAudio = await page.evaluate(() => window.__CV__.getState());
    assert.equal(initAudio.trackIndex, 0, "Default BGM track should be Felipe's original song (index 0)");
    await page.click("#menu-toggle");
    await page.click("#tracks-toggle");
    assert.equal(await page.locator("#music-drawer").isVisible(), true, "Music drawer should open");
    assert.ok((await page.locator("#md-tracks .md-track").count()) >= 1, "Should expose Original BGM track");
    await page.locator("#md-tracks .md-track").nth(0).click();
    await page.evaluate(() => {
      window.__CV__.handleRemoteCmd({ action: "selectTrack", index: 0 });
      window.__CV__.handleRemoteCmd({ action: "djChord", notes: [52, 59, 62, 66] });
      window.__CV__.handleRemoteCmd({ action: "djDrum", kind: "kick" });
      window.__CV__.handleRemoteCmd({ action: "djParam", patch: { cutoff: 3200 } });
    });
    await page.click("#music-drawer-close");

    // 6. Mobile viewport (375x667) -> no horizontal scroll
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(400);
    const overflow375 = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.equal(overflow375, false, "no horizontal scroll at 375px");
    await snap(page, "07-mobile-hand-375");

    // 7. Standalone phone remote UI renders cleanly at 375x667
    const remotePage = await context.newPage();
    remotePage.on("pageerror", (e) => errors.push(`remote pageerror: ${e.message}`));
    await remotePage.setViewportSize({ width: 375, height: 667 });
    const remoteBase = targetUrl.endsWith("/") ? `${targetUrl}remote.html` : `${targetUrl}/remote.html`;
    await remotePage.goto(`${remoteBase}#cv-test01`, { waitUntil: "domcontentloaded" });
    await remotePage.waitForSelector("#cards-grid .card-btn");
    assert.equal(await remotePage.locator("#cards-grid .card-btn").count(), CARDS.length, "Remote should list all CV cards");
    assert.equal(await remotePage.locator("#orbit-pad").isVisible(), true, "Remote should show orbit touchpad");
    assert.equal(await remotePage.locator("#btn-gyro").isVisible(), true, "Remote should show gyro toggle");
    await remotePage.setViewportSize({ width: 390, height: 860 });
    await remotePage.waitForTimeout(150);
    await snap(remotePage, "08-remote-b-control");
    await remotePage.click("#tab-dj");
    await remotePage.waitForTimeout(150);
    assert.equal(await remotePage.locator("#pane-dj").isVisible(), true, "DJ Synth tab should be visible");
    assert.equal(await remotePage.locator("#pane-dj .dj-pad").count(), 8, "DJ Synth should show 8 scale pads");
    assert.equal(await remotePage.locator("#pane-dj .dj-chord").count(), 4, "DJ Synth should show 4 chord pads");
    assert.equal(await remotePage.locator("#pane-dj .dj-drum").count(), 4, "DJ Synth should show 4 drum pads");
    await snap(remotePage, "09-remote-dj-synth");
    await remotePage.close();

    assert.deepEqual(errors, [], `Unexpected browser errors: ${errors.join("; ")}`);
    console.log("ALL SMOKE CHECKS PASSED");
  } finally {
    await browser.close();
    if (serverInfo) serverInfo.server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
