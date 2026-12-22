// Desktop WebRTC host for QR-paired phone remote control (PeerJS + vendored QR SVG).
function randomRoomId() {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = new Uint8Array(6);
  if (window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  let code = "";
  for (const b of bytes) code += chars[b % chars.length];
  return `cv-${code}`;
}

function renderQrSvg(url) {
  if (typeof window.qrcode !== "function") return "";
  const qr = window.qrcode(0, "M");
  qr.addData(url);
  qr.make();
  return qr.createSvgTag({ cellSize: 5, margin: 4, scalable: true });
}

export function createRemoteHost({ getSnapshot, onCommand, getLang }) {
  const toggleBtn = document.getElementById("remote-toggle");
  const modal = document.getElementById("remote-modal");
  const closeBtn = document.getElementById("remote-close");
  const qrBox = document.getElementById("remote-qr");
  const statusEl = document.getElementById("remote-status");
  const urlInput = document.getElementById("remote-url");
  const copyBtn = document.getElementById("remote-copy");
  const titleEl = document.getElementById("remote-title");
  const descEl = document.getElementById("remote-desc");

  if (!toggleBtn || !modal) {
    return { broadcast() {}, syncLang() {}, getRoomId: () => null };
  }

  const STR = {
    es: {
      btn: "📱 Remote",
      title: "CONTROL REMOTO TELEFÓNICO",
      desc: "Escanea el QR con tu celular para controlar el diorama, la TV y la órbita 3D en vivo.",
      waiting: "Esperando conexión del celular…",
      ready: "Listo · Escanea el QR",
      connected: (n) => `${n} celular${n > 1 ? "es" : ""} conectado${n > 1 ? "s" : ""} ●`,
      error: "Sin señalización WebRTC (reintentando…)",
      copy: "Copiar link",
      copied: "¡Copiado!",
    },
    en: {
      btn: "📱 Remote",
      title: "PHONE REMOTE CONTROL",
      desc: "Scan the QR with your phone to control the diorama, TV hardware, and 3D orbit live.",
      waiting: "Waiting for phone connection…",
      ready: "Ready · Scan the QR code",
      connected: (n) => `${n} phone${n > 1 ? "s" : ""} connected ●`,
      error: "WebRTC signaling offline (retrying…)",
      copy: "Copy link",
      copied: "Copied!",
    },
  };
  const s = () => STR[getLang?.() === "en" ? "en" : "es"];

  let roomId = null;
  let remoteUrl = "";
  let peer = null;
  let peerReady = false;
  let peerErr = false;
  const conns = new Set();

  function updateUI() {
    const t = s();
    toggleBtn.textContent = conns.size > 0 ? "📱 LIVE ●" : t.btn;
    toggleBtn.classList.toggle("connected", conns.size > 0);
    if (titleEl) titleEl.textContent = t.title;
    if (descEl) descEl.textContent = t.desc;
    if (copyBtn && copyBtn.dataset.copied !== "1") copyBtn.textContent = t.copy;
    if (statusEl) {
      statusEl.classList.toggle("online", conns.size > 0);
      statusEl.textContent = conns.size > 0
        ? t.connected(conns.size)
        : peerErr ? t.error
        : peerReady ? t.ready
        : t.waiting;
    }
  }

  function sendSnapshot(conn) {
    if (!conn || !conn.open) return;
    try {
      conn.send({ type: "state", state: getSnapshot() });
    } catch { /* ignore transient send error */ }
  }

  function broadcast() {
    if (!conns.size) return;
    const msg = { type: "state", state: getSnapshot() };
    for (const c of conns) {
      if (c.open) {
        try { c.send(msg); } catch { /* ignore */ }
      }
    }
  }

  function ensureStarted() {
    if (roomId) return;
    roomId = randomRoomId();
    remoteUrl = new URL(`remote.html#${roomId}`, window.location.href).href;
    if (qrBox) qrBox.innerHTML = renderQrSvg(remoteUrl);
    if (urlInput) urlInput.value = remoteUrl;
    updateUI();

    if (typeof window.Peer !== "function") {
      peerErr = true;
      updateUI();
      return;
    }

    try {
      peer = new window.Peer(roomId, { debug: 0 });
      peer.on("open", () => {
        peerReady = true;
        peerErr = false;
        updateUI();
      });
      peer.on("connection", (conn) => {
        conn.on("open", () => {
          conns.add(conn);
          updateUI();
          sendSnapshot(conn);
        });
        conn.on("data", (msg) => {
          if (msg && msg.type === "cmd" && typeof onCommand === "function") {
            onCommand(msg);
            broadcast();
          } else if (msg && msg.type === "ping") {
            sendSnapshot(conn);
          }
        });
        conn.on("close", () => {
          conns.delete(conn);
          updateUI();
        });
        conn.on("error", () => {
          conns.delete(conn);
          updateUI();
        });
      });
      peer.on("disconnected", () => {
        peerReady = false;
        updateUI();
        try { peer.reconnect(); } catch { /* ignore */ }
      });
      peer.on("error", () => {
        peerErr = true;
        updateUI();
      });
    } catch {
      peerErr = true;
      updateUI();
    }
  }

  function openModal() {
    ensureStarted();
    modal.hidden = false;
    updateUI();
  }
  function closeModal() {
    modal.hidden = true;
  }

  toggleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (modal.hidden) openModal();
    else closeModal();
  });
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      if (!remoteUrl) return;
      try {
        await navigator.clipboard.writeText(remoteUrl);
        copyBtn.dataset.copied = "1";
        copyBtn.textContent = s().copied;
        setTimeout(() => {
          delete copyBtn.dataset.copied;
          updateUI();
        }, 1600);
      } catch {
        if (urlInput) { urlInput.select(); document.execCommand?.("copy"); }
      }
    });
  }

  updateUI();
  return {
    broadcast,
    syncLang: updateUI,
    getRoomId: () => roomId,
    getRemoteUrl: () => remoteUrl,
  };
}
