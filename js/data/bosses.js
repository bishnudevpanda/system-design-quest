// ============================================================
// BOSSES: the mini interview at the end of each world.
// Each boss is a list of stages. Stage types:
//   order     = put steps in the right order
//   questions = pick the best clarifying questions
//   choice    = multiple-choice estimate questions
//   build     = a simulation level (uses the same format as levels.js)
//   interview = typed answers, checked against keyword groups
//   reveal    = compare with how it's commonly built
// ============================================================
window.SDQ = window.SDQ || {};

SDQ.BOSSES = {
  boss1: {
    world: 1, num: "Boss", title: "The packet's journey", concept: "internet-journey", difficulty: 1000,
    intro: `Your first mini interview! 🎤 The interviewer smiles and asks one of the most famous questions in tech:
            <br><br><b>"What happens when you type a web address into your phone and press Enter?"</b>
            <br><br>Use everything you learned in World 1.`,
    stages: [
      {
        type: "order", area: "design", title: "Put the journey in order",
        text: "Tap the steps in the order they happen. Tap a chosen step again to remove it.",
        steps: [
          "You type bakery.com and press Enter",
          "Your phone asks the phone book (DNS) for bakery.com's address",
          "DNS replies with the IP address, like 93.184.216.34",
          "Your phone sends a request to the server at that address",
          "The server reads the menu from the database",
          "The server sends the web page back as a response",
          "Your phone shows the page"
        ]
      },
      {
        type: "interview", area: "communication", title: "Explain it out loud",
        questions: [
          {
            ask: "Great. Now tell me in your own words, in 2 or 3 sentences: what happens when you type a web address?",
            groups: [
              { label: "DNS / looking up the address", words: ["dns", "phone book", "address", "ip", "look up", "lookup", "looks up"] },
              { label: "Request to the server", words: ["server", "request"] },
              { label: "Database / stored data", words: ["database", "data", "stored", "menu"] },
              { label: "Response coming back", words: ["response", "back", "reply", "replies", "returns", "sends", "page", "shows"] }
            ]
          },
          {
            ask: "Follow-up: a friend in another country says the site is slow for them. What's one likely reason?",
            groups: [
              { label: "Distance / latency", words: ["far", "distance", "away", "latency", "travel", "country", "close", "near", "location", "region"] }
            ]
          }
        ]
      }
    ]
  },
  boss2: {
    world: 2, num: "Boss", title: "Short links", concept: "url-shortener", difficulty: 1200,
    intro: `A real interview question, start to finish! 🎤 The interviewer leans back:
            <br><br><b>"Design a URL shortener. Something like SnipLink: you paste a long link and get a short one, like sdq.io/aZ3kP9q."</b>
            <br><br>That's all they say. In real interviews the question is vague <i>on purpose</i>. Let's go step by step: ask, estimate, build, explain.`,
    stages: [
      {
        type: "questions", area: "requirements", title: "Ask the right questions",
        text: "Before drawing anything, good candidates ask questions to pin down what to build. Which ones would you ask?",
        pick: 4,
        options: [
          { q: "How many new short links are created each day?", good: true, a: "About 1 million a day. That's roughly 12 per second, up to about 40 at busy times." },
          { q: "How often is each link opened?", good: true, a: "A lot! About 100 opens for every link created, so roughly 1,500 opens per second." },
          { q: "What matters most: speed, never losing a link, or cost?", good: true, a: "Opening a link must be fast and must always work. A broken short link on a poster can't be fixed." },
          { q: "Do links expire? How short should they be?", good: true, a: "Links should last for years. As short as possible: around 7 characters is fine." },
          { q: "What colour should the website be?", good: false, a: "That's a design question for the product team, not for the system." },
          { q: "Which programming language should I use?", good: false, a: "It doesn't change the design. Interviewers care about the parts and how they connect." },
          { q: "Should it have a dark mode?", good: false, a: "Nice feature, but it doesn't change the system design." }
        ],
        summary: "📝 <b>Requirements:</b> about 40 new links per second at peak, about 1,500 opens per second, opening must be fast and reliable, links last for years. Opens outnumber creates 100 to 1: this system is <b>read-heavy</b>."
      },
      {
        type: "choice", area: "estimation", title: "Napkin maths",
        text: "Quick, rough numbers help you choose the right parts. Nobody expects exact answers, just the right size.",
        questions: [
          {
            q: "Each link is opened about 100 times for every time one is created. What kind of system is this?",
            options: ["Read-heavy (mostly looking things up)", "Write-heavy (mostly saving new things)", "About equal"],
            answer: 0,
            why: "Reads outnumber writes 100 to 1. Read-heavy systems love caches."
          },
          {
            q: "Each saved link takes about 500 bytes. With 1 million new links a day, roughly how much storage do we need per year?",
            options: ["About 180 MB", "About 180 GB", "About 180 TB"],
            answer: 1,
            why: "1,000,000 × 500 bytes = 500 MB a day. × 365 days ≈ 180 GB a year. Big, but a single database can hold that."
          },
          {
            q: "Short codes use a-z, A-Z and 0-9: 62 possible characters. How many different 7-character codes is that?",
            options: ["About 62 thousand", "About 3.5 million", "About 3.5 trillion"],
            answer: 2,
            why: "62 × 62 × ... seven times ≈ 3.5 trillion. Enough for a million links a day for thousands of years."
          }
        ]
      },
      {
        type: "build", area: "design", title: "Build it",
        level: {
          title: "Short links: build it",
          brief: `Time to build <b>SnipLink</b>. Two kinds of traffic:
                  <br>🟡 <b>Creating</b> a short link (save it): about 30 per second.
                  <br>🔵 <b>Opening</b> a short link (look it up and redirect): about 1,500 per second.
                  <br><br>And at some point, one link is going to <b>go viral</b>... 🔥 Use everything you've learned.`,
          nodes: [
            { id: "p1", type: "phone", x: 140, y: 160, label: "Link openers", fixed: true, pinned: true },
            { id: "p2", type: "phone", x: 140, y: 410, label: "Link creators", fixed: true, pinned: true },
            { id: "s1", type: "server", x: 400, y: 285, fixed: true }
          ],
          edges: [{ from: "p1", to: "s1" }, { from: "p2", to: "s1" }],
          traffic: [
            { client: "p1", kind: "lookup", rate: 1500 },
            { client: "p2", kind: "create", rate: 30 },
            { client: "p1", kind: "lookupHot", rate: 1500, from: 12, to: 16 }
          ],
          events: [{ at: 12, type: "banner", text: "🔥 A celebrity shared a link! It's going viral" }],
          capacity: { server: 4000 },
          tools: ["database", "nosql", "cache", "index", "objectstore", "server"],
          lockedUntilRun: [],
          goals: [
            { metric: "errorRate", max: 0.01, label: "Links almost never break (99% work)" },
            { metric: "avgLatency", max: 100, label: "Opening a link takes under 100 ms on average" }
          ],
          budget: 75,
          bonus: [{ metric: "crashes", max: 0, label: "Nothing crashes when the link goes viral" }],
          meters: ["errors", "latency", "cost"],
          coach: [
            { ready: true, text: "🛠️ Every tool you've unlocked is in the toolbox. Think: where do links live? How do 1,500 opens a second stay fast?" }
          ],
          hints: [
            "Links must be saved somewhere permanent. Add a database and connect the server to it.",
            "1,500 opens per second is far too many for one database. Popular links can be remembered by a cache.",
            "Cache misses still look up the short code in the database. An index makes those lookups fast. Drop it onto the database.",
            "A simple short code ➜ long link lookup fits a document (NoSQL) database well, but SQL works too."
          ]
        }
      },
      {
        type: "interview", area: "tradeoffs", title: "Deep dive",
        questions: [
          {
            ask: "Nice design. How would you turn a long link into a short code?",
            groups: [
              { label: "a unique number (counter/ID) or a hash", words: ["hash", "counter", "id", "unique", "random", "number", "increment", "sequence"] },
              { label: "turning it into short characters (like base62)", words: ["base62", "base 62", "encode", "encoding", "characters", "letters", "digits", "convert", "alphabet"] }
            ],
            model: "give every new link a unique number from a counter, then write that number in base62 (a-z, A-Z, 0-9). Seven characters cover trillions of links."
          },
          {
            ask: "Opens outnumber creates 100 to 1. How does your design keep opening links fast?",
            groups: [
              { label: "a cache for popular links", words: ["cache", "memory", "copy", "popular", "hot", "remember"] },
              { label: "a fast lookup by short code (index / key-value)", words: ["index", "key", "lookup", "key-value", "fast", "quick", "sorted"] }
            ],
            model: "a cache answers most opens, especially viral links. Misses go to the database, where an index on the short code finds the link instantly."
          },
          {
            ask: "Last one. What goes wrong if two different long links get the same short code, and how do you stop it?",
            groups: [
              { label: "the problem: a collision sends people to the wrong page", words: ["collision", "collide", "wrong", "same", "clash", "duplicate", "overwrite", "conflict"] },
              { label: "the fix: a unique counter, or check before saving", words: ["unique", "counter", "check", "exists", "retry", "prevent", "lock"] }
            ],
            model: "that's a collision: someone clicks a link and lands on a stranger's page. Using a unique counter avoids it completely; with random codes or hashes, check the database and retry if the code is taken."
          }
        ]
      },
      {
        type: "reveal", area: "design", title: "The reveal",
        text: "Here's how URL shorteners are commonly built, simplified. Compare it with yours.",
        html: `<div class="flow">
          <span class="box">📱 Users</span> ➜ <span class="box">📖 DNS</span><br>
          ➜ <span class="box">🚦 Load balancer</span> <span class="tiny muted">(World 3)</span><br>
          ➜ <span class="box">🖥️🖥️🖥️ Many servers</span><br>
          ➜ <span class="box">⚡ Cache</span> <span class="tiny muted">hot links, most opens end here</span><br>
          ➜ <span class="box">📂 Key-value / document DB + 📇 index</span> <span class="tiny muted">short code ➜ long link</span><br>
          + <span class="box">🔢 ID generator</span> <span class="tiny muted">unique numbers, written in base62</span>
        </div>`,
        notes: "🌍 <b>Good to know:</b> opening a short link answers with an HTTP <b>redirect</b>. A <b>301</b> (permanent) lets browsers remember it, so fewer requests reach you. A <b>302</b> (temporary) sends every click through you, which lets you <b>count clicks</b>. That's a classic trade-off to mention in interviews. Load balancers and many servers come in World 3."
      }
    ]
  },
  "3.7": {
    mini: true, world: 3, num: "3.7", title: "Napkin maths", concept: "estimation", difficulty: 1200,
    intro: `Crumbs is launching an app in a new country. 🚀 Before buying anything, your boss asks: <b>"How many servers do we need?"</b>
            <br><br>Engineers answer with <b>back-of-the-envelope maths</b>: quick, rough numbers, rounded to make them easy. Let's do it, then build exactly what you planned.`,
    stages: [
      {
        type: "choice", area: "estimation", title: "Do the maths",
        text: "Round generously. The goal is the right size, not the exact number.",
        questions: [
          {
            q: "1 million people use the app each day. Each opens about 20 pages. How many page requests per day?",
            options: ["About 2 million", "About 20 million", "About 200 million"],
            answer: 1,
            why: "1,000,000 × 20 = 20,000,000 requests a day."
          },
          {
            q: "A day has 86,400 seconds. Round it up to 100,000 to keep things easy. What's the average number of requests per second?",
            options: ["About 20", "About 200", "About 2,000"],
            answer: 1,
            why: "20,000,000 ÷ 100,000 = 200 requests per second on average."
          },
          {
            q: "Traffic isn't flat: busy hours are often about 5× the average. What's the peak?",
            options: ["About 400 per second", "About 1,000 per second", "About 10,000 per second"],
            answer: 1,
            why: "200 × 5 = 1,000 requests per second at peak. Always design for the peak, not the average."
          },
          {
            q: "One server handles 400 requests per second. How many do you need for the peak, plus one spare in case a server breaks?",
            options: ["2 servers", "3 servers", "4 servers"],
            answer: 2,
            why: "1,000 ÷ 400 = 2.5, so 3 servers for the peak, plus 1 spare = 4. The spare is called N+1 redundancy."
          }
        ]
      },
      {
        type: "build", area: "design", title: "Build your plan",
        level: {
          title: "Napkin maths: build your plan",
          brief: `Peak traffic is here: <b>1,000 requests a second</b>. Each server handles <b>400</b>. And at some point, <b>one server will die</b>.
                  <br><br>Build what your maths said, within the budget.`,
          nodes: [
            { id: "p1", type: "phone", x: 140, y: 160, label: "App users", fixed: true, pinned: true },
            { id: "p2", type: "phone", x: 140, y: 410, label: "More app users", fixed: true, pinned: true }
          ],
          edges: [],
          traffic: [
            { client: "p1", kind: "page", rate: 500 },
            { client: "p2", kind: "page", rate: 500 }
          ],
          events: [{ at: 10, type: "kill", target: "*server", text: "💀 A server just died!" }],
          capacity: { server: 400 },
          tools: ["lb", "server"],
          lockedUntilRun: [],
          goals: [
            { metric: "errorRate", max: 0.01, label: "99% of requests succeed, even after a server dies" },
            { metric: "avgLatency", max: 150, label: "Average response under 150 ms" }
          ],
          budget: 100,
          bonus: [{ metric: "count:server", max: 4, label: "Use no more servers than you planned (4)" }],
          meters: ["errors", "latency", "cost"],
          coach: [
            { node: "lb", text: "Add a 🚦 <b>Load balancer</b> and connect both phones to it." },
            { edge: ["phone", "lb"], all: true, text: "Connect <b>both</b> phones to the load balancer." },
            { node: "server", text: "Add the servers from your plan, and connect the load balancer to each one." },
            { edge: ["lb", "server"], text: "Connect the load balancer to each server." },
            { ready: true, text: "Press <b>▶ Run</b> when your design matches your maths." }
          ],
          hints: [
            "Phones ➜ load balancer ➜ servers.",
            "1,000 a second ÷ 400 each = 2.5, so 3 servers. One will die, so add 1 spare: 4 servers."
          ]
        }
      }
    ]
  },

  boss3: {
    world: 3, num: "Boss", title: "Concert ticket rush", concept: "ticket-rush", difficulty: 1400,
    intro: `The biggest band in the world is playing one night only. 🎸 The interviewer grins:
            <br><br><b>"Design the ticket sale. 2 million fans. 50,000 tickets. The sale opens at 10:00 and sells out in about a minute."</b>
            <br><br>This is one of the hardest classic interview questions. You have every World 3 tool. Ask, estimate, build, defend.`,
    stages: [
      {
        type: "questions", area: "requirements", title: "Ask the right questions",
        text: "Pin down what matters before you design anything.",
        pick: 4,
        options: [
          { q: "How many fans, and how many tickets?", good: true, a: "About 2 million fans want 50,000 tickets. The sale opens at 10:00 sharp." },
          { q: "What must never happen?", good: true, a: "Selling the same seat twice, or selling more tickets than exist. That's a disaster." },
          { q: "Is it OK if fans wait in a line for a bit?", good: true, a: "Yes! A fair waiting line is fine. A crashed website is not." },
          { q: "Do we expect bots and scalpers?", good: true, a: "Absolutely. Bots will try to grab thousands of tickets to resell." },
          { q: "Should the page show photos of the band?", good: false, a: "Nice for marketing, but it doesn't change the system." },
          { q: "Which cloud company should we use?", good: false, a: "Doesn't matter for the design. Focus on the parts and how they connect." },
          { q: "Should tickets have a cool QR code design?", good: false, a: "Fun, but not a system design question." }
        ],
        summary: "📝 <b>Requirements:</b> a huge traffic spike at 10:00, never sell a seat twice, a fair waiting line is fine, block bots. Reading the page is far more common than buying."
      },
      {
        type: "choice", area: "estimation", title: "Napkin maths",
        text: "Rough numbers decide which tools you need.",
        questions: [
          {
            q: "2 million fans refresh the page about once every 10 seconds just before the sale. Roughly how many requests per second?",
            options: ["About 20,000", "About 200,000", "About 2 million"],
            answer: 1,
            why: "2,000,000 ÷ 10 seconds = 200,000 requests per second. Way too much for one server, or ten."
          },
          {
            q: "50,000 tickets sell in about a minute. Each sale is one database write. How many writes per second is that?",
            options: ["About 80", "About 830", "About 8,300"],
            answer: 1,
            why: "50,000 ÷ 60 seconds ≈ 830 writes per second, all fighting over the same seats."
          },
          {
            q: "Your database safely handles about 300 writes per second. What's the smartest move?",
            options: ["Buy the biggest database and hope", "Put buyers in a queue and let workers write at a safe pace", "Skip the database and keep tickets in server memory"],
            answer: 1,
            why: "A queue (a 'virtual waiting room') lets fans wait their turn while workers write at a speed the database can handle. Memory loses data, and hope is not a plan."
          }
        ]
      },
      {
        type: "build", area: "design", title: "Build it",
        level: {
          title: "Concert ticket rush: build it",
          brief: `Scaled-down rehearsal of the big night:
                  <br>🔵 Fans checking the concert page: <b>2,400/s</b>
                  <br>🟡 Fans buying tickets: <b>150/s</b>
                  <br>🔴 A scalper bot: <b>2,000/s</b>
                  <br><br>At 8 seconds the sale opens and everything surges. 🎟️ Servers handle 1,000/s each, the database 300/s, each worker 60 tickets/s.`,
          rateLimit: 10,
          nodes: [
            { id: "p1", type: "phone", x: 110, y: 120, label: "Fans browsing", users: 50000, fixed: true, pinned: true },
            { id: "p2", type: "phone", x: 110, y: 290, label: "Fans buying", users: 20000, fixed: true, pinned: true },
            { id: "b1", type: "bot", x: 110, y: 460, label: "Scalper bot", fixed: true, pinned: true }
          ],
          edges: [],
          traffic: [
            { client: "p1", kind: "browse", rate: 2400 },
            { client: "p2", kind: "buy", rate: 150 },
            { client: "b1", kind: "spam", rate: 2000 }
          ],
          spikes: [
            { from: 8, to: 14, mult: 1.5, kinds: ["browse"], text: "🎟️ 10:00 — THE SALE IS OPEN!" },
            { from: 8, to: 14, mult: 2, kinds: ["buy"] }
          ],
          capacity: { server: 1000 },
          tools: ["ratelimit", "lb", "server", "cache", "database", "queue", "worker", "replica", "upgrade"],
          lockedUntilRun: [],
          goals: [
            { metric: "errorRate", max: 0.02, label: "98% of fans' requests work" },
            { metric: "avgLatency", max: 150, label: "Average response under 150 ms" },
            { metric: "backlog", max: 1000, label: "The ticket line keeps moving (under 1,000 waiting at the end)" }
          ],
          budget: 220,
          bonus: [{ metric: "botBlockedPct", min: 95, label: "Block 95% of the scalper bot" }],
          meters: ["errors", "latency", "backlog", "bots", "cost"],
          coach: [
            { ready: true, text: "🛠️ Think in layers: who stops the bot? who spreads the traffic? who answers the same page for everyone? who keeps the database from drowning in purchases?" }
          ],
          hints: [
            "Start at the door: clients ➜ Rate limiter ➜ Load balancer ➜ several servers.",
            "Fans browsing 3,600/s at peak plus buyers: about 4 servers of 1,000/s, and 5 gives breathing room. Everyone reads the same concert page, so add a Cache (server ➜ cache ➜ database).",
            "Buying is a slow job: server ➜ Queue ➜ Workers ➜ Database. Workers write at a pace the database can handle (it also answers cache misses).",
            "About 3 workers: 180 tickets a second, plus a few cache misses, keeps the database under 300."
          ]
        }
      },
      {
        type: "interview", area: "tradeoffs", title: "Deep dive",
        questions: [
          {
            ask: "Two fans click 'buy' on the last seat at the same moment. How do you make sure only one gets it?",
            groups: [
              { label: "one source of truth that decides (database transaction or lock)", words: ["database", "transaction", "lock", "locks", "atomic", "single", "primary", "one place"] },
              { label: "check the seat is still free at the moment of saving", words: ["check", "free", "available", "sold", "reserve", "hold", "already", "taken"] }
            ],
            model: "the database is the single source of truth. A transaction checks the seat is still free and marks it sold in one step, so the second buyer is told it's gone."
          },
          {
            ask: "Why did you put purchases in a queue instead of writing straight to the database?",
            groups: [
              { label: "the database can only take so many writes", words: ["database", "overload", "protect", "pace", "limit", "writes", "crash", "drown", "safe"] },
              { label: "fans wait in a fair line instead of getting errors", words: ["fair", "line", "wait", "waiting", "order", "first", "turn", "queue", "room"] }
            ],
            model: "830 writes a second would crash a database that takes 300. The queue is a virtual waiting room: fans keep their place in line, and workers sell tickets at a safe pace."
          },
          {
            ask: "Scalpers use bots. How do you keep tickets for real fans?",
            groups: [
              { label: "rate limiting", words: ["rate", "limit", "limiter", "block", "throttle", "too many"] },
              { label: "proving you're human or limiting per account", words: ["captcha", "human", "login", "account", "verify", "per user", "per-user", "one ticket", "max", "maximum", "identity"] }
            ],
            model: "a rate limiter blocks anyone sending far more than a human could, plus checks like a captcha, logged-in accounts and a maximum of a few tickets per person."
          }
        ]
      },
      {
        type: "reveal", area: "design", title: "The reveal",
        text: "Here's how big ticket sales are commonly handled, simplified.",
        html: `<div class="flow">
          <span class="box">📱 Fans</span> ➜ <span class="box">🌐 CDN</span> <span class="tiny muted">the static concert page</span><br>
          ➜ <span class="box">🚧 Bot protection + rate limiter</span><br>
          ➜ <span class="box">⏳ Virtual waiting room (queue)</span> <span class="tiny muted">fans get a place in line</span><br>
          ➜ <span class="box">🚦 Load balancer</span> ➜ <span class="box">🖥️🖥️🖥️ Many servers</span><br>
          ➜ <span class="box">⚡ Cache</span> <span class="tiny muted">seat map, event info</span><br>
          ➜ <span class="box">👷 Workers</span> ➜ <span class="box">🗄️ Database with transactions</span> <span class="tiny muted">a seat is sold exactly once</span>
        </div>`,
        notes: "🌍 <b>Good to know:</b> many ticket sites let fans into the buying page in small batches from a waiting room, and <b>hold</b> a seat for a few minutes while you pay. If you don't pay in time, the hold expires and the seat goes back on sale. Mention holds and expiry in an interview for bonus points."
      }
    ]
  },
  boss4: {
    world: 4, num: "Boss", title: "Chaos day", concept: "chaos-day", difficulty: 1450,
    intro: `Your new team has a strange tradition. 🐒 Once a month they hold <b>Chaos day</b>: they <b>break their own system on purpose</b> to prove it survives.
            <br><br>The interviewer smiles: <b>"Design Chatter's feed and payments so that nothing we break today takes it down. We'll switch off servers, unplug the database, flood it with traffic and mess with the network."</b>
            <br><br>You have every World 4 tool. Five chaos tests are coming.`,
    stages: [
      {
        type: "questions", area: "requirements", title: "Ask the right questions",
        text: "Before you build, find out what you must survive.",
        pick: 4,
        options: [
          { q: "Which parts can fail?", good: true, a: "Anything: any server, the main database, the cache. Assume every part dies at some point." },
          { q: "How big can traffic spikes get?", good: true, a: "A celebrity post can double feed traffic in seconds." },
          { q: "What must never happen?", good: true, a: "Charging someone twice. And the app shouldn't go down for more than a moment." },
          { q: "Is the network reliable?", good: true, a: "No! Phones on trains lose answers all the time and retry." },
          { q: "What colour is the app's logo?", good: false, a: "Purple, but it doesn't change the system." },
          { q: "Which programming language should the servers use?", good: false, a: "Any. Language choice doesn't decide whether a design survives failures." },
          { q: "Can we just buy really reliable machines?", good: false, a: "Even the best machines fail. At this size, something breaks every day. Design for it." }
        ],
        summary: "📝 <b>Requirements:</b> survive any single part dying, a 2× traffic spike, and a flaky network. Never charge twice. Spot trouble fast."
      },
      {
        type: "choice", area: "estimation", title: "Failure maths",
        text: "How often do things really break? Rough numbers.",
        questions: [
          {
            q: "A server breaks about once every 3 years. You run 1,000 servers. Roughly how often does one break?",
            options: ["About once a year", "About once a day", "About once a minute"],
            answer: 1,
            why: "1,000 servers ÷ (3 × 365 days) ≈ 1 failure a day. At scale, failure is normal, not rare."
          },
          {
            q: "'99.9% uptime' (three nines) allows how much downtime in a year?",
            options: ["About 9 minutes", "About 9 hours", "About 9 days"],
            answer: 1,
            why: "0.1% of 8,760 hours ≈ 8.8 hours a year. 99.99% (four nines) is under an hour."
          },
          {
            q: "A request needs the server AND the database. Each is up 99% of the time. How often does the whole request path work?",
            options: ["About 99.99%", "About 99%", "About 98%"],
            answer: 2,
            why: "0.99 × 0.99 ≈ 0.98. Every part you depend on in a chain lowers the total, which is why spares matter."
          }
        ]
      },
      {
        type: "build", area: "design", title: "Survive Chaos day",
        level: {
          title: "Chaos day: build it",
          brief: `🔵 Scrolling the feed: <b>600/s</b> (doubles in a spike) &nbsp; 🟡 Payments from phones on trains: <b>80/s</b>
                  <br><br>Five chaos tests will hit you: a server switched off, the main database unplugged, a traffic spike, a network that loses answers, and the cache crashing.
                  <br>Servers handle 1,000/s each, the database 300/s. You can't see any loads until you add monitoring.`,
          hideStats: true,
          flaky: 0.1,
          nodes: [
            { id: "p1", type: "phone", x: 110, y: 170, label: "Scrolling the feed", fixed: true, pinned: true },
            { id: "p2", type: "phone", x: 110, y: 400, label: "Paying on the train", fixed: true, pinned: true }
          ],
          edges: [],
          traffic: [
            { client: "p1", kind: "feed", rate: 600 },
            { client: "p2", kind: "pay", rate: 80 }
          ],
          spikes: [{ from: 10, to: 14, mult: 2, kinds: ["feed"], text: "🐒 Chaos test 3: a celebrity posts! Feed traffic doubles" }],
          events: [
            { at: 0.5, type: "banner", what: "the network starts losing answers", text: "🐒 Chaos test 1: the network loses some answers all day long" },
            { at: 4, type: "kill", target: "*server", what: "a random server is switched off", text: "🐒 Chaos test 2: a random server is switched off!" },
            { at: 7, type: "kill", target: "*sql", what: "the main database is unplugged", text: "🐒 Chaos test 4: the main database is unplugged!" },
            { at: 15, type: "kill", target: "*cache", what: "a cache crashes", text: "🐒 Chaos test 5: a cache crashes!" }
          ],
          capacity: { server: 1000 },
          tools: ["lb", "server", "cache", "database", "standby", "replica", "idem", "timeout", "monitor"],
          lockedUntilRun: [],
          goals: [
            { metric: "errorRate", max: 0.03, label: "97% of requests succeed through all five tests" },
            { metric: "avgLatency", max: 150, label: "Average response under 150 ms" },
            { metric: "duplicates", max: 0, label: "Nobody is charged twice" },
            { metric: "count:monitor", min: 1, label: "Monitoring is on" }
          ],
          budget: 190,
          bonus: [{ metric: "crashes", max: 0, label: "Nothing crashes from overload" }],
          meters: ["errors", "latency", "duplicates", "cost"],
          coach: [
            { ready: true, text: "🛠️ For every part, ask: <b>what if this one dies?</b> Is there a spare? Will retries be safe? Will you <i>see</i> trouble?" }
          ],
          hints: [
            "Start with the door: phones ➜ Load balancer ➜ several servers. One server will be switched off, and the feed doubles. How many do you need left over?",
            "1,280 requests a second at the peak, 1,000 per server, and one server is gone: 3 servers. Every server gets 🔑 Idempotency keys for the payments.",
            "Feed reads repeat a lot: servers ➜ Cache ➜ Database. The cache will crash, so give every server TWO caches.",
            "Database ➜ 🛟 Standby for when it's unplugged. And don't forget 📈 Monitoring (no arrows needed)."
          ]
        }
      },
      {
        type: "interview", area: "tradeoffs", title: "Deep dive",
        questions: [
          {
            ask: "It's 3 a.m. and the main database dies. Walk me through what happens in your design.",
            groups: [
              { label: "a standby (replica) takes over: failover", words: ["standby", "failover", "fail over", "takes over", "take over", "backup", "spare", "replica", "copy", "promote", "promoted", "secondary"] },
              { label: "monitoring spots it and alerts someone", words: ["alert", "alerts", "monitor", "monitoring", "notify", "on call", "on-call", "page", "dashboard", "detect", "notice"] }
            ],
            model: "the standby database, which has been copying the main one all along, is promoted within seconds (failover). Monitoring fires an alert so the on-call engineer can replace the broken machine and set up a new standby."
          },
          {
            ask: "A payment request times out and the phone retries. How do you make sure the customer is only charged once?",
            groups: [
              { label: "a unique idempotency key per payment", words: ["key", "id", "unique", "idempotency", "idempotent", "token", "identifier"] },
              { label: "the server recognises a repeat and returns the first result", words: ["seen", "already", "before", "duplicate", "repeat", "same", "once", "ignore", "previous", "original", "store", "check"] }
            ],
            model: "the phone sends a unique idempotency key with each payment. The server stores the key with the result; if the same key arrives again, it returns the stored result instead of charging again."
          },
          {
            ask: "Why does your design have more servers and caches than it needs on a normal day?",
            groups: [
              { label: "spares so one failure doesn't take things down", words: ["spare", "spares", "fail", "fails", "dies", "die", "break", "redundancy", "redundant", "backup", "single point", "survive"] },
              { label: "headroom for traffic spikes", words: ["spike", "spikes", "peak", "busy", "headroom", "more traffic", "double", "surge", "load", "capacity"] }
            ],
            model: "N+1: there's always one spare, so a dead server or cache doesn't overload the rest, and there's headroom for spikes like a celebrity post. Spare capacity costs a bit; downtime costs far more."
          }
        ]
      },
      {
        type: "reveal", area: "design", title: "The reveal",
        text: "Here's how resilient systems are commonly built, simplified.",
        html: `<div class="flow">
          <span class="box">📱 Phones</span> <span class="tiny muted">short timeouts, safe retries with 🔑 keys</span><br>
          ➜ <span class="box">🚦 Load balancer</span> <span class="tiny muted">health checks skip dead servers</span><br>
          ➜ <span class="box">🖥️🖥️🖥️ Servers (N+1)</span> <span class="tiny muted">spread over separate zones</span><br>
          ➜ <span class="box">⚡⚡ Cache cluster</span><br>
          ➜ <span class="box">🗄️ Primary DB</span> 🔁 <span class="box">🛟 Standby DB</span> <span class="tiny muted">automatic failover</span><br>
          <span class="box">📈 Metrics · 📜 Logs · 🚨 Alerts</span> <span class="tiny muted">watching everything</span>
        </div>`,
        notes: "🌍 <b>Good to know:</b> chaos engineering was made famous by a streaming company that built a tool to randomly switch off its own servers during office hours. Many teams also run <b>game days</b>: planned drills where they cause an outage and practise fixing it. Mention 'designing for failure' and N+1 in an interview."
      }
    ]
  }
};
