/* rules.js: the rules of GOLDEN GOOSE, window.Goose. The same MDP as RULES["goose_transition"] of
   ../../04_mdps/source/notebook/cells.py (keep the two identical; the numbers are toy numbers):
     STATES   GOOSE (the goose is yours), SOLD (terminal, nothing more happens);  the first week is GOOSE
     ACTIONS  KEEP (the goose lays), SELL (the butcher buys her once)
     OUTCOMES[state, action]  the weighted outcomes [weight, next, reward], as in RULES above:
       (GOOSE, KEEP) -> 0.8 GOOSE $10 (a golden egg), 0.2 GOOSE $0 (no egg this week)
       (GOOSE, SELL) -> 1.0 SOLD  $50 (the butcher pays once)
       (SOLD,  *)    -> 1.0 SOLD  $0
     WEEKS    13 (a quarter)
   An outcome's reward is not known until the week's luck is drawn (KEEP may bring an egg or not), so a game cannot
   draw its weeks in advance. It draws one number of luck per week: week w uses u = makeRng((base + w * 0x9E3779B1)
   >>> 0)(), and the outcome is the first, in the list's order, whose running weight passes u (as random.choices does).
   A game with the same base replays exactly, and the end card plays the two teams on the same luck.
   Goose.transition(state, action, u) gives { next, reward } with that number in place of random. */
(function (root) {
  "use strict";
  var STATES = ["GOOSE", "SOLD"];
  var ACTIONS = ["KEEP", "SELL"];
  /* outcomes keyed "state,action": each a list of [weight, next, reward], in the order RULES has them */
  var OUTCOMES = {};
  OUTCOMES["GOOSE,KEEP"] = [[0.8, "GOOSE", 10], [0.2, "GOOSE", 0]];
  OUTCOMES["GOOSE,SELL"] = [[1.0, "SOLD", 50]];
  OUTCOMES["SOLD,KEEP"] = [[1.0, "SOLD", 0]];
  OUTCOMES["SOLD,SELL"] = [[1.0, "SOLD", 0]];
  var START = "GOOSE";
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
  /* the outcome of a week from the number u in [0, 1), the weights in the list's order */
  function transition(state, action, u) {
    var list = OUTCOMES[state + "," + action] || OUTCOMES[state + ",KEEP"];
    var sum = list.reduce(function (a, o) { return a + o[0]; }, 0), x = u * sum, acc = 0;
    for (var i = 0; i < list.length; i++) {
      acc += list[i][0];
      if (list[i][0] > 0 && x < acc) return { next: list[i][1], reward: list[i][2] };
    }
    for (var j = list.length - 1; j >= 0; j--) if (list[j][0] > 0) return { next: list[j][1], reward: list[j][2] };
    return { next: state, reward: 0 };
  }
  /* the money of a plan on a game's luck: plan(state, week) gives KEEP or SELL */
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
  /* the two simple teams of the end card, on the same luck */
  var TEAMS = {
    keepAlways: function () { return "KEEP"; },
    sellNow: function (state, week) { return week === 1 ? "SELL" : "KEEP"; }
  };

  root.Goose = { STATES: STATES, ACTIONS: ACTIONS, OUTCOMES: OUTCOMES, START: START, WEEKS: WEEKS,
    makeRng: makeRng, luck: luck, transition: transition, play: play, TEAMS: TEAMS };
})(typeof window !== "undefined" ? window : this);
