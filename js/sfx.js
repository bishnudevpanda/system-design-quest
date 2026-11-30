// ============================================================
// AUDIO CORE + SOUND EFFECTS
// Every sound is made in the browser with the Web Audio API,
// so there are no sound files to download.
//
//   SDQ.Audio  shared audio engine: one context, two volume
//              channels ("sfx" and "music"), mute, volumes.
//   SDQ.Sfx.play(name)  plays one sound effect, see SOUNDS below.
//
// Settings (saved with your progress in localStorage):
//   muted     true/false   mutes everything
//   sfxVol    0..1         sound effects volume (default 0.8)
//   musicVol  0..1         music volume (default 0.5)
// ============================================================
window.SDQ = window.SDQ || {};

(function () {
  // ---------------- shared engine ----------------
  const SFX_BASE = 0.42;     // loudest the effects channel gets
  const MUSIC_BASE = 0.4;    // loudest the music channel gets

  let ctx = null, master = null, sfxBus = null, musicBus = null, noiseBuf = null;

  function setting(k, def) {
    const s = SDQ.Save && SDQ.Save.data.settings;
    return s && s[k] != null ? s[k] : def;
  }

  // volume sliders feel more natural on a curve than in a straight line
  const curve = (v) => Math.max(0, Math.min(1, v)) ** 2;

  const Audio = {
    get ctx() { return ctx; },
    get sfx() { return sfxBus; },
    get music() { return musicBus; },
    get noise() { return noiseBuf; },

    get muted() { return !!setting("muted", false); },
    get sfxVol() { return +setting("sfxVol", 0.8); },
    get musicVol() { return +setting("musicVol", 0.5); },

    // creates the audio context the first time it's needed
    ensure() {
      if (ctx) return ctx;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
        // a gentle limiter so music + effects together never clip
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -10; comp.knee.value = 12; comp.ratio.value = 4;
        comp.attack.value = 0.005; comp.release.value = 0.2;
        comp.connect(ctx.destination);
        master = ctx.createGain(); master.connect(comp);
        sfxBus = ctx.createGain(); sfxBus.connect(master);
        musicBus = ctx.createGain(); musicBus.connect(master);
        // one second of white noise, reused by drums, whooshes and crashes
        noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        Audio.apply(true);
      } catch (e) { ctx = null; }
      return ctx;
    },

    resume() {
      const c = Audio.ensure();
      if (c && c.state === "suspended") c.resume();
      return c;
    },

    // push the saved volumes into the audio graph
    apply(instant) {
      if (!ctx) return;
      const t = ctx.currentTime;
      const set = (param, v) => {
        param.cancelScheduledValues(t);
        if (instant) param.setValueAtTime(v, t);
        else { param.setValueAtTime(param.value, t); param.linearRampToValueAtTime(v, t + 0.08); }
      };
      set(master.gain, Audio.muted ? 0 : 1);
      set(sfxBus.gain, SFX_BASE * curve(Audio.sfxVol));
      set(musicBus.gain, MUSIC_BASE * curve(Audio.musicVol));
    },

    set(k, v) {
      if (SDQ.Save) SDQ.Save.setSetting(k, v);
      Audio.apply();
      if (SDQ.SoundPanel) SDQ.SoundPanel.refresh();
    },

    midi(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  };
  SDQ.Audio = Audio;

  // ---------------- building blocks ----------------
  // a single tone that fades out
  function tone(freq, start, dur, type, vol, slideTo, out) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, start);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol || 0.5, start + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g); g.connect(out || sfxBus);
    o.start(start); o.stop(start + dur + 0.05);
  }

  // filtered noise (whooshes, crashes, swipes)
  function noise(start, dur, vol, fromHz, toHz, kind, out) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = kind || "bandpass";
    f.Q.value = 0.8;
    f.frequency.setValueAtTime(fromHz, start);
    f.frequency.exponentialRampToValueAtTime(toHz, start + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(f); f.connect(g); g.connect(out || sfxBus);
    src.start(start, Math.random() * 0.5); src.stop(start + dur + 0.05);
  }
  Audio.tone = tone;
  Audio.noiseHit = noise;

  // ---------------- the sound effects ----------------
  const arp = (t, notes, gap, len, type, vol) => notes.forEach((f, i) => tone(f, t + i * gap, len, type, vol));

  const SOUNDS = {
    // interface
    click(t)   { tone(900, t, 0.05, "square", 0.08); },
    page(t)    { noise(t, 0.22, 0.12, 900, 3200, "bandpass"); },
    deny(t)    { tone(220, t, 0.09, "square", 0.12); tone(185, t + 0.09, 0.14, "square", 0.12); },
    // building
    drop(t)    { tone(520, t, 0.07, "triangle", 0.35); tone(780, t + 0.05, 0.09, "triangle", 0.25); },
    link(t)    { tone(660, t, 0.06, "sine", 0.3, 990); },
    remove(t)  { tone(600, t, 0.12, "triangle", 0.3, 260); noise(t, 0.12, 0.08, 2000, 500, "bandpass"); },
    // simulation
    start(t)   { tone(220, t, 0.35, "sawtooth", 0.1, 880); noise(t, 0.4, 0.18, 300, 2400); tone(880, t + 0.3, 0.15, "sine", 0.2); },
    stop(t)    { tone(660, t, 0.25, "triangle", 0.22, 180); },
    whoosh(t)  { noise(t, 0.45, 0.25, 300, 2400); },
    alarm(t)   { for (let i = 0; i < 2; i++) { tone(880, t + i * 0.22, 0.11, "square", 0.12); tone(660, t + i * 0.22 + 0.11, 0.11, "square", 0.12); } },
    crash(t)   { noise(t, 0.6, 0.6, 1800, 120, "lowpass"); tone(140, t, 0.45, "sawtooth", 0.25, 50); },
    // learning
    hint(t)    { arp(t, [1319, 1568, 2093], 0.06, 0.22, "sine", 0.16); },
    card(t)    { noise(t, 0.18, 0.15, 4000, 1200, "bandpass"); arp(t + 0.08, [659, 880, 1109, 1319], 0.07, 0.3, "triangle", 0.2); },
    unlock(t)  { tone(392, t, 0.12, "square", 0.1); tone(587, t + 0.1, 0.12, "square", 0.1); arp(t + 0.22, [784, 1175, 1568], 0.08, 0.35, "sine", 0.22); },
    correct(t) { tone(880, t, 0.1, "sine", 0.28); tone(1319, t + 0.08, 0.25, "sine", 0.28); },
    wrong(t)   { tone(311, t, 0.12, "triangle", 0.28); tone(262, t + 0.12, 0.22, "triangle", 0.28); },
    send(t)    { tone(520, t, 0.08, "sine", 0.22, 1040); },
    reply(t)   { tone(988, t, 0.07, "sine", 0.18); tone(740, t + 0.08, 0.12, "sine", 0.18); },
    tick(t)    { tone(1500, t, 0.03, "square", 0.07); },
    // results
    chime(t)   { arp(t, [784, 988, 1175], 0.09, 0.35, "sine", 0.3); },
    fail(t)    { tone(392, t, 0.18, "triangle", 0.3); tone(311, t + 0.18, 0.32, "triangle", 0.3); },
    star1(t)   { tone(1047, t, 0.4, "sine", 0.3); tone(2093, t, 0.25, "sine", 0.08); },
    star2(t)   { tone(1319, t, 0.4, "sine", 0.3); tone(2637, t, 0.25, "sine", 0.08); },
    star3(t)   { tone(1568, t, 0.6, "sine", 0.3); tone(3136, t, 0.35, "sine", 0.08); noise(t, 0.5, 0.06, 6000, 9000, "highpass"); },
    levelup(t) { arp(t, [523, 659, 784, 1047], 0.1, 0.3, "triangle", 0.3); tone(1319, t + 0.42, 0.6, "sine", 0.3); },
    boss(t)    { tone(110, t, 0.9, "sawtooth", 0.2, 55); tone(55, t, 0.9, "sine", 0.4); noise(t, 0.9, 0.3, 200, 60, "lowpass"); tone(220, t + 0.35, 0.6, "square", 0.08, 207); }
  };

  const last = {};      // last time each sound played (to avoid spam)
  const GAP = { alarm: 1.2, crash: 0.6, whoosh: 0.5, drop: 0.05, link: 0.05, click: 0.05, page: 0.25, deny: 0.3, tick: 0.5 };

  const Sfx = {
    get muted() { return Audio.muted; },
    setMuted(m) { Audio.set("muted", !!m); },

    // name of a sound above; delay in seconds (optional)
    play(name, delay) {
      if (Audio.muted || Audio.sfxVol <= 0 || !SOUNDS[name]) return;
      const c = Audio.resume();
      if (!c) return;
      const now = c.currentTime;
      if (last[name] != null && now - last[name] < (GAP[name] || 0.1)) return;
      last[name] = now;
      try { SOUNDS[name](now + 0.01 + (delay || 0)); } catch (e) { /* never let sound break the game */ }
    },

    // one rising ding per star earned
    stars(n, delay) {
      for (let i = 1; i <= Math.min(3, n); i++) Sfx.play("star" + i, (delay || 0) + 0.25 * i);
    },

    names() { return Object.keys(SOUNDS); }
  };

  SDQ.Sfx = Sfx;
})();
