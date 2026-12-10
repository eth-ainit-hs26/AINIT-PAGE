/* market.js: the rules of the TRADING BOT, window.Market. The same MDP as the live coding of
   ../../09_live_coding_trading_bot/source/code/block1_mdp.py (keep the two identical): the numbers are toy numbers.
     PRICES   LOW, MEDIUM, HIGH;  DOLLARS  LOW $50, MEDIUM $100, HIGH $150
     a day is (yesterday's price, today's price), four of them happen; the first is (LOW, MEDIUM)
     ACTIONS  BUY (buy one share today, sell it tomorrow: the money is tomorrow's dollars minus today's) or WAIT (0)
     P[yesterday, today, tomorrow]  the weight of tomorrow's price, as in block1_mdp.py
     DAYS     8
   The choice never changes the prices, so a game's prices can be drawn when it starts: day d draws tomorrow's price
   from makeRng((base + d * 0x9E3779B1) >>> 0), so a game with the same base replays exactly.
   Market.transition(state, action, rng) is block1_mdp.py's transition with a seeded rng in place of random. */
(function (root) {
  "use strict";
  var PRICES = ["LOW", "MEDIUM", "HIGH"];
  var STATES = [["LOW", "MEDIUM"], ["HIGH", "MEDIUM"], ["MEDIUM", "LOW"], ["MEDIUM", "HIGH"]];
  var ACTIONS = ["BUY", "WAIT"];
  var P = {};
  P["LOW,MEDIUM,HIGH"] = 0.8;
  P["LOW,MEDIUM,LOW"] = 0.2;
  P["HIGH,MEDIUM,LOW"] = 0.8;
  P["HIGH,MEDIUM,HIGH"] = 0.2;
  P["MEDIUM,LOW,MEDIUM"] = 1.0;
  P["MEDIUM,HIGH,MEDIUM"] = 1.0;
  var DOLLARS = { LOW: 50, MEDIUM: 100, HIGH: 150 };
  var START = ["LOW", "MEDIUM"];
  var DAYS = 8;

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
  /* tomorrow's price after (yesterday, today), drawn with weights in the order of PRICES, as random.choices does */
  function tomorrow(yesterday, today, rng) {
    var w = PRICES.map(function (p) { return P[yesterday + "," + today + "," + p] || 0; });
    var sum = w.reduce(function (a, b) { return a + b; }, 0), u = rng() * sum, acc = 0;
    for (var i = 0; i < PRICES.length; i++) {
      acc += w[i];
      if (w[i] > 0 && u < acc) return PRICES[i];
    }
    for (var j = PRICES.length - 1; j >= 0; j--) if (w[j] > 0) return PRICES[j];
    return today;
  }
  function transition(state, action, rng) {
    var yesterday = state[0], today = state[1];
    var next = tomorrow(yesterday, today, rng);
    var reward = 0;
    if (action === "BUY") reward = DOLLARS[next] - DOLLARS[today];
    return { next: [today, next], reward: reward };
  }
  function dayRng(base, d) { return makeRng((base + d * 0x9E3779B1) >>> 0); }
  /* the prices of a whole game: path[0] yesterday of day 1, path[d] today of day d, path[DAYS + 1] the last sale */
  function pathFor(base) {
    var path = [START[0], START[1]];
    for (var d = 1; d <= DAYS; d++) path.push(tomorrow(path[d - 1], path[d], dayRng(base, d)));
    return path;
  }
  /* the money of a plan on a path: plan(yesterday, today, day) gives BUY or WAIT */
  function play(plan, path) {
    var m = 0, log = [];
    for (var d = 1; d <= DAYS; d++) {
      var a = plan(path[d - 1], path[d], d), r = a === "BUY" ? DOLLARS[path[d + 1]] - DOLLARS[path[d]] : 0;
      m += r;
      log.push({ a: a, r: r });
    }
    return { money: m, log: log };
  }
  /* the two simple bots of the end card */
  var BOTS = {
    alwaysBuy: function () { return "BUY"; },
    buyOnLow: function (y, t) { return t === "LOW" ? "BUY" : "WAIT"; }
  };

  root.Market = { PRICES: PRICES, STATES: STATES, ACTIONS: ACTIONS, P: P, DOLLARS: DOLLARS, START: START, DAYS: DAYS,
    makeRng: makeRng, dayRng: dayRng, tomorrow: tomorrow, transition: transition, pathFor: pathFor, play: play, BOTS: BOTS };
})(typeof window !== "undefined" ? window : this);
