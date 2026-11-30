# System Design Quest

A free browser game that teaches system design, from "what is a server?" all the way to interview-ready, one small visual step at a time.

You drag parts (servers, databases, caches...) onto a canvas, press **Run**, and watch traffic flow through what you built as moving dots. When something breaks, you see it happen, fix it, and learn why the fix works.

---

## How to run it (no installing anything)

1. Copy the whole `system-design-quest` folder to your computer (for example to your Desktop). Keep the folders inside it exactly as they are.
2. Open the folder and **double-click `index.html`**.
3. It opens in your web browser. That's it, you're playing.

Works best in **Chrome, Edge, Firefox or Safari** on a laptop or desktop.

Your progress (stars, designs, concept cards) is saved in your browser automatically. It stays on your computer only.

### If double-clicking doesn't work

Right-click `index.html` → **Open with** → choose Chrome (or another browser).

### Optional: run it as a tiny local website

You don't need this now. It becomes useful later (for example before putting the game online).

- If you have Python installed, open a terminal in the `system-design-quest` folder and run:
  `python -m http.server 8000`
  then open <http://localhost:8000> in your browser.
- Or in VS Code, install the "Live Server" extension, right-click `index.html` → **Open with Live Server**.

---

## What's in the game right now

| World | Level | What you learn |
|---|---|---|
| 1 | 1.1 Hello, server | Client and server |
| 1 | 1.2 The internet's phone book | DNS |
| 1 | 1.3 Don't forget my order | Databases and persistence |
| 1 | 1.4 Far, far away | Latency (distance takes time) |
| 1 | 👑 Boss: The packet's journey | "What happens when you type a web address?" |
| 2 | 2.1 Remember the answer | Caching |
| 2 | 2.3 Tables or folders? | SQL vs NoSQL databases |
| 2 | 2.4 Find it fast | Database indexes |
| 2 | 2.5 Where do photos go? | Object storage |
| 2 | 👑 Boss: Short links | Full mini interview: design a URL shortener (ask questions, estimate, build, explain, compare) |
| 3 | 3.1 Bigger or more? | Scaling up (a bigger machine) |
| 3 | 3.2 The traffic cop | Scaling out with a load balancer |
| 3 | 3.3 Who are you again? | Stateless servers + session store |
| 3 | 3.4 Copies of the database | Read replicas |
| 3 | 3.5 Closer to home | CDN |
| 3 | 3.6 Take a number | Queues and background workers |
| 3 | 3.7 Napkin maths | Back-of-the-envelope estimation, then build your plan |
| 3 | 3.8 Slow down there | Rate limiting |
| 3 | 👑 Boss: Concert ticket rush | 2 million fans, 50,000 tickets: the full flash-sale interview |
| 4 | 4.1 Too big for one box | Sharding (splitting data over many databases) |
| 4 | 4.2 The hot shard | Hot shards and consistent hashing |
| 4 | 4.3 Where did my money go? | Strong vs eventual consistency |
| 4 | 4.4 The cable is cut | The CAP theorem (consistency or availability during a network split) |
| 4 | 4.5 Expect things to break | Redundancy, standby databases and failover |
| 4 | 4.6 Did that go through? | Retries, timeouts and idempotency keys |
| 4 | 4.7 Flying blind | Observability: metrics, logs and alerts |
| 4 | 4.8 When a city goes dark | Running in more than one region |
| 4 | 👑 Boss: Chaos day | Survive five deliberate failures, then defend your design |
| 5 | 📸 5.1 PhotoGram | A photo-sharing app (inspired by Instagram). Stress test: a pop star posts |
| 5 | 🎬 5.2 StreamBox | Video streaming (inspired by Netflix). Stress test: a final season drops at midnight |
| 5 | 🛒 5.3 QuickCart | 10-minute grocery delivery (inspired by Blinkit). Stress test: the 8 PM dinner rush |
| 5 | 💬 5.4 ChatterBox | A messaging app (inspired by WhatsApp). Stress test: New Year's midnight |
| 5 | 🚕 5.5 RideNow | Ride-hailing (inspired by Uber). Stress test: rain as a stadium empties |
| 5 | 🤖 5.6 AskBot | An AI chat app (inspired by Claude). Stress test: a launch triples traffic |
| 5 | 📹 5.7 TubeTown | Video sharing (inspired by YouTube). Stress test: a 4K upload storm |
| 5 | 🐦 5.8 Chirper | Short posts (inspired by Twitter / X). Stress test: breaking news |
| 5 | 📝 5.9 CoDoc | Live document editing (inspired by Google Docs). Stress test: 50 people typing at once |
| 5 | 💳 5.10 SafePay | Payments. Stress test: networks, servers and the database fail mid-payment |
| 5 | 🔔 5.11 PingMe | Notifications. Stress test: 100 million alerts at once |
| 5 | 🛡️ 5.12 Gatekeeper | A distributed rate limiter. Stress test: a botnet attack |
| 6 | 📋 6.1 Mock: Paste and share | Junior track mock interview |
| 6 | 🏆 6.2 Mock: Game leaderboard | Junior track mock interview |
| 6 | 🍔 6.3 Mock: Food delivery app | Mid track mock interview |
| 6 | 🏨 6.4 Mock: Hotel booking | Mid track mock interview |
| 6 | ⚽ 6.5 Mock: Live scores for the final | Senior track mock interview |
| 6 | ☁️ 6.6 Mock: File sync | Senior track mock interview |

World 5 bosses use made-up names and no logos; the lesson text says which real app inspired each one. Each ends with a side-by-side reveal of your design next to how that kind of app is commonly built, plus links to read more.

World 6 mock interviews run against a clock: you type your own clarifying questions, do napkin maths, build a design, answer follow-up questions picked from what YOU built, and handle a surprise requirement change. The scorecard rates six areas (requirements, estimation, design, deep dive, trade-offs, communication), gives coaching notes, and keeps an interview readiness score from your last 3 mocks.

Levels 2.2, 2.6 and 2.7 show as "coming later" on the map. They never block progress.

**Side quests:** 12 optional extras (🎬 Side quests button on the map, or offered after a level): a short YouTube video played in the standard player with the creator credited (plus a "Watch on YouTube" link), free reading links, and a 3-question quiz that earns a 🎖️ badge. Edit them in `js/data/sidequests.js`. YouTube usually only plays embedded videos on the online version; when you open the game from your computer, use "Watch on YouTube".

**Sound & music:** every sound is generated in the browser (no sound files). There are two original background tracks, *Packet Drift* (calm lo-fi) and *Load Spike* (driving synthwave), written note by note in `js/music.js` and played by a small built-in synthesizer, so there is no copyrighted music. The 🎵 button in the bottom-left corner opens the settings: mute everything, music on/off, **Play all** (every track on loop) or pick one track to repeat, skip to the next track, and separate volume sliders for music and sound effects. All settings are remembered.

**Not built yet (planned):** the AI interviewer (the boss interviews and mocks check typed answers for key ideas for now, because the game runs offline).

The landing page uses the free "Russo One" font from Google Fonts when you're online; offline it falls back to a standard bold font, and everything still works.

Every level follows the same loop: read the brief → press Run and watch it fail → a new tool unlocks → fix the design → earn up to 3 stars → collect a concept card → explain the idea in one sentence.

**Controls**

- Drag a part from the **Toolbox** onto the canvas (or just click it).
- Some tools are add-ons (🔑, 💍, ⏱️, 🛡️, 🟢, ⏲️): drop them ON a part to give it that ability.
- Drag from a part's **blue dot** onto another part to connect them with an arrow (arrows go from the one who asks to the one who answers).
- Click a part or arrow, then press the red **✕** (or the Delete key) to remove it.
- 🐢 / 1× / 2× changes the simulation speed. Slow motion helps you see where requests fail.
- 💡 Hint gives you a nudge. ↺ Start over resets the level's design.

---

## Folder map

```
system-design-quest/
├── index.html            ← open this to play
├── README.md             ← this file
├── css/
│   └── style.css         ← colours and layout
└── js/
    ├── data/             ← ALL the game content (easy to edit)
    │   ├── components.js ← the parts: capacity, speed, cost
    │   ├── concepts.js   ← concept cards and "explain it back" words
    │   ├── levels.js     ← every level: story, goals, budget, hints
    │   ├── bosses.js     ← boss interviews (Worlds 1 to 4)
    │   ├── realworld.js  ← World 5 real-world bosses
    │   ├── mocks.js      ← World 6 mock interviews + design-based follow-up questions
    │   └── sidequests.js ← side quest videos, links and quizzes
    ├── storage.js        ← saving progress + concept strength scores
    ├── sfx.js            ← audio engine + sound effects (made in the browser)
    ├── music.js          ← the two background music tracks + player
    ├── soundpanel.js     ← sound & music settings panel
    ├── quests.js         ← side quest screens and quizzes
    ├── sim.js            ← the traffic simulation
    ├── editor.js         ← the drag-and-drop canvas
    ├── ui.js             ← screens, level flow, star scoring
    ├── boss.js           ← boss interview flow
    ├── hero.js           ← the animated network on the landing page
    └── main.js           ← starts the game
```

The game is plain HTML, CSS and JavaScript with no build step and no internet connection needed, so it runs by just opening the file. Content lives in `js/data/`, so new levels can be added without touching the engine.

---

## Testing notes (for Bishnu)

When you play, it really helps to note:

- Where you got **stuck or confused** (which level, what you were trying to do).
- Any text that was **unclear** or used a word you didn't know.
- Anything that felt **too easy, too hard, or slow**.
- Bugs: what you clicked, what you expected, what happened. A screenshot is perfect.

To start fresh, use **Reset progress** on the map screen.
