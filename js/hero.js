// ============================================================
// LANDING PAGE ANIMATION: a living network behind the title.
// Little servers, glowing request packets racing between them,
// and the odd overload "pop". Purely decorative.
// ============================================================
window.SDQ = window.SDQ || {};

(function () {
  const ICONS = ["🖥️", "🗄️", "⚡", "🚦", "📱", "🌐", "📬", "🪣"];
  const COLORS = ["#38bdf8", "#a78bfa", "#fbbf24", "#34d399", "#f472b6"];
  let canvas, ctx, nodes = [], links = [], packets = [], pops = [], w = 0, h = 0, raf = 0, last = 0, running = false;
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    w = r.width; h = r.height;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
  }

  function build() {
    nodes = []; links = []; packets = [];
    const count = Math.max(8, Math.min(22, Math.round(w * h / 26000)));
    for (let i = 0; i < count; i++) {
      nodes.push({
        x: 30 + Math.random() * (w - 60), y: 24 + Math.random() * (h - 48),
        vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6,
        icon: ICONS[i % ICONS.length], heat: 0
      });
    }
    for (let i = 0; i < nodes.length; i++) {
      const near = nodes.map((n, j) => ({ j, d: Math.hypot(n.x - nodes[i].x, n.y - nodes[i].y) }))
        .filter(o => o.j !== i).sort((a, b) => a.d - b.d).slice(0, 2);
      for (const o of near) if (!links.some(l => (l.a === i && l.b === o.j) || (l.a === o.j && l.b === i))) links.push({ a: i, b: o.j });
    }
  }

  function spawn() {
    if (!links.length) return;
    const l = links[Math.floor(Math.random() * links.length)];
    const fwd = Math.random() < 0.5;
    packets.push({ a: fwd ? l.a : l.b, b: fwd ? l.b : l.a, t: 0, speed: 0.35 + Math.random() * 0.5, color: COLORS[Math.floor(Math.random() * COLORS.length)], bad: Math.random() < 0.06 });
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    ctx.clearRect(0, 0, w, h);

    for (const n of nodes) {
      n.x += n.vx * dt; n.y += n.vy * dt;
      if (n.x < 20 || n.x > w - 20) n.vx *= -1;
      if (n.y < 20 || n.y > h - 20) n.vy *= -1;
      n.heat = Math.max(0, n.heat - dt);
    }
    ctx.lineWidth = 1;
    for (const l of links) {
      const a = nodes[l.a], b = nodes[l.b];
      ctx.strokeStyle = "rgba(120,150,210,0.16)";
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    if (Math.random() < dt * 14) spawn();
    const keep = [];
    for (const p of packets) {
      p.t += p.speed * dt;
      const a = nodes[p.a], b = nodes[p.b];
      const x = a.x + (b.x - a.x) * p.t, y = a.y + (b.y - a.y) * p.t;
      if (p.bad && p.t > 0.6) { pops.push({ x, y, age: 0 }); continue; }
      if (p.t >= 1) { b.heat = 0.4; continue; }
      // glowing trail
      const tx = a.x + (b.x - a.x) * Math.max(0, p.t - 0.08), ty = a.y + (b.y - a.y) * Math.max(0, p.t - 0.08);
      const g = ctx.createLinearGradient(tx, ty, x, y);
      g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, p.bad ? "#ef4444" : p.color);
      ctx.strokeStyle = g; ctx.lineWidth = 3; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = p.bad ? "#ef4444" : p.color;
      ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      keep.push(p);
    }
    packets = keep;

    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (const n of nodes) {
      ctx.fillStyle = n.heat > 0 ? "rgba(56,189,248,0.25)" : "rgba(26,37,64,0.85)";
      ctx.strokeStyle = n.heat > 0 ? "rgba(56,189,248,0.8)" : "rgba(90,115,170,0.45)";
      ctx.lineWidth = 1.5;
      roundRect(n.x - 17, n.y - 17, 34, 34, 9);
      ctx.fill(); ctx.stroke();
      ctx.font = "17px system-ui, sans-serif";
      ctx.globalAlpha = 0.85;
      ctx.fillText(n.icon, n.x, n.y + 1);
      ctx.globalAlpha = 1;
    }
    const pk = [];
    for (const p of pops) {
      p.age += dt;
      ctx.globalAlpha = Math.max(0, 1 - p.age / 0.8);
      ctx.font = "16px system-ui, sans-serif";
      ctx.fillText("🔥", p.x, p.y - p.age * 30);
      ctx.globalAlpha = 1;
      if (p.age < 0.8) pk.push(p);
    }
    pops = pk;
    raf = requestAnimationFrame(frame);
  }

  function roundRect(x, y, wd, ht, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + wd, y, x + wd, y + ht, r); ctx.arcTo(x + wd, y + ht, x, y + ht, r);
    ctx.arcTo(x, y + ht, x, y, r); ctx.arcTo(x, y, x + wd, y, r); ctx.closePath();
  }

  SDQ.Hero = {
    start() {
      canvas = document.getElementById("hero-canvas");
      if (!canvas || !canvas.getContext) return;
      ctx = canvas.getContext("2d");
      resize();
      if (reduced) { running = true; frame(performance.now()); running = false; return; }
      if (running) return;
      running = true; last = performance.now();
      raf = requestAnimationFrame(frame);
    },
    stop() { running = false; cancelAnimationFrame(raf); }
  };
  window.addEventListener("resize", () => { if (canvas && running) resize(); });
})();
