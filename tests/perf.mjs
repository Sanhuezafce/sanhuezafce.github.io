// Deterministic, repeatable performance benchmark for onepage-cv.
// Usage:
//   npm run perf                                  (runs all 6 deterministic scenarios)
//   PERF_FRAMES=120 npm run perf                  (custom frame window per scenario)
//   PERF_OUT=/tmp/perf.json npm run perf          (save JSON report)
//   PERF_BASELINE=/tmp/base.json npm run perf     (compare against a saved baseline)
//   URL=https://sanhuezafce.github.io npm run perf
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { CARDS } from "../src/cv-data.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FRAMES = Math.max(30, Number(process.env.PERF_FRAMES || 90));
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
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
    "/home/ubuntu/.cache/ms-playwright/chromium-1194/chrome-linux/chrome",
  ];
  for (const c of candidates) if (fs.existsSync(c)) return c;
  return undefined;
}

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      const safePath = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, "");
      let filePath = path.join(ROOT, safePath === "/" ? "index.html" : safePath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) filePath = path.join(filePath, "index.html");
      if (!fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, url: `http://127.0.0.1:${port}` });
    });
  });
}

function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx];
}

async function waitForView(page, expected, timeoutMs = 8000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const v = await page.evaluate(() => window.__CV__.getState().view);
    if (v === expected) return;
    await page.waitForTimeout(80);
  }
  throw new Error(`Timed out waiting for view="${expected}"`);
}

async function measureScenario(page, name, setupFn) {
  process.stderr.write(`[perf] running ${name} (${FRAMES} frames)...\n`);
  await setupFn();
  // Settle camera / initial transition deterministically
  await page.waitForTimeout(450);

  const raw = await page.evaluate(async (frameCount) => {
    const deltas = [];
    let longTasks = 0;
    let domStyleWrites = 0;

    // Observe long tasks (>50ms main-thread blocks that cause audio underruns)
    let po = null;
    try {
      po = new PerformanceObserver((list) => {
        longTasks += list.getEntries().length;
      });
      po.observe({ entryTypes: ["longtask"] });
    } catch { /* unsupported */ }

    // Count style attribute mutations on TV app panels during the steady-state window
    const mo = new MutationObserver((muts) => {
      domStyleWrites += muts.length;
    });
    for (const id of ["parsons-overlay", "cli-overlay"]) {
      const el = document.getElementById(id);
      if (el) mo.observe(el, { attributes: true, attributeFilter: ["style"] });
    }

    const perfStart = window.__CV__?.getPerfInfo?.() || null;

    await new Promise((resolve) => {
      let prev = performance.now();
      let n = 0;
      function step(ts) {
        if (n > 0) deltas.push(ts - prev);
        prev = ts;
        n++;
        if (n <= frameCount) requestAnimationFrame(step);
        else resolve();
      }
      requestAnimationFrame(step);
    });

    mo.disconnect();
    try { po?.disconnect(); } catch { /* ignore */ }
    const perfEnd = window.__CV__?.getPerfInfo?.() || null;
    const heapMB = performance.memory ? +(performance.memory.usedJSHeapSize / (1024 * 1024)).toFixed(1) : null;

    return { deltas, longTasks, domStyleWrites, perfStart, perfEnd, heapMB };
  }, FRAMES);

  const sorted = [...raw.deltas].sort((a, b) => a - b);
  const sum = raw.deltas.reduce((a, b) => a + b, 0);
  const mean = sum / Math.max(1, raw.deltas.length);
  const fps = 1000 / Math.max(0.001, mean);
  const jank33 = raw.deltas.filter((d) => d > 33.34).length;
  const jank50 = raw.deltas.filter((d) => d > 50).length;
  const drawCalls = raw.perfEnd?.calls ?? null;
  const triangles = raw.perfEnd?.triangles ?? null;
  const crtUploads = raw.perfStart && raw.perfEnd && raw.perfEnd.crtUploads != null
    ? raw.perfEnd.crtUploads - raw.perfStart.crtUploads
    : null;

  return {
    name,
    frames: raw.deltas.length,
    avgFps: +fps.toFixed(1),
    p50Ms: +percentile(sorted, 50).toFixed(2),
    p95Ms: +percentile(sorted, 95).toFixed(2),
    p99Ms: +percentile(sorted, 99).toFixed(2),
    maxMs: +(sorted[sorted.length - 1] || 0).toFixed(2),
    jank33,
    jank50,
    longTasks: raw.longTasks,
    domStyleWrites: raw.domStyleWrites,
    crtUploads,
    drawCalls,
    triangles,
    heapMB: raw.heapMB,
  };
}

async function run() {
  const externalUrl = process.env.URL;
  const srv = externalUrl ? null : await startStaticServer();
  const baseUrl = externalUrl || srv.url;
  const executablePath = findBrowser();

  const browser = await chromium.launch({
    headless: true,
    executablePath,
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-webgl",
      "--ignore-gpu-blocklist",
      "--no-sandbox",
      "--autoplay-policy=no-user-gesture-required",
    ],
  });

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    // Deterministic PRNG seed & fixed English locale before app scripts execute
    await context.addInitScript(() => {
      let s = 421337;
      Math.random = () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 0x100000000;
      };
      try {
        localStorage.setItem("cv-lang", "en");
        localStorage.setItem("cv-bgm-muted", "0");
        localStorage.setItem("cv-tour-done", "1");
      } catch { /* ignore */ }
    });

    const page = await context.newPage();
    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await page.waitForFunction(() => Boolean(window.__CV__), { timeout: 15000 });
    await page.waitForTimeout(600);

    const tvIdx = CARDS.findIndex((c) => c.target === "tv");
    const bookIdx = CARDS.findIndex((c) => c.target === "book");
    const demoIdx = CARDS.findIndex((c) => c.target === "right");
    const backstageIdx = CARDS.findIndex((c) => c.target === "backstage");

    const results = [];

    results.push(await measureScenario(page, "1. idle_hand", async () => {
      await page.keyboard.press("Escape");
      await waitForView(page, "hand");
    }));

    results.push(await measureScenario(page, "2. book_education", async () => {
      await page.evaluate((i) => window.__CV__.playCard(i), bookIdx);
      await waitForView(page, "book");
    }));

    results.push(await measureScenario(page, "3. tv_programming", async () => {
      await page.keyboard.press("Escape");
      await waitForView(page, "hand");
      await page.evaluate((i) => window.__CV__.playCard(i), tvIdx);
      await waitForView(page, "tv");
    }));

    results.push(await measureScenario(page, "4. tv_parsons", async () => {
      await page.evaluate(() => window.__CV__.openParsons());
      await page.waitForTimeout(300);
    }));

    results.push(await measureScenario(page, "5. tv_cli_plot", async () => {
      await page.evaluate(() => {
        window.__CV__.openCli();
        window.__CV__.runCliCommand("plot sin(x*3-t*2)");
      });
      await page.waitForTimeout(300);
    }));

    results.push(await measureScenario(page, "6. demo_gallery", async () => {
      await page.evaluate(() => window.__CV__.closeTVApps());
      await page.keyboard.press("Escape");
      await waitForView(page, "hand");
      await page.evaluate((i) => window.__CV__.playCard(i), demoIdx);
      await waitForView(page, "right");
    }));

    results.push(await measureScenario(page, "7. backstage_hobbies", async () => {
      await page.keyboard.press("Escape");
      await waitForView(page, "hand");
      await page.evaluate((i) => window.__CV__.playCard(i), backstageIdx);
      await waitForView(page, "backstage");
    }));

    const report = {
      timestamp: new Date().toISOString(),
      framesPerScenario: FRAMES,
      viewport: "1440x900",
      renderer: "Chromium Headless (SwiftShader)",
      results,
    };

    console.log(`\nDeterministic Performance Report (${FRAMES} frames/scenario @ 1440x900)\n`);
    console.log(
      "| Scenario | Avg FPS | p50 ms | p95 ms | p99 ms | >33ms | >50ms | LongTasks | StyleWrites | CRT Uploads | Calls |"
    );
    console.log("|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
    for (const r of results) {
      console.log(
        `| ${r.name} | ${r.avgFps} | ${r.p50Ms} | ${r.p95Ms} | ${r.p99Ms} | ${r.jank33} | ${r.jank50} | ${r.longTasks} | ${r.domStyleWrites} | ${r.crtUploads ?? "-"} | ${r.drawCalls ?? "-"} |`
      );
    }

    if (process.env.PERF_BASELINE && fs.existsSync(process.env.PERF_BASELINE)) {
      const base = JSON.parse(fs.readFileSync(process.env.PERF_BASELINE, "utf8"));
      console.log("\nDelta vs Baseline:");
      for (const r of results) {
        const b = (base.results || []).find((x) => x.name === r.name);
        if (!b) continue;
        const dP95 = +(r.p95Ms - b.p95Ms).toFixed(2);
        const dWrites = r.domStyleWrites - b.domStyleWrites;
        const dUploads = (r.crtUploads ?? 0) - (b.crtUploads ?? 0);
        console.log(
          `  ${r.name}: p95 ${b.p95Ms}ms -> ${r.p95Ms}ms (${dP95 >= 0 ? "+" : ""}${dP95}ms), styleWrites ${b.domStyleWrites} -> ${r.domStyleWrites} (${dWrites >= 0 ? "+" : ""}${dWrites}), crtUploads ${b.crtUploads ?? "-"} -> ${r.crtUploads ?? "-"} (${dUploads >= 0 ? "+" : ""}${dUploads})`
        );
      }
    }

    if (process.env.PERF_OUT) {
      fs.writeFileSync(process.env.PERF_OUT, JSON.stringify(report, null, 2));
      console.log(`\nSaved JSON report to ${process.env.PERF_OUT}`);
    }
  } finally {
    await browser.close();
    if (srv) srv.server.close();
  }
}

run().catch((err) => {
  console.error("PERF BENCHMARK FAILED:", err);
  process.exit(1);
});
