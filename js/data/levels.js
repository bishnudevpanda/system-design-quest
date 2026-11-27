// ============================================================
// LEVELS: all the content for each level lives here.
// You can change the story, numbers and goals without touching
// the game engine.
//
// Canvas size is 1000 x 560. x/y are the CENTRE of each part.
// Metrics you can use in goals / bonus:
//   errorRate (0..1), avgLatency (ms), maxClientLatency (ms),
//   lostData (count), crashes (count), storagePct (0..100),
//   cost ($/month), count:<type>  e.g. count:server
// ============================================================
window.SDQ = window.SDQ || {};

SDQ.WORLDS = [
  {
    id: 1, title: "World 1: How the internet works",
    desc: "Follow one request from a phone to a server and back.",
    items: ["1.1", "1.2", "1.3", "1.4", "boss1"]
  },
  {
    id: 2, title: "World 2: Building blocks",
    desc: "Fill your toolbox with the core parts every system uses.",
    items: ["2.1", "2.2", "2.3", "2.4", "2.5", "2.6", "2.7", "boss2"]
  },
  {
    id: 3, title: "World 3: Scaling",
    desc: "Traffic grows from hundreds of users to millions. Make your system grow with it.",
    items: ["3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "3.7", "3.8", "boss3"]
  },
  {
    id: 4, title: "World 4: Advanced",
    desc: "Too much data for one machine, parts that die, whole data centres going dark. Build systems that survive.",
    items: ["4.1", "4.2", "4.3", "4.4", "4.5", "4.6", "4.7", "4.8", "boss4"]
  },
  {
    id: 5, title: "World 5: Real-world bosses",
    desc: "Design famous kinds of apps, survive their wildest real-world moment, then see how they're usually built.",
    items: ["5.1", "5.2", "5.3", "5.4", "5.5", "5.6", "5.7", "5.8", "5.9", "5.10", "5.11", "5.12"]
  },
  {
    id: 6, title: "World 6: Interview arena",
    desc: "Full mock interviews against the clock. Vague prompts, follow-up questions about YOUR design, a surprise requirement change, and a scorecard like real hiring teams use.",
    items: ["6.1", "6.2", "6.3", "6.4", "6.5", "6.6"]
  }
];

// Shown on the map as "coming later". They never block progress.
SDQ.COMING_SOON = {
  "2.2": "Old news",
  "2.6": "A clear menu",
  "2.7": "Don't charge twice"
};

SDQ.LEVELS = {
  // ---------------------------------------------------------- 1.1
  "1.1": {
    world: 1, num: "1.1", title: "Hello, server", concept: "client-server", difficulty: 800,
    brief: `You just opened a tiny bakery called <b>Crumbs</b> 🧁. A customer wants to see your menu on their phone.
            <br><br>The phone sends a <b>request</b> (a question) out into the internet... but is anyone there to answer it?`,
    firstRunTip: "👋 Your customer's phone is on the left. Press <b>▶ Run</b> to see what happens when it asks for your menu.",
    nodes: [
      { id: "p1", type: "phone", x: 190, y: 280, label: "A customer", fixed: true, pinned: true }
    ],
    edges: [],
    traffic: [{ client: "p1", kind: "page", rate: 4 }],
    capacity: { server: 50 },
    tools: ["server"],
    lockedUntilRun: ["server"],
    unlockText: "Nobody answered! Every request needs something on the other end that is always on and ready to reply. That's a <b>server</b>.",
    goals: [{ metric: "errorRate", max: 0.001, label: "Every request gets an answer" }],
    budget: 30,
    bonus: [{ metric: "count:server", min: 1, max: 1, label: "Use exactly one server" }],
    meters: ["errors", "latency", "cost"],
    coach: [
      { node: "server", text: "Drag the 🖥️ <b>Server</b> from the toolbox onto the canvas (or just click it)." },
      { edge: ["phone", "server"], text: "Now connect them: drag from the <b>blue dot</b> on the right side of the phone onto the server." },
      { ready: true, text: "All set! Press <b>▶ Run</b> and watch the requests travel to the server and back." }
    ],
    hints: [
      "The phone needs something to talk to. Add a Server from the toolbox.",
      "Parts only talk if they're connected. Drag from the phone's blue dot to the server to draw an arrow.",
      "Arrows go from the one who asks to the one who answers: phone ➜ server."
    ]
  },

  // ---------------------------------------------------------- 1.2
  "1.2": {
    world: 1, num: "1.2", title: "The internet's phone book", concept: "dns", difficulty: 850,
    brief: `Crumbs is getting popular! Your server lives at the address <b>93.184.216.34</b>. Computers find each other with number addresses like this, called <b>IP addresses</b>.
            <br><br>But your customers type <b>bakery.com</b>. Their phones have no idea which number that is...`,
    firstRunTip: "The phones are connected to your server already. Press <b>▶ Run</b> and see if they can find it.",
    needsDns: true,
    nodes: [
      { id: "p1", type: "phone", x: 170, y: 160, label: "Customers", fixed: true, pinned: true },
      { id: "p2", type: "phone", x: 170, y: 410, label: "More customers", fixed: true, pinned: true },
      { id: "s1", type: "server", x: 760, y: 285, label: "bakery.com server", fixed: true }
    ],
    edges: [{ from: "p1", to: "s1" }, { from: "p2", to: "s1" }],
    traffic: [{ client: "p1", kind: "page", rate: 4 }, { client: "p2", kind: "page", rate: 4 }],
    tools: ["dns"],
    lockedUntilRun: ["dns"],
    unlockText: "The phones knew the <i>name</i> bakery.com, but not the <i>number</i> address. They need a <b>phone book</b> that turns names into addresses. On the internet it's called <b>DNS</b>.",
    goals: [{ metric: "errorRate", max: 0.001, label: "Every phone finds the server" }],
    budget: 25,
    bonus: [{ metric: "count:dns", min: 1, max: 1, label: "Share one phone book between both phones" }],
    meters: ["errors", "latency", "cost"],
    coach: [
      { node: "dns", text: "Add the 📖 <b>Phone book</b> (DNS) to the canvas." },
      { edge: ["phone", "dns"], all: true, text: "Connect <b>each</b> phone to the phone book, so they can look up bakery.com." },
      { ready: true, text: "Press <b>▶ Run</b>. Watch each request visit the phone book first, then the server." }
    ],
    hints: [
      "Phones must look up the address before they can reach the server. Add the Phone book (DNS).",
      "Both phones need an arrow to the phone book. One phone book can serve everyone.",
      "Keep the existing arrows to the server. The phone asks DNS first, then goes to the server."
    ]
  },

  // ---------------------------------------------------------- 1.3
  "1.3": {
    world: 1, num: "1.3", title: "Don't forget my order", concept: "persistence", difficulty: 900,
    brief: `Customers can now <b>order cakes</b> online! 🎂 Right now your server keeps every order in its <b>memory</b>.
            <br><br>Tonight the server will <b>restart twice</b> to install updates. Servers do this all the time. What happens to the orders?
            <br><br><span class="muted tiny">(The phone book is still working in the background. We'll hide it from now on to keep things tidy.)</span>`,
    firstRunTip: "Press <b>▶ Run</b> and keep an eye on the <b>Lost orders</b> meter at the top.",
    serverMemory: true,
    nodes: [
      { id: "p1", type: "phone", x: 170, y: 160, label: "Customers", fixed: true, pinned: true },
      { id: "p2", type: "phone", x: 170, y: 410, label: "More customers", fixed: true, pinned: true },
      { id: "s1", type: "server", x: 500, y: 285, fixed: true }
    ],
    edges: [{ from: "p1", to: "s1" }, { from: "p2", to: "s1" }],
    traffic: [{ client: "p1", kind: "order", rate: 3 }, { client: "p2", kind: "order", rate: 3 }],
    events: [
      { at: 7, type: "restart", target: "s1", text: "🔄 The server is restarting to install an update" },
      { at: 14, type: "restart", target: "s1", text: "🔄 Another update! The server restarts again" }
    ],
    tools: ["database"],
    lockedUntilRun: ["database"],
    unlockText: "Every restart wiped the server's memory, and the orders with it. 😱 You need something that <b>writes data down</b> so it survives restarts: a <b>database</b>.",
    goals: [
      { metric: "lostData", max: 0, label: "No orders are lost" },
      { metric: "errorRate", max: 0.1, label: "At least 90% of requests succeed" }
    ],
    budget: 55,
    bonus: [{ metric: "avgLatency", max: 80, label: "Average response under 80 ms" }],
    meters: ["errors", "latency", "lost", "cost"],
    coach: [
      { node: "database", text: "Add a 🗄️ <b>Database</b> to the canvas." },
      { edge: ["server", "database"], text: "Connect the <b>server</b> to the database (drag from the server's blue dot)." },
      { ready: true, text: "Press <b>▶ Run</b>. The server will still restart, but this time the orders are safe." }
    ],
    hints: [
      "The server's memory is wiped when it restarts. Orders need to be stored somewhere permanent.",
      "Add a Database and connect the server to it. The server then saves every order there.",
      "For the bonus: keep the database close to the server. Shorter arrows mean less travel time."
    ]
  },

  // ---------------------------------------------------------- 1.4
  "1.4": {
    world: 1, num: "1.4", title: "Far, far away", concept: "latency", difficulty: 950,
    brief: `Crumbs went viral in <b>Asia</b>! 🌏 Most of your customers now live there, but your server is still in <b>America</b>.
            <br><br>Data travels fast, but not instantly. The further it goes, the longer customers wait. This wait is called <b>latency</b>, and it's measured in milliseconds (ms).`,
    firstRunTip: "Press <b>▶ Run</b>. Then look at the ⏱ time under each group of customers.",
    pickNearest: true,
    msPerPx: 0.45,
    regions: [
      { x: 10, w: 460, label: "AMERICA", color: "rgba(56,189,248,.06)", stroke: "rgba(56,189,248,.35)" },
      { x: 530, w: 460, label: "ASIA", color: "rgba(251,191,36,.06)", stroke: "rgba(251,191,36,.35)" }
    ],
    nodes: [
      { id: "pUS", type: "phone", x: 120, y: 285, label: "Customers in America", fixed: true, pinned: true },
      { id: "pA1", type: "phone", x: 870, y: 165, label: "Customers in Asia", fixed: true, pinned: true },
      { id: "pA2", type: "phone", x: 870, y: 405, label: "More in Asia", fixed: true, pinned: true },
      { id: "s1", type: "server", x: 310, y: 285, fixed: true }
    ],
    edges: [{ from: "pUS", to: "s1" }, { from: "pA1", to: "s1" }, { from: "pA2", to: "s1" }],
    traffic: [
      { client: "pUS", kind: "page", rate: 2 },
      { client: "pA1", kind: "page", rate: 4 },
      { client: "pA2", kind: "page", rate: 4 }
    ],
    tools: ["server"],
    lockedUntilRun: [],
    goals: [
      { metric: "avgLatency", max: 300, label: "Average wait under 300 ms" },
      { metric: "errorRate", max: 0.001, label: "Every request gets an answer" }
    ],
    budget: 45,
    bonus: [{ metric: "maxClientLatency", max: 200, label: "Every customer group waits under 200 ms" }],
    meters: ["latency", "errors", "cost"],
    coach: [
      { ready: true, text: "💡 You can <b>drag the server</b> to move it, which is like picking which country it lives in. Phones always use the <b>nearest</b> server they're connected to." }
    ],
    hints: [
      "Most customers are in Asia. What if the server lived closer to them?",
      "Drag the server into the Asia area, then press Run again.",
      "For the bonus: add a second server, one in each area, and connect every phone to the one near it."
    ]
  },
  // ================================================== WORLD 2
  // ---------------------------------------------------------- 2.1
  "2.1": {
    world: 2, num: "2.1", title: "Remember the answer", concept: "caching", difficulty: 1000,
    brief: `It's lunchtime and <b>1,000 people a second</b> are checking today's menu at Crumbs. 🍔
            <br><br>Every single request makes the server ask the database the <i>exact same question</i>: "what's on the menu today?" Your database can only answer <b>400 questions a second</b>...`,
    firstRunTip: "Press <b>▶ Run</b> and watch the <b>database</b>. The number on it shows requests per second.",
    nodes: [
      { id: "p1", type: "phone", x: 150, y: 130, label: "Lunch crowd", fixed: true, pinned: true },
      { id: "p2", type: "phone", x: 150, y: 285, label: "Office workers", fixed: true, pinned: true },
      { id: "p3", type: "phone", x: 150, y: 440, label: "Students", fixed: true, pinned: true },
      { id: "s1", type: "server", x: 440, y: 285, fixed: true },
      { id: "d1", type: "database", x: 820, y: 285, fixed: true }
    ],
    edges: [{ from: "p1", to: "s1" }, { from: "p2", to: "s1" }, { from: "p3", to: "s1" }, { from: "s1", to: "d1" }],
    traffic: [
      { client: "p1", kind: "read", rate: 350 },
      { client: "p2", kind: "read", rate: 350 },
      { client: "p3", kind: "read", rate: 350 }
    ],
    spikes: [{ from: 12, to: 16, mult: 1.8, text: "🍔 Lunch rush! Traffic almost doubles" }],
    capacity: { database: 400 },
    tools: ["cache"],
    lockedUntilRun: ["cache"],
    unlockText: "The database was asked the same question over 1,000 times a second and melted. 🔥 But the answer is always the same! What if something <b>remembered</b> it? That's a <b>cache</b>: it answers about 9 out of 10 requests itself.",
    goals: [
      { metric: "errorRate", max: 0.01, label: "At least 99% of requests succeed" },
      { metric: "avgLatency", max: 100, label: "Average response under 100 ms" }
    ],
    budget: 70,
    bonus: [{ metric: "crashes", max: 0, label: "Nothing crashes, even in the lunch rush" }],
    meters: ["errors", "latency", "cost"],
    coach: [
      { node: "cache", text: "Add the ⚡ <b>Cache</b> to the canvas, somewhere between the server and the database." },
      { edge: ["server", "cache"], text: "Connect the <b>server</b> to the cache. The server will check the cache first." },
      { ready: true, text: "Press <b>▶ Run</b>. Most requests now stop at the cache (⚡) and never bother the database." }
    ],
    hints: [
      "The database is overloaded with the same question. Something needs to remember the answer.",
      "Add a Cache and connect the server to it. The server asks the cache first; only misses go to the database.",
      "Keep the server ➜ database arrow too (or connect cache ➜ database), so cache misses can still reach the database."
    ]
  },

  // ---------------------------------------------------------- 2.3
  "2.3": {
    world: 2, num: "2.3", title: "Tables or folders?", concept: "database-types", difficulty: 1050,
    brief: `Crumbs now sells more than cakes: mugs, gift boxes, birthday candles... 🕯️ The shop owner adds new products all day.
            <br><br>Your database stores everything in <b>tables</b> with fixed columns, like a spreadsheet. This kind is called a <b>SQL database</b>. It's perfect for orders. But a mug has a <i>size</i>, a cake has <i>toppings</i>, a gift box has <i>contents</i>... Will they fit?`,
    firstRunTip: "Press <b>▶ Run</b> and watch what happens to the shop owner's purple requests.",
    nodes: [
      { id: "p1", type: "phone", x: 150, y: 160, label: "Shop owner", fixed: true, pinned: true },
      { id: "p2", type: "phone", x: 150, y: 410, label: "Customers", fixed: true, pinned: true },
      { id: "s1", type: "server", x: 450, y: 285, fixed: true },
      { id: "d1", type: "database", x: 820, y: 400, label: "SQL database", fixed: true }
    ],
    edges: [{ from: "p1", to: "s1" }, { from: "p2", to: "s1" }, { from: "s1", to: "d1" }],
    traffic: [
      { client: "p1", kind: "product", rate: 20 },
      { client: "p2", kind: "order", rate: 40 }
    ],
    tools: ["nosql"],
    lockedUntilRun: ["nosql"],
    unlockText: "Lots of products didn't fit the table's fixed columns. 🧩 Products come in all shapes. A <b>document database</b> (also called <b>NoSQL</b>) stores each item as a flexible document, so every product can have its own shape.",
    goals: [{ metric: "errorRate", max: 0.02, label: "At least 98% of saves work" }],
    budget: 85,
    bonus: [{ metric: "errorRate", max: 0.002, label: "Zero failed saves" }],
    meters: ["errors", "latency", "cost"],
    coach: [
      { node: "nosql", text: "Add the 📂 <b>Document DB</b> (NoSQL) to the canvas." },
      { edge: ["server", "nosql"], text: "Connect the <b>server</b> to it. Keep the SQL database too!" },
      { ready: true, text: "Press <b>▶ Run</b>. The server sends products to the document DB and orders to the SQL database." }
    ],
    hints: [
      "Products have all kinds of shapes. A database with fixed columns can't hold them all.",
      "Add the Document DB (NoSQL) and connect the server to it. The server will put products there.",
      "Keep orders in the SQL database: money and orders need its strict rules. Use both!"
    ]
  },

  // ---------------------------------------------------------- 2.4
  "2.4": {
    world: 2, num: "2.4", title: "Find it fast", concept: "indexing", difficulty: 1050,
    brief: `Crumbs has saved <b>10 million orders</b> over the years. 📚 Customers love the new "find my past orders" button.
            <br><br>But to find one customer's orders, the database reads <i>every single row</i>, like reading a whole encyclopedia to find one word. Each search takes almost 2 seconds and keeps the database very busy.`,
    firstRunTip: "Press <b>▶ Run</b> and look at the <b>response time</b> and the database's load.",
    nodes: [
      { id: "p1", type: "phone", x: 150, y: 160, label: "Searching customers", fixed: true, pinned: true },
      { id: "p2", type: "phone", x: 150, y: 410, label: "New orders", fixed: true, pinned: true },
      { id: "s1", type: "server", x: 450, y: 285, fixed: true },
      { id: "d1", type: "database", x: 800, y: 285, label: "10M orders", fixed: true }
    ],
    edges: [{ from: "p1", to: "s1" }, { from: "p2", to: "s1" }, { from: "s1", to: "d1" }],
    traffic: [
      { client: "p1", kind: "search", rate: 12 },
      { client: "p2", kind: "order", rate: 30 }
    ],
    spikes: [{ from: 12, to: 16, mult: 2.5, kinds: ["search"], text: "📅 End of month: everyone checks their orders!" }],
    tools: ["index"],
    lockedUntilRun: ["index"],
    unlockText: "Each search read all 10 million rows: slow for customers, and exhausting for the database. 🐢 An <b>index</b> is a sorted shortcut, like the index at the back of a book. Drop it <b>onto</b> the database.",
    goals: [
      { metric: "avgLatency", max: 150, label: "Average response under 150 ms" },
      { metric: "errorRate", max: 0.01, label: "At least 99% of requests succeed" }
    ],
    budget: 60,
    bonus: [{ metric: "crashes", max: 0, label: "The database survives the end-of-month rush" }],
    meters: ["latency", "errors", "cost"],
    coach: [
      { addon: "index", text: "Drag the 📇 <b>Index</b> from the toolbox and drop it <b>right on top of</b> the database (or just click it)." },
      { ready: true, text: "The database now has an index 📇. Press <b>▶ Run</b> and watch the response time." }
    ],
    hints: [
      "Searching reads every row. What would make finding rows faster?",
      "Drag the Index from the toolbox and drop it onto the database. A 📇 badge appears on it.",
      "An index isn't a separate box: it lives inside the database, like the index lives inside a book."
    ]
  },

  // ---------------------------------------------------------- 2.5
  "2.5": {
    world: 2, num: "2.5", title: "Where do photos go?", concept: "object-storage", difficulty: 1100,
    brief: `New feature: customers can upload <b>photos</b> of their cakes! 📸 Everyone loves it.
            <br><br>Right now the photos are saved in the database, next to the menu and orders. But a photo is about <b>1,000 times bigger</b> than an order. The database has limited space...`,
    firstRunTip: "Press <b>▶ Run</b> and keep an eye on the <b>DB storage</b> meter at the top.",
    nodes: [
      { id: "p1", type: "phone", x: 150, y: 160, label: "Menu readers", fixed: true, pinned: true },
      { id: "p2", type: "phone", x: 150, y: 410, label: "Photo uploads", fixed: true, pinned: true },
      { id: "s1", type: "server", x: 450, y: 285, fixed: true },
      { id: "d1", type: "database", x: 800, y: 170, fixed: true }
    ],
    edges: [{ from: "p1", to: "s1" }, { from: "p2", to: "s1" }, { from: "s1", to: "d1" }],
    traffic: [
      { client: "p1", kind: "read", rate: 60 },
      { client: "p2", kind: "photo", rate: 12 }
    ],
    storageMax: { database: 120 },
    tools: ["objectstore"],
    lockedUntilRun: ["objectstore"],
    unlockText: "The photos filled the database up in seconds, and then every new upload failed. 📦 Big files need their own home: <b>object storage</b>, a huge and cheap bucket made for photos and videos.",
    goals: [
      { metric: "errorRate", max: 0.01, label: "At least 99% of requests succeed" },
      { metric: "storagePct", max: 90, label: "The database stays under 90% full" }
    ],
    budget: 60,
    bonus: [{ metric: "avgLatency", max: 70, label: "Average response under 70 ms" }],
    meters: ["errors", "storage", "latency", "cost"],
    coach: [
      { node: "objectstore", text: "Add the 🪣 <b>Object storage</b> bucket to the canvas." },
      { edge: ["server", "objectstore"], text: "Connect the <b>server</b> to the bucket. Keep the database for the menu!" },
      { ready: true, text: "Press <b>▶ Run</b>. Photos (green dots) now go to the bucket; the menu stays in the database." }
    ],
    hints: [
      "Photos are huge. The database is meant for small, organised data.",
      "Add Object storage and connect the server to it. The server sends photos there automatically.",
      "Keep the server ➜ database arrow: the menu still lives in the database."
    ]
  },
  // ================================================== WORLD 3
  // ---------------------------------------------------------- 3.1
  "3.1": {
    world: 3, num: "3.1", title: "Bigger or more?", concept: "scaling", difficulty: 1100,
    brief: `Crumbs was on <b>TV</b>! 📺 Suddenly <b>1,500 people a second</b> are opening the website.
            <br><br>Your one server can handle about <b>500 a second</b>. It's going to have a very bad day...`,
    firstRunTip: "Press <b>▶ Run</b> and watch the server's health bar.",
    nodes: [
      { id: "p1", type: "phone", x: 150, y: 130, label: "TV viewers", fixed: true, pinned: true },
      { id: "p2", type: "phone", x: 150, y: 285, label: "Fans", fixed: true, pinned: true },
      { id: "p3", type: "phone", x: 150, y: 440, label: "Curious people", fixed: true, pinned: true },
      { id: "s1", type: "server", x: 560, y: 285, fixed: true }
    ],
    edges: [{ from: "p1", to: "s1" }, { from: "p2", to: "s1" }, { from: "p3", to: "s1" }],
    traffic: [
      { client: "p1", kind: "page", rate: 500 },
      { client: "p2", kind: "page", rate: 500 },
      { client: "p3", kind: "page", rate: 500 }
    ],
    spikes: [{ from: 12, to: 16, mult: 1.25, text: "📺 The ad plays again! More visitors" }],
    capacity: { server: 500 },
    tools: ["upgrade"],
    lockedUntilRun: ["upgrade"],
    unlockText: "Three times more traffic than the server can take. 🔥 The quickest fix: swap it for a <b>bigger, more powerful machine</b>. This is called <b>scaling up</b> (or vertical scaling).",
    goals: [
      { metric: "errorRate", max: 0.01, label: "At least 99% of visitors get the page" },
      { metric: "avgLatency", max: 100, label: "Average response under 100 ms" }
    ],
    budget: 130,
    bonus: [{ metric: "crashes", max: 0, label: "Nothing crashes when the ad plays again" }],
    meters: ["errors", "latency", "cost"],
    coach: [
      { addon: "upgrade", text: "Drag the ⬆️ <b>Bigger machine</b> and drop it <b>onto the server</b> (or just click it)." },
      { ready: true, text: "Your server is now 4× more powerful. Press <b>▶ Run</b>!" }
    ],
    hints: [
      "The server gets 3× more requests than it can handle. Can you make it stronger?",
      "Drop the Bigger machine upgrade onto the server. It becomes 4× more powerful.",
      "Notice the price: $100 a month. Big machines cost a lot, and there's always a biggest size. Next level shows another way."
    ]
  },

  // ---------------------------------------------------------- 3.2
  "3.2": {
    world: 3, num: "3.2", title: "The traffic cop", concept: "load-balancing", difficulty: 1150,
    brief: `Crumbs is now a national chain! 🏪 <b>3,000 visits a second</b>, and you already own the <b>biggest machine</b> you can buy (800 a second).
            <br><br>So you bought <b>more servers</b> instead. That's <b>scaling out</b>. But phones only know one address... so every request still goes to server 1.`,
    firstRunTip: "Three servers, but look where the traffic goes. Press <b>▶ Run</b>.",
    nodes: [
      { id: "p1", type: "phone", x: 130, y: 130, label: "North", fixed: true, pinned: true },
      { id: "p2", type: "phone", x: 130, y: 285, label: "Middle", fixed: true, pinned: true },
      { id: "p3", type: "phone", x: 130, y: 440, label: "South", fixed: true, pinned: true },
      { id: "s1", type: "server", x: 700, y: 110, label: "Server 1" },
      { id: "s2", type: "server", x: 700, y: 285, label: "Server 2" },
      { id: "s3", type: "server", x: 700, y: 460, label: "Server 3" }
    ],
    edges: [{ from: "p1", to: "s1" }, { from: "p2", to: "s1" }, { from: "p3", to: "s1" }],
    traffic: [
      { client: "p1", kind: "page", rate: 1000 },
      { client: "p2", kind: "page", rate: 1000 },
      { client: "p3", kind: "page", rate: 1000 }
    ],
    events: [{ at: 17, type: "kill", target: "*server", text: "💀 Oh no! One of your servers just died" }],
    capacity: { server: 800 },
    tools: ["lb", "server"],
    lockedUntilRun: ["lb"],
    unlockText: "Server 1 did all the work while servers 2 and 3 sat idle. 😴 You need a <b>load balancer</b>: a traffic cop that stands in front of all your servers and spreads requests evenly.",
    goals: [
      { metric: "errorRate", max: 0.05, label: "At least 95% of visits succeed" },
      { metric: "avgLatency", max: 150, label: "Average response under 150 ms" }
    ],
    budget: 115,
    bonus: [{ metric: "errorRate", max: 0.005, label: "Even when a server dies, almost nothing fails" }],
    meters: ["errors", "latency", "cost"],
    coach: [
      { node: "lb", text: "Add the 🚦 <b>Load balancer</b> between the phones and the servers." },
      { edge: ["phone", "lb"], all: true, text: "Connect <b>every phone</b> to the load balancer." },
      { edge: ["lb", "server"], text: "Now connect the load balancer to <b>each server</b> (drag from its blue dot, once per server)." },
      { ready: true, text: "Press <b>▶ Run</b>. Is 3 servers × 800 enough for 3,000 a second? Add servers if not." }
    ],
    hints: [
      "Phones send everything to the one server they're connected to. Something needs to split the traffic.",
      "Connect phones ➜ load balancer ➜ every server. The load balancer spreads requests evenly.",
      "3 servers × 800 = 2,400 a second, but 3,000 arrive. You need at least 4 servers.",
      "For the bonus: one server will die near the end. Have one spare server, so the others can cope (the load balancer skips dead servers)."
    ]
  },

  // ---------------------------------------------------------- 3.3
  "3.3": {
    world: 3, num: "3.3", title: "Who are you again?", concept: "stateless", difficulty: 1150,
    brief: `Customers can now <b>log in</b> to see their rewards. 🎁 Your load balancer spreads them over 3 servers.
            <br><br>When someone logs in, the server they reached remembers them. But their next click may land on a <i>different</i> server, which has never heard of them...`,
    firstRunTip: "Press <b>▶ Run</b> and watch how many logged-in customers get kicked out.",
    nodes: [
      { id: "p1", type: "phone", x: 130, y: 160, label: "Members", fixed: true, pinned: true },
      { id: "p2", type: "phone", x: 130, y: 410, label: "More members", fixed: true, pinned: true },
      { id: "lb1", type: "lb", x: 380, y: 285, fixed: true },
      { id: "s1", type: "server", x: 640, y: 110, label: "Server 1", fixed: true },
      { id: "s2", type: "server", x: 640, y: 285, label: "Server 2", fixed: true },
      { id: "s3", type: "server", x: 640, y: 460, label: "Server 3", fixed: true }
    ],
    edges: [{ from: "p1", to: "lb1" }, { from: "p2", to: "lb1" }, { from: "lb1", to: "s1" }, { from: "lb1", to: "s2" }, { from: "lb1", to: "s3" }],
    traffic: [
      { client: "p1", kind: "account", rate: 450 },
      { client: "p2", kind: "account", rate: 450 }
    ],
    capacity: { server: 800 },
    tools: ["session"],
    lockedUntilRun: ["session"],
    unlockText: "Two out of three clicks landed on a server that didn't remember the customer, so they were logged out. 😤 Fix: servers should forget nothing important. Keep logins in one <b>shared session store</b> that every server can check. Servers that keep no memory of their own are called <b>stateless</b>.",
    goals: [{ metric: "errorRate", max: 0.01, label: "Members stay logged in (99% of clicks work)" }],
    budget: 85,
    bonus: [{ metric: "avgLatency", max: 70, label: "Average response under 70 ms" }],
    meters: ["errors", "latency", "cost"],
    coach: [
      { node: "session", text: "Add the 🎫 <b>Session store</b> to the right of the servers." },
      { edge: ["server", "session"], all: true, text: "Connect <b>every server</b> to the session store, so they can all check who's logged in." },
      { ready: true, text: "Press <b>▶ Run</b>. Now any server can recognise any member." }
    ],
    hints: [
      "Each server only remembers the people who logged in on it. The load balancer sends people to random servers.",
      "Add a Session store: one shared place for logins.",
      "Connect all three servers to it. One missing arrow means one server still forgets people."
    ]
  },

  // ---------------------------------------------------------- 3.4
  "3.4": {
    world: 3, num: "3.4", title: "Copies of the database", concept: "replication", difficulty: 1200,
    brief: `Crumbs' new app lets everyone browse <b>every cake recipe</b>. 📖 That's <b>800 reads a second</b> on top of 60 new orders a second.
            <br><br>Your database handles 300 requests a second. Reading is the problem: there's just too much of it.`,
    firstRunTip: "Press <b>▶ Run</b> and watch the database.",
    nodes: [
      { id: "p1", type: "phone", x: 130, y: 160, label: "Recipe readers", fixed: true, pinned: true },
      { id: "p2", type: "phone", x: 130, y: 410, label: "Orders", fixed: true, pinned: true },
      { id: "s1", type: "server", x: 400, y: 285, fixed: true },
      { id: "d1", type: "database", x: 640, y: 285, label: "Main database", fixed: true }
    ],
    edges: [{ from: "p1", to: "s1" }, { from: "p2", to: "s1" }, { from: "s1", to: "d1" }],
    traffic: [
      { client: "p1", kind: "read", rate: 800 },
      { client: "p2", kind: "order", rate: 60 }
    ],
    tools: ["replica"],
    lockedUntilRun: ["replica"],
    unlockText: "The database drowned in reads. 📚 Most of the work is <i>reading</i>, so make <b>copies</b> of the database that only answer reads. These are called <b>read replicas</b>. All new orders still go to the main database, which copies them to the replicas.",
    goals: [
      { metric: "errorRate", max: 0.01, label: "At least 99% of requests succeed" },
      { metric: "avgLatency", max: 100, label: "Average response under 100 ms" }
    ],
    budget: 145,
    bonus: [{ metric: "crashes", max: 0, label: "The main database never crashes" }],
    meters: ["errors", "latency", "cost"],
    coach: [
      { node: "replica", text: "Add a 🪞 <b>Read copy</b> (replica) to the right of the main database." },
      { allTo: true, edge: ["database", "replica"], text: "Connect the <b>main database ➜ each read copy</b>, so the copies receive the data." },
      { allTo: true, edge: ["server", "replica"], text: "Connect the <b>server ➜ each read copy</b>, so it can read from them." },
      { ready: true, text: "Press <b>▶ Run</b>. Reads are shared between the main database and the copies; orders go to the main one. Enough copies?" }
    ],
    hints: [
      "Too many reads for one database. Make copies that can answer reads.",
      "Each read copy needs two arrows: main database ➜ copy (to get the data) and server ➜ copy (to be asked).",
      "800 reads shared between the main database and its copies. The main one also takes all 60 orders. Count: how many copies keep each one under 300?"
    ]
  },

  // ---------------------------------------------------------- 3.5
  "3.5": {
    world: 3, num: "3.5", title: "Closer to home", concept: "cdn", difficulty: 1200,
    brief: `Crumbs now has <b>baking videos</b>! 🎬 People watch them in America, Europe and Asia.
            <br><br>All the videos live in storage next to your server in America. Videos are big, and big files travelling around the world are <b>slow</b>.`,
    firstRunTip: "Press <b>▶ Run</b> and look at the ⏱ under each group of viewers.",
    msPerPx: 0.3,
    regions: [
      { x: 10, w: 310, label: "AMERICA", color: "rgba(56,189,248,.06)", stroke: "rgba(56,189,248,.35)" },
      { x: 345, w: 310, label: "EUROPE", color: "rgba(167,139,250,.06)", stroke: "rgba(167,139,250,.35)" },
      { x: 680, w: 310, label: "ASIA", color: "rgba(251,191,36,.06)", stroke: "rgba(251,191,36,.35)" }
    ],
    nodes: [
      { id: "pUS", type: "phone", x: 120, y: 160, label: "Viewers in America", fixed: true, pinned: true },
      { id: "pEU", type: "phone", x: 500, y: 160, label: "Viewers in Europe", fixed: true, pinned: true },
      { id: "pAS", type: "phone", x: 870, y: 160, label: "Viewers in Asia", fixed: true, pinned: true },
      { id: "s1", type: "server", x: 100, y: 430, fixed: true, pinned: true },
      { id: "os1", type: "objectstore", x: 240, y: 330, label: "Video storage", fixed: true, pinned: true }
    ],
    edges: [{ from: "pUS", to: "s1" }, { from: "pEU", to: "s1" }, { from: "pAS", to: "s1" }, { from: "s1", to: "os1" }],
    traffic: [
      { client: "pUS", kind: "video", rate: 20 },
      { client: "pEU", kind: "video", rate: 30 },
      { client: "pAS", kind: "video", rate: 30 }
    ],
    tools: ["cdn"],
    lockedUntilRun: ["cdn"],
    unlockText: "Viewers far from America waited over a second for each video. 🐢 Fix: keep <b>copies of the videos close to viewers</b>, all around the world. That's a <b>CDN</b> (Content Delivery Network). Phones connect to the nearest copy.",
    goals: [{ metric: "avgLatency", max: 300, label: "Average video start time under 300 ms" }],
    budget: 75,
    bonus: [{ metric: "maxClientLatency", max: 300, label: "Every region under 300 ms" }],
    meters: ["latency", "errors", "cost"],
    coach: [
      { node: "cdn", text: "Add a 🌐 <b>CDN</b> close to the viewers who are furthest away." },
      { edge: ["phone", "cdn"], text: "Connect viewers ➜ their nearby CDN." },
      { edge: ["cdn", "objectstore"], all: true, text: "Connect each <b>CDN ➜ Video storage</b>, so it can fetch a video it doesn't have yet." },
      { ready: true, text: "Press <b>▶ Run</b>. Most videos now come from next door. 🏃" }
    ],
    hints: [
      "Distance is the problem. Could a copy of the videos live closer to the viewers?",
      "Put a CDN in Asia, connect Viewers in Asia ➜ CDN, and CDN ➜ Video storage (for the rare video it doesn't have yet).",
      "For the bonus, give each region its own CDN."
    ]
  },

  // ---------------------------------------------------------- 3.6
  "3.6": {
    world: 3, num: "3.6", title: "Take a number", concept: "queues", difficulty: 1200,
    brief: `Every new Crumbs member gets a <b>welcome email</b>. ✉️ Sending an email is slow, almost a second each, and the server waits for it to finish before answering the customer.
            <br><br>Halfway through, a newsletter goes out and <b>sign-ups double</b>...`,
    firstRunTip: "Press <b>▶ Run</b> and watch the server and the response time.",
    nodes: [
      { id: "p1", type: "phone", x: 140, y: 160, label: "Browsers", fixed: true, pinned: true },
      { id: "p2", type: "phone", x: 140, y: 410, label: "New sign-ups", fixed: true, pinned: true },
      { id: "s1", type: "server", x: 430, y: 285, fixed: true }
    ],
    edges: [{ from: "p1", to: "s1" }, { from: "p2", to: "s1" }],
    traffic: [
      { client: "p1", kind: "page", rate: 600 },
      { client: "p2", kind: "signup", rate: 60 }
    ],
    spikes: [{ from: 10, to: 14, mult: 2, kinds: ["signup"], text: "📰 The newsletter just went out! Sign-ups double" }],
    capacity: { server: 1500 },
    tools: ["queue", "worker"],
    lockedUntilRun: ["queue", "worker"],
    unlockText: "The server was so busy sending emails that everyone else waited, and then it collapsed. 📭 Fix: the server drops each email job into a <b>queue</b> (a to-do list) and answers instantly. <b>Workers</b> in the background take jobs from the queue and send them.",
    goals: [
      { metric: "avgLatency", max: 100, label: "Average response under 100 ms" },
      { metric: "errorRate", max: 0.01, label: "At least 99% of requests succeed" },
      { metric: "backlog", max: 300, label: "Fewer than 300 emails still waiting at the end" }
    ],
    budget: 50,
    bonus: [{ metric: "backlog", max: 20, label: "Every welcome email is sent by the end" }],
    meters: ["latency", "errors", "backlog", "cost"],
    coach: [
      { node: "queue", text: "Add a 📬 <b>Queue</b> and connect the <b>server ➜ queue</b>." },
      { edge: ["server", "queue"], text: "Connect the <b>server ➜ queue</b>." },
      { node: "worker", text: "Add a 👷 <b>Worker</b> to send the emails." },
      { edge: ["queue", "worker"], text: "Connect the <b>queue ➜ worker</b>." },
      { ready: true, text: "Press <b>▶ Run</b>. Each worker sends 60 emails a second. Is one enough?" }
    ],
    hints: [
      "Sending an email takes ages, and the server waits for it. What if it didn't have to wait?",
      "Server ➜ Queue ➜ Worker. The server drops the job in the queue and answers right away.",
      "Each worker handles 60 emails a second. Sign-ups double during the newsletter. Watch the 'jobs waiting' meter."
    ]
  },

  // ---------------------------------------------------------- 3.8
  "3.8": {
    world: 3, num: "3.8", title: "Slow down there", concept: "rate-limiting", difficulty: 1250,
    brief: `Someone wrote a <b>spam bot</b> 🤖 that hits Crumbs <b>2,500 times a second</b>, trying to grab every discount code.
            <br><br>Your real customers (2,000 people, about 400 requests a second in total) can't get through anymore.`,
    firstRunTip: "Press <b>▶ Run</b> and see how your customers do while the bot attacks.",
    rateLimit: 10,
    nodes: [
      { id: "p1", type: "phone", x: 130, y: 150, label: "Customers", users: 2000, fixed: true, pinned: true },
      { id: "b1", type: "bot", x: 130, y: 420, label: "Spam bot", fixed: true, pinned: true },
      { id: "lb1", type: "lb", x: 560, y: 285, fixed: true },
      { id: "s1", type: "server", x: 820, y: 170, fixed: true },
      { id: "s2", type: "server", x: 820, y: 400, fixed: true }
    ],
    edges: [{ from: "p1", to: "lb1" }, { from: "b1", to: "lb1" }, { from: "lb1", to: "s1" }, { from: "lb1", to: "s2" }],
    traffic: [
      { client: "p1", kind: "page", rate: 400 },
      { client: "b1", kind: "spam", rate: 2500 }
    ],
    capacity: { server: 800 },
    tools: ["ratelimit"],
    lockedUntilRun: ["ratelimit"],
    unlockText: "One bot sent 6 times more requests than all your customers together, and the servers drowned. 🤖 A <b>rate limiter</b> is a bouncer at the door: anyone sending more than about 10 requests a second (no human clicks that fast) gets blocked.",
    goals: [
      { metric: "errorRate", max: 0.01, label: "99% of real customers get through" },
      { metric: "avgLatency", max: 100, label: "Customers' average response under 100 ms" }
    ],
    budget: 60,
    bonus: [{ metric: "botBlockedPct", min: 95, label: "Block at least 95% of the bot's requests" }],
    meters: ["errors", "latency", "bots", "cost"],
    coach: [
      { node: "ratelimit", text: "Add the 🚧 <b>Rate limiter</b> between the clients and the load balancer." },
      { edge: ["bot", "ratelimit"], text: "Connect the <b>spam bot ➜ rate limiter</b> (in real life, all traffic passes through it)." },
      { edge: ["ratelimit", "lb"], text: "Connect the <b>rate limiter ➜ load balancer</b>." },
      { ready: true, text: "Press <b>▶ Run</b>. 🚧 means a request was blocked at the door." }
    ],
    hints: [
      "The bot sends thousands of requests a second. No human can click that fast.",
      "Put a Rate limiter in front: bot ➜ rate limiter ➜ load balancer.",
      "Customers can go through the rate limiter too: they're well under the limit, so they're never blocked."
    ]
  },

  // ================================================== WORLD 4: ADVANCED
  // ---------------------------------------------------------- 4.1
  "4.1": {
    world: 4, num: "4.1", title: "Too big for one box", concept: "sharding", difficulty: 1300,
    brief: `Welcome to <b>Chatter</b>, a social app with millions of users. 💬 People save <b>650 posts a second</b> and open <b>300 profiles a second</b>.
            <br><br>Read copies helped with reading in World 3, but here most of the work is <b>writing</b>, and every write still goes to one database. It handles 300 a second.`,
    firstRunTip: "Press <b>▶ Run</b> and watch the database.",
    nodes: [
      { id: "p1", type: "phone", x: 130, y: 160, label: "Posting", fixed: true, pinned: true },
      { id: "p2", type: "phone", x: 130, y: 410, label: "Opening profiles", fixed: true, pinned: true },
      { id: "s1", type: "server", x: 360, y: 285, fixed: true },
      { id: "d1", type: "database", x: 600, y: 285, label: "One big database" }
    ],
    edges: [{ from: "p1", to: "s1" }, { from: "p2", to: "s1" }, { from: "s1", to: "d1" }],
    traffic: [
      { client: "p1", kind: "post", rate: 650 },
      { client: "p2", kind: "profile", rate: 300 }
    ],
    tools: ["router", "shard"],
    lockedUntilRun: ["router", "shard"],
    unlockText: "950 requests a second, and one database can take 300. Copies won't help: every copy would still need every write. 🧩 Fix: <b>split the data</b>. Users A to F live on one database, G to M on another, and so on. Each piece is a <b>shard</b>, and a <b>shard router</b> knows which shard holds which user.",
    goals: [
      { metric: "errorRate", max: 0.01, label: "At least 99% of requests succeed" },
      { metric: "avgLatency", max: 100, label: "Average response under 100 ms" }
    ],
    budget: 155,
    bonus: [{ metric: "crashes", max: 0, label: "Nothing crashes" }],
    meters: ["errors", "latency", "cost"],
    coach: [
      { node: "router", text: "Add a 🧭 <b>Shard router</b> next to the server. (The old database won't be needed: click it, then ✕, to save money.)" },
      { edge: ["server", "router"], text: "Connect the <b>server ➜ shard router</b>." },
      { node: "shard", text: "Add a 🧩 <b>Shard</b>. Each one holds part of the data and handles 300 requests a second." },
      { allTo: true, edge: ["router", "shard"], text: "Connect the <b>shard router ➜ each shard</b>." },
      { ready: true, text: "Press <b>▶ Run</b>. 950 requests a second shared between your shards. Enough of them?" }
    ],
    hints: [
      "One database can't take all the writes. What if the data was split across several databases?",
      "Server ➜ Shard router ➜ Shards. The router sends each user's data to the shard that owns it.",
      "950 requests ÷ 300 per shard = 3.2, so 3 shards is not enough. Use 4, and delete the old database to stay in budget."
    ]
  },

  // ---------------------------------------------------------- 4.2
  "4.2": {
    world: 4, num: "4.2", title: "The hot shard", concept: "consistent-hashing", difficulty: 1320,
    brief: `Chatter split its posts into 3 shards <b>by date</b>: one for 2019 to 2021, one for 2022 to 2023, one for 2024 onwards. 📅
            <br><br>Sounds tidy. But think about it: which posts do people write and read <b>today</b>?`,
    firstRunTip: "Press <b>▶ Run</b> and look at how busy each shard is.",
    rangeWeights: [0.1, 0.2, 0.7],
    nodes: [
      { id: "p1", type: "phone", x: 130, y: 160, label: "Posting", fixed: true, pinned: true },
      { id: "p2", type: "phone", x: 130, y: 410, label: "Reading", fixed: true, pinned: true },
      { id: "s1", type: "server", x: 340, y: 285, fixed: true },
      { id: "rt", type: "router", x: 540, y: 285, fixed: true },
      { id: "sh1", type: "shard", x: 810, y: 110, label: "2019 to 2021", fixed: true },
      { id: "sh2", type: "shard", x: 810, y: 285, label: "2022 to 2023", fixed: true },
      { id: "sh3", type: "shard", x: 810, y: 460, label: "2024 onwards", fixed: true }
    ],
    edges: [{ from: "p1", to: "s1" }, { from: "p2", to: "s1" }, { from: "s1", to: "rt" },
            { from: "rt", to: "sh1" }, { from: "rt", to: "sh2" }, { from: "rt", to: "sh3" }],
    traffic: [
      { client: "p1", kind: "post", rate: 500 },
      { client: "p2", kind: "profile", rate: 250 }
    ],
    tools: ["hashring", "shard"],
    lockedUntilRun: ["hashring"],
    unlockText: "70% of the traffic hit the newest shard while the old ones sat almost idle. 🔥 That's a <b>hot shard</b>. Fix: instead of splitting by date, mix every post's ID through a <b>hash</b> so posts land evenly, like shuffling cards. A <b>hash ring</b> (consistent hashing) does this, and when you add a shard only a small slice of data has to move.",
    goals: [
      { metric: "errorRate", max: 0.01, label: "At least 99% of requests succeed" },
      { metric: "avgLatency", max: 100, label: "Average response under 100 ms" }
    ],
    budget: 130,
    bonus: [{ metric: "crashes", max: 0, label: "No shard ever crashes" }],
    meters: ["errors", "latency", "cost"],
    coach: [
      { addon: "hashring", text: "Drag the 💍 <b>Hash ring</b> ON to the shard router." },
      { ready: true, text: "Press <b>▶ Run</b>. Are the shards sharing the work now?" }
    ],
    hints: [
      "Count the dots: where do most requests go? Adding another date shard won't help, nobody writes old posts.",
      "Split the data a different way, so today's posts are spread over every shard.",
      "Drop the 💍 Hash ring on the router. 750 requests over 3 shards is 250 each, under their 300 limit."
    ]
  },

  // ---------------------------------------------------------- 4.3
  "4.3": {
    world: 4, num: "4.3", title: "Where did my money go?", concept: "consistency", difficulty: 1340,
    brief: `<b>Coinly</b> is a money app. 💰 Customers make <b>100 payments a second</b> and check their balance <b>400 times a second</b>.
            <br><br>To share the reading work, the team added two read copies. The main database copies every new payment to them... a tiny moment later.`,
    firstRunTip: "Press <b>▶ Run</b>. Watch what happens to balance checks.",
    nodes: [
      { id: "p1", type: "phone", x: 130, y: 160, label: "Checking balance", fixed: true, pinned: true },
      { id: "p2", type: "phone", x: 130, y: 410, label: "Paying", fixed: true, pinned: true },
      { id: "s1", type: "server", x: 380, y: 285, fixed: true },
      { id: "d1", type: "database", x: 620, y: 285, label: "Main database", fixed: true },
      { id: "r1", type: "replica", x: 860, y: 150, label: "Read copy 1", fixed: true },
      { id: "r2", type: "replica", x: 860, y: 420, label: "Read copy 2", fixed: true }
    ],
    edges: [{ from: "p1", to: "s1" }, { from: "p2", to: "s1" }, { from: "s1", to: "d1" }, { from: "s1", to: "r1" }, { from: "s1", to: "r2" },
            { from: "d1", to: "r1" }, { from: "d1", to: "r2" }],
    traffic: [
      { client: "p1", kind: "balance", rate: 400 },
      { client: "p2", kind: "pay", rate: 100 }
    ],
    tools: ["sync"],
    lockedUntilRun: ["sync"],
    unlockText: "People paid, checked their balance, and saw the OLD number. 😱 The read copies were a moment behind: that's <b>eventual consistency</b>, fine for likes, scary for money. Fix: <b>sync copying</b>. A payment only counts as done once every copy has it. That's <b>strong consistency</b>: always correct, but each payment waits a little longer.",
    goals: [
      { metric: "errorRate", max: 0.01, label: "99% of balance checks show the right number" },
      { metric: "avgLatency", max: 100, label: "Average response under 100 ms" }
    ],
    budget: 125,
    bonus: [{ metric: "crashes", max: 0, label: "The main database never crashes" }],
    meters: ["errors", "latency", "cost"],
    coach: [
      { addon: "sync", text: "Drag ⏱️ <b>Sync copying</b> ON to a read copy." },
      { ready: true, text: "Every read copy that answers balance checks must be up to date. Did you sync <b>both</b>? Then ▶ Run." }
    ],
    hints: [
      "The red dots happen at the read copies. They answer before the latest payment has reached them.",
      "Removing the copies would overload the main database (500 requests, 300 limit). Make the copies up to date instead.",
      "Drop ⏱️ Sync copying on both read copies. Payments get ~80 ms slower, but balances are always right."
    ]
  },

  // ---------------------------------------------------------- 4.4
  "4.4": {
    world: 4, num: "4.4", title: "The cable is cut", concept: "cap", difficulty: 1380,
    brief: `Coinly now runs in <b>two data centres</b>, East and West. Each has a <b>chat</b> database and a <b>payments</b> database, and they copy to each other all the time. 🔁
            <br><br>Today, a digger is working near the cable between them... 🚜
            <br><br>When West can't talk to East, every West database must choose: <b>refuse writes</b> to stay correct, or <b>keep going</b> and sort out differences later.`,
    firstRunTip: "Press <b>▶ Run</b> and watch the West side when the cable breaks.",
    splitX: 500,
    regions: [
      { x: 10, w: 480, label: "EAST DATA CENTRE", color: "rgba(56,189,248,.06)", stroke: "rgba(56,189,248,.35)" },
      { x: 510, w: 480, label: "WEST DATA CENTRE", color: "rgba(251,191,36,.06)", stroke: "rgba(251,191,36,.35)" }
    ],
    nodes: [
      { id: "pE", type: "phone", x: 100, y: 285, label: "East users", fixed: true, pinned: true },
      { id: "sE", type: "server", x: 270, y: 285, fixed: true, pinned: true },
      { id: "cE", type: "nosql", x: 420, y: 140, label: "Chat DB (East)", fixed: true, pinned: true },
      { id: "mE", type: "database", x: 420, y: 430, label: "Payments DB (East)", fixed: true, pinned: true },
      { id: "pW", type: "phone", x: 900, y: 285, label: "West users", fixed: true, pinned: true },
      { id: "sW", type: "server", x: 730, y: 285, fixed: true, pinned: true },
      { id: "cW", type: "nosql", x: 580, y: 140, label: "Chat DB (West)", fixed: true, pinned: true },
      { id: "mW", type: "database", x: 580, y: 430, label: "Payments DB (West)", fixed: true, pinned: true }
    ],
    edges: [{ from: "pE", to: "sE" }, { from: "sE", to: "cE" }, { from: "sE", to: "mE" },
            { from: "pW", to: "sW" }, { from: "sW", to: "cW" }, { from: "sW", to: "mW" },
            { from: "cE", to: "cW" }, { from: "mE", to: "mW" }],
    traffic: [
      { client: "pE", kind: "message", rate: 200 },
      { client: "pE", kind: "payment", rate: 40 },
      { client: "pW", kind: "message", rate: 200 },
      { client: "pW", kind: "payment", rate: 40 }
    ],
    events: [{ at: 6, type: "partition", dur: 6, text: "✂️ The cable between the data centres is cut! East and West can't talk." }],
    tools: ["cp", "ap"],
    lockedUntilRun: ["cp", "ap"],
    unlockText: "While the cable was cut, West refused everything, even harmless chat messages. 🌉 This is the <b>CAP theorem</b>: when the network splits (P), you must pick <b>C</b>onsistency (refuse writes, never two truths) or <b>A</b>vailability (keep working, fix differences later). You choose <b>per database</b>.",
    goals: [
      { metric: "undecidedDbs", max: 0, label: "Every database has a CAP choice (🛡️ or 🟢)" },
      { metric: "conflicts", max: 0, label: "No payment is ever accepted on both sides with different balances" },
      { metric: "errorRate", max: 0.05, label: "Chat keeps working during the cut (95% of all requests succeed)" }
    ],
    budget: 160,
    bonus: [{ metric: "crashes", max: 0, label: "Nothing crashes" }],
    meters: ["errors", "conflicts", "cost"],
    coach: [
      { addon: "ap", text: "Which data is OK to be a little out of sync for a few seconds? Drag 🟢 <b>Stay available</b> ON to those databases." },
      { addon: "cp", text: "Which data must never disagree? Drag 🛡️ <b>Consistency first</b> ON to those databases." },
      { ready: true, text: "Every database needs a choice, East and West. Then ▶ Run." }
    ],
    hints: [
      "A chat message arriving a few seconds late is fine. Money being spent twice is not.",
      "Chat databases: 🟢 Stay available. Payments databases: 🛡️ Consistency first.",
      "Do all four databases. West payments will pause during the cut, and that's the right call: a short 'try again' beats losing money."
    ]
  },

  // ---------------------------------------------------------- 4.5
  "4.5": {
    world: 4, num: "4.5", title: "Expect things to break", concept: "fault-tolerance", difficulty: 1360,
    brief: `Machines break. Disks fail, power supplies pop, someone trips over a cable. 🔌 In a big data centre, something breaks <b>every day</b>.
            <br><br>Chatter has <b>one</b> server and <b>one</b> database. If either dies, the whole app is gone. Each one is a <b>single point of failure</b>.`,
    firstRunTip: "Press <b>▶ Run</b>. Something is going to break...",
    nodes: [
      { id: "p1", type: "phone", x: 130, y: 160, label: "Readers", fixed: true, pinned: true },
      { id: "p2", type: "phone", x: 130, y: 410, label: "Posters", fixed: true, pinned: true },
      { id: "lb1", type: "lb", x: 340, y: 285, fixed: true },
      { id: "s1", type: "server", x: 560, y: 170, label: "Server 1", fixed: true },
      { id: "d1", type: "database", x: 800, y: 285, label: "Main database", fixed: true }
    ],
    edges: [{ from: "p1", to: "lb1" }, { from: "p2", to: "lb1" }, { from: "lb1", to: "s1" }, { from: "s1", to: "d1" }],
    traffic: [
      { client: "p1", kind: "page", rate: 400 },
      { client: "p1", kind: "profile", rate: 100 },
      { client: "p2", kind: "post", rate: 100 }
    ],
    events: [
      { at: 6, type: "kill", target: "s1", what: "Server 1 dies", text: "💀 Server 1's power supply just died!" },
      { at: 11, type: "kill", target: "d1", what: "the main database dies", text: "💀 The main database's disk just failed!" }
    ],
    tools: ["server", "standby"],
    lockedUntilRun: ["standby"],
    unlockText: "One part died and took the whole app with it. 💀 Fix: <b>redundancy</b>. Have a spare of everything. A second server behind the load balancer keeps answering, and a <b>standby database</b> keeps a live copy and takes over within a second if the main one dies. That's called <b>failover</b>.",
    goals: [
      { metric: "errorRate", max: 0.03, label: "97% of requests succeed, even while parts die" }
    ],
    budget: 115,
    bonus: [{ metric: "count:server", max: 2, label: "Survive with just 2 servers" }],
    meters: ["errors", "latency", "cost"],
    coach: [
      { count: ["server", 2], text: "Add a second 🖥️ <b>Server</b>." },
      { allTo: true, edge: ["lb", "server"], text: "Connect the <b>load balancer ➜ new server</b>." },
      { edge: ["server", "database"], all: true, text: "Connect the <b>new server ➜ main database</b>." },
      { node: "standby", text: "Add a 🛟 <b>Standby DB</b>, a spare database." },
      { edge: ["database", "standby"], text: "Connect the <b>main database ➜ standby</b>, so it always has a fresh copy." },
      { ready: true, text: "Check the load balancer reaches <b>two</b> servers, then press <b>▶ Run</b>." }
    ],
    hints: [
      "If there is only one of something, it can take everything down when it breaks. Have two.",
      "A second server: load balancer ➜ Server 2 ➜ main database. The load balancer skips dead servers.",
      "A 🛟 Standby DB: main database ➜ standby. When the main one dies, the standby takes over by itself."
    ]
  },

  // ---------------------------------------------------------- 4.6
  "4.6": {
    world: 4, num: "4.6", title: "Did that go through?", concept: "idempotency", difficulty: 1380,
    brief: `Coinly customers pay on the train. 🚆 Their signal comes and goes, so sometimes the payment works but the <b>answer gets lost</b> on the way back.
            <br><br>The phone doesn't know if it worked. It waits... and waits... then <b>tries again</b>. What does the server do with the second try?`,
    firstRunTip: "Press <b>▶ Run</b> and watch the 'double charges' meter.",
    flaky: 0.1,
    nodes: [
      { id: "p1", type: "phone", x: 130, y: 160, label: "Browsing the shop", fixed: true, pinned: true },
      { id: "p2", type: "phone", x: 130, y: 410, label: "Paying on the train", fixed: true, pinned: true },
      { id: "lb1", type: "lb", x: 380, y: 285, fixed: true },
      { id: "s1", type: "server", x: 620, y: 170, label: "Server 1", fixed: true },
      { id: "s2", type: "server", x: 620, y: 400, label: "Server 2", fixed: true },
      { id: "d1", type: "database", x: 860, y: 285, fixed: true }
    ],
    edges: [{ from: "p1", to: "lb1" }, { from: "p2", to: "lb1" }, { from: "lb1", to: "s1" }, { from: "lb1", to: "s2" },
            { from: "s1", to: "d1" }, { from: "s2", to: "d1" }],
    traffic: [
      { client: "p1", kind: "page", rate: 300 },
      { client: "p2", kind: "pay", rate: 100 }
    ],
    tools: ["idem", "timeout"],
    lockedUntilRun: ["idem", "timeout"],
    unlockText: "Every retry was a <b>brand-new payment</b>, so people paid twice. 💸 And they waited a whole second before retrying. Two fixes: 🔑 <b>idempotency keys</b> (each payment carries a unique ID; if the server has seen it before, it just sends the old answer again) and ⏲️ a <b>short timeout</b> on the phone, so it retries quickly instead of hanging.",
    goals: [
      { metric: "duplicates", max: 0, label: "Nobody is charged twice" },
      { metric: "maxClientLatency", max: 100, label: "Paying customers wait under 100 ms on average" }
    ],
    budget: 90,
    bonus: [{ metric: "errorRate", max: 0.005, label: "99.5% of requests succeed" }],
    meters: ["errors", "latency", "duplicates", "cost"],
    coach: [
      { addon: "idem", text: "Drag 🔑 <b>Idempotency keys</b> ON to a server." },
      { addon: "timeout", text: "Drag ⏲️ <b>Short timeout</b> ON to the 'Paying on the train' phones." },
      { ready: true, text: "Either server can get the retry. Did <b>both</b> servers get 🔑? Then ▶ Run." }
    ],
    hints: [
      "Retrying is good: the network really does lose answers. The problem is that the server treats the retry as a new payment.",
      "Give every payment a unique ID (🔑 on each server). A repeat of the same ID is answered, not charged again.",
      "The slow part is the phone waiting a full second before it retries. ⏲️ Short timeout on the paying phones."
    ]
  },

  // ---------------------------------------------------------- 4.7
  "4.7": {
    world: 4, num: "4.7", title: "Flying blind", concept: "observability", difficulty: 1360,
    brief: `Chatter users are complaining: "the feed is broken!" 😡 But the team has <b>no dashboards</b>. Nobody can see how busy anything is.
            <br><br>Something in this design is overloaded. Which part? You'll have to find out.`,
    firstRunTip: "Press <b>▶ Run</b>. Can you tell which part is struggling?",
    hideStats: true,
    nodes: [
      { id: "p1", type: "phone", x: 120, y: 160, label: "Scrolling the feed", fixed: true, pinned: true },
      { id: "p2", type: "phone", x: 120, y: 410, label: "Posting", fixed: true, pinned: true },
      { id: "lb1", type: "lb", x: 310, y: 285, fixed: true },
      { id: "s1", type: "server", x: 500, y: 160, label: "Server 1", fixed: true },
      { id: "s2", type: "server", x: 500, y: 410, label: "Server 2", fixed: true },
      { id: "d1", type: "database", x: 720, y: 285, label: "Main database", fixed: true },
      { id: "r1", type: "replica", x: 900, y: 140, label: "Read copy 1", fixed: true },
      { id: "r2", type: "replica", x: 900, y: 430, label: "Read copy 2", fixed: true }
    ],
    edges: [{ from: "p1", to: "lb1" }, { from: "p2", to: "lb1" }, { from: "lb1", to: "s1" }, { from: "lb1", to: "s2" },
            { from: "s1", to: "d1" }, { from: "s2", to: "d1" }, { from: "s1", to: "r1" }, { from: "s1", to: "r2" },
            { from: "s2", to: "r1" }, { from: "s2", to: "r2" }, { from: "d1", to: "r1" }, { from: "d1", to: "r2" }],
    traffic: [
      { client: "p1", kind: "feed", rate: 660 },
      { client: "p2", kind: "post", rate: 100 }
    ],
    tools: ["monitor", "replica", "cache"],
    lockedUntilRun: ["monitor"],
    unlockText: "Requests were failing, but you couldn't see where or why. 🙈 Real teams add <b>observability</b>: <b>metrics</b> (how busy is each part?), <b>logs</b> (what happened?) and <b>alerts</b> (wake someone up when something is in trouble). Add 📈 Monitoring and look again.",
    goals: [
      { metric: "count:monitor", min: 1, label: "Monitoring is switched on" },
      { metric: "errorRate", max: 0.01, label: "At least 99% of requests succeed" }
    ],
    budget: 180,
    bonus: [{ metric: "crashes", max: 0, label: "Nothing crashes" }],
    meters: ["errors", "latency", "cost"],
    coach: [
      { node: "monitor", text: "Add 📈 <b>Monitoring</b> anywhere on the canvas. It needs no arrows. Then ▶ Run and read the alerts." },
      { ready: true, text: "Monitoring is on. ▶ Run, find the part that's too busy, and give it help." }
    ],
    hints: [
      "Add 📈 Monitoring first. Then you can see every part's load, and alerts pop up when something passes 90%.",
      "The main database answers feed reads AND takes every new post. It does more work than the copies.",
      "Take reading work off the main database: add a third read copy (main database ➜ copy, each server ➜ copy), or put a cache in front."
    ]
  },

  // ---------------------------------------------------------- 4.8
  "4.8": {
    world: 4, num: "4.8", title: "When a city goes dark", concept: "multi-region", difficulty: 1400,
    brief: `Chatter runs everything in one data centre in the <b>East</b>. Users in the West are far away, so their app is slow. 🐌
            <br><br>And today a big storm is heading for the East coast... ⛈️ If that whole data centre loses power, there is no spare anywhere.`,
    firstRunTip: "Press <b>▶ Run</b> and keep an eye on the East data centre.",
    msPerPx: 0.1,
    pickNearest: true,
    linkNew: true,
    regions: [
      { x: 10, w: 480, label: "EAST", color: "rgba(56,189,248,.06)", stroke: "rgba(56,189,248,.35)" },
      { x: 510, w: 480, label: "WEST", color: "rgba(251,191,36,.06)", stroke: "rgba(251,191,36,.35)" }
    ],
    nodes: [
      { id: "pE", type: "phone", x: 110, y: 150, label: "East users", fixed: true, pinned: true },
      { id: "pW", type: "phone", x: 890, y: 150, label: "West users", fixed: true, pinned: true },
      { id: "s1", type: "server", x: 300, y: 300, label: "East server", fixed: true, pinned: true },
      { id: "d1", type: "database", x: 300, y: 460, label: "East database", fixed: true, pinned: true }
    ],
    edges: [{ from: "pE", to: "s1" }, { from: "pW", to: "s1" }, { from: "s1", to: "d1" }],
    traffic: [
      { client: "pE", kind: "profile", rate: 100 },
      { client: "pE", kind: "post", rate: 20 },
      { client: "pW", kind: "profile", rate: 100 },
      { client: "pW", kind: "post", rate: 20 }
    ],
    events: [{ at: 8, type: "region", xMax: 500, text: "⛈️ The storm knocked out the whole EAST data centre!" }],
    tools: ["server", "database"],
    lockedUntilRun: ["server", "database"],
    unlockText: "When the East went dark, everyone lost Chatter, even the West users who weren't in the storm. 🌎 Fix: run a full copy in a second <b>region</b>. A West server and a West database (with data copied from the East) serve West users quickly every day, and take over for everyone when the East goes down.",
    goals: [
      { metric: "errorRate", max: 0.05, label: "95% of requests succeed, even after the storm" },
      { metric: "avgLatency", max: 150, label: "Average response under 150 ms" }
    ],
    budget: 105,
    bonus: [{ metric: "maxClientLatency", max: 170, label: "Both East and West users average under 170 ms" }],
    meters: ["errors", "latency", "cost"],
    coach: [
      { count: ["server", 2], text: "Add a 🖥️ <b>Server</b> in the West." },
      { allTo: true, edge: ["phone", "server"], text: "Connect <b>both groups of users ➜ each server</b>. Phones pick the nearest one that's working." },
      { count: ["database", 2], text: "Add a 🗄️ <b>Database</b> in the West." },
      { edge: ["server", "database"], all: true, text: "Connect the <b>West server ➜ West database</b>." },
      { edge: ["database", "database"], text: "Connect the <b>East database ➜ West database</b>, so the data is copied across." },
      { ready: true, text: "Press <b>▶ Run</b>. Does the West keep everyone going when the storm hits?" }
    ],
    hints: [
      "Everything lives in the East. When the East goes, nothing is left. Build a second home for Chatter in the West.",
      "West server ➜ West database. Connect both phone groups to both servers: each phone uses its nearest working server.",
      "A new database starts empty. Connect East database ➜ West database so it gets a copy of everything."
    ]
  }
};
