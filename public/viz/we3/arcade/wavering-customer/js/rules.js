/* rules.js: the rules of WAVERING CUSTOMER, window.Waver. The same MDP as task C of
   ../../04_mdps/source/notebook/cells.py, RULES["customer_transition"] (keep the numbers identical; they are toy numbers):
     STATES   LOYAL, WAVERING, GONE;  the first week is LOYAL, GONE is the end (nothing more happens)
     ACTIONS  FULL_PRICE (charge the full price) or DISCOUNT (give a discount)
     P[state, action, next]  the weight of next week's state, as in customer_transition
     REWARD[state, action]   the money of the week: FULL_PRICE $10, DISCOUNT $7, a GONE customer $0
     WEEKS    13 (a quarter)
   Next week's state depends on the move, so a game cannot draw its weeks in advance. It draws one number of luck
   per week instead: week w uses u = makeRng((base + w * 0x9E3779B1) >>> 0)(), and next week's state is the first
   state, in the order of STATES, whose running weight passes u (as random.choices does with the weights in STATE
   order). A game with the same base replays the same luck, and the end card plays the other teams on the same luck.
   Waver.transition(state, action, u) gives the next state and the reward with that number in place of random. */
(function (root) {
  "use strict";
  var STATES = ["LOYAL", "WAVERING", "GONE"];
  var ACTIONS = ["FULL_PRICE", "DISCOUNT"];
  var P = {};
  P["LOYAL,FULL_PRICE,WAVERING"] = 0.3;
  P["LOYAL,FULL_PRICE,LOYAL"] = 0.7;
  P["LOYAL,DISCOUNT,LOYAL"] = 1.0;
  P["WAVERING,FULL_PRICE,GONE"] = 0.5;
  P["WAVERING,FULL_PRICE,WAVERING"] = 0.5;
  P["WAVERING,DISCOUNT,LOYAL"] = 1.0;
  P["GONE,FULL_PRICE,GONE"] = 1.0;
  P["GONE,DISCOUNT,GONE"] = 1.0;
  var REWARD = {};
  REWARD["LOYAL,FULL_PRICE"] = 10;
  REWARD["LOYAL,DISCOUNT"] = 7;
  REWARD["WAVERING,FULL_PRICE"] = 10;
  REWARD["WAVERING,DISCOUNT"] = 7;
  REWARD["GONE,FULL_PRICE"] = 0;
  REWARD["GONE,DISCOUNT"] = 0;
  var START = "LOYAL";
  var WEEKS = 13;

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
  /* the money of a plan on a game's luck: plan(state, week) gives FULL_PRICE or DISCOUNT */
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
  /* the two simple teams of the end card (ALWAYS DISCOUNT earns $7 every week; ALWAYS FULL PRICE risks the customer) */
  var TEAMS = {
    alwaysFull: function () { return "FULL_PRICE"; },
    alwaysDiscount: function () { return "DISCOUNT"; }
  };

  root.Waver = { STATES: STATES, ACTIONS: ACTIONS, P: P, REWARD: REWARD, START: START, WEEKS: WEEKS,
    makeRng: makeRng, luck: luck, reward: reward, next: next, transition: transition, play: play, TEAMS: TEAMS };
})(typeof window !== "undefined" ? window : this);
