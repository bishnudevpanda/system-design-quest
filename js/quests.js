// ============================================================
// SIDE QUESTS: list screen, video/reading screen and quiz.
// Content lives in js/data/sidequests.js.
// ============================================================
window.SDQ = window.SDQ || {};

(function () {
  const $ = (s) => document.querySelector(s);
  const U = () => SDQ.UI;
  const PASS = 2;   // quiz answers needed (out of 3)

  function levelDone(id) { return !!SDQ.Save.level(id).completed; }
  function levelTitle(id) { const l = SDQ.LEVELS[id]; return l ? `Level ${l.num || id}: ${l.title}` : id; }

  const Quests = {
    // small offer shown after a level
    offerFor(levelId) {
      const q = SDQ.SIDEQUESTS && SDQ.SIDEQUESTS[levelId];
      if (!q || SDQ.Save.quest(levelId).done) return null;
      return q;
    },

    renderList() {
      const root = $("#quests");
      const ids = Object.keys(SDQ.SIDEQUESTS || {});
      const done = ids.filter(id => SDQ.Save.quest(id).done).length;
      root.innerHTML = `<p class="map-intro">Optional extras: one short video or reading, then a 3-question quiz. Pass the quiz to earn a 🎖️ badge and make that concept card stronger. They never block your progress.<br><b>${done} / ${ids.length}</b> badges earned.</p>
        <div class="quest-grid">${ids.map(id => {
          const q = SDQ.SIDEQUESTS[id];
          const st = SDQ.Save.quest(id);
          const open = levelDone(id);
          const kind = q.video ? "🎬 Video" : "📖 Reading";
          return `<button class="quest-card ${st.done ? "done" : ""} ${open ? "" : "locked"}" data-q="${id}" ${open ? "" : "disabled"}>
            <div class="qc-top"><span class="qc-kind">${kind}</span><span>${st.done ? "🎖️ Earned" : open ? "Open" : "🔒"}</span></div>
            <div class="qc-title">${U().esc(q.title)}</div>
            <div class="tiny muted">${open ? (q.video ? "by " + U().esc(q.video.creator) : U().esc(q.reads[0].label)) : "Finish " + U().esc(levelTitle(id)) + " to unlock"}</div>
          </button>`;
        }).join("")}</div>`;
      root.querySelectorAll("[data-q]").forEach(b => b.onclick = () => Quests.open(b.dataset.q));
    },

    open(id, from) {
      const q = SDQ.SIDEQUESTS[id];
      if (!q) return;
      this.from = from || "quests";
      U().showScreen("screen-quests");
      const root = $("#quests");
      const fileMode = location.protocol === "file:";
      const watchUrl = q.video ? "https://www.youtube.com/watch?v=" + q.video.id : "";
      const video = q.video ? `
        <div class="video-wrap"><iframe src="https://www.youtube-nocookie.com/embed/${q.video.id}?rel=0" title="${U().esc(q.video.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>
        <p class="credit">🎥 <b>${U().esc(q.video.title)}</b> by <b>${U().esc(q.video.creator)}</b> on YouTube.
          <a href="${watchUrl}" target="_blank" rel="noopener">Watch on YouTube ↗</a></p>
        <p class="tiny muted">${fileMode ? "Video not playing? YouTube often blocks videos in games opened straight from your computer. Use “Watch on YouTube” instead (it also gives the creator the view). The online version of the game plays videos here." : "If the video won't play here, the creator may have turned off embedding: use “Watch on YouTube”."}</p>` : "";
      const reads = q.reads && q.reads.length ? `<h3>${q.video ? "📖 Want to go deeper?" : "📖 Read this"}</h3><ul class="reads">${q.reads.map(r =>
        `<li>${r.url ? `<a href="${r.url}" target="_blank" rel="noopener">${U().esc(r.label)} ↗</a>` : `<b>${U().esc(r.label)}</b>`}<br><span class="tiny muted">${U().esc(r.note || "")}</span></li>`).join("")}</ul>` : "";
      root.innerHTML = `<div class="quest-panel">
        <div class="kicker">Side quest · after ${U().esc(levelTitle(id))}</div>
        <h2>${U().esc(q.title)}</h2>
        <p class="brief-story">${U().esc(q.hook)}</p>
        ${video}${reads}
        <div class="actions"><button class="btn" data-a="back">Not now</button><button class="btn primary" data-a="quiz">I'm done: take the quiz ➜</button></div>
      </div>`;
      root.querySelector('[data-a="back"]').onclick = () => Quests.leave();
      root.querySelector('[data-a="quiz"]').onclick = () => Quests.quiz(id);
      window.scrollTo(0, 0);
    },

    quiz(id) {
      const q = SDQ.SIDEQUESTS[id];
      const root = $("#quests");
      const picks = [];
      root.innerHTML = `<div class="quest-panel">
        <div class="kicker">Side quest quiz</div><h2>${U().esc(q.title)}</h2>
        <p class="muted">Get ${PASS} of ${q.quiz.length} right to earn the badge.</p>
        ${q.quiz.map((x, i) => `<div class="qq" data-i="${i}"><p><b>${i + 1}.</b> ${U().esc(x.q)}</p>
          <div class="qq-opts">${x.options.map((o, j) => `<button class="choice" data-i="${i}" data-j="${j}">${U().esc(o)}</button>`).join("")}</div><div class="qq-why tiny"></div></div>`).join("")}
        <div id="quiz-result"></div>
        <div class="actions"><button class="btn primary" data-a="check" disabled>Check my answers</button></div>
      </div>`;
      const check = root.querySelector('[data-a="check"]');
      root.querySelectorAll(".qq-opts .choice").forEach(b => b.onclick = () => {
        const i = +b.dataset.i, j = +b.dataset.j;
        if (check.dataset.done) return;
        picks[i] = j;
        root.querySelectorAll(`.choice[data-i="${i}"]`).forEach(x => x.classList.toggle("picked", x === b));
        SDQ.Sfx && SDQ.Sfx.play("click");
        check.disabled = q.quiz.some((_, k) => picks[k] == null);
      });
      check.onclick = () => {
        check.dataset.done = "1";
        let right = 0;
        q.quiz.forEach((x, i) => {
          const ok = picks[i] === x.answer;
          if (ok) right++;
          root.querySelectorAll(`.choice[data-i="${i}"]`).forEach(b => {
            const j = +b.dataset.j;
            b.disabled = true;
            if (j === x.answer) b.classList.add("right");
            else if (j === picks[i]) b.classList.add("wrong");
          });
          root.querySelector(`.qq[data-i="${i}"] .qq-why`).innerHTML = (ok ? "✅ " : "❌ ") + U().esc(x.why);
        });
        const wasDone = SDQ.Save.quest(id).done;
        SDQ.Save.finishQuest(id, right);
        const pass = right >= PASS;
        if (pass && !wasDone) SDQ.Save.practise(q.concept, 1000, 1, 0.5);
        SDQ.Sfx && SDQ.Sfx.play(pass ? "levelup" : "fail");
        root.querySelector("#quiz-result").innerHTML = pass
          ? `<div class="feedback good">🎖️ <b>Badge earned!</b> ${right} / ${q.quiz.length} right. Your <b>${U().esc(SDQ.CONCEPTS[q.concept] ? SDQ.CONCEPTS[q.concept].term : q.concept)}</b> card just got stronger.</div>`
          : `<div class="feedback ok">${right} / ${q.quiz.length} right. Read the explanations above, then try again whenever you like.</div>`;
        root.querySelector(".actions").innerHTML = `${pass ? "" : `<button class="btn" data-a="again">Try the quiz again</button>`}<button class="btn primary" data-a="back">${this.from === "map" ? "Back to map" : "All side quests"}</button>`;
        const again = root.querySelector('[data-a="again"]');
        if (again) again.onclick = () => Quests.quiz(id);
        root.querySelector('[data-a="back"]').onclick = () => Quests.leave();
      };
      window.scrollTo(0, 0);
    },

    leave() {
      if (this.from === "map") { U().renderMap(); U().showScreen("screen-map"); }
      else { Quests.renderList(); U().showScreen("screen-quests"); }
    }
  };

  SDQ.Quests = Quests;
})();
