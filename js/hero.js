// ============================================================
// LANDING PAGE ANIMATION: a living architecture diagram behind
// the title. Labelled parts (LB, API, DB...), request packets
// flowing between them, and the odd failed request. It also
// feeds the small telemetry strip under the hero. Decorative.
// ============================================================
window.SDQ = window.SDQ || {};

(function () {
  const LABELS = ["CDN", "LB", "API", "API", "CACHE", "DB", "QUEUE", "WORKER", "S3", "DNS", "API", "REPLICA"];
  const FLOW = "#5cc8e8", FAULT = "#ff5d5d", SIGNAL = "#ffb547";
  const MONO = '500 10.5px "IBM Plex Mono", ui-monospace, Menlo, monospace';
  let canvas, ctx, nodes = [], links = [], packets = [], pops = [], w = 0, h = 0, raf = 0, last = 0, running = false;
  // telemetry: rolling window of finished requests
  let done = [], tmTimer = 0;
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    w = r.width; h = r.height;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
  }

  // place nodes on a loose grid so the diagram reads as architecture, not confetti
  function build() {
    nodes = []; links = []; packets = []; pops = [];
    const cols = Math.max(3, Math.round(w / 170)), rows = Math.max(3, Math.round(h / 120));
    const cw = w / cols, rh = h / rows;
    let k = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (Math.random() < 0.38) continue;
      const label = LABELS[k++ % LABELS.length];
      nodes.push({ x: cw * (c + 0.5) + (Math.random() - 0.5) * cw * 0.3, y: rh * (r + 0.5) + (Math.random() - 0.5) * rh * 0.3,
        label, wd: 14 + label.length * 7, heat: 0, down: 0 });
    }
    for (let i = 0; i < nodes.length; i++) {
      const near = nodes.map((n, j) => ({ j, d: Math.hypot(n.x - nodes[i].x, n.y - nodes[i].y) }))
        .filter(o => o.j !== i).sort((a, b) => a.d - b.d).slice(0, 2);
      for (const o of near) if (!links.some(l => (l.a === i && l.b === o.j) || (l.a === o.j && l.b === i))) links.push({ a: i, b: o.j });
    }
  }

  // orthogonal route between two nodes (horizontal, then vertical)
  function at(a, b, t) {
    const dx = Math.abs(b.x - a.x), dy = Math.abs(b.y - a.y), len = dx + dy || 1, s = t * len;
    return s <= dx ? { x: a.x + Math.sign(b.x - a.x) * s, y: a.y } : { x: b.x, y: a.y + Math.sign(b.y - a.y) * (s - dx) };
  }

  function spawn() {
    if (!links.length) return;
    const l = links[Math.floor(Math.random() * links.length)];
    const fwd = Math.random() < 0.5;
    const a = fwd ? l.a : l.b, b = fwd ? l.b : l.a;
    const len = Math.abs(nodes[a].x - nodes[b].x) + Math.abs(nodes[a].y - nodes[b].y);
    packets.push({ a, b, t: 0, speed: (90 + Math.random() * 120) / Math.max(60, len), born: performance.now(), bad: Math.random() < 0.04 || nodes[b].down > 0 });
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    ctx.clearRect(0, 0, w, h);

    // links
    ctx.lineWidth = 1; ctx.strokeStyle = "rgba(120,150,200,0.18)";
    for (const l of links) {
      const a = nodes[l.a], b = nodes[l.b];
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    // occasionally a node goes down for a moment
    if (Math.random() < dt * 0.15 && nodes.length) nodes[Math.floor(Math.random() * nodes.length)].down = 2.5;

    if (running && Math.random() < dt * 18) spawn();
    const keep = [];
    for (const p of packets) {
      p.t += p.speed * dt;
      const a = nodes[p.a], b = nodes[p.b];
      if (p.bad && p.t > 0.7) { const q = at(a, b, p.t); pops.push({ x: q.x, y: q.y, age: 0 }); done.push({ ms: now - p.born, bad: true, at: now }); continue; }
      if (p.t >= 1) { b.heat = 0.35; done.push({ ms: now - p.born, bad: false, at: now }); continue; }
      const q = at(a, b, p.t);
      ctx.fillStyle = p.bad ? FAULT : FLOW;
      ctx.fillRect(q.x - 2.5, q.y - 2.5, 5, 5);
      keep.push(p);
    }
    packets = keep;

    // nodes: small labelled boxes like an architecture diagram
    ctx.font = MONO; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (const n of nodes) {
      n.heat = Math.max(0, n.heat - dt); n.down = Math.max(0, n.down - dt);
      const x = n.x - n.wd / 2, y = n.y - 11;
      ctx.fillStyle = "#0f1724";
      ctx.strokeStyle = n.down ? FAULT : n.heat > 0 ? FLOW : "rgba(120,150,200,0.38)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.rect(x + 0.5, y + 0.5, n.wd, 22); ctx.fill(); ctx.stroke();
      ctx.fillStyle = n.down ? FAULT : "rgba(200,214,235,0.7)";
      ctx.fillText(n.label, n.x, n.y + 1);
    }
    // failed requests
    const pk = [];
    for (const p of pops) {
      p.age += dt;
      ctx.globalAlpha = Math.max(0, 1 - p.age / 0.9);
      ctx.fillStyle = FAULT;
      ctx.fillText("503", p.x, p.y - 10 - p.age * 18);
      ctx.globalAlpha = 1;
      if (p.age < 0.9) pk.push(p);
    }
    pops = pk;
    if (running) raf = requestAnimationFrame(frame);
  }

  function telemetry() {
    const now = performance.now();
    done = done.filter(d => now - d.at < 5000);
    const ok = done.filter(d => !d.bad).map(d => d.ms).sort((a, b) => a - b);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    // scale the toy numbers up so they read like a real service
    set("tm-rps", Math.round(done.length / 5 * 137).toLocaleString("en-US"));
    set("tm-p99", (ok.length ? Math.round(ok[Math.floor(ok.length * 0.99)] / 9) : 0) + " ms");
    set("tm-err", (done.length ? 100 * done.filter(d => d.bad).length / done.length : 0).toFixed(1) + "%");
    set("tm-nodes", `${nodes.filter(n => !n.down).length}/${nodes.length} up`);
  }

  SDQ.Hero = {
    start() {
      canvas = document.getElementById("hero-canvas");
      if (!canvas || !canvas.getContext) return;
      ctx = canvas.getContext("2d");
      resize();
      if (reduced) { frame(performance.now()); telemetry(); return; }
      if (running) return;
      running = true; last = performance.now();
      raf = requestAnimationFrame(frame);
      tmTimer = setInterval(telemetry, 700);
    },
    stop() { running = false; cancelAnimationFrame(raf); clearInterval(tmTimer); }
  };
  window.addEventListener("resize", () => { if (canvas && running) resize(); });
})();
