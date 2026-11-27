// ============================================================
// CONCEPT CARDS: the idea each level teaches.
//   explain.groups = word lists for the "explain it back" check.
//   A good answer uses at least one word from EACH group.
// ============================================================
window.SDQ = window.SDQ || {};

SDQ.CONCEPTS = {
  "client-server": {
    title: "Someone has to answer",
    term: "Client and server",
    pic: "📱 ➜ 🖥️ ➜ 📱",
    body: "Your phone is a <b>client</b>: it asks for things. A <b>server</b> is a computer that is always switched on, waiting to answer. The question is called a <b>request</b> and the answer is a <b>response</b>.",
    example: "When you open a weather app, your phone sends a request to the weather company's servers, and they respond with today's forecast.",
    explain: {
      prompt: "In one sentence, what does a server do?",
      groups: [["answer", "answers", "reply", "replies", "respond", "responds", "serve", "serves", "send", "sends", "return", "returns", "handle", "handles", "give", "gives"],
               ["request", "requests", "ask", "asks", "question", "phone", "client", "user", "users", "customer", "customers"]],
      hint: "Try mentioning who asks (the client or phone) and what the server does (answers or responds)."
    }
  },
  "dns": {
    title: "The internet's phone book",
    term: "DNS (Domain Name System)",
    pic: "📱 bakery.com? ➜ 📖 ➜ 93.184.216.34 ➜ 🖥️",
    body: "Computers find each other with number addresses called <b>IP addresses</b>. People prefer names. <b>DNS</b> is a giant phone book that turns a name like bakery.com into the right number. Phones remember the answer for a while, so they don't have to ask every time.",
    example: "Typing google.com first asks DNS for Google's address. Only then does your browser contact Google's servers.",
    explain: {
      prompt: "In one sentence, what does DNS do?",
      groups: [["name", "names", "bakery.com", "domain", "website", "url"],
               ["address", "addresses", "number", "numbers", "ip", "where", "location"]],
      hint: "Mention that it turns a name into something else (an address or number)."
    }
  },
  "persistence": {
    title: "Write it down",
    term: "Persistence (databases)",
    pic: "🖥️ 🧠 ➜ 💨   vs   🖥️ ➜ 🗄️ 💾",
    body: "A server's memory is wiped every time it restarts, like a whiteboard being cleaned. A <b>database</b> writes data to disk so it <b>persists</b>, which means it survives restarts and crashes. Servers come and go; the database keeps the truth.",
    example: "Your bank's servers restart all the time for updates, but your balance is always there because it lives in a database.",
    explain: {
      prompt: "In one sentence, why do we need a database?",
      groups: [["remember", "remembers", "save", "saves", "saved", "store", "stores", "keep", "keeps", "persist", "persists", "disk", "write", "writes"],
               ["restart", "restarts", "crash", "crashes", "off", "lost", "lose", "forever", "memory", "safe", "survive", "survives"]],
      hint: "Mention what it does with data (saves or stores it) and why (so it isn't lost when a server restarts)."
    }
  },
  "latency": {
    title: "Distance takes time",
    term: "Latency",
    pic: "📱 · · · · · · · · · · ➜ 🖥️   🐢",
    body: "Even at the speed of light, data takes time to travel. The wait between asking and getting an answer is called <b>latency</b>, measured in milliseconds (ms). Servers far away from users mean slow apps, so companies put servers close to where people are.",
    example: "A request from India to a server in the USA and back takes around 200 to 300 ms. To a server in India, it can take under 30 ms.",
    explain: {
      prompt: "In one sentence, why are far-away servers slower?",
      groups: [["distance", "far", "away", "close", "near", "travel", "travels", "long"],
               ["slow", "slower", "fast", "time", "wait", "delay", "latency", "ms", "longer"]],
      hint: "Mention distance (how far the data travels) and time (latency or waiting)."
    }
  },
  "internet-journey": {
    title: "The packet's journey",
    term: "What happens when you type a web address",
    pic: "⌨️ ➜ 📖 ➜ 🖥️ ➜ 🗄️ ➜ 🖥️ ➜ 📱",
    body: "You type a name, <b>DNS</b> finds the address, your phone sends a <b>request</b> to the <b>server</b>, the server reads what it needs from the <b>database</b>, and the <b>response</b> travels all the way back. Every step adds a little <b>latency</b>.",
    example: "This is one of the most famous interview questions of all time, and you can now answer it.",
    explain: null
  },
  "caching": {
    title: "Remember the answer",
    term: "Cache",
    pic: "🖥️ ➜ ⚡ (90% answered here!) ➜ 🗄️",
    body: "When many people ask the same question, there's no need to ask the database every time. A <b>cache</b> keeps a copy of popular answers in fast memory. A <b>cache hit</b> is answered instantly; a <b>cache miss</b> goes on to the database.",
    example: "Social apps cache your profile picture and popular posts, so millions of views never touch the main database.",
    explain: {
      prompt: "In one sentence, why does a cache help?",
      groups: [["copy", "copies", "remember", "remembers", "store", "stores", "keep", "keeps", "save", "saves", "memory"],
               ["fast", "faster", "quick", "quicker", "database", "load", "repeat", "same", "again", "popular", "less", "fewer"]],
      hint: "Mention that it keeps a copy of answers, and what that does for the database or speed."
    }
  },
  "database-types": {
    title: "Tables or folders?",
    term: "SQL vs NoSQL databases",
    pic: "🗄️ rows & columns   |   📂 flexible documents",
    body: "A <b>SQL</b> database stores data in tables with fixed columns, like a spreadsheet, and follows strict rules that keep related records in step (great for orders and money). A <b>NoSQL</b> document database stores each item as a flexible document, so every item can have a different shape (great for varied product data).",
    example: "Online shops often keep orders and payments in SQL, and product catalogs, where a shoe and a laptop have totally different details, in a document database.",
    explain: {
      prompt: "In one sentence, when would you pick SQL and when NoSQL?",
      groups: [["table", "tables", "row", "rows", "column", "columns", "sql", "structured", "fixed", "strict", "order", "orders", "money"],
               ["flexible", "document", "documents", "nosql", "different", "shape", "shapes", "varied", "product", "products"]],
      hint: "Mention what SQL is good at (fixed tables, orders) and what NoSQL is good at (flexible, varied shapes)."
    }
  },
  "indexing": {
    title: "Find it fast",
    term: "Database index",
    pic: "🗄️ 📄📄📄📄📄…  ➜  📇 A-Z ➜ 📄",
    body: "Without an <b>index</b>, a database searching for one order has to read every single row, like reading a whole book to find one word. An index is a sorted shortcut, like the index at the back of a book. Searches become thousands of times faster. The small cost: every new record also updates the index.",
    example: "When you search your email for a name, an index finds the matching emails instantly among millions.",
    explain: {
      prompt: "In one sentence, what does an index do?",
      groups: [["find", "finds", "search", "searches", "look", "lookup", "locate", "query", "queries"],
               ["fast", "faster", "quick", "quickly", "without", "every", "scan", "sorted", "shortcut", "skip", "instantly"]],
      hint: "Mention searching or finding, and how it's faster (no need to read every row)."
    }
  },
  "object-storage": {
    title: "Where do photos go?",
    term: "Object storage",
    pic: "📸 ➜ 🪣 (the file)   +   🗄️ (just the link)",
    body: "Databases are great for small, organised data, but big files like photos and videos fill them up and slow them down. <b>Object storage</b> is a huge, cheap bucket built for big files. The file goes in the bucket, and the database keeps only a small link to it.",
    example: "Photo apps keep billions of pictures in object storage, and their databases just store who posted what, with a link to the file.",
    explain: {
      prompt: "In one sentence, why put photos in object storage?",
      groups: [["photo", "photos", "file", "files", "image", "images", "big", "large", "video", "videos"],
               ["storage", "bucket", "object", "cheap", "cheaper", "separate", "link", "space", "full", "fills", "database"]],
      hint: "Mention the big files (photos) and why the bucket is better (cheap, lots of space, keeps the database free)."
    }
  },
  "url-shortener": {
    title: "Short links",
    term: "Designing a URL shortener",
    pic: "🔗 sdq.io/aZ3 ➜ ⚡ ➜ 📂 ➜ ↪️ long-link",
    body: "A URL shortener is <b>read-heavy</b>: each link is created once but opened many times. So the design centres on a <b>cache</b> for popular links, a <b>key-value lookup</b> (short code to long link) with an <b>index</b>, and a safe way to make <b>unique short codes</b>.",
    example: "Link shorteners serve billions of redirects a month; most are answered straight from a cache.",
    explain: null
  },
  "scaling": {
    title: "Bigger or more?",
    term: "Scaling up vs scaling out",
    pic: "🖥️ ➜ 🖥️⬆️   or   🖥️ ➜ 🖥️🖥️🖥️",
    body: "<b>Scaling up</b> (vertical) means buying a bigger, stronger machine. It's easy, but expensive, and there's always a biggest size. <b>Scaling out</b> (horizontal) means adding more ordinary machines that share the work. It can grow almost forever, but needs a way to split the traffic.",
    example: "Big websites run on thousands of ordinary servers rather than one giant computer.",
    explain: {
      prompt: "In one sentence, what's the difference between scaling up and scaling out?",
      groups: [["bigger", "stronger", "powerful", "upgrade", "vertical", "up"],
               ["more", "many", "add", "extra", "horizontal", "out", "servers", "machines"]],
      hint: "Mention both: one bigger machine (up) vs more machines (out)."
    }
  },
  "load-balancing": {
    title: "The traffic cop",
    term: "Load balancer",
    pic: "📱📱📱 ➜ 🚦 ➜ 🖥️ 🖥️ 🖥️",
    body: "A <b>load balancer</b> stands in front of a group of servers and hands each request to one of them, spreading the work evenly. It runs <b>health checks</b> and skips servers that are down, so one broken server doesn't break the site.",
    example: "When you open a big shopping site, a load balancer picks one of hundreds of servers to answer you.",
    explain: {
      prompt: "In one sentence, what does a load balancer do?",
      groups: [["spread", "spreads", "split", "splits", "share", "shares", "distribute", "distributes", "balance", "balances", "evenly", "send", "sends"],
               ["server", "servers", "traffic", "request", "requests", "load", "work"]],
      hint: "Mention spreading or sharing, and what it spreads (requests over servers)."
    }
  },
  "stateless": {
    title: "Who are you again?",
    term: "Stateless servers and a shared session store",
    pic: "🖥️ 🖥️ 🖥️ ➜ 🎫",
    body: "If a server remembers things in its own memory (like who's logged in), users break when they land on a different server. <b>Stateless</b> servers keep nothing important themselves; shared data like logins lives in a <b>session store</b> every server can reach. Now any server can answer anyone, and servers can be added or removed freely.",
    example: "You stay logged in to your email even though each click may be answered by a different server.",
    explain: {
      prompt: "In one sentence, why should servers be stateless?",
      groups: [["any", "every", "different", "other", "whichever", "share", "shared", "store"],
               ["server", "servers", "login", "logged", "session", "remember", "user", "users"]],
      hint: "Mention that any server can answer any user, because logins live in a shared store."
    }
  },
  "replication": {
    title: "Copies of the database",
    term: "Read replicas",
    pic: "✍️ ➜ 🗄️ ➜ 🪞🪞🪞 ➜ 👀",
    body: "Most apps read far more than they write. <b>Read replicas</b> are copies of the database that answer reads, while all writes go to the <b>main (primary)</b> database, which copies every change to the replicas. The copies can lag a tiny bit behind, which is usually fine.",
    example: "A news site may have one main database for editors and many replicas serving millions of readers.",
    explain: {
      prompt: "In one sentence, how do read replicas help?",
      groups: [["copy", "copies", "replica", "replicas", "duplicate"],
               ["read", "reads", "reading", "share", "spread", "load", "busy", "more"]],
      hint: "Mention copies of the database and that they share the reading work."
    }
  },
  "cdn": {
    title: "Closer to home",
    term: "CDN (Content Delivery Network)",
    pic: "🌎🌐   🌍🌐   🌏🌐",
    body: "A <b>CDN</b> is a network of servers all around the world that keep copies of big, unchanging files like videos, images and scripts. Each user gets them from the nearest copy, so they arrive fast. If a CDN copy doesn't have a file yet, it fetches it once from your storage.",
    example: "When you stream a show, the video usually comes from a CDN server in your own country, not from the company's headquarters.",
    explain: {
      prompt: "In one sentence, why does a CDN make videos faster?",
      groups: [["close", "closer", "near", "nearby", "nearest", "local", "around", "world"],
               ["copy", "copies", "video", "videos", "file", "files", "fast", "faster", "distance"]],
      hint: "Mention copies of files and that they're close to the users."
    }
  },
  "queues": {
    title: "Take a number",
    term: "Message queues and background workers",
    pic: "🖥️ ➜ 📬 ➜ 👷 👷",
    body: "Slow jobs (sending emails, resizing photos, making reports) shouldn't keep users waiting. The server drops a job into a <b>queue</b> and answers immediately. <b>Workers</b> in the background take jobs from the queue one by one. If there's a rush, jobs simply wait their turn instead of crashing the site.",
    example: "When you order online, you see 'Order confirmed' instantly. The confirmation email is sent a few seconds later by a background worker.",
    explain: {
      prompt: "In one sentence, why use a queue for slow jobs?",
      groups: [["queue", "later", "background", "worker", "workers", "list", "wait", "line"],
               ["fast", "quick", "instantly", "immediately", "slow", "busy", "user", "users", "answer", "crash"]],
      hint: "Mention that the job is done later in the background, so users aren't kept waiting."
    }
  },
  "estimation": {
    title: "Napkin maths",
    term: "Back-of-the-envelope estimation",
    pic: "👥 × 📄 ÷ ⏱️ = 🖥️🖥️🖥️ + 1",
    body: "Before building, engineers do quick, rounded maths: <b>users × actions ÷ seconds in a day</b> gives the average load, a busy-hour multiplier gives the <b>peak</b>, and dividing by what one server can handle gives the number of servers. Then add a <b>spare</b> (N+1) in case one breaks.",
    example: "In interviews, saying \"about 200 requests a second on average, 1,000 at peak, so 3 servers plus a spare\" shows you can size a system.",
    explain: {
      prompt: "In one sentence, how do you estimate how many servers you need?",
      groups: [["peak", "busy", "average", "requests", "traffic", "users", "per second"],
               ["divide", "divided", "handle", "capacity", "each", "spare", "plus", "round"]],
      hint: "Mention the peak traffic and dividing by what one server handles (plus a spare)."
    }
  },
  "rate-limiting": {
    title: "Slow down there",
    term: "Rate limiter",
    pic: "🤖🤖🤖 ➜ 🚧 ✋   📱 ➜ 🚧 ✅",
    body: "A <b>rate limiter</b> counts how many requests each user (or IP address) sends and blocks anyone going over a limit, like 10 a second. Real people never notice, but bots, scrapers and buggy apps are stopped at the door before they can overload your servers.",
    example: "Log in with the wrong password too many times and you'll be told to wait. That's a rate limiter.",
    explain: {
      prompt: "In one sentence, what does a rate limiter do?",
      groups: [["block", "blocks", "stop", "stops", "limit", "limits", "slow", "deny", "reject"],
               ["too many", "many", "bot", "bots", "spam", "requests", "per second", "user", "abuse"]],
      hint: "Mention blocking, and who gets blocked (anyone sending too many requests)."
    }
  },
  "ticket-rush": {
    title: "Concert ticket rush",
    term: "Designing for a flash sale",
    pic: "🎸 2M 👥 ➜ 🚧 ➜ ⏳ ➜ 🚦 ➜ 🖥️🖥️🖥️ ➜ 👷 ➜ 🗄️🔒",
    body: "Flash sales combine everything: <b>rate limiting</b> for bots, <b>load balancing</b> over many servers, a <b>cache</b> for the page everyone reads, a <b>queue</b> as a fair waiting room, and a <b>database transaction</b> so each seat is sold exactly once.",
    example: "Ticket sites, sneaker drops and game console launches all use waiting rooms and per-person limits for exactly this reason.",
    explain: null
  },
  "sharding": {
    title: "Too big for one box",
    term: "Sharding (partitioning)",
    pic: "🖥️ ➜ 🧭 ➜ 🧩 A–F · 🧩 G–M · 🧩 N–S · 🧩 T–Z",
    body: "When one database can't hold all the data or take all the writes, you <b>split the data</b> into pieces called <b>shards</b>. Each shard is its own database with part of the data. A <b>shard key</b> (like the user ID) decides which shard a piece of data lives on, and a router sends each request to the right one.",
    example: "Big social networks and chat apps shard by user ID: your messages live on one shard, a friend's on another.",
    explain: {
      prompt: "In one sentence, what is sharding?",
      groups: [["split", "splits", "divide", "divides", "partition", "pieces", "parts", "spread", "break"],
               ["data", "database", "databases", "users", "rows", "shard", "shards", "machines", "servers"]],
      hint: "Mention splitting (or dividing) the data across several databases."
    }
  },
  "consistent-hashing": {
    title: "The hot shard",
    term: "Hot shards and consistent hashing",
    pic: "🧩🔥 🧩💤 🧩💤  ➜  💍  ➜  🧩🙂 🧩🙂 🧩🙂",
    body: "If you split data by something uneven (dates, popular names), one shard gets most of the traffic: a <b>hot shard</b>. <b>Hashing</b> turns each key into a scrambled number, so data spreads evenly. <b>Consistent hashing</b> places shards on a ring, so adding or removing a shard only moves a small slice of the data instead of reshuffling everything.",
    example: "Caches and databases like Cassandra and DynamoDB use consistent hashing to decide which machine stores each key.",
    explain: {
      prompt: "In one sentence, why use a hash to pick the shard?",
      groups: [["even", "evenly", "spread", "balance", "balanced", "equal", "fair", "random", "mix"],
               ["hot", "busy", "overload", "one shard", "load", "data", "traffic", "requests", "shards"]],
      hint: "Mention spreading the data or load evenly across the shards."
    }
  },
  "consistency": {
    title: "Where did my money go?",
    term: "Strong vs eventual consistency",
    pic: "💸 ➜ 🗄️ ⏳ 🪞 old?   vs   💸 ➜ 🗄️ ✅ 🪞 ✅",
    body: "Copies of data take a moment to update. <b>Eventual consistency</b>: copies catch up a little later, so a read might show old data for a moment (fast, fine for likes and views). <b>Strong consistency</b>: a write only counts once every copy has it, so every read is up to date (correct, but writes are slower).",
    example: "A like count that's a second behind is fine. Your bank balance being wrong after a payment is not.",
    explain: {
      prompt: "In one sentence, what is the difference between strong and eventual consistency?",
      groups: [["strong", "always", "latest", "up to date", "up-to-date", "correct", "same", "right"],
               ["eventual", "eventually", "later", "old", "stale", "behind", "catch up", "delay", "moment"]],
      hint: "Mention that strong means always up to date, and eventual means copies catch up later."
    }
  },
  "cap": {
    title: "The cable is cut",
    term: "The CAP theorem",
    pic: "🏢 ✂️ 🏢  ➜  🛡️ refuse (C)  or  🟢 keep going (A)",
    body: "Networks between data centres sometimes break: a <b>partition</b>. While that happens, a system must pick: <b>Consistency</b> (refuse or pause writes so nobody sees two different truths) or <b>Availability</b> (keep answering and fix differences later). You can't fully have both during a split. Good designs choose <b>per kind of data</b>.",
    example: "Payments and stock levels usually choose consistency. Chat, likes and shopping carts usually choose availability.",
    explain: {
      prompt: "In one sentence, what does the CAP theorem say?",
      groups: [["partition", "split", "network", "cut", "lose contact", "can't talk", "disconnect", "break"],
               ["consistency", "consistent", "availability", "available", "choose", "pick", "either", "trade"]],
      hint: "Mention the network split, and the choice between consistency and availability."
    }
  },
  "fault-tolerance": {
    title: "Expect things to break",
    term: "Redundancy and failover",
    pic: "🖥️💀 🖥️✅   🗄️💀 ➜ 🛟 takes over",
    body: "Anything that exists only once is a <b>single point of failure</b>: if it dies, everything dies. <b>Redundancy</b> means having spares: several servers behind a load balancer, and a <b>standby</b> database that copies the main one. When the main one fails, the standby takes over automatically. That's <b>failover</b>.",
    example: "Cloud providers spread copies across separate buildings (availability zones), so a fire or power cut in one doesn't take the service down.",
    explain: {
      prompt: "In one sentence, how do you survive a part dying?",
      groups: [["spare", "spares", "backup", "standby", "copy", "copies", "redundancy", "redundant", "two", "second", "extra", "more than one"],
               ["takes over", "take over", "failover", "fail over", "replace", "switch", "keeps", "continue", "survive", "still"]],
      hint: "Mention having a spare (or backup) that takes over when one part dies."
    }
  },
  "idempotency": {
    title: "Did that go through?",
    term: "Retries and idempotency",
    pic: "📱 💸 ➜ 🖥️ ✅ ➜ ✖️ lost  ·  📱 🔁 💸 (same 🔑) ➜ 🖥️ 'already done'",
    body: "Networks lose answers, so clients <b>retry</b>. A retry must be safe. An operation is <b>idempotent</b> if doing it twice has the same effect as doing it once. For payments, each request carries a unique <b>idempotency key</b>: if the server has seen that key before, it returns the old answer instead of charging again. A short <b>timeout</b> makes retries quick instead of hanging.",
    example: "Payment companies ask apps to send an idempotency key with every charge, so a shaky connection never charges a customer twice.",
    explain: {
      prompt: "In one sentence, how do you stop a retry from charging someone twice?",
      groups: [["key", "id", "unique", "idempotency", "idempotent", "token", "identifier"],
               ["same", "seen", "before", "twice", "duplicate", "repeat", "again", "once", "already", "retry"]],
      hint: "Mention a unique ID (key) and recognising a repeat of the same request."
    }
  },
  "observability": {
    title: "Flying blind",
    term: "Observability (metrics, logs, alerts)",
    pic: "📈 dashboards · 📜 logs · 🚨 alerts",
    body: "You can't fix what you can't see. <b>Metrics</b> show numbers over time (load, errors, response time). <b>Logs</b> record what happened, request by request. <b>Alerts</b> notify someone when a metric crosses a line, like 'database over 90% busy', ideally <i>before</i> users notice.",
    example: "Big services have engineers 'on call' whose phones buzz when an alert fires, even at 3 a.m.",
    explain: {
      prompt: "In one sentence, why do systems need monitoring?",
      groups: [["see", "know", "find", "spot", "notice", "understand", "detect", "measure", "watch"],
               ["problem", "problems", "wrong", "broken", "busy", "overloaded", "errors", "slow", "trouble", "alert", "alerts", "load"]],
      hint: "Mention seeing (or finding) problems like overloaded parts or errors."
    }
  },
  "multi-region": {
    title: "When a city goes dark",
    term: "Multi-region",
    pic: "🏢 East ⛈️💀   🔁   🏢 West ✅",
    body: "A whole data centre can fail: storms, floods, power cuts. Running in <b>more than one region</b> (far-apart places) means one can take over if another goes dark. Bonus: users are served by the region <b>nearest</b> to them, so the app is faster. The cost: data must be copied between regions, and keeping copies in sync over long distances is hard.",
    example: "Large streaming and shopping sites run in several regions around the world and move traffic away from a region that has trouble.",
    explain: {
      prompt: "In one sentence, why run a system in more than one region?",
      groups: [["region", "regions", "data centre", "data center", "place", "places", "location", "locations", "country", "city"],
               ["fail", "fails", "down", "dark", "outage", "survive", "backup", "take over", "faster", "closer", "near", "nearest", "disaster"]],
      hint: "Mention another region, and what it gives you (surviving an outage, or being closer to users)."
    }
  },
  "chaos-day": {
    title: "Chaos day",
    term: "Designing for failure",
    pic: "🐒💥 ➜ 🚦🖥️🖥️🖥️ ➜ ⚡ ➜ 🗄️ + 🛟 · 🔑 · 📈",
    body: "Some teams <b>break their own systems on purpose</b> (chaos engineering) to prove they survive. A resilient design has <b>no single point of failure</b>, <b>spare capacity</b> for spikes, <b>failover</b> for databases, <b>safe retries</b> with idempotency keys, and <b>monitoring</b> so problems are spotted fast.",
    example: "One famous streaming company built a tool that randomly switches off its own servers during work hours, so engineers fix weak spots before real outages find them.",
    explain: null
  },
  "rw-photogram": {
    title: "PhotoGram",
    term: "Designing a photo-sharing app",
    pic: "📸 ➜ 🪣 + 🌐   ·   📱 ➜ 🚦 ➜ 🖥️ ➜ ⚡ ➜ 🗄️   ·   📬 ➜ 👷 fan-out",
    body: "Photo apps split the work three ways: <b>object storage + CDN</b> for the big photo files, <b>servers + cache + database</b> for the feed, and a <b>queue + workers</b> to copy new posts into followers' feeds (<b>fan-out</b>). Celebrities are pulled in at read time instead.",
    example: "Inspired by Instagram, which grew to huge size on a fairly simple stack of web servers, caches and a sharded SQL database.",
    explain: null
  },
  "rw-streambox": {
    title: "StreamBox",
    term: "Designing a video streaming service",
    pic: "🎞️ ➜ 📬 ➜ 👷 encode ➜ 🪣 ➜ 🌐🌐🌐 ➜ 📺",
    body: "Streaming is mostly a <b>CDN problem</b>: video is huge, so copies live close to viewers and are placed there before big releases. New videos go through an <b>encoding pipeline</b> (queue + workers) that makes many sizes for every kind of screen.",
    example: "Inspired by Netflix, which runs its own CDN boxes inside internet providers' buildings.",
    explain: null
  },
  "rw-quickcart": {
    title: "QuickCart",
    term: "Designing quick-commerce delivery",
    pic: "🛒 ➜ 🗄️ exact stock  ·  🛵 📍 ➜ 🧩🧩🧩  ·  💳 🔑",
    body: "Quick delivery needs <b>exact live stock</b> (strong consistency, transactions), a flood of <b>rider location updates</b> in fast sharded storage, and <b>safe payments</b> with idempotency keys, all sized for the dinner rush.",
    example: "Inspired by Blinkit and other 10-minute grocery apps with dark stores across the city.",
    explain: null
  },
  "rw-chatterbox": {
    title: "ChatterBox",
    term: "Designing a messaging app",
    pic: "📱 ⇄ 🔌 ⇄ 📱   ·   🧩 messages   ·   📬 ➜ 👷 push",
    body: "Chat apps keep a <b>long-lived connection</b> to every online phone so messages can be pushed instantly, store messages in a <b>sharded store</b> until delivered, send <b>receipts</b> back as tiny messages, and use a <b>queue</b> for push notifications to offline friends.",
    example: "Inspired by WhatsApp, famous for handling millions of connections per server with a small team.",
    explain: null
  },
  "rw-ridenow": {
    title: "RideNow",
    term: "Designing ride-hailing",
    pic: "🚗📍 ➜ 🧩 map cells  ·  📱 🔎 nearby  ·  📬 ➜ 🧮 match",
    body: "Ride apps split the map into <b>cells</b> so 'who's nearby?' only searches a few cells, keep locations in fast <b>sharded</b> storage, and run <b>matching</b> in the background, reserving each driver in one step so no driver gets two trips.",
    example: "Inspired by Uber, which open-sourced H3, a hexagon grid covering the whole planet.",
    explain: null
  },
  "rw-askbot": {
    title: "AskBot",
    term: "Designing an AI chat app",
    pic: "💻 ➜ 🚧 ➜ 🖥️ ➜ 📬 ➜ 🧠🧠🧠 ⇢ words stream back",
    body: "AI chat apps protect expensive <b>GPUs</b> with <b>rate limits</b>, line requests up in a <b>queue</b> with a scheduler, <b>batch</b> questions together on the GPUs, and <b>stream</b> the answer word by word so it feels instant.",
    example: "Inspired by Claude and other AI assistants.",
    explain: null
  },
  "rw-tubetown": {
    title: "TubeTown", term: "Designing a video-sharing site",
    pic: "📤 ➜ 🪣 ➜ 📬 ➜ 👷 encode ➜ 🪣 ➜ 🌐 ➜ 📺",
    body: "Video sites separate <b>uploading</b> (object storage), <b>encoding</b> (a queue and many workers making every size) and <b>watching</b> (CDNs for popular videos, cheaper storage for the long tail).",
    example: "Inspired by YouTube, where hundreds of hours of video arrive every minute.",
    explain: null
  },
  "rw-chirper": {
    title: "Chirper", term: "Designing a short-post network",
    pic: "📱 ➜ ⚡ timelines  ·  ✍️ ➜ 📬 ➜ 👷 fan-out  ·  🔎 ➜ 📇",
    body: "Short-post networks keep <b>timelines precomputed</b> in caches, <b>fan out</b> posts in the background, send reads to <b>read copies</b>, and make search fast with an <b>inverted index</b>. Trending topics come from counting recent posts.",
    example: "Inspired by Twitter / X, where breaking news causes huge spikes.",
    explain: null
  },
  "rw-codoc": {
    title: "CoDoc", term: "Designing real-time collaboration",
    pic: "💻⇄🔌⇄🖥️⇄🔌⇄💻  ·  🪡 merge edits  ·  📜 log + 📸 snapshots",
    body: "Collaborative editors keep <b>open connections</b> to a document server, put simultaneous edits in one agreed order and <b>merge</b> them (operational transformation or CRDTs), and save a <b>log of changes</b> plus snapshots.",
    example: "Inspired by Google Docs and other online editors.",
    explain: null
  },
  "rw-safepay": {
    title: "SafePay", term: "Designing a payment system",
    pic: "📱🔑 ➜ 🖥️ ➜ 🗄️ ledger 🔁 🛟  ·  🧾 reconcile",
    body: "Payment systems use <b>idempotency keys</b> so retries are safe, <b>transactions</b> so money moves all-or-nothing, a <b>double-entry ledger</b> so totals always add up, and <b>standby databases</b> so confirmed payments are never lost.",
    example: "Inspired by payment companies, whose APIs ask for an idempotency key on every charge.",
    explain: null
  },
  "rw-pingme": {
    title: "PingMe", term: "Designing a notification system",
    pic: "🏢 ➜ 🚧 ➜ 🖥️ ➜ 📬📬📬 ➜ 👷👷 ➜ 📲",
    body: "Notification systems soak up bursts with <b>queues</b> (often one per priority), send through <b>workers</b>, <b>retry with backoff</b> when push services are busy, and use IDs to avoid sending the same alert twice.",
    example: "Inspired by the services that send app notifications, emails and texts for other companies.",
    explain: null
  },
  "rw-gatekeeper": {
    title: "Gatekeeper", term: "Designing a distributed rate limiter",
    pic: "🌍 ➜ 🚧🚧🚧 ⇅ ⚡ shared counts ➜ 🚦 ➜ 🖥️",
    body: "When one limiter isn't enough, several limiters must <b>share their counts</b> in a fast store, or each one only sees part of a user's traffic. Rules like the <b>token bucket</b> allow short bursts but cap the average.",
    example: "Inspired by the rate limiters that protect almost every big website and API.",
    explain: null
  },
  "mock-interview": {
    title: "Mock interview", term: "The system design interview",
    pic: "❓ ➜ 🧮 ➜ 🧱 ➜ 🔍 ➜ 🔄",
    body: "A real interview follows the same shape every time: <b>ask questions</b> to pin down what to build, do quick <b>napkin maths</b>, draw a <b>simple design</b>, then defend it when the interviewer pokes holes and <b>changes the requirements</b>. Talking clearly matters as much as the boxes.",
    example: "Most big tech companies give 45 to 60 minute system design rounds that look just like this.",
    explain: null
  }
};
