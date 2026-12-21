// An old CRT television. It starts off. turnOn() draws a CV entry on the screen.
// Local axes: the screen faces +z. The group origin sits on the table top.
import * as THREE from "three";

const W = 640, H = 480;

// Splits text into lines that fit maxW. A "\n" in the text starts a new line.
function lines(g, text, maxW) {
  const out = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (const word of para.split(" ")) {
      const test = line ? line + " " + word : word;
      if (g.measureText(test).width > maxW && line) { out.push(line); line = word; } else line = test;
    }
    out.push(line);
  }
  return out;
}

export function createTV(profile) {
  const group = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({ color: 0xcfc3a8, roughness: 0.6 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x15101f, roughness: 0.4 });
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); group.add(m); return m; };

  for (const lx of [-1.8, 1.8]) for (const lz of [-0.3, 1.2])
    add(new THREE.CylinderGeometry(0.12, 0.08, 0.3, 12), dark, lx, 0.15, lz);
  add(new THREE.BoxGeometry(4.6, 3.8, 1.6), body, 0, 2.2, 0.8);       // front block
  add(new THREE.BoxGeometry(3.4, 2.8, 1.1), body, 0, 2.2, -0.55);     // tapered back
  add(new THREE.BoxGeometry(3.7, 2.9, 0.08), dark, -0.35, 2.3, 1.6);  // screen bezel
  for (const y of [3.2, 2.3]) {                                        // two dials
    const d = add(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 24), dark, 1.75, y, 1.65);
    d.rotation.x = Math.PI / 2;
  }
  for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(0.9, 0.05, 0.02), dark, 1.75, 1.5 - i * 0.18, 1.62); // speaker
  add(new THREE.SphereGeometry(0.2, 16, 16), dark, 0, 4.2, 0.6);       // antenna base
  for (const a of [0.6, -0.6]) {                                       // rabbit ears
    const r = add(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 8), dark, -Math.sin(a) * 1.2, 4.2 + Math.cos(a) * 1.2, 0.6);
    r.rotation.z = a;
  }

  // Screen: a canvas texture, redrawn when a card is shown.
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 2.5), new THREE.MeshBasicMaterial({ map: tex }));
  screen.position.set(-0.35, 2.3, 1.67);
  group.add(screen);
  const glow = new THREE.PointLight(0x01cdfe, 0, 24);
  glow.position.set(-0.35, 2.3, 3.5);
  group.add(glow);

  // Standby screen: the name tag. It shows whenever no card is played.
  function drawIdle() {
    const bg = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.75);
    bg.addColorStop(0, "#2a1060"); bg.addColorStop(1, "#08030f");
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.textBaseline = "alphabetic"; g.textAlign = "center";
    let size = 96;                                                        // shrink long names to fit
    do { g.font = `bold ${size}px Georgia`; size -= 4; } while (g.measureText(profile.name).width > W - 80 && size > 24);
    g.fillStyle = "#01cdfe"; g.fillText(profile.name, W / 2 + 4, 250 + 4);  // cyan offset, then pink on top
    g.fillStyle = "#ff71ce"; g.fillText(profile.name, W / 2, 250);
    g.font = "italic 28px Georgia"; g.fillStyle = "#fffb96";
    [].concat(profile.tagline).forEach((tl, k) => g.fillText(tl, W / 2, 310 + k * 38));
    g.font = "bold 22px monospace"; g.fillStyle = "#01cdfe"; g.textAlign = "left"; g.fillText("CH 00", 32, 48);
    g.textAlign = "right"; g.fillText("STANDBY", W - 32, 48); g.textAlign = "left";
    for (let y = 0; y < H; y += 4) { g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(0, y, W, 2); }   // scanlines
    const v = g.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, W * 0.75);
    v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.55)");
    g.fillStyle = v; g.fillRect(0, 0, W, H);
    tex.needsUpdate = true;
  }

  function drawOn(c, index) {
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#2a1060"); bg.addColorStop(1, "#0c0418");
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.textBaseline = "top";
    g.font = "bold 24px monospace"; g.fillStyle = "#01cdfe";
    g.fillText(`CH ${String(index + 1).padStart(2, "0")}`, 32, 24);
    g.textAlign = "right"; g.fillText("▶ PLAY", W - 32, 24); g.textAlign = "left";
    g.font = "300px Georgia"; g.fillStyle = "rgba(185,103,255,.18)"; g.textAlign = "right";
    g.fillText(c.suit, W - 20, 90); g.textAlign = "left";
    let ts = 70;                                                           // shrink a long title to fit
    do { g.font = `bold ${ts}px Georgia`; ts -= 2; } while (g.measureText(c.title).width > W - 140 && ts > 36);
    g.fillStyle = "#01cdfe"; g.fillText(c.title, 35, 80);                 // cyan offset, then pink on top
    g.fillStyle = "#ff71ce"; g.fillText(c.title, 32, 77);
    g.font = "italic 30px Georgia"; g.fillStyle = "#fffb96"; g.fillText(c.sub, 32, 170);
    // Body: the longer "detail" text when the card has one. The font shrinks until the text fits the screen.
    let size = 30, ls;
    for (;;) {
      g.font = `${size}px Georgia`; ls = lines(g, c.detail || c.body, W - 64);
      if (ls.length * size * 1.3 <= 235 || size <= 18) break;
      size -= 2;
    }
    g.fillStyle = "#f4ecff"; ls.forEach((l, k) => g.fillText(l, 32, 225 + k * size * 1.3));
    for (let y = 0; y < H; y += 4) { g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(0, y, W, 2); }   // scanlines
    const v = g.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, W * 0.75);
    v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.55)");
    g.fillStyle = v; g.fillRect(0, 0, W, H);
    tex.needsUpdate = true;
  }

  let on = false, t0 = 0;
  drawIdle();
  glow.intensity = 8;
  return {
    group,
    turnOn(now, card, index) { drawOn(card, index); on = true; t0 = now; },
    turnOff() { on = false; drawIdle(); screen.scale.set(1, 1, 1); glow.intensity = 8; screen.material.color.setScalar(1); },
    // CRT start-up: a thin white line widens, then opens up into the picture.
    update(now) {
      if (!on) { screen.material.color.setScalar(0.92 + 0.08 * Math.sin(now * 2)); return; }   // slow standby pulse
      const e = now - t0;
      if (e < 0.15) { screen.scale.set(Math.max(e / 0.15, 0.01), 0.012, 1); screen.material.color.setScalar(3); }
      else if (e < 0.5) { screen.scale.set(1, 0.012 + ((e - 0.15) / 0.35) * 0.988, 1); screen.material.color.setScalar(1.6); }
      else { screen.scale.set(1, 1, 1); screen.material.color.setScalar(0.94 + 0.06 * Math.sin(now * 55)); }
      glow.intensity = 8 + Math.min(e / 0.5, 1) * 32;
    },
  };
}
