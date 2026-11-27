// ============================================================
// SOUND EFFECTS
// Every sound is made in the browser with the Web Audio API,
// so there are no sound files to download.
// SDQ.Sfx.play("drop" | "link" | "whoosh" | "alarm" | "crash" |
//              "chime" | "fail" | "levelup" | "click")
// The mute setting is saved with the rest of your progress.
// ============================================================
window.SDQ = window.SDQ || {};

(function () {
  let ctx = null;
  let master = null;
  const last = {};               // last time each sound played (to avoid spam)
  const GAP = { alarm: 1.2, crash: 0.6, whoosh: 0.5, drop: 0.05, link: 0.05, click: 0.05 };

  function audio() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.35;
      master.connect(ctx.destination);
    } catch (e) { ctx = null; }
    return ctx;
  }

  // a single tone that fades out
  function tone(freq, start, dur, type, vol, slideTo) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, start);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol || 0.5, start + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g); g.connect(master);
    o.start(start); o.stop(start + dur + 0.05);
  }

  // filtered noise (whooshes and crashes)
  function noise(start, dur, vol, fromHz, toHz, kind) {
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = kind || "bandpass";
    f.Q.value = 0.8;
    f.frequency.setValueAtTime(fromHz, start);
    f.frequency.exponentialRampToValueAtTime(toHz, start + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(start); src.stop(start + dur + 0.05);
  }

  const SOUNDS = {
    click(t)  { tone(900, t, 0.05, "square", 0.08); },
    drop(t)   { tone(520, t, 0.07, "triangle", 0.35); tone(780, t + 0.05, 0.09, "triangle", 0.25); },
    link(t)   { tone(660, t, 0.06, "sine", 0.3, 990); },
    whoosh(t) { noise(t, 0.45, 0.25, 300, 2400); },
    alarm(t)  { for (let i = 0; i < 2; i++) { tone(880, t + i * 0.22, 0.11, "square", 0.12); tone(660, t + i * 0.22 + 0.11, 0.11, "square", 0.12); } },
    crash(t)  { noise(t, 0.6, 0.6, 1800, 120, "lowpass"); tone(140, t, 0.45, "sawtooth", 0.25, 50); },
    fail(t)   { tone(392, t, 0.18, "triangle", 0.3); tone(311, t + 0.18, 0.32, "triangle", 0.3); },
    chime(t)  { [784, 988, 1175].forEach((f, i) => tone(f, t + i * 0.09, 0.35, "sine", 0.3)); },
    levelup(t) { [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.1, 0.3, "triangle", 0.3)); tone(1319, t + 0.42, 0.6, "sine", 0.3); }
  };

  const Sfx = {
    get muted() { return !!(SDQ.Save && SDQ.Save.data.settings && SDQ.Save.data.settings.muted); },

    setMuted(m) {
      if (SDQ.Save) SDQ.Save.setSetting("muted", !!m);
      Sfx.renderButton();
    },

    play(name) {
      if (Sfx.muted || !SOUNDS[name]) return;
      const c = audio();
      if (!c) return;
      if (c.state === "suspended") c.resume();
      const now = c.currentTime;
      if (last[name] != null && now - last[name] < (GAP[name] || 0.1)) return;
      last[name] = now;
      try { SOUNDS[name](now + 0.01); } catch (e) { /* never let sound break the game */ }
    },

    renderButton() {
      const b = document.getElementById("btn-sound");
      if (!b) return;
      b.textContent = Sfx.muted ? "🔇" : "🔊";
      b.title = Sfx.muted ? "Sound is off. Click to turn it on." : "Sound is on. Click to mute.";
      b.setAttribute("aria-label", b.title);
    },

    init() {
      const b = document.createElement("button");
      b.id = "btn-sound";
      b.className = "sound-btn";
      b.onclick = () => { Sfx.setMuted(!Sfx.muted); if (!Sfx.muted) Sfx.play("click"); };
      document.body.appendChild(b);
      Sfx.renderButton();
    }
  };

  SDQ.Sfx = Sfx;
})();
