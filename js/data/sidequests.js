// ============================================================
// SIDE QUESTS (optional extras after a level)
// One short video or reading, then a 3-question quiz.
// Pass the quiz (2 of 3 right) to earn a 🎖️ quest badge and a
// boost to that concept's strength. Side quests never block
// the main path.
//
// video: a YouTube video id. It plays in the standard YouTube
//        player so the creator keeps the views and credit. A
//        "Watch on YouTube" link is always shown too, in case
//        the creator turned off embedding.
// reads: free links (and paid books clearly marked, no link).
// Every link and video here was checked when it was added
// (Nov 2026). Videos can disappear, so check them now and then.
// ============================================================
window.SDQ = window.SDQ || {};

SDQ.SIDEQUESTS = {

  "1.2": {
    concept: "dns", title: "How DNS finds a website",
    hook: "Want to see what really happens when you type a web address?",
    video: { id: "mpQZVYPuDGU", title: "How a DNS Server (Domain Name System) works.", creator: "PowerCert Animated Videos" },
    reads: [{ label: "What is DNS? (Cloudflare Learning Center)", url: "https://www.cloudflare.com/learning/dns/what-is-dns/", note: "Free article. Read the first few sections." }],
    quiz: [
      { q: "What does DNS turn a name like shop.com into?", options: ["A password", "An IP address (the server's number)", "A web page", "A database table"], answer: 1, why: "DNS is the internet's phone book: names in, IP addresses out." },
      { q: "Why don't you wait for the full DNS lookup on every single visit?", options: ["The answer is cached for a while", "Browsers skip DNS for popular sites", "DNS only runs once a year", "The server sends it in advance"], answer: 0, why: "Answers are cached by your browser, computer and DNS resolver for a set time (the TTL)." },
      { q: "If DNS is broken, what happens even though the server is fine?", options: ["Nothing changes", "Pages load faster", "People can't find the server by its name", "The database is deleted"], answer: 2, why: "The server is up, but nobody can look up its address." }
    ]
  },

  "2.1": {
    concept: "caching", title: "Caching in the real world",
    hook: "Want to see how caching works in the real world?",
    video: { id: "nVKl6K6k2BY", title: "Caching Explained – Faster Data, Reduced Latency", creator: "Software Interviews Prep" },
    reads: [{ label: "What is caching? (AWS)", url: "https://aws.amazon.com/caching/", note: "Free overview page." }],
    quiz: [
      { q: "What is a cache 'hit'?", options: ["The cache crashed", "The answer was already in the cache", "The database was asked", "A user clicked a link"], answer: 1, why: "A hit means the cache answered by itself, fast, without the database." },
      { q: "Why is a cache faster than a database?", options: ["It keeps data in memory", "It has more disks", "It stores fewer columns", "It is always in another country"], answer: 0, why: "Memory is much faster to read than disk." },
      { q: "What is the main risk of caching?", options: ["It costs nothing", "Users might see old (stale) data", "It makes writes faster", "It deletes data"], answer: 1, why: "If the data changes and the cache isn't updated, users see the old copy until it expires." }
    ]
  },

  "2.3": {
    concept: "database-types", title: "SQL or NoSQL?",
    hook: "Want a clear comparison of the two big kinds of database?",
    video: { id: "ruz-vK8IesE", title: "SQL vs NoSQL Explained", creator: "Be A Better Dev" },
    reads: [],
    quiz: [
      { q: "Which is a strength of SQL (table) databases?", options: ["No structure at all", "Strong rules and joins across related tables", "They can't be indexed", "They only store photos"], answer: 1, why: "SQL databases shine when data is related and must follow strict rules, like orders and payments." },
      { q: "Which data fits a document (NoSQL) database well?", options: ["Bank transfers between accounts", "Product listings where each product has different fields", "A table that must join 10 others", "None, NoSQL can't store data"], answer: 1, why: "Flexible documents suit data whose shape varies from item to item." },
      { q: "Why do many NoSQL databases scale out easily?", options: ["They are designed to be split across many machines", "They use less electricity", "They have no network", "They never store data"], answer: 0, why: "Many NoSQL systems were built from the start to spread data across machines." }
    ]
  },

  "3.1": {
    concept: "scaling", title: "Bigger box or more boxes?",
    hook: "Want to hear the scaling trade-off explained by an engineer?",
    video: { id: "p1YQU5sEz4g", title: "System Design: What is Horizontal vs Vertical Scaling?", creator: "Be A Better Dev" },
    reads: [{ label: "The System Design Primer (free, on GitHub)", url: "https://github.com/donnemartin/system-design-primer", note: "Free. Open the section on scalability." }],
    quiz: [
      { q: "Vertical scaling means...", options: ["Adding more servers", "Making one server bigger", "Moving to another country", "Deleting old data"], answer: 1, why: "Vertical = a bigger box (more CPU, memory)." },
      { q: "A big drawback of vertical scaling is...", options: ["There's a limit to how big one machine can get, and it's still one point of failure", "It needs a load balancer", "It's always free", "It makes code shorter"], answer: 0, why: "One huge server has a ceiling, and if it dies, everything dies." },
      { q: "What does horizontal scaling usually need in front of the servers?", options: ["A printer", "A load balancer", "A second database", "Nothing at all"], answer: 1, why: "A load balancer spreads requests across the many servers." }
    ]
  },

  "3.2": {
    concept: "load-balancing", title: "How load balancers share the work",
    hook: "Want a short explainer on load balancing from a well-known system design teacher?",
    video: { id: "K0Ta65OqQkY", title: "What is LOAD BALANCING? ⚖️", creator: "Gaurav Sen" },
    reads: [{ label: "Google SRE book, Chapter 19: Load Balancing at the Frontend", url: "https://sre.google/sre-book/load-balancing-frontend/", note: "Free online. Advanced: read the introduction only." }],
    quiz: [
      { q: "What does a load balancer do?", options: ["Stores user photos", "Spreads incoming requests across several servers", "Makes the database bigger", "Encrypts passwords"], answer: 1, why: "It's the traffic cop in front of your servers." },
      { q: "What happens when one server behind a load balancer dies?", options: ["The whole site goes down", "The load balancer stops sending it traffic", "All data is lost", "Users must restart their phones"], answer: 1, why: "Health checks spot the dead server and traffic goes to the healthy ones." },
      { q: "'Round robin' means...", options: ["Requests go to servers in turn: 1, 2, 3, 1, 2, 3...", "Only the fastest server is used", "Requests are dropped randomly", "Servers take turns being switched off"], answer: 0, why: "Round robin simply rotates through the servers." }
    ]
  },

  "3.4": {
    concept: "replication", title: "Copies of the database",
    hook: "Want to see how database copies (replicas) stay in sync?",
    video: { id: "gNVwfDOj8Cw", title: "Database Replication Explained", creator: "Irtiza Hafiz" },
    reads: [{ label: "Designing Data-Intensive Applications by Martin Kleppmann, Chapter 5 (Replication)", note: "💲 Paid book, optional. The classic deep dive." }],
    quiz: [
      { q: "In leader-follower replication, where do writes go?", options: ["To any follower", "To the leader (main) database", "Only to the cache", "Nowhere"], answer: 1, why: "The leader takes writes and copies them to the followers." },
      { q: "What is 'replication lag'?", options: ["A follower is a little behind the leader", "The leader is slower than the follower", "A broken network cable", "A type of index"], answer: 0, why: "Copies take time, so a follower may briefly show older data." },
      { q: "Replicas mainly help with...", options: ["Handling many more reads, and surviving a database failure", "Making writes unlimited", "Making the app look nicer", "Lowering the number of users"], answer: 0, why: "Reads spread across copies, and a copy can take over if the leader dies." }
    ]
  },

  "3.5": {
    concept: "cdn", title: "Content delivery networks",
    hook: "Want to see how videos and images reach you so fast?",
    video: { id: "b4_6thkYZXs", title: "What is a CDN (Content Delivery Network)?", creator: "Gaurav Sen" },
    reads: [{ label: "What is a CDN? (Cloudflare Learning Center)", url: "https://www.cloudflare.com/learning/cdn/what-is-a-cdn/", note: "Free article." }],
    quiz: [
      { q: "Why is a CDN faster for users far away?", options: ["It serves copies from a location near the user", "It compresses users' phones", "It skips the internet", "It only works at night"], answer: 0, why: "Shorter distance = less waiting." },
      { q: "Which content suits a CDN best?", options: ["Your bank balance", "Images, videos and other files that are the same for everyone", "A private chat message", "A one-time password"], answer: 1, why: "Static, shared content can be copied and cached everywhere." },
      { q: "When the CDN doesn't have a file yet, it...", options: ["Shows an error forever", "Fetches it from the origin and keeps a copy", "Asks the user to upload it", "Deletes the website"], answer: 1, why: "That first request is a 'miss'; after that, nearby users get the cached copy." }
    ]
  },

  "3.8": {
    concept: "rate-limiting", title: "Rate limiting algorithms",
    hook: "Want to see the main ways rate limiters decide who gets through?",
    video: { id: "mQCJJqUfn9Y", title: "Five Rate Limiting Algorithms ~ Key Concepts in System Design", creator: "Hello Byte" },
    reads: [{ label: "Google SRE book, Chapter 21: Handling Overload", url: "https://sre.google/sre-book/handling-overload/", note: "Free online. Advanced: skim the first part." }],
    quiz: [
      { q: "What does a rate limiter protect against?", options: ["One user or bot sending far too many requests", "Slow Wi-Fi", "Old browsers", "Spelling mistakes"], answer: 0, why: "It caps how fast anyone can send requests." },
      { q: "In a token bucket, what lets a request through?", options: ["Having a token in the bucket", "Having a password", "Being the first user of the day", "Using HTTPS"], answer: 0, why: "Tokens refill at a steady rate; each request spends one, so short bursts are fine but the average is capped." },
      { q: "What should a limited user usually get back?", options: ["Their data deleted", "A 'too many requests, try later' answer", "A free upgrade", "Nothing, ever"], answer: 1, why: "HTTP 429 'Too Many Requests' tells clients to slow down and retry later." }
    ]
  },

  "4.1": {
    concept: "sharding", title: "Splitting a database: sharding",
    hook: "Want to see how big apps split one database into many?",
    video: { id: "hdxdhCpgYo8", title: "What is Database Sharding?", creator: "Be A Better Dev" },
    reads: [{ label: "Designing Data-Intensive Applications by Martin Kleppmann, Chapter 6 (Partitioning)", note: "💲 Paid book, optional." }],
    quiz: [
      { q: "Sharding means...", options: ["Copying the whole database to every server", "Splitting the data so each database holds only part of it", "Deleting half the data", "Encrypting the database"], answer: 1, why: "Each shard holds a slice of the data, so each one handles less." },
      { q: "What is a 'shard key'?", options: ["The password for a shard", "The field used to decide which shard a row lives on", "A kind of cache", "The biggest table"], answer: 1, why: "For example user ID: it decides where each user's data goes." },
      { q: "What is a 'hot shard'?", options: ["A shard getting far more traffic than the others", "A shard with a fire", "A newly added shard", "A shard with no data"], answer: 0, why: "A bad shard key (or a celebrity user) can overload one shard." }
    ]
  },

  "4.2": {
    concept: "consistent-hashing", title: "Consistent hashing",
    hook: "Want to see how the hash ring moves so little data?",
    video: { id: "Nq_07Nhz2WM", title: "Consistent Hashing ~ Key Concepts in System Design", creator: "Hello Byte" },
    reads: [],
    quiz: [
      { q: "With simple 'id % number of servers', what goes wrong when you add a server?", options: ["Almost every key moves to a different server", "Nothing moves", "Only one key moves", "The servers merge"], answer: 0, why: "Change the number you divide by and nearly every answer changes." },
      { q: "With consistent hashing, adding a server moves...", options: ["Everything", "Only a small share of the keys", "No keys at all, ever", "Only the newest keys"], answer: 1, why: "Only keys between the new server and its neighbour on the ring move." },
      { q: "Why use 'virtual nodes' on the ring?", options: ["To spread keys more evenly between servers", "To save money on servers", "To hide the servers", "To slow things down"], answer: 0, why: "Each server appears many times on the ring, which evens out the load." }
    ]
  },

  "4.4": {
    concept: "cap", title: "The CAP theorem in 6 minutes",
    hook: "Want a quick recap of the CAP trade-off for interviews?",
    video: { id: "DpzMkfhV4Tg", title: "CAP Theorem Explained in 6 Minutes - System Design Interview Prep", creator: "Monis Yousuf" },
    reads: [{ label: "Designing Data-Intensive Applications by Martin Kleppmann, Chapter 9 (Consistency and Consensus)", note: "💲 Paid book, optional. Advanced." }],
    quiz: [
      { q: "During a network split (partition), a system must choose between...", options: ["Speed and cost", "Consistency and availability", "SQL and NoSQL", "Servers and phones"], answer: 1, why: "Either refuse some requests to stay correct, or answer everyone and risk old data." },
      { q: "A bank balance should usually favour...", options: ["Consistency (never show a wrong balance)", "Availability (always answer, even if wrong)", "Neither", "Colours"], answer: 0, why: "Showing a wrong balance is worse than a short error." },
      { q: "A social media 'likes' counter can usually favour...", options: ["Consistency", "Availability (a slightly old count is fine)", "Deleting likes", "Nothing"], answer: 1, why: "Nobody is harmed if a like count is a few seconds behind." }
    ]
  },

  "4.6": {
    concept: "idempotency", title: "Safe retries with idempotent APIs",
    hook: "Want to read how a big cloud company makes retries safe?",
    video: null,
    reads: [{ label: "Making retries safe with idempotent APIs (Amazon Builders' Library)", url: "https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/", note: "Free article, about 15 minutes. The first half is enough." }],
    quiz: [
      { q: "An idempotent request is one that...", options: ["Can be repeated safely: doing it twice has the same effect as once", "Is always fast", "Can never fail", "Is encrypted"], answer: 0, why: "Retrying it can't, for example, charge you twice." },
      { q: "How does an idempotency key help?", options: ["The server remembers the key and ignores repeats of the same request", "It makes the request smaller", "It speeds up the network", "It deletes duplicates from the database later"], answer: 0, why: "Same key = same request, so the server returns the first result instead of doing it again." },
      { q: "Why do clients retry at all?", options: ["Networks fail, and the client often can't tell if the first try worked", "To annoy the server", "Because servers ask them to", "They never should"], answer: 0, why: "A timeout doesn't tell you whether the request reached the server." }
    ]
  }
};
