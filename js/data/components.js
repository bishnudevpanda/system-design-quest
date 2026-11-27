// ============================================================
// COMPONENTS: every part a player can place on the canvas.
//   capacity = how many requests per second it can handle
//   latency  = how many milliseconds it takes to answer one request
//   cost     = pretend dollars per month
//   connectsTo = which parts it is allowed to send requests to
// Levels can override capacity with  capacity: { server: 50 }
// ============================================================
window.SDQ = window.SDQ || {};

SDQ.COMPONENTS = {
  phone: {
    name: "Customers", icon: "📱", role: "client", cost: 0,
    desc: "People using your app on their phones.",
    connectsTo: ["dns", "server", "lb", "cdn", "ratelimit"]
  },
  bot: {
    name: "Spam bot", icon: "🤖", role: "client", cost: 0,
    desc: "A program hammering your site with requests.",
    connectsTo: ["dns", "server", "lb", "cdn", "ratelimit"]
  },
  server: {
    name: "Server", icon: "🖥️", role: "server", capacity: 2000, latency: 20, cost: 20,
    desc: "A computer that is always on and answers requests.",
    connectsTo: ["cache", "database", "nosql", "objectstore", "replica", "session", "queue", "router", "standby"]
  },
  dns: {
    name: "Phone book", icon: "📖", role: "dns", capacity: 10000, latency: 15, cost: 2,
    desc: "DNS: turns a name like bakery.com into a server address.",
    connectsTo: []
  },
  database: {
    name: "Database", icon: "🗄️", role: "sql", capacity: 300, latency: 10, cost: 30,
    desc: "Remembers data safely, even if the power goes off. Stores data in tables (SQL).",
    connectsTo: ["replica", "standby", "database"]
  },
  cache: {
    name: "Cache", icon: "⚡", role: "cache", capacity: 8000, latency: 1, cost: 15, hitRate: 0.9,
    desc: "A super-fast memory that keeps copies of popular answers.",
    connectsTo: ["database", "nosql", "replica"]
  },
  nosql: {
    name: "Document DB", icon: "📂", role: "nosql", capacity: 500, latency: 8, cost: 30,
    desc: "NoSQL: stores each item as a flexible document, any shape you like.",
    connectsTo: ["standby", "nosql"]
  },
  objectstore: {
    name: "Object storage", icon: "🪣", role: "objectstore", capacity: 5000, latency: 25, cost: 5,
    desc: "A huge, cheap bucket for big files like photos and videos.",
    connectsTo: []
  },
  index: {
    name: "Index", icon: "📇", role: "addon", cost: 5, addonFor: ["database", "nosql", "replica"],
    desc: "Drop it ON a database. Like the index at the back of a book: find things without reading every page.",
    connectsTo: []
  },
  upgrade: {
    name: "Bigger machine", icon: "⬆️", role: "addon", cost: 100, capMult: 4, addonFor: ["server"],
    desc: "Drop it ON a server: 4× more powerful (more CPU and memory), but pricey, and there's always a biggest size.",
    connectsTo: []
  },
  lb: {
    name: "Load balancer", icon: "🚦", role: "lb", capacity: 20000, latency: 2, cost: 10,
    desc: "A traffic cop: spreads requests evenly over many servers, and skips servers that are down.",
    connectsTo: ["server"]
  },
  session: {
    name: "Session store", icon: "🎫", role: "session", capacity: 10000, latency: 2, cost: 10,
    desc: "A shared place where every server can check who is logged in.",
    connectsTo: []
  },
  replica: {
    name: "Read copy", icon: "🪞", role: "replica", capacity: 300, latency: 10, cost: 30,
    desc: "A read replica: a copy of the database that answers reads. The main database must copy into it.",
    connectsTo: []
  },
  cdn: {
    name: "CDN", icon: "🌐", role: "cdn", capacity: 20000, latency: 5, cost: 15, hitRate: 0.95,
    desc: "Copies of big files kept close to users, all around the world. Phones connect to the nearest one.",
    connectsTo: ["server", "objectstore", "lb"]
  },
  queue: {
    name: "Queue", icon: "📬", role: "queue", capacity: 20000, latency: 2, cost: 5,
    desc: "A to-do list for slow jobs. The server drops a note in and answers the user right away.",
    connectsTo: ["worker", "gpu"]
  },
  worker: {
    name: "Worker", icon: "👷", role: "worker", capacity: 60, latency: 0, cost: 10,
    desc: "A background helper that takes jobs from a queue and does them, one after another.",
    connectsTo: ["database", "nosql"]
  },
  router: {
    name: "Shard router", icon: "🧭", role: "router", capacity: 20000, latency: 1, cost: 10,
    desc: "Knows which shard holds which data, and sends each request to the right one.",
    connectsTo: ["shard"]
  },
  shard: {
    name: "Shard", icon: "🧩", role: "shard", capacity: 300, latency: 10, cost: 30,
    desc: "One slice of the data: a database that holds only its share of the users.",
    connectsTo: []
  },
  hashring: {
    name: "Hash ring", icon: "💍", role: "addon", cost: 5, addonFor: ["router"],
    desc: "Drop it ON the shard router: mixes keys up (consistent hashing) so data spreads evenly, and adding a shard only moves a small part of it.",
    connectsTo: []
  },
  sync: {
    name: "Sync copying", icon: "⏱️", role: "addon", cost: 5, addonFor: ["replica"],
    desc: "Drop it ON a read copy: every write waits until this copy has it too. Always up to date, but writes get slower.",
    connectsTo: []
  },
  cp: {
    name: "Consistency first", icon: "🛡️", role: "addon", cost: 0, addonFor: ["database", "nosql"], excludes: ["ap"],
    desc: "Drop it ON a database: if the data centres lose contact, refuse writes rather than risk two different truths (the C in CAP).",
    connectsTo: []
  },
  ap: {
    name: "Stay available", icon: "🟢", role: "addon", cost: 0, addonFor: ["database", "nosql"], excludes: ["cp"],
    desc: "Drop it ON a database: if the data centres lose contact, keep accepting writes and sort out differences later (the A in CAP).",
    connectsTo: []
  },
  standby: {
    name: "Standby DB", icon: "🛟", role: "standby", capacity: 300, latency: 10, cost: 30,
    desc: "A spare copy of the main database. Connect main database ➜ standby. If the main one dies, the standby takes its place within a second (failover).",
    connectsTo: []
  },
  idem: {
    name: "Idempotency keys", icon: "🔑", role: "addon", cost: 5, addonFor: ["server"],
    desc: "Drop it ON a server: every payment carries a unique ID, so a repeated request is recognised and not charged twice.",
    connectsTo: []
  },
  timeout: {
    name: "Short timeout", icon: "⏲️", role: "addon", cost: 0, addonFor: ["phone"],
    desc: "Drop it ON the phones: give up waiting after a short time and retry, instead of hanging for ages.",
    connectsTo: []
  },
  merge: {
    name: "Edit merging", icon: "🪡", role: "addon", cost: 5, addonFor: ["server"],
    desc: "Drop it ON a server: when two people change the same spot at once, their edits are merged in a smart, agreed order (OT or CRDTs), so nobody's typing is lost.",
    connectsTo: []
  },
  gpu: {
    name: "GPU worker", icon: "🧠", role: "worker", capacity: 20, latency: 0, cost: 40,
    desc: "A worker with a powerful graphics chip that runs the AI model. Takes jobs from a queue. Expensive, and each one answers about 20 questions a second.",
    connectsTo: []
  },
  monitor: {
    name: "Monitoring", icon: "📈", role: "monitor", cost: 10,
    desc: "Dashboards, logs and alerts. Shows how busy every part is, and shouts when something is in trouble. No arrows needed.",
    connectsTo: []
  },
  ratelimit: {
    name: "Rate limiter", icon: "🚧", role: "ratelimit", capacity: 50000, latency: 1, cost: 5,
    desc: "A bouncer: blocks anyone sending way more requests than a real person could. Several limiters can share one count by connecting each to a cache.",
    connectsTo: ["lb", "server", "cache"]
  }
};

// What each kind of request does. "op" decides which parts it visits.
//   none  = the server can answer by itself
//   read  = needs data (a cache can answer it)
//   query = needs to search the database (a cache can't help)
//   write = saves something to a database
SDQ.KINDS = {
  page:      { label: "Asks for the menu page", color: "#38bdf8", op: "none" },
  read:      { label: "Looks up today's menu", color: "#38bdf8", op: "read", prefer: ["sql", "nosql"] },
  order:     { label: "Places an order", color: "#fbbf24", op: "write", prefer: ["sql", "nosql"] },
  product:   { label: "Adds a new product", color: "#c084fc", op: "write", prefer: ["nosql", "sql"] },
  search:    { label: "Searches old orders", color: "#f472b6", op: "query", prefer: ["sql", "nosql"] },
  photo:     { label: "Uploads a photo", color: "#34d399", op: "write", big: true, prefer: ["objectstore", "sql", "nosql"] },
  create:    { label: "Creates a short link", color: "#fbbf24", op: "write", prefer: ["nosql", "sql"] },
  lookup:    { label: "Opens a short link", color: "#38bdf8", op: "read", keyLookup: true, prefer: ["nosql", "sql"] },
  lookupHot: { label: "Opens the viral link", color: "#fb7185", op: "read", keyLookup: true, hitRate: 0.995, prefer: ["nosql", "sql"] },
  account:   { label: "Uses their account (logged in)", color: "#a78bfa", op: "none", session: true },
  video:     { label: "Watches a video", color: "#34d399", op: "read", big: true, static: true, prefer: ["objectstore"] },
  signup:    { label: "Signs up (sends a welcome email)", color: "#fde047", op: "job", jobWork: 15, jobExtra: 900 },
  browse:    { label: "Checks the concert page", color: "#38bdf8", op: "read", hitRate: 0.97, prefer: ["sql", "nosql"] },
  buy:       { label: "Buys a ticket", color: "#fbbf24", op: "job", writesDb: true, jobWork: 3, prefer: ["sql", "nosql"] },
  spam:      { label: "Spams requests", color: "#ef4444", op: "none", bot: true },
  post:      { label: "Saves a post", color: "#fbbf24", op: "write", prefer: ["sql", "nosql"], shard: true },
  profile:   { label: "Opens a profile", color: "#38bdf8", op: "read", prefer: ["sql", "nosql"], shard: true },
  balance:   { label: "Checks their balance", color: "#f472b6", op: "read", strong: true, prefer: ["sql"] },
  feed:      { label: "Scrolls the news feed", color: "#38bdf8", op: "read", prefer: ["sql"] },
  pay:       { label: "Makes a payment", color: "#fbbf24", op: "write", money: true, prefer: ["sql"] },
  message:   { label: "Sends a chat message", color: "#38bdf8", op: "write", prefer: ["nosql", "sql"], shard: true },
  // World 6 (mock interviews)
  paste:     { label: "Saves a new paste", color: "#fbbf24", op: "write", prefer: ["nosql", "sql"] },
  readpaste: { label: "Opens a paste link", color: "#38bdf8", op: "read", keyLookup: true, prefer: ["nosql", "sql"] },
  score:     { label: "Submits a game score", color: "#fbbf24", op: "write", prefer: ["sql", "nosql"] },
  board:     { label: "Views the top 100", color: "#38bdf8", op: "read", hitRate: 0.99, prefer: ["sql", "nosql"] },
  menus:     { label: "Browses restaurants and menus", color: "#38bdf8", op: "read", hitRate: 0.95, prefer: ["sql", "nosql"] },
  hsearch:   { label: "Searches hotels by city and dates", color: "#38bdf8", op: "read", keyLookup: true, prefer: ["sql", "nosql"] },
  live:      { label: "Checks the live score", color: "#34d399", op: "read", static: true, prefer: ["sql", "nosql"] },
  goal:      { label: "Updates the score (official scorer)", color: "#fbbf24", op: "write", prefer: ["sql", "nosql"] },
  chunk:     { label: "Uploads changed file pieces", color: "#34d399", op: "write", big: true, prefer: ["objectstore"] },
  meta:      { label: "Saves file details (name, version)", color: "#fbbf24", op: "write", prefer: ["sql", "nosql"] },
  listsync:  { label: "Asks 'what changed?'", color: "#38bdf8", op: "read", prefer: ["sql", "nosql"] },
  // World 5 (real-world bosses)
  vupload:   { label: "Uploads a 4K video", color: "#34d399", op: "write", big: true, prefer: ["objectstore"] },
  opendoc:   { label: "Opens a document", color: "#38bdf8", op: "read", prefer: ["nosql", "sql"] },
  edit:      { label: "Types in the shared document", color: "#fbbf24", op: "job", writesDb: true, jobWork: 1, collab: true, prefer: ["nosql", "sql"] },
  cursor:    { label: "Shows where their cursor is", color: "#38bdf8", op: "none" },
  alert:     { label: "Sends an alert to a phone", color: "#fde047", op: "job", jobWork: 2, jobExtra: 500 },
  pic:       { label: "Views a photo", color: "#34d399", op: "read", big: true, static: true, prefer: ["objectstore"] },
  share:     { label: "Shares a post (copied into followers' feeds)", color: "#c084fc", op: "job", writesDb: true, jobWork: 3, prefer: ["sql", "nosql"] },
  encode:    { label: "Uploads a new episode (needs encoding)", color: "#fde047", op: "job", jobWork: 25, jobExtra: 4000 },
  stock:     { label: "Checks what's in stock", color: "#f472b6", op: "read", strong: true, prefer: ["sql"] },
  cart:      { label: "Pays for an order", color: "#fbbf24", op: "write", money: true, prefer: ["sql"] },
  gps:       { label: "Sends their location", color: "#a78bfa", op: "write", shard: true, prefer: ["nosql", "sql"] },
  nearby:    { label: "Looks for drivers nearby", color: "#38bdf8", op: "read", shard: true, prefer: ["nosql", "sql"] },
  ride:      { label: "Requests a ride (needs matching)", color: "#fbbf24", op: "job", writesDb: true, jobWork: 3, prefer: ["sql", "nosql"] },
  history:   { label: "Opens a chat", color: "#38bdf8", op: "read", shard: true, prefer: ["nosql", "sql"] },
  notify:    { label: "Messages an offline friend (push notification)", color: "#fde047", op: "job", jobWork: 10, jobExtra: 800 },
  ask:       { label: "Asks the assistant a question", color: "#c084fc", op: "job", jobWork: 30, jobExtra: 4000 },
  chats:     { label: "Opens an old conversation", color: "#38bdf8", op: "read", prefer: ["sql", "nosql"] },
  payment:   { label: "Sends money", color: "#fbbf24", op: "write", money: true, prefer: ["sql"] }
};

// Friendly explanations of why a request failed.
SDQ.REASONS = {
  noServer: { icon: "❓", text: "The requests had nowhere to go. Nothing was there to answer them." },
  noDns:    { icon: "❓", text: "The phones don't know where bakery.com is. They need a phone book (DNS) to turn the name into an address." },
  noDb:     { icon: "🗄️", text: "The server needed to save or read data, but it isn't connected to anywhere that stores data." },
  down:     { icon: "🔄", text: "Some requests arrived while a part was restarting or had crashed." },
  overload: { icon: "🔥", text: "got more requests per second than it can handle, so it started dropping them." },
  shape:    { icon: "🧩", text: "Some products didn't fit the database's fixed table columns (a cake has toppings, a mug has a size...)." },
  mismatch: { icon: "⚖️", text: "Some orders and their payments didn't save together. Money records need the strict rules of a SQL database." },
  full:     { icon: "📦", text: "The database ran out of space. Big files like photos filled it up." },
  loggedOut:{ icon: "🎫", text: "Users got logged out: their login was remembered by a different server than the one they reached." },
  limited:  { icon: "🚧", text: "The rate limiter blocked real customers. Only spammers should be blocked." },
  lbNoServer: { icon: "🚦", text: "The load balancer isn't connected to any servers." },
  cdnNoOrigin: { icon: "🌐", text: "The CDN didn't have the video yet and had nowhere to fetch it from. Connect it to the storage or server." },
  stale:    { icon: "🕰️", text: "Some customers saw an OLD balance: a read copy hadn't received the latest payment yet." },
  partition: { icon: "🌉", text: "While the data centres couldn't talk, a database refused writes to stay safe." },
  unlinked: { icon: "🗺️", text: "A new database in the other region was empty. Connect the databases with an arrow so the data is copied across." },
  noShard:  { icon: "🧭", text: "The shard router isn't connected to any shards." },
  emptyReplica: { icon: "🪞", text: "A read copy was empty. Connect the main database to it, so it gets copies of the data." }
};
