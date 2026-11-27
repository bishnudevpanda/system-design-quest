// ============================================================
// WORLD 5: REAL-WORLD BOSSES
// Each boss is a generic version of a famous kind of app.
// Naming rule: generic names, no logos. Lesson text may say
// "inspired by ...". Same stage types as bosses.js.
// Sources are web searches (they never break) or official docs.
// ============================================================
window.SDQ = window.SDQ || {};
SDQ.BOSSES = SDQ.BOSSES || {};

Object.assign(SDQ.BOSSES, {

  // ========================================================== 5.1
  "5.1": {
    world: 5, num: "5.1", icon: "📸", title: "PhotoGram", concept: "rw-photogram", difficulty: 1450,
    intro: `<b>PhotoGram</b> is a photo-sharing app (inspired by Instagram). 📸 People post photos, follow friends and scroll a feed.
            <br><br>The interviewer: <b>"Design PhotoGram. Oh, and a pop star with 200 million followers is about to post."</b>`,
    stages: [
      {
        type: "questions", area: "requirements", title: "Ask the right questions",
        text: "The brief is vague on purpose. Pin it down.",
        pick: 4,
        options: [
          { q: "How many people use it each day?", good: true, a: "About 500 million a day." },
          { q: "Do people mostly scroll, or mostly post?", good: true, a: "Mostly scroll. For every photo posted, it's viewed hundreds of times." },
          { q: "How fast must the feed load?", good: true, a: "Instantly, under a quarter of a second. A slow feed and people leave." },
          { q: "Can a new post take a few seconds to appear in followers' feeds?", good: true, a: "Yes, a few seconds is fine. Nobody notices." },
          { q: "Which photo filters should we offer?", good: false, a: "Fun, but it doesn't change the system." },
          { q: "Should the logo be a camera?", good: false, a: "Not a system design question." },
          { q: "Which phone brand do most users have?", good: false, a: "Doesn't matter. Every phone talks to the same servers." }
        ],
        summary: "📝 <b>Requirements:</b> huge, very read-heavy, feeds must be fast, photos are big files, and a new post may take a few seconds to reach followers."
      },
      {
        type: "choice", area: "estimation", title: "Napkin maths",
        text: "Round generously.",
        questions: [
          {
            q: "100 million photos are posted a day. Each is about 2 MB. How much new storage per day?",
            options: ["About 2 GB", "About 200 GB", "About 200 TB"],
            answer: 2,
            why: "100,000,000 × 2 MB = 200,000,000 MB = 200 TB a day. Way too much for a database: photos go to object storage."
          },
          {
            q: "Each photo is viewed about 100 times. Should a server send every view itself?",
            options: ["Yes, servers are fast", "No, a CDN should serve the photo files", "No, put photos in the cache"],
            answer: 1,
            why: "10 billion photo views a day is a job for a CDN: copies of the files close to the viewers. Servers only handle the feed list."
          },
          {
            q: "The pop star posts. Their post must be copied into 200 million followers' feeds. Should the phone wait for that?",
            options: ["Yes, so it's done properly", "No, drop the job in a queue and let workers do it", "No, just skip the copying"],
            answer: 1,
            why: "This copying is called fan-out. It's slow background work, so the server queues it and answers the poster right away."
          }
        ]
      },
      {
        type: "build", area: "design", title: "Build it",
        level: {
          title: "PhotoGram: build it",
          brief: `🔵 Scrolling feeds: <b>1,500/s</b> &nbsp; 🟢 Viewing photos: <b>1,500/s</b> &nbsp; 📤 Uploading photos: <b>40/s</b> &nbsp; 🟣 Sharing posts to followers: <b>30/s</b>
                  <br><br>⭐ At 8 seconds the pop star posts: photo views ×4, feed scrolling ×2, sharing ×4.
                  <br>Servers 2,000/s, database 300/s, workers 60 jobs/s.`,
          nodes: [
            { id: "p1", type: "phone", x: 110, y: 100, label: "Scrolling feeds", fixed: true, pinned: true },
            { id: "p2", type: "phone", x: 110, y: 240, label: "Viewing photos", fixed: true, pinned: true },
            { id: "p3", type: "phone", x: 110, y: 380, label: "Posting photos", fixed: true, pinned: true }
          ],
          edges: [],
          traffic: [
            { client: "p1", kind: "feed", rate: 1500 },
            { client: "p2", kind: "pic", rate: 1500 },
            { client: "p3", kind: "photo", rate: 40 },
            { client: "p3", kind: "share", rate: 30 }
          ],
          spikes: [
            { from: 8, to: 14, mult: 4, kinds: ["pic", "share"], text: "⭐ The pop star just posted! Views and sharing ×4" },
            { from: 8, to: 14, mult: 2, kinds: ["feed"] }
          ],
          tools: ["lb", "server", "cache", "database", "replica", "objectstore", "cdn", "queue", "worker"],
          lockedUntilRun: [],
          goals: [
            { metric: "errorRate", max: 0.02, label: "98% of requests succeed" },
            { metric: "avgLatency", max: 150, label: "Average response under 150 ms" },
            { metric: "backlog", max: 300, label: "Followers get the post soon (under 300 waiting at the end)" }
          ],
          budget: 210,
          bonus: [{ metric: "crashes", max: 0, label: "Nothing crashes" }],
          meters: ["errors", "latency", "backlog", "cost"],
          coach: [{ ready: true, text: "🛠️ Three different jobs: big photo files, a feed everyone reads, and slow copying to followers. Each needs its own tool." }],
          hints: [
            "Photo files: phones ➜ CDN ➜ Object storage. Photo uploads: server ➜ Object storage.",
            "Feeds: phones ➜ Load balancer ➜ servers ➜ Cache ➜ Database. At the peak there are 3,000 feed requests a second: 2 servers, plus 1 spare.",
            "Sharing: servers ➜ Queue ➜ 2 Workers ➜ Database. The database also gets cache misses, so give it a Read copy (database ➜ copy, cache ➜ copy)."
          ]
        }
      },
      {
        type: "interview", area: "tradeoffs", title: "Deep dive",
        questions: [
          {
            ask: "When someone posts, do you copy the post into every follower's feed right away (push), or build each feed when it's opened (pull)? What about the pop star?",
            groups: [
              { label: "push for normal users: feeds are ready to read", words: ["push", "precompute", "pre-compute", "copy", "write", "fan-out", "fanout", "fan out", "ready", "ahead"] },
              { label: "pull (or mix) for celebrities with huge follower counts", words: ["pull", "celebrity", "celebrities", "famous", "star", "millions", "hybrid", "mix", "on read", "when opened", "merge"] }
            ],
            model: "a hybrid. Normal users' posts are pushed into followers' feeds in the background. Celebrity posts are too big to push, so they're pulled in and merged when a follower opens their feed."
          },
          {
            ask: "Why not keep photos in the database?",
            groups: [
              { label: "photos are big files: object storage is cheap and made for them", words: ["big", "large", "size", "files", "object", "storage", "cheap", "bucket", "blob"] },
              { label: "a CDN serves them close to viewers", words: ["cdn", "close", "closer", "near", "edge", "copies", "fast", "faster"] }
            ],
            model: "photos are huge (200 TB a day). Object storage holds big files cheaply, the database keeps only small details like who posted what, and a CDN serves the files from near each viewer."
          }
        ]
      },
      {
        type: "reveal", area: "design", title: "The reveal",
        text: "A simplified version of how big photo apps are commonly built, based on public talks and engineering blogs.",
        html: `<div class="flow">
          <span class="box">📱 App</span> ➜ <span class="box">🌐 CDN</span> ➜ <span class="box">🪣 Photo storage</span><br>
          <span class="box">📱 App</span> ➜ <span class="box">🚦 Load balancers</span> ➜ <span class="box">🖥️🖥️🖥️ Web servers</span><br>
          ➜ <span class="box">⚡ Feed cache (precomputed feeds)</span> ➜ <span class="box">🗄️ Sharded database + copies</span><br>
          <span class="box">📬 Queue</span> ➜ <span class="box">👷 Fan-out workers</span> <span class="tiny muted">push posts into followers' feeds</span>
        </div>`,
        notes: "🌍 <b>Good to know:</b> big photo apps started with a surprisingly simple design (web servers, a SQL database with copies, a cache) and kept it, adding sharding and fan-out workers as they grew. Celebrities are handled differently: their posts are pulled in when you open your feed.",
        sources: [
          { label: "Instagram's engineering blog", search: "Instagram engineering blog scaling" },
          { label: "Feed fan-out: push vs pull (news feed design)", search: "news feed system design fan-out on write vs fan-out on read" }
        ]
      }
    ]
  },

  // ========================================================== 5.2
  "5.2": {
    world: 5, num: "5.2", icon: "🎬", title: "StreamBox", concept: "rw-streambox", difficulty: 1460,
    intro: `<b>StreamBox</b> is a video streaming service (inspired by Netflix). 🎬 Millions of people around the world watch shows every evening.
            <br><br>The interviewer: <b>"Design StreamBox. The final season of the world's most popular show drops at midnight, everywhere at once."</b>`,
    stages: [
      {
        type: "questions", area: "requirements", title: "Ask the right questions",
        text: "Find out what really matters for video.",
        pick: 4,
        options: [
          { q: "Where in the world are the viewers?", good: true, a: "Everywhere: America, Europe and Asia." },
          { q: "What matters most to viewers?", good: true, a: "The video starts fast and never stops to buffer." },
          { q: "How do new shows get into the system?", good: true, a: "Studios upload huge master files. We convert (encode) them into many sizes for phones, laptops and TVs." },
          { q: "Do we know in advance when big releases happen?", good: true, a: "Yes! Releases are scheduled, so we can prepare." },
          { q: "What colour should the play button be?", good: false, a: "Red, probably. Doesn't change the system." },
          { q: "Should users be able to rate shows?", good: false, a: "Nice feature, but it's tiny compared to the video traffic." },
          { q: "Which TV brands are most popular?", good: false, a: "Doesn't matter: every device gets a video size made for it." }
        ],
        summary: "📝 <b>Requirements:</b> global viewers, fast start and no buffering, studios upload big files that must be encoded, and big releases are scheduled."
      },
      {
        type: "choice", area: "estimation", title: "Napkin maths",
        text: "Video is BIG. Feel the numbers.",
        questions: [
          {
            q: "An HD stream uses about 5 megabits per second. 10 million people watch at once. Roughly how much data per second?",
            options: ["About 50 gigabits/s", "About 50 terabits/s", "About 5 megabits/s"],
            answer: 1,
            why: "10,000,000 × 5 Mb/s = 50,000,000 Mb/s = 50 Tb/s. No single data centre can send that. It must come from many places near the viewers."
          },
          {
            q: "A show is released at midnight and everyone watches the same episode. Why is that GOOD news?",
            options: ["It isn't, it's a disaster", "Copies can be placed in CDNs before midnight", "Servers get a rest"],
            answer: 1,
            why: "Everyone wants the same file, and you know when. Put copies in every CDN location ahead of time (pre-positioning) and the rush is served from nearby."
          },
          {
            q: "Encoding one episode into all sizes takes a computer about an hour. Should the upload wait for it?",
            options: ["Yes", "No, queue it and let many workers encode in parallel"],
            answer: 1,
            why: "Encoding is slow background work: a queue plus many workers, often splitting the video into chunks and encoding them in parallel."
          }
        ]
      },
      {
        type: "build", area: "design", title: "Build it",
        level: {
          title: "StreamBox: build it",
          brief: `🟢 Viewers in America, Europe and Asia: <b>300 videos/s each</b> &nbsp; 🔵 Browsing the catalog: <b>600/s</b> &nbsp; 🟡 Studio uploads to encode: <b>30/s</b>
                  <br><br>🌙 At 8 seconds the final season drops: video views ×3 everywhere.
                  <br>The video library is in America. Each encoding worker handles 15 videos a second.`,
          msPerPx: 0.3,
          regions: [
            { x: 10, w: 420, label: "AMERICA", color: "rgba(56,189,248,.06)", stroke: "rgba(56,189,248,.35)" },
            { x: 445, w: 260, label: "EUROPE", color: "rgba(167,139,250,.06)", stroke: "rgba(167,139,250,.35)" },
            { x: 720, w: 270, label: "ASIA", color: "rgba(251,191,36,.06)", stroke: "rgba(251,191,36,.35)" }
          ],
          nodes: [
            { id: "pUS", type: "phone", x: 100, y: 110, label: "Viewers in America", fixed: true, pinned: true },
            { id: "pEU", type: "phone", x: 575, y: 110, label: "Viewers in Europe", fixed: true, pinned: true },
            { id: "pAS", type: "phone", x: 855, y: 110, label: "Viewers in Asia", fixed: true, pinned: true },
            { id: "pB", type: "phone", x: 100, y: 300, label: "Browsing the catalog", fixed: true, pinned: true },
            { id: "pS", type: "phone", x: 100, y: 480, label: "Studio uploads", fixed: true, pinned: true },
            { id: "os1", type: "objectstore", x: 300, y: 110, label: "Video library", fixed: true, pinned: true }
          ],
          edges: [],
          traffic: [
            { client: "pUS", kind: "video", rate: 300 },
            { client: "pEU", kind: "video", rate: 300 },
            { client: "pAS", kind: "video", rate: 300 },
            { client: "pB", kind: "browse", rate: 600 },
            { client: "pS", kind: "encode", rate: 30 }
          ],
          spikes: [{ from: 8, to: 14, mult: 3, kinds: ["video"], text: "🌙 Midnight! The final season is out. Video views ×3" }],
          capacity: { worker: 15 },
          tools: ["lb", "server", "cache", "database", "objectstore", "cdn", "queue", "worker"],
          lockedUntilRun: [],
          goals: [
            { metric: "errorRate", max: 0.02, label: "98% of requests succeed" },
            { metric: "avgLatency", max: 250, label: "Average start time under 250 ms" },
            { metric: "backlog", max: 100, label: "New episodes get encoded (under 100 waiting at the end)" }
          ],
          budget: 150,
          bonus: [{ metric: "maxClientLatency", max: 350, label: "Every group of users averages under 350 ms (keep parts close together)" }],
          meters: ["errors", "latency", "backlog", "cost"],
          coach: [{ ready: true, text: "🛠️ Video is huge and viewers are everywhere. Where should the videos come from? And who does the slow encoding?" }],
          hints: [
            "Each group of viewers ➜ its own nearby CDN ➜ Video library. Three CDNs.",
            "Catalog browsing: Browsing ➜ Server ➜ Cache ➜ Database. Keep the server in America, close to the browsers.",
            "Studio uploads: Studio ➜ Server ➜ Queue ➜ 2 Workers (15 videos/s each, 30 arrive every second)."
          ]
        }
      },
      {
        type: "interview", area: "tradeoffs", title: "Deep dive",
        questions: [
          {
            ask: "A viewer in Asia presses play. Where does the video come from, and why?",
            groups: [
              { label: "a CDN server near them", words: ["cdn", "edge", "near", "nearby", "close", "closer", "local", "region", "asia"] },
              { label: "less distance means faster start and less buffering", words: ["fast", "faster", "latency", "distance", "buffer", "buffering", "quick", "delay", "far"] }
            ],
            model: "from a CDN box close to them, often inside their internet provider's building. Less distance means the video starts faster and doesn't buffer, and the main data centre isn't flooded."
          },
          {
            ask: "How would you prepare for the midnight release?",
            groups: [
              { label: "put copies in every CDN before it starts", words: ["copy", "copies", "pre", "before", "ahead", "advance", "warm", "push", "preload", "prefetch", "cdn"] },
              { label: "plan extra capacity / test it", words: ["capacity", "extra", "scale", "more servers", "test", "load test", "plan", "spare"] }
            ],
            model: "push the new episodes to every CDN location hours before midnight (pre-positioning), add extra capacity for the browse and login traffic, and load-test the whole thing beforehand."
          }
        ]
      },
      {
        type: "reveal", area: "design", title: "The reveal",
        text: "A simplified version of how big streaming services are commonly built.",
        html: `<div class="flow">
          <span class="box">🎞️ Studio master file</span> ➜ <span class="box">📬 Queue</span> ➜ <span class="box">👷👷👷 Encoders</span> <span class="tiny muted">many sizes, in chunks</span><br>
          ➜ <span class="box">🪣 Video storage</span> ➜ <span class="box">🌐🌐🌐 CDN boxes inside internet providers</span><br>
          <span class="box">📺 App</span> ➜ <span class="box">🚦 API servers</span> ➜ <span class="box">⚡ Cache</span> ➜ <span class="box">🗄️ Catalog + accounts</span><br>
          <span class="box">📺 App</span> ➜ <span class="box">🌐 nearest CDN box</span> <span class="tiny muted">the video itself</span>
        </div>`,
        notes: "🌍 <b>Good to know:</b> large streaming services run their own CDN, placing video boxes directly inside internet providers' buildings and filling them overnight with what people are likely to watch tomorrow. The app also switches video quality up and down as your connection changes (adaptive bitrate).",
        sources: [
          { label: "Netflix Open Connect (their own CDN)", search: "Netflix Open Connect how it works" },
          { label: "Netflix Tech Blog: video encoding", search: "Netflix tech blog video encoding pipeline" }
        ]
      }
    ]
  },

  // ========================================================== 5.3
  "5.3": {
    world: 5, num: "5.3", icon: "🛒", title: "QuickCart", concept: "rw-quickcart", difficulty: 1470,
    intro: `<b>QuickCart</b> delivers groceries in 10 minutes (inspired by Blinkit and other quick-commerce apps). 🛒 Small warehouses (dark stores) all over the city, riders on scooters.
            <br><br>The interviewer: <b>"Design QuickCart. At 8 PM everyone remembers they have nothing for dinner."</b>`,
    stages: [
      {
        type: "questions", area: "requirements", title: "Ask the right questions",
        text: "Groceries in 10 minutes. What must the system get right?",
        pick: 4,
        options: [
          { q: "What's the worst thing that can happen to a customer?", good: true, a: "Paying for milk that turns out to be sold out. Stock must be exact." },
          { q: "How often do riders send their location?", good: true, a: "Every few seconds, from thousands of riders. That's a LOT of small writes." },
          { q: "When is the busiest time?", good: true, a: "The 8 PM dinner rush. Orders jump to about 2.5× normal." },
          { q: "What if a phone loses signal while paying?", good: true, a: "It happens all the time on the move. Nobody may be charged twice." },
          { q: "Should we sell flowers too?", good: false, a: "Maybe one day. Doesn't change the system." },
          { q: "What colour are the delivery scooters?", good: false, a: "Yellow. Not a system question." },
          { q: "Can we show recipe ideas?", good: false, a: "Nice extra, not core to the design." }
        ],
        summary: "📝 <b>Requirements:</b> exact live stock, many tiny location updates from riders, a big 8 PM rush, and payments that are safe to retry."
      },
      {
        type: "choice", area: "estimation", title: "Napkin maths",
        text: "Rough numbers.",
        questions: [
          {
            q: "20,000 riders each send their location every 5 seconds. How many location updates per second?",
            options: ["About 400", "About 4,000", "About 40,000"],
            answer: 1,
            why: "20,000 ÷ 5 = 4,000 writes a second. One database can't take that: split location data into shards."
          },
          {
            q: "Can 'how many are in stock' be shown from a cache that is a few seconds old?",
            options: ["Yes, caches are always fine", "No, stock must be exact or people buy things that are gone"],
            answer: 1,
            why: "Live stock needs strong consistency: read it from the main database or from copies that are always up to date (sync copies)."
          },
          {
            q: "Normally 50 orders a second. The 8 PM rush is 2.5×. What do you design for?",
            options: ["50 a second", "125 a second", "500 a second"],
            answer: 1,
            why: "50 × 2.5 = 125. Always design for the peak."
          }
        ]
      },
      {
        type: "build", area: "design", title: "Build it",
        level: {
          title: "QuickCart: build it",
          brief: `🩷 Checking stock: <b>200/s</b> &nbsp; 🟡 Paying for orders: <b>50/s</b> (on a shaky mobile signal) &nbsp; 🟣 Riders sending location: <b>600/s</b>
                  <br><br>🕗 At 8 seconds the dinner rush starts: stock checks and orders ×2.5.
                  <br>Database 300/s, shards 300/s. Stock checks must always be exact.`,
          flaky: 0.05,
          nodes: [
            { id: "p1", type: "phone", x: 110, y: 100, label: "Checking stock", fixed: true, pinned: true },
            { id: "p2", type: "phone", x: 110, y: 270, label: "Paying for orders", fixed: true, pinned: true },
            { id: "p3", type: "phone", x: 110, y: 440, label: "Riders on the road", fixed: true, pinned: true }
          ],
          edges: [],
          traffic: [
            { client: "p1", kind: "stock", rate: 200 },
            { client: "p2", kind: "cart", rate: 50 },
            { client: "p3", kind: "gps", rate: 600 }
          ],
          spikes: [{ from: 8, to: 14, mult: 2.5, kinds: ["stock", "cart"], text: "🕗 8 PM! Everyone orders dinner at once" }],
          tools: ["lb", "server", "cache", "database", "replica", "sync", "nosql", "router", "shard", "hashring", "idem", "timeout"],
          lockedUntilRun: [],
          goals: [
            { metric: "errorRate", max: 0.02, label: "98% of requests succeed (and stock is always right)" },
            { metric: "avgLatency", max: 150, label: "Average response under 150 ms" },
            { metric: "duplicates", max: 0, label: "Nobody is charged twice" }
          ],
          budget: 300,
          bonus: [{ metric: "crashes", max: 0, label: "Nothing crashes" }],
          meters: ["errors", "latency", "duplicates", "cost"],
          coach: [{ ready: true, text: "🛠️ Three kinds of data: stock that must be exact, payments that must never double, and a flood of rider locations." }],
          hints: [
            "Rider locations: server ➜ Shard router ➜ 3 Shards. 600 a second shared by 3 is 200 each, under their 300 limit.",
            "Stock at the peak is 500 reads a second. A cache would show old numbers. Use Read copies with ⏱️ Sync copying (database ➜ copy, server ➜ copy).",
            "Payments: 🔑 Idempotency keys on every server. Shaky signal means retries."
          ]
        }
      },
      {
        type: "interview", area: "tradeoffs", title: "Deep dive",
        questions: [
          {
            ask: "Two customers try to buy the last carton of milk at the same moment. What happens?",
            groups: [
              { label: "one database transaction or lock decides", words: ["transaction", "lock", "atomic", "database", "one place", "primary", "single"] },
              { label: "check stock and take it in the same step", words: ["check", "stock", "decrement", "reduce", "reserve", "same time", "same step", "only one", "sold out", "left"] }
            ],
            model: "the stock count lives in one place. A transaction checks 'is there one left?' and takes it in the same step, so one customer gets the milk and the other is told it just sold out."
          },
          {
            ask: "Why did you store rider locations differently from orders?",
            groups: [
              { label: "huge number of small writes: shards / NoSQL", words: ["many", "lots", "writes", "shard", "shards", "split", "nosql", "fast", "volume", "every few seconds"] },
              { label: "locations are temporary; losing one is fine", words: ["temporary", "old", "replace", "overwrite", "lose", "fine", "next", "latest", "not important", "short"] }
            ],
            model: "locations are a flood of tiny writes that are only useful for a few seconds, so they go to fast sharded storage where losing one update is fine. Orders are money: they go to the SQL database with transactions."
          }
        ]
      },
      {
        type: "reveal", area: "design", title: "The reveal",
        text: "A simplified version of how quick-commerce apps are commonly built.",
        html: `<div class="flow">
          <span class="box">📱 App</span> ➜ <span class="box">🚦 Load balancer</span> ➜ <span class="box">🖥️ Order, cart and stock services</span><br>
          ➜ <span class="box">🗄️ Stock + orders database</span> <span class="tiny muted">transactions, per dark store</span><br>
          <span class="box">🛵 Rider app</span> ➜ <span class="box">📍 Location service</span> ➜ <span class="box">🧩 Fast in-memory / sharded store</span><br>
          <span class="box">🧮 Order matching</span> <span class="tiny muted">picks the nearest store with stock, and a free rider</span><br>
          <span class="box">💳 Payments</span> <span class="tiny muted">idempotency keys, retries</span>
        </div>`,
        notes: "🌍 <b>Good to know:</b> each dark store's stock is usually managed separately, which shards the problem naturally by store. Orders are routed to the nearest store that has everything in stock, and the 10-minute promise depends on picking and packing as much as on the software.",
        sources: [
          { label: "Quick commerce system design", search: "quick commerce 10 minute delivery system design dark store inventory" },
          { label: "Geospatial indexing for delivery apps", search: "geospatial index rider location tracking system design" }
        ]
      }
    ]
  },

  // ========================================================== 5.4
  "5.4": {
    world: 5, num: "5.4", icon: "💬", title: "ChatterBox", concept: "rw-chatterbox", difficulty: 1480,
    intro: `<b>ChatterBox</b> is a messaging app (inspired by WhatsApp). 💬 Billions of messages a day, between friends all over the world.
            <br><br>The interviewer: <b>"Design ChatterBox. At midnight on New Year's Eve, everyone sends 'Happy New Year!' at the same second."</b>`,
    stages: [
      {
        type: "questions", area: "requirements", title: "Ask the right questions",
        text: "What makes a chat app work?",
        pick: 4,
        options: [
          { q: "How fast should a message arrive?", good: true, a: "Instantly when the friend is online. Under a second." },
          { q: "What if the friend's phone is switched off?", good: true, a: "Keep the message and send a notification. Deliver it when they're back." },
          { q: "Do we need delivered/read ticks?", good: true, a: "Yes. Every message gets 'sent', 'delivered' and 'read' receipts." },
          { q: "How many messages on New Year's Eve?", good: true, a: "About 4× a normal evening, all in a few minutes." },
          { q: "Which stickers should we include?", good: false, a: "Fun, not a system design question." },
          { q: "Should it have a dark mode?", good: false, a: "Yes, but it's a screen setting, not part of the backend." },
          { q: "What's the app's mascot?", good: false, a: "There isn't one. Focus on the system." }
        ],
        summary: "📝 <b>Requirements:</b> instant delivery to online friends, store-and-notify for offline friends, receipts, and a 4× New Year spike."
      },
      {
        type: "choice", area: "estimation", title: "Napkin maths",
        text: "Rough numbers.",
        questions: [
          {
            q: "100 billion messages a day. A day has ~100,000 seconds. Messages per second on average?",
            options: ["About 10,000", "About 1 million", "About 100 million"],
            answer: 1,
            why: "100,000,000,000 ÷ 100,000 = 1,000,000 messages a second. Every one is a write: the data must be sharded."
          },
          {
            q: "How should a phone hear about a new message the moment it's sent?",
            options: ["Ask the server 'anything new?' every second", "Keep one connection open so the server can push it instantly"],
            answer: 1,
            why: "Asking every second (polling) wastes huge amounts of traffic. A long-lived connection (like a WebSocket) lets the server push messages the instant they arrive."
          },
          {
            q: "A friend's phone is off. What happens to the message?",
            options: ["It's thrown away", "It's stored, and a push notification job is queued", "The sender gets an error"],
            answer: 1,
            why: "The message waits in storage, and a background worker sends a push notification. When the phone reconnects, it collects everything it missed."
          }
        ]
      },
      {
        type: "build", area: "design", title: "Build it",
        level: {
          title: "ChatterBox: build it",
          brief: `🔵 Sending messages: <b>300/s</b> &nbsp; 🔵 Opening chats: <b>200/s</b> &nbsp; 🟡 Messages to offline friends (push notifications): <b>50/s</b>
                  <br><br>🎆 At 8 seconds it's midnight on New Year's Eve: messages and notifications ×4.
                  <br>Servers 1,000/s each, chat shards 500/s each, workers 60 notifications/s.`,
          nodes: [
            { id: "p1", type: "phone", x: 110, y: 160, label: "Chatting", fixed: true, pinned: true },
            { id: "p2", type: "phone", x: 110, y: 410, label: "Messaging offline friends", fixed: true, pinned: true }
          ],
          edges: [],
          traffic: [
            { client: "p1", kind: "message", rate: 300 },
            { client: "p1", kind: "history", rate: 200 },
            { client: "p2", kind: "notify", rate: 50 }
          ],
          spikes: [{ from: 8, to: 13, mult: 4, kinds: ["message", "notify"], text: "🎆 HAPPY NEW YEAR! Messages ×4" }],
          capacity: { server: 1000, shard: 500 },
          tools: ["lb", "server", "nosql", "router", "shard", "hashring", "queue", "worker", "cache"],
          lockedUntilRun: [],
          goals: [
            { metric: "errorRate", max: 0.02, label: "98% of messages get through" },
            { metric: "avgLatency", max: 150, label: "Average response under 150 ms" },
            { metric: "backlog", max: 200, label: "Notifications go out quickly (under 200 waiting at the end)" }
          ],
          budget: 240,
          bonus: [{ metric: "crashes", max: 0, label: "Nothing crashes" }],
          meters: ["errors", "latency", "backlog", "cost"],
          coach: [{ ready: true, text: "🛠️ Every message is a write. At midnight that's 1,400 chat requests a second. One database won't do." }],
          hints: [
            "Phones ➜ Load balancer ➜ servers. Peak is about 1,600 requests a second: 2 servers, plus a spare.",
            "Messages and chats: servers ➜ Shard router ➜ shards (500/s each). 1,400 at the peak means at least 3, and 4 is comfortable.",
            "Offline friends: servers ➜ Queue ➜ 2 Workers. The backlog builds at midnight, then drains."
          ]
        }
      },
      {
        type: "interview", area: "tradeoffs", title: "Deep dive",
        questions: [
          {
            ask: "How does a message reach a friend who is online, instantly?",
            groups: [
              { label: "a long-lived open connection (WebSocket)", words: ["connection", "connected", "websocket", "socket", "open", "persistent", "long-lived", "keep alive"] },
              { label: "the server pushes it (no polling)", words: ["push", "pushes", "send", "sends", "forward", "instantly", "deliver", "no polling", "without asking"] }
            ],
            model: "each online phone keeps one connection open to a chat server. When a message arrives, the server looks up which server the friend is connected to and pushes it straight down that connection."
          },
          {
            ask: "How do the 'delivered' and 'read' ticks work?",
            groups: [
              { label: "the receiving phone sends an acknowledgement back", words: ["ack", "acknowledge", "acknowledgement", "receipt", "confirm", "confirms", "reply", "sends back", "tells"] },
              { label: "stored and forwarded like a tiny message", words: ["store", "stored", "message", "update", "status", "sender", "back", "forward", "same way"] }
            ],
            model: "when the friend's phone gets the message, it sends a small 'delivered' receipt back, and another when it's opened. Receipts travel through the system like tiny messages to the sender."
          }
        ]
      },
      {
        type: "reveal", area: "design", title: "The reveal",
        text: "A simplified version of how big messaging apps are commonly built.",
        html: `<div class="flow">
          <span class="box">📱 Phone</span> ⇄ <span class="box">🔌 Connection servers</span> <span class="tiny muted">millions of open connections each</span><br>
          ➜ <span class="box">🧭 Who is connected where?</span> ➜ <span class="box">🔌 Friend's connection server</span> ➜ <span class="box">📱 Friend</span><br>
          <span class="box">🧩 Sharded message store</span> <span class="tiny muted">keeps messages until delivered</span><br>
          <span class="box">📬 Queue</span> ➜ <span class="box">👷 Push notification workers</span> <span class="tiny muted">for offline friends</span>
        </div>`,
        notes: "🌍 <b>Good to know:</b> one famous messaging app ran with a tiny engineering team by keeping millions of open connections on each server (using the Erlang language) and deleting messages from its servers once they were delivered.",
        sources: [
          { label: "How WhatsApp handled millions of connections per server", search: "WhatsApp Erlang million connections per server" },
          { label: "WebSockets explained", search: "WebSockets explained real-time chat" }
        ]
      }
    ]
  },

  // ========================================================== 5.5
  "5.5": {
    world: 5, num: "5.5", icon: "🚕", title: "RideNow", concept: "rw-ridenow", difficulty: 1490,
    intro: `<b>RideNow</b> connects riders with nearby drivers (inspired by Uber). 🚕 Drivers' phones report where they are; riders see cars on a map and book one.
            <br><br>The interviewer: <b>"Design RideNow. It starts pouring with rain just as 60,000 fans leave a stadium."</b>`,
    stages: [
      {
        type: "questions", area: "requirements", title: "Ask the right questions",
        text: "Find the hard parts of ride-hailing.",
        pick: 4,
        options: [
          { q: "How often do drivers send their location?", good: true, a: "Every 4 seconds, from every active driver." },
          { q: "How quickly must a rider be matched with a driver?", good: true, a: "Within a few seconds, and it must be the closest sensible driver." },
          { q: "Can two riders get the same driver?", good: true, a: "Never! Each driver takes exactly one trip at a time." },
          { q: "What happens when demand is much higher than drivers?", good: true, a: "Prices rise a bit (surge) to bring more drivers out." },
          { q: "What music should play in the car?", good: false, a: "The driver's choice. Not our system." },
          { q: "Which car models are allowed?", good: false, a: "A business rule, not a design question." },
          { q: "What shape are the map pins?", good: false, a: "Doesn't change the system." }
        ],
        summary: "📝 <b>Requirements:</b> a flood of location updates, fast 'who's nearby?' searches, one driver per trip, and spikes when weather and events collide."
      },
      {
        type: "choice", area: "estimation", title: "Napkin maths",
        text: "Rough numbers.",
        questions: [
          {
            q: "1 million drivers are online, each sending location every 4 seconds. Updates per second?",
            options: ["About 25,000", "About 250,000", "About 4 million"],
            answer: 1,
            why: "1,000,000 ÷ 4 = 250,000 updates a second. Split the map into areas and spread them over shards."
          },
          {
            q: "How do you quickly find drivers within 1 km of a rider?",
            options: ["Check the distance to every driver in the world", "Divide the map into small cells and only look in the rider's cell and its neighbours"],
            answer: 1,
            why: "A grid of cells (squares or hexagons) turns 'who is near me?' into 'who is in these few cells?', which is very fast."
          },
          {
            q: "Matching a rider with a driver takes some thinking (distance, traffic, ratings). Should the rider's request wait for it?",
            options: ["Yes, block until done", "Queue the request and let matching workers handle it"],
            answer: 1,
            why: "Queue it. The app shows 'finding your driver…' while matching workers do the slow work at a safe pace."
          }
        ]
      },
      {
        type: "build", area: "design", title: "Build it",
        level: {
          title: "RideNow: build it",
          brief: `🟣 Drivers sending location: <b>600/s</b> &nbsp; 🔵 Riders looking for cars nearby: <b>200/s</b> &nbsp; 🟡 Ride requests: <b>30/s</b>
                  <br><br>🌧️ At 8 seconds the rain starts as the stadium empties: nearby searches ×3, ride requests ×5.
                  <br>Location shards 500/s each (they're fast in-memory stores), database 300/s, matching workers 60/s.`,
          nodes: [
            { id: "p1", type: "phone", x: 110, y: 100, label: "Drivers", fixed: true, pinned: true },
            { id: "p2", type: "phone", x: 110, y: 270, label: "Riders looking", fixed: true, pinned: true },
            { id: "p3", type: "phone", x: 110, y: 440, label: "Riders booking", fixed: true, pinned: true }
          ],
          edges: [],
          traffic: [
            { client: "p1", kind: "gps", rate: 600 },
            { client: "p2", kind: "nearby", rate: 200 },
            { client: "p3", kind: "ride", rate: 30 }
          ],
          spikes: [
            { from: 8, to: 14, mult: 3, kinds: ["nearby"], text: "🌧️ Rain + 60,000 fans leaving the stadium!" },
            { from: 8, to: 14, mult: 5, kinds: ["ride"] }
          ],
          capacity: { shard: 500 },
          tools: ["lb", "server", "database", "router", "shard", "hashring", "queue", "worker", "cache"],
          lockedUntilRun: [],
          goals: [
            { metric: "errorRate", max: 0.02, label: "98% of requests succeed" },
            { metric: "avgLatency", max: 150, label: "Average response under 150 ms" },
            { metric: "backlog", max: 200, label: "Riders get matched (under 200 waiting at the end)" }
          ],
          budget: 230,
          bonus: [{ metric: "crashes", max: 0, label: "Nothing crashes" }],
          meters: ["errors", "latency", "backlog", "cost"],
          coach: [{ ready: true, text: "🛠️ Locations and 'who's nearby?' need fast, split-up storage. Matching is slow work for the background." }],
          hints: [
            "Phones ➜ Load balancer ➜ servers ➜ Shard router ➜ Shards. Locations and nearby searches both use the shards.",
            "At the peak: 600 locations + 600 searches = 1,200 a second. Shards take 500 each, so 3.",
            "Ride requests: servers ➜ Queue ➜ 3 Workers ➜ Database. 150 requests a second at the peak, 60 per worker."
          ]
        }
      },
      {
        type: "interview", area: "tradeoffs", title: "Deep dive",
        questions: [
          {
            ask: "How do you find the drivers near a rider quickly?",
            groups: [
              { label: "split the map into cells/areas (a grid, geohash, hexagons)", words: ["grid", "cell", "cells", "area", "areas", "geohash", "hexagon", "hexagons", "h3", "tile", "square", "region", "split the map"] },
              { label: "only search the rider's cell and its neighbours", words: ["nearby", "neighbour", "neighbor", "neighbours", "neighbors", "around", "only", "close", "same cell", "adjacent"] }
            ],
            model: "divide the map into small cells. Each driver's location update puts them in a cell; to find nearby drivers you only look in the rider's cell and the cells around it."
          },
          {
            ask: "How do you make sure two riders never get the same driver?",
            groups: [
              { label: "lock or reserve the driver in one place", words: ["lock", "reserve", "claim", "assign", "transaction", "atomic", "one place", "status", "busy"] },
              { label: "if they're already taken, try the next driver", words: ["next", "another", "already", "taken", "retry", "skip", "other", "second"] }
            ],
            model: "matching reserves the driver in one step (like a lock or transaction that changes their status to 'busy'). If another match got them first, the reservation fails and the system offers the next closest driver."
          }
        ]
      },
      {
        type: "reveal", area: "design", title: "The reveal",
        text: "A simplified version of how ride-hailing apps are commonly built.",
        html: `<div class="flow">
          <span class="box">🚗 Driver app</span> ➜ <span class="box">📍 Location service</span> ➜ <span class="box">🧩 In-memory store, split by map cell</span><br>
          <span class="box">📱 Rider app</span> ➜ <span class="box">🚦 Gateway</span> ➜ <span class="box">🔎 'Who's nearby?' search</span><br>
          ➜ <span class="box">📬 Queue</span> ➜ <span class="box">🧮 Matching + pricing (surge)</span> ➜ <span class="box">🗄️ Trips database</span>
        </div>`,
        notes: "🌍 <b>Good to know:</b> one big ride-hailing company created and open-sourced a system that covers the whole world in hexagons, called H3. Hexagons have the nice property that all neighbours are the same distance away. Surge pricing is calculated per cell too.",
        sources: [
          { label: "H3: a hexagonal grid for the whole planet", search: "Uber H3 hexagonal hierarchical spatial index" },
          { label: "Ride-hailing matching system design", search: "ride hailing system design driver matching geospatial" }
        ]
      }
    ]
  },

  // ========================================================== 5.6
  "5.6": {
    world: 5, num: "5.6", icon: "🤖", title: "AskBot", concept: "rw-askbot", difficulty: 1500,
    intro: `<b>AskBot</b> is an AI chat assistant (inspired by Claude and other AI chat apps). 🤖 People type a question; a huge AI model running on special chips (GPUs) writes the answer word by word.
            <br><br>The interviewer: <b>"Design AskBot. Tomorrow we launch a new model and traffic will triple."</b>`,
    stages: [
      {
        type: "questions", area: "requirements", title: "Ask the right questions",
        text: "AI apps have their own special problems.",
        pick: 4,
        options: [
          { q: "How long does one answer take to write?", good: true, a: "Several seconds, sometimes much longer. GPUs are the slow, expensive part." },
          { q: "How many GPUs do we have?", good: true, a: "A fixed number. They're very expensive and can't be bought overnight." },
          { q: "Do users have to wait for the whole answer?", good: true, a: "No! We can stream it word by word as it's written." },
          { q: "Do some people try to abuse it with scripts?", good: true, a: "Yes, scrapers send thousands of requests a second." },
          { q: "Should the bot have a cute name?", good: false, a: "It's called AskBot. Next question." },
          { q: "What font should answers use?", good: false, a: "A screen choice, not a system question." },
          { q: "Can it tell jokes?", good: false, a: "Yes, but that's the model, not the system design." }
        ],
        summary: "📝 <b>Requirements:</b> slow and expensive GPU work, a fixed number of GPUs, answers streamed word by word, scrapers to block, and a 3× launch spike."
      },
      {
        type: "choice", area: "estimation", title: "Napkin maths",
        text: "GPUs change the maths.",
        questions: [
          {
            q: "Each GPU worker handles about 20 questions a second. At launch, 120 questions arrive per second. How many GPU workers keep up?",
            options: ["2", "6", "60"],
            answer: 1,
            why: "120 ÷ 20 = 6. But GPUs are expensive: with a queue you can run fewer and let a short line form during the peak."
          },
          {
            q: "Why stream the answer word by word instead of sending it all at the end?",
            options: ["It uses fewer GPUs", "People see words in under a second instead of staring at a blank screen", "It's required by law"],
            answer: 1,
            why: "The total time is the same, but the first words appear almost instantly, so it feels fast."
          },
          {
            q: "GPU time is the most expensive part. What should happen when one script sends 3,000 requests a second?",
            options: ["Serve it, more usage is good", "Rate-limit it so GPUs serve real people fairly"],
            answer: 1,
            why: "Rate limits (per user and per account) protect expensive GPUs and keep things fair for everyone."
          }
        ]
      },
      {
        type: "build", area: "design", title: "Build it",
        level: {
          title: "AskBot: build it",
          brief: `🟣 Questions for the AI: <b>40/s</b> &nbsp; 🔵 Opening old conversations: <b>400/s</b> &nbsp; 🔴 A scraper script: <b>3,000/s</b>
                  <br><br>🚀 From 6 to 12 seconds it's launch day: questions ×3.
                  <br>Servers 1,000/s each. Answering on a server itself is very slow: use 🧠 GPU workers (20 questions/s each, $40) fed by a queue.`,
          rateLimit: 10,
          nodes: [
            { id: "p1", type: "phone", x: 110, y: 160, label: "People chatting", users: 20000, fixed: true, pinned: true },
            { id: "b1", type: "bot", x: 110, y: 420, label: "Scraper script", fixed: true, pinned: true }
          ],
          edges: [],
          traffic: [
            { client: "p1", kind: "ask", rate: 40 },
            { client: "p1", kind: "chats", rate: 400 },
            { client: "b1", kind: "spam", rate: 3000 }
          ],
          spikes: [{ from: 6, to: 12, mult: 3, kinds: ["ask"], text: "🚀 Launch day! A new model is out. Questions ×3" }],
          capacity: { server: 1000 },
          tools: ["ratelimit", "lb", "server", "cache", "database", "queue", "gpu"],
          lockedUntilRun: [],
          goals: [
            { metric: "errorRate", max: 0.02, label: "98% of real users' requests succeed" },
            { metric: "avgLatency", max: 150, label: "First words in under 150 ms on average" },
            { metric: "backlog", max: 100, label: "Everyone gets their answer (under 100 questions waiting at the end)" }
          ],
          budget: 280,
          bonus: [{ metric: "botBlockedPct", min: 95, label: "Block 95% of the scraper" }],
          meters: ["errors", "latency", "backlog", "bots", "cost"],
          coach: [{ ready: true, text: "🛠️ Stop the scraper at the door, keep servers quick, and give the slow AI work to GPU workers in the background." }],
          hints: [
            "Clients ➜ Rate limiter ➜ Load balancer ➜ 2 servers.",
            "Old conversations: servers ➜ Cache ➜ Database.",
            "Questions: servers ➜ Queue ➜ GPU workers. 4 GPUs (80/s) let a short line form at the 120/s peak and catch up afterwards."
          ]
        }
      },
      {
        type: "interview", area: "tradeoffs", title: "Deep dive",
        questions: [
          {
            ask: "Launch traffic is triple what your GPUs can handle. What do you do?",
            groups: [
              { label: "queue requests so they wait their turn", words: ["queue", "line", "wait", "waiting", "turn", "buffer", "backlog"] },
              { label: "rate limits / priorities to share GPUs fairly", words: ["rate", "limit", "limits", "priority", "fair", "fairly", "quota", "per user", "throttle", "paid"] }
            ],
            model: "questions wait in a queue instead of failing, rate limits stop any one user or script from hogging GPUs, and paying or priority traffic can be served first. More GPUs are added as they become available."
          },
          {
            ask: "Why stream the reply word by word?",
            groups: [
              { label: "first words appear almost instantly", words: ["first", "instant", "instantly", "quick", "quickly", "fast", "faster", "immediately", "sooner", "right away", "start"] },
              { label: "feels better than waiting for the whole answer", words: ["wait", "waiting", "blank", "feel", "feels", "experience", "whole", "entire", "full answer", "user", "users"] }
            ],
            model: "the full answer takes the same time either way, but streaming shows the first words in a fraction of a second, so people read along instead of staring at a blank screen."
          }
        ]
      },
      {
        type: "reveal", area: "design", title: "The reveal",
        text: "A simplified version of how AI chat apps are commonly built.",
        html: `<div class="flow">
          <span class="box">💻 App</span> ➜ <span class="box">🚧 Rate limits per user / account</span> ➜ <span class="box">🚦 API gateway</span><br>
          ➜ <span class="box">🖥️ Chat servers</span> ➜ <span class="box">🗄️ Conversation history</span><br>
          ➜ <span class="box">📬 Request queue + scheduler</span> ➜ <span class="box">🧠🧠🧠 GPU clusters running the model</span><br>
          <span class="box">🧠</span> ⇢ <span class="box">💻 App</span> <span class="tiny muted">the answer streams back word by word</span>
        </div>`,
        notes: "🌍 <b>Good to know:</b> AI apps group several people's questions together on one GPU (batching) to make the most of very expensive chips, and they publish rate limits so developers know how much they can send. Streaming the reply is standard: the first words arrive long before the last.",
        sources: [
          { label: "Claude docs: streaming messages", url: "https://platform.claude.com/docs/en/build-with-claude/streaming" },
          { label: "How AI model serving uses batching", search: "LLM inference serving continuous batching explained" }
        ]
      }
    ]
  },

  // ========================================================== 5.7
  "5.7": {
    world: 5, num: "5.7", icon: "📹", title: "TubeTown", concept: "rw-tubetown", difficulty: 1500,
    intro: `<b>TubeTown</b> is a video-sharing site (inspired by YouTube). 📹 Anyone can upload a video, and billions of videos are watched every day.
            <br><br>The interviewer: <b>"Design TubeTown. A new 4K camera just came out, and everyone is uploading huge videos at once."</b>`,
    stages: [
      {
        type: "questions", area: "requirements", title: "Ask the right questions",
        text: "Uploads and views are very different jobs.",
        pick: 4,
        options: [
          { q: "How many hours of video are uploaded every minute?", good: true, a: "Hundreds of hours, every minute, all day long." },
          { q: "What happens to a video after it's uploaded?", good: true, a: "It's encoded into many sizes (from tiny phone size to 4K), which takes a while." },
          { q: "How long can people wait before their video is ready?", good: true, a: "A few minutes is fine. Uploaders see 'processing…' meanwhile." },
          { q: "Are views spread evenly over all videos?", good: true, a: "No! A few popular videos get most views, and most videos are rarely watched." },
          { q: "Should the play button be red?", good: false, a: "Not a system question." },
          { q: "Which video editing app do people use?", good: false, a: "Doesn't matter, we just receive the file." },
          { q: "Can we add a like button?", good: false, a: "Already there. It doesn't change the big design." }
        ],
        summary: "📝 <b>Requirements:</b> huge uploads that must be encoded (a few minutes' wait is OK), and views that are very uneven: a few videos are super popular."
      },
      {
        type: "choice", area: "estimation", title: "Napkin maths",
        text: "Rough numbers.",
        questions: [
          {
            q: "500 hours of video arrive every minute. One hour of 4K is about 20 GB. Roughly how much new video per minute?",
            options: ["About 10 GB", "About 10 TB", "About 10 PB"],
            answer: 1,
            why: "500 × 20 GB = 10,000 GB = 10 TB every minute. Only object storage is built for that much."
          },
          {
            q: "Encoding is slow. Uploads suddenly jump 4×. What absorbs the jump?",
            options: ["Make the uploader wait", "A queue: jobs wait their turn, workers catch up", "Drop the extra videos"],
            answer: 1,
            why: "A queue turns a spike into a short line. Workers keep encoding at full speed until the line is gone."
          },
          {
            q: "Most views go to a small number of popular videos. Where should they be served from?",
            options: ["The main video storage every time", "A CDN, which keeps the popular videos close to viewers"],
            answer: 1,
            why: "Popular videos sit in CDN caches all over the world. Rarely watched ones are fetched from storage when needed."
          }
        ]
      },
      {
        type: "build", area: "design", title: "Build it",
        level: {
          title: "TubeTown: build it",
          brief: `🟢 Watching videos: <b>1,200/s</b> &nbsp; 🔵 Browsing and searching: <b>600/s</b> &nbsp; 🟢 Uploading 4K videos: <b>60/s</b>, and each one needs encoding (🟡 60/s)
                  <br><br>📹 At 8 seconds the upload storm hits: uploads and encoding ×4 for 5 seconds.
                  <br>Each encoding worker handles 20 videos a second.`,
          nodes: [
            { id: "pW", type: "phone", x: 110, y: 100, label: "Watching videos", fixed: true, pinned: true },
            { id: "pB", type: "phone", x: 110, y: 270, label: "Browsing", fixed: true, pinned: true },
            { id: "pU", type: "phone", x: 110, y: 440, label: "Uploading 4K videos", fixed: true, pinned: true }
          ],
          edges: [],
          traffic: [
            { client: "pW", kind: "video", rate: 1200 },
            { client: "pB", kind: "browse", rate: 600 },
            { client: "pU", kind: "vupload", rate: 60 },
            { client: "pU", kind: "encode", rate: 60 }
          ],
          spikes: [{ from: 8, to: 13, mult: 4, kinds: ["vupload", "encode"], text: "📹 4K upload storm! Uploads ×4" }],
          capacity: { worker: 20 },
          tools: ["lb", "server", "cache", "database", "objectstore", "cdn", "queue", "worker"],
          lockedUntilRun: [],
          goals: [
            { metric: "errorRate", max: 0.02, label: "98% of requests succeed" },
            { metric: "avgLatency", max: 150, label: "Average response under 150 ms" },
            { metric: "backlog", max: 300, label: "Uploads get encoded (under 300 waiting at the end)" }
          ],
          budget: 190,
          bonus: [{ metric: "crashes", max: 0, label: "Nothing crashes" }],
          meters: ["errors", "latency", "backlog", "cost"],
          coach: [{ ready: true, text: "🛠️ Three jobs: serve videos, store uploads, and encode them in the background without slowing anything else down." }],
          hints: [
            "Watching: phones ➜ CDN ➜ Object storage. Uploads: server ➜ Object storage.",
            "Browsing: Load balancer ➜ 2 servers ➜ Cache ➜ Database.",
            "Encoding: servers ➜ Queue ➜ Workers. 60 a second normally, 240 in the storm, 20 per worker. 6 workers build a short line and clear most of it."
          ]
        }
      },
      {
        type: "interview", area: "tradeoffs", title: "Deep dive",
        questions: [
          {
            ask: "Walk me through what happens after someone presses 'upload'.",
            groups: [
              { label: "the file goes to object storage", words: ["storage", "object", "bucket", "blob", "store", "save", "saved"] },
              { label: "an encoding job is queued and workers make many sizes", words: ["queue", "job", "worker", "workers", "encode", "encoding", "transcode", "sizes", "resolutions", "background"] }
            ],
            model: "the raw file is uploaded (often in chunks, so a dropped connection can resume) to object storage. An encoding job goes on a queue; workers turn it into many sizes and formats, store those, and mark the video as ready."
          },
          {
            ask: "Most videos are rarely watched. How does that change where you store them?",
            groups: [
              { label: "popular videos in CDNs near viewers", words: ["popular", "cdn", "cache", "hot", "edge", "close", "near"] },
              { label: "rare ones in cheaper, slower storage", words: ["cheap", "cheaper", "cold", "slow", "slower", "archive", "rare", "rarely", "only when"] }
            ],
            model: "popular videos are copied to CDNs everywhere; the long tail of rarely watched videos stays in cheaper storage and is fetched only when someone asks for it."
          }
        ]
      },
      {
        type: "reveal", area: "design", title: "The reveal",
        text: "A simplified version of how big video-sharing sites are commonly built.",
        html: `<div class="flow">
          <span class="box">📤 Upload (in chunks)</span> ➜ <span class="box">🪣 Raw video storage</span><br>
          ➜ <span class="box">📬 Encoding queue</span> ➜ <span class="box">👷👷👷 Encoders</span> <span class="tiny muted">many sizes, split into chunks</span> ➜ <span class="box">🪣 Video storage</span><br>
          <span class="box">📺 Viewer</span> ➜ <span class="box">🌐 CDN</span> <span class="tiny muted">popular videos</span><br>
          <span class="box">📺 Viewer</span> ➜ <span class="box">🚦 API servers</span> ➜ <span class="box">⚡ Cache</span> ➜ <span class="box">🗄️ Video details, comments, search index</span>
        </div>`,
        notes: "🌍 <b>Good to know:</b> big video sites split each video into short chunks and encode the chunks in parallel on many machines, so even a long 4K video is ready in minutes. Some even designed their own chips just for video encoding.",
        sources: [
          { label: "Video upload and encoding system design", search: "YouTube system design upload transcoding pipeline" },
          { label: "Adaptive bitrate streaming explained", search: "adaptive bitrate streaming explained HLS DASH" }
        ]
      }
    ]
  },

  // ========================================================== 5.8
  "5.8": {
    world: 5, num: "5.8", icon: "🐦", title: "Chirper", concept: "rw-chirper", difficulty: 1510,
    intro: `<b>Chirper</b> is a short-post social network (inspired by Twitter / X). 🐦 People post short messages, follow each other, and search for what's happening.
            <br><br>The interviewer: <b>"Design Chirper. Breaking news just happened, and the whole world is posting and searching about it."</b>`,
    stages: [
      {
        type: "questions", area: "requirements", title: "Ask the right questions",
        text: "Find out what makes Chirper hard.",
        pick: 4,
        options: [
          { q: "Do people read more than they post?", good: true, a: "Much more. Hundreds of timeline reads for every post." },
          { q: "How fast should a post show up in followers' timelines?", good: true, a: "Within a few seconds." },
          { q: "Can people search all posts?", good: true, a: "Yes, and during breaking news, search traffic explodes." },
          { q: "Do we show what's trending?", good: true, a: "Yes, the most talked-about topics, updated every minute or so." },
          { q: "Should posts be 280 characters or 300?", good: false, a: "A product decision. Doesn't change the design." },
          { q: "What should the bird logo look like?", good: false, a: "There's no logo in this game! Focus on the system." },
          { q: "Which emojis are most popular?", good: false, a: "Fun fact territory, not design." }
        ],
        summary: "📝 <b>Requirements:</b> very read-heavy timelines, posts reach followers in seconds, fast search that spikes with the news, and trending topics."
      },
      {
        type: "choice", area: "estimation", title: "Napkin maths",
        text: "Rough numbers.",
        questions: [
          {
            q: "Searching 500 billion posts by reading every one would take forever. What makes search fast?",
            options: ["A faster server", "An index: a list of which posts contain each word", "Fewer posts"],
            answer: 1,
            why: "Just like the index in a book. Search engines keep an 'inverted index': for each word, the list of posts that contain it."
          },
          {
            q: "Reads are 100× more common than posts. Where should the reads go?",
            options: ["Only the main database", "Read copies and a cache, so the main database is free for writes"],
            answer: 1,
            why: "Read copies (and caches) take the reading work, so the main database can focus on new posts."
          },
          {
            q: "Breaking news: posts ×4. Each post must be copied into followers' timelines. Should posting wait for that?",
            options: ["Yes", "No, fan-out happens in the background through a queue"],
            answer: 1,
            why: "Same trick as PhotoGram: answer the poster right away and let workers fan the post out."
          }
        ]
      },
      {
        type: "build", area: "design", title: "Build it",
        level: {
          title: "Chirper: build it",
          brief: `🔵 Reading timelines: <b>1,500/s</b> &nbsp; 🟣 Posting (fanned out to followers): <b>30/s</b> &nbsp; 🩷 Searching posts: <b>60/s</b>
                  <br><br>📰 At 8 seconds the news breaks: timelines ×2, posts ×4, searches ×4.
                  <br>Servers 2,000/s, database and read copies 300/s, workers 60 posts/s. Searching without an index is VERY slow.`,
          nodes: [
            { id: "pT", type: "phone", x: 110, y: 100, label: "Reading timelines", fixed: true, pinned: true },
            { id: "pP", type: "phone", x: 110, y: 270, label: "Posting", fixed: true, pinned: true },
            { id: "pS", type: "phone", x: 110, y: 440, label: "Searching the news", fixed: true, pinned: true }
          ],
          edges: [],
          traffic: [
            { client: "pT", kind: "feed", rate: 1500 },
            { client: "pP", kind: "share", rate: 30 },
            { client: "pS", kind: "search", rate: 60 }
          ],
          spikes: [
            { from: 8, to: 14, mult: 4, kinds: ["share", "search"], text: "📰 BREAKING NEWS! Everyone is posting and searching" },
            { from: 8, to: 14, mult: 2, kinds: ["feed"] }
          ],
          tools: ["lb", "server", "cache", "database", "replica", "index", "queue", "worker"],
          lockedUntilRun: [],
          goals: [
            { metric: "errorRate", max: 0.02, label: "98% of requests succeed" },
            { metric: "avgLatency", max: 150, label: "Average response under 150 ms" },
            { metric: "backlog", max: 300, label: "Posts reach followers (under 300 waiting at the end)" }
          ],
          budget: 260,
          bonus: [{ metric: "crashes", max: 0, label: "Nothing crashes" }],
          meters: ["errors", "latency", "backlog", "cost"],
          coach: [{ ready: true, text: "🛠️ Timelines, posting and search each need something different. Search needs 📇 indexes, on every database part that answers searches." }],
          hints: [
            "Timelines: Load balancer ➜ 3 servers ➜ Cache ➜ database parts. Posting: servers ➜ Queue ➜ 2 Workers ➜ main Database.",
            "Searches go from the servers to the database parts. Put 📇 Index on the main database AND every read copy.",
            "At the peak, 240 searches + 300 cache misses + 120 new posts. Main database + 3 read copies keeps everyone under 300."
          ]
        }
      },
      {
        type: "interview", area: "tradeoffs", title: "Deep dive",
        questions: [
          {
            ask: "How would you work out what's trending?",
            groups: [
              { label: "count words/hashtags in recent posts", words: ["count", "counts", "counter", "counting", "hashtag", "hashtags", "words", "topics", "mentions", "frequency"] },
              { label: "over a recent time window, in the background", words: ["window", "minute", "minutes", "hour", "recent", "last", "background", "stream", "every", "sliding", "time"] }
            ],
            model: "a background stream of posts updates counters for each hashtag or topic over a sliding window (say, the last hour), comparing against normal levels to spot sudden jumps. The top list is cached and refreshed every minute."
          },
          {
            ask: "Why didn't you send searches to the main database?",
            groups: [
              { label: "read copies share the reading work", words: ["copy", "copies", "replica", "replicas", "read", "reads", "share", "spread"] },
              { label: "the main database stays free for new posts", words: ["main", "primary", "writes", "write", "posts", "free", "busy", "overload", "protect"] }
            ],
            model: "searches are reads, so they go to read copies (each with its own index). That keeps the main database free to take the flood of new posts during breaking news."
          }
        ]
      },
      {
        type: "reveal", area: "design", title: "The reveal",
        text: "A simplified version of how big short-post networks are commonly built.",
        html: `<div class="flow">
          <span class="box">📱 App</span> ➜ <span class="box">🚦 Load balancers</span> ➜ <span class="box">🖥️ Timeline service</span> ➜ <span class="box">⚡ Precomputed timelines in memory</span><br>
          <span class="box">✍️ New post</span> ➜ <span class="box">🗄️ Post storage</span> + <span class="box">📬 Fan-out queue</span> ➜ <span class="box">👷 workers</span><br>
          <span class="box">🔎 Search</span> ➜ <span class="box">📇 Inverted index cluster</span><br>
          <span class="box">📈 Stream of posts</span> ➜ <span class="box">🧮 Trend counters</span>
        </div>`,
        notes: "🌍 <b>Good to know:</b> big short-post networks keep everyone's home timeline ready in memory (precomputed), and treat accounts with millions of followers specially, mixing their posts in when you read, just like PhotoGram's celebrities.",
        sources: [
          { label: "How Twitter's timelines work (talks and write-ups)", search: "Twitter timeline architecture fan-out Redis talk" },
          { label: "Inverted index explained", search: "inverted index explained search engine" }
        ]
      }
    ]
  },

  // ========================================================== 5.9
  "5.9": {
    world: 5, num: "5.9", icon: "📝", title: "CoDoc", concept: "rw-codoc", difficulty: 1520,
    intro: `<b>CoDoc</b> lets many people edit the same document at once (inspired by Google Docs). 📝 You see other people's cursors moving and their words appearing as they type.
            <br><br>The interviewer: <b>"Design CoDoc. A class of 50 students opens the same document and starts typing at the same moment."</b>`,
    stages: [
      {
        type: "questions", area: "requirements", title: "Ask the right questions",
        text: "Real-time collaboration has one really hard problem. Find it.",
        pick: 4,
        options: [
          { q: "What if two people type in the same spot at the same time?", good: true, a: "Both edits must survive, and everyone must end up seeing exactly the same document." },
          { q: "How quickly should others see my typing?", good: true, a: "Within a fraction of a second, or it feels broken." },
          { q: "Do we show other people's cursors?", good: true, a: "Yes, live cursors with names. Those updates are very frequent." },
          { q: "Can people keep typing if their internet drops for a moment?", good: true, a: "Yes, and their changes sync when they reconnect." },
          { q: "Which fonts should we support?", good: false, a: "A feature detail, not system design." },
          { q: "Should documents have a dark theme?", good: false, a: "A screen setting." },
          { q: "Can we print documents?", good: false, a: "Yes, but it doesn't affect the backend design." }
        ],
        summary: "📝 <b>Requirements:</b> simultaneous edits must merge without losing anyone's typing, changes appear in a fraction of a second, live cursors, and offline edits sync later."
      },
      {
        type: "choice", area: "estimation", title: "Think it through",
        text: "Collaboration is less about big numbers and more about getting it right.",
        questions: [
          {
            q: "Alice types 'cat' at position 5. At the same moment Bob deletes the word at position 2. If the server applies both changes naively, what can happen?",
            options: ["Nothing, it's fine", "Alice's word lands in the wrong place, and people end up with different documents"],
            answer: 1,
            why: "Bob's delete shifts everything left, so position 5 no longer means the same spot. Edits must be adjusted (transformed) to account for each other."
          },
          {
            q: "50 people each type about 3 characters a second. Edits per second for this one document?",
            options: ["About 15", "About 150", "About 1,500"],
            answer: 1,
            why: "50 × 3 = 150 small edits a second, each sent to the other 49 people. Small, frequent messages: keep connections open."
          },
          {
            q: "Should every single keystroke be written to the database right away?",
            options: ["Yes, every one", "No, keep the live document in memory and save snapshots plus a log of changes"],
            answer: 1,
            why: "The live document lives in the server's memory; changes are logged and saved in the background, with regular snapshots."
          }
        ]
      },
      {
        type: "build", area: "design", title: "Build it",
        level: {
          title: "CoDoc: build it",
          brief: `🟡 Typing in the shared document: <b>100 edits/s</b> &nbsp; 🔵 Live cursor updates: <b>300/s</b> &nbsp; 🔵 Opening documents: <b>400/s</b>
                  <br><br>✍️ At 8 seconds the whole class starts typing: edits and cursor updates ×4.
                  <br>Without edit merging, a quarter of edits clash and somebody's typing is lost.`,
          conflictText: "✍️ <b>{n} edits</b> clashed: two people changed the same spot at once and someone's typing was lost. Servers need 🪡 Edit merging.",
          nodes: [
            { id: "p1", type: "phone", x: 110, y: 160, label: "The class, typing", users: 50, fixed: true, pinned: true },
            { id: "p2", type: "phone", x: 110, y: 410, label: "People opening docs", fixed: true, pinned: true }
          ],
          edges: [],
          traffic: [
            { client: "p1", kind: "edit", rate: 100 },
            { client: "p1", kind: "cursor", rate: 300 },
            { client: "p2", kind: "opendoc", rate: 400 }
          ],
          spikes: [{ from: 8, to: 14, mult: 4, kinds: ["edit", "cursor"], text: "✍️ 50 students start typing at once!" }],
          tools: ["lb", "server", "merge", "cache", "database", "nosql", "queue", "worker"],
          lockedUntilRun: [],
          goals: [
            { metric: "conflicts", max: 0, label: "No one's typing is ever lost" },
            { metric: "errorRate", max: 0.02, label: "98% of requests succeed" },
            { metric: "avgLatency", max: 100, label: "Typing shows up in under 100 ms on average" }
          ],
          budget: 130,
          bonus: [{ metric: "crashes", max: 0, label: "Nothing crashes" }],
          meters: ["errors", "latency", "conflicts", "cost"],
          coach: [{ ready: true, text: "🛠️ Lots of tiny, fast updates, plus one hard rule: edits made at the same time must merge cleanly." }],
          hints: [
            "Phones ➜ Load balancer ➜ 2 servers. At the peak there are about 2,000 requests a second.",
            "Documents are flexible: store them in a Document DB, with a Cache in front for opening them.",
            "Drop 🪡 Edit merging on every server, so simultaneous edits are combined instead of clashing."
          ]
        }
      },
      {
        type: "interview", area: "tradeoffs", title: "Deep dive",
        questions: [
          {
            ask: "Two people type at exactly the same spot at the same time. How does everyone end up with the same document?",
            groups: [
              { label: "transform/merge edits (OT or CRDT)", words: ["transform", "operational", "ot", "crdt", "crdts", "merge", "merges", "adjust", "rebase"] },
              { label: "an agreed order (server decides / every copy follows the same rules)", words: ["order", "server", "sequence", "same rules", "agreed", "central", "decides", "version", "timestamp", "everyone"] }
            ],
            model: "each edit is described as an operation (insert 'cat' at 5). The server puts operations in one agreed order and transforms each one to account for edits that happened at the same time (operational transformation), or the document uses CRDTs that merge the same way on every device."
          },
          {
            ask: "How do other people see my typing within a fraction of a second?",
            groups: [
              { label: "open connections (WebSockets)", words: ["websocket", "websockets", "socket", "connection", "connected", "open", "persistent"] },
              { label: "the server broadcasts each small edit to everyone in the document", words: ["broadcast", "send", "sends", "push", "pushes", "everyone", "all", "others", "forward"] }
            ],
            model: "everyone in the document keeps an open connection to the same document server. Each small edit goes to that server, which orders it and immediately pushes it to everyone else."
          }
        ]
      },
      {
        type: "reveal", area: "design", title: "The reveal",
        text: "A simplified version of how collaborative editors are commonly built.",
        html: `<div class="flow">
          <span class="box">💻 Editors</span> ⇄ <span class="box">🔌 Open connections</span> ⇄ <span class="box">🖥️ Document server</span> <span class="tiny muted">one 'home' server per document</span><br>
          <span class="box">🖥️</span> <span class="tiny muted">orders + transforms edits (OT) or merges CRDTs</span><br>
          ➜ <span class="box">📜 Log of every change</span> + <span class="box">📸 Regular snapshots</span> ➜ <span class="box">📂 Document storage</span>
        </div>`,
        notes: "🌍 <b>Good to know:</b> big online editors use operational transformation (OT): a central server orders edits and adjusts them. Newer apps often use CRDTs, data structures that merge correctly on any device, even after working offline. Version history comes free from the log of changes.",
        sources: [
          { label: "Operational transformation explained", search: "operational transformation explained collaborative editing" },
          { label: "CRDTs explained", search: "CRDT explained conflict-free replicated data types" }
        ]
      }
    ]
  },

  // ========================================================== 5.10
  "5.10": {
    world: 5, num: "5.10", icon: "💳", title: "SafePay", concept: "rw-safepay", difficulty: 1530,
    intro: `<b>SafePay</b> moves money between people and shops (inspired by payment systems). 💳 Every payment must happen exactly once, and the numbers must always add up.
            <br><br>The interviewer: <b>"Design SafePay. And today, things go wrong: networks drop, servers die, even the database."</b>`,
    stages: [
      {
        type: "questions", area: "requirements", title: "Ask the right questions",
        text: "With money, correctness beats everything.",
        pick: 4,
        options: [
          { q: "Can a payment ever happen twice?", good: true, a: "Never. Not even if the network fails halfway through." },
          { q: "Can money ever disappear or appear from nowhere?", good: true, a: "Never. Every payment takes money from one account and adds it to another, and the totals must always match." },
          { q: "Must balances always be exactly right?", good: true, a: "Yes. Showing an old balance can cause real harm." },
          { q: "What if a server or the database dies?", good: true, a: "We must keep going, and never lose a payment that was confirmed." },
          { q: "Which currencies look nicest?", good: false, a: "Not a system question." },
          { q: "Should the app have confetti after paying?", good: false, a: "Fun, but not design." },
          { q: "What colour is the 'Pay' button?", good: false, a: "Green, probably. Doesn't matter here." }
        ],
        summary: "📝 <b>Requirements:</b> exactly-once payments, money is never lost or created, balances always exact, and the system survives failures."
      },
      {
        type: "choice", area: "estimation", title: "Think it through",
        text: "Payment systems are full of small but critical choices.",
        questions: [
          {
            q: "A payment request times out. The app retries. How does the server know it's the same payment?",
            options: ["It can't", "The app sends a unique idempotency key with the payment", "It checks if the amount is the same"],
            answer: 1,
            why: "Same amount doesn't mean same payment (you might really buy two coffees). A unique key per payment does."
          },
          {
            q: "Moving €10 from Ana to a shop: should 'take €10 from Ana' and 'give €10 to the shop' be saved separately?",
            options: ["Yes, one after the other", "No, both in one transaction: both happen, or neither does"],
            answer: 1,
            why: "If the system crashed between the two steps, money would vanish. A transaction makes them all-or-nothing."
          },
          {
            q: "Why do payment systems keep a ledger (a list of every money movement) instead of just updating balances?",
            options: ["It's old-fashioned", "Every balance can be checked and rebuilt from the history"],
            answer: 1,
            why: "Double-entry ledgers record every movement as a matching minus and plus. Sums can be checked, mistakes traced, and balances rebuilt."
          }
        ]
      },
      {
        type: "build", area: "design", title: "Build it",
        level: {
          title: "SafePay: build it",
          brief: `🟡 Payments: <b>100/s</b> on shaky networks (15% of answers get lost and the phone retries) &nbsp; 🩷 Balance checks: <b>300/s</b> (must be exact)
                  <br><br>💥 At 5 seconds a server dies. At 10 seconds the main database dies.
                  <br>Database and read copies 300/s.`,
          flaky: 0.15,
          nodes: [
            { id: "p1", type: "phone", x: 110, y: 160, label: "Paying", fixed: true, pinned: true },
            { id: "p2", type: "phone", x: 110, y: 410, label: "Checking balance", fixed: true, pinned: true }
          ],
          edges: [],
          traffic: [
            { client: "p1", kind: "payment", rate: 100 },
            { client: "p2", kind: "balance", rate: 300 }
          ],
          events: [
            { at: 5, type: "kill", target: "*server", what: "a server dies", text: "💀 A server just died!" },
            { at: 10, type: "kill", target: "*sql", what: "the main database dies", text: "💀 The main database just died!" }
          ],
          tools: ["lb", "server", "database", "nosql", "replica", "sync", "standby", "idem", "timeout", "cache"],
          lockedUntilRun: [],
          goals: [
            { metric: "duplicates", max: 0, label: "Nobody is charged twice" },
            { metric: "errorRate", max: 0.03, label: "97% of requests succeed (balances always exact)" },
            { metric: "maxClientLatency", max: 200, label: "Payers wait under 200 ms on average" }
          ],
          budget: 200,
          bonus: [{ metric: "crashes", max: 0, label: "Nothing crashes from overload" }],
          meters: ["errors", "latency", "duplicates", "cost"],
          coach: [{ ready: true, text: "🛠️ Everything you learned in World 4, in one design. Money needs SQL, exact reads, safe retries and spares." }],
          hints: [
            "Phones ➜ Load balancer ➜ 2 servers (one will die). 🔑 Idempotency keys on both. ⏲️ Short timeout on the paying phones.",
            "Money needs the strict rules of a SQL Database (not a Document DB). Database ➜ 🛟 Standby for when it dies.",
            "Balance checks: 400 requests a second is too much for one database. Add 2 Read copies with ⏱️ Sync copying (database ➜ copy, servers ➜ copy). A cache would show old balances."
          ]
        }
      },
      {
        type: "interview", area: "tradeoffs", title: "Deep dive",
        questions: [
          {
            ask: "The network drops right after the shop's payment went through, and the phone retries. Walk me through what happens.",
            groups: [
              { label: "the retry carries the same idempotency key", words: ["key", "idempotency", "idempotent", "unique", "id", "same request", "token"] },
              { label: "the server finds the earlier result and returns it, no new charge", words: ["already", "seen", "stored", "earlier", "previous", "same result", "return", "returns", "no charge", "not charged", "once"] }
            ],
            model: "the retry carries the same idempotency key. The server looks it up, sees the payment already succeeded, and returns the stored result instead of charging again."
          },
          {
            ask: "How do you make sure money is never lost or created by accident?",
            groups: [
              { label: "a transaction: both sides or nothing", words: ["transaction", "atomic", "all or nothing", "all-or-nothing", "both", "together", "rollback"] },
              { label: "a double-entry ledger that always balances", words: ["ledger", "double", "entry", "entries", "debit", "credit", "balance", "balances", "sum", "add up", "history", "audit", "reconcile"] }
            ],
            model: "each payment is a database transaction that writes matching debit and credit entries to a double-entry ledger, so the books always add up. Regular reconciliation jobs check the totals against banks."
          }
        ]
      },
      {
        type: "reveal", area: "design", title: "The reveal",
        text: "A simplified version of how payment systems are commonly built.",
        html: `<div class="flow">
          <span class="box">📱 App + 🔑 idempotency key</span> ➜ <span class="box">🚦 API gateway</span> ➜ <span class="box">🖥️ Payment service</span><br>
          ➜ <span class="box">🗄️ SQL ledger (double-entry)</span> 🔁 <span class="box">🛟 Standby</span> <span class="tiny muted">synchronous copies</span><br>
          ➜ <span class="box">📬 Queue</span> ➜ <span class="box">🏦 Banks and card networks</span> <span class="tiny muted">retries with the same key</span><br>
          <span class="box">🧾 Reconciliation jobs</span> <span class="tiny muted">check every total, every day</span>
        </div>`,
        notes: "🌍 <b>Good to know:</b> payment companies ask every app to send an idempotency key with each payment request, and they keep their money records in double-entry ledgers, the same idea accountants have used for over 500 years.",
        sources: [
          { label: "Idempotency keys in payment APIs", search: "idempotency keys payment API retries explained" },
          { label: "Double-entry ledger design", search: "double entry ledger system design payments" }
        ]
      }
    ]
  },

  // ========================================================== 5.11
  "5.11": {
    world: 5, num: "5.11", icon: "🔔", title: "PingMe", concept: "rw-pingme", difficulty: 1530,
    intro: `<b>PingMe</b> sends notifications to phones for other apps (inspired by notification systems). 🔔 Order updates, messages, breaking news alerts...
            <br><br>The interviewer: <b>"Design PingMe. A big customer just pressed 'send to everyone': 100 million alerts, right now. Don't break the app for everyone else."</b>`,
    stages: [
      {
        type: "questions", area: "requirements", title: "Ask the right questions",
        text: "Notifications look simple. They aren't.",
        pick: 4,
        options: [
          { q: "Must every alert arrive at the same instant?", good: true, a: "No. Within a few minutes is fine for a big broadcast." },
          { q: "Can someone get the same alert twice?", good: true, a: "We should avoid it. Duplicate alerts annoy people." },
          { q: "What if the phone company's push service is slow or refuses some?", good: true, a: "It happens. We must retry later, and respect their limits." },
          { q: "Do normal app users still need fast responses during a blast?", good: true, a: "Yes! The blast must not slow down everything else." },
          { q: "What sound should the notification make?", good: false, a: "The phone decides. Not our system." },
          { q: "Should alerts use emojis?", good: false, a: "Content, not design." },
          { q: "Which phone has the nicest notification screen?", good: false, a: "Not relevant." }
        ],
        summary: "📝 <b>Requirements:</b> huge bursts are OK to spread over minutes, avoid duplicates, retry failures politely, and keep the rest of the app fast."
      },
      {
        type: "choice", area: "estimation", title: "Napkin maths",
        text: "Rough numbers.",
        questions: [
          {
            q: "100 million alerts must go out within about 10 minutes (600 seconds). Roughly how many per second?",
            options: ["About 1,700", "About 170,000", "About 17 million"],
            answer: 1,
            why: "100,000,000 ÷ 600 ≈ 170,000 a second. That's a job for many workers pulling from a queue."
          },
          {
            q: "Phone push services limit how fast you can send. What should workers do when told 'slow down'?",
            options: ["Send faster", "Back off: wait a little longer each time, then retry", "Give up on that alert"],
            answer: 1,
            why: "Exponential backoff: wait 1s, then 2s, then 4s... It's polite and avoids hammering a struggling service."
          },
          {
            q: "Why must the blast go through a queue instead of being sent by the web servers directly?",
            options: ["Queues are faster", "So the burst waits its turn and the servers stay free for normal users", "No reason"],
            answer: 1,
            why: "The queue soaks up the burst. Workers drain it at a steady pace, and the servers that run the app aren't buried."
          }
        ]
      },
      {
        type: "build", area: "design", title: "Build it",
        level: {
          title: "PingMe: build it",
          brief: `🔵 Normal app users: <b>500/s</b> &nbsp; 🟡 Everyday alerts: <b>50/s</b>
                  <br><br>📣 From 3 to 6 seconds, a 'send to everyone' blast adds <b>2,000 alerts a second</b>.
                  <br>Servers 2,000/s. Each worker sends 100 alerts a second through the phone companies' push services.`,
          nodes: [
            { id: "p1", type: "phone", x: 110, y: 160, label: "App users", fixed: true, pinned: true },
            { id: "p2", type: "phone", x: 110, y: 410, label: "Customers sending alerts", fixed: true, pinned: true }
          ],
          edges: [],
          traffic: [
            { client: "p1", kind: "page", rate: 500 },
            { client: "p2", kind: "alert", rate: 50 },
            { client: "p2", kind: "alert", rate: 2000, from: 3, to: 6 }
          ],
          events: [{ at: 3, type: "banner", what: "the 100-million alert blast starts", text: "📣 'Send to everyone!' 100 million alerts incoming" }],
          capacity: { worker: 100 },
          tools: ["lb", "server", "queue", "worker", "ratelimit"],
          lockedUntilRun: [],
          goals: [
            { metric: "errorRate", max: 0.02, label: "98% of requests succeed" },
            { metric: "avgLatency", max: 100, label: "App users get answers in under 100 ms on average" },
            { metric: "backlog", max: 800, label: "The blast is (almost) all sent by the end: under 800 waiting" }
          ],
          budget: 130,
          bonus: [{ metric: "crashes", max: 0, label: "Nothing crashes" }],
          meters: ["errors", "latency", "backlog", "cost"],
          coach: [{ ready: true, text: "🛠️ A huge burst that's fine to send over a few seconds, and normal users who must not notice anything." }],
          hints: [
            "Phones ➜ Load balancer ➜ servers. During the blast, about 2,550 requests a second reach the servers: 2 servers, and a spare is wise.",
            "Servers ➜ Queue ➜ Workers. The queue takes the whole blast instantly.",
            "The blast is about 6,000 alerts. Workers send 100 a second each. 4 workers nearly clear it by the end, 5 clear it completely."
          ]
        }
      },
      {
        type: "interview", area: "tradeoffs", title: "Deep dive",
        questions: [
          {
            ask: "A worker sends an alert, but the push service doesn't answer. What should it do?",
            groups: [
              { label: "retry later with backoff", words: ["retry", "retries", "again", "backoff", "back off", "wait", "later", "exponential", "delay"] },
              { label: "track each alert's ID so retries don't send duplicates", words: ["id", "key", "unique", "duplicate", "duplicates", "twice", "once", "dedupe", "track", "mark", "sent"] }
            ],
            model: "put it back on the queue to retry with exponential backoff, and give up after a few tries (moving it to a 'dead letter' queue). Each alert has a unique ID, so if the first attempt actually worked, the retry is recognised and skipped."
          },
          {
            ask: "How do you stop one customer's giant blast from delaying everyone else's important alerts (like 'your taxi is here')?",
            groups: [
              { label: "separate queues or priorities", words: ["priority", "priorities", "separate", "different", "own queue", "queues", "lanes", "urgent", "important"] },
              { label: "limit how fast one customer can send", words: ["limit", "limits", "rate", "fair", "fairness", "quota", "per customer", "throttle", "share"] }
            ],
            model: "use separate queues (or priorities) so urgent, personal alerts skip ahead of bulk marketing blasts, and rate-limit each customer so one sender can't take all the workers."
          }
        ]
      },
      {
        type: "reveal", area: "design", title: "The reveal",
        text: "A simplified version of how notification systems are commonly built.",
        html: `<div class="flow">
          <span class="box">🏢 Apps sending alerts</span> ➜ <span class="box">🚧 Rate limits per customer</span> ➜ <span class="box">🖥️ Notification API</span><br>
          ➜ <span class="box">📬 Queues by priority</span> <span class="tiny muted">urgent / normal / bulk</span><br>
          ➜ <span class="box">👷👷👷 Sender workers</span> ➜ <span class="box">📲 Phone push services, email, SMS</span><br>
          <span class="box">🔁 Retry with backoff</span> ➜ <span class="box">⚰️ Dead-letter queue</span> <span class="tiny muted">for alerts that keep failing</span>
        </div>`,
        notes: "🌍 <b>Good to know:</b> phones don't receive alerts directly from apps. They go through the phone makers' push services, which apps must use and which have their own limits. Big senders spread huge broadcasts over minutes on purpose.",
        sources: [
          { label: "Notification system design", search: "notification system design queue retry priority" },
          { label: "Exponential backoff explained", search: "exponential backoff and jitter explained" }
        ]
      }
    ]
  },

  // ========================================================== 5.12
  "5.12": {
    world: 5, num: "5.12", icon: "🛡️", title: "Gatekeeper", concept: "rw-gatekeeper", difficulty: 1540,
    intro: `<b>Gatekeeper</b> is a rate-limiting service that protects other websites (inspired by rate limiters used by every big site). 🛡️
            <br><br>The interviewer: <b>"Design Gatekeeper. A botnet of 100 hacked computers is attacking a shop. Each one stays fairly slow, so it's harder to spot."</b>`,
    stages: [
      {
        type: "questions", area: "requirements", title: "Ask the right questions",
        text: "A rate limiter is simple until it isn't.",
        pick: 4,
        options: [
          { q: "What's the limit per user?", good: true, a: "Real shoppers send at most about 2 requests a second. We allow up to 5." },
          { q: "How much traffic hits the front door?", good: true, a: "About 7,000 requests a second during the attack, more than one limiter can handle." },
          { q: "Do the limiters share their counts?", good: true, a: "That's your choice. Think carefully about what happens if they don't." },
          { q: "Can the limiter itself slow down real customers?", good: true, a: "It mustn't. Checking a count should take about a millisecond." },
          { q: "What should the 'blocked' page say?", good: false, a: "'Too many requests, slow down.' Doesn't change the design." },
          { q: "Who wrote the botnet?", good: false, a: "We don't know. Doesn't change the design." },
          { q: "What colour is the shield?", good: false, a: "No logos in this game!" }
        ],
        summary: "📝 <b>Requirements:</b> limit 5 requests/s per user, 7,000 requests/s at the door (so several limiters), fast checks, never block real shoppers."
      },
      {
        type: "choice", area: "estimation", title: "Think it through",
        text: "The tricky part of rate limiting.",
        questions: [
          {
            q: "You run 3 limiters and traffic is spread evenly across them. Each keeps its own count and allows 5/s. How fast can one bot send before anyone blocks it?",
            options: ["5 a second", "15 a second", "Unlimited"],
            answer: 1,
            why: "Each limiter only sees a third of the bot's requests, so the bot can send 15 a second. Separate counts weaken the limit."
          },
          {
            q: "How do several limiters enforce ONE real limit?",
            options: ["Each guesses", "They share one fast counter store (like an in-memory cache)"],
            answer: 1,
            why: "A shared counter in a fast cache: every limiter adds to and checks the same number for each user."
          },
          {
            q: "Which rule is a simple, popular way to allow short bursts but cap the average?",
            options: ["Token bucket: tokens refill at a steady rate, each request spends one", "Block everyone after 9 PM", "Random blocking"],
            answer: 0,
            why: "A token bucket lets a user burst a little (spend saved tokens) but never exceed the refill rate for long."
          }
        ]
      },
      {
        type: "build", area: "design", title: "Build it",
        level: {
          title: "Gatekeeper: build it",
          brief: `🔵 Real shoppers (5,000 people): <b>1,000/s</b> in total &nbsp; 🔴 Botnet (100 machines): <b>6,000/s</b> in total
                  <br><br>The limit is 5 requests a second per user. Each rate limiter can check <b>4,000 requests a second</b>, so you need more than one.
                  <br>Clients send to every limiter you connect them to (spread evenly).`,
          rateLimit: 5,
          nodes: [
            { id: "p1", type: "phone", x: 110, y: 160, label: "Real shoppers", users: 5000, fixed: true, pinned: true },
            { id: "b1", type: "bot", x: 110, y: 410, label: "Botnet (100 machines)", users: 100, fixed: true, pinned: true }
          ],
          edges: [],
          traffic: [
            { client: "p1", kind: "page", rate: 1000 },
            { client: "b1", kind: "spam", rate: 6000 }
          ],
          capacity: { ratelimit: 4000 },
          tools: ["ratelimit", "cache", "lb", "server"],
          lockedUntilRun: [],
          goals: [
            { metric: "errorRate", max: 0.01, label: "99% of real shoppers get through" },
            { metric: "botBlockedPct", min: 85, label: "Block at least 85% of the botnet" }
          ],
          budget: 90,
          bonus: [{ metric: "avgLatency", max: 60, label: "Shoppers' average response under 60 ms" }],
          meters: ["errors", "latency", "bots", "cost"],
          coach: [{ ready: true, text: "🛠️ 7,000 requests a second, 4,000 per limiter. And remember the napkin maths: separate counts make a weaker limit." }],
          hints: [
            "Use 2 or 3 Rate limiters. Connect BOTH the shoppers and the botnet to every limiter, and every limiter ➜ Load balancer ➜ servers.",
            "Each limiter on its own sees only part of each bot's traffic. Connect every limiter ➜ one Cache: a shared counter.",
            "After blocking, about 1,500 requests a second reach the servers: 1 server could do it, 2 is safer."
          ]
        }
      },
      {
        type: "interview", area: "tradeoffs", title: "Deep dive",
        questions: [
          {
            ask: "Why did your limiters need a shared counter?",
            groups: [
              { label: "each limiter only sees part of a user's traffic", words: ["part", "only sees", "split", "spread", "each", "separate", "own count", "divided", "third", "half"] },
              { label: "a shared store gives one true count per user", words: ["shared", "share", "one count", "same", "central", "cache", "redis", "counter", "single", "together"] }
            ],
            model: "traffic is spread across limiters, so each one only sees part of each user's requests and the real limit becomes several times higher. A shared counter in a fast cache gives every limiter the same, true count."
          },
          {
            ask: "Which rate-limiting rule would you use, and why?",
            groups: [
              { label: "names an algorithm (token bucket, leaky bucket, sliding window, fixed window)", words: ["token", "bucket", "leaky", "sliding", "window", "fixed window", "counter"] },
              { label: "explains bursts vs steady rate", words: ["burst", "bursts", "steady", "average", "refill", "rate", "smooth", "edge", "boundary", "spike"] }
            ],
            model: "a token bucket: each user's bucket refills at 5 tokens a second and holds up to, say, 10. Short bursts are fine, but the long-run average can't exceed the limit. A sliding window is another good choice that avoids bursts at window edges."
          }
        ]
      },
      {
        type: "reveal", area: "design", title: "The reveal",
        text: "A simplified version of how large-scale rate limiting is commonly built.",
        html: `<div class="flow">
          <span class="box">🌍 Traffic</span> ➜ <span class="box">🚧🚧🚧 Rate limiters at the edge</span><br>
          ⇅ <span class="box">⚡ Shared counter store (in-memory)</span> <span class="tiny muted">one count per user / IP / API key</span><br>
          ➜ <span class="box">🚦 Load balancer</span> ➜ <span class="box">🖥️ Servers</span><br>
          <span class="box">📜 Rules</span> <span class="tiny muted">token bucket or sliding window, different limits per route</span>
        </div>`,
        notes: "🌍 <b>Good to know:</b> many sites keep rate-limit counters in an in-memory store shared by every limiter. Big content networks also spot botnets by looking at patterns across many machines, not just per-machine speed.",
        sources: [
          { label: "Rate limiting algorithms (token bucket, sliding window)", search: "rate limiting algorithms token bucket sliding window explained" },
          { label: "Distributed rate limiter design", search: "distributed rate limiter design shared counter Redis" }
        ]
      }
    ]
  }
});
