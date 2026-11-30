// ============================================================
// SCREENS AND LEVEL FLOW
// World map, the level screen (brief, build, run, score),
// concept cards, "explain it back", and the concept deck.
// ============================================================
window.SDQ = window.SDQ || {};

(function () {
  const $ = (s) => document.querySelector(s);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ---------------- basics ----------------
  function showScreen(id) {
    const cur = document.querySelector(".screen.active");
    if (cur && cur.id !== id) SDQ.Sfx && SDQ.Sfx.play("page");
    document.querySelectorAll(".screen").forEach(s => s.classList.toggle("active", s.id === id));
    window.scrollTo(0, 0);
    if (SDQ.Hero) { if (id === "screen-map") SDQ.Hero.start(); else SDQ.Hero.stop(); }
  }

  let toastTimer = null;
  function toast(msg) {
    const t = $("#toast");
    t.innerHTML = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 3200);
  }

  function openModal(html) {
    const card = $("#modal-card");
    card.innerHTML = html;
    $("#modal").classList.remove("hidden");
    card.scrollTop = 0;
    return card;
  }
  function closeModal() { $("#modal").classList.add("hidden"); }

  function confirmModal(title, text, yesLabel, onYes) {
    const c = openModal(`<h2>${title}</h2><p>${text}</p><div class="actions"><button class="btn ghost" data-a="no">Cancel</button><button class="btn danger" data-a="yes">${yesLabel}</button></div>`);
    c.querySelector('[data-a="no"]').onclick = closeModal;
    c.querySelector('[data-a="yes"]').onclick = () => { closeModal(); onYes(); };
  }

  // ---------------- progression ----------------
  function playableOrder() {
    const list = [];
    for (const w of SDQ.WORLDS) for (const id of w.items) {
      if (SDQ.LEVELS[id] || SDQ.BOSSES[id]) list.push(id);
    }
    return list;
  }
  function itemInfo(id) { return SDQ.LEVELS[id] || SDQ.BOSSES[id]; }
  function isDone(id) { return !!SDQ.Save.level(id).completed; }
  function isUnlocked(id) {
    const order = playableOrder();
    const i = order.indexOf(id);
    if (i <= 0) return i === 0;
    return order.slice(0, i).every(isDone);
  }
  function nextItem(id) {
    const order = playableOrder();
    return order[order.indexOf(id) + 1] || null;
  }
  function openItem(id) {
    if (SDQ.LEVELS[id]) SDQ.Level.open(id);
    else if (SDQ.BOSSES[id]) SDQ.Boss.open(id);
  }

  // ---------------- keyword checks (explain it back) ----------------
  function tokens(text) { return text.toLowerCase().replace(/[^a-z0-9.\s-]/g, " ").split(/\s+/).filter(Boolean); }
  function hasWord(text, toks, w) {
    w = w.toLowerCase();
    if (w.includes(" ") || w.includes(".")) return text.toLowerCase().includes(w);
    return toks.some(t => t === w || (w.length >= 4 && t.startsWith(w)));
  }
  // groups: array of arrays of words, or array of {label, words}
  function checkKeywords(text, groups) {
    const toks = tokens(text);
    return groups.map(g => {
      const words = Array.isArray(g) ? g : g.words;
      return words.some(w => hasWord(text, toks, w));
    });
  }

  // ---------------- concept card ----------------
  function conceptCardHTML(cid, extra) {
    const c = SDQ.CONCEPTS[cid];
    if (!c) return "";
    return `<div class="concept-card">
      <div class="kicker">Concept card</div>
      <h2>${c.title}</h2>
      <div class="c-term">${c.term}</div>
      <div class="c-pic">${c.pic}</div>
      <p>${c.body}</p>
      <div class="c-example">🌍 <b>Real world:</b> ${c.example}</div>
      ${extra || ""}
    </div>`;
  }

  // card + explain-it-back, then calls done()
  function conceptFlow(cid, difficulty, done, doneLabel) {
    const c = SDQ.CONCEPTS[cid];
    SDQ.Save.addCard(cid);
    SDQ.Sfx && SDQ.Sfx.play("card");
    const card = openModal(conceptCardHTML(cid) + `<div class="actions"><button class="btn primary" data-a="next">${c.explain ? "Explain it back ➜" : (doneLabel || "Continue ➜")}</button></div>`);
    card.querySelector('[data-a="next"]').onclick = () => {
      if (!c.explain) { closeModal(); done(); return; }
      const ex = openModal(`<div class="kicker">Explain it back</div>
        <h2>${c.explain.prompt}</h2>
        <p class="muted">Use your own words. Explaining an idea is the best way to make it stick, and it's exactly what interviews ask for.</p>
        <textarea id="explain-text" rows="3" placeholder="Type one sentence..."></textarea>
        <div id="explain-fb"></div>
        <div class="actions"><button class="btn ghost" data-a="skip">Skip</button><button class="btn primary" data-a="check">Check</button></div>`);
      const ta = ex.querySelector("#explain-text");
      ta.focus();
      ex.querySelector('[data-a="skip"]').onclick = () => { closeModal(); done(); };
      ex.querySelector('[data-a="check"]').onclick = function () {
        const text = ta.value.trim();
        if (text.length < 8) { toast("Write a full sentence first ✍️"); return; }
        const hits = checkKeywords(text, c.explain.groups);
        const n = hits.filter(Boolean).length;
        const fb = ex.querySelector("#explain-fb");
        if (n === hits.length) {
          fb.innerHTML = `<div class="feedback good">🎉 <b>Great explanation!</b> You covered the key idea. That's how you'd say it in an interview.</div>`;
          SDQ.Save.practise(cid, difficulty, 1, 0.3);
        } else {
          fb.innerHTML = `<div class="feedback ok">👍 <b>Good start!</b> ${c.explain.hint}</div>`;
        }
        this.textContent = doneLabel || "Continue ➜";
        this.onclick = () => { closeModal(); done(); };
        if (n < hits.length) {
          const retry = document.createElement("button");
          retry.className = "btn"; retry.textContent = "Try again";
          retry.onclick = () => { fb.innerHTML = ""; ta.focus(); };
          this.parentNode.insertBefore(retry, this);
        }
      };
    };
  }

  // ---------------- world map (landing page) ----------------
  const RANKS = [
    { stars: 0, name: "Rookie", icon: "🐣" },
    { stars: 6, name: "Junior Dev", icon: "🧢" },
    { stars: 15, name: "Engineer", icon: "🛠️" },
    { stars: 27, name: "Senior Engineer", icon: "🚀" },
    { stars: 40, name: "Staff Engineer", icon: "🧠" },
    { stars: 55, name: "Architect", icon: "🏛️" },
    { stars: 70, name: "Legend", icon: "🏆" }
  ];
  const WORLD_THEME = {
    1: { a: "#22d3ee", b: "#3b82f6", icon: "🌐" },
    2: { a: "#a78bfa", b: "#ec4899", icon: "🧱" },
    3: { a: "#f59e0b", b: "#ef4444", icon: "🚀" },
    4: { a: "#34d399", b: "#06b6d4", icon: "🧠" },
    5: { a: "#f472b6", b: "#8b5cf6", icon: "🏙️" },
    6: { a: "#fbbf24", b: "#f97316", icon: "🎤" }
  };

  function renderMap() {
    const order = playableOrder();
    const nextId = order.find(id => !isDone(id));
    let total = 0, done = 0;
    for (const id of order) { total += SDQ.Save.level(id).stars || 0; if (isDone(id)) done++; }
    const maxStars = order.length * 3;

    // player card
    let ri = 0;
    RANKS.forEach((r, i) => { if (total >= r.stars) ri = i; });
    const rank = RANKS[ri], nextRank = RANKS[ri + 1];
    const pct = nextRank ? Math.round(100 * (total - rank.stars) / (nextRank.stars - rank.stars)) : 100;
    const SEG = 20, on = Math.round(SEG * pct / 100);
    $("#player-card").innerHTML = `
      <div class="pc-head"><span>Your progress</span><b>${Math.round(100 * done / order.length)}% complete</b></div>
      <div class="pc-body">
        <div class="pc-rank"><span class="pc-badge" aria-hidden="true">${rank.icon}</span><div><div class="pc-label">Rank</div><div class="pc-name">${rank.name}</div></div></div>
        <div class="xp" role="img" aria-label="${pct}% of the way to the next rank">${Array.from({ length: SEG }, (_, k) => `<i class="${k < on ? "on" : ""}"></i>`).join("")}</div>
        <div class="pc-next">${nextRank ? `${nextRank.stars - total} more stars to <b>${nextRank.name}</b>` : "Top rank reached."}</div>
      </div>
      <div class="pc-stats">
        <div><b>${total}</b><span>Stars</span></div>
        <div><b>${done}</b><span>Levels</span></div>
        <div><b>${SDQ.Save.data.cards.length}</b><span>Cards</span></div>
        <div><b>${SDQ.Save.questCount()}</b><span>Badges</span></div>
      </div>`;
    const hc = $("#hero-count"); if (hc) hc.textContent = ` · ${order.length} levels · ${maxStars} stars`;

    // play button
    const nextInfo = nextId && itemInfo(nextId);
    $("#play-next").textContent = nextInfo
      ? (SDQ.BOSSES[nextId] && !nextInfo.mini ? "Boss › " : "Next › " + nextInfo.num + " ") + nextInfo.title
      : "All cleared › replay for 3 stars";
    $("#btn-play").onclick = () => openItem(nextId || order[0]);

    const root = $("#worlds");
    root.innerHTML = "";
    SDQ.WORLDS.forEach((w, wi) => {
      const theme = WORLD_THEME[w.id] || WORLD_THEME[1];
      const playable = w.items.filter(id => itemInfo(id));
      const worldLocked = !playable.length || !isUnlocked(playable[0]);
      const doneCount = playable.filter(isDone).length;
      const wStars = playable.reduce((s, id) => s + (SDQ.Save.level(id).stars || 0), 0);
      const sec = document.createElement("section");
      sec.className = "world" + (worldLocked ? " locked" : "");
      sec.style.setProperty("--wa", theme.a);
      sec.style.setProperty("--wb", theme.b);
      const cleared = !worldLocked && doneCount === playable.length;
      const active = !worldLocked && !cleared && playable.includes(nextId);
      const state = worldLocked ? `<span class="world-state">Locked</span>` : cleared ? `<span class="world-state cleared">Cleared</span>` : active ? `<span class="world-state active">In progress</span>` : "";
      const readiness = w.id === 6 ? (() => { const r = SDQ.Save.readiness(); return `<div class="world-readiness">Interview readiness: <b>${r.count ? r.score + "/100" : "not measured yet"}</b>${r.count ? ` · practise next: <b>${({ requirements: "Requirements", estimation: "Estimation", design: "High-level design", deepdive: "Deep dive", tradeoffs: "Trade-offs", communication: "Communication" })[r.weakest]}</b>` : " · finish a mock interview to get your score"}</div>`; })() : "";
      sec.innerHTML = `
        <div class="world-num"><small>World</small>${String(w.id).padStart(2, "0")}</div>
        <div class="world-main">
          <div class="world-head">
            <div class="world-titles">
              <h2>${w.title.replace(/^World \d+:\s*/, "")}${state}</h2>
              <p>${w.desc}</p>${readiness}
            </div>
            <div class="world-prog">
              <div class="wp-nums"><span><b>${doneCount}</b>/${playable.length} levels</span><span>★ <b>${wStars}</b>/${playable.length * 3}</span></div>
              <div class="wp-bar" role="img" aria-label="${doneCount} of ${playable.length} levels done">${playable.map(id => `<i class="${isDone(id) ? "on" : ""}"></i>`).join("")}</div>
            </div>
          </div>
          <div class="track"><svg class="track-line" aria-hidden="true"></svg><div class="track-nodes"></div></div>
        </div>`;
      const track = sec.querySelector(".track-nodes");
      track.style.setProperty("--n", w.items.length);
      w.items.forEach((id, i) => {
        const info = itemInfo(id);
        const isBoss = id.startsWith("boss");
        const b = document.createElement("button");
        b.style.setProperty("--i", i);
        if (!info) {
          b.className = "stop soon" + (isBoss ? " boss" : "");
          b.innerHTML = `<span class="orb">${isBoss ? "BOSS" : id}</span><span class="stop-title">${SDQ.COMING_SOON[id] || (isBoss ? "Boss" : "Coming soon")}</span><span class="stop-sub">Planned</span>`;
          b.onclick = () => { SDQ.Sfx && SDQ.Sfx.play("deny"); toast("This level is planned for a later version. It won't block your progress."); };
          track.appendChild(b);
          return;
        }
        const save = SDQ.Save.level(id);
        const unlocked = isUnlocked(id);
        const bossLike = !!SDQ.BOSSES[id] && !info.mini;
        const stars = save.stars || 0;
        const review = save.completed && SDQ.Save.needsReview(info.concept);
        b.className = "stop" + (bossLike ? " boss" : "") + (save.completed ? " done" : "") + (id === nextId ? " next" : "") + (unlocked ? "" : " locked");
        b.disabled = !unlocked;
        b.title = info.title;
        const LOCK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-label="Locked"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`;
        const orb = !unlocked ? LOCK : info.icon || (bossLike ? "BOSS" : info.num);
        b.innerHTML = `${id === nextId ? `<span class="go-tag">YOU ARE HERE</span>` : ""}${review ? `<span class="review" title="Time for a quick review">🔁</span>` : ""}
          <span class="orb">${orb}</span>
          <span class="stop-title">${info.title}</span>
          <span class="stop-stars">${[0, 1, 2].map(k => `<i class="${k < stars ? "on" : ""}">★</i>`).join("")}</span>`;
        b.onclick = () => openItem(id);
        track.appendChild(b);
      });
      root.appendChild(sec);
    });
    requestAnimationFrame(drawTracks);
    if (SDQ.Hero) SDQ.Hero.start();
  }

  // connect the level orbs of each world with a curvy road
  function drawTracks() {
    document.querySelectorAll("#worlds .track").forEach(tr => {
      const svg = tr.querySelector(".track-line");
      const box = tr.getBoundingClientRect();
      svg.setAttribute("width", box.width);
      svg.setAttribute("height", box.height);
      svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
      const pts = [...tr.querySelectorAll(".orb")].map(o => {
        const r = o.getBoundingClientRect();
        const st = o.closest(".stop").getBoundingClientRect();
        return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top, top: st.top - box.top };
      });
      if (pts.length < 2) { svg.innerHTML = ""; return; }
      // straight line along a row; when the row wraps, route round the labels:
      // out to the right edge, back along the gap between rows, in from the left
      const seg = (a, b) => {
        if (Math.abs(a.y - b.y) < 20) return ` L${b.x},${b.y}`;
        const xr = Math.min(box.width - 2, a.x + 60), xl = Math.max(2, b.x - 60), gy = b.top - 9;
        return ` L${xr},${a.y} L${xr},${gy} L${xl},${gy} L${xl},${b.y} L${b.x},${b.y}`;
      };
      let d = `M${pts[0].x},${pts[0].y}`;
      for (let i = 1; i < pts.length; i++) d += seg(pts[i - 1], pts[i]);
      // how far along the road the player has got
      const stops = [...tr.querySelectorAll(".stop")];
      const reached = stops.reduce((n, s, i) => (s.classList.contains("done") || s.classList.contains("next")) ? i : n, 0);
      let d2 = `M${pts[0].x},${pts[0].y}`;
      for (let i = 1; i <= reached; i++) d2 += seg(pts[i - 1], pts[i]);
      svg.innerHTML = `<path class="road" d="${d}"/><path class="road-dash" d="${d}"/>${reached > 0 ? `<path class="road-done" d="${d2}"/>` : ""}`;
    });
  }
  window.addEventListener("resize", () => { if ($("#screen-map").classList.contains("active")) drawTracks(); });

  // ---------------- concept deck ----------------
  function renderDeck() {
    const root = $("#deck");
    root.innerHTML = "";
    const seen = new Set();
    for (const id of playableOrder()) {
      const info = itemInfo(id);
      const cid = info.concept;
      if (seen.has(cid) || !SDQ.CONCEPTS[cid]) continue;
      seen.add(cid);
      const div = document.createElement("div");
      if (SDQ.Save.data.cards.includes(cid)) {
        const score = SDQ.Save.conceptScore(cid);
        const pct = Math.max(5, Math.min(100, (score - 400) / 10));
        const review = SDQ.Save.needsReview(cid);
        div.innerHTML = conceptCardHTML(cid, `<div class="strength"><div style="width:${pct}%"></div></div>
          <div class="tiny muted">Strength ${score}${review ? " · 🔁 time for a review: replay " + (info.num === "Boss" ? "the boss" : "level " + info.num) : ""}</div>`);
      } else {
        div.className = "locked-card";
        div.innerHTML = `🔒<br>Finish ${info.num === "Boss" ? "the boss \"" + info.title + "\"" : "level " + info.num} to earn this card`;
      }
      root.appendChild(div);
    }
  }

  // ============================================================
  // LEVEL CONTROLLER
  // ============================================================
  const METERS = {
    errors:  { label: "Failed requests", metric: "errorRate", fmt: v => v == null ? "–" : (v * 100).toFixed(v > 0 && v < 0.1 ? 1 : 0) + "%", tone: v => v == null ? "" : v > 0.05 ? "bad" : v > 0.01 ? "warn" : "good" },
    latency: { label: "Response time", metric: "avgLatency", fmt: v => v == null ? "–" : Math.round(v) + " ms", tone: v => v == null ? "" : v > 300 ? "bad" : v > 150 ? "warn" : "good" },
    cost:    { label: "Cost / month", metric: "cost", fmt: v => "$" + Math.round(v), tone: (v, lvl) => v > (lvl.budget || 1e9) ? "warn" : "" },
    lost:    { label: "Lost orders", metric: "lostData", fmt: v => v == null ? "–" : String(Math.round(v)), tone: v => v == null ? "" : v > 0 ? "bad" : "good" },
    backlog: { label: "Jobs waiting", metric: "backlog", fmt: v => v == null ? "–" : String(Math.round(v)), tone: v => v == null ? "" : v > 300 ? "bad" : v > 50 ? "warn" : "good" },
    conflicts: { label: "Conflicts", metric: "conflicts", fmt: v => v == null ? "–" : String(Math.round(v)), tone: v => v == null ? "" : v > 0 ? "bad" : "good" },
    duplicates: { label: "Double charges", metric: "duplicates", fmt: v => v == null ? "–" : String(Math.round(v)), tone: v => v == null ? "" : v > 0 ? "bad" : "good" },
    bots:    { label: "Bots blocked", metric: "botBlockedPct", fmt: v => v == null ? "–" : Math.round(v) + "%", tone: v => v == null ? "" : v < 50 ? "bad" : v < 95 ? "warn" : "good" },
    storage: { label: "DB storage", metric: "storagePct", fmt: v => v == null ? "–" : Math.min(100, Math.round(v)) + "%", tone: v => v == null ? "" : v >= 100 ? "bad" : v > 70 ? "warn" : "good" }
  };

  function designCost(design) {
    return design.nodes.reduce((s, n) => s + (SDQ.COMPONENTS[n.type].cost || 0) +
      (n.addons || []).reduce((a, ad) => a + (SDQ.COMPONENTS[ad].cost || 0), 0), 0);
  }

  function presetDesign(level) {
    return {
      nodes: clone(level.nodes).map(n => Object.assign({ addons: [] }, n)),
      edges: clone(level.edges || [])
    };
  }

  const Level = {
    speed: 1,

    init() {
      this.editor = new SDQ.Editor($("#canvas"), {
        toast,
        onChange: () => this.onDesignChange()
      });
      $("#btn-run").onclick = () => this.sim ? this.stop() : this.run();
      $("#btn-back").onclick = () => this.leave();
      $("#btn-brief").onclick = () => this.showBrief();
      $("#btn-hint").onclick = () => this.hint();
      $("#btn-reset-design").onclick = () => {
        if (this.sim) { SDQ.Sfx && SDQ.Sfx.play("deny"); return toast("Press ■ Stop first."); }
        this.design = presetDesign(this.level);
        this.editor.load(this.level, this.design);
        this.onDesignChange();
        toast("Design reset to the start of the level.");
      };
      document.querySelectorAll(".speed [data-speed]").forEach(b => {
        b.onclick = () => {
          this.speed = +b.getAttribute("data-speed");
          document.querySelectorAll(".speed [data-speed]").forEach(x => x.classList.toggle("on", x === b));
          if (this.speed < 1) toast("🐢 Slow motion: watch exactly where requests fail.");
        };
      });
    },

    // opts.level + opts.onDone are used by bosses (build stage)
    open(id, opts) {
      this.stop(true);
      this.id = id;
      this.opts = opts || {};
      this.level = this.opts.level || SDQ.LEVELS[id];
      const lvl = this.level;
      const saved = SDQ.Save.level(id);
      const locked = lvl.lockedUntilRun || [];
      this.unlocked = new Set(lvl.tools.filter(t => !locked.includes(t) || saved.unlocked));
      this.design = saved.design && this.validDesign(saved.design) ? clone(saved.design) : presetDesign(lvl);
      this.hintsUsed = 0;
      this.hintIdx = 0;
      this.hintText = null;
      this.lastMetrics = null;
      this.freshTools = new Set();

      $("#lvl-num").textContent = lvl.num === "Boss" ? "👑 Boss" : "Level " + lvl.num;
      $("#lvl-name").textContent = lvl.title;
      this.renderTools();
      this.renderTraffic();
      showScreen("screen-level");
      this.editor.load(lvl, this.design);
      this.renderMeters(null);
      this.renderGoals(null);
      this.updateCoach();
      this.resetProgress();
      if (!this.opts.skipBrief) this.showBrief();
    },

    validDesign(d) {
      if (!d || !Array.isArray(d.nodes) || !Array.isArray(d.edges)) return false;
      if (!d.nodes.every(n => SDQ.COMPONENTS[n.type])) return false;
      // the level's fixed parts must still be there
      return this.level.nodes.every(ln => d.nodes.some(n => n.id === ln.id));
    },

    leave() {
      this.stop(true);
      closeModal();
      if (this.opts.onLeave) { this.opts.onLeave(); return; }
      renderMap();
      showScreen("screen-map");
    },

    onDesignChange() {
      if (!this.opts.noSave) SDQ.Save.setLevel(this.id, { design: this.design });
      this.hintText = null;
      this.lastMetrics = null;
      this.renderMeters(null);
      this.renderGoals(null);
      this.updateCoach();
    },

    // ---------- side panels ----------
    renderTools() {
      const root = $("#tools");
      root.innerHTML = "";
      for (const type of this.level.tools) {
        const def = SDQ.COMPONENTS[type];
        const open = this.unlocked.has(type);
        const div = document.createElement("div");
        div.className = "tool" + (open ? "" : " locked") + (this.freshTools.has(type) ? " fresh" : "");
        const cap = (this.level.capacity && this.level.capacity[type]) || def.capacity;
        div.innerHTML = open
          ? `<span class="t-icon">${def.icon}</span><div><div class="t-name">${def.name}</div><div class="t-meta">${cap ? cap + " req/s · " : ""}$${def.cost}/mo</div></div>`
          : `<span class="t-icon">🔒</span><div><div class="t-name">???</div><div class="t-meta">Press Run first to find out what's missing</div></div>`;
        div.title = open ? def.desc : "Locked";
        this.bindToolDrag(div, type, open);
        root.appendChild(div);
      }
    },

    bindToolDrag(div, type, open) {
      div.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        if (!open) { SDQ.Sfx && SDQ.Sfx.play("deny"); toast("🔒 Press ▶ Run first to discover what's missing."); return; }
        const start = { x: e.clientX, y: e.clientY };
        let ghost = null;
        const move = (ev) => {
          if (!ghost && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > 6) {
            ghost = document.createElement("div");
            ghost.className = "drag-ghost";
            ghost.textContent = SDQ.COMPONENTS[type].icon;
            document.body.appendChild(ghost);
          }
          if (ghost) { ghost.style.left = ev.clientX + "px"; ghost.style.top = ev.clientY + "px"; }
        };
        const up = (ev) => {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
          if (ghost) {
            ghost.remove();
            const p = this.editor.screenToCanvas(ev.clientX, ev.clientY);
            if (p) this.editor.addPart(type, p);
          } else {
            this.editor.addPart(type);
          }
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
      });
    },

    renderTraffic() {
      const root = $("#traffic-list");
      root.innerHTML = "";
      for (const t of this.level.traffic) {
        const k = SDQ.KINDS[t.kind];
        const n = this.level.nodes.find(x => x.id === t.client);
        const when = t.from != null ? ` <span class="muted">(at ${t.from}s)</span>` : "";
        const li = document.createElement("li");
        li.className = "traffic";
        li.innerHTML = `<span class="dot" style="background:${k.color}"></span><span><b>${t.rate}/s</b> ${esc(n ? (n.label || "Customers") : "")}: ${k.label.toLowerCase()}${when}</span>`;
        root.appendChild(li);
      }
      for (const sp of this.level.spikes || []) {
        const li = document.createElement("li");
        li.className = "traffic";
        const what = sp.kinds ? sp.kinds.map(k => SDQ.KINDS[k].label.toLowerCase()).join(", ") : "all traffic";
        li.innerHTML = `<span class="dot" style="background:#ef4444"></span><span>⚡ At ${sp.from}s: ${what} ×${sp.mult} for ${sp.to - sp.from}s</span>`;
        root.appendChild(li);
      }
      for (const ev of this.level.events || []) {
        const li = document.createElement("li");
        li.className = "traffic";
        li.innerHTML = `<span class="dot" style="background:#f59e0b"></span><span>${ev.type === "restart" ? `🔄 At ${ev.at}s: the server restarts` : ev.type === "kill" ? `💀 At ${ev.at}s: ${ev.what || "a server dies"}` : ev.type === "region" ? `🌩️ At ${ev.at}s: a whole data centre goes offline` : ev.type === "partition" ? `🌉 At ${ev.at}s: the data centres lose contact for ${ev.dur}s` : `📣 At ${ev.at}s: ${ev.what || "something happens… 👀"}`}</span>`;
        root.appendChild(li);
      }
    },

    renderMeters(live) {
      const root = $("#meters");
      root.innerHTML = "";
      for (const key of this.level.meters || ["errors", "latency", "cost"]) {
        const m = METERS[key];
        let v = null;
        if (key === "cost") v = designCost(this.design);
        else if (live) v = live[m.metric];
        else if (this.lastMetrics) v = this.lastMetrics[m.metric];
        const div = document.createElement("div");
        div.className = "meter " + (m.tone(v, this.level) || "");
        div.innerHTML = `<div class="m-label">${m.label}</div><div class="m-val">${m.fmt(v)}</div>`;
        root.appendChild(div);
      }
    },

    evaluate(m) {
      const lvl = this.level;
      const goals = lvl.goals.map(g => Object.assign({ g }, SDQ.checkGoal(g, m)));
      const goalsPass = goals.every(x => x.pass);
      const budgetPass = lvl.budget == null || m.cost <= lvl.budget;
      const bonus = (lvl.bonus || []).map(g => Object.assign({ g }, SDQ.checkGoal(g, m)));
      const bonusPass = bonus.every(x => x.pass);
      const stars = goalsPass ? 1 + (budgetPass ? 1 : 0) + (bonusPass ? 1 : 0) : 0;
      return { goals, goalsPass, budgetPass, bonus, bonusPass, stars };
    },

    renderGoals(m) {
      const lvl = this.level;
      const root = $("#goal-list");
      root.innerHTML = "";
      const ev = m ? this.evaluate(m) : null;
      const item = (kind, label, state, val) => {
        const li = document.createElement("li");
        li.className = "goal" + (state === true ? " pass" : state === false ? " fail" : "");
        li.innerHTML = `<div class="g-kind">${kind}</div><div class="g-top"><span class="g-state">${state === true ? "✅" : state === false ? "❌" : "○"}</span><span>${label}</span></div>${val ? `<div class="g-val">${val}</div>` : ""}`;
        root.appendChild(li);
      };
      lvl.goals.forEach((g, i) => item(i === 0 ? "⭐ Star 1: goals" : "", g.label, ev ? ev.goals[i].pass : null, ev ? "Now: " + SDQ.formatMetric(g.metric, ev.goals[i].value) : ""));
      if (lvl.budget != null) {
        const cost = designCost(this.design);
        item("⭐ Star 2: budget", `Costs no more than $${lvl.budget}/month`, ev ? ev.budgetPass : (cost <= lvl.budget ? null : false), `Now: $${cost}/month`);
      }
      (lvl.bonus || []).forEach((g, i) => item(i === 0 ? "⭐ Star 3: bonus" : "", g.label, ev ? ev.bonus[i].pass : null, ev ? "Now: " + SDQ.formatMetric(g.metric, ev.bonus[i].value) : ""));
    },

    updateCoach() {
      const c = $("#coach");
      if (this.hintText) { c.innerHTML = this.hintText; return; }
      if (this.sim) {
        c.innerHTML = this.level.runTip || "👀 Each dot is a request. <b>✓</b> = answered, <b>🔥</b> = a part was overloaded, <b>❓</b> = nobody answered. Try 🐢 slow motion to see details.";
        return;
      }
      const lvl = this.level;
      if ((lvl.lockedUntilRun || []).some(t => !this.unlocked.has(t))) { c.innerHTML = lvl.firstRunTip || "Press <b>▶ Run</b> to see what happens."; return; }
      const nodes = this.design.nodes, edges = this.design.edges;
      const typeOf = id => (nodes.find(n => n.id === id) || {}).type;
      for (const step of lvl.coach || []) {
        if (step.node && !nodes.some(n => n.type === step.node)) { c.innerHTML = step.text; return; }
        if (step.count && nodes.filter(n => n.type === step.count[0]).length < step.count[1]) { c.innerHTML = step.text; return; }
        if (step.addon && !nodes.some(n => (n.addons || []).includes(step.addon))) { c.innerHTML = step.text; return; }
        if (step.edge) {
          const [ft, tt] = step.edge;
          const linked = n => edges.some(e => e.from === n.id && typeOf(e.to) === tt);
          const froms = nodes.filter(n => n.type === ft);
          let ok = step.all ? froms.every(linked) : froms.some(linked);
          if (step.allTo) {
            const tos = nodes.filter(n => n.type === tt);
            ok = tos.length > 0 && tos.every(t => edges.some(e => e.to === t.id && typeOf(e.from) === ft));
          }
          if (!ok) { c.innerHTML = step.text; return; }
        }
        if (step.ready) { c.innerHTML = step.text; return; }
      }
      c.innerHTML = "";
    },

    hint() {
      const hints = this.level.hints || [];
      if (!hints.length) return toast("No hints for this one. You've got this!");
      SDQ.Sfx && SDQ.Sfx.play("hint");
      const i = this.hintIdx % hints.length;
      this.hintIdx++;
      this.hintsUsed++;
      this.hintText = `💡 <b>Hint ${i + 1} of ${hints.length}:</b> ${hints[i]}`;
      this.updateCoach();
    },

    showBrief() {
      const lvl = this.level;
      const goals = lvl.goals.map(g => `<li>${g.label}</li>`).join("");
      const card = openModal(`<div class="kicker">${lvl.num === "Boss" ? "Boss build" : "Level " + lvl.num} · World ${lvl.world}</div>
        <h2>${lvl.title}</h2>
        <p class="brief-story">${lvl.brief}</p>
        <h3>Your goals</h3>
        <ul>${goals}</ul>
        <p class="muted tiny">⭐ Earn up to 3 stars: meet the goals${lvl.budget != null ? `, stay under $${lvl.budget}/month` : ""}${lvl.bonus && lvl.bonus.length ? `, and beat the bonus: <i>${lvl.bonus.map(b => b.label).join(", ")}</i>` : ""}.</p>
        <div class="actions"><button class="btn primary big" data-a="go">Let's go!</button></div>`);
      card.querySelector('[data-a="go"]').onclick = closeModal;
    },

    // ---------- running ----------
    resetProgress() {
      $("#progress-fill").style.width = "0%";
      $("#time-left").textContent = "";
    },

    run() {
      closeModal();
      this.hintText = null;
      this.sim = new SDQ.Simulation(this.level, this.design);
      this.editor.setLocked(true);
      this.editor.clearDots();
      $("#btn-run").textContent = "■ Stop";
      this.updateCoach();
      this.last = performance.now();
      this.goalTimer = 0;
      this.sfxCrashes = 0;
      SDQ.Sfx && SDQ.Sfx.play("start");
      const loop = (now) => {
        if (!this.sim) return;
        const dt = Math.min(0.05, (now - this.last) / 1000);
        this.last = now;
        const sim = this.sim;
        sim.advance(dt * this.speed);
        this.editor.spawn(sim.newDots.splice(0));
        this.editor.animate(dt, this.speed);
        this.editor.updateLive(sim);
        for (const b of sim.banners.splice(0)) { this.banner(b.text, b.bad); if (!/crashed/.test(b.text)) SDQ.Sfx && SDQ.Sfx.play(b.bad ? "alarm" : "whoosh"); }
        this.sounds(sim);
        this.goalTimer += dt;
        if (this.goalTimer > 0.25) {
          this.goalTimer = 0;
          this.renderMeters(sim.live());
          this.renderGoals(sim.metrics());
        }
        $("#progress-fill").style.width = Math.min(100, 100 * sim.t / sim.duration) + "%";
        $("#time-left").textContent = Math.max(0, Math.ceil(sim.duration - sim.t)) + "s left";
        if (sim.finished) { this.finish(); return; }
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    },

    stop(silent) {
      cancelAnimationFrame(this.raf);
      const wasRunning = !!this.sim;
      this.sim = null;
      $("#btn-run").textContent = "▶ Run";
      if (!this.editor || !wasRunning) return;
      this.editor.setLocked(false);
      this.editor.clearDots();
      this.editor.resetLive();
      this.resetProgress();
      this.renderMeters(null);
      this.renderGoals(null);
      this.updateCoach();
      if (!silent) SDQ.Sfx && SDQ.Sfx.play("stop");
      if (!silent) toast("Stopped. Change your design and press ▶ Run again.");
    },

    // sound effects for what's happening in the simulation
    sounds(sim) {
      if (!SDQ.Sfx) return;
      if (sim.stats.crashes > this.sfxCrashes) { this.sfxCrashes = sim.stats.crashes; SDQ.Sfx.play("crash"); return; }
      for (const n of Object.values(sim.nodes)) {
        if (n.role === "client" || n.role === "worker") continue;
        if (n.util > 1.05 && !n.sfxHot) { n.sfxHot = true; SDQ.Sfx.play("alarm"); }
        else if (n.util < 0.9) n.sfxHot = false;
      }
    },

    banner(text, bad) {
      const b = $("#banner");
      b.textContent = text;
      b.style.borderColor = bad ? "var(--bad)" : "var(--warn)";
      b.classList.add("show");
      clearTimeout(this.bannerTimer);
      this.bannerTimer = setTimeout(() => b.classList.remove("show"), 2600);
    },

    finish() {
      const sim = this.sim;
      const m = sim.metrics();
      cancelAnimationFrame(this.raf);
      this.sim = null;
      this.lastMetrics = m;
      $("#btn-run").textContent = "▶ Run again";
      this.editor.setLocked(false);
      this.editor.updateLive(sim);
      setTimeout(() => this.editor.clearDots(), 600);
      this.renderMeters(null);
      this.renderGoals(m);
      this.updateCoach();

      const lvl = this.level;
      const newly = (lvl.lockedUntilRun || []).filter(t => !this.unlocked.has(t));
      if (newly.length) {
        newly.forEach(t => { this.unlocked.add(t); this.freshTools.add(t); });
        if (!this.opts.noSave) SDQ.Save.setLevel(this.id, { unlocked: true });
        this.renderTools();
        this.updateCoach();
        return this.firstRunModal(m, newly);
      }
      const res = this.evaluate(m);
      if (res.stars > 0) this.successModal(res, m);
      else {
        if (!this.opts.noSave) SDQ.Save.practise(lvl.concept, lvl.difficulty || 900, 0, 0.25);
        this.failModal(res, m);
      }
    },

    diagnose(m, res) {
      const out = [];
      const total = m.total || 1;
      const reasons = Object.entries(m.reasons).sort((a, b) => b[1] - a[1]).slice(0, 3);
      for (const [key, w] of reasons) {
        const pct = Math.max(1, Math.round(100 * w / total));
        if (key.startsWith("overload:")) {
          const n = this.design.nodes.find(x => x.id === key.slice(9));
          const name = n ? (n.label || SDQ.COMPONENTS[n.type].name) : "A part";
          out.push(`🔥 <b>${esc(name)}</b> ${SDQ.REASONS.overload.text} <span class="muted">(${pct}% of requests)</span>`);
        } else {
          const r = SDQ.REASONS[key];
          if (r) out.push(`${r.icon} ${r.text} <span class="muted">(${pct}% of requests)</span>`);
        }
      }
      if (m.lostData > 0) out.push(`💨 <b>${m.lostData} orders were lost</b> when the server restarted. They only lived in its memory.`);
      if (res) {
        for (const x of res.goals.concat(res.bonus)) {
          if (x.pass) continue;
          if (x.g.metric === "avgLatency" && m.errorRate < 0.999) out.push(`🐢 Customers waited <b>${Math.round(x.value)} ms</b> on average (goal: under ${x.g.max} ms).`);
          if (x.g.metric === "maxClientLatency") out.push(`🐢 The slowest group of customers waited <b>${Math.round(x.value)} ms</b> (goal: under ${x.g.max} ms).`);
          if (x.g.metric === "crashes") out.push(`💥 Something crashed ${x.value} time${x.value === 1 ? "" : "s"}.`);
          if (x.g.metric === "conflicts") out.push(this.level.conflictText ? this.level.conflictText.replace("{n}", x.value) : `⚖️ <b>${x.value} payments</b> were accepted on both sides during the split. The two data centres now disagree about people's money!`);
          if (x.g.metric === "duplicates") out.push(`💸 <b>${x.value} customers were charged twice</b>: the answer got lost, the phone retried, and the server took the payment again.`);
          if (x.g.metric === "undecidedDbs") out.push(`🤔 ${x.value} database(s) have no CAP choice yet. Drop 🛡️ or 🟢 on each.`);
          if (x.g.metric === "backlog") out.push(`📬 <b>${x.value} jobs</b> were still waiting in the queue at the end (goal: under ${x.g.max}). Are there enough workers taking jobs out?`);
          if (x.g.metric === "botBlockedPct") out.push(`🤖 Only ${Math.round(x.value)}% of the bot's requests were blocked.`);
          if (x.g.metric.startsWith("count:")) out.push(`🔢 You used ${x.value} ${SDQ.COMPONENTS[x.g.metric.slice(6)].name.toLowerCase()}(s) (${x.g.label.toLowerCase()}).`);
          if (x.g.metric === "storagePct") out.push(`📦 The database got ${Math.min(100, Math.round(x.value))}% full.`);
        }
      }
      return out;
    },

    firstRunModal(m, newly) {
      SDQ.Sfx && SDQ.Sfx.play("unlock");
      const lvl = this.level;
      const diag = this.diagnose(m, this.evaluate(m)).map(d => `<div class="diag">${d}</div>`).join("");
      const unlocks = newly.map(t => {
        const d = SDQ.COMPONENTS[t];
        return `<div class="unlock"><span class="u-icon">${d.icon}</span><div><div class="kicker">New tool unlocked</div><b>${d.name}</b><br>${d.desc}</div></div>`;
      }).join("");
      const card = openModal(`<div class="kicker">What happened?</div><h2>Something went wrong 🤔</h2>
        ${diag}
        <p style="margin-top:14px">${lvl.unlockText || ""}</p>
        ${unlocks}
        <div class="actions"><button class="btn primary" data-a="ok">Let's fix it!</button></div>`);
      card.querySelector('[data-a="ok"]').onclick = closeModal;
    },

    failModal(res, m) {
      SDQ.Sfx && SDQ.Sfx.play("fail");
      const diag = this.diagnose(m, res).map(d => `<div class="diag">${d}</div>`).join("") || `<div class="diag">Some goals weren't met yet.</div>`;
      const card = openModal(`<div class="kicker">Not quite yet</div><h2>Almost there! 💪</h2>
        <p>Here's what went wrong:</p>${diag}
        <p class="muted">Tip: use <b>🐢 slow motion</b> to see exactly where requests fail, or tap <b>💡 Hint</b>.</p>
        <div class="actions">${this.level.allowMoveOn && this.opts.onDone ? `<button class="btn" data-a="move">Move on anyway</button>` : ""}<button class="btn" data-a="hint">💡 Show a hint</button><button class="btn primary" data-a="ok">Try again</button></div>`);
      card.querySelector('[data-a="ok"]').onclick = closeModal;
      const mv = card.querySelector('[data-a="move"]');
      if (mv) mv.onclick = () => { closeModal(); this.opts.onDone({ stars: 0, failed: true, metrics: m, design: clone(this.design) }); };
      card.querySelector('[data-a="hint"]').onclick = () => { closeModal(); this.hint(); };
    },

    successModal(res, m) {
      const lvl = this.level;
      const stars = res.stars;
      SDQ.Sfx && SDQ.Sfx.play("chime");
      SDQ.Sfx && SDQ.Sfx.stars(stars, 0.2);
      const row = (ok, text) => `<li>${ok ? "✅" : "❌"} ${text}</li>`;
      const bonusTxt = (lvl.bonus || []).map(b => b.label).join(", ");
      if (this.opts.onDone) {
        // boss build stage: hand the result back
        const card = openModal(`<div class="kicker">Design survived!</div><h2>Your system works 🎉</h2>
          <div class="star-row">${"⭐".repeat(stars)}${"☆".repeat(3 - stars)}</div>
          <ul class="star-list">${row(true, "Goals met")}${row(res.budgetPass, `Budget: $${m.cost}/month (limit $${lvl.budget})`)}${bonusTxt ? row(res.bonusPass, "Bonus: " + bonusTxt) : ""}</ul>
          <div class="actions"><button class="btn" data-a="again">Improve my design</button><button class="btn primary" data-a="next">Continue ➜</button></div>`);
        card.querySelector('[data-a="again"]').onclick = closeModal;
        card.querySelector('[data-a="next"]').onclick = () => { closeModal(); this.opts.onDone({ stars, metrics: m, design: clone(this.design) }); };
        return;
      }
      const prevStars = SDQ.Save.level(this.id).stars || 0;
      SDQ.Save.complete(this.id, stars);
      SDQ.Save.practise(lvl.concept, lvl.difficulty || 900, this.hintsUsed ? 0.5 : 1, 1);
      const better = stars > prevStars && prevStars > 0 ? `<p class="muted">New best! (was ${prevStars} ⭐)</p>` : "";
      const card = openModal(`<div class="kicker">Level ${lvl.num} complete</div><h2>${lvl.title} 🎉</h2>
        <div class="star-row">${"⭐".repeat(stars)}${"☆".repeat(3 - stars)}</div>${better}
        <ul class="star-list">${row(true, "Goals met")}${lvl.budget != null ? row(res.budgetPass, `Budget: $${m.cost}/month (limit $${lvl.budget})`) : ""}${bonusTxt ? row(res.bonusPass, "Bonus: " + bonusTxt) : ""}</ul>
        <p class="muted" style="margin-top:10px">Average response ${Math.round(m.avgLatency)} ms · ${(m.errorRate * 100).toFixed(1)}% failed</p>
        <div class="actions">${stars < 3 ? `<button class="btn" data-a="again">Try for ${3 - stars} more ⭐</button>` : ""}<button class="btn primary" data-a="next">Continue ➜</button></div>`);
      const again = card.querySelector('[data-a="again"]');
      if (again) again.onclick = closeModal;
      card.querySelector('[data-a="next"]').onclick = () => {
        const nxt = nextItem(this.id);
        conceptFlow(lvl.concept, lvl.difficulty || 900, () => this.afterLevel(nxt));
      };
    },

    afterLevel(nxt) {
      const info = nxt && itemInfo(nxt);
      const quest = SDQ.Quests && SDQ.Quests.offerFor(this.id);
      const card = openModal(`<h2>Nice work! 🙌</h2><p>The <b>${SDQ.CONCEPTS[this.level.concept].term}</b> card was added to your concept deck.</p>
        ${quest ? `<div class="quest-offer"><div><b>🎬 Optional side quest</b><br><span class="tiny">${esc(quest.hook)} ${quest.video ? "A short video by " + esc(quest.video.creator) : "A short reading"}, then 3 quick questions for a 🎖️ badge.</span></div><button class="btn" data-a="quest">Start side quest</button></div>` : ""}
        <div class="actions"><button class="btn" data-a="map">Back to map</button>${info ? `<button class="btn primary" data-a="next">Next: ${esc(info.title)} ➜</button>` : ""}</div>`);
      const qb = card.querySelector('[data-a="quest"]');
      if (qb) qb.onclick = () => { closeModal(); this.leave(true); SDQ.Quests.open(this.id, "map"); };
      card.querySelector('[data-a="map"]').onclick = () => { closeModal(); this.leave(); };
      const nb = card.querySelector('[data-a="next"]');
      if (nb) nb.onclick = () => { closeModal(); openItem(nxt); };
    }
  };

  SDQ.UI = { showScreen, toast, openModal, closeModal, confirmModal, renderMap, renderDeck, conceptCardHTML, conceptFlow, checkKeywords, nextItem, openItem, esc, clone };
  SDQ.Level = Level;
})();
