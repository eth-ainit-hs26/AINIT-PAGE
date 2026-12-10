/* rules.js: the rules of SHIP OR FIX, window.ShipFix. The same MDP as the live coding of
   ../../08_live_coding/source/code/block1_mdp.py (keep the two identical; the numbers are toy numbers):
     STATES   STABLE, BUGGY;  the first week is STABLE
     ACTIONS  SHIP (release new features) or FIX (spend the week on bugs)
     P[state, action, next]  the weight of next week's state, as in block1_mdp.py
     REWARD[state, action]   the money of the week: STABLE SHIP $100, BUGGY SHIP $30, FIX $0
     WEEKS    8
   Next week's state depends on the move, so a game cannot draw its weeks in advance. It draws one number of luck
   per week instead: week w uses u = makeRng((base + w * 0x9E3779B1) >>> 0)(), and next week's state is the first
   state, in the order of STATES, whose running weight passes u (as random.choices does). A game with the same base
   replays the same luck, and the end card plays the other teams on the same luck.
   ShipFix.transition(state, action, u) is block1_mdp.py's transition with that number in place of random. */
(function (root) {
  "use strict";
  var STATES = ["STABLE", "BUGGY"];
  var ACTIONS = ["SHIP", "FIX"];
  var P = {};
  P["STABLE,SHIP,STABLE"] = 0.6;
  P["STABLE,SHIP,BUGGY"] = 0.4;
  P["STABLE,FIX,STABLE"] = 1.0;
  P["STABLE,FIX,BUGGY"] = 0.0;
  P["BUGGY,SHIP,STABLE"] = 0.0;
  P["BUGGY,SHIP,BUGGY"] = 1.0;
  P["BUGGY,FIX,STABLE"] = 0.7;
  P["BUGGY,FIX,BUGGY"] = 0.3;
  var REWARD = {};
  REWARD["STABLE,SHIP"] = 100;
  REWARD["STABLE,FIX"] = 0;
  REWARD["BUGGY,SHIP"] = 30;
  REWARD["BUGGY,FIX"] = 0;
  var START = "STABLE";
  var WEEKS = 8;

  /* mulberry32: a small seeded generator, numbers in [0, 1) */
  function makeRng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function luck(base, w) { return makeRng((base + w * 0x9E3779B1) >>> 0)(); }
  function reward(state, action) { return REWARD[state + "," + action]; }
  /* next week's state from the number u in [0, 1), weights in the order of STATES */
  function next(state, action, u) {
    var w = STATES.map(function (s) { return P[state + "," + action + "," + s] || 0; });
    var sum = w.reduce(function (a, b) { return a + b; }, 0), x = u * sum, acc = 0;
    for (var i = 0; i < STATES.length; i++) {
      acc += w[i];
      if (w[i] > 0 && x < acc) return STATES[i];
    }
    for (var j = STATES.length - 1; j >= 0; j--) if (w[j] > 0) return STATES[j];
    return state;
  }
  function transition(state, action, u) { return { next: next(state, action, u), reward: reward(state, action) }; }
  /* the money of a plan on a game's luck: plan(state, week) gives SHIP or FIX */
  function play(plan, base) {
    var s = START, m = 0, log = [];
    for (var w = 1; w <= WEEKS; w++) {
      var a = plan(s, w), t = transition(s, a, luck(base, w));
      m += t.reward;
      log.push({ s: s, a: a, r: t.reward, n: t.next });
      s = t.next;
    }
    return { money: m, log: log };
  }
  /* the two simple teams of the end card (ALWAYS SHIP is also the greedy plan: SHIP earns more than FIX in both) */
  var TEAMS = {
    alwaysShip: function () { return "SHIP"; },
    alwaysFix: function () { return "FIX"; }
  };

  root.ShipFix = { STATES: STATES, ACTIONS: ACTIONS, P: P, REWARD: REWARD, START: START, WEEKS: WEEKS,
    makeRng: makeRng, luck: luck, reward: reward, next: next, transition: transition, play: play, TEAMS: TEAMS };
})(typeof window !== "undefined" ? window : this);
