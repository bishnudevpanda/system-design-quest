// ============================================================
// BACKGROUND MUSIC
// Two original tracks, composed for this game and played live
// by a tiny synthesizer in the browser (Web Audio API).
// No music files, no copyright: the notes are written below.
//
//   SDQ.Music.start() / stop() / next()
//   SDQ.Music.setTrack("all" | "drift" | "spike")
//      "all" plays every track one after another, forever.
//      A track id repeats just that track, forever.
//
// Settings (saved in localStorage): musicOn, musicTrack.
// ============================================================
window.SDQ = window.SDQ || {};

(function () {
  const A = () => SDQ.Audio;
  const LOOKAHEAD = 0.15;    // schedule notes this far ahead (seconds)
  const TICK_MS = 30;        // how often the scheduler wakes up
  const PLAYS_BEFORE_NEXT = 2; // in "all" mode, play each song this many times

  // ---------------- note helpers ----------------
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function m(name) {                       // "Bb4" -> 70
    const r = /^([A-G])(#|b)?(\d)$/.exec(name);
    return 12 * (+r[3] + 1) + NOTE[r[1]] + (r[2] === "#" ? 1 : r[2] === "b" ? -1 : 0);
  }
  // A bar of melody is 16 tokens, one per 16th note:
  //   a note name starts a note, "-" holds it, "." is silence.
  function phrase(bars) {
    const out = [];   // [{ step, midi, len }]
    bars.forEach((bar, bi) => {
      const tok = bar.trim().split(/\s+/);
      let cur = null;
      tok.forEach((x, i) => {
        const step = bi * 16 + i;
        if (x === "-") { if (cur) cur.len++; return; }
        cur = null;
        if (x === ".") return;
        cur = { step, midi: m(x), len: 1 };
        out.push(cur);
      });
    });
    const byStep = {};
    out.forEach(n => { byStep[n.step] = n; });
    return { byStep, steps: bars.length * 16 };
  }

  // ---------------- instruments ----------------
  // Each takes a start time and an output node (the track's mixer).
  function voice(out, t, freq, dur, o) {
    const ctx = A().ctx;
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.Q.value = o.q || 0.7;
    const cut = o.cutoff || 3000;
    if (o.cutEnv) {
      f.frequency.setValueAtTime(cut * o.cutEnv, t);
      f.frequency.exponentialRampToValueAtTime(cut, t + Math.min(dur, 0.25));
    } else f.frequency.setValueAtTime(cut, t);
    const atk = o.attack || 0.008, rel = o.release || 0.08, vol = o.vol || 0.2;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + atk);
    const end = t + Math.max(dur, atk + 0.02);
    let level = vol;
    if (o.decay) {
      level = Math.max(0.0002, vol * (o.sustain || 0.3));
      const dEnd = Math.min(t + atk + o.decay, end);
      g.gain.exponentialRampToValueAtTime(level, dEnd);
    }
    g.gain.setValueAtTime(level, end);               // hold, then release
    g.gain.setTargetAtTime(0.0001, end, rel / 3);
    f.connect(g); g.connect(out.main);
    if (o.send && out.send) { const s = ctx.createGain(); s.gain.value = o.send; g.connect(s); s.connect(out.send); }
    const detunes = o.detune ? [-o.detune, o.detune] : [0];
    detunes.forEach(dt => {
      const osc = ctx.createOscillator();
      osc.type = o.type || "triangle";
      osc.frequency.setValueAtTime(freq, t);
      osc.detune.setValueAtTime(dt, t);
      if (o.vibrato) {
        const lfo = ctx.createOscillator(), lg = ctx.createGain();
        lfo.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(o.vibrato, t + 0.3);
        lfo.connect(lg); lg.connect(osc.detune); lfo.start(t); lfo.stop(end + rel + 0.1);
      }
      osc.connect(f);
      osc.start(t); osc.stop(end + rel + 0.1);
    });
  }

  function kick(out, t, vol) {
    const ctx = A().ctx;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    o.connect(g); g.connect(out.main);
    o.start(t); o.stop(t + 0.35);
  }

  function noiseHit(out, t, vol, dur, hp, lp) {
    const ctx = A().ctx;
    const src = ctx.createBufferSource();
    src.buffer = A().noise; src.loop = true;
    const h = ctx.createBiquadFilter(); h.type = "highpass"; h.frequency.value = hp;
    const l = ctx.createBiquadFilter(); l.type = "lowpass"; l.frequency.value = lp || 14000;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(h); h.connect(l); l.connect(g); g.connect(out.main);
    src.start(t, Math.random() * 0.8); src.stop(t + dur + 0.02);
  }
  const hat = (out, t, vol, open) => noiseHit(out, t, vol, open ? 0.16 : 0.035, 7000);
  function snare(out, t, vol, soft) {
    noiseHit(out, t, vol, soft ? 0.09 : 0.17, soft ? 2500 : 1200, soft ? 6000 : 9000);
    voice(out, t, soft ? 330 : 190, 0.04, { type: "triangle", vol: vol * 0.7, release: 0.05, cutoff: 2000 });
  }
  // rising noise into a section change
  function riser(out, t, dur, vol) {
    const ctx = A().ctx;
    const src = ctx.createBufferSource();
    src.buffer = A().noise; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.2;
    f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(6000, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.95); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(out.main);
    src.start(t); src.stop(t + dur + 0.05);
  }

  const hz = (n) => A().midi(n);

  // ---------------- track 1: Packet Drift ----------------
  // Calm lo-fi groove in A minor, for thinking and building.
  const driftMelody = phrase([
    "E5 - - - . . D5 - C5 - - - A4 - - -",
    "C5 - - - A4 - G4 - A4 - - - - - . .",
    "E5 - - - G5 - - - E5 - D5 - C5 - - -",
    "D5 - - - - - - - . . B4 - D5 - - -",
    "E5 - - - . . G5 - A5 - - - G5 - E5 -",
    "D5 - - - C5 - - - A4 - - - - - . .",
    "C5 - D5 - E5 - - - G5 - - - E5 - D5 -",
    "E5 - - - - - - - - - - - . . . ."
  ]);
  const DRIFT = {
    id: "drift",
    name: "Packet Drift",
    mood: "Calm lo-fi groove",
    bpm: 84, bars: 32, introBars: 4, swing: 0.16, delaySteps: 3,
    chords: [
      { pad: ["A3", "C4", "E4", "G4"], bass: "A2" },  // Am7
      { pad: ["F3", "A3", "C4", "E4"], bass: "F2" },  // Fmaj7
      { pad: ["G3", "B3", "C4", "E4"], bass: "C2" },  // Cmaj7
      { pad: ["G3", "B3", "D4", "E4"], bass: "G2" }   // G6
    ].map(c => ({ pad: c.pad.map(m), bass: m(c.bass) })),
    step(out, bar, s, t, sd) {
      const ch = this.chords[bar % 4];
      const groove = bar >= this.introBars;
      const fill = bar % 16 === 15;
      const withMelody = bar >= 16;
      // pad: one long soft chord per bar
      if (s === 0) ch.pad.forEach(n => voice(out, t, hz(n), sd * 15, { type: "sawtooth", detune: 9, vol: 0.022, attack: 0.5, release: 0.9, cutoff: 1100 }));
      // arpeggio on 8th notes
      if (s % 2 === 0) {
        const pat = [0, 2, 1, 3, 2, 0, 3, 1];
        const n = ch.pad[pat[(s / 2) % 8]] + 12;
        voice(out, t, hz(n), sd * 1.6, { type: "triangle", vol: withMelody ? 0.05 : 0.075, decay: 0.18, sustain: 0.2, release: 0.15, cutoff: 2200, cutEnv: 2, send: 0.5 });
      }
      if (!groove) return;
      // bass
      if (s === 0) voice(out, t, hz(ch.bass), sd * 6, { type: "triangle", vol: 0.22, release: 0.1, cutoff: 700 });
      if (s === 10) voice(out, t, hz(ch.bass), sd * 2, { type: "triangle", vol: 0.16, release: 0.08, cutoff: 700 });
      if (s === 12) voice(out, t, hz(ch.bass + 7), sd * 3, { type: "triangle", vol: 0.16, release: 0.08, cutoff: 700 });
      // drums: lazy kick, soft snare, swung hats
      if (s === 0 || (s === 10 && !fill)) kick(out, t, 0.5);
      if (s === 4 || s === 12) snare(out, t, 0.14, true);
      if (fill && s >= 13) snare(out, t, 0.06 + 0.03 * (s - 13), true);
      if (s % 2 === 0) hat(out, t, s % 4 === 0 ? 0.05 : 0.03);
      // melody in the second half
      if (withMelody) {
        const note = driftMelody.byStep[((bar - 16) % 8) * 16 + s];
        if (note) voice(out, t, hz(note.midi), sd * note.len, { type: "sine", vol: 0.11, attack: 0.02, release: 0.25, cutoff: 3000, vibrato: 12, send: 0.45 });
      }
    }
  };

  // ---------------- track 2: Load Spike ----------------
  // Driving synthwave in D minor, for when traffic gets real.
  const spikeMelody = phrase([
    "A5 - . A5 G5 - F5 - G5 - A5 - - - D5 -",
    "F5 - - - D5 - F5 - G5 - - - F5 - D5 -",
    "C5 - - - F5 - A5 - C6 - - - A5 - G5 -",
    "E5 - - - - - - - G5 - - - E5 - C5 -",
    "A5 - . A5 G5 - F5 - G5 - A5 - C6 - A5 -",
    "Bb5 - - - A5 - F5 - D5 - - - F5 - G5 -",
    "A5 - - - C6 - A5 - G5 - F5 - G5 - A5 -",
    "D5 - - - - - - - - - - - . . . ."
  ]);
  const SPIKE = {
    id: "spike",
    name: "Load Spike",
    mood: "Driving synthwave",
    bpm: 120, bars: 32, introBars: 4, swing: 0, delaySteps: 3,
    chords: [
      { arp: ["D4", "F4", "A4", "D5"], pad: ["D3", "F3", "A3"], bass: "D2" },     // Dm
      { arp: ["Bb3", "D4", "F4", "Bb4"], pad: ["Bb2", "D3", "F3"], bass: "Bb1" }, // Bb
      { arp: ["C4", "F4", "A4", "C5"], pad: ["C3", "F3", "A3"], bass: "F2" },     // F
      { arp: ["C4", "E4", "G4", "C5"], pad: ["C3", "E3", "G3"], bass: "C2" }      // C
    ].map(c => ({ arp: c.arp.map(m), pad: c.pad.map(m), bass: m(c.bass) })),
    step(out, bar, s, t, sd) {
      const ch = this.chords[bar % 4];
      const intro = bar < this.introBars;
      const breakdown = bar >= 16 && bar < 24;
      const withMelody = (bar >= 8 && bar < 16) || bar >= 24;
      // 16th-note arpeggio; its filter opens up during the intro
      const pat = [0, 1, 2, 1, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 3, 2];
      const open = intro ? 500 + (bar * 16 + s) * 45 : breakdown ? 1400 : 3200;
      voice(out, t, hz(ch.arp[pat[s]]), sd * 0.9, { type: "square", vol: withMelody ? 0.035 : 0.05, decay: 0.08, sustain: 0.25, release: 0.06, cutoff: open, cutEnv: 1.8, q: 3, send: 0.3 });
      // hats from the start
      if (s % 4 === 2) hat(out, t, 0.06, true);
      else if (!intro) hat(out, t, s % 2 ? 0.015 : 0.03);
      if (intro && bar === this.introBars - 1 && s === 0) riser(out, t, sd * 16, 0.12);
      if (intro) return;
      // pad
      if (s === 0) ch.pad.forEach(n => voice(out, t, hz(n), sd * 15.5, { type: "sawtooth", detune: 12, vol: breakdown ? 0.04 : 0.022, attack: 0.25, release: 0.6, cutoff: breakdown ? 1800 : 1200 }));
      if (breakdown) {
        if (bar === 23 && s === 0) riser(out, t, sd * 16, 0.14);
        if (s === 0) voice(out, t, hz(ch.bass), sd * 15, { type: "sine", vol: 0.2, attack: 0.05, release: 0.3, cutoff: 400 });
        return;
      }
      // four-on-the-floor kick, claps on 2 and 4
      if (s % 4 === 0) kick(out, t, 0.6);
      if (s === 4 || s === 12) snare(out, t, 0.18);
      // pumping bass on the off-beats
      if (s % 2 === 1 || s === 0) {
        const n = s % 4 === 3 ? ch.bass + 12 : ch.bass;
        voice(out, t, hz(n), sd * 0.8, { type: "sawtooth", vol: 0.13, decay: 0.06, sustain: 0.5, release: 0.04, cutoff: 650, cutEnv: 2, q: 2 });
      }
      if (withMelody) {
        const note = spikeMelody.byStep[(bar % 8) * 16 + s];
        if (note) voice(out, t, hz(note.midi), sd * note.len, { type: "sawtooth", detune: 6, vol: 0.055, attack: 0.01, release: 0.15, cutoff: 2600, vibrato: 10, send: 0.35 });
      }
    }
  };

  const TRACKS = [DRIFT, SPIKE];

  // ---------------- the player ----------------
  let playing = false, timer = null;
  let cur = null;          // { track, out, step, nextTime, plays }

  function setting(k, def) {
    const s = SDQ.Save && SDQ.Save.data.settings;
    return s && s[k] != null ? s[k] : def;
  }

  // each song gets its own little mixer, so we can fade between songs
  function makeOut(track) {
    const ctx = A().ctx;
    const main = ctx.createGain();
    main.gain.setValueAtTime(0.0001, ctx.currentTime);
    main.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 1.2);
    main.connect(A().music);
    const send = ctx.createDelay(1);
    send.delayTime.value = (60 / track.bpm / 4) * track.delaySteps;
    const fb = ctx.createGain(); fb.gain.value = 0.32;
    const tone = ctx.createBiquadFilter(); tone.type = "lowpass"; tone.frequency.value = 2600;
    const wet = ctx.createGain(); wet.gain.value = 0.5;
    send.connect(tone); tone.connect(fb); fb.connect(send);
    tone.connect(wet); wet.connect(main);
    return { main, send };
  }

  function fadeOut(c) {
    if (!c) return;
    const ctx = A().ctx, g = c.out.main.gain, t = ctx.currentTime;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.0001, t + 1);
    setTimeout(() => { try { c.out.main.disconnect(); } catch (e) { } }, 1800);
  }

  function begin(track) {
    const ctx = A().ctx;
    fadeOut(cur);
    cur = { track, out: makeOut(track), step: 0, nextTime: ctx.currentTime + 0.1, plays: 0 };
    Music.refreshUI();
  }

  function choose() {
    const pick = setting("musicTrack", "all");
    return TRACKS.find(t => t.id === pick) || null;
  }

  function schedule() {
    const ctx = A().ctx;
    if (!ctx || !cur) return;
    // if the tab was asleep, don't try to catch up on missed notes
    if (cur.nextTime < ctx.currentTime - 0.2) cur.nextTime = ctx.currentTime + 0.05;
    while (cur.nextTime < ctx.currentTime + LOOKAHEAD) {
      const tr = cur.track;
      const sd = 60 / tr.bpm / 4;                       // one 16th note
      const total = tr.bars * 16;
      const bar = Math.floor(cur.step / 16), s = cur.step % 16;
      const t = cur.nextTime + (s % 2 === 1 ? tr.swing * sd : 0);
      try { tr.step(cur.out, bar, s, t, sd); } catch (e) { /* a wrong note should never break the game */ }
      cur.nextTime += sd;
      cur.step++;
      if (cur.step >= total) {
        cur.plays++;
        if (setting("musicTrack", "all") === "all" && cur.plays >= PLAYS_BEFORE_NEXT) {
          const i = TRACKS.indexOf(tr);
          const nextTime = cur.nextTime;
          begin(TRACKS[(i + 1) % TRACKS.length]);
          cur.nextTime = Math.max(nextTime, ctx.currentTime + 0.05);
          return;
        }
        cur.step = tr.introBars * 16;                   // loop without the intro
      }
    }
  }

  const Music = {
    tracks: TRACKS.map(t => ({ id: t.id, name: t.name, mood: t.mood })),
    get playing() { return playing; },
    get current() { return cur ? { id: cur.track.id, name: cur.track.name, mood: cur.track.mood } : null; },
    get on() { return !!setting("musicOn", true); },

    start() {
      const ctx = A().resume();
      if (!ctx || playing) return;
      playing = true;
      begin(choose() || (cur && cur.track) || TRACKS[0]);
      timer = setInterval(schedule, TICK_MS);
      schedule();
    },

    stop() {
      if (!playing) return;
      playing = false;
      clearInterval(timer); timer = null;
      fadeOut(cur); cur = null;
      Music.refreshUI();
    },

    setOn(v) {
      A().set("musicOn", !!v);
      if (v) Music.start(); else Music.stop();
    },

    setTrack(id) {
      A().set("musicTrack", id);
      if (!playing) { if (Music.on) Music.start(); return; }
      const tr = choose();
      if (tr && tr !== cur.track) begin(tr);
      Music.refreshUI();
    },

    // skip to the next song (switches to "play all" if one was pinned)
    next() {
      const i = cur ? TRACKS.indexOf(cur.track) : -1;
      const tr = TRACKS[(i + 1) % TRACKS.length];
      if (setting("musicTrack", "all") !== "all") A().set("musicTrack", tr.id);
      if (!playing) { A().set("musicOn", true); Music.start(); }
      begin(tr);
    },

    // jump to a bar of the current song (handy for testing)
    seek(bar) { if (cur) cur.step = Math.max(0, Math.min(cur.track.bars - 1, bar)) * 16; },

    refreshUI() { if (SDQ.SoundPanel) SDQ.SoundPanel.refresh(); },

    init() {
      // browsers only allow sound after the player clicks or presses a key
      const wake = () => {
        window.removeEventListener("pointerdown", wake, true);
        window.removeEventListener("keydown", wake, true);
        A().resume();
        if (Music.on) Music.start();
      };
      window.addEventListener("pointerdown", wake, true);
      window.addEventListener("keydown", wake, true);
      // pause everything while the tab is hidden
      document.addEventListener("visibilitychange", () => {
        const ctx = A().ctx;
        if (!ctx) return;
        if (document.hidden) ctx.suspend(); else ctx.resume();
      });
    }
  };

  SDQ.Music = Music;
})();
