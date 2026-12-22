import { CARDS } from "./cv-data.js";

const roomId = (window.location.hash || "").replace(/^#/, "").trim();
const statusEl = document.getElementById("status");
const nowLabel = document.getElementById("now-label");
const btnBgm = document.getElementById("btn-bgm");
const btnLang = document.getElementById("btn-lang");
const btnPrev = document.getElementById("btn-prev");
const btnNext = document.getElementById("btn-next");
const btnFormula = document.getElementById("btn-formula");
const btnBack = document.getElementById("btn-back");
const btnKnobL = document.getElementById("btn-knob-l");
const btnKnobR = document.getElementById("btn-knob-r");
const valKnobL = document.getElementById("val-knob-l");
const valKnobR = document.getElementById("val-knob-r");
const btnReset = document.getElementById("btn-reset");
const btnOverview = document.getElementById("btn-overview");
const btnGyro = document.getElementById("btn-gyro");
const btnZoomIn = document.getElementById("btn-zoom-in");
const btnZoomOut = document.getElementById("btn-zoom-out");
const orbitPad = document.getElementById("orbit-pad");
const padHint = document.getElementById("pad-hint");
const padDot = document.getElementById("pad-dot");
const cardsGrid = document.getElementById("cards-grid");
const holoBtns = [...document.querySelectorAll("[data-holo]")];

let state = {
  lang: "es",
  bgmOn: true,
  playedIndex: null,
  activeHolo: -1,
  leftMountainName: "Harmonic fBm",
  rightMountainName: "Harmonic fBm",
  nowLabel: "",
  isOverview: false,
  cards: CARDS.map((c, i) => ({
    i, rank: c.rank, suit: c.suit, style: c.style, title: c.es.title,
  })),
};

let conn = null;
let peer = null;
let gyroOn = false;
let gyroLast = null;
let gyroLastSend = 0;

function buzz(ms = 12) {
  try { navigator.vibrate?.(ms); } catch { /* ignore */ }
}

function setStatus(text, cls = "") {
  statusEl.textContent = text;
  statusEl.className = `status ${cls}`.trim();
}

function sendCmd(action, payload = {}) {
  buzz(12);
  if (!conn || !conn.open) return;
  try {
    conn.send({ type: "cmd", action, ...payload });
  } catch { /* ignore transient send error */ }
}

function renderCards() {
  const list = state.cards && state.cards.length ? state.cards : CARDS.map((c, i) => ({
    i, rank: c.rank, suit: c.suit, style: c.style, title: (c[state.lang] || c.es).title,
  }));
  cardsGrid.textContent = "";
  for (const c of list) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `btn card-btn${state.playedIndex === c.i ? " is-played" : ""}`;
    const rk = document.createElement("span");
    rk.className = "card-rank";
    rk.textContent = `${c.rank}${c.suit}`;
    const tt = document.createElement("span");
    tt.className = "card-title";
    tt.textContent = c.title;
    b.append(rk, tt);
    b.addEventListener("click", () => sendCmd("playCard", { index: c.i }));
    cardsGrid.appendChild(b);
  }
}

function renderUI() {
  const es = state.lang !== "en";
  document.documentElement.lang = es ? "es" : "en";
  btnBgm.textContent = state.bgmOn ? "♫ ON" : "♫ OFF";
  btnBgm.classList.toggle("active", Boolean(state.bgmOn));
  btnLang.textContent = es ? "ES → EN" : "EN → ES";
  nowLabel.textContent = state.nowLabel || (es ? "Mano" : "Hand");
  valKnobL.textContent = state.leftMountainName || "—";
  valKnobR.textContent = state.rightMountainName || "—";
  document.getElementById("lbl-knob-l").textContent = es ? "⟲ Perilla Izq" : "⟲ Left Knob";
  document.getElementById("lbl-knob-r").textContent = es ? "⟳ Perilla Der" : "⟳ Right Knob";
  btnOverview.textContent = es ? "☁ Vista Aérea" : "☁ Sky View";
  btnOverview.classList.toggle("active-glow", Boolean(state.isOverview));
  btnGyro.textContent = gyroOn ? (es ? "◎ Giro: ON" : "◎ Gyro: ON") : (es ? "◎ Giro: OFF" : "◎ Gyro: OFF");
  btnGyro.classList.toggle("active-glow", gyroOn);
  padHint.textContent = es ? "Arrastra aquí para rotar 360°" : "Drag here to orbit 360°";
  holoBtns.forEach((b) => {
    const idx = Number(b.dataset.holo);
    b.classList.toggle("holo-on", state.activeHolo === idx);
  });
  renderCards();
}

// ---------- Wire buttons ----------
btnBgm.addEventListener("click", () => sendCmd("toggleBgm"));
btnLang.addEventListener("click", () => sendCmd("setLang", { lang: state.lang === "es" ? "en" : "es" }));
btnPrev.addEventListener("click", () => sendCmd("cycle", { delta: -1 }));
btnNext.addEventListener("click", () => sendCmd("cycle", { delta: 1 }));
btnFormula.addEventListener("click", () => sendCmd("cycleFormula"));
btnBack.addEventListener("click", () => sendCmd("back"));
btnKnobL.addEventListener("click", () => sendCmd("tvControl", { ctrl: { action: "knob", side: "left" } }));
btnKnobR.addEventListener("click", () => sendCmd("tvControl", { ctrl: { action: "knob", side: "right" } }));
btnReset.addEventListener("click", () => sendCmd("tvControl", { ctrl: { action: "reset" } }));
btnOverview.addEventListener("click", () => sendCmd("jumpOverview"));
btnZoomIn.addEventListener("click", () => sendCmd("orbitDelta", { ddist: -5, autoOverview: true }));
btnZoomOut.addEventListener("click", () => sendCmd("orbitDelta", { ddist: 5, autoOverview: true }));
holoBtns.forEach((b) => {
  b.addEventListener("click", () => sendCmd("tvControl", { ctrl: { action: "figure", index: Number(b.dataset.holo) } }));
});

// ---------- Orbit Touchpad ----------
let padDrag = null;
let padLastSend = 0;
let accYaw = 0;
let accPitch = 0;

function flushPad() {
  if (!accYaw && !accPitch) return;
  if (conn && conn.open) {
    try {
      conn.send({ type: "cmd", action: "orbitDelta", dyaw: accYaw, dpitch: accPitch, autoOverview: true });
    } catch { /* ignore */ }
  }
  accYaw = 0;
  accPitch = 0;
}

orbitPad.addEventListener("pointerdown", (e) => {
  orbitPad.setPointerCapture(e.pointerId);
  padDrag = { x: e.clientX, y: e.clientY };
  const r = orbitPad.getBoundingClientRect();
  padDot.style.left = `${e.clientX - r.left}px`;
  padDot.style.top = `${e.clientY - r.top}px`;
  padDot.style.opacity = "1";
});
orbitPad.addEventListener("pointermove", (e) => {
  if (!padDrag) return;
  const dx = e.clientX - padDrag.x;
  const dy = e.clientY - padDrag.y;
  padDrag.x = e.clientX;
  padDrag.y = e.clientY;
  const r = orbitPad.getBoundingClientRect();
  padDot.style.left = `${Math.max(0, Math.min(r.width, e.clientX - r.left))}px`;
  padDot.style.top = `${Math.max(0, Math.min(r.height, e.clientY - r.top))}px`;
  accYaw -= dx * 0.012;
  accPitch += dy * 0.008;
  const now = performance.now();
  if (now - padLastSend >= 30) {
    padLastSend = now;
    flushPad();
  }
});
const endPad = () => {
  if (!padDrag) return;
  flushPad();
  padDrag = null;
  padDot.style.opacity = "0";
};
orbitPad.addEventListener("pointerup", endPad);
orbitPad.addEventListener("pointercancel", endPad);

// ---------- Phone-Tilt Gyroscope Orbit ----------
function onDeviceOrientation(e) {
  if (!gyroOn || e.gamma == null || e.beta == null) return;
  if (!gyroLast) {
    gyroLast = { gamma: e.gamma, beta: e.beta };
    return;
  }
  const dg = e.gamma - gyroLast.gamma;
  const db = e.beta - gyroLast.beta;
  gyroLast = { gamma: e.gamma, beta: e.beta };
  // Ignore tiny jitter or 180-deg wrap spikes
  if (Math.abs(dg) > 45 || Math.abs(db) > 45) return;
  const now = performance.now();
  if (now - gyroLastSend < 33) return;
  gyroLastSend = now;
  if (conn && conn.open && (Math.abs(dg) > 0.25 || Math.abs(db) > 0.25)) {
    try {
      conn.send({
        type: "cmd",
        action: "orbitDelta",
        dyaw: -dg * 0.028,
        dpitch: db * 0.016,
        autoOverview: true,
      });
    } catch { /* ignore */ }
  }
}

async function toggleGyro() {
  buzz(15);
  if (gyroOn) {
    gyroOn = false;
    gyroLast = null;
    window.removeEventListener("deviceorientation", onDeviceOrientation);
    renderUI();
    return;
  }
  if (typeof window.DeviceOrientationEvent === "undefined") {
    setStatus("Gyro unavailable on this device", "error");
    return;
  }
  if (typeof window.DeviceOrientationEvent.requestPermission === "function") {
    try {
      const perm = await window.DeviceOrientationEvent.requestPermission();
      if (perm !== "granted") {
        setStatus("Gyro permission denied", "error");
        return;
      }
    } catch {
      setStatus("Gyro permission error", "error");
      return;
    }
  }
  gyroOn = true;
  gyroLast = null;
  sendCmd("jumpOverview");
  window.addEventListener("deviceorientation", onDeviceOrientation);
  renderUI();
}
btnGyro.addEventListener("click", toggleGyro);

// ---------- PeerJS WebRTC Connection ----------
function connect() {
  if (!roomId) {
    setStatus("Scan QR from desktop first", "error");
    return;
  }
  if (typeof window.Peer !== "function") {
    setStatus("WebRTC library missing", "error");
    return;
  }
  setStatus(`◌ Connecting (${roomId})…`);
  peer = new window.Peer(undefined, { debug: 0 });
  peer.on("open", () => {
    conn = peer.connect(roomId, { reliable: true });
    conn.on("open", () => {
      setStatus(`● Connected (${roomId})`, "online");
      conn.send({ type: "ping" });
    });
    conn.on("data", (msg) => {
      if (msg && msg.type === "state" && msg.state) {
        state = { ...state, ...msg.state };
        renderUI();
      }
    });
    conn.on("close", () => setStatus("◌ Disconnected — refresh to reconnect", "error"));
    conn.on("error", () => setStatus("◌ Connection error", "error"));
  });
  peer.on("error", () => setStatus("◌ Signaling offline — check desktop tab", "error"));
}

renderUI();
connect();
