// ============================================================
// BOSS LEVELS: a short scripted mini interview.
// Stage types: order, questions, choice, build, interview, reveal
// (see js/data/bosses.js). The typed-answer checks use simple
// keyword groups for now; an AI interviewer can replace them later.
// ============================================================
window.SDQ = window.SDQ || {};

(function () {
  const $ = (s) => document.querySelector(s);
  const U = () => SDQ.UI;
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const AREA_NAMES = {
    requirements: "Requirements",
    estimation: "Estimation",
    design: "High-level design",
    deepdive: "Deep dive",
    tradeoffs: "Trade-offs",
    communication: "Communication"
  };

  const Boss = {
    open(id) {
      this.id = id;
      this.boss = SDQ.BOSSES[id];
      this.stage = -1;
      this.results = [];   // {area, score 0..1, title}
      this.buildDesign = null;
      this.typed = [];      // every typed answer, for the communication score
      this.times = [];      // minutes spent on each stage (mock interviews)
      this.notes = [];      // coaching notes (mock interviews)
      clearInterval(this.timerId);
      const old = document.getElementById("boss-timer"); if (old) old.remove();
      $("#boss-title").textContent = (this.boss.mini ? "🧮 Level " + this.boss.num + ": " : (this.boss.icon || "👑") + " ") + this.boss.title;
      $("#btn-boss-back").onclick = () => { U().renderMap(); U().showScreen("screen-map"); };
      U().showScreen("screen-boss");
      SDQ.Sfx && SDQ.Sfx.play("boss", 0.1);
      this.renderSteps();
      this.panel(`<div class="kicker">${this.boss.mini ? "Level " + this.boss.num : this.boss.icon ? "Real-world boss " + this.boss.num : "Boss"} · World ${this.boss.world}</div><h2>${this.boss.title}</h2>
        <p class="brief-story">${this.boss.intro}</p>
        <p class="muted">${this.boss.stages.length} short steps, then you get an interview scorecard.</p>
        <div class="actions"><button class="btn primary big" data-a="start">Start the interview</button></div>`)
        .querySelector('[data-a="start"]').onclick = () => this.next();
    },

    renderSteps() {
      const root = $("#boss-steps");
      root.innerHTML = this.boss.stages.map((s, i) =>
        `<span class="pill ${i === this.stage ? "on" : i < this.stage ? "done" : ""}">${i + 1}. ${s.title}</span>`).join("") +
        `<span class="pill ${this.stage >= this.boss.stages.length ? "on" : ""}">🏁 Scorecard</span>`;
    },

    panel(html) {
      const body = $("#boss-body");
      body.innerHTML = `<div class="boss-panel">${html}</div>`;
      window.scrollTo(0, 0);
      return body.firstElementChild;
    },

    record(stage, score) {
      this.results[this.stage] = { area: stage.area || "design", score: Math.max(0, Math.min(1, score)), title: stage.title };
    },

    next() {
      if (this.boss.mock && this.stage >= 0 && this.stageStart) this.times[this.stage] = (Date.now() - this.stageStart) / 60000;
      this.stage++;
      this.stageStart = Date.now();
      if (this.boss.mock) this.startTimer();
      this.renderSteps();
      if (this.stage >= this.boss.stages.length) return this.finish();
      const st = this.boss.stages[this.stage];
      this["stage_" + st.type](st);
    },

    continueBtn(root, label) {
      const actions = root.querySelector(".actions");
      actions.innerHTML = `<button class="btn primary" data-a="next">${label || "Next step ➜"}</button>`;
      actions.querySelector('[data-a="next"]').onclick = () => this.next();
    },

    // ---------- put steps in order ----------
    stage_order(st) {
      let picked = [];
      let attempts = 0;
      const order = shuffle(st.steps.map((s, i) => i));
      const root = this.panel(`<div class="kicker">Step ${this.stage + 1}</div><h2>${st.title}</h2><p>${st.text}</p>
        <div class="choice-grid" id="ord-pool"></div>
        <h3>Your order</h3><ol class="order-list" id="ord-list"></ol>
        <div id="ord-fb"></div>
        <div class="actions"><button class="btn" data-a="clear">Clear</button><button class="btn primary" data-a="check" disabled>Check my order</button></div>`);
      const pool = root.querySelector("#ord-pool"), list = root.querySelector("#ord-list"), fb = root.querySelector("#ord-fb");
      const checkBtn = root.querySelector('[data-a="check"]');
      const draw = (marks) => {
        pool.innerHTML = "";
        for (const i of order) {
          if (picked.includes(i)) continue;
          const b = document.createElement("button");
          b.className = "choice"; b.textContent = st.steps[i];
          b.onclick = () => { picked.push(i); fb.innerHTML = ""; SDQ.Sfx && SDQ.Sfx.play("click"); draw(); };
          pool.appendChild(b);
        }
        list.innerHTML = "";
        picked.forEach((i, pos) => {
          const li = document.createElement("li");
          li.textContent = st.steps[i];
          if (marks) li.className = i === pos ? "right" : "wrong";
          li.style.cursor = "pointer";
          li.title = "Tap to remove";
          li.onclick = () => { picked = picked.filter(x => x !== i); fb.innerHTML = ""; draw(); };
          list.appendChild(li);
        });
        checkBtn.disabled = picked.length !== st.steps.length;
      };
      draw();
      root.querySelector('[data-a="clear"]').onclick = () => { picked = []; fb.innerHTML = ""; draw(); };
      checkBtn.onclick = () => {
        attempts++;
        const right = picked.filter((i, pos) => i === pos).length;
        draw(true);
        SDQ.Sfx && SDQ.Sfx.play(right === st.steps.length ? "correct" : "wrong");
        if (right === st.steps.length) {
          fb.innerHTML = `<div class="feedback good">🎉 Perfect order${attempts === 1 ? " on the first try" : ""}! That's the whole journey of a request.</div>`;
          this.record(st, attempts === 1 ? 1 : attempts === 2 ? 0.75 : 0.5);
          this.continueBtn(root);
        } else {
          fb.innerHTML = `<div class="feedback ok">${right} of ${st.steps.length} are in the right place (green). Tap the red ones to take them out and try again.</div>`;
        }
      };
    },

    // ---------- pick clarifying questions ----------
    stage_questions(st) {
      const picked = new Set();
      const opts = shuffle(st.options);
      const root = this.panel(`<div class="kicker">Step ${this.stage + 1} · ${AREA_NAMES[st.area] || ""}</div><h2>${st.title}</h2><p class="brief-story">${st.text}</p>
        <p class="muted">Pick up to <b>${st.pick}</b> questions to ask the interviewer.</p>
        <div class="choice-grid" id="q-grid"></div><div id="q-fb"></div>
        <div class="actions"><button class="btn primary" data-a="ask" disabled>Ask these questions</button></div>`);
      const grid = root.querySelector("#q-grid");
      const askBtn = root.querySelector('[data-a="ask"]');
      opts.forEach((o) => {
        const b = document.createElement("button");
        b.className = "choice"; b.textContent = o.q;
        b.onclick = () => {
          if (picked.has(o)) picked.delete(o);
          else if (picked.size < st.pick) picked.add(o);
          else return U().toast(`You can pick ${st.pick}. Unpick one first.`);
          b.classList.toggle("picked", picked.has(o));
          askBtn.disabled = picked.size === 0;
        };
        o.el = b;
        grid.appendChild(b);
      });
      askBtn.onclick = () => {
        let good = 0;
        const goodTotal = st.options.filter(o => o.good).length;
        opts.forEach(o => {
          o.el.disabled = true;
          if (picked.has(o)) {
            o.el.classList.add(o.good ? "right" : "wrong");
            if (o.good) good++;
            o.el.innerHTML = `<b>${o.q}</b><br><span class="tiny">${o.good ? "✅" : "🤷"} ${o.a}</span>`;
          } else if (o.good) {
            o.el.innerHTML = `${o.q}<br><span class="tiny muted">(useful question you didn't ask)</span>`;
          }
        });
        const bad = picked.size - good;
        const score = (good - bad * 0.5) / Math.min(st.pick, goodTotal);
        SDQ.Sfx && SDQ.Sfx.play(score >= 0.75 ? "correct" : "wrong");
        root.querySelector("#q-fb").innerHTML = `<div class="feedback ${score >= 0.75 ? "good" : "ok"}">${score >= 0.75 ? "🎯 Great questions! Interviewers love candidates who pin down the requirements first." : "👍 Some useful answers. Next time, focus on <b>how big</b> the system is and <b>what matters most</b>, not on looks or tools."}<br><br>${st.summary}</div>`;
        this.record(st, score);
        this.continueBtn(root);
      };
    },

    // ---------- multiple choice (estimation) ----------
    stage_choice(st) {
      let qi = 0, right = 0;
      const root = this.panel(`<div class="kicker">Step ${this.stage + 1} · ${AREA_NAMES[st.area] || ""}</div><h2>${st.title}</h2><p>${st.text || ""}</p><div id="mc"></div><div class="actions"></div>`);
      const mc = root.querySelector("#mc");
      const show = () => {
        const q = st.questions[qi];
        mc.innerHTML = `<p class="brief-story"><b>Q${qi + 1}.</b> ${q.q}</p><div class="choice-grid"></div><div class="mc-fb"></div>`;
        const grid = mc.querySelector(".choice-grid");
        q.options.forEach((o, i) => {
          const b = document.createElement("button");
          b.className = "choice"; b.innerHTML = o;
          b.onclick = () => {
            grid.querySelectorAll("button").forEach((x, j) => { x.disabled = true; if (j === q.answer) x.classList.add("right"); });
            if (i === q.answer) right++; else b.classList.add("wrong");
            SDQ.Sfx && SDQ.Sfx.play(i === q.answer ? "correct" : "wrong");
            mc.querySelector(".mc-fb").innerHTML = `<div class="feedback ${i === q.answer ? "good" : "ok"}">${i === q.answer ? "✅ Correct!" : "Not quite."} ${q.why}</div>`;
            const actions = root.querySelector(".actions");
            actions.innerHTML = `<button class="btn primary">${qi < st.questions.length - 1 ? "Next question ➜" : "Next step ➜"}</button>`;
            actions.firstChild.onclick = () => {
              actions.innerHTML = "";
              qi++;
              if (qi < st.questions.length) show();
              else { this.record(st, right / st.questions.length); this.next(); }
            };
          };
          grid.appendChild(b);
        });
      };
      show();
    },

    // ---------- build on the canvas ----------
    stage_build(st) {
      const levelId = this.id + "-build";
      const boss = this;
      SDQ.Level.open(levelId, {
        level: Object.assign({ world: this.boss.world, num: "Boss", concept: this.boss.concept, difficulty: this.boss.difficulty, allowMoveOn: !!this.boss.mock }, st.level),
        onDone(result) {
          boss.buildDesign = result.design;
          boss.buildMetrics = result.metrics;
          boss.results[boss.stage] = { area: st.area || "design", score: result.stars / 3, title: st.title };
          if (result.failed) boss.notes.push("Your design didn't survive the rehearsal traffic. In a real interview, a design that can't handle the stated scale is a big red flag. Replay the worlds on scaling, then try again.");
          U().showScreen("screen-boss");
          boss.next();
        },
        onLeave() {
          U().showScreen("screen-boss");
          const root = boss.panel(`<h2>${st.title}</h2><p>Your design is saved. Ready to keep building?</p><div class="actions"><button class="btn primary" data-a="go">Back to the canvas</button></div>`);
          root.querySelector('[data-a="go"]').onclick = () => boss.stage_build(st);
        }
      });
    },

    // ---------- typed interview ----------
    stage_interview(st) {
      let qi = 0;
      let total = 0;
      const root = this.panel(`<div class="kicker">Step ${this.stage + 1} · ${AREA_NAMES[st.area] || "Communication"}</div><h2>${st.title}</h2>${st.text ? `<p class="brief-story">${st.text}</p>` : ""}
        <p class="muted">Type your answers. Short and clear beats long. (The interviewer checks for key ideas. A smarter AI interviewer comes later.)</p>
        <div class="chat" id="chat"></div>
        <div id="answer-box"><textarea id="answer" rows="3" placeholder="Type your answer..."></textarea>
        <div class="actions"><button class="btn primary" data-a="send">Send ➜</button></div></div>`);
      const chat = root.querySelector("#chat");
      const say = (who, html) => { const d = document.createElement("div"); d.className = "bubble " + who; d.innerHTML = html; chat.appendChild(d); };
      const ask = () => { say("them", "🧑‍💼 " + st.questions[qi].ask); root.querySelector("#answer").value = ""; root.querySelector("#answer").focus(); };
      ask();
      root.querySelector('[data-a="send"]').onclick = () => {
        const ta = root.querySelector("#answer");
        const text = ta.value.trim();
        if (text.length < 8) return U().toast("Write a bit more first ✍️");
        say("me", U().esc(text));
        SDQ.Sfx && SDQ.Sfx.play("send");
        this.typed.push(text);
        const q = st.questions[qi];
        const hits = U().checkKeywords(text, q.groups);
        const n = hits.filter(Boolean).length;
        total += n / q.groups.length;
        const covered = q.groups.filter((g, i) => hits[i]).map(g => g.label);
        const missed = q.groups.filter((g, i) => !hits[i]).map(g => g.label);
        let reply = n === q.groups.length ? "👍 Nice, that covers it." : n > 0 ? "OK, good points." : "Hmm, I was hoping to hear a bit more.";
        if (covered.length) reply += `<br><span class="tiny">✅ You mentioned: ${covered.join(", ")}</span>`;
        if (missed.length) reply += `<br><span class="tiny">💭 Could also mention: ${missed.join(", ")}</span>`;
        if (q.model) reply += `<br><span class="tiny muted">A strong answer: ${q.model}</span>`;
        say("them", reply);
        SDQ.Sfx && SDQ.Sfx.play(n === q.groups.length ? "correct" : "reply", 0.15);
        qi++;
        if (qi < st.questions.length) setTimeout(ask, 400);
        else {
          this.record(st, total / st.questions.length);
          root.querySelector("#answer-box").innerHTML = `<div class="actions"><button class="btn primary" data-a="next">Next step ➜</button></div>`;
          root.querySelector('[data-a="next"]').onclick = () => this.next();
        }
      };
    },

    // ---------- timer (mock interviews) ----------
    startTimer() {
      clearInterval(this.timerId);
      let el = document.getElementById("boss-timer");
      if (!el) { el = document.createElement("div"); el.id = "boss-timer"; el.className = "boss-timer"; $("#boss-steps").after(el); }
      const st = this.boss.stages[this.stage];
      if (!st || !st.minutes) { el.textContent = ""; return; }
      const tick = () => {
        const sec = Math.floor((Date.now() - this.stageStart) / 1000);
        const lim = st.minutes * 60;
        const left = lim - sec;
        const fmt = (x) => Math.floor(Math.abs(x) / 60) + ":" + String(Math.abs(x) % 60).padStart(2, "0");
        el.textContent = left >= 0 ? `⏱ ${fmt(left)} left for this step` : `⏱ ${fmt(left)} over time`;
        el.classList.toggle("over", left < 0);
        if (left > 0 && left <= 10) SDQ.Sfx && SDQ.Sfx.play("tick");
        if (left === 0) SDQ.Sfx && SDQ.Sfx.play("alarm");
      };
      tick();
      this.timerId = setInterval(tick, 1000);
    },

    // how clear and short a typed answer is (0..1)
    clarity(text) {
      const w = text.trim().split(/\s+/).filter(Boolean).length;
      return w < 5 ? 0.4 : w < 10 ? 0.75 : w <= 70 ? 1 : w <= 120 ? 0.8 : 0.6;
    },

    // ---------- ask your own questions (mock interviews) ----------
    stage_ask(st) {
      const asked = new Set();
      let count = 0;
      const root = this.panel(`<div class="kicker">Step ${this.stage + 1} · ${AREA_NAMES[st.area] || "Requirements"}</div><h2>${st.title}</h2>
        <p class="brief-story">${st.text}</p>
        <p class="muted">Type a question for the interviewer, like you would in a real interview. You can ask up to <b>${st.max}</b>. Ask about the things that change the design.</p>
        <div class="chat" id="chat"></div>
        <div id="ask-box"><textarea id="answer" rows="2" placeholder="Type a question, e.g. How many users do we expect?"></textarea>
        <div class="actions"><button class="btn" data-a="done">I'm ready to design ➜</button><button class="btn primary" data-a="send">Ask ➜</button></div></div>`);
      const chat = root.querySelector("#chat");
      const say = (who, html) => { const d = document.createElement("div"); d.className = "bubble " + who; d.innerHTML = html; chat.appendChild(d); };
      say("them", "🧑‍💼 " + st.prompt);
      const finish = () => {
        const keys = st.topics.filter(t => t.key);
        const got = keys.filter(t => asked.has(t)).length;
        let score = got / keys.length;
        if (count < 2) { score *= 0.6; this.notes.push("You started designing after asking almost nothing. In a real interview, always clarify first."); }
        const missed = keys.filter(t => !asked.has(t));
        if (missed.length) this.notes.push("Requirements you never asked about: " + missed.map(t => t.label).join(", ") + ".");
        this.record(st, score);
        root.querySelector("#ask-box").innerHTML = `<div class="feedback ${score >= 0.75 ? "good" : "ok"}">${score >= 0.75 ? "🎯 You found the requirements that matter." : "👍 You found some of what matters."}<br><br>📝 <b>What you now know:</b><br>${st.summary}</div><div class="actions"><button class="btn primary" data-a="next">Next step ➜</button></div>`;
        root.querySelector('[data-a="next"]').onclick = () => this.next();
      };
      root.querySelector('[data-a="send"]').onclick = () => {
        const ta = root.querySelector("#answer");
        const text = ta.value.trim();
        if (text.length < 6) return U().toast("Type a question first ✍️");
        ta.value = "";
        count++;
        this.typed.push(text);
        say("me", U().esc(text));
        SDQ.Sfx && SDQ.Sfx.play("send");
        SDQ.Sfx && SDQ.Sfx.play("reply", 0.2);
        const hits = U().checkKeywords(text, st.topics);
        const t = st.topics.find((x, i) => hits[i] && !asked.has(x)) || st.topics.find((x, i) => hits[i]);
        if (t) { const fresh = !asked.has(t); asked.add(t); say("them", (fresh ? "" : "As I said: ") + t.a); }
        else say("them", st.unknown || "Hmm, that doesn't really change the design. What else would you like to know?");
        if (count >= st.max) finish();
        else ta.focus();
      };
      root.querySelector('[data-a="done"]').onclick = finish;
    },

    // ---------- typed number estimates (mock interviews) ----------
    stage_estimate(st) {
      const root = this.panel(`<div class="kicker">Step ${this.stage + 1} · ${AREA_NAMES[st.area] || "Estimation"}</div><h2>${st.title}</h2>
        <p class="brief-story">${st.text}</p>
        <div class="est-list">${st.questions.map((q, i) => `<label class="est"><span>${q.q}</span><span class="est-in"><input type="number" min="0" step="any" id="est-${i}" placeholder="?"> <span class="muted">${q.unit}</span></span></label>`).join("")}</div>
        <div id="est-fb"></div>
        <div class="actions"><button class="btn primary" data-a="check">Check my numbers</button></div>`);
      root.querySelector('[data-a="check"]').onclick = () => {
        let right = 0;
        const fb = st.questions.map((q, i) => {
          const v = parseFloat(root.querySelector("#est-" + i).value);
          const f = q.factor || 3;
          const ok = v > 0 && v >= q.answer / f && v <= q.answer * f;
          if (ok) right++;
          return `<li class="${ok ? "right" : "wrong"}">${ok ? "✅" : "❌"} ${isNaN(v) ? "no answer" : "you said " + v.toLocaleString()} · about <b>${q.answer.toLocaleString()} ${q.unit}</b>. <span class="tiny">${q.why}</span></li>`;
        }).join("");
        root.querySelectorAll("input").forEach(x => x.disabled = true);
        root.querySelector("#est-fb").innerHTML = `<p class="tiny muted">Anything within ${st.questions[0].factor || 3}× counts as right: interviewers want the right size, not exact numbers.</p><ul class="est-fb">${fb}</ul>`;
        const score = right / st.questions.length;
        if (score < 0.67) this.notes.push("Your estimates were off. Practise the napkin maths: users × actions per day ÷ 100,000 seconds ≈ requests per second.");
        this.record(st, score);
        this.continueBtn(root);
      };
    },

    // ---------- follow-up questions about YOUR design ----------
    stage_followups(st) {
      const d = this.buildDesign || { nodes: [], edges: [] };
      const picked = SDQ.FOLLOWUPS.filter(f => f.when(d)).slice(0, st.count || 2);
      this.stage_interview(Object.assign({}, st, { questions: picked.concat(st.extra || []) }));
    },

    // ---------- reveal ----------
    stage_reveal(st) {
      let mine = "<p class=\"muted\">No design saved.</p>";
      if (this.buildDesign) {
        const d = this.buildDesign;
        const name = (id) => { const n = d.nodes.find(x => x.id === id); const def = SDQ.COMPONENTS[n.type]; return `<span class="box">${def.icon} ${U().esc(n.label || def.name)}${(n.addons || []).map(a => " + " + SDQ.COMPONENTS[a].icon).join("")}</span>`; };
        mine = this.thumb(d) + `<details class="tiny"><summary>Every connection as text</summary><div class="flow">${d.edges.map(e => `${name(e.from)} ➜ ${name(e.to)}`).join("<br>")}</div></details>`;
        if (this.buildMetrics) mine += `<p class="tiny muted">Your result: ${Math.round(this.buildMetrics.avgLatency)} ms average, ${(this.buildMetrics.errorRate * 100).toFixed(1)}% failed, $${this.buildMetrics.cost}/month.</p>`;
      }
      const root = this.panel(`<div class="kicker">Step ${this.stage + 1}</div><h2>${st.title}</h2><p>${st.text}</p>
        <div class="reveal"><div><h3>Your design</h3>${mine}</div><div><h3>How it's commonly built</h3>${st.html}</div></div>
        ${st.notes ? `<div class="c-example" style="margin-top:14px">${st.notes}</div>` : ""}
        ${st.sources ? `<div class="sources"><b>📚 Learn how the real thing works</b><ul>${st.sources.map(src => `<li><a href="${src.url || "https://www.google.com/search?q=" + encodeURIComponent(src.search)}" target="_blank" rel="noopener">${src.label}</a>${src.search && !src.url ? ` <span class="tiny muted">(web search)</span>` : ""}</li>`).join("")}</ul></div>` : ""}
        <div class="actions"></div>`);
      this.record(st, 1);
      this.results[this.stage].skip = true;
      this.continueBtn(root, "See my scorecard ➜");
    },

    // a small picture of the player's design
    thumb(d) {
      const pos = {};
      d.nodes.forEach(n => { pos[n.id] = n; });
      const lines = d.edges.filter(e => pos[e.from] && pos[e.to]).map(e => `<line x1="${pos[e.from].x}" y1="${pos[e.from].y}" x2="${pos[e.to].x}" y2="${pos[e.to].y}"/>`).join("");
      const boxes = d.nodes.map(n => {
        const def = SDQ.COMPONENTS[n.type];
        const extra = (n.addons || []).map(a => SDQ.COMPONENTS[a].icon).join("");
        return `<g transform="translate(${n.x},${n.y})"><rect x="-58" y="-30" width="116" height="60" rx="12"/><text y="12" text-anchor="middle" font-size="34">${def.icon}${extra ? `<tspan font-size="20">${extra}</tspan>` : ""}</text></g>`;
      }).join("");
      return `<svg class="design-thumb" viewBox="0 0 1000 560" role="img" aria-label="Your design">${lines}${boxes}</svg>`;
    },

    // ---------- scorecard ----------
    finish() {
      clearInterval(this.timerId);
      const tEl = document.getElementById("boss-timer"); if (tEl) tEl.textContent = "";
      if (this.boss.mock) return this.finishMock();
      const scored = this.results.filter(r => r && !r.skip);
      const avg = scored.reduce((s, r) => s + r.score, 0) / Math.max(1, scored.length);
      const stars = avg >= 0.85 ? 3 : avg >= 0.6 ? 2 : 1;
      const prev = SDQ.Save.level(this.id).stars || 0;
      SDQ.Save.complete(this.id, stars);
      SDQ.Save.practise(this.boss.concept, this.boss.difficulty || 1000, avg >= 0.6 ? 1 : 0.5, 1);
      SDQ.Sfx && SDQ.Sfx.play(stars >= 2 ? "levelup" : "chime");
      const rows = scored.map(r => `<tr><td>${AREA_NAMES[r.area] || r.area}<br><span class="tiny muted">${r.title}</span></td><td>${Math.round(r.score * 5)} / 5</td></tr>`).join("");
      const verdict = this.boss.mini
        ? (stars === 3 ? "Spot on! 🎯 Your numbers and your design matched." : stars === 2 ? "Good estimates. A few numbers to tighten up. 👍" : "Napkin maths takes practice. Try again! 💪")
        : stars === 3 ? "Strong hire! 🏆 You'd pass this round." : stars === 2 ? "Good round. A few gaps to tighten up. 👍" : "A good first try. Replay the levels and come back stronger. 💪";
      const nxt = U().nextItem(this.id);
      const root = this.panel(`<div class="kicker">${this.boss.mini ? "Level complete" : "Interview scorecard"}</div><h2>${this.boss.title}</h2>
        <div class="star-row">${"⭐".repeat(stars)}${"☆".repeat(3 - stars)}</div>
        <p class="brief-story">${verdict}</p>${prev && stars > prev ? `<p class="muted">New best! (was ${prev} ⭐)</p>` : ""}
        <table class="score-table">${rows}</table>
        <div class="actions"><button class="btn" data-a="again">Play again</button><button class="btn primary" data-a="card">Collect your concept card ➜</button></div>`);
      root.querySelector('[data-a="again"]').onclick = () => this.open(this.id);
      root.querySelector('[data-a="card"]').onclick = () => {
        U().conceptFlow(this.boss.concept, this.boss.difficulty || 1000, () => {
          const info = nxt && (SDQ.LEVELS[nxt] || SDQ.BOSSES[nxt]);
          const sameWorld = info && info.world === this.boss.world;
          if (sameWorld && !this.boss.mini) {
            const c2 = U().openModal(`<h2>Boss beaten! 🎉</h2><p>The <b>${SDQ.CONCEPTS[this.boss.concept].term}</b> card was added to your concept deck. The next boss is ready.</p>
              <div class="actions"><button class="btn" data-a="map">Back to map</button><button class="btn primary" data-a="next">Next: ${U().esc(info.title)} ➜</button></div>`);
            c2.querySelector('[data-a="map"]').onclick = () => { U().closeModal(); U().renderMap(); U().showScreen("screen-map"); };
            c2.querySelector('[data-a="next"]').onclick = () => { U().closeModal(); U().openItem(nxt); };
            return;
          }
          const card = U().openModal(this.boss.mini ? `<h2>Nice work! 🙌</h2><p>The <b>${SDQ.CONCEPTS[this.boss.concept].term}</b> card was added to your concept deck.</p>` : `<h2>World ${this.boss.world} complete! 🎉</h2>
            <p>${info ? "A new world is open on the map." : "You've finished everything that's built so far. More worlds are coming!"}</p>
            <div class="actions"><button class="btn ${info ? "" : "primary"}" data-a="map">Back to map</button>${info ? `<button class="btn primary" data-a="next">Next: ${U().esc(info.title)} ➜</button>` : ""}</div>`);
          card.querySelector('[data-a="map"]').onclick = () => { U().closeModal(); U().renderMap(); U().showScreen("screen-map"); };
          const nb = card.querySelector('[data-a="next"]');
          if (nb) nb.onclick = () => { U().closeModal(); U().openItem(nxt); };
        }, "Finish ➜");
      };
    }
  };

  // ---------- mock interview scorecard ----------
  Boss.finishMock = function () {
    const by = {};
    for (const r of this.results) if (r && !r.skip) (by[r.area] = by[r.area] || []).push(r.score);
    // communication: clear, short answers, and keeping to time
    const clar = this.typed.length ? this.typed.reduce((s, t) => s + this.clarity(t), 0) / this.typed.length : 0.5;
    let over = 0;
    this.boss.stages.forEach((st, i) => { if (st.minutes && this.times[i] > st.minutes) over += this.times[i] - st.minutes; });
    const comm = Math.max(0, clar - Math.min(0.4, over * 0.05));
    by.communication = [comm];
    const order = ["requirements", "estimation", "design", "deepdive", "tradeoffs", "communication"];
    const areas = {};
    for (const a of order) if (by[a]) areas[a] = by[a].reduce((x, y) => x + y, 0) / by[a].length;
    const vals = Object.values(areas);
    const avg = vals.reduce((x, y) => x + y, 0) / vals.length;
    const stars = avg >= 0.85 ? 3 : avg >= 0.6 ? 2 : 1;
    const prev = SDQ.Save.level(this.id).stars || 0;
    SDQ.Save.complete(this.id, stars);
    SDQ.Save.practise(this.boss.concept, this.boss.difficulty || 1000, avg >= 0.6 ? 1 : 0.5, 1);
    SDQ.Save.addMock({ id: this.id, at: Date.now(), areas });
    SDQ.Sfx && SDQ.Sfx.play(stars >= 2 ? "levelup" : "fail");

    // coaching notes
    const notes = this.notes.slice();
    const shortOnes = this.typed.filter(t => t.trim().split(/\s+/).length < 6).length;
    if (shortOnes >= 2) notes.push(`${shortOnes} of your answers were very short. Say what you'd do AND why.`);
    if (this.typed.some(t => t.trim().split(/\s+/).length > 120)) notes.push("Some answers were very long. In interviews, lead with the main point, then add detail if asked.");
    if (over > 0.5) notes.push(`You went ${Math.round(over)} minute(s) over the suggested times. Real interviews are strict about time.`);
    const bi = this.boss.stages.findIndex(s => s.type === "build");
    if (bi >= 0 && this.times[bi] != null) {
      const rest = this.times.reduce((x, y, i) => x + (i === bi ? 0 : (y || 0)), 0);
      if (this.times[bi] > 2 * rest && this.times[bi] > 6) notes.push(`You spent ${Math.round(this.times[bi])} minutes building and only ${Math.round(rest)} on everything else. Talking through trade-offs matters as much as the drawing.`);
    }
    const weakest = order.filter(a => areas[a] != null).sort((x, y) => areas[x] - areas[y])[0];
    if (!notes.length) notes.push("A clean round. Try a harder track next!");

    const rd = SDQ.Save.readiness();
    const rows = order.filter(a => areas[a] != null).map(a => `<tr><td>${AREA_NAMES[a]}</td><td>${Math.round(areas[a] * 5)} / 5</td></tr>`).join("");
    const timeRows = this.boss.stages.map((st, i) => st.minutes ? `<li>${st.title}: ${this.times[i] != null ? this.times[i].toFixed(1) : "?"} min <span class="muted">(suggested ${st.minutes})</span></li>` : "").join("");
    const verdict = stars === 3 ? "Strong hire! 🏆 You'd likely pass this round." : stars === 2 ? "Leaning hire. 👍 A few gaps to tighten up." : "Not yet. 💪 Replay the worlds behind your weakest area and come back.";
    const nxt = U().nextItem(this.id);
    const info = nxt && SDQ.BOSSES[nxt];
    const root = this.panel(`<div class="kicker">Mock interview scorecard · ${this.boss.track}</div><h2>${this.boss.title}</h2>
      <div class="star-row">${"⭐".repeat(stars)}${"☆".repeat(3 - stars)}</div>
      <p class="brief-story">${verdict}</p>${prev && stars > prev ? `<p class="muted">New best! (was ${prev} ⭐)</p>` : ""}
      <table class="score-table">${rows}</table>
      <div class="readiness-box"><b>🎯 Interview readiness: ${rd.score}/100</b><br><span class="tiny muted">Based on your last ${rd.count} mock interview${rd.count === 1 ? "" : "s"}. Practise next: <b>${AREA_NAMES[rd.weakest] || "-"}</b>.</span></div>
      <h3>🎬 Replay with coaching</h3>
      <ul class="coach-notes">${notes.map(n => `<li>${n}</li>`).join("")}<li>Weakest area this round: <b>${AREA_NAMES[weakest]}</b>.</li></ul>
      <details><summary class="tiny">Time per step</summary><ul class="tiny">${timeRows}</ul></details>
      <div class="actions"><button class="btn" data-a="again">Try again</button><button class="btn" data-a="map">Back to map</button>${info ? `<button class="btn primary" data-a="next">Next: ${U().esc(info.title)} ➜</button>` : ""}</div>`);
    root.querySelector('[data-a="again"]').onclick = () => this.open(this.id);
    root.querySelector('[data-a="map"]').onclick = () => { U().renderMap(); U().showScreen("screen-map"); };
    const nb = root.querySelector('[data-a="next"]');
    if (nb) nb.onclick = () => U().openItem(nxt);
  };

  SDQ.Boss = Boss;
})();
