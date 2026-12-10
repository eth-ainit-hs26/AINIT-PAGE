/* rules.js: the rules of NIM, window.Nim. The same game as the Project 3 prep notebook
   (09_cx_project_prep_solutions.ipynb, Part 1: legal_moves_py, perfect_moves_py, bot_move_py; keep the two identical):
     HEAPS    3 heaps, A, B and C; a round starts with 1 to 5 stones on each (the notebook's play_nim)
     A MOVE   take at least one stone from ONE heap (the whole heap is allowed)
     THE END  whoever takes the LAST stone wins the round
     THE BOT  the notebook's epsilon-perfect bot: with probability EPS it plays a random legal move, otherwise a
              perfect move (one that leaves the nim-sum, the XOR of the heaps, at 0); with no perfect move, a random one
   The arcade's match: ROUNDS rounds, the bot one level smarter each round (EPS 1, 0.75, 0.5, 0.25, 0), the first move
   taking turns (you, the bot, you, ...).
   The luck is seeded, as in the other games: round r's start uses makeRng(seed(base, r, 1)) and the bot's draws
   makeRng(seed(base, r, 2)), one draw after another. A match with the same base replays the same rounds, and the end
   card plays the other players on them. */
(function (root) {
  "use strict";
  var NUM_HEAPS = 3;
  var MAX_STONES = 5;
  var HEAP_NAMES = "ABC";
  var ROUNDS = 5;
  var LEVELS = [
    { eps: 1, name: "RANDOM" },
    { eps: 0.75, name: "SLOPPY" },
    { eps: 0.5, name: "OKAY" },
    { eps: 0.25, name: "SHARP" },
    { eps: 0, name: "PERFECT" }
  ];
  var FIRST = ["YOU", "BOT", "YOU", "BOT", "YOU"];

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
  function seed(base, round, k) { return (base + round * 0x9E3779B1 + k * 0x85EBCA6B) >>> 0; }
  function pick(list, rng) { return list[Math.floor(rng() * list.length)]; }

  function nimSum(h) { return h.reduce(function (a, b) { return a ^ b; }, 0); }
  function total(h) { return h.reduce(function (a, b) { return a + b; }, 0); }
  /* all legal moves as [heap, amount], heap by heap, amounts upward (legal_moves_py) */
  function legalMoves(h) {
    var out = [];
    for (var i = 0; i < NUM_HEAPS; i++) for (var k = 1; k <= h[i]; k++) out.push([i, k]);
    return out;
  }
  /* the moves after which the nim-sum is 0 (perfect_moves_py) */
  function perfectMoves(h) {
    var s = nimSum(h);
    return legalMoves(h).filter(function (m) { return ((h[m[0]] - m[1]) ^ (s ^ h[m[0]])) === 0; });
  }
  /* the epsilon-perfect bot (bot_move_py) */
  function botMove(h, eps, rng) {
    var perfect = perfectMoves(h);
    var moves = (rng() < eps || perfect.length === 0) ? legalMoves(h) : perfect;
    return pick(moves, rng);
  }
  function apply(h, m) { var n = h.slice(); n[m[0]] -= m[1]; return n; }
  /* round r's start (0-based r): 1 to 5 stones on each heap */
  function startHeaps(base, r) {
    var rng = makeRng(seed(base, r, 1)), h = [];
    for (var i = 0; i < NUM_HEAPS; i++) h.push(1 + Math.floor(rng() * MAX_STONES));
    return h;
  }
  function botRng(base, r) { return makeRng(seed(base, r, 2)); }

  /* a match of another player on the same rounds: player(heaps, rng) gives [heap, amount]; returns the wins */
  function play(player, base) {
    var wins = [];
    for (var r = 0; r < ROUNDS; r++) {
      var h = startHeaps(base, r), bot = botRng(base, r), own = makeRng(seed(base, r, 3)), turn = FIRST[r], won = false;
      while (total(h) > 0) {
        h = apply(h, turn === "YOU" ? player(h, own) : botMove(h, LEVELS[r].eps, bot));
        if (total(h) === 0) { won = turn === "YOU"; break; }
        turn = turn === "YOU" ? "BOT" : "YOU";
      }
      wins.push(won);
    }
    return { wins: wins.filter(Boolean).length, log: wins };
  }
  var PLAYERS = {
    random: function (h, rng) { return pick(legalMoves(h), rng); },
    perfect: function (h, rng) { return botMove(h, 0, rng); }
  };

  root.Nim = { NUM_HEAPS: NUM_HEAPS, MAX_STONES: MAX_STONES, HEAP_NAMES: HEAP_NAMES, ROUNDS: ROUNDS, LEVELS: LEVELS,
    FIRST: FIRST, makeRng: makeRng, nimSum: nimSum, total: total, legalMoves: legalMoves, perfectMoves: perfectMoves,
    botMove: botMove, apply: apply, startHeaps: startHeaps, botRng: botRng, play: play, PLAYERS: PLAYERS };
})(typeof window !== "undefined" ? window : this);
