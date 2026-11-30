// ============================================================
// SOUND & MUSIC SETTINGS
// The round button in the bottom-left corner opens a small panel:
// mute everything, music on/off, pick a track (or play them all
// in a loop), skip to the next track, and separate volume sliders
// for music and sound effects. Everything is saved in localStorage.
// ============================================================
window.SDQ = window.SDQ || {};

(function () {
  const A = () => SDQ.Audio;
  const pct = (v) => Math.round(v * 100) + "%";
  let btn = null, panel = null;

  const ICON_ON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V6l11-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>`;
  const ICON_OFF = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6M21 9l-5 6"/></svg>`;

  function build() {
    btn = document.createElement("button");
    btn.id = "btn-sound";
    btn.className = "sound-btn";
    btn.setAttribute("aria-haspopup", "dialog");
    btn.onclick = (e) => { e.stopPropagation(); toggle(); };
    document.body.appendChild(btn);

    panel = document.createElement("div");
    panel.id = "sound-panel";
    panel.className = "sound-panel hidden";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Sound and music settings");
    const tracks = SDQ.Music.tracks.map(t => `
        <label class="sp-track"><input type="radio" name="sp-track" value="${t.id}"><span><b>${t.name}</b><i>${t.mood} · repeats</i></span></label>`).join("");
    panel.innerHTML = `
      <div class="sp-head"><b>Sound &amp; music</b><button class="sp-x" data-a="close" aria-label="Close">✕</button></div>
      <label class="sp-row sp-switch"><span>Mute everything</span><input type="checkbox" id="sp-mute"><i></i></label>

      <div class="sp-sec">Music</div>
      <label class="sp-row sp-switch"><span>Background music</span><input type="checkbox" id="sp-music"><i></i></label>
      <div class="sp-now"><span class="sp-eq" aria-hidden="true"><b></b><b></b><b></b></span><span id="sp-now">Not playing</span><button class="btn small" data-a="next" title="Skip to the next track">⏭ Next</button></div>
      <div class="sp-tracks" role="radiogroup" aria-label="Track">
        <label class="sp-track"><input type="radio" name="sp-track" value="all"><span><b>Play all</b><i>Every track, one after another, on loop</i></span></label>${tracks}
      </div>
      <label class="sp-row sp-slider"><span>Music volume</span><input type="range" id="sp-mvol" min="0" max="100" step="1"><output id="sp-mvol-o"></output></label>

      <div class="sp-sec">Sound effects</div>
      <label class="sp-row sp-slider"><span>Effects volume</span><input type="range" id="sp-svol" min="0" max="100" step="1"><output id="sp-svol-o"></output></label>
      <div class="sp-row"><span class="tiny muted">Clicks, alarms, crashes and fanfares</span><button class="btn small" data-a="test">▶ Test</button></div>`;
    document.body.appendChild(panel);

    const $ = (s) => panel.querySelector(s);
    panel.addEventListener("click", (e) => e.stopPropagation());
    $('[data-a="close"]').onclick = close;
    $('[data-a="next"]').onclick = () => SDQ.Music.next();
    $('[data-a="test"]').onclick = () => SDQ.Sfx.play("levelup");
    $("#sp-mute").onchange = (e) => { A().set("muted", e.target.checked); if (!e.target.checked) SDQ.Sfx.play("click"); };
    $("#sp-music").onchange = (e) => SDQ.Music.setOn(e.target.checked);
    panel.querySelectorAll('input[name="sp-track"]').forEach(r => r.onchange = () => { if (r.checked) { SDQ.Music.setTrack(r.value); if (!SDQ.Music.on) SDQ.Music.setOn(true); } });
    $("#sp-mvol").oninput = (e) => { A().set("musicVol", e.target.value / 100); if (A().muted && +e.target.value > 0) A().set("muted", false); };
    $("#sp-svol").oninput = (e) => { A().set("sfxVol", e.target.value / 100); if (A().muted && +e.target.value > 0) A().set("muted", false); };
    $("#sp-svol").onchange = () => SDQ.Sfx.play("drop");

    document.addEventListener("click", () => { if (!panel.classList.contains("hidden")) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.classList.contains("hidden")) { close(); btn.focus(); } });
  }

  function open() { refresh(); panel.classList.remove("hidden"); btn.setAttribute("aria-expanded", "true"); }
  function close() { panel.classList.add("hidden"); btn.setAttribute("aria-expanded", "false"); }
  function toggle() { panel.classList.contains("hidden") ? open() : close(); }

  function refresh() {
    if (!btn) return;
    const muted = A().muted, M = SDQ.Music;
    btn.innerHTML = muted ? ICON_OFF : ICON_ON;
    btn.classList.toggle("off", muted);
    btn.classList.toggle("live", !muted && M.playing);
    btn.title = "Sound & music settings" + (muted ? " (muted)" : "");
    btn.setAttribute("aria-label", btn.title);

    const $ = (s) => panel.querySelector(s);
    $("#sp-mute").checked = muted;
    $("#sp-music").checked = M.on;
    const pick = (SDQ.Save.data.settings || {}).musicTrack || "all";
    panel.querySelectorAll('input[name="sp-track"]').forEach(r => { r.checked = r.value === pick; });
    const mv = A().musicVol, sv = A().sfxVol;
    $("#sp-mvol").value = Math.round(mv * 100); $("#sp-mvol-o").textContent = pct(mv);
    $("#sp-svol").value = Math.round(sv * 100); $("#sp-svol-o").textContent = pct(sv);
    const c = M.current;
    $("#sp-now").innerHTML = c && M.playing ? `Now playing <b>${c.name}</b>` : M.on ? "Starts on your next click" : "Music is off";
    panel.classList.toggle("playing", !!(c && M.playing && !muted));
    panel.classList.toggle("is-muted", muted);
  }

  SDQ.SoundPanel = {
    refresh, open, close,
    init() { build(); refresh(); SDQ.Music.init(); }
  };
})();
