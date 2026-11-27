// ============================================================
// WORLD 6: INTERVIEW ARENA (mock interviews)
// Stage types used here: ask, estimate, build, followups, interview.
//   ask       = the player TYPES their own clarifying questions;
//               topics are matched by keywords (key: true = important)
//   estimate  = typed numbers, right if within `factor` times the answer
//   followups = questions picked from SDQ.FOLLOWUPS based on the
//               player's own design, plus `extra` questions
// Every stage has `minutes` for the on-screen timer.
// ============================================================
window.SDQ = window.SDQ || {};
SDQ.BOSSES = SDQ.BOSSES || {};

// ---------- follow-up questions that react to the player's design ----------
(function () {
  const has = (d, type) => d.nodes.some(n => n.type === type);
  const count = (d, type) => d.nodes.filter(n => n.type === type).length;
  const addon = (d, a) => d.nodes.some(n => (n.addons || []).includes(a));
  SDQ.FOLLOWUPS = [
    {
      when: d => count(d, "server") === 1,
      ask: "You have a single server. It crashes. What happens, and how would you avoid that?",
      groups: [
        { label: "everything goes down (single point of failure)", words: ["down", "offline", "nothing", "everything", "single point", "fail", "fails", "outage", "stops"] },
        { label: "more servers behind a load balancer", words: ["more servers", "second", "another", "two", "load balancer", "redundan", "spare", "multiple", "several"] }
      ],
      model: "the whole app goes down because the server is a single point of failure. Run at least two servers behind a load balancer, which skips any server that stops answering."
    },
    {
      when: d => (has(d, "database") || has(d, "nosql")) && !has(d, "standby") && !has(d, "replica"),
      ask: "Your database's disk fails. What happens to your users and their data?",
      groups: [
        { label: "data lost / app down unless there's a copy", words: ["lost", "lose", "down", "gone", "fail", "nothing works", "outage"] },
        { label: "a standby copy or replica takes over (plus backups)", words: ["standby", "replica", "copy", "copies", "failover", "backup", "backups", "takes over", "secondary"] }
      ],
      model: "with one database, the app stops and recent data may be lost. Keep a standby copy that takes over automatically (failover), plus regular backups stored somewhere else."
    },
    {
      when: d => has(d, "cache"),
      ask: "Your cache crashes during the busiest hour. What happens next?",
      groups: [
        { label: "every request hits the database, which may overload", words: ["database", "overload", "slow", "slower", "all requests", "pressure", "drown", "miss", "misses"] },
        { label: "spare cache nodes / warm it up / limit the load", words: ["spare", "second cache", "replica", "warm", "refill", "restart", "cluster", "limit", "gradually", "fallback", "more caches"] }
      ],
      model: "every request suddenly goes to the database, which can collapse under the load. Run the cache as a cluster with spare nodes, warm a new node up gradually, and rate-limit traffic to the database while it refills."
    },
    {
      when: d => has(d, "lb"),
      ask: "How does your load balancer know that a server has died?",
      groups: [
        { label: "health checks (pings every few seconds)", words: ["health", "check", "checks", "ping", "pings", "heartbeat", "probe", "every few seconds"] },
        { label: "stops sending it traffic until it's healthy again", words: ["stop", "stops", "remove", "removes", "skip", "skips", "no traffic", "take out", "until"] }
      ],
      model: "it sends a small health check to every server every few seconds. If a server fails several in a row, the load balancer stops sending it traffic until it passes again."
    },
    {
      when: d => has(d, "queue"),
      ask: "The queue keeps growing faster than your workers can empty it. What do you do?",
      groups: [
        { label: "add workers (automatically)", words: ["more workers", "add", "scale", "autoscale", "auto-scale", "workers"] },
        { label: "watch the backlog and alert / slow the producers", words: ["monitor", "alert", "alerts", "backlog", "length", "limit", "slow", "back-pressure", "backpressure", "priority"] }
      ],
      model: "monitor the queue length, alert when it grows, and add workers automatically. If it still grows, slow down or reject low-priority work (back-pressure) so the important jobs get through."
    },
    {
      when: d => has(d, "replica"),
      ask: "A read copy is a second behind the main database. Is that a problem in your design?",
      groups: [
        { label: "names the risk: stale / old data", words: ["stale", "old", "behind", "out of date", "eventual", "lag", "delay"] },
        { label: "says when it's OK and what to do when it isn't", words: ["ok", "fine", "depends", "main", "primary", "sync", "important", "money", "strong", "read your own", "for some"] }
      ],
      model: "it depends on the data: a second-old feed is fine (eventual consistency), but anything that must be exact, like a balance or the user's own new post, should be read from the main database or a synced copy."
    },
    {
      when: d => has(d, "shard"),
      ask: "One of your shards becomes much busier than the others. Why might that happen, and what do you do?",
      groups: [
        { label: "a hot key or uneven shard key", words: ["hot", "key", "popular", "celebrity", "uneven", "range", "date", "one user"] },
        { label: "better hashing / split or rebalance the shard", words: ["hash", "hashing", "consistent", "split", "rebalance", "move", "more shards", "spread", "cache"] }
      ],
      model: "usually a bad shard key (like dates) or a single very popular key. Use a hashed key so data spreads evenly, split or rebalance the hot shard, and cache the hottest items."
    },
    {
      when: d => has(d, "cdn"),
      ask: "You update something, but the CDN keeps serving the old version. How do you fix that?",
      groups: [
        { label: "expire it / purge it from the CDN", words: ["expire", "expiry", "ttl", "time to live", "purge", "invalidate", "clear", "delete"] },
        { label: "or give the new version a new name/URL", words: ["version", "new name", "new url", "filename", "hash", "fingerprint", "rename"] }
      ],
      model: "give cached files a sensible expiry time (TTL), purge them when they change, or, best of all, give every new version a new file name so the old cached copy is simply never asked for again."
    },
    {
      when: () => true,
      ask: "Traffic grows 10× next year. What breaks first in your design, and what would you do?",
      groups: [
        { label: "names the bottleneck", words: ["database", "server", "servers", "bottleneck", "cache", "writes", "first", "break", "storage"] },
        { label: "a way to scale it", words: ["shard", "sharding", "replica", "replicas", "more", "add", "scale", "cache", "queue", "cdn", "split", "partition"] }
      ],
      model: "usually the database breaks first. Add read copies and caching for reads, and shard the data when writes outgrow one machine. Servers are the easy part: add more behind the load balancer."
    },
    {
      when: () => true,
      ask: "How would you know your system is in trouble, before users complain?",
      groups: [
        { label: "metrics, logs, dashboards", words: ["monitor", "monitoring", "metrics", "dashboard", "dashboards", "logs", "logging", "measure", "graph"] },
        { label: "alerts when something crosses a line", words: ["alert", "alerts", "notify", "page", "on call", "on-call", "threshold", "alarm"] }
      ],
      model: "collect metrics (traffic, errors, response time, how busy each part is) on dashboards, with alerts that notify the on-call engineer when something crosses a limit."
    }
  ];
})();

Object.assign(SDQ.BOSSES, {

  // ========================================================== 6.1
  "6.1": {
    mock: true, world: 6, num: "6.1", icon: "📋", track: "Junior track", title: "Mock: Paste and share",
    concept: "mock-interview", difficulty: 1400,
    intro: `Your first full mock interview. 🎤 It runs like the real thing: <b>you</b> ask the questions, estimate, design, and answer follow-ups about <b>your own</b> design. Each step has a suggested time.
            <br><br><span class="muted">Junior track: a clear prompt and simple design. About 20 minutes.</span>`,
    stages: [
      {
        type: "ask", area: "requirements", title: "Clarify", minutes: 4, max: 6,
        prompt: "Design a website where people paste some text and get a short link they can share.",
        text: "The interviewer gives you a one-line prompt. Ask questions before you design anything.",
        topics: [
          { label: "scale", key: true, words: ["how many", "users", "traffic", "scale", "requests", "per day", "volume", "popular"], a: "About 1 million new pastes a day, and 10 million times a paste is opened." },
          { label: "read vs write", key: true, words: ["read", "reads", "write", "writes", "ratio", "more often", "opened"], a: "Pastes are opened about 10 times more often than they're created." },
          { label: "paste size", key: true, words: ["size", "big", "large", "long", "limit", "kb", "mb", "how much text"], a: "Up to 1 MB each, but most are under 10 KB." },
          { label: "how long pastes are kept", key: true, words: ["expire", "expiry", "delete", "forever", "how long", "keep", "stored for"], a: "They expire after 30 days." },
          { label: "privacy", words: ["private", "public", "password", "secret", "who can see"], a: "Anyone with the link can see it. No accounts needed." },
          { label: "editing", words: ["edit", "change", "update"], a: "No editing. A paste never changes after it's created." }
        ],
        summary: "1 million new pastes a day, 10× more reads than writes, mostly under 10 KB (max 1 MB), kept for 30 days, never edited."
      },
      {
        type: "estimate", area: "estimation", title: "Estimate", minutes: 4,
        text: "Use round numbers. A day has about 100,000 seconds.",
        questions: [
          { q: "New pastes per second (on average)?", unit: "per second", answer: 10, why: "1,000,000 ÷ 100,000 = 10 a second." },
          { q: "Paste opens per second (on average)?", unit: "per second", answer: 100, why: "10 × more than writes: 100 a second." },
          { q: "New storage per day, if a typical paste is 10 KB?", unit: "GB per day", answer: 10, why: "1,000,000 × 10 KB = 10,000,000 KB = 10 GB a day." }
        ]
      },
      {
        type: "build", area: "design", title: "Design it", minutes: 8,
        level: {
          title: "Mock: Paste and share",
          brief: `Rehearsal traffic at peak: 🟡 new pastes <b>30/s</b>, 🔵 opening paste links <b>300/s</b>.
                  <br>Each paste is found by its short code. Opening a link without an index makes the database read through everything.`,
          nodes: [
            { id: "p1", type: "phone", x: 110, y: 160, label: "Creating pastes", fixed: true, pinned: true },
            { id: "p2", type: "phone", x: 110, y: 410, label: "Opening links", fixed: true, pinned: true }
          ],
          edges: [],
          traffic: [
            { client: "p1", kind: "paste", rate: 30 },
            { client: "p2", kind: "readpaste", rate: 300 }
          ],
          tools: ["lb", "server", "database", "nosql", "index", "cache", "objectstore"],
          lockedUntilRun: [],
          goals: [
            { metric: "errorRate", max: 0.02, label: "98% of requests succeed" },
            { metric: "avgLatency", max: 100, label: "Average response under 100 ms" }
          ],
          budget: 110,
          bonus: [{ metric: "crashes", max: 0, label: "Nothing crashes" }],
          meters: ["errors", "latency", "cost"],
          coach: [{ ready: true, text: "🎤 Design it like you'd draw it on a whiteboard. Keep it simple, and think about how a paste is found by its code." }],
          hints: [
            "Phones ➜ server ➜ a database. Simple key ➜ value data fits a Document DB well.",
            "Finding a paste by its code needs a 📇 Index on the database (or a cache in front)."
          ]
        }
      },
      {
        type: "followups", area: "deepdive", title: "Follow-ups", minutes: 5, count: 2,
        text: "The interviewer looks at YOUR design and pushes on it.",
        extra: [{
          ask: "How do you create the short code for each paste, and make sure two pastes never get the same one?",
          groups: [
            { label: "random / hashed / counter-based code (e.g. base62)", words: ["random", "hash", "counter", "id", "base62", "base 62", "characters", "letters", "generate"] },
            { label: "make sure it's unique", words: ["unique", "collision", "already", "check", "exists", "retry", "different", "never the same"] }
          ],
          model: "turn a unique number from a counter into a short base62 code (letters and digits), or pick random codes and check they don't exist yet, retrying on the rare collision."
        }]
      },
      {
        type: "interview", area: "tradeoffs", title: "Requirement change", minutes: 4,
        text: "📢 The interviewer changes the rules halfway, just like in real interviews.",
        questions: [{
          ask: "New requirement: pastes can now be up to 50 MB (people paste whole log files). What changes in your design, and why?",
          groups: [
            { label: "big content goes to object storage", words: ["object", "storage", "bucket", "blob", "files", "file storage"] },
            { label: "the database keeps only small details (code, location, expiry)", words: ["metadata", "small", "details", "link", "pointer", "reference", "only the", "code", "path", "location"] }
          ],
          model: "store the paste text in object storage, which is cheap and built for big files, and keep only small details in the database: the code, where the file is, and when it expires. A CDN can serve popular pastes."
        }]
      }
    ]
  },

  // ========================================================== 6.2
  "6.2": {
    mock: true, world: 6, num: "6.2", icon: "🏆", track: "Junior track", title: "Mock: Game leaderboard",
    concept: "mock-interview", difficulty: 1420,
    intro: `Mock interview 2. 🎤 Same format: you ask, estimate, design, and defend.
            <br><br><span class="muted">Junior track. About 20 minutes.</span>`,
    stages: [
      {
        type: "ask", area: "requirements", title: "Clarify", minutes: 4, max: 6,
        prompt: "Design a leaderboard for a popular mobile game.",
        text: "Ask what you need to know.",
        topics: [
          { label: "number of players", key: true, words: ["how many", "players", "users", "scale", "people", "daily"], a: "10 million players, about 1 million play each day." },
          { label: "how often scores arrive", key: true, words: ["how often", "scores", "score", "submit", "games", "update", "per day"], a: "After every game. Players play about 10 games a day, and evenings are 5× busier." },
          { label: "what the leaderboard shows", key: true, words: ["show", "top", "rank", "ranking", "friends", "global", "position", "display"], a: "The global top 100, plus your own rank." },
          { label: "how fresh it must be", key: true, words: ["real time", "real-time", "fresh", "live", "instantly", "delay", "up to date", "seconds"], a: "The top 100 can be a few seconds old. Your own new score should show up right away." },
          { label: "cheating", words: ["cheat", "cheating", "fake", "hack"], a: "Good thought! Assume the game's servers verify every score." },
          { label: "countries", words: ["country", "countries", "region", "regional"], a: "Just one global leaderboard for now." }
        ],
        summary: "1 million daily players, about 10 games each, evenings 5× busier, show the top 100 (a few seconds old is fine) and your own rank."
      },
      {
        type: "estimate", area: "estimation", title: "Estimate", minutes: 4,
        text: "A day has about 100,000 seconds.",
        questions: [
          { q: "Scores submitted per second, on average?", unit: "per second", answer: 100, why: "1,000,000 players × 10 games = 10,000,000 a day ÷ 100,000 = 100 a second." },
          { q: "Scores per second at the evening peak (5×)?", unit: "per second", answer: 500, why: "100 × 5 = 500 a second. Design for the peak." }
        ]
      },
      {
        type: "build", area: "design", title: "Design it", minutes: 8,
        level: {
          title: "Mock: Game leaderboard",
          brief: `Rehearsal traffic: 🟡 scores submitted <b>250/s</b>, 🔵 people viewing the top 100 <b>1,500/s</b>.
                  <br>Everyone looks at the SAME top 100. Database 300/s.`,
          nodes: [
            { id: "p1", type: "phone", x: 110, y: 160, label: "Finishing games", fixed: true, pinned: true },
            { id: "p2", type: "phone", x: 110, y: 410, label: "Checking the leaderboard", fixed: true, pinned: true }
          ],
          edges: [],
          traffic: [
            { client: "p1", kind: "score", rate: 250 },
            { client: "p2", kind: "board", rate: 1500 }
          ],
          tools: ["lb", "server", "database", "nosql", "cache", "replica", "queue", "worker"],
          lockedUntilRun: [],
          goals: [
            { metric: "errorRate", max: 0.02, label: "98% of requests succeed" },
            { metric: "avgLatency", max: 100, label: "Average response under 100 ms" }
          ],
          budget: 110,
          bonus: [{ metric: "crashes", max: 0, label: "Nothing crashes" }],
          meters: ["errors", "latency", "cost"],
          coach: [{ ready: true, text: "🎤 Everyone reads the same top 100. What's the cheapest way to answer the same question 1,500 times a second?" }],
          hints: [
            "Phones ➜ Load balancer ➜ 2 servers ➜ Cache ➜ Database.",
            "The top 100 is the same for everyone: a cache answers almost all of those views."
          ]
        }
      },
      {
        type: "followups", area: "deepdive", title: "Follow-ups", minutes: 5, count: 2,
        text: "The interviewer pushes on your design.",
        extra: [{
          ask: "How would you find one player's exact rank among 10 million quickly?",
          groups: [
            { label: "keep scores sorted (sorted set / index / tree)", words: ["sorted", "sort", "order", "ordered", "index", "tree", "sorted set", "redis", "skip list"] },
            { label: "count how many are above them (or estimate with buckets)", words: ["count", "above", "higher", "position", "bucket", "buckets", "approximate", "estimate", "range"] }
          ],
          model: "keep scores in a sorted structure (like an in-memory sorted set or an indexed column), so a player's rank is 'how many scores are higher', which it can answer quickly. For huge boards, approximate ranks with score buckets."
        }]
      },
      {
        type: "interview", area: "tradeoffs", title: "Requirement change", minutes: 4,
        text: "📢 New requirement from the product team.",
        questions: [{
          ask: "Now we also want a separate leaderboard for each country (about 200). What changes?",
          groups: [
            { label: "a separate list (key) per country", words: ["per country", "each country", "separate", "key", "keys", "country", "partition", "own list", "200"] },
            { label: "each score updates two boards (global + country); cache both", words: ["two", "both", "global", "also", "cache", "update", "write", "twice"] }
          ],
          model: "keep one sorted list per country next to the global one. Each new score updates two lists (global and the player's country), and each country's top 100 is cached the same way."
        }]
      }
    ]
  },

  // ========================================================== 6.3
  "6.3": {
    mock: true, world: 6, num: "6.3", icon: "🍔", track: "Mid track", title: "Mock: Food delivery app",
    concept: "mock-interview", difficulty: 1480,
    intro: `Mid track. 🎤 The prompt is deliberately <b>vague</b>. Candidates who start drawing before asking lose points.
            <br><br><span class="muted">About 30 minutes.</span>`,
    stages: [
      {
        type: "ask", area: "requirements", title: "Clarify", minutes: 5, max: 7,
        prompt: "Design something for food delivery.",
        text: "That's all you get. Find out what to build.",
        topics: [
          { label: "who uses it", key: true, words: ["who", "customers", "restaurants", "riders", "drivers", "users", "apps", "sides"], a: "Three apps: customers order, restaurants accept and cook, riders deliver." },
          { label: "scale", key: true, words: ["how many", "scale", "orders", "per day", "traffic", "cities", "volume", "size"], a: "5 million orders a day in 50 cities. Dinner time is 5× the average." },
          { label: "core features", key: true, words: ["feature", "features", "core", "main", "mvp", "must", "focus", "scope", "what should"], a: "Browse restaurants and menus, order and pay, then track the rider live." },
          { label: "live tracking", key: true, words: ["track", "tracking", "location", "gps", "map", "live", "where"], a: "Riders send their location every 5 seconds while delivering. Up to 100,000 riders at peak." },
          { label: "payments", key: true, words: ["pay", "payment", "payments", "money", "card", "charge"], a: "Card payments. Never charge anyone twice." },
          { label: "reviews", words: ["review", "reviews", "rating", "ratings", "stars"], a: "Nice, but out of scope for today." },
          { label: "photos", words: ["photo", "photos", "pictures", "images"], a: "Menus have photos. They're static files." }
        ],
        summary: "Three apps (customer, restaurant, rider). 5 million orders a day in 50 cities, dinner 5×. Core: browse menus, order and pay (no double charges), live rider tracking (every 5 s, 100,000 riders)."
      },
      {
        type: "estimate", area: "estimation", title: "Estimate", minutes: 5,
        text: "Round numbers. A day ≈ 100,000 seconds.",
        questions: [
          { q: "Orders per second, on average?", unit: "per second", answer: 50, why: "5,000,000 ÷ 100,000 = 50 a second." },
          { q: "Orders per second at dinner (5×)?", unit: "per second", answer: 250, why: "50 × 5 = 250 a second." },
          { q: "Rider location updates per second at peak?", unit: "per second", answer: 20000, why: "100,000 riders ÷ 5 seconds = 20,000 updates a second. Shard that data!" }
        ]
      },
      {
        type: "build", area: "design", title: "Design it", minutes: 10,
        level: {
          title: "Mock: Food delivery",
          brief: `Rehearsal (scaled down): 🔵 browsing menus <b>1,500/s</b>, 🟡 paying for orders <b>60/s</b> (shaky phone signal), 🟣 rider locations <b>600/s</b>.
                  <br>🍽️ At 8 seconds dinner starts: browsing and orders ×2.5. Database 300/s, shards 300/s.`,
          flaky: 0.05,
          nodes: [
            { id: "p1", type: "phone", x: 110, y: 100, label: "Browsing menus", fixed: true, pinned: true },
            { id: "p2", type: "phone", x: 110, y: 270, label: "Ordering", fixed: true, pinned: true },
            { id: "p3", type: "phone", x: 110, y: 440, label: "Riders", fixed: true, pinned: true }
          ],
          edges: [],
          traffic: [
            { client: "p1", kind: "menus", rate: 1500 },
            { client: "p2", kind: "cart", rate: 60 },
            { client: "p3", kind: "gps", rate: 600 }
          ],
          spikes: [{ from: 8, to: 14, mult: 2.5, kinds: ["menus", "cart"], text: "🍽️ Dinner time! Browsing and orders ×2.5" }],
          tools: ["lb", "server", "cache", "database", "replica", "nosql", "router", "shard", "hashring", "idem", "timeout", "queue", "worker", "cdn", "objectstore"],
          lockedUntilRun: [],
          goals: [
            { metric: "errorRate", max: 0.02, label: "98% of requests succeed" },
            { metric: "avgLatency", max: 150, label: "Average response under 150 ms" },
            { metric: "duplicates", max: 0, label: "Nobody is charged twice" }
          ],
          budget: 280,
          bonus: [{ metric: "crashes", max: 0, label: "Nothing crashes" }],
          meters: ["errors", "latency", "duplicates", "cost"],
          coach: [{ ready: true, text: "🎤 Three very different kinds of traffic. Give each the right home." }],
          hints: [
            "Menus: Load balancer ➜ 3 servers ➜ Cache ➜ Database (+ a Read copy).",
            "Rider locations: servers ➜ Shard router ➜ 3 shards. Payments: 🔑 on every server."
          ]
        }
      },
      {
        type: "followups", area: "deepdive", title: "Follow-ups", minutes: 6, count: 2,
        text: "The interviewer digs into your design.",
        extra: [{
          ask: "How do you pick which rider gets an order?",
          groups: [
            { label: "find nearby free riders (map cells / location)", words: ["near", "nearby", "closest", "distance", "location", "cell", "cells", "grid", "area", "free", "available"] },
            { label: "matching in the background, reserving the rider so they don't get two orders", words: ["queue", "match", "matching", "reserve", "lock", "assign", "accept", "one order", "score", "background"] }
          ],
          model: "look up free riders in the restaurant's map cell and the cells around it, score them (distance, how soon the food is ready), and reserve the best one in one step so no rider gets two orders at once. Matching runs in the background from a queue."
        }]
      },
      {
        type: "interview", area: "tradeoffs", title: "Requirement change", minutes: 5,
        text: "📢 Halfway through, the interviewer moves the goalposts.",
        questions: [{
          ask: "New requirement: we launch in 5 more countries next month. What changes in your design?",
          groups: [
            { label: "servers/data in regions close to each country", words: ["region", "regions", "data centre", "data center", "close", "closer", "local", "each country", "cdn", "multi-region"] },
            { label: "per-country rules: data laws, currency, language, payments", words: ["law", "laws", "rules", "currency", "currencies", "language", "languages", "tax", "payment provider", "privacy", "gdpr", "data must"] }
          ],
          model: "run in a region near each new country (servers, databases and CDN), keep each country's data where its laws require, and add per-country currencies, languages, taxes and local payment providers. Cities stay independent, which makes this easier."
        }]
      }
    ]
  },

  // ========================================================== 6.4
  "6.4": {
    mock: true, world: 6, num: "6.4", icon: "🏨", track: "Mid track", title: "Mock: Hotel booking",
    concept: "mock-interview", difficulty: 1500,
    intro: `Mid track. 🎤 A classic interview question with one big trap. Find it with your questions.
            <br><br><span class="muted">About 30 minutes.</span>`,
    stages: [
      {
        type: "ask", area: "requirements", title: "Clarify", minutes: 5, max: 7,
        prompt: "Design a hotel booking website.",
        text: "Ask what you need to know.",
        topics: [
          { label: "scale", key: true, words: ["how many", "scale", "hotels", "users", "bookings", "per day", "traffic"], a: "500,000 hotels. 1 million bookings a day, and about 100 searches for every booking." },
          { label: "search", key: true, words: ["search", "find", "filter", "dates", "city", "browse", "look for"], a: "Search by city and dates is by far the busiest thing." },
          { label: "double booking", key: true, words: ["double", "same room", "twice", "overbook", "two people", "conflict", "last room"], a: "Never! A room can only be booked once per night." },
          { label: "how fresh availability must be", key: true, words: ["availability", "available", "accurate", "fresh", "stale", "up to date", "real time", "cache"], a: "Search results can be a minute old, but the final booking check must be exact." },
          { label: "payments", key: true, words: ["pay", "payment", "money", "card", "charge"], a: "Pay when booking. Never charge twice." },
          { label: "reviews", words: ["review", "reviews", "rating"], a: "Out of scope today." }
        ],
        summary: "500,000 hotels, 1 million bookings a day, 100 searches per booking. Search can be a minute stale; the booking itself must be exact, never double-booked, never double-charged."
      },
      {
        type: "estimate", area: "estimation", title: "Estimate", minutes: 5,
        text: "A day ≈ 100,000 seconds.",
        questions: [
          { q: "Bookings per second, on average?", unit: "per second", answer: 10, why: "1,000,000 ÷ 100,000 = 10 a second. Writes are small." },
          { q: "Searches per second, on average?", unit: "per second", answer: 1000, why: "100 × 10 = 1,000 a second. Reads dominate: cache them." }
        ]
      },
      {
        type: "build", area: "design", title: "Design it", minutes: 10,
        level: {
          title: "Mock: Hotel booking",
          brief: `Rehearsal: 🔵 searches by city and dates <b>900/s</b>, 🟡 bookings with payment <b>20/s</b> (shaky signal).
                  <br>🎄 At 8 seconds holiday season starts: everything ×2. Searches need an index. Database 300/s.`,
          flaky: 0.05,
          nodes: [
            { id: "p1", type: "phone", x: 110, y: 160, label: "Searching hotels", fixed: true, pinned: true },
            { id: "p2", type: "phone", x: 110, y: 410, label: "Booking rooms", fixed: true, pinned: true }
          ],
          edges: [],
          traffic: [
            { client: "p1", kind: "hsearch", rate: 900 },
            { client: "p2", kind: "cart", rate: 20 }
          ],
          spikes: [{ from: 8, to: 14, mult: 2, text: "🎄 Holiday season! Everything ×2" }],
          tools: ["lb", "server", "cache", "database", "replica", "index", "sync", "idem", "timeout", "nosql"],
          lockedUntilRun: [],
          goals: [
            { metric: "errorRate", max: 0.02, label: "98% of requests succeed" },
            { metric: "avgLatency", max: 150, label: "Average response under 150 ms" },
            { metric: "duplicates", max: 0, label: "Nobody is charged twice" }
          ],
          budget: 140,
          bonus: [{ metric: "crashes", max: 0, label: "Nothing crashes" }],
          meters: ["errors", "latency", "duplicates", "cost"],
          coach: [{ ready: true, text: "🎤 Searches can be a minute old. Bookings must be exact. Design for both." }],
          hints: [
            "Searches: Load balancer ➜ 2 servers ➜ Cache ➜ Database with a 📇 Index.",
            "Bookings are money: a SQL Database, and 🔑 on every server."
          ]
        }
      },
      {
        type: "followups", area: "deepdive", title: "Follow-ups", minutes: 6, count: 2,
        text: "The interviewer digs in.",
        extra: [{
          ask: "Two people try to book the last room for the same night at the same second. What happens?",
          groups: [
            { label: "a transaction / lock / unique rule in the database", words: ["transaction", "lock", "atomic", "unique", "constraint", "database", "one place", "row"] },
            { label: "one booking wins, the other is told it's gone", words: ["one wins", "first", "other", "second", "sorry", "fails", "no longer", "gone", "rejected", "only one", "told"] }
          ],
          model: "the booking runs as a database transaction that checks the room is still free and reserves it in one step (or relies on a unique rule for room + night). The first one wins; the second gets 'sorry, just booked' and sees other rooms."
        }]
      },
      {
        type: "interview", area: "tradeoffs", title: "Requirement change", minutes: 5,
        text: "📢 The business team has a new wish.",
        questions: [{
          ask: "They want 'Only 1 room left!' to be exactly right in search results, live. What would you change, and what does it cost you?",
          groups: [
            { label: "less caching: shorter expiry, invalidate on booking, or read live counts", words: ["shorter", "ttl", "expire", "invalidate", "update the cache", "live", "main database", "primary", "no cache", "less cache", "fresh", "sync"] },
            { label: "the cost: more database load, slower or more expensive", words: ["load", "slower", "slow", "cost", "costs", "expensive", "more traffic", "pressure", "trade", "trade-off", "scale"] }
          ],
          model: "update or invalidate the cached availability whenever a booking happens (or show exact counts only for nearly-full hotels). The trade-off: more database work and cost for fresher numbers. Many sites accept slight staleness and re-check at checkout."
        }]
      }
    ]
  },

  // ========================================================== 6.5
  "6.5": {
    mock: true, world: 6, num: "6.5", icon: "⚽", track: "Senior track", title: "Mock: Live scores for the final",
    concept: "mock-interview", difficulty: 1560,
    intro: `Senior track. 🎤 Global scale, a brutal spike, and a cost question. Senior candidates are expected to drive the conversation.
            <br><br><span class="muted">About 35 minutes.</span>`,
    stages: [
      {
        type: "ask", area: "requirements", title: "Clarify", minutes: 5, max: 7,
        prompt: "Design an app that shows live scores for the biggest football final of the year.",
        text: "You're senior: find the scale, the freshness, and the shape of the traffic.",
        topics: [
          { label: "number of fans", key: true, words: ["how many", "users", "fans", "viewers", "scale", "people"], a: "About 200 million fans during the final." },
          { label: "how fresh scores must be", key: true, words: ["fast", "fresh", "delay", "latency", "seconds", "real time", "real-time", "live", "instantly"], a: "A goal must show up within about 2 seconds." },
          { label: "where fans are", key: true, words: ["where", "countries", "global", "world", "regions", "location", "international"], a: "All over the world, mostly Europe, South America and Asia." },
          { label: "who writes data", key: true, words: ["write", "writes", "update", "updates", "who updates", "source", "official", "how often"], a: "Only a few official scorers update the score. Everyone else just reads." },
          { label: "spikes", key: true, words: ["spike", "spikes", "peak", "goal", "moment", "burst", "surge"], a: "When a goal is scored, everyone refreshes at once: about 5× for a few seconds." },
          { label: "cost", words: ["cost", "budget", "cheap", "money", "expensive"], a: "Keep it reasonable: this runs for one evening." }
        ],
        summary: "200 million fans worldwide, almost all reads, a few official writers, goals visible within 2 seconds, 5× spikes at every goal, cost matters."
      },
      {
        type: "estimate", area: "estimation", title: "Estimate", minutes: 5,
        text: "Senior interviewers expect quick, confident rounding.",
        questions: [
          { q: "If all 200 million fans refresh every 10 seconds, how many requests per second?", unit: "per second", answer: 20000000, why: "200,000,000 ÷ 10 = 20 million a second. Your servers can't answer that: CDNs or pushed updates must." },
          { q: "If instead each connection server holds 1 million open connections, how many servers to push to everyone?", unit: "servers", answer: 200, why: "200,000,000 ÷ 1,000,000 = 200 servers." }
        ]
      },
      {
        type: "build", area: "design", title: "Design it", minutes: 10,
        level: {
          title: "Mock: Live scores",
          brief: `Rehearsal: 🟢 fans checking the score in Europe, South America and Asia, <b>400/s each</b>. 🟡 The official scorer updates the score <b>2/s</b>.
                  <br>⚽ At 8 seconds: GOAL! Score checks ×5 for 3 seconds. A CDN can cache the score page for about a second.`,
          msPerPx: 0.3,
          regions: [
            { x: 10, w: 310, label: "EUROPE", color: "rgba(56,189,248,.06)", stroke: "rgba(56,189,248,.35)" },
            { x: 345, w: 310, label: "SOUTH AMERICA", color: "rgba(52,211,153,.06)", stroke: "rgba(52,211,153,.35)" },
            { x: 680, w: 310, label: "ASIA", color: "rgba(251,191,36,.06)", stroke: "rgba(251,191,36,.35)" }
          ],
          nodes: [
            { id: "pEU", type: "phone", x: 110, y: 110, label: "Fans in Europe", fixed: true, pinned: true },
            { id: "pSA", type: "phone", x: 500, y: 110, label: "Fans in South America", fixed: true, pinned: true },
            { id: "pAS", type: "phone", x: 860, y: 110, label: "Fans in Asia", fixed: true, pinned: true },
            { id: "pW", type: "phone", x: 110, y: 470, label: "Official scorer", fixed: true, pinned: true }
          ],
          edges: [],
          traffic: [
            { client: "pEU", kind: "live", rate: 400 },
            { client: "pSA", kind: "live", rate: 400 },
            { client: "pAS", kind: "live", rate: 400 },
            { client: "pW", kind: "goal", rate: 2 }
          ],
          spikes: [{ from: 8, to: 11, mult: 5, kinds: ["live"], text: "⚽ GOOOAL! Everyone refreshes at once" }],
          tools: ["lb", "server", "cache", "database", "replica", "cdn", "queue", "worker"],
          lockedUntilRun: [],
          goals: [
            { metric: "errorRate", max: 0.02, label: "98% of requests succeed" },
            { metric: "avgLatency", max: 250, label: "Average response under 250 ms" }
          ],
          budget: 130,
          bonus: [{ metric: "maxClientLatency", max: 400, label: "Every region averages under 400 ms" }],
          meters: ["errors", "latency", "cost"],
          coach: [{ ready: true, text: "🎤 Fans everywhere, one tiny piece of data, huge spikes. Where should the answers come from?" }],
          hints: [
            "Each fan group ➜ a CDN in its region ➜ the server (the CDN asks the server when its copy is older than a second).",
            "Server ➜ Cache ➜ Database for the few requests that get through.",
            "For the bonus: put the server where it is closest to ALL the CDNs, so no region waits too long."
          ]
        }
      },
      {
        type: "followups", area: "deepdive", title: "Follow-ups", minutes: 6, count: 2,
        text: "Senior follow-ups go deeper.",
        extra: [{
          ask: "Why can caching the score for even 1 second at the CDN protect your servers so much?",
          groups: [
            { label: "millions of requests become one per second per CDN location", words: ["one", "once", "per second", "fewer", "millions", "origin", "protect", "most", "only"] },
            { label: "1 second old is still inside the 2-second freshness goal", words: ["second", "fresh", "fine", "good enough", "acceptable", "2 seconds", "requirement", "goal", "nobody notices"] }
          ],
          model: "each CDN location asks the servers at most once a second, no matter how many millions of fans ask it, so the servers see a tiny, steady load. A 1-second-old score still meets the 2-second requirement."
        }]
      },
      {
        type: "interview", area: "tradeoffs", title: "Requirement change + cost", minutes: 5,
        text: "📢 A senior-level twist.",
        questions: [
          {
            ask: "New requirement: also show a live text commentary feed, updated every few seconds, and keep costs low. What would you do?",
            groups: [
              { label: "push updates (WebSockets / publish-subscribe) or short CDN caching", words: ["push", "websocket", "websockets", "pub", "subscribe", "stream", "sse", "server-sent", "cdn", "cache"] },
              { label: "talks about cost: what's cheap, what isn't", words: ["cost", "cheap", "cheaper", "expensive", "money", "bandwidth", "save", "budget", "trade"] }
            ],
            model: "short-lived CDN caching is the cheapest way to serve the same commentary to millions. Pushing over open connections is fresher but needs hundreds of connection servers, so it costs more. A mix works: push for the score, CDN-cached commentary refreshed every few seconds."
          },
          {
            ask: "Polling every 10 seconds vs keeping 200 million connections open: which would you pick for the score itself?",
            groups: [
              { label: "picks one", words: ["poll", "polling", "push", "websocket", "connection", "connections", "open"] },
              { label: "explains the trade-off (freshness vs cost/complexity)", words: ["fresh", "fast", "delay", "cost", "cheap", "complex", "servers", "battery", "load", "trade", "because"] }
            ],
            model: "either can work if you justify it. Polling a CDN is simple and cheap but up to 10 seconds stale; open connections give instant goals but need ~200 connection servers. For a final where seconds matter, push for the score is worth it."
          }
        ]
      }
    ]
  },

  // ========================================================== 6.6
  "6.6": {
    mock: true, world: 6, num: "6.6", icon: "☁️", track: "Senior track", title: "Mock: File sync",
    concept: "mock-interview", difficulty: 1580,
    intro: `The final mock. 🎤 Big files, many devices, conflicts, and data laws.
            <br><br><span class="muted">Senior track. About 35 minutes.</span>`,
    stages: [
      {
        type: "ask", area: "requirements", title: "Clarify", minutes: 5, max: 7,
        prompt: "Design a service that keeps people's files in sync across all their devices.",
        text: "Drive the conversation.",
        topics: [
          { label: "scale", key: true, words: ["how many", "users", "scale", "storage", "how much", "data", "total"], a: "50 million users, about 10 GB each on average." },
          { label: "file sizes", key: true, words: ["size", "sizes", "big", "large", "small", "gb", "videos", "files like"], a: "Everything from tiny notes to 10 GB videos." },
          { label: "conflicts", key: true, words: ["conflict", "conflicts", "same file", "two devices", "offline", "both", "at once"], a: "Two devices may edit the same file while offline. Keep both versions and mark the conflict." },
          { label: "sync speed", key: true, words: ["fast", "quickly", "seconds", "real time", "real-time", "delay", "how soon"], a: "Changes should reach the user's other devices within a few seconds." },
          { label: "bandwidth", key: true, words: ["bandwidth", "whole file", "only changes", "chunk", "chunks", "upload everything", "delta", "parts"], a: "Great question: uploading only the changed parts of a file would save a LOT." },
          { label: "sharing", words: ["share", "sharing", "other people", "team"], a: "Sharing with others exists but is out of scope today." }
        ],
        summary: "50 million users × 10 GB, files from tiny to 10 GB, offline edits can conflict (keep both), sync within seconds, and sending only changed parts matters."
      },
      {
        type: "estimate", area: "estimation", title: "Estimate", minutes: 5,
        text: "Rough numbers. 1 PB = 1,000,000 GB.",
        questions: [
          { q: "Total storage for all users?", unit: "PB", answer: 500, why: "50,000,000 × 10 GB = 500,000,000 GB = 500 PB. Object storage, spread over many machines." },
          { q: "If each user changes 20 files a day, how many file changes per second?", unit: "per second", answer: 10000, why: "50,000,000 × 20 = 1,000,000,000 a day ÷ 100,000 = 10,000 a second." }
        ]
      },
      {
        type: "build", area: "design", title: "Design it", minutes: 10,
        level: {
          title: "Mock: File sync",
          brief: `Rehearsal: 🟢 uploading changed file pieces <b>300/s</b>, 🟡 saving file details (name, version) <b>150/s</b>, 🔵 devices asking 'what changed?' <b>800/s</b>, 🟡 telling other devices about changes <b>100/s</b> (slow job).
                  <br>Database 300/s, workers 60 jobs/s.`,
          nodes: [
            { id: "p1", type: "phone", x: 110, y: 160, label: "Laptops and phones", fixed: true, pinned: true },
            { id: "p2", type: "phone", x: 110, y: 410, label: "Devices waiting for changes", fixed: true, pinned: true }
          ],
          edges: [],
          traffic: [
            { client: "p1", kind: "chunk", rate: 300 },
            { client: "p1", kind: "meta", rate: 150 },
            { client: "p2", kind: "listsync", rate: 800 },
            { client: "p1", kind: "notify", rate: 100 }
          ],
          tools: ["lb", "server", "cache", "database", "replica", "nosql", "objectstore", "cdn", "queue", "worker"],
          lockedUntilRun: [],
          goals: [
            { metric: "errorRate", max: 0.02, label: "98% of requests succeed" },
            { metric: "avgLatency", max: 150, label: "Average response under 150 ms" },
            { metric: "backlog", max: 200, label: "Other devices hear about changes (under 200 waiting at the end)" }
          ],
          budget: 150,
          bonus: [{ metric: "crashes", max: 0, label: "Nothing crashes" }],
          meters: ["errors", "latency", "backlog", "cost"],
          coach: [{ ready: true, text: "🎤 File contents and file details are very different data. So is 'tell my other devices'." }],
          hints: [
            "File pieces ➜ Object storage. File details ➜ a SQL Database. 'What changed?' ➜ Cache ➜ Database.",
            "Telling other devices is slow background work: servers ➜ Queue ➜ 2 Workers."
          ]
        }
      },
      {
        type: "followups", area: "deepdive", title: "Follow-ups", minutes: 6, count: 2,
        text: "Senior follow-ups.",
        extra: [{
          ask: "How do you avoid re-uploading a whole 10 GB file when one small part changes?",
          groups: [
            { label: "split files into chunks/blocks", words: ["chunk", "chunks", "block", "blocks", "pieces", "parts", "split"] },
            { label: "fingerprint (hash) each chunk and upload only the changed ones", words: ["hash", "hashes", "checksum", "fingerprint", "only changed", "only the changed", "compare", "dedupe", "deduplicate", "already have"] }
          ],
          model: "split every file into chunks (say 4 MB), fingerprint each chunk with a hash, and upload only chunks the server doesn't already have. This also deduplicates identical chunks across users."
        }]
      },
      {
        type: "interview", area: "tradeoffs", title: "Requirement change + cost", minutes: 5,
        text: "📢 Legal has news.",
        questions: [
          {
            ask: "New requirement: files of users in Europe must be stored in Europe (data law). What changes?",
            groups: [
              { label: "storage (and database) in a European region", words: ["europe", "european", "eu", "region", "data centre", "data center", "local", "in europe"] },
              { label: "each user has a home region; route and copy only within it", words: ["home", "route", "routing", "assign", "only within", "don't copy", "not copy", "per user", "user's region", "tag", "keep"] }
            ],
            model: "give each user a home region. European users' files and details live in European storage and databases, requests are routed there, and copies (backups, CDN caching) stay inside Europe."
          },
          {
            ask: "Hot, recently used files and cold, untouched ones cost the same to store right now. How would you save money?",
            groups: [
              { label: "move rarely used files to cheaper 'cold' storage", words: ["cold", "archive", "cheaper", "cheap", "tier", "tiers", "glacier", "infrequent", "older", "rarely"] },
              { label: "explains the trade-off (slower to get back)", words: ["slower", "slow", "takes longer", "delay", "minutes", "hours", "trade", "fetch", "restore", "cost"] }
            ],
            model: "move files nobody has opened in months to cheaper cold storage tiers. Getting them back is slower, so keep recently used files in fast storage, and deduplicate chunks to store less overall."
          }
        ]
      }
    ]
  }
});
