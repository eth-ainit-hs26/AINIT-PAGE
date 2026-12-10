/* rules.js: the rules of DOUBLE OR NOTHING, window.Quiz. The same MDP as the mdps notebook of
   ../../04_mdps/source/notebook/cells.py (RULES["quiz_transition"]); the numbers are toy numbers:
     STATES   Q1, Q2, Q3, Q4 (four questions) and OVER (terminal); the quiz starts at Q1
     ACTIONS  ANSWER (try the question) or STOP (take the safe cash and leave)
     BANK = [0, 100, 200, 400]  the safe cash locked in at Q1..Q4;  TOP_PRIZE = 800
     PROBABILITY = [0.9, 0.8, 0.6, 0.4]  the chance a question is answered right at Q1..Q4 (it gets harder)
   (Qi, ANSWER) for i in Q1..Q3: right (u < PROBABILITY[i]) climbs to Q(i+1), reward $0; wrong goes to OVER, reward $0.
   (Q4, ANSWER): right (u < 0.4) goes to OVER with reward $800 (the top prize); wrong goes to OVER, reward $0.
   (Qi, STOP): goes to OVER with reward BANK[i] (the safe cash: $0 at Q1, $100 at Q2, $200 at Q3, $400 at Q4).
   The luck: question w draws one number u = makeRng((base + w * 0x9E3779B1) >>> 0)(). A question i is answered right
   when u < PROBABILITY[i]. A quiz with the same base replays exactly, and the end card plays the other players on the
   same numbers. Quiz.transition(state, action, u) is cells.py's quiz_transition with that number in place of the ball. */
(function (root) {
  "use strict";
  var STATES = ["Q1", "Q2", "Q3", "Q4", "OVER"];
  var ACTIONS = ["ANSWER", "STOP"];
  var BANK = [0, 100, 200, 400];
  var PROBABILITY = [0.9, 0.8, 0.6, 0.4];
  var TOP_PRIZE = 800;
  var START = "Q1";
  var OVER = "OVER";
  var QUESTIONS = 4;

  /* the outcomes as data: "state,action" -> [[probability, next state, reward], ...], in the order of the table,
     exactly as RULES["quiz_transition"] in ../../04_mdps/source/notebook/cells.py */
  var RULES = {};
  for (var q = 0; q < QUESTIONS; q += 1) {
    if (q === QUESTIONS - 1) {
      RULES["Q" + (q + 1) + ",ANSWER"] = [[PROBABILITY[q], OVER, TOP_PRIZE],
        [Math.round((1 - PROBABILITY[q]) * 100) / 100, OVER, 0]];
    } else {
      RULES["Q" + (q + 1) + ",ANSWER"] = [[PROBABILITY[q], "Q" + (q + 2), 0],
        [Math.round((1 - PROBABILITY[q]) * 100) / 100, OVER, 0]];
    }
    RULES["Q" + (q + 1) + ",STOP"] = [[1, OVER, BANK[q]]];
  }
  RULES["OVER,ANSWER"] = [[1, OVER, 0]];
  RULES["OVER,STOP"] = [[1, OVER, 0]];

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
  /* the row of the table that the number u picks: the first whose running probability passes u (as random.choices) */
  function outcome(state, action, u) {
    var rows = RULES[state + "," + action] || RULES["OVER,STOP"];
    var running = 0;
    for (var i = 0; i < rows.length; i += 1) {
      running += rows[i][0];
      if (u < running) return rows[i];
    }
    return rows[rows.length - 1];
  }
  function transition(state, action, u) { var r = outcome(state, action, u); return { next: r[1], reward: r[2] }; }
  /* the money of a plan on a quiz's luck: plan(state, step) gives ANSWER or STOP; it stops at OVER */
  function play(plan, base) {
    var s = START, won = 0, log = [], step = 1;
    while (s !== OVER && step <= QUESTIONS) {
      var a = plan(s, step), t = transition(s, a, luck(base, step));
      won += t.reward;
      log.push({ s: s, a: a, r: t.reward, n: t.next });
      s = t.next;
      step += 1;
    }
    return { money: won, log: log };
  }
  /* the two simple players of the end card (neither is the best plan, which the game never reveals):
     stopEarly answers Q1 once, then stops (banks $100 if the first answer is right, else $0);
     answerAll answers every question and goes for the $800 top prize */
  var TEAMS = {
    stopEarly: function (state, step) { return step === 1 ? "ANSWER" : "STOP"; },
    answerAll: function () { return "ANSWER"; }
  };

  root.Quiz = { STATES: STATES, ACTIONS: ACTIONS, RULES: RULES, BANK: BANK, PROBABILITY: PROBABILITY,
    TOP_PRIZE: TOP_PRIZE, START: START, OVER: OVER, QUESTIONS: QUESTIONS,
    makeRng: makeRng, luck: luck, outcome: outcome, transition: transition, play: play, TEAMS: TEAMS };
})(typeof window !== "undefined" ? window : this);
