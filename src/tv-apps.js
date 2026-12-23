// Interactive TV Apps:
// 1. Two-column Parsons Problem demo (ACM ITiCSE 2024) with indentation & meaningful distractors (#15)
// 2. Interactive CRT CLI & lightweight programmable TV sandbox (#14)
import { FELIPE_ASCII } from "./ascii-portrait.js";

// ---------- Safe recursive-descent math evaluator for `plot <expr>` (zero eval/Function) ----------
const SAFE_FUNCS = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, abs: Math.abs,
  sqrt: (v) => Math.sqrt(Math.max(0, v)), exp: Math.exp,
  sign: Math.sign, floor: Math.floor, min: Math.min, max: Math.max,
};

function compileMathExpr(raw) {
  const src = String(raw || "").trim();
  if (!src || src.length > 120) throw new Error("Expression empty or too long");
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (/[0-9.]/.test(ch)) {
      let s = "";
      while (i < src.length && /[0-9.]/.test(src[i])) s += src[i++];
      const n = Number(s);
      if (!Number.isFinite(n)) throw new Error(`Bad number: ${s}`);
      tokens.push({ t: "num", v: n });
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      let id = "";
      while (i < src.length && /[a-zA-Z0-9_]/.test(src[i])) id += src[i++];
      tokens.push({ t: "id", v: id.toLowerCase() });
      continue;
    }
    if ("+-*/^(),".includes(ch)) {
      tokens.push({ t: "op", v: ch });
      i++;
      continue;
    }
    throw new Error(`Unexpected char: ${ch}`);
  }

  let pos = 0;
  const peek = () => tokens[pos];
  const eat = (v) => {
    const tok = tokens[pos];
    if (!tok || (v && tok.v !== v)) throw new Error(`Expected ${v || "token"}`);
    pos++;
    return tok;
  };

  function parseExpr() {
    let left = parseTerm();
    while (peek()?.t === "op" && (peek().v === "+" || peek().v === "-")) {
      const op = eat().v;
      const right = parseTerm();
      const l = left, r = right;
      left = op === "+" ? (x, t) => l(x, t) + r(x, t) : (x, t) => l(x, t) - r(x, t);
    }
    return left;
  }
  function parseTerm() {
    let left = parsePow();
    while (peek()?.t === "op" && (peek().v === "*" || peek().v === "/")) {
      const op = eat().v;
      const right = parsePow();
      const l = left, r = right;
      left = op === "*" ? (x, t) => l(x, t) * r(x, t) : (x, t) => {
        const d = r(x, t);
        return l(x, t) / (Math.abs(d) < 1e-6 ? 1e-6 : d);
      };
    }
    return left;
  }
  function parsePow() {
    const base = parseUnary();
    if (peek()?.t === "op" && peek().v === "^") {
      eat("^");
      const exp = parsePow();
      return (x, t) => Math.pow(base(x, t), exp(x, t));
    }
    return base;
  }
  function parseUnary() {
    if (peek()?.t === "op" && peek().v === "-") { eat("-"); const f = parseUnary(); return (x, t) => -f(x, t); }
    if (peek()?.t === "op" && peek().v === "+") { eat("+"); return parseUnary(); }
    return parsePrimary();
  }
  function parsePrimary() {
    const tok = peek();
    if (!tok) throw new Error("Unexpected end of expression");
    if (tok.t === "num") { eat(); const v = tok.v; return () => v; }
    if (tok.t === "op" && tok.v === "(") {
      eat("(");
      const inner = parseExpr();
      eat(")");
      return inner;
    }
    if (tok.t === "id") {
      eat();
      if (tok.v === "x") return (x) => x;
      if (tok.v === "t") return (_, t) => t;
      if (tok.v === "pi") return () => Math.PI;
      if (SAFE_FUNCS[tok.v] && peek()?.t === "op" && peek().v === "(") {
        const fn = SAFE_FUNCS[tok.v];
        eat("(");
        const args = [parseExpr()];
        while (peek()?.t === "op" && peek().v === ",") { eat(","); args.push(parseExpr()); }
        eat(")");
        return (x, t) => fn(...args.map((a) => a(x, t)));
      }
      throw new Error(`Unknown identifier: ${tok.v}`);
    }
    throw new Error(`Unexpected token: ${tok.v}`);
  }

  const fn = parseExpr();
  if (pos < tokens.length) throw new Error(`Trailing token: ${tokens[pos].v}`);
  // Quick sanity evaluate
  fn(0, 0);
  return fn;
}

// ---------- Parsons Problem definition (authentic 2-column + indentation + 2 meaningful distractors) ----------
const PARSONS_BLOCKS = [
  { id: "def",    code: "def max_of_two(a, b):",    indent: 0, distractor: false },
  { id: "if",     code: "if a > b:",                indent: 1, distractor: false },
  { id: "ret_a",  code: "return a",                 indent: 2, distractor: false },
  { id: "ret_b",  code: "return b",                 indent: 1, distractor: false },
  { id: "d_lt",   code: "if a < b:",                indent: 1, distractor: true,
    hintEs: "Distractor: `if a < b:` devuelve el menor en vez del mayor.",
    hintEn: "Distractor: `if a < b:` returns the smaller value instead of the larger." },
  { id: "d_sum",  code: "return a + b",             indent: 2, distractor: true,
    hintEs: "Distractor: `return a + b` suma ambos valores en vez de devolver el mayor.",
    hintEn: "Distractor: `return a + b` sums both values instead of returning the max." },
];
const PARSONS_SOLUTION = ["def", "if", "ret_a", "ret_b"];

function drawCRTBase(g, W, H, chLabel, rightLabel) {
  const bg = g.createRadialGradient(W * 0.5, H * 0.45, 30, W * 0.5, H * 0.5, W * 0.7);
  bg.addColorStop(0, "#12222c");
  bg.addColorStop(0.65, "#09131a");
  bg.addColorStop(1, "#04090d");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  g.fillStyle = "rgba(8, 22, 30, 0.25)";
  for (let y = 0; y < H; y += 5) g.fillRect(0, y, W, 2);

  g.fillStyle = "rgba(69, 232, 255, 0.12)";
  g.fillRect(24, 20, W - 48, 34);
  g.strokeStyle = "rgba(69, 232, 255, 0.35)";
  g.lineWidth = 1.5;
  g.strokeRect(24, 20, W - 48, 34);
  g.font = "bold 17px Menlo, Consolas, monospace";
  g.textBaseline = "middle";
  g.fillStyle = "#5be4fa";
  g.textAlign = "left";
  g.fillText(chLabel, 38, 37);
  g.fillStyle = "#ffe680";
  g.textAlign = "right";
  g.fillText(rightLabel, W - 38, 37);
  g.textAlign = "left";
}

export function createTVApps({ tv, cards, getLang, onFocusTV, onExitTV, onPlayCard, onCycleMountain }) {
  const parsonsPanel = document.getElementById("parsons-overlay");
  const cliPanel = document.getElementById("cli-overlay");

  let activeMode = null; // null | "parsons" | "cli"

  // ===================== PARSONS PROBLEM STATE =====================
  let tray = [];
  let solution = []; // [{ id, indent }]
  let parsonsStatus = { ok: null, text: "" };

  function resetParsons() {
    const ids = PARSONS_BLOCKS.map((b) => b.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    tray = ids;
    solution = [];
    const es = getLang() === "es";
    parsonsStatus = {
      ok: null,
      text: es
        ? "Arrastra o haz clic en + para mover 4 bloques a la derecha, ajusta indentación (◀ ▶) y presiona Verificar."
        : "Drag or click + to move 4 blocks to the right, adjust indentation (◀ ▶), and press Check.",
    };
    renderParsonsUI();
  }

  function checkParsons() {
    const es = getLang() === "es";
    const distractor = solution.find((s) => PARSONS_BLOCKS.find((b) => b.id === s.id)?.distractor);
    if (distractor) {
      const b = PARSONS_BLOCKS.find((x) => x.id === distractor.id);
      parsonsStatus = { ok: false, text: es ? b.hintEs : b.hintEn };
      renderParsonsUI();
      return false;
    }
    if (solution.length !== PARSONS_SOLUTION.length) {
      parsonsStatus = {
        ok: false,
        text: es
          ? `Faltan bloques: usa exactamente ${PARSONS_SOLUTION.length} líneas válidas (actual: ${solution.length}).`
          : `Expected exactly ${PARSONS_SOLUTION.length} valid blocks (current: ${solution.length}).`,
      };
      renderParsonsUI();
      return false;
    }
    for (let i = 0; i < PARSONS_SOLUTION.length; i++) {
      const expectedId = PARSONS_SOLUTION[i];
      const expectedBlock = PARSONS_BLOCKS.find((b) => b.id === expectedId);
      if (solution[i].id !== expectedId) {
        parsonsStatus = {
          ok: false,
          text: es
            ? `Revisa el orden en la línea ${i + 1}.`
            : `Check block order on line ${i + 1}.`,
        };
        renderParsonsUI();
        return false;
      }
      if (solution[i].indent !== expectedBlock.indent) {
        parsonsStatus = {
          ok: false,
          text: es
            ? `Revisa la indentación Python en la línea ${i + 1} (usa ◀ ▶).`
            : `Check Python indentation on line ${i + 1} (use ◀ ▶).`,
        };
        renderParsonsUI();
        return false;
      }
    }
    parsonsStatus = {
      ok: true,
      text: es
        ? "✓ ¡CORRECTO! max_of_two(7, 3) == 7 · max_of_two(2, 9) == 9"
        : "✓ TESTS PASSED! max_of_two(7, 3) == 7 · max_of_two(2, 9) == 9",
    };
    renderParsonsUI();
    return true;
  }

  function drawParsonsOnCRT(g, W, H) {
    // Clean phosphor backdrop only — interactive Parsons UI renders flush as the CRT screen itself
    const bg = g.createRadialGradient(W * 0.5, H * 0.45, 30, W * 0.5, H * 0.5, W * 0.72);
    bg.addColorStop(0, "#0f212d");
    bg.addColorStop(0.68, "#07131b");
    bg.addColorStop(1, "#040a0f");
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
  }

  function renderParsonsUI() {
    if (!parsonsPanel) return;
    const es = getLang() === "es";
    const titleEl = parsonsPanel.querySelector(".tvapp-title");
    const subEl = parsonsPanel.querySelector(".tvapp-sub");
    const trayHead = parsonsPanel.querySelector(".parsons-tray-head");
    const solHead = parsonsPanel.querySelector(".parsons-sol-head");
    const trayEl = parsonsPanel.querySelector(".parsons-tray");
    const solEl = parsonsPanel.querySelector(".parsons-sol");
    const statusEl = parsonsPanel.querySelector(".parsons-status");
    const checkBtn = parsonsPanel.querySelector("[data-act='check']");
    const resetBtn = parsonsPanel.querySelector("[data-act='reset']");
    const closeBtn = parsonsPanel.querySelector("[data-act='close']");

    titleEl.textContent = es ? "CH 06 // PARSONS PROBLEM · ACM ITiCSE 2024" : "CH 06 // PARSONS PROBLEM · ACM ITiCSE 2024";
    subEl.textContent = es
      ? "Ordena e indenta 4 bloques para que max_of_two(a, b) retorne el mayor. Cuidado: hay 2 distractores."
      : "Arrange & indent 4 blocks so max_of_two(a, b) returns the larger value. Watch out for 2 distractors.";
    trayHead.textContent = es ? "Arrastra / agrega desde aquí" : "Drag / add from here";
    solHead.textContent = es ? "Suelta los bloques aquí (orden + indentación)" : "Drop blocks here (order + indentation)";
    checkBtn.textContent = es ? "▶ Verificar" : "▶ Check";
    resetBtn.textContent = es ? "↺ Reiniciar" : "↺ Reset";
    closeBtn.textContent = es ? "✕ Volver" : "✕ Back";

    trayEl.innerHTML = "";
    tray.forEach((id) => {
      const b = PARSONS_BLOCKS.find((x) => x.id === id);
      const row = document.createElement("div");
      row.className = "p-block";
      row.draggable = true;
      row.dataset.id = id;
      row.innerHTML = `<code>${b.code}</code><button type="button" class="p-btn" title="Add">+</button>`;
      row.addEventListener("dragstart", (e) => {
        row.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", JSON.stringify({ from: "tray", id }));
      });
      row.addEventListener("dragend", () => row.classList.remove("dragging"));
      row.querySelector("button").addEventListener("click", () => {
        tray = tray.filter((x) => x !== id);
        solution.push({ id, indent: 0 });
        parsonsStatus.ok = null;
        renderParsonsUI();
      });
      trayEl.appendChild(row);
    });

    solEl.innerHTML = "";
    if (!solution.length) {
      const empty = document.createElement("div");
      empty.className = "p-empty";
      empty.textContent = es ? "Suelta bloques aquí o haz clic en +" : "Drop blocks here or click +";
      solEl.appendChild(empty);
    }
    solution.forEach((item, idx) => {
      const b = PARSONS_BLOCKS.find((x) => x.id === item.id);
      const row = document.createElement("div");
      row.className = "p-block p-sol-block";
      row.style.marginLeft = `${item.indent * 22}px`;
      row.draggable = true;
      row.innerHTML = `
        <code>${b.code}</code>
        <span class="p-controls">
          <button type="button" class="p-btn" data-op="left" title="Outdent">◀</button>
          <button type="button" class="p-btn" data-op="right" title="Indent">▶</button>
          <button type="button" class="p-btn" data-op="up" title="Move up">▲</button>
          <button type="button" class="p-btn" data-op="down" title="Move down">▼</button>
          <button type="button" class="p-btn p-rm" data-op="rm" title="Remove">×</button>
        </span>`;
      row.addEventListener("dragstart", (e) => {
        row.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", JSON.stringify({ from: "sol", idx, startX: e.clientX }));
      });
      row.addEventListener("dragend", () => row.classList.remove("dragging"));
      row.querySelectorAll("button").forEach((btn) => {
        btn.addEventListener("click", () => {
          const op = btn.dataset.op;
          if (op === "left") item.indent = Math.max(0, item.indent - 1);
          else if (op === "right") item.indent = Math.min(3, item.indent + 1);
          else if (op === "up" && idx > 0) [solution[idx - 1], solution[idx]] = [solution[idx], solution[idx - 1]];
          else if (op === "down" && idx < solution.length - 1) [solution[idx + 1], solution[idx]] = [solution[idx], solution[idx + 1]];
          else if (op === "rm") { solution.splice(idx, 1); tray.push(item.id); }
          parsonsStatus.ok = null;
          renderParsonsUI();
        });
      });
      solEl.appendChild(row);
    });

    statusEl.textContent = parsonsStatus.text;
    statusEl.className = "parsons-status" + (parsonsStatus.ok === true ? " ok" : parsonsStatus.ok === false ? " err" : "");
  }

  if (parsonsPanel) {
    const trayZone = parsonsPanel.querySelector(".parsons-tray");
    const solZone = parsonsPanel.querySelector(".parsons-sol");

    const computeDropSlot = (clientY) => {
      const blocks = [...solZone.querySelectorAll(".p-sol-block")];
      let targetIdx = blocks.length;
      for (let i = 0; i < blocks.length; i++) {
        const rect = blocks[i].getBoundingClientRect();
        if (clientY < rect.top + rect.height * 0.5) { targetIdx = i; break; }
      }
      return targetIdx;
    };
    const computeDropIndent = (clientX) => {
      const rect = solZone.getBoundingClientRect();
      return Math.max(0, Math.min(3, Math.floor((clientX - rect.left - 18) / 26)));
    };

    solZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      solZone.classList.add("drag-over");
    });
    solZone.addEventListener("dragleave", (e) => {
      if (!solZone.contains(e.relatedTarget)) solZone.classList.remove("drag-over");
    });
    solZone.addEventListener("drop", (e) => {
      e.preventDefault();
      solZone.classList.remove("drag-over");
      try {
        const data = JSON.parse(e.dataTransfer.getData("text/plain"));
        const targetIdx = computeDropSlot(e.clientY);
        const indent = computeDropIndent(e.clientX);
        if (data.from === "tray" && tray.includes(data.id)) {
          tray = tray.filter((x) => x !== data.id);
          solution.splice(targetIdx, 0, { id: data.id, indent });
          parsonsStatus.ok = null;
          renderParsonsUI();
        } else if (data.from === "sol" && Number.isInteger(data.idx) && solution[data.idx]) {
          const [moved] = solution.splice(data.idx, 1);
          const adjustedIdx = data.idx < targetIdx ? targetIdx - 1 : targetIdx;
          const dx = Number.isFinite(data.startX) ? e.clientX - data.startX : 0;
          const deltaIndent = Math.abs(dx) >= 18 ? Math.round(dx / 26) : 0;
          moved.indent = Math.max(0, Math.min(3, moved.indent + deltaIndent));
          solution.splice(adjustedIdx, 0, moved);
          parsonsStatus.ok = null;
          renderParsonsUI();
        }
      } catch { /* ignore malformed drag payloads */ }
    });

    trayZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      trayZone.classList.add("drag-over");
    });
    trayZone.addEventListener("dragleave", (e) => {
      if (!trayZone.contains(e.relatedTarget)) trayZone.classList.remove("drag-over");
    });
    trayZone.addEventListener("drop", (e) => {
      e.preventDefault();
      trayZone.classList.remove("drag-over");
      try {
        const data = JSON.parse(e.dataTransfer.getData("text/plain"));
        if (data.from === "sol" && Number.isInteger(data.idx) && solution[data.idx]) {
          const [removed] = solution.splice(data.idx, 1);
          tray.push(removed.id);
          parsonsStatus.ok = null;
          renderParsonsUI();
        }
      } catch { /* ignore malformed drag payloads */ }
    });

    parsonsPanel.querySelector("[data-act='check']").addEventListener("click", checkParsons);
    parsonsPanel.querySelector("[data-act='reset']").addEventListener("click", resetParsons);
    parsonsPanel.querySelector("[data-act='close']").addEventListener("click", () => closeAll(false));
  }

  // ===================== INTERACTIVE CRT CLI & SANDBOX =====================
  let cliLines = [];
  let cliVisual = { kind: "terminal", expr: "", fn: null }; // "terminal" | "neofetch" | "plot" | "shader"
  let shaderName = "lissajous";
  const cliHistory = [];
  let histIdx = -1;
  let cliDraft = "";

  function pushCli(text, color = "#a8e8f8") {
    for (const line of String(text).split("\n")) {
      cliLines.push({ text: line, color });
    }
    if (cliLines.length > 16) cliLines = cliLines.slice(-16);
  }

  const CLI_CATALOG = [
    "help", "neofetch", "whoami", "ls", "cat thesis.bib", "parsons",
    "plot sin(x*3 - t*2) * cos(x*0.7)", "shader lissajous", "shader matrix", "shader plasma",
    "play frust", "holo 0", "holo off", "mountains left",
    "copy linkedin", "copy source", "copy frust", "copy email", "open frust", "open github", "open linkedin", "clear", "exit",
  ];

  function runCliCommand(raw) {
    const cmd = String(raw || "").trim().replace(/^\/+/, "");
    if (!cmd) return;
    cliHistory.unshift(cmd);
    histIdx = -1;
    pushCli(`$ ${cmd}`, "#ffe680");

    const parts = cmd.split(/\s+/);
    const head = parts[0].toLowerCase();
    const rest = cmd.slice(parts[0].length).trim();

    if (head === "help") {
      cliVisual = { kind: "terminal" };
      pushCli("Commands: neofetch | whoami | ls | cat thesis.bib | parsons", "#56e6ae");
      pushCli("TV Synth: plot sin(x*3-t*2) | shader lissajous|matrix|plasma", "#5be4fa");
      pushCli("Control : play <chip> | holo <0-3|off> | mountains left|right", "#e4a4f2");
      pushCli("Links   : open github|linkedin|credly|acm | clear | exit", "#a8e8f8");
    } else if (head === "neofetch") {
      cliVisual = { kind: "neofetch" };
      pushCli("Rendering neofetch on CRT...", "#56e6ae");
    } else if (head === "whoami") {
      cliVisual = { kind: "terminal" };
      pushCli("Felipe Sanhueza Celis — CS Engineer & Master's in CS (U. de Chile)", "#5be4fa");
      pushCli("AWS Solutions Architect Associate · Published Author (ACM ITiCSE 2024)", "#ffe680");
    } else if (head === "ls") {
      cliVisual = { kind: "terminal" };
      pushCli("profile/  frust-finops/  fonis-imfd/  spel-plantsat/  skills.json", "#8ef6ff");
      pushCli("teaching/ thesis.bib     aws-saa.cert gallery-3d/     contact.vcf", "#8ef6ff");
    } else if (head === "cat" && rest.toLowerCase().includes("thesis")) {
      cliVisual = { kind: "terminal" };
      pushCli("@inproceedings{sanhueza2024parsons,", "#ffe680");
      pushCli("  author = {Sanhueza, Felipe and ...},", "#a8e8f8");
      pushCli("  title  = {Acceptance & Effectiveness of Parsons Problems},", "#a8e8f8");
      pushCli("  booktitle = {ACM ITiCSE 2024}, doi = {10.1145/3649217.3653590}", "#56e6ae");
      pushCli("}", "#ffe680");
    } else if (head === "plot") {
      const expr = rest || "sin(x*3 - t*2) * cos(x*0.7)";
      try {
        const fn = compileMathExpr(expr);
        cliVisual = { kind: "plot", expr, fn };
        pushCli(`Plotting y(x,t) = ${expr}`, "#56e6ae");
      } catch (err) {
        pushCli(`Syntax error: ${err.message}`, "#ff7a9e");
      }
    } else if (head === "shader") {
      const s = (parts[1] || "lissajous").toLowerCase();
      if (["lissajous", "matrix", "plasma"].includes(s)) {
        shaderName = s;
        cliVisual = { kind: "shader" };
        pushCli(`CRT shader active: ${s}`, "#56e6ae");
      } else {
        pushCli("Shaders available: lissajous | matrix | plasma", "#ffe680");
      }
    } else if (head === "parsons") {
      openParsons();
      return;
    } else if (head === "holo") {
      const arg = (parts[1] || "0").toLowerCase();
      if (arg === "off") {
        const cur = tv.getActiveHolo();
        if (cur >= 0) tv.setHolo(cur);
        pushCli("Hologram off.", "#a8e8f8");
      } else {
        const parsed = Number(arg);
        const idx = Number.isInteger(parsed) ? Math.max(0, Math.min(3, parsed)) : -1;
        if (idx < 0) {
          pushCli("Usage: holo <0|1|2|3|off>", "#ff7a9e");
        } else {
          tv.setHolo(idx);
          pushCli(`Toggled 3D hologram #${idx}.`, "#56e6ae");
        }
      }
    } else if (head === "mountains") {
      const side = (parts[1] || "left").toLowerCase() === "right" ? "right" : "left";
      onCycleMountain?.(side);
      pushCli(`Cycled ${side} mountain equation.`, "#5be4fa");
    } else if (head === "play") {
      const q = rest.toLowerCase();
      let idx = q
        ? cards.findIndex((c) => `${c.es.title} ${c.en.title}`.toLowerCase().includes(q))
        : -1;
      if (q && idx < 0) {
        idx = cards.findIndex((c) =>
          `${c.es.sub || ""} ${c.en.sub || ""} ${c.es.body || ""} ${c.en.body || ""}`
            .toLowerCase()
            .includes(q)
        );
      }
      if (q && idx >= 0) {
        closeAll();
        onPlayCard?.(idx);
        return;
      }
      pushCli("Usage: play frust | play spel | play skills | play tesis | play gallery", "#ffe680");
    } else if (head === "copy") {
      const targetKey = (parts[1] || "").toLowerCase();
      const email = [115,97,110,104,117,101,122,97,102,99,101,64,103,109,97,105,108,46,99,111,109].map((c) => String.fromCharCode(c)).join("");
      const map = {
        linkedin: "https://www.linkedin.com/in/sanhuezafce",
        source: "https://github.com/Sanhuezafce/sanhuezafce.github.io",
        github: "https://github.com/Sanhuezafce/sanhuezafce.github.io",
        frust: "https://www.frust.co",
        email,
      };
      const val = map[targetKey];
      if (val) {
        pushCli(`${targetKey}: ${val}`, "#8ef6ff");
        const fallbackSelect = () => {
          if (cliInput) {
            cliInput.value = val;
            cliDraft = val;
            cliInput.focus();
            cliInput.select();
          }
          pushCli("Selected in input bar below — press Ctrl/Cmd+C to copy.", "#ffe680");
          syncCliOutputDOM();
        };
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(val).then(
            () => { pushCli("✓ Copied to clipboard.", "#56e6ae"); syncCliOutputDOM(); },
            fallbackSelect
          );
        } else {
          fallbackSelect();
        }
      } else {
        pushCli("Usage: copy linkedin | copy source | copy frust | copy email", "#ffe680");
      }
    } else if (head === "open") {
      const map = {
        frust: "https://www.frust.co",
        github: "https://github.com/sanhuezafce",
        linkedin: "https://www.linkedin.com/in/sanhuezafce",
        credly: "https://www.credly.com/badges/25c1858d-81ee-4d40-a3f1-2b8d7f3e47f8/linked_in?t=syosmu",
        acm: "https://dl.acm.org/doi/10.1145/3649217.3653590",
      };
      const url = map[(parts[1] || "").toLowerCase()];
      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
        pushCli(`Opened ${parts[1]} ↗`, "#56e6ae");
      } else {
        pushCli("Targets: open github | linkedin | credly | acm", "#ffe680");
      }
    } else if (head === "clear") {
      cliLines = [];
      cliVisual = { kind: "terminal" };
    } else if (head === "exit" || head === "quit") {
      closeAll();
      return;
    } else {
      pushCli(`Command not found: ${head} (try 'help', 'neofetch', or 'plot sin(x*3-t*2)')`, "#ff7a9e");
    }
    syncCliOutputDOM();
  }

  function drawCliOnCRT(g, W, H, now) {
    drawCRTBase(g, W, H, "CRT // TERMINAL SANDBOX", cliVisual.kind.toUpperCase());

    if (cliVisual.kind === "neofetch") {
      const rows = FELIPE_ASCII.length;
      const cols = FELIPE_ASCII[0].length;
      const px = Math.floor(Math.min(240 / (cols * 0.6), 310 / rows));
      g.font = `bold ${px}px Menlo, Consolas, monospace`;
      g.textAlign = "center";
      for (let r = 0; r < rows; r++) {
        const t = r / Math.max(rows - 1, 1);
        g.fillStyle = `rgb(${Math.round(255 * t)}, ${Math.round(238 * (1 - t * 0.6))}, 255)`;
        g.fillText(FELIPE_ASCII[r], 165, 82 + r * px);
      }
      g.textAlign = "left";
      const specs = [
        ["felipe@sanhuezafce.github.io", "#ff55dc"],
        ["----------------------------", "#45e8ff"],
        ["Role   : CS Eng. & Master's in CS", "#ffe680"],
        ["Alma   : Univ. de Chile (DCC)", "#e8f6ff"],
        ["Cloud  : AWS SAA · FinOps", "#56e6ae"],
        ["Space  : PlantSat 3U · SUCHAI", "#8ef6ff"],
        ["Paper  : ACM ITiCSE 2024", "#ffe680"],
        ["Stack  : Python · TS · WebGL", "#e8f6ff"],
        ["Try    : plot sin(x*3-t*2)", "#56e6ae"],
      ];
      g.font = "bold 19px Menlo, Consolas, monospace";
      specs.forEach(([txt, col], i) => {
        g.fillStyle = col;
        g.fillText(txt, 326, 98 + i * 31);
      });
      return;
    }

    if (cliVisual.kind === "plot" && cliVisual.fn) {
      // Grid axes
      const ox = 48, oy = 84, pw = W - 96, ph = 330;
      g.strokeStyle = "rgba(69, 232, 255, 0.22)";
      g.lineWidth = 1;
      g.strokeRect(ox, oy, pw, ph);
      g.beginPath();
      g.moveTo(ox, oy + ph / 2); g.lineTo(ox + pw, oy + ph / 2);
      g.moveTo(ox + pw / 2, oy); g.lineTo(ox + pw / 2, oy + ph);
      g.stroke();

      // Glowing waveform
      g.strokeStyle = "#56e6ae";
      g.lineWidth = 3.5;
      g.beginPath();
      const samples = 180;
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const x = (u * 2 - 1) * Math.PI * 2;
        let y = 0;
        try { y = cliVisual.fn(x, now); } catch { y = 0; }
        if (!Number.isFinite(y)) y = 0;
        const clamped = Math.max(-2.2, Math.min(2.2, y));
        const px = ox + u * pw;
        const py = oy + ph / 2 - (clamped / 2.2) * (ph * 0.44);
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.stroke();

      g.font = "bold 19px Menlo, Consolas, monospace";
      g.fillStyle = "#ffe680";
      g.fillText(`y(x, t) = ${cliVisual.expr}`, 48, 452);
      return;
    }

    if (cliVisual.kind === "shader") {
      if (shaderName === "lissajous") {
        g.strokeStyle = "#ff55dc";
        g.lineWidth = 3;
        g.beginPath();
        for (let i = 0; i <= 260; i++) {
          const a = (i / 260) * Math.PI * 2;
          const px = W / 2 + Math.sin(3 * a + now * 1.4) * 260;
          const py = H / 2 + 16 + Math.sin(4 * a + now * 0.9) * 165;
          if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.stroke();
        g.strokeStyle = "rgba(69, 232, 255, 0.7)";
        g.lineWidth = 1.8;
        g.beginPath();
        for (let i = 0; i <= 260; i++) {
          const a = (i / 260) * Math.PI * 2;
          const px = W / 2 + Math.sin(5 * a - now) * 200;
          const py = H / 2 + 16 + Math.cos(3 * a + now * 1.2) * 130;
          if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.stroke();
      } else if (shaderName === "matrix") {
        g.font = "bold 18px Menlo, Consolas, monospace";
        const chars = "01アイウエオλΣπΩ{}[]";
        for (let c = 0; c < 34; c++) {
          const x = 34 + c * 21;
          const headY = ((now * (90 + (c % 5) * 35) + c * 73) % 420) + 70;
          for (let k = 0; k < 10; k++) {
            const y = headY - k * 20;
            if (y < 70 || y > H - 24) continue;
            g.fillStyle = k === 0 ? "#eafff4" : `rgba(86, 230, 174, ${Math.max(0.08, 1 - k * 0.11)})`;
            const ch = chars[(Math.floor(now * 6) + c * 7 + k * 3) % chars.length];
            g.fillText(ch, x, y);
          }
        }
      } else {
        // Retro plasma grid
        for (let ix = 0; ix < 24; ix++) {
          for (let iy = 0; iy < 14; iy++) {
            const v = Math.sin(ix * 0.35 + now * 2.1) + Math.cos(iy * 0.45 - now * 1.7) + Math.sin((ix + iy) * 0.28 + now);
            const hue = (v * 55 + 240) % 360;
            g.fillStyle = `hsla(${hue}, 82%, 58%, 0.72)`;
            g.fillRect(36 + ix * 29, 76 + iy * 28, 25, 24);
          }
        }
      }
      return;
    }

    // Default terminal log view — wrapped cleanly inside the upper CRT viewport above #cli-overlay
    g.font = "bold 17px Menlo, Consolas, monospace";
    const maxCols = 66;
    const wrapped = [];
    for (const l of cliLines) {
      const txt = String(l.text || "");
      if (txt.length <= maxCols) {
        wrapped.push({ text: txt, color: l.color });
      } else {
        for (let pos = 0; pos < txt.length; pos += maxCols) {
          wrapped.push({ text: txt.slice(pos, pos + maxCols), color: l.color });
        }
      }
    }
    const visible = wrapped.slice(-10);
    visible.forEach((l, i) => {
      g.fillStyle = l.color;
      g.fillText(l.text, 34, 84 + i * 26);
    });
    const blink = Math.floor(now * 2.4) % 2 === 0 ? "█" : "";
    g.fillStyle = "#56e6ae";
    g.fillText(`$ ${cliDraft.slice(-60)}${blink}`, 34, 84 + visible.length * 26);
  }

  function syncCliOutputDOM() {
    if (!cliPanel) return;
    const out = cliPanel.querySelector(".cli-log");
    if (!out) return;
    out.innerHTML = "";
    cliLines.slice(-5).forEach((l) => {
      const div = document.createElement("div");
      div.style.color = l.color;
      div.textContent = l.text;
      out.appendChild(div);
    });
  }

  if (cliPanel) {
    const form = cliPanel.querySelector("form");
    const input = cliPanel.querySelector("input");
    const suggestEl = cliPanel.querySelector(".cli-suggest");
    const updateSuggestions = () => {
      if (!suggestEl) return;
      const val = input.value.trim();
      if (!val.startsWith("/")) { suggestEl.hidden = true; return; }
      const q = val.slice(1).toLowerCase();
      const matches = CLI_CATALOG.filter((c) => !q || c.toLowerCase().includes(q)).slice(0, 10);
      if (!matches.length) { suggestEl.hidden = true; return; }
      suggestEl.innerHTML = "";
      matches.forEach((m) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = `/${m}`;
        b.addEventListener("click", () => {
          suggestEl.hidden = true;
          input.value = "";
          cliDraft = "";
          runCliCommand(m);
          input.focus();
        });
        suggestEl.appendChild(b);
      });
      suggestEl.hidden = false;
    };
    input.addEventListener("input", () => {
      cliDraft = input.value;
      updateSuggestions();
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (suggestEl) suggestEl.hidden = true;
      runCliCommand(input.value);
      input.value = "";
      cliDraft = "";
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp" && cliHistory.length) {
        e.preventDefault();
        histIdx = Math.min(cliHistory.length - 1, histIdx + 1);
        input.value = cliHistory[histIdx];
        cliDraft = input.value;
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        histIdx = Math.max(-1, histIdx - 1);
        input.value = histIdx >= 0 ? cliHistory[histIdx] : "";
        cliDraft = input.value;
      } else if (e.key === "Escape") {
        closeAll();
      }
    });
    // Allow typing straight onto the TV whenever CLI is open without stealing focus from buttons/links
    window.addEventListener("keydown", (e) => {
      if (activeMode !== "cli" || document.activeElement === input) return;
      const tag = document.activeElement?.tagName;
      if (tag === "BUTTON" || tag === "A" || tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.length === 1 || e.key === "Backspace") {
        input.focus();
      }
    });
    cliPanel.querySelectorAll("[data-cmd]").forEach((btn) => {
      btn.addEventListener("click", () => {
        runCliCommand(btn.dataset.cmd);
        input.focus();
      });
    });
    cliPanel.querySelector("[data-act='close']").addEventListener("click", () => closeAll(false));
  }

  function openParsons() {
    closeAll(true);
    activeMode = "parsons";
    onFocusTV?.();
    resetParsons();
    if (parsonsPanel) parsonsPanel.hidden = false;
    tv.setCustomDraw(drawParsonsOnCRT, { animated: false });
  }

  function openCli() {
    closeAll(true);
    activeMode = "cli";
    onFocusTV?.();
    if (!cliLines.length) {
      pushCli("FelipeOS v3.0 CRT Sandbox — type '/' for suggestions", "#5be4fa");
      pushCli("Commands: neofetch | whoami | ls | cat thesis.bib | parsons", "#56e6ae");
      pushCli("TV Synth: plot sin(x*3-t*2) | shader lissajous|matrix|plasma", "#5be4fa");
      pushCli("Control : play <chip> | holo <0-3|off> | mountains left|right", "#e4a4f2");
      pushCli("Links   : open github|linkedin|credly|acm | clear | exit", "#a8e8f8");
    }
    syncCliOutputDOM();
    if (cliPanel) {
      cliPanel.hidden = false;
      cliPanel.querySelector("input")?.focus();
    }
    tv.setCustomDraw(drawCliOnCRT);
  }

  let lastRectKey = "";
  function closeAll(silent = false) {
    const wasActive = Boolean(activeMode);
    activeMode = null;
    lastRectKey = "";
    if (parsonsPanel) parsonsPanel.hidden = true;
    if (cliPanel) cliPanel.hidden = true;
    tv.clearCustomDraw();
    if (wasActive && !silent) onExitTV?.();
  }

  function syncScreenRect(rect) {
    if (!activeMode) return;
    const panel = activeMode === "parsons" ? parsonsPanel : cliPanel;
    if (!panel) return;
    if (!rect || rect.width < 460 || rect.height < 320) {
      const key = `${activeMode}:fallback`;
      if (key === lastRectKey) return;
      lastRectKey = key;
      panel.classList.remove("in-crt");
      panel.style.left = "";
      panel.style.top = "";
      panel.style.width = "";
      panel.style.height = "";
      panel.style.bottom = "";
      panel.style.transform = "";
      return;
    }
    const L = Math.floor(rect.left);
    const T = Math.floor(rect.top);
    const W = Math.ceil(rect.width);
    const H = Math.ceil(rect.height);
    const key = `${activeMode}:${L},${T},${W},${H}`;
    if (key === lastRectKey) return;
    lastRectKey = key;
    panel.classList.add("in-crt");
    panel.style.left = `${L}px`;
    panel.style.top = `${T}px`;
    panel.style.width = `${W}px`;
    panel.style.height = `${H}px`;
    panel.style.bottom = "auto";
    panel.style.transform = "none";
  }

  return {
    openParsons,
    openCli,
    closeAll,
    syncScreenRect,
    isActive: () => Boolean(activeMode),
    getMode: () => activeMode,
    runCliCommand,
    checkParsons,
    solveParsonsForTest() {
      tray = PARSONS_BLOCKS.filter((b) => b.distractor).map((b) => b.id);
      solution = PARSONS_SOLUTION.map((id) => ({
        id,
        indent: PARSONS_BLOCKS.find((b) => b.id === id).indent,
      }));
      return checkParsons();
    },
    setLang() {
      if (activeMode === "parsons") renderParsonsUI();
    },
  };
}
