// Music track switcher (#12) + live Web Audio Synthwave DJ Synthesizer engine (#16).
// Routes both built-in procedural tracks and live phone-remote DJ synth voices into the
// shared AnalyserNode so the 3D TV speaker bars and woofer halos react in real time.

export const BGM_TRACKS = [
  { id: "original", name: "Original BGM", bpm: 118, kind: "mp3" },
  { id: "arp",      name: "Midnight Arp", bpm: 112, kind: "synth" },
  { id: "chill",    name: "Orbital Chill", bpm: 86,  kind: "synth" },
  { id: "cyber",    name: "Cyber Bass",   bpm: 124, kind: "synth" },
];

export const SPOTIFY_PLAYLIST_ID = "2Vx9LVFQsmfdfpEqIuKKXi";
export const SPOTIFY_EMBED_URL = `https://open.spotify.com/embed/playlist/${SPOTIFY_PLAYLIST_ID}?utm_source=generator&theme=0`;
export const SPOTIFY_LINK_URL = `https://open.spotify.com/playlist/${SPOTIFY_PLAYLIST_ID}`;

function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

export function createAudioEngine({ bgmEl }) {
  let ctx = null;
  let analyser = null;
  let freqData = null;
  let bgmGain = null;
  let synthMaster = null;
  let djFilter = null;
  let djGain = null;
  let mediaSrcConnected = false;

  let trackIndex = 0; // 0 = Felipe's original bgm.mp3 (default)
  let muted = false;
  try { muted = localStorage.getItem("cv-bgm-muted") === "1"; } catch { /* ignore */ }

  let seqTimer = null;
  let seqStep = 0;

  // Live DJ synth state
  const djState = {
    voice: "lead",     // "lead" | "bass" | "pad"
    cutoff: 2600,
    resonance: 4.5,
    synthVol: 0.45,
    bgmVol: 0.35,
    arpOn: false,
  };
  const heldVoices = new Map();
  let arpTimer = null;
  let arpIdx = 0;
  let lastDjActivity = 0;

  const bands = [0, 0, 0, 0, 0];

  function ensureGraph() {
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
      analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.78;
      analyser.connect(ctx.destination);
      freqData = new Uint8Array(analyser.frequencyBinCount);

      bgmGain = ctx.createGain();
      bgmGain.gain.value = djState.bgmVol;
      bgmGain.connect(analyser);

      if (bgmEl && !mediaSrcConnected) {
        const src = ctx.createMediaElementSource(bgmEl);
        src.connect(bgmGain);
        mediaSrcConnected = true;
      }

      synthMaster = ctx.createGain();
      synthMaster.gain.value = 0.38;
      synthMaster.connect(analyser);

      djFilter = ctx.createBiquadFilter();
      djFilter.type = "lowpass";
      djFilter.frequency.value = djState.cutoff;
      djFilter.Q.value = djState.resonance;

      djGain = ctx.createGain();
      djGain.gain.value = djState.synthVol;
      djFilter.connect(djGain);
      djGain.connect(analyser);
      return true;
    } catch {
      return false;
    }
  }

  // ---------- Built-in Synthwave Sequencer Tracks (#12) ----------
  function playStepNote(freq, dur, type, vol, cutoff = 1800) {
    if (!ctx || !synthMaster) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    flt.type = "lowpass";
    flt.frequency.setValueAtTime(cutoff, now);
    flt.frequency.exponentialRampToValueAtTime(Math.max(180, cutoff * 0.25), now + dur);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(flt);
    flt.connect(g);
    g.connect(synthMaster);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function playKick(dest, vol = 0.55) {
    if (!ctx || !dest) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  function playNoiseHit(dest, dur, hpFreq, vol) {
    if (!ctx || !dest) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = "highpass";
    flt.frequency.value = hpFreq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(dest);
    src.start(now);
  }

  function stopSequencer() {
    if (seqTimer) {
      clearInterval(seqTimer);
      seqTimer = null;
    }
  }

  function startSequencer(track) {
    stopSequencer();
    if (!ensureGraph()) return;
    seqStep = 0;
    const stepMs = (60 / track.bpm / 4) * 1000;
    const roots = [40, 36, 43, 38]; // E2, C2, G2, D2
    const arpOffsets = [0, 7, 12, 15, 19, 15, 12, 7];

    seqTimer = setInterval(() => {
      if (muted || !ctx || ctx.state !== "running") return;
      const bar = Math.floor(seqStep / 16) % 4;
      const s = seqStep % 16;
      const root = roots[bar];

      if (track.id === "arp") {
        if (s % 4 === 0) playKick(synthMaster, 0.45);
        if (s === 4 || s === 12) playNoiseHit(synthMaster, 0.14, 1200, 0.25);
        if (s % 2 === 1) playNoiseHit(synthMaster, 0.04, 5500, 0.09);
        playStepNote(midiToFreq(root), 0.16, "sawtooth", 0.22, 700);
        const note = root + 12 + arpOffsets[s % arpOffsets.length];
        playStepNote(midiToFreq(note), 0.18, "sawtooth", 0.16, 2600);
      } else if (track.id === "chill") {
        if (s === 0 || s === 10) playKick(synthMaster, 0.34);
        if (s === 4 || s === 12) playNoiseHit(synthMaster, 0.16, 1000, 0.16);
        if (s === 0) {
          [0, 7, 12, 15].forEach((off) => {
            playStepNote(midiToFreq(root + 12 + off), 1.6, "triangle", 0.11, 1400);
          });
        }
        if (s % 4 === 2) playStepNote(midiToFreq(root + 24 + arpOffsets[(s / 2) % 4]), 0.45, "sine", 0.1, 2000);
      } else if (track.id === "cyber") {
        if (s % 4 === 0) playKick(synthMaster, 0.52);
        if (s === 4 || s === 12) playNoiseHit(synthMaster, 0.12, 1500, 0.28);
        if (s % 2 === 0) playNoiseHit(synthMaster, 0.035, 6500, 0.1);
        const bassNote = s % 4 === 3 ? root + 12 : root;
        playStepNote(midiToFreq(bassNote), 0.11, "sawtooth", 0.28, 1200);
        if (s === 0 || s === 6 || s === 10) {
          playStepNote(midiToFreq(root + 19 + (s === 10 ? 3 : 0)), 0.18, "square", 0.12, 2400);
        }
      }
      seqStep++;
    }, stepMs);
  }

  function applyPlaybackState() {
    const track = BGM_TRACKS[trackIndex];
    if (muted) {
      stopSequencer();
      if (bgmEl && !bgmEl.paused) bgmEl.pause();
      return;
    }
    if (!ensureGraph()) return;
    if (track.kind === "mp3") {
      stopSequencer();
      if (bgmEl) {
        bgmEl.volume = 1.0; // gain handled by bgmGain
        if (bgmEl.paused) bgmEl.play().catch(() => {});
      }
    } else {
      if (bgmEl && !bgmEl.paused) bgmEl.pause();
      startSequencer(track);
    }
  }

  function setMuted(next, { persist = true } = {}) {
    muted = Boolean(next);
    if (persist) {
      try { localStorage.setItem("cv-bgm-muted", muted ? "1" : "0"); } catch { /* ignore */ }
    }
    applyPlaybackState();
  }

  function selectTrack(idx) {
    const safe = Number.isInteger(idx) ? idx : 0;
    trackIndex = ((safe % BGM_TRACKS.length) + BGM_TRACKS.length) % BGM_TRACKS.length;
    if (muted) setMuted(false);
    else applyPlaybackState();
    return BGM_TRACKS[trackIndex];
  }

  function nextTrack() {
    return selectTrack(trackIndex + 1);
  }

  // ---------- Live DJ / Synthwave Synthesizer (#16) ----------
  function djNoteOn(midi, voiceOverride = null) {
    if (!ensureGraph()) return;
    lastDjActivity = performance.now();
    const vName = voiceOverride || djState.voice;
    const freq = midiToFreq(vName === "bass" ? midi - 12 : midi);
    djNoteOff(midi);

    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g = ctx.createGain();

    if (vName === "bass") {
      osc1.type = "sawtooth";
      osc2.type = "square";
      osc2.detune.value = -8;
    } else if (vName === "pad") {
      osc1.type = "sawtooth";
      osc2.type = "triangle";
      osc2.detune.value = 11;
    } else {
      osc1.type = "sawtooth";
      osc2.type = "sawtooth";
      osc2.detune.value = 7;
    }

    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    const atk = vName === "pad" ? 0.14 : 0.015;
    g.gain.linearRampToValueAtTime(0.32, now + atk);

    osc1.connect(g);
    osc2.connect(g);
    g.connect(djFilter);
    osc1.start(now);
    osc2.start(now);
    heldVoices.set(midi, { osc1, osc2, g, vName });
  }

  function djNoteOff(midi) {
    const v = heldVoices.get(midi);
    if (!v || !ctx) return;
    heldVoices.delete(midi);
    const now = ctx.currentTime;
    const rel = v.vName === "pad" ? 0.45 : 0.14;
    try {
      v.g.gain.cancelScheduledValues(now);
      v.g.gain.setValueAtTime(Math.max(0.001, v.g.gain.value), now);
      v.g.gain.exponentialRampToValueAtTime(0.0008, now + rel);
      v.osc1.stop(now + rel + 0.02);
      v.osc2.stop(now + rel + 0.02);
    } catch { /* ignore */ }
  }

  function djChord(notes) {
    if (!ensureGraph() || !Array.isArray(notes)) return;
    lastDjActivity = performance.now();
    const now = ctx.currentTime;
    notes.forEach((m) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(midiToFreq(m), now);
      osc.detune.value = (Math.random() - 0.5) * 10;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.16, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 1.15);
      osc.connect(g);
      g.connect(djFilter);
      osc.start(now);
      osc.stop(now + 1.2);
    });
  }

  function djDrum(kind) {
    if (!ensureGraph()) return;
    lastDjActivity = performance.now();
    if (kind === "kick") playKick(djGain, 0.9);
    else if (kind === "snare") playNoiseHit(djGain, 0.18, 950, 0.65);
    else if (kind === "clap") {
      playNoiseHit(djGain, 0.09, 1400, 0.55);
      setTimeout(() => playNoiseHit(djGain, 0.12, 1300, 0.45), 24);
    } else if (kind === "hat") playNoiseHit(djGain, 0.055, 6200, 0.35);
  }

  function djFx(kind) {
    if (!ensureGraph()) return;
    lastDjActivity = performance.now();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    if (kind === "laser") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(1400, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.28);
      g.gain.setValueAtTime(0.45, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(g);
      g.connect(djGain);
      osc.start(now);
      osc.stop(now + 0.32);
    } else if (kind === "riser") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(1280, now + 1.1);
      g.gain.setValueAtTime(0.01, now);
      g.gain.linearRampToValueAtTime(0.32, now + 0.95);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
      osc.connect(g);
      g.connect(djFilter);
      osc.start(now);
      osc.stop(now + 1.2);
    }
  }

  function syncArpLoop() {
    if (arpTimer) { clearInterval(arpTimer); arpTimer = null; }
    if (!djState.arpOn) return;
    const scale = [52, 55, 59, 62, 64, 67, 71, 67];
    arpTimer = setInterval(() => {
      if (!ensureGraph()) return;
      const m = scale[arpIdx % scale.length];
      arpIdx++;
      lastDjActivity = performance.now();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(midiToFreq(m), now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.24, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(g);
      g.connect(djFilter);
      osc.start(now);
      osc.stop(now + 0.16);
    }, 135);
  }

  function setDjParam(patch) {
    if (!patch || typeof patch !== "object") return;
    if (typeof patch.voice === "string") djState.voice = patch.voice;
    if (typeof patch.cutoff === "number") {
      djState.cutoff = Math.max(180, Math.min(9000, patch.cutoff));
      if (djFilter) djFilter.frequency.setTargetAtTime(djState.cutoff, ctx.currentTime, 0.03);
    }
    if (typeof patch.resonance === "number") {
      djState.resonance = Math.max(0.5, Math.min(18, patch.resonance));
      if (djFilter) djFilter.Q.setTargetAtTime(djState.resonance, ctx.currentTime, 0.03);
    }
    if (typeof patch.synthVol === "number") {
      djState.synthVol = Math.max(0, Math.min(1, patch.synthVol));
      if (djGain) djGain.gain.setTargetAtTime(djState.synthVol, ctx.currentTime, 0.03);
    }
    if (typeof patch.bgmVol === "number") {
      djState.bgmVol = Math.max(0, Math.min(1, patch.bgmVol));
      if (bgmGain) bgmGain.gain.setTargetAtTime(djState.bgmVol, ctx.currentTime, 0.03);
      if (synthMaster) synthMaster.gain.setTargetAtTime(djState.bgmVol, ctx.currentTime, 0.03);
    }
    if (typeof patch.arpOn === "boolean") {
      djState.arpOn = patch.arpOn;
      syncArpLoop();
    }
  }

  function sampleBands() {
    const djActive = performance.now() - lastDjActivity < 2500 || heldVoices.size > 0 || djState.arpOn;
    const bgmActive = !muted && (BGM_TRACKS[trackIndex].kind === "synth" || (bgmEl && !bgmEl.paused));
    if ((!bgmActive && !djActive) || !analyser || !freqData) return null;
    analyser.getByteFrequencyData(freqData);
    const ranges = [[1, 4], [4, 8], [8, 14], [14, 24], [24, 42]];
    for (let b = 0; b < 5; b++) {
      let sum = 0;
      const [lo, hi] = ranges[b];
      for (let k = lo; k < hi; k++) sum += freqData[k];
      bands[b] = Math.min(1, (sum / ((hi - lo) * 255)) * 1.45);
    }
    return bands;
  }

  return {
    tryStart: () => applyPlaybackState(),
    setMuted,
    isMuted: () => muted,
    selectTrack,
    nextTrack,
    getTrackIndex: () => trackIndex,
    getTrack: () => BGM_TRACKS[trackIndex],
    sampleBands,
    djNoteOn,
    djNoteOff,
    djChord,
    djDrum,
    djFx,
    setDjParam,
    getDjState: () => ({ ...djState }),
  };
}
