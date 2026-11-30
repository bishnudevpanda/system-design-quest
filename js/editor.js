// ============================================================
// CANVAS EDITOR: draws the design (parts + arrows), handles
// dragging, connecting, deleting, and animates traffic dots.
// Everything is plain SVG.
// ============================================================
window.SDQ = window.SDQ || {};

(function () {
  const NS = "http://www.w3.org/2000/svg";
  const W = 136, H = 72;           // part size on the canvas
  const VIEW_W = 1000, VIEW_H = 560;
  const DOT_SPEED = 330;           // pixels per second at 1x

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // split a label into at most 2 short lines
  function wrap(label, max) {
    if (label.length <= max) return [label];
    const words = label.split(" ");
    let a = "", b = "";
    for (const w of words) {
      if ((a + " " + w).trim().length <= max && !b) a = (a + " " + w).trim();
      else b = (b + " " + w).trim();
    }
    if (b.length > max) b = b.slice(0, max - 1) + "…";
    return b ? [a, b] : [a];
  }

  // point on the edge of a part's box, in the direction of another point
  function boxPoint(c, toward, pad) {
    const dx = toward.x - c.x, dy = toward.y - c.y;
    if (!dx && !dy) return { x: c.x, y: c.y };
    const s = Math.min((W / 2 + pad) / Math.abs(dx || 1e-9), (H / 2 + pad) / Math.abs(dy || 1e-9));
    return { x: c.x + dx * s, y: c.y + dy * s };
  }

  const FRIENDLY_NO = {
    "phone>database": "Phones never talk to a database directly. They ask the server, and the server talks to the database.",
    "phone>cache": "Phones talk to the server. The server is the one that uses the cache.",
    "phone>nosql": "Phones never talk to a database directly. They ask the server, and the server talks to the database.",
    "phone>objectstore": "In this game, phones send everything through the server first.",
    "phone>queue": "Phones talk to the server. The server is the one that drops jobs into the queue.",
    "phone>session": "Servers use the session store, not phones. Connect each server to it.",
    "lb>lb": "One load balancer is enough here.",
    "server>lb": "Arrows go from the load balancer TO the servers. Try dragging from the load balancer's blue dot.",
    "server>server": "Servers don't send customers to each other. Put a load balancer in front of them.",
    "queue>database": "The queue only holds jobs. Connect it to a worker, and the worker to the database."
  };

  class Editor {
    constructor(svg, callbacks) {
      this.svg = svg;
      this.cb = callbacks || {};
      this.locked = false;
      this.sel = null;          // {kind:'node'|'edge', id}
      this.dots = [];
      this.fx = [];
      this.nodeEls = {};
      this.idCounter = 1;

      svg.innerHTML = "";
      const defs = el("defs", {}, svg);
      const m = el("marker", { id: "arrow", viewBox: "0 0 10 10", refX: "9", refY: "5", markerWidth: "7", markerHeight: "7", orient: "auto-start-reverse" }, defs);
      el("path", { d: "M0,0 L10,5 L0,10 z", fill: "#6a8bc0" }, m);
      const ms = el("marker", { id: "arrow-sel", viewBox: "0 0 10 10", refX: "9", refY: "5", markerWidth: "7", markerHeight: "7", orient: "auto-start-reverse" }, defs);
      el("path", { d: "M0,0 L10,5 L0,10 z", fill: "#38bdf8" }, ms);
      const f = el("filter", { id: "glow", x: "-100%", y: "-100%", width: "300%", height: "300%" }, defs);
      el("feGaussianBlur", { stdDeviation: "2.2", result: "b" }, f);
      const merge = el("feMerge", {}, f);
      el("feMergeNode", { in: "b" }, merge);
      el("feMergeNode", { in: "SourceGraphic" }, merge);

      this.gRegions = el("g", {}, svg);
      this.gEdges = el("g", {}, svg);
      this.gTemp = el("g", {}, svg);
      this.gNodes = el("g", {}, svg);
      this.gDots = el("g", {}, svg);
      this.gFx = el("g", {}, svg);

      svg.addEventListener("pointerdown", e => this.onDown(e));
      svg.addEventListener("pointermove", e => this.onMove(e));
      svg.addEventListener("pointerup", e => this.onUp(e));
      svg.addEventListener("pointercancel", e => this.onUp(e));
      window.addEventListener("keydown", e => {
        if (!document.getElementById("screen-level").classList.contains("active")) return;
        if (e.target.closest && e.target.closest("input, textarea")) return;
        if ((e.key === "Delete" || e.key === "Backspace") && this.sel) { e.preventDefault(); this.deleteSelected(); }
      });
    }

    load(level, design) {
      this.level = level;
      this.design = design;
      this.sel = null;
      this.clearDots();
      this.idCounter = design.nodes.length + 1;
      this.renderRegions();
      this.render();
    }

    toast(msg) { if (this.cb.toast) this.cb.toast(msg); }
    changed() { if (this.cb.onChange) this.cb.onChange(); }

    pt(evt) {
      const p = this.svg.createSVGPoint();
      p.x = evt.clientX; p.y = evt.clientY;
      return p.matrixTransform(this.svg.getScreenCTM().inverse());
    }

    // convert screen coordinates (e.g. from the toolbox drag) to canvas coordinates; null if outside
    screenToCanvas(clientX, clientY) {
      const r = this.svg.getBoundingClientRect();
      if (clientX < r.left || clientX > r.right || clientY < r.top || clientY > r.bottom) return null;
      const p = this.pt({ clientX, clientY });
      if (p.x < 0 || p.x > VIEW_W || p.y < 0 || p.y > VIEW_H) return null;
      return p;
    }

    node(id) { return this.design.nodes.find(n => n.id === id); }

    nodeAt(x, y) {
      for (let i = this.design.nodes.length - 1; i >= 0; i--) {
        const n = this.design.nodes[i];
        if (Math.abs(x - n.x) <= W / 2 + 6 && Math.abs(y - n.y) <= H / 2 + 6) return n;
      }
      return null;
    }

    // ---------------- rendering ----------------
    renderRegions() {
      this.gRegions.innerHTML = "";
      for (const r of this.level.regions || []) {
        el("rect", { x: r.x, y: 10, width: r.w, height: VIEW_H - 20, rx: 18, fill: r.color, stroke: r.stroke, class: "region-bg" }, this.gRegions);
        const t = el("text", { x: r.x + r.w / 2, y: 40, "text-anchor": "middle", class: "region-label" }, this.gRegions);
        t.textContent = r.label;
      }
    }

    render() {
      this.renderEdges();
      this.renderNodes();
    }

    renderEdges() {
      this.gEdges.innerHTML = "";
      this.design.edges.forEach((e, i) => {
        const a = this.node(e.from), b = this.node(e.to);
        if (!a || !b) return;
        const p1 = boxPoint(a, b, 2), p2 = boxPoint(b, a, 6);
        const d = `M${p1.x},${p1.y} L${p2.x},${p2.y}`;
        const selected = this.sel && this.sel.kind === "edge" && this.sel.id === i;
        el("path", { d, class: "edge" + (selected ? " selected" : ""), "marker-end": selected ? "url(#arrow-sel)" : "url(#arrow)" }, this.gEdges);
        el("path", { d, class: "edge-hit", "data-edge": i }, this.gEdges);
        if (selected && !this.locked) {
          const g = el("g", { class: "del-btn", "data-del": "1", transform: `translate(${(p1.x + p2.x) / 2},${(p1.y + p2.y) / 2})` }, this.gEdges);
          el("circle", { r: 11 }, g);
          el("text", {}, g).textContent = "✕";
        }
      });
    }

    renderNodes() {
      this.gNodes.innerHTML = "";
      this.nodeEls = {};
      for (const n of this.design.nodes) {
        const def = SDQ.COMPONENTS[n.type];
        const isClient = def.role === "client";
        const selected = this.sel && this.sel.kind === "node" && this.sel.id === n.id;
        const g = el("g", {
          class: "node" + (isClient ? " client" : "") + (n.pinned ? " pinned" : "") + (selected ? " selected" : ""),
          transform: `translate(${n.x},${n.y})`, "data-node": n.id
        }, this.gNodes);
        el("rect", { class: "node-body", x: -W / 2, y: -H / 2, width: W, height: H, rx: 14 }, g);
        el("text", { class: "node-icon", x: -W / 2 + 26, y: -2 }, g).textContent = def.icon;
        const lines = wrap(n.label || def.name, 11);
        lines.forEach((ln, i) => {
          const t = el("text", { class: "node-name", x: -W / 2 + 48, y: (lines.length === 1 ? (isClient ? 5 : -6) : (isClient ? -3 : -16) + i * 15) }, g);
          if (lines.length > 1) t.style.fontSize = "12.5px";
          t.textContent = ln;
        });
        const stat = el("text", { class: "node-stat", x: -W / 2 + 48, y: lines.length === 1 ? 13 : 20 }, g);
        stat.textContent = isClient ? "" : (def.capacity ? `max ${this.capOf(n)} req/s` : "");
        let hp = null;
        if (!isClient) {
          el("rect", { class: "hp-bg", x: -W / 2 + 10, y: H / 2 - 11, width: W - 20, height: 5, rx: 2.5 }, g);
          hp = el("rect", { class: "hp", x: -W / 2 + 10, y: H / 2 - 11, width: W - 20, height: 5, rx: 2.5 }, g);
        }
        const under = el("text", { class: "node-label-under", x: 0, y: H / 2 + 17 }, g);
        (n.addons || []).forEach((ad, i) => {
          const b = el("text", { class: "addon-badge", x: -W / 2 + 8 + i * 72, y: -H / 2 - 7, "data-addon": ad, "data-node-addon": n.id }, g);
          b.textContent = SDQ.COMPONENTS[ad].icon + " " + SDQ.COMPONENTS[ad].name;
          b.style.pointerEvents = "auto";
          b.style.cursor = "pointer";
        });
        if (def.connectsTo && def.connectsTo.length) {
          el("circle", { class: "handle", cx: W / 2, cy: 0, r: 8, "data-handle": n.id }, g);
        }
        if (selected && !n.fixed && !this.locked) {
          const d = el("g", { class: "del-btn", "data-del": "1", transform: `translate(${W / 2 - 6},${-H / 2 + 6})` }, g);
          el("circle", { r: 11 }, d);
          el("text", {}, d).textContent = "✕";
        }
        this.nodeEls[n.id] = { g, stat, hp, under };
      }
    }

    capOf(n) {
      let cap = (this.level.capacity && this.level.capacity[n.type]) || SDQ.COMPONENTS[n.type].capacity;
      for (const ad of n.addons || []) cap *= SDQ.COMPONENTS[ad].capMult || 1;
      return cap;
    }

    // update meters on each part while the simulation runs
    updateLive(sim) {
      const blind = sim.level.hideStats && !sim.counts.monitor;
      for (const n of Object.values(sim.nodes)) {
        const e = this.nodeEls[n.id];
        if (!e) continue;
        const g = e.g;
        if (blind && n.role !== "client") {
          // no monitoring: you can't see inside your system
          e.stat.textContent = n.down > 0 ? "not answering…" : "load: ???";
          e.stat.setAttribute("class", "node-stat");
          continue;
        }
        if (n.role === "monitor") { e.stat.textContent = "👀 watching everything"; continue; }
        if (n.role === "client") {
          const cs = n.cs;
          if (cs.total > 0) {
            const okPct = Math.round(100 * cs.ok / cs.total);
            e.under.textContent = (cs.ema != null ? `⏱ ${Math.round(cs.ema)} ms   ` : "") + `✓ ${okPct}% answered`;
            e.under.style.fill = okPct < 90 ? "#fca5a5" : (cs.ema != null && cs.ema > 250 ? "#fcd34d" : "#86efac");
          }
          continue;
        }
        g.classList.toggle("down", n.down > 0);
        g.classList.toggle("overload", n.down <= 0 && n.util > 1);
        g.classList.toggle("hot", n.down <= 0 && n.util > 0.8 && n.util <= 1);
        if (e.hp) e.hp.setAttribute("width", Math.max(0, (W - 20) * n.health / 100));
        if (n.down > 0) {
          e.stat.textContent = n.dead ? "💀 died" : n.restarting ? "🔄 restarting…" : "💥 crashed!";
          e.stat.setAttribute("class", "node-stat bad");
        } else if (n.capacity) {
          e.stat.textContent = `${Math.round(n.load)}/${n.capacity} req/s`;
          e.stat.setAttribute("class", "node-stat" + (n.util > 1 ? " bad" : ""));
        }
        let under = "";
        if (n.storageMax) under = `📦 storage ${Math.min(100, Math.round(100 * n.storageUsed / n.storageMax))}% full`;
        if (n.memory > 0.5 && sim.level.serverMemory) under = `🧠 ${Math.round(n.memory)} orders in memory`;
        if (n.role === "queue") under = `📬 ${Math.round(n.backlog)} jobs waiting`;
        if (n.role === "ratelimit" && n.blocked > 0.5) under = `🚧 blocking ${Math.round(n.blocked)}/s`;
        e.under.textContent = under;
        e.under.style.fill = (under.startsWith("📦") && n.storageUsed >= n.storageMax) || (n.role === "queue" && n.backlog > 200) ? "#fca5a5" : "";
      }
    }

    resetLive() {
      for (const id in this.nodeEls) {
        const e = this.nodeEls[id];
        e.g.classList.remove("down", "overload", "hot");
        if (e.hp) e.hp.setAttribute("width", W - 20);
        e.under.textContent = "";
        const n = this.node(id);
        const def = SDQ.COMPONENTS[n.type];
        if (def.role !== "client") {
          e.stat.textContent = def.capacity ? `max ${this.capOf(n)} req/s` : "";
          e.stat.setAttribute("class", "node-stat");
        }
      }
    }

    // ---------------- pointer handling ----------------
    onDown(e) {
      const t = e.target;
      const p = this.pt(e);
      if (t.closest("[data-del]")) { this.deleteSelected(); return; }
      const addon = t.closest("[data-addon]");
      if (addon) {
        if (this.locked) return this.toast("Press ■ Stop to change your design.");
        const n = this.node(addon.getAttribute("data-node-addon"));
        const adType = addon.getAttribute("data-addon");
        n.addons = n.addons.filter(a => a !== adType);
        this.toast(`${SDQ.COMPONENTS[adType].name} removed.`);
        SDQ.Sfx && SDQ.Sfx.play("remove");
        this.render(); this.changed();
        return;
      }
      const h = t.closest("[data-handle]");
      if (h) {
        if (this.locked) return this.toast("Press ■ Stop to change your design.");
        const n = this.node(h.getAttribute("data-handle"));
        this.connecting = { from: n.id, pointer: e.pointerId };
        this.svg.setPointerCapture(e.pointerId);
        this.temp = el("path", { class: "temp-edge", d: `M${n.x + W / 2},${n.y} L${p.x},${p.y}` }, this.gTemp);
        e.preventDefault();
        return;
      }
      const ng = t.closest("[data-node]");
      if (ng) {
        const n = this.node(ng.getAttribute("data-node"));
        this.select({ kind: "node", id: n.id });
        if (!n.pinned) {
          this.drag = { id: n.id, dx: p.x - n.x, dy: p.y - n.y, sx: p.x, sy: p.y, moved: false };
          this.svg.setPointerCapture(e.pointerId);
        }
        e.preventDefault();
        return;
      }
      const eg = t.closest("[data-edge]");
      if (eg) { this.select({ kind: "edge", id: +eg.getAttribute("data-edge") }); return; }
      this.select(null);
    }

    onMove(e) {
      if (!this.drag && !this.connecting) return;
      const p = this.pt(e);
      if (this.drag) {
        const n = this.node(this.drag.id);
        if (!this.drag.moved && Math.hypot(p.x - this.drag.sx, p.y - this.drag.sy) < 4) return;
        if (this.locked) {
          if (!this.drag.warned) { this.toast("Press ■ Stop to change your design."); this.drag.warned = true; }
          return;
        }
        this.drag.moved = true;
        n.x = clamp(p.x - this.drag.dx, W / 2 + 4, VIEW_W - W / 2 - 4);
        n.y = clamp(p.y - this.drag.dy, H / 2 + 22, VIEW_H - H / 2 - 22);
        this.nodeEls[n.id].g.setAttribute("transform", `translate(${n.x},${n.y})`);
        this.renderEdges();
      }
      if (this.connecting) {
        const n = this.node(this.connecting.from);
        this.temp.setAttribute("d", `M${n.x + W / 2},${n.y} L${p.x},${p.y}`);
        const over = this.nodeAt(p.x, p.y);
        for (const id in this.nodeEls) this.nodeEls[id].g.classList.toggle("drop-target", !!over && over.id === id && id !== n.id);
      }
    }

    onUp(e) {
      const p = this.pt(e);
      if (this.connecting) {
        const from = this.connecting.from;
        this.connecting = null;
        this.gTemp.innerHTML = "";
        for (const id in this.nodeEls) this.nodeEls[id].g.classList.remove("drop-target");
        const target = this.nodeAt(p.x, p.y);
        if (target && target.id !== from) this.tryConnect(from, target.id);
        else if (!target) this.toast("Drop the arrow onto another part to connect them.");
      }
      if (this.drag) {
        const moved = this.drag.moved;
        this.drag = null;
        if (moved) this.changed();
      }
    }

    select(s) {
      this.sel = s;
      this.render();
    }

    // ---------------- editing ----------------
    tryConnect(fromId, toId) {
      const a = this.node(fromId), b = this.node(toId);
      const da = SDQ.COMPONENTS[a.type], db = SDQ.COMPONENTS[b.type];
      if (this.design.edges.some(e => e.from === fromId && e.to === toId)) return this.toast("Those two are already connected.");
      if (!da.connectsTo.includes(b.type)) {
        const key = a.type + ">" + b.type;
        let msg = FRIENDLY_NO[key] || `${da.name} can't send requests to ${db.name}.`;
        if (db.connectsTo.includes(a.type)) msg = `Arrows go from the one who asks to the one who answers. Try dragging from the ${db.name}'s blue dot to the ${da.name}.`;
        return this.toast(msg);
      }
      this.design.edges.push({ from: fromId, to: toId });
      SDQ.Sfx && SDQ.Sfx.play("link");
      this.render();
      this.changed();
    }

    freeSpot() {
      const cands = [];
      for (let x = 410; x <= 890; x += 160) for (const y of [285, 165, 405, 90, 480]) cands.push({ x, y });
      cands.sort((a, b) => Math.hypot(a.x - 560, (a.y - 285) * 1.6) - Math.hypot(b.x - 560, (b.y - 285) * 1.6));
      for (const c of cands) {
        if (this.design.nodes.every(n => Math.abs(n.x - c.x) > W + 10 || Math.abs(n.y - c.y) > H + 20)) return c;
      }
      return { x: 560 + Math.random() * 80, y: 285 + Math.random() * 80 };
    }

    addPart(type, at) {
      if (this.locked) return this.toast("Press ■ Stop to change your design.");
      const def = SDQ.COMPONENTS[type];
      if (def.role === "addon") return this.attachAddon(type, at ? this.nodeAt(at.x, at.y) : null);
      let id;
      do { id = type + this.idCounter++; } while (this.node(id));
      const pos = at || this.freeSpot();
      const n = {
        id, type, addons: [],
        x: clamp(pos.x, W / 2 + 4, VIEW_W - W / 2 - 4),
        y: clamp(pos.y, H / 2 + 22, VIEW_H - H / 2 - 22)
      };
      this.design.nodes.push(n);
      SDQ.Sfx && SDQ.Sfx.play("drop");
      this.sel = { kind: "node", id };
      this.render();
      this.changed();
      return n;
    }

    attachAddon(type, target) {
      const def = SDQ.COMPONENTS[type];
      if (!target) {
        const eligible = this.design.nodes.filter(n => def.addonFor.includes(n.type) && !(n.addons || []).includes(type));
        if (eligible.length === 1) target = eligible[0];
        else return this.toast(`Drag the ${def.name} and drop it right ON a ${SDQ.COMPONENTS[def.addonFor[0]].name.toLowerCase()}.`);
      }
      const what = SDQ.COMPONENTS[def.addonFor[0]].name.toLowerCase();
      if (!def.addonFor.includes(target.type)) return this.toast(`The ${def.name.toLowerCase()} only works on a ${what}. Drop it onto one.`);
      target.addons = target.addons || [];
      if (target.addons.includes(type)) return this.toast(`That ${what} already has it.`);
      if (def.excludes) target.addons = target.addons.filter(a => !def.excludes.includes(a));
      target.addons.push(type);
      SDQ.Sfx && SDQ.Sfx.play("drop");
      this.toast(`${def.icon} ${def.name} added to the ${SDQ.COMPONENTS[target.type].name.toLowerCase()}! (Click the badge to remove it.)`);
      this.render();
      this.changed();
    }

    deleteSelected() {
      if (this.locked || !this.sel) return;
      if (this.sel.kind === "node") {
        const n = this.node(this.sel.id);
        if (!n) return;
        if (n.fixed) { SDQ.Sfx && SDQ.Sfx.play("deny"); return this.toast("This part belongs to the level, so it can't be removed."); }
        this.design.nodes = this.design.nodes.filter(x => x.id !== n.id);
        this.design.edges = this.design.edges.filter(e => e.from !== n.id && e.to !== n.id);
      } else {
        this.design.edges.splice(this.sel.id, 1);
      }
      this.sel = null;
      SDQ.Sfx && SDQ.Sfx.play("remove");
      this.render();
      this.changed();
    }

    setLocked(v) {
      this.locked = v;
      if (v) this.sel = null;
      this.render();
    }

    // ---------------- traffic dots ----------------
    clearDots() {
      this.dots = [];
      this.fx = [];
      this.gDots.innerHTML = "";
      this.gFx.innerHTML = "";
    }

    spawn(list) {
      for (const d of list) {
        const c = el("circle", { r: 5.5, fill: d.color, filter: "url(#glow)" }, this.gDots);
        const dot = Object.assign({ seg: 0, prog: 0, el: c, fz: -1 }, d);
        if (dot.full.length < 2 || dot.failIdx === 0) {
          if (dot.fizzle) dot.fz = 0; else { c.remove(); continue; }
        }
        this.dots.push(dot);
      }
    }

    pop(x, y, text, color) {
      const t = el("text", { class: "fx-text", x, y }, this.gFx);
      t.textContent = text;
      if (color) t.style.fill = color;
      this.fx.push({ el: t, x, y, age: 0 });
    }

    animate(dt, speed) {
      const step = DOT_SPEED * dt * speed;
      const keep = [];
      for (const d of this.dots) {
        let alive = true;
        if (d.fz >= 0) {
          // request wandering off with nobody to answer
          d.fz += dt * speed;
          const n = this.node(d.full[d.full.length - 1]);
          if (!n) { alive = false; }
          else {
            const x = n.x + W / 2 + 10 + d.fz * 140, y = n.y + Math.sin(d.fz * 12) * 6;
            d.el.setAttribute("cx", x); d.el.setAttribute("cy", y);
            d.el.setAttribute("opacity", Math.max(0, 1 - d.fz / 0.9));
            if (d.fz > 0.9) { this.pop(x, y, "❓"); alive = false; }
          }
        } else {
          let adv = step;
          while (adv > 0 && alive) {
            const a = this.node(d.full[d.seg]), b = this.node(d.full[d.seg + 1]);
            if (!a || !b) { alive = false; break; }
            const pa = boxPoint(a, b, 0), pb = boxPoint(b, a, 0);
            const len = Math.hypot(pb.x - pa.x, pb.y - pa.y) || 1;
            const rem = len * (1 - d.prog);
            if (adv < rem) { d.prog += adv / len; adv = 0; }
            else {
              adv -= rem; d.seg++; d.prog = 0;
              if (d.seg === d.failIdx) {
                if (d.fizzle) { d.fz = 0; break; }
                const r = SDQ.REASONS[d.reason] || { icon: "✖" };
                this.pop(b.x, b.y - H / 2 - 4, r.icon);
                alive = false; break;
              }
              if (d.seg >= d.full.length - 1) {
                if (d.fizzle) { d.fz = 0; break; }
                if (!d.quiet) this.pop(b.x - W / 2 - 4, b.y - 10, "✓", "#86efac");
                alive = false; break;
              }
            }
          }
          if (alive && d.fz < 0) {
            const a = this.node(d.full[d.seg]), b = this.node(d.full[d.seg + 1]);
            if (a && b) {
              const pa = boxPoint(a, b, 0), pb = boxPoint(b, a, 0);
              const len = Math.hypot(pb.x - pa.x, pb.y - pa.y) || 1;
              const nx = -(pb.y - pa.y) / len * 5, ny = (pb.x - pa.x) / len * 5; // keep lanes apart
              d.el.setAttribute("cx", pa.x + (pb.x - pa.x) * d.prog + nx);
              d.el.setAttribute("cy", pa.y + (pb.y - pa.y) * d.prog + ny);
            }
          }
        }
        if (alive) keep.push(d); else d.el.remove();
      }
      this.dots = keep;

      const fxKeep = [];
      for (const f of this.fx) {
        f.age += dt;
        f.el.setAttribute("y", f.y - f.age * 30);
        f.el.setAttribute("opacity", Math.max(0, 1 - f.age / 0.9));
        if (f.age < 0.9) fxKeep.push(f); else f.el.remove();
      }
      this.fx = fxKeep;
    }
  }

  SDQ.Editor = Editor;
})();
