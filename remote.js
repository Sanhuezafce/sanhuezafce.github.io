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
const irLed = document.getElementById("ir-led");
const dpadPrev = document.getElementById("dpad-prev");
const dpadNext = document.getElementById("dpad-next");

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

let ledTimer = null;
function flashIR() {
  if (!irLed) return;
  irLed.classList.add("tx");
  clearTimeout(ledTimer);
  ledTimer = setTimeout(() => irLed.classList.remove("tx"), 140);
}

function sendCmd(action, payload = {}) {
  buzz(12);
  flashIR();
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
    b.className = `rbtn card-btn${state.playedIndex === c.i ? " is-played" : ""}`;
    const num = document.createElement("span");
    num.className = "card-num";
    num.textContent = String(c.i + 1).padStart(2, "0");
    const tt = document.createElement("span");
    tt.className = "card-title";
    tt.textContent = c.title;
    b.append(num, tt);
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
  nowLabel.textContent = state.nowLabel || (es ? "CH 00 · Mano" : "CH 00 · Hand");
  valKnobL.textContent = state.leftMountainName || "—";
  valKnobR.textContent = state.rightMountainName || "—";
  document.getElementById("lbl-knob-l").textContent = es ? "⟲ TUNE IZQ" : "⟲ TUNE L";
  document.getElementById("lbl-knob-r").textContent = es ? "⟳ TUNE DER" : "⟳ TUNE R";
  btnOverview.textContent = es ? "☁ SKY" : "☁ SKY";
  btnOverview.classList.toggle("active-glow", Boolean(state.isOverview));
  btnBack.textContent = es ? "VOLVER" : "BACK";
  btnGyro.textContent = gyroOn ? (es ? "◎ Giroscopio: ON" : "◎ Gyro Tilt: ON") : (es ? "◎ Giroscopio: OFF" : "◎ Gyro Tilt: OFF");
  btnGyro.classList.toggle("active-glow", gyroOn);
  padHint.textContent = es ? "Arrastra para rotar 360°" : "Drag to orbit 360°";
  holoBtns.forEach((b) => {
    const idx = Number(b.dataset.holo);
    b.classList.toggle("holo-on", state.activeHolo === idx);
  });
  if (state.djState) syncDjFromDesktop(state.djState);
  renderCards();
}

// ---------- Wire buttons ----------
btnBgm.addEventListener("click", () => sendCmd("toggleBgm"));
document.getElementById("btn-track")?.addEventListener("click", () => sendCmd("nextTrack"));
btnLang.addEventListener("click", () => sendCmd("setLang", { lang: state.lang === "es" ? "en" : "es" }));
// CH ▲ / ▼ steps smoothly through channels 01-12 even from the hand (#11 usability)
const stepChannel = (delta) => {
  const n = (state.cards && state.cards.length) || CARDS.length;
  const cur = typeof state.playedIndex === "number" ? state.playedIndex : (delta > 0 ? -1 : 0);
  const next = ((cur + delta) % n + n) % n;
  sendCmd("playCard", { index: next });
};
btnPrev.addEventListener("click", () => stepChannel(-1));
btnNext.addEventListener("click", () => stepChannel(1));
dpadPrev?.addEventListener("click", () => sendCmd("cycle", { delta: -1 }));
dpadNext?.addEventListener("click", () => sendCmd("cycle", { delta: 1 }));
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

// ---------- Mode Tabs (#11) & DJ / Synthwave Controller (#16) ----------
const tabTv = document.getElementById("tab-tv");
const tabDj = document.getElementById("tab-dj");
const paneTv = document.getElementById("pane-tv");
const paneDj = document.getElementById("pane-dj");
const setMode = (mode) => {
  const isDj = mode === "dj";
  tabTv?.classList.toggle("active", !isDj);
  tabDj?.classList.toggle("active", isDj);
  tabTv?.setAttribute("aria-selected", String(!isDj));
  tabDj?.setAttribute("aria-selected", String(isDj));
  if (paneTv) paneTv.hidden = isDj;
  if (paneDj) paneDj.hidden = !isDj;
};
tabTv?.addEventListener("click", () => setMode("tv"));
tabDj?.addEventListener("click", () => setMode("dj"));

let djVoice = "lead";
let djArpOn = false;
const voiceBtns = [...document.querySelectorAll("[data-voice]")];
voiceBtns.forEach((b) => {
  b.addEventListener("click", () => {
    djVoice = b.dataset.voice;
    voiceBtns.forEach((x) => x.classList.toggle("active", x === b));
    sendCmd("djParam", { patch: { voice: djVoice } });
  });
});

const djArpBtn = document.getElementById("dj-arp");
djArpBtn?.addEventListener("click", () => {
  djArpOn = !djArpOn;
  djArpBtn.textContent = djArpOn ? "ARP ON" : "ARP OFF";
  djArpBtn.classList.toggle("active", djArpOn);
  sendCmd("djParam", { patch: { arpOn: djArpOn } });
});

const djCutoffEl = document.getElementById("dj-cutoff");
const djSvolEl = document.getElementById("dj-svol");
const djBvolEl = document.getElementById("dj-bvol");

function syncDjFromDesktop(dj) {
  if (!dj || typeof dj !== "object") return;
  if (typeof dj.voice === "string") {
    djVoice = dj.voice;
    voiceBtns.forEach((x) => x.classList.toggle("active", x.dataset.voice === djVoice));
  }
  if (typeof dj.arpOn === "boolean" && djArpBtn) {
    djArpOn = dj.arpOn;
    djArpBtn.textContent = djArpOn ? "ARP ON" : "ARP OFF";
    djArpBtn.classList.toggle("active", djArpOn);
  }
  if (typeof dj.cutoff === "number" && djCutoffEl) djCutoffEl.value = String(Math.round(dj.cutoff));
  if (typeof dj.synthVol === "number" && djSvolEl) djSvolEl.value = String(Math.round(dj.synthVol * 100));
  if (typeof dj.bgmVol === "number" && djBvolEl) djBvolEl.value = String(Math.round(dj.bgmVol * 100));
}

document.querySelectorAll(".dj-pad").forEach((pad) => {
  const midi = Number(pad.dataset.midi);
  const down = (e) => {
    e.preventDefault();
    if (pad.classList.contains("pressed")) return;
    pad.classList.add("pressed");
    sendCmd("djNoteOn", { midi, voice: djVoice });
  };
  const up = () => {
    if (!pad.classList.contains("pressed")) return;
    pad.classList.remove("pressed");
    sendCmd("djNoteOff", { midi });
  };
  pad.addEventListener("pointerdown", down);
  pad.addEventListener("pointerup", up);
  pad.addEventListener("pointercancel", up);
  pad.addEventListener("pointerleave", up);
  pad.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && !e.repeat) down(e);
  });
  pad.addEventListener("keyup", (e) => {
    if (e.key === "Enter" || e.key === " ") up();
  });
});

document.querySelectorAll(".dj-chord").forEach((btn) => {
  const notes = btn.dataset.chord.split(",").map(Number);
  const fire = (e) => { e.preventDefault(); sendCmd("djChord", { notes }); };
  btn.addEventListener("pointerdown", fire);
  btn.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && !e.repeat) fire(e);
  });
});

document.querySelectorAll(".dj-drum").forEach((btn) => {
  const kind = btn.dataset.drum;
  const fire = (e) => { e.preventDefault(); sendCmd("djDrum", { kind }); };
  btn.addEventListener("pointerdown", fire);
  btn.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && !e.repeat) fire(e);
  });
});

document.querySelectorAll("[data-fx]").forEach((btn) => {
  btn.addEventListener("click", () => sendCmd("djFx", { kind: btn.dataset.fx }));
});
document.getElementById("dj-next-track")?.addEventListener("click", () => sendCmd("nextTrack"));

djCutoffEl?.addEventListener("input", (e) => {
  sendCmd("djParam", { patch: { cutoff: Number(e.target.value) } });
});
djSvolEl?.addEventListener("input", (e) => {
  sendCmd("djParam", { patch: { synthVol: Number(e.target.value) / 100 } });
});
djBvolEl?.addEventListener("input", (e) => {
  sendCmd("djParam", { patch: { bgmVol: Number(e.target.value) / 100 } });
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
