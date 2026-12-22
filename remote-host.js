// Desktop WebRTC host for QR-paired phone remote control (displayed directly on the 3D TV screen).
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

export function createRemoteHost({ getSnapshot, onCommand, getLang, onToggleTV, onStatusChange }) {
  const toggleBtn = document.getElementById("remote-toggle");
  if (!toggleBtn) {
    return {
      broadcast() {}, syncLang() {}, getRoomId: () => null,
      getRemoteUrl: () => "", getScreenData: () => null,
    };
  }

  const STR = {
    es: {
      btn: "📱 Remote",
      title: "PHONE REMOTE",
      desc: "Escanea el QR con tu celular para controlar el diorama, la TV y la órbita 3D en vivo.",
      waiting: "ESPERANDO CONEXIÓN…",
      ready: "LISTO · ESCANEA EL QR",
      connected: (n) => `${n} CELULAR${n > 1 ? "ES" : ""} CONECTADO${n > 1 ? "S" : ""} ●`,
      error: "SEÑALIZACIÓN OFFLINE…",
      copy: "Copiar link",
      copied: "¡Copiado!",
    },
    en: {
      btn: "📱 Remote",
      title: "PHONE REMOTE",
      desc: "Scan this QR with your phone to control the diorama, TV hardware, and 3D orbit live.",
      waiting: "WAITING FOR PHONE…",
      ready: "READY · SCAN QR CODE",
      connected: (n) => `${n} PHONE${n > 1 ? "S" : ""} CONNECTED ●`,
      error: "SIGNALING OFFLINE…",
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

  function getScreenData() {
    const t = s();
    return {
      url: remoteUrl,
      title: t.title,
      desc: t.desc,
      status: conns.size > 0
        ? t.connected(conns.size)
        : peerErr ? t.error
        : peerReady ? t.ready
        : t.waiting,
      online: conns.size > 0,
      copyLabel: t.copy,
      copiedLabel: t.copied,
    };
  }

  function updateUI() {
    const t = s();
    toggleBtn.textContent = conns.size > 0 ? "📱 LIVE ●" : t.btn;
    toggleBtn.classList.toggle("connected", conns.size > 0);
    if (typeof onStatusChange === "function" && roomId) {
      onStatusChange(getScreenData());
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

  toggleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    ensureStarted();
    if (typeof onToggleTV === "function") onToggleTV(getScreenData());
  });

  updateUI();
  return {
    broadcast,
    syncLang: updateUI,
    getRoomId: () => roomId,
    getRemoteUrl: () => remoteUrl,
    getScreenData,
  };
}
