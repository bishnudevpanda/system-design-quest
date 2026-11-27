// ============================================================
// SIMULATION ENGINE
// Ticks 10 times per simulated second. Each tick:
//   1. every traffic source sends some sample requests
//   2. each sample is routed through the player's design
//   3. every part adds up its load (requests per second)
//   4. overloaded parts slow down, drop requests and may crash
//   5. results feed the meters, and a few samples become dots
//   6. background jobs waiting in queues are handled by workers
// The numbers are simplified, but they move the right way.
// ============================================================
window.SDQ = window.SDQ || {};

(function () {
  const TICK = 0.1;            // seconds of simulated time per tick
  const SAMPLES = 12;          // sample requests per source per tick
  const MAX_DOTS_PER_SEC = 5;  // visual dots per traffic source
  const STORE_ROLES = ["sql", "nosql", "objectstore", "replica"];

  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function nearest(from, list) { return list.reduce((best, s) => dist(from, s) < dist(from, best) ? s : best); }

  class Simulation {
    constructor(level, design) {
      this.level = level;
      this.t = 0;
      this.duration = level.duration || 20;
      this.msPerPx = level.msPerPx != null ? level.msPerPx : 0.02;
      this.nodes = {};
      for (const n of design.nodes) {
        const def = SDQ.COMPONENTS[n.type];
        let cap = (level.capacity && level.capacity[n.type]) || def.capacity || 0;
        for (const ad of n.addons || []) cap *= SDQ.COMPONENTS[ad].capMult || 1;
        this.nodes[n.id] = {
          id: n.id, type: n.type, role: def.role, name: n.label || def.name,
          x: n.x, y: n.y, addons: n.addons || [], out: [],
          capacity: cap, baseLatency: def.latency || 0, hitRate: def.hitRate || 0,
          storageMax: (level.storageMax && level.storageMax[n.type]) || 0,
          users: n.users || 1,
          load: 0, util: 0, health: 100, down: 0, restarting: false, dead: false,
          memory: 0, storageUsed: 0, dropFrac: 0, latency: def.latency || 0, crashes: 0,
          backlog: 0, blocked: 0, blockedTick: 0,
          cs: { total: 0, failed: 0, latSum: 0, ok: 0, ema: null }
        };
      }
      for (const e of design.edges) {
        if (this.nodes[e.from] && this.nodes[e.to]) this.nodes[e.from].out.push(e.to);
      }
      // read copies only have data if the main database copies into them
      this.fed = new Set();
      for (const n of Object.values(this.nodes)) {
        if (n.role === "sql") n.out.forEach(id => { if (this.nodes[id].role === "replica") this.fed.add(id); });
      }
      this.cost = design.nodes.reduce((s, n) => s + (SDQ.COMPONENTS[n.type].cost || 0) +
        (n.addons || []).reduce((a, ad) => a + (SDQ.COMPONENTS[ad].cost || 0), 0), 0);
      // standby databases: which main database each one copies
      this.standbyOf = {};
      for (const n of Object.values(this.nodes)) {
        if (n.role === "sql" || n.role === "nosql") n.out.forEach(id => { if (this.nodes[id].role === "standby") this.standbyOf[id] = n.id; });
      }
      this.undecided = Object.values(this.nodes).filter(n => (n.role === "sql" || n.role === "nosql") && !n.addons.includes("cp") && !n.addons.includes("ap")).length;
      this.partitionUntil = -1;
      this.originalIds = new Set((level.nodes || []).map(n => n.id));
      this.alerted = {};
      this.counts = {};
      for (const n of design.nodes) this.counts[n.type] = (this.counts[n.type] || 0) + 1;

      this.stats = { total: 0, failed: 0, latSum: 0, ok: 0, lostData: 0, crashes: 0, reasons: {}, maxStoragePct: 0,
        botTotal: 0, botBlocked: 0, jobsDone: 0, maxBacklog: 0, conflicts: 0, duplicates: 0 };
      this.window = [];
      this.events = (level.events || []).map(e => Object.assign({ done: false }, e));
      this.spikes = (level.spikes || []).map(e => Object.assign({ shown: false }, e));
      this.dotAcc = {};
      this.newDots = [];
      this.banners = [];
      this.acc = 0;
      this.pendingLoad = {};
      this.clientRate = {};
      this.rr = {};
      this.finished = false;
    }

    rateAt(src) {
      if (src.from != null && (this.t < src.from || this.t > src.to)) return 0;
      let rate = src.rate;
      for (const sp of this.spikes) {
        if (this.t >= sp.from && this.t <= sp.to && (!sp.kinds || sp.kinds.includes(src.kind))) rate *= sp.mult;
      }
      return rate;
    }

    // round-robin: take turns, so work is shared evenly
    turn(key, list) {
      const i = this.rr[key] = ((this.rr[key] || 0) + 1) % list.length;
      return list[i];
    }

    // is this database copied to/from a database in another data centre?
    linked(db) {
      if (db.out.some(id => ["sql", "nosql"].includes(this.nodes[id].role))) return true;
      return Object.values(this.nodes).some(n => ["sql", "nosql"].includes(n.role) && n.out.includes(db.id));
    }

    outs(node, roles) {
      return node.out.map(id => this.nodes[id]).filter(n => roles.includes(n.role));
    }

    pickStore(node, kindId) {
      const k = SDQ.KINDS[kindId];
      const reading = k.op === "read" || k.op === "query";
      const cands = this.outs(node, STORE_ROLES).filter(n => (n.role !== "objectstore" || k.big) && (n.role !== "replica" || reading));
      let chosen = null;
      for (const role of k.prefer || ["sql", "nosql"]) {
        if (role === "sql" && reading) {
          let pool = cands.filter(n => n.role === "sql" || n.role === "replica");
          const alive = pool.filter(n => !n.dead);
          if (alive.length) pool = alive;
          if (pool.length) { chosen = this.turn("read:" + node.id, pool); break; }
        }
        const f = cands.find(n => n.role === role && !n.dead) || cands.find(n => n.role === role);
        if (f) { chosen = f; break; }
      }
      if (!chosen) chosen = cands[0] || null;
      // failover: if the main database died, a standby copy takes over
      if (chosen && chosen.dead) {
        const st = Object.values(this.nodes).find(x => x.role === "standby" && this.standbyOf[x.id] === chosen.id && !x.dead);
        if (st) return st;
      }
      return chosen;
    }

    // How a data request behaves at a particular store
    storeEffect(kindId, node) {
      const k = SDQ.KINDS[kindId];
      const hasIndex = (node.addons || []).includes("index");
      const e = { work: 1, extra: 0, failProb: 0, reason: null, storage: false };
      if (kindId === "search") {
        if (hasIndex) { e.extra = 5; } else { e.work = 25; e.extra = 1800; }
      }
      if (k.keyLookup && !hasIndex) { e.work = 8; e.extra = 250; }
      if (k.op === "write" && hasIndex) e.work = 1.2;
      if (k.big && node.role !== "objectstore") { e.work = 4; e.extra += 40; e.storage = k.op === "write"; }
      if (kindId === "product" && node.role === "sql") { e.failProb = 0.35; e.reason = "shape"; }
      if ((kindId === "order" || k.money) && node.role === "nosql") { e.failProb = 0.06; e.reason = "mismatch"; }
      if (node.role === "replica" && !this.fed.has(node.id)) { e.failProb = 1; e.reason = "emptyReplica"; }
      // a brand-new database in another region is empty unless data is copied into it
      if (this.level.linkNew && (node.role === "sql" || node.role === "nosql") && !this.originalIds.has(node.id) && !this.linked(node) && k.op !== "write") { e.failProb = 1; e.reason = "unlinked"; }
      if (node.role === "replica" && k.strong && !node.addons.includes("sync")) { e.failProb = Math.max(e.failProb, 0.3); e.reason = e.reason || "stale"; }
      if (node.role === "standby" && this.nodes[this.standbyOf[node.id]] && this.nodes[this.standbyOf[node.id]].dead) {
        const since = this.t - (this.nodes[this.standbyOf[node.id]].diedAt || 0);
        if (since < 1) { e.failProb = 1; e.reason = "down"; }   // takes a moment to take over
      }
      // writes wait for every "sync" copy to confirm
      if (k.op === "write" && (node.role === "sql" || node.role === "nosql")) {
        const syncCopies = node.out.filter(id => this.nodes[id].role === "replica" && this.nodes[id].addons.includes("sync")).length;
        e.extra += 40 * syncCopies;
      }
      return e;
    }

    // Work out the path one request takes through the design.
    route(clientId, kindId) {
      const c = this.nodes[clientId];
      const k = SDQ.KINDS[kindId];
      const out = [c.id];
      const stops = [];
      const front = [];  // parts between the phone and the server, for the trip back
      const base = { out, stops, kind: kindId, client: c.id, bot: !!k.bot };
      const done = (back, extra) => Object.assign({}, base, { full: out.concat(back), fail: null }, extra || {});
      const fail = (reason, extra) => Object.assign({}, base, { full: out.slice(), fail: reason, failIdx: out.length - 1 }, extra || {});
      const stop = (n, work, extra, more) => {
        out.push(n.id);
        stops.push(Object.assign({ node: n.id, work: work == null ? 1 : work, extra: extra || 0, idx: out.length - 1 }, more || {}));
      };
      const tail = () => front.slice().reverse().concat([c.id]);

      if (this.level.needsDns) {
        const d = this.outs(c, ["dns"])[0];
        if (!d) return fail("noDns", { fizzle: true });
        stop(d);
        out.push(c.id);
      }

      let cur = c;
      // Static files (videos) can be served by a nearby CDN
      if (k.static) {
        const cdns = this.outs(c, ["cdn"]);
        if (cdns.length) {
          const cdn = nearest(c, cdns);
          stop(cdn);
          if (Math.random() < cdn.hitRate) return done([c.id], { hit: true });
          const os = this.outs(cdn, ["objectstore"])[0];
          if (os) { stop(os); return done([cdn.id, c.id]); }
          if (!this.outs(cdn, ["server", "lb"]).length) return fail("cdnNoOrigin");
          front.push(cdn.id); cur = cdn;
        }
      }

      // Rate limiter: blocks anyone sending far more than a person could
      const rls = this.outs(cur, ["ratelimit"]);
      const rl = rls.length ? this.turn("rl:" + c.id, rls) : null;
      if (rl) {
        stop(rl);
        const perUser = (this.clientRate[c.id] || 0) / (c.users || 1);
        // several limiters that each keep their own count only see part of
        // each user's traffic, unless they share one counter (a cache)
        const shared = rls.every(x => this.outs(x, ["cache"]).length > 0);
        const limit = (this.level.rateLimit || 10) * (shared ? 1 : rls.length);
        const blockProb = perUser > limit ? 1 - limit / perUser : 0;
        if (Math.random() < blockProb) return fail("limited", { limiter: rl.id });
        front.push(rl.id); cur = rl;
      }

      // Load balancer: spreads requests over healthy servers
      let sv, serverCount = 1;
      const lb = this.outs(cur, ["lb"])[0];
      if (lb) {
        stop(lb);
        front.push(lb.id);
        const all = this.outs(lb, ["server"]);
        if (!all.length) return fail("lbNoServer");
        serverCount = all.length;
        const healthy = all.filter(s => s.down <= 0);
        sv = this.turn("lb:" + lb.id, healthy.length ? healthy : all);
      } else {
        let servers = this.outs(cur, ["server"]);
        if (!servers.length) return fail("noServer", { fizzle: cur === c });
        const alive = servers.filter(x => !x.dead);
        if (alive.length) servers = alive;
        sv = this.level.pickNearest ? nearest(c, servers) : servers[0];
      }
      stop(sv);
      const svStop = stops[stops.length - 1];
      // many people editing the same document at once
      if (k.collab && !sv.addons.includes("merge") && Math.random() < 0.25) base.conflict = true;

      // Logged-in users: their login must be found on whichever server they hit
      if (k.session) {
        const sess = this.outs(sv, ["session"])[0];
        if (sess) { stop(sess); return done([sv.id].concat(tail())); }
        if (serverCount > 1 && Math.random() > 1 / serverCount) return fail("loggedOut");
        return done(tail());
      }

      if (k.op === "none") return done(tail());

      let conflict = false;
      const addStore = (db, workOverride) => {
        const e = this.storeEffect(kindId, db);
        stop(db, workOverride != null ? workOverride : e.work, e.extra, { failProb: e.failProb, reason: e.reason, storage: e.storage });
        // network split between data centres (CAP)
        if (k.op === "write" && this.t < this.partitionUntil && db.x > (this.level.splitX || 500) && this.linked(db)) {
          if (db.addons.includes("ap")) { if (k.money) conflict = true; }
          else return "partition";
        }
        return null;
      };

      // Sharding: a router sends each piece of data to its own shard
      const router = k.shard ? this.outs(sv, ["router"])[0] : null;
      if (router) {
        stop(router);
        const shards = this.outs(router, ["shard"]).filter(x => true);
        if (!shards.length) return fail("noShard");
        let sh;
        const wts = this.level.rangeWeights;
        if (wts && !router.addons.includes("hashring")) {
          const ws = shards.map((x, i) => wts[i] != null ? wts[i] : 0.02);
          let r = Math.random() * ws.reduce((a, b) => a + b, 0);
          sh = shards[shards.length - 1];
          for (let i = 0; i < shards.length; i++) { r -= ws[i]; if (r <= 0) { sh = shards[i]; break; } }
        } else sh = this.turn("shard:" + router.id, shards);
        stop(sh, 1, 0, { storage: k.op === "write" });
        return done([router.id, sv.id].concat(tail()));
      }

      // Slow background jobs: hand them to a queue, or do them right now
      if (k.op === "job") {
        const q = this.outs(sv, ["queue"])[0];
        if (q) { stop(q); return done([sv.id].concat(tail()), { job: q.id }); }
        if (k.writesDb) {
          const db = this.pickStore(sv, kindId);
          if (!db) return fail("noDb");
          addStore(db, k.jobWork);
          return done([sv.id].concat(tail()));
        }
        svStop.work = 1 + (k.jobWork || 10);
        svStop.extra = k.jobExtra || 0;
        return done(tail());
      }

      if (k.op === "read") {
        // live data that must be exact (balances, stock) is never served from a cache
        const cache = k.strong ? null : this.outs(sv, ["cache"]).filter(x => x.down <= 0)[0];
        if (cache) {
          stop(cache);
          const hit = k.hitRate || cache.hitRate;
          if (Math.random() < hit) return done([sv.id].concat(tail()), { hit: true });
          const viaCache = this.pickStore(cache, kindId);
          if (viaCache) { addStore(viaCache); return done([cache.id, sv.id].concat(tail())); }
          const viaServer = this.pickStore(sv, kindId);
          if (!viaServer) return fail("noDb");
          out.push(sv.id); addStore(viaServer); return done([sv.id].concat(tail()));
        }
        const db = this.pickStore(sv, kindId);
        if (!db) return fail("noDb");
        addStore(db); return done([sv.id].concat(tail()));
      }

      // query or write
      const db = this.pickStore(sv, kindId);
      if (!db) {
        if (k.op === "write" && this.level.serverMemory) return done(tail(), { memory: sv.id });
        return fail("noDb");
      }
      const pr = addStore(db);
      if (pr) return fail(pr);
      return done([sv.id].concat(tail()), { conflict: conflict || !!base.conflict, retryable: !!k.money, server: sv.id });
    }

    applyEvent(ev) {
      if (ev.type === "restart") {
        const n = this.nodes[ev.target];
        if (!n) return;
        this.stats.lostData += n.memory;
        if (n.memory > 0.5) this.banners.push({ text: `${ev.text}  ·  💨 ${Math.round(n.memory)} orders lost!`, bad: true });
        else this.banners.push({ text: `${ev.text}  ·  ✅ no orders lost`, bad: false });
        n.memory = 0;
        n.down = ev.down || 0.6;
        n.restarting = true;
      } else if (ev.type === "kill") {
        // a server dies for good (target "*server" = a random working one)
        let n = this.nodes[ev.target];
        if (ev.target && ev.target[0] === "*") {
          // "*server", "*cache", "*sql"... = a random working part of that kind
          const role = ev.target.slice(1);
          const alive = Object.values(this.nodes).filter(x => x.role === role && !x.dead);
          n = alive.length ? pick(alive) : null;
        }
        if (!n) { if (ev.text) this.banners.push({ text: ev.text + " (you didn't have one!)" }); return; }
        this.kill(n);
        this.banners.push({ text: ev.text || `💀 ${n.name} just died!`, bad: true });
      } else if (ev.type === "region") {
        // a whole data centre goes dark: every part left of xMax dies
        for (const n of Object.values(this.nodes)) if (n.role !== "client" && n.x < ev.xMax) this.kill(n);
        this.banners.push({ text: ev.text, bad: true });
      } else if (ev.type === "partition") {
        this.partitionUntil = this.t + (ev.dur || 6);
        this.banners.push({ text: ev.text, bad: true });
      } else if (ev.type === "banner") {
        this.banners.push({ text: ev.text });
      }
    }

    kill(n) {
      n.dead = true; n.down = 1e9; n.health = 0; n.diedAt = this.t;
    }

    // advance by real seconds * speed
    advance(simSeconds) {
      this.acc += simSeconds;
      while (this.acc >= TICK && !this.finished) {
        this.acc -= TICK;
        this.step();
      }
    }

    step() {
      this.t += TICK;
      const dt = TICK;
      for (const ev of this.events) {
        if (!ev.done && this.t >= ev.at) { ev.done = true; this.applyEvent(ev); }
      }
      for (const sp of this.spikes) {
        if (sp.text && !sp.shown && this.t >= sp.from) { sp.shown = true; this.banners.push({ text: sp.text }); }
      }

      // how fast each phone/bot is sending right now (for the rate limiter)
      this.clientRate = {};
      for (const src of this.level.traffic) this.clientRate[src.client] = (this.clientRate[src.client] || 0) + this.rateAt(src);

      // 1 + 2: sample and route
      const samples = [];
      const load = this.pendingLoad;
      this.pendingLoad = {};
      const bySrc = [];
      for (const src of this.level.traffic) {
        const rate = this.rateAt(src);
        if (rate <= 0 || !this.nodes[src.client]) { bySrc.push(null); continue; }
        const w = rate * dt / SAMPLES;
        const mine = [];
        for (let i = 0; i < SAMPLES; i++) {
          const r = this.route(src.client, src.kind);
          r.w = w;
          samples.push(r); mine.push(r);
          for (const s of r.stops) load[s.node] = (load[s.node] || 0) + w * s.work / dt;
        }
        bySrc.push({ src, rate, mine });
      }

      // 6 (part 1): workers take jobs from their queue
      const jobDots = [];
      for (const q of Object.values(this.nodes)) {
        if (q.role !== "queue") continue;
        const workers = this.outs(q, ["worker"]).filter(x => x.down <= 0);
        const cap = workers.reduce((s, x) => s + x.capacity, 0);
        const drained = Math.min(q.backlog, cap * dt);
        q.backlog -= drained;
        this.stats.jobsDone += drained;
        for (const wk of workers) {
          const share = cap ? drained * wk.capacity / cap : 0;
          load[wk.id] = (load[wk.id] || 0) + share / dt;
          for (const db of this.outs(wk, ["sql", "nosql"])) this.pendingLoad[db.id] = (this.pendingLoad[db.id] || 0) + share / dt;
        }
        if (drained > 0 && workers.length) jobDots.push({ q, workers, rate: drained / dt });
      }

      if (this.partitionUntil > 0 && this.t >= this.partitionUntil) { this.partitionUntil = -1; this.banners.push({ text: "🌉 The link between data centres is back" }); }

      // 3 + 4: update every part
      for (const n of Object.values(this.nodes)) {
        n.load = n.load * 0.5 + (load[n.id] || 0) * 0.5;
        if (n.role === "client") continue;
        if (n.down > 0) {
          n.down -= dt;
          if (n.down <= 0) { n.down = 0; n.health = 100; n.restarting = false; }
        }
        n.util = n.capacity ? n.load / n.capacity : 0;
        if (n.role === "worker") { n.dropFrac = 0; n.latency = 0; continue; }   // workers just work at their own pace
        if (n.util > 1) {
          n.dropFrac = 1 - 1 / n.util;
          n.health -= dt * (30 * Math.min(n.util - 1, 2) + 6);
          if (n.health <= 0 && n.down <= 0) {
            n.down = 3; n.health = 0; n.crashes++; this.stats.crashes++;
            this.banners.push({ text: `💥 ${n.name} crashed from too much traffic!`, bad: true });
          }
        } else {
          n.dropFrac = 0;
          if (n.down <= 0) n.health = Math.min(100, n.health + dt * 15);
        }
        const u = n.util;
        if (this.counts.monitor && u > 0.9 && !this.alerted[n.id] && n.role !== "worker") {
          this.alerted[n.id] = true;
          this.banners.push({ text: `🚨 Alert from monitoring: ${n.name} is at ${Math.round(u * 100)}% of its capacity!`, bad: true });
        }
        n.latency = n.baseLatency * (u <= 1 ? 1 + 3 * Math.pow(u, 4) : 4 + 6 * (u - 1)) + (u > 1 ? 300 * (u - 1) : 0);
      }

      // 5: results
      const tick = { total: 0, failed: 0, latSum: 0, ok: 0 };
      const perClient = {};
      for (const n of Object.values(this.nodes)) n.blockedTick = 0;
      for (const r of samples) {
        let failReason = r.fail, failIdx = r.failIdx, failNode = null, lat = 0;
        if (!failReason) {
          for (const s of r.stops) {
            const n = this.nodes[s.node];
            if (n.down > 0) { failReason = "down"; failIdx = s.idx; failNode = n; break; }
            if (n.dropFrac > 0 && Math.random() < n.dropFrac) { failReason = "overload"; failIdx = s.idx; failNode = n; break; }
            if (s.failProb && Math.random() < s.failProb) { failReason = s.reason; failIdx = s.idx; failNode = n; break; }
            if (s.storage && n.storageMax && n.storageUsed >= n.storageMax) { failReason = "full"; failIdx = s.idx; failNode = n; break; }
            lat += n.latency + s.extra;
          }
        }
        if (failReason === "limited" && r.limiter) this.nodes[r.limiter].blockedTick += r.w;
        r.result = failReason; r.failIdx = failIdx;

        if (r.bot) {
          // bots don't count towards your customers' experience
          this.stats.botTotal += r.w;
          if (failReason === "limited") this.stats.botBlocked += r.w;
          continue;
        }
        if (!failReason) {
          const hopMult = SDQ.KINDS[r.kind].big ? 1.5 : 1;
          for (let i = 0; i < r.full.length - 1; i++) lat += dist(this.nodes[r.full[i]], this.nodes[r.full[i + 1]]) * this.msPerPx * hopMult;
          if (r.memory) this.nodes[r.memory].memory += r.w;
          if (r.conflict) this.stats.conflicts += r.w;
          // flaky network: the answer gets lost, the phone waits, then tries again
          if (r.retryable && this.level.flaky && Math.random() < this.level.flaky) {
            const c = this.nodes[r.client];
            lat += (c.addons.includes("timeout") ? 150 : 1000) + lat;
            if (!this.nodes[r.server].addons.includes("idem")) this.stats.duplicates += r.w;
            r.retried = true;
          }
          if (r.job) this.nodes[r.job].backlog += r.w;
          for (const s of r.stops) if (s.storage) this.nodes[s.node].storageUsed += r.w;
          tick.ok += r.w; tick.latSum += lat * r.w;
        } else {
          tick.failed += r.w;
          const key = failReason === "overload" && failNode ? "overload:" + failNode.id : failReason;
          this.stats.reasons[key] = (this.stats.reasons[key] || 0) + r.w;
        }
        tick.total += r.w;
        r.lat = lat;
        const pc = perClient[r.client] || (perClient[r.client] = { total: 0, failed: 0, latSum: 0, ok: 0 });
        pc.total += r.w;
        if (failReason) pc.failed += r.w; else { pc.ok += r.w; pc.latSum += lat * r.w; }
      }
      for (const n of Object.values(this.nodes)) {
        if (n.role === "ratelimit") n.blocked = n.blocked * 0.8 + (n.blockedTick / dt) * 0.2;
        if (n.role === "queue") this.stats.maxBacklog = Math.max(this.stats.maxBacklog, n.backlog);
      }

      for (const [id, pc] of Object.entries(perClient)) {
        const cs = this.nodes[id].cs;
        cs.total += pc.total; cs.failed += pc.failed; cs.ok += pc.ok; cs.latSum += pc.latSum;
        if (pc.ok > 0) {
          const avg = pc.latSum / pc.ok;
          cs.ema = cs.ema == null ? avg : cs.ema * 0.85 + avg * 0.15;
        }
      }

      this.stats.total += tick.total; this.stats.failed += tick.failed;
      this.stats.ok += tick.ok; this.stats.latSum += tick.latSum;
      this.window.push(tick);
      if (this.window.length > 20) this.window.shift();

      for (const n of Object.values(this.nodes)) {
        if (n.storageMax) this.stats.maxStoragePct = Math.max(this.stats.maxStoragePct, 100 * n.storageUsed / n.storageMax);
      }

      // visual dots: a few real samples per source
      bySrc.forEach((b, i) => {
        if (!b) return;
        this.dotAcc[i] = (this.dotAcc[i] || 0) + Math.min(b.rate, MAX_DOTS_PER_SEC) * dt;
        while (this.dotAcc[i] >= 1) {
          this.dotAcc[i] -= 1;
          const r = pick(b.mine);
          this.newDots.push({
            full: r.full, failIdx: r.result ? r.failIdx : -1, reason: r.result,
            fizzle: !!r.fizzle, color: SDQ.KINDS[r.kind].color, hit: !!r.hit
          });
        }
      });
      // background job dots: queue ➜ worker (➜ database)
      for (const jd of jobDots) {
        const key = "job:" + jd.q.id;
        this.dotAcc[key] = (this.dotAcc[key] || 0) + Math.min(jd.rate, 4) * dt;
        while (this.dotAcc[key] >= 1) {
          this.dotAcc[key] -= 1;
          const wk = pick(jd.workers);
          const db = this.outs(wk, ["sql", "nosql"])[0];
          const full = db ? [jd.q.id, wk.id, db.id] : [jd.q.id, wk.id];
          this.newDots.push({ full, failIdx: -1, reason: null, fizzle: false, color: "#fde68a", hit: false, quiet: true });
        }
      }

      if (this.t >= this.duration - 1e-9) this.finished = true;
    }

    // live values for the meters (last ~2 seconds)
    live() {
      const w = this.window.reduce((a, t) => ({ total: a.total + t.total, failed: a.failed + t.failed, latSum: a.latSum + t.latSum, ok: a.ok + t.ok }), { total: 0, failed: 0, latSum: 0, ok: 0 });
      return {
        errorRate: w.total ? w.failed / w.total : 0,
        avgLatency: w.ok ? w.latSum / w.ok : null,
        lostData: this.stats.lostData,
        cost: this.cost,
        storagePct: this.stats.maxStoragePct,
        backlog: this.backlog(),
        conflicts: this.stats.conflicts,
        duplicates: this.stats.duplicates,
        botBlockedPct: this.stats.botTotal ? 100 * this.stats.botBlocked / this.stats.botTotal : 0
      };
    }

    backlog() {
      return Object.values(this.nodes).filter(n => n.role === "queue").reduce((s, n) => s + n.backlog, 0);
    }

    // final values for goals (whole run)
    metrics() {
      const s = this.stats;
      let maxClient = 0;
      for (const n of Object.values(this.nodes)) {
        if (n.role === "client" && n.cs.ok > 0) maxClient = Math.max(maxClient, n.cs.latSum / n.cs.ok);
      }
      return {
        errorRate: s.total ? s.failed / s.total : 0,
        avgLatency: s.ok ? s.latSum / s.ok : 0,
        maxClientLatency: maxClient,
        lostData: Math.round(s.lostData),
        crashes: s.crashes,
        storagePct: s.maxStoragePct,
        backlog: Math.round(this.backlog()),
        jobsDone: Math.round(s.jobsDone),
        botBlockedPct: s.botTotal ? 100 * s.botBlocked / s.botTotal : 0,
        conflicts: Math.round(s.conflicts),
        duplicates: Math.round(s.duplicates),
        undecidedDbs: this.undecided,
        cost: this.cost,
        counts: this.counts,
        reasons: s.reasons,
        total: s.total
      };
    }
  }

  // Check one goal against metrics. Returns { pass, value }
  SDQ.checkGoal = function (goal, m) {
    let value;
    if (goal.metric.startsWith("count:")) value = (m.counts && m.counts[goal.metric.slice(6)]) || 0;
    else value = m[goal.metric];
    let pass = true;
    if (goal.max != null) pass = pass && value <= goal.max + 1e-9;
    if (goal.min != null) pass = pass && value >= goal.min - 1e-9;
    if (goal.metric === "avgLatency" && m.total > 0 && m.errorRate >= 0.999) pass = false; // nothing answered
    return { pass, value };
  };

  SDQ.formatMetric = function (metric, v) {
    if (v == null || Number.isNaN(v)) return "–";
    if (metric === "errorRate") return (v * 100).toFixed(v > 0 && v < 0.01 ? 1 : 0) + "% failed";
    if (metric === "avgLatency" || metric === "maxClientLatency") return Math.round(v) + " ms";
    if (metric === "cost") return "$" + Math.round(v) + "/mo";
    if (metric === "lostData") return Math.round(v) + " lost";
    if (metric === "storagePct") return Math.round(v) + "% full";
    if (metric === "crashes") return v + (v === 1 ? " crash" : " crashes");
    if (metric === "conflicts") return Math.round(v) + " conflicts";
    if (metric === "duplicates") return Math.round(v) + " double charges";
    if (metric === "undecidedDbs") return v + " database" + (v === 1 ? "" : "s") + " without a choice";
    if (metric === "backlog") return Math.round(v) + " jobs waiting";
    if (metric === "botBlockedPct") return Math.round(v) + "% of bot traffic blocked";
    if (metric.startsWith("count:")) return v + " placed";
    return String(v);
  };

  SDQ.Simulation = Simulation;
})();
