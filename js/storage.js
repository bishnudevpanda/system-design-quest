// ============================================================
// SAVING PROGRESS + ADAPTIVE LEARNING
// Everything is saved in the browser (localStorage). No account.
// Concept scores use the Elo rating idea from chess:
//   new = old + K * (result - expected)
//   expected = 1 / (1 + 10^((difficulty - old) / 400))
// Scores fade a little each day you don't practise.
// ============================================================
window.SDQ = window.SDQ || {};

(function () {
  const KEY = "sdq-save-v1";
  const START_SCORE = 800;
  const K = 40;
  const FADE_AFTER_DAYS = 3;   // no fading for the first 3 days
  const FADE_PER_DAY = 6;      // then lose 6 points a day
  const REVIEW_FADE = 40;      // suggest a review once a score has faded this much
  const REVIEW_BELOW = 700;    // ...or if it has dropped this low

  function blank() {
    return { levels: {}, concepts: {}, cards: [], settings: {} };
  }

  let data = blank();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) data = Object.assign(blank(), JSON.parse(raw));
  } catch (e) { /* private mode etc: play without saving */ }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { }
  }

  function daysSince(ts) { return (Date.now() - ts) / 86400000; }

  SDQ.Save = {
    get data() { return data; },

    level(id) { return data.levels[id] || {}; },

    setLevel(id, patch) {
      data.levels[id] = Object.assign({}, data.levels[id] || {}, patch);
      save();
    },

    // record a finished level: keeps the best star count
    complete(id, stars) {
      const prev = data.levels[id] || {};
      data.levels[id] = Object.assign({}, prev, {
        completed: true,
        stars: Math.max(prev.stars || 0, stars)
      });
      save();
    },

    addCard(conceptId) {
      if (!data.cards.includes(conceptId)) { data.cards.push(conceptId); save(); }
    },

    // Elo update. result: 1 = clean pass, 0.5 = pass with hints, 0 = fail
    practise(conceptId, difficulty, result, weight) {
      const c = data.concepts[conceptId] || { score: START_SCORE, last: Date.now() };
      const current = SDQ.Save.conceptScore(conceptId);
      const expected = 1 / (1 + Math.pow(10, (difficulty - current) / 400));
      c.score = Math.round(current + K * (weight || 1) * (result - expected));
      c.last = Date.now();
      data.concepts[conceptId] = c;
      save();
      return c.score;
    },

    // the score with fading applied
    conceptScore(conceptId) {
      const c = data.concepts[conceptId];
      if (!c) return START_SCORE;
      const d = daysSince(c.last);
      const fade = d > FADE_AFTER_DAYS ? (d - FADE_AFTER_DAYS) * FADE_PER_DAY : 0;
      return Math.round(Math.max(400, c.score - fade));
    },

    // review is suggested once a concept has faded noticeably, or was failed a lot
    needsReview(conceptId) {
      const c = data.concepts[conceptId];
      if (!c) return false;
      const now = SDQ.Save.conceptScore(conceptId);
      return (c.score - now) >= REVIEW_FADE || now < REVIEW_BELOW;
    },

    // mock interviews (World 6) and the readiness score
    addMock(m) { data.mocks = data.mocks || []; data.mocks.push(m); data.mocks = data.mocks.slice(-20); save(); },
    readiness() {
      const last = (data.mocks || []).slice(-3);
      if (!last.length) return { score: 0, count: 0, weakest: null };
      const sum = {}, n = {};
      for (const m of last) for (const [a, v] of Object.entries(m.areas)) { sum[a] = (sum[a] || 0) + v; n[a] = (n[a] || 0) + 1; }
      const avgs = Object.keys(sum).map(a => [a, sum[a] / n[a]]);
      const score = Math.round(100 * avgs.reduce((x, y) => x + y[1], 0) / avgs.length);
      const weakest = avgs.sort((x, y) => x[1] - y[1])[0][0];
      return { score, count: last.length, weakest };
    },

    setSetting(k, v) { data.settings = data.settings || {}; data.settings[k] = v; save(); },

    // side quests: { levelId: { done, score, at } }
    quest(id) { return (data.quests || {})[id] || {}; },
    finishQuest(id, score) {
      data.quests = data.quests || {};
      const prev = data.quests[id] || {};
      data.quests[id] = { done: prev.done || score >= 2, score: Math.max(prev.score || 0, score), at: Date.now() };
      save();
    },
    questCount() { return Object.values(data.quests || {}).filter(q => q.done).length; },

    reset() { data = Object.assign(blank(), { settings: data.settings || {} }); save(); }
  };
})();
