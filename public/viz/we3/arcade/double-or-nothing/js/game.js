/* game.js: DOUBLE OR NOTHING, the game (../REDESIGN.md's rules). A press-your-luck quiz ladder: four questions, each
   harder than the last. ANSWER to climb a rung (and the prize doubles toward the top), or STOP and bank the safe cash.
   A wrong answer drops you to $0 and the show is over. Four screens on one page: the title, the tutorial (scripted, on
   the real game screen, with the coach of ../kit/kit.js), the game (one quiz) and the end card. The rules and the
   numbers are js/rules.js, the quiz MDP of ../../04_mdps/source/notebook/cells.py; every number on screen comes from
   it, or from STARS (tools/stars.js). It never shows a probability or any reinforcement-learning word.

   URL flags, in the hash:
     #scene=0   the title (the default)
     #scene=1   the tutorial;  &step=N  opens it at step N, 1 to 6, the earlier practice steps already played
     #scene=2   a quiz at once, without the tutorial
     &seed=N    the quiz's luck (js/rules.js, luck(N, question)); PLAY AGAIN draws new luck unless &seed is given
     &run       with scene=2: seed RUN_SEED and ANSWER every question to the end (ANSWER ALL); no motion
     &instant   no motion and no pauses (the checks) */
(function () {
  "use strict";
  var R = window.Quiz, K = window.Kit, ART = window.DonArt;

  var QUESTIONS = R.QUESTIONS;
  var RUNGS = R.BANK.concat([R.TOP_PRIZE]);     /* the money ladder: [0, 100, 200, 400, 800] */
  var TOP = RUNGS.length - 1;                    /* the jackpot rung */
  var STARS = [100, 400, 800];
  var RUN_SEED = 20261212;
  var BEST_KEY = "double-or-nothing.best";
  var TUT_KEY = "double-or-nothing.tutorial-done";
  var TUT_STEPS = 6;
  var DIFF = ["EASY", "TRICKY", "HARD", "EXPERT"];

  var INSTANT = K.flag("instant") || K.flag("run");
  var REDUCED = K.reduced();
  function D(ms) { return INSTANT ? 0 : (REDUCED ? Math.min(ms, 450) : ms); }
  function M(ms) { return INSTANT || REDUCED ? 0 : ms; }
  function money(n) { return (n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US"); }
  function signed(n) { return (n > 0 ? "+$" : n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US"); }
  function sfx(n) { if (window.SFX) window.SFX.play(n); }

  /* ====== the page ====== */
  var stage = document.getElementById("stage");
  var ladder = "", r;
  for (r = TOP; r >= 0; r -= 1) {
    var top = r === TOP;
    ladder += '<div class="don-rung" data-rung="' + r + '">' +
      '<span class="don-rung-ic">' + (top ? ART.chest() : r === 0 ? "" : ART.bag()) + "</span>" +
      '<span class="don-rung-amt">' + money(RUNGS[r]) + "</span>" +
      (top ? '<span class="don-rung-tag">JACKPOT</span>' : "") +
      '<span class="don-here" aria-hidden="true">&#9654;</span></div>';
  }

  stage.innerHTML =
    '<section class="don-hud" aria-label="Question and safe cash">' +
      '<div class="don-pill don-q" id="don-q"><span class="don-pill-ic" aria-hidden="true">&#10067;</span>' +
        '<div class="don-pill-col"><span class="don-lab-s" id="don-q-lab">QUESTION</span>' +
        '<div class="don-val"><span class="don-num"><span id="don-qnum">1</span> <span class="don-of">/ ' + QUESTIONS + '</span></span>' +
        '<span class="don-pips" id="don-pips"></span></div></div></div>' +
      '<div class="don-pill don-safe" id="don-safe"><span class="don-pill-ic" aria-hidden="true">' + ART.bag() + '</span>' +
        '<div class="don-pill-col"><span class="don-lab-s">SAFE CASH</span><span class="don-num" id="don-safe-num">$0</span></div></div>' +
    '</section>' +
    '<section class="don-field" id="don-field" aria-label="The quiz show">' +
      '<div class="don-ladder-wrap"><div class="don-ladder-head">PRIZE LADDER</div>' +
        '<div class="don-ladder" id="don-ladder">' + ladder + '</div></div>' +
      '<div class="don-stage" id="don-stage">' +
        '<div class="don-beam" id="don-beam">' + ART.spotlight() + '</div>' +
        '<div class="don-qcard" id="don-qcard"><span class="don-cap">THIS QUESTION</span>' +
          '<div class="don-diff" id="don-diff"><span class="don-diff-word" id="don-diff-word">EASY</span>' +
            '<span class="don-diff-bar"><i id="don-diff-fill"></i></span></div>' +
          '<div class="don-card-holder" id="don-card">' + ART.card("q") + '</div>' +
        '</div>' +
        '<div class="don-host" id="don-host">' + ART.host("plain") + '</div>' +
      '</div>' +
    '</section>' +
    '<div class="don-msg" id="don-msg" aria-live="polite"></div>' +
    '<section class="don-acts" id="don-acts" aria-label="Your move"></section>' +
    '<div class="don-title" id="don-title">' +
      '<h1 class="don-logo"><span class="l1">DOUBLE OR</span><span class="l2">NOTHING</span></h1>' +
      '<div class="don-ribbon">TAKE THE MONEY?</div>' +
      '<div class="don-tagline">Four questions, each one harder. Answer to climb the prize ladder, or stop and cash out!</div>' +
      '<div class="don-title-btns"><button type="button" class="k-btn k-btn-big don-play">&#9654; PLAY</button>' +
      '<button type="button" class="k-btn k-btn-white k-btn-big don-how">HOW TO PLAY</button></div>' +
      '<div class="don-title-best" hidden></div>' +
    '</div>';

  function $(id) { return document.getElementById(id); }
  var field = $("don-field"), ladderEl = $("don-ladder");
  var qPill = $("don-q"), qLab = $("don-q-lab"), qNum = $("don-qnum"), pipsEl = $("don-pips");
  var safePill = $("don-safe"), safeNum = $("don-safe-num");
  var cardEl = $("don-card"), hostEl = $("don-host"), diffWord = $("don-diff-word"), diffFill = $("don-diff-fill");
  var msgEl = $("don-msg"), actsEl = $("don-acts"), titleEl = $("don-title");
  var playBtn = titleEl.querySelector(".don-play"), howBtn = titleEl.querySelector(".don-how");
  var bestEl = titleEl.querySelector(".don-title-best");
  var rungs = [].slice.call(ladderEl.querySelectorAll(".don-rung"));

  var actBtns = {};
  [["ANSWER", "A", "Climb a rung"], ["STOP", "S", "Bank the cash"]].forEach(function (a, k) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "k-btn don-act don-act-" + a[0];
    b.setAttribute("data-act", a[1]);
    b.innerHTML = '<kbd aria-hidden="true">' + (k + 1) + '</kbd><span class="don-ic">' + ART.glyph(a[0]) + "</span>" +
      '<span class="don-act-name">' + a[0] + '</span><span class="don-act-sub">' + a[2] + "</span>";
    b.addEventListener("click", function () { onAct(a[0]); });
    actsEl.appendChild(b);
    actBtns[a[0]] = b;
  });
  var i;
  for (i = 0; i < QUESTIONS; i += 1) pipsEl.appendChild(document.createElement("i"));

  /* ====== the state of a quiz ====== */
  /* qIndex is the current question, 0..3; lit is the spotlight rung; log the moves { s, a, r, n } */
  var mode = "title", gen = 0, qIndex = 0, lit = 0, won = 0, busy = false, over = false, result = "", baseSeed = 0, log = [];
  var endCard = null, coach = null, tutAct = null, turnWaiter = null;

  function setMode(m) {
    mode = m;
    stage.setAttribute("data-mode", m);
    if (window.Music && window.Music.setTrack) {
      try { window.Music.setTrack(m); } catch (e) { /* no music */ }
    }
  }

  /* ====== motion: every animation and pause can be cut short by a new quiz ====== */
  var anims = [], waits = [], fx = [];
  function wait(ms) {
    return new Promise(function (res) {
      var t = { res: res, t: setTimeout(function () { waits.splice(waits.indexOf(t), 1); res(); }, ms) };
      waits.push(t);
    });
  }
  function animate(el, frames, ms, easing) {
    return new Promise(function (res) {
      if (!ms || !el || !el.animate) { res(); return; }
      var a = el.animate(frames, { duration: ms, easing: easing || "ease-in-out" });
      anims.push(a);
      function end() { var k = anims.indexOf(a); if (k >= 0) anims.splice(k, 1); res(); }
      a.onfinish = end;
      a.oncancel = end;
    });
  }
  function stopMotion() {
    anims.slice().forEach(function (a) { try { a.cancel(); } catch (e) { /* gone */ } });
    anims = [];
    waits.slice().forEach(function (t) { clearTimeout(t.t); t.res(); });
    waits = [];
    fx.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
    fx = [];
  }
  function drop(n) {
    if (n && n.parentNode) n.parentNode.removeChild(n);
    var k = fx.indexOf(n);
    if (k >= 0) fx.splice(k, 1);
  }
  function box(el) {
    var f = field.getBoundingClientRect(), rc = el.getBoundingClientRect();
    return { l: rc.left - f.left, t: rc.top - f.top, w: rc.width, h: rc.height, cx: rc.left - f.left + rc.width / 2 };
  }
  var lastPop = null;
  function popAbove(el, text, tone) { drop(lastPop); var b = box(el); lastPop = K.pop(field, b.cx, b.t + 6, text, tone); fx.push(lastPop); }
  function bump(el) {
    if (!M(1) || !el) return;
    el.classList.remove("don-bump");
    void el.offsetWidth;
    el.classList.add("don-bump");
  }
  /* a shower of confetti from the top of the stage */
  function confetti(n) {
    if (!M(1) || !document.body.animate) return;
    var hues = ["#2F6BFF", "#FF9E1B", "#FFC531", "#22A35A", "#7A3FE0"], b = field.getBoundingClientRect();
    for (var k = 0; k < n; k += 1) {
      var c = document.createElement("div");
      c.className = "don-conf";
      c.innerHTML = ART.confetti(hues[k % hues.length]);
      var x0 = b.left + b.width * (0.1 + 0.8 * Math.random());
      c.style.left = x0 + "px";
      c.style.top = (b.top - 10) + "px";
      document.body.appendChild(c);
      fx.push(c);
      var dy = b.height * (0.6 + 0.4 * Math.random()), dx = (Math.random() - 0.5) * 120;
      c.animate([{ transform: "translate(0,0) rotate(0deg)", opacity: 1 },
        { transform: "translate(" + dx + "px," + dy + "px) rotate(" + (Math.random() * 540 - 270) + "deg)", opacity: 0.9 }],
        { duration: 1100 + Math.random() * 700, delay: Math.random() * 300, easing: "ease-in", fill: "forwards" });
      (function (node, ms) { setTimeout(function () { drop(node); }, ms); })(c, 2200);
    }
  }

  /* ====== the HUD, the ladder, the question ====== */
  function showSafe() {
    var v = over ? won : RUNGS[lit];
    safeNum.textContent = money(v);
  }
  function renderQ() {
    var practice = mode === "tutorial";
    qLab.textContent = practice ? "PRACTICE" : "QUESTION";
    qPill.classList.toggle("practice", practice);
    qNum.textContent = String(Math.min(qIndex + 1, QUESTIONS));
    var pips = pipsEl.children;
    for (var k = 0; k < pips.length; k += 1) {
      pips[k].className = log[k] ? log[k].a : (k === qIndex && !over ? "now" : "");
    }
  }
  /* the spotlight on rung `lit`; rungs below it are climbed (done), the top is the jackpot; bust flags a crash */
  function renderLadder(bust, winTop) {
    rungs.forEach(function (el) {
      var rr = Number(el.getAttribute("data-rung"));
      el.classList.toggle("lit", !bust && rr === lit && !over || (winTop && rr === TOP));
      el.classList.toggle("done", !bust && rr < lit);
      el.classList.toggle("ahead", rr > lit && !(winTop && rr === TOP));
      el.classList.toggle("bust", !!bust && rr === 0);
      el.classList.toggle("win", !!winTop && rr === TOP);
    });
  }
  function renderDiff() {
    diffWord.textContent = DIFF[Math.min(qIndex, DIFF.length - 1)];
    diffFill.style.width = (25 * (qIndex + 1)) + "%";
    diffWord.className = "don-diff-word d" + qIndex;
    diffFill.className = "d" + qIndex;
  }
  function renderCard(state) { cardEl.innerHTML = ART.card(state); cardEl.setAttribute("data-reveal", state); }
  function renderHost(mood) { hostEl.innerHTML = ART.host(mood); }
  function setMsg(text) { msgEl.textContent = text; }
  function setButtons() {
    R.ACTIONS.forEach(function (a) {
      actBtns[a].disabled = busy || over || (mode !== "play" && mode !== "tutorial") || (mode === "tutorial" && tutAct !== a);
    });
  }

  function resetQuiz() {
    gen += 1;
    stopMotion();
    if (endCard) { endCard.close(); endCard = null; }
    qIndex = 0;
    lit = 0;
    won = 0;
    busy = false;
    over = false;
    result = "";
    log = [];
    showSafe();
    renderQ();
    renderLadder(false, false);
    renderDiff();
    renderCard("q");
    renderHost("plain");
    setMsg("");
    setButtons();
  }
  function pinnedSeed() {
    var s = K.param("seed");
    if (s != null && /^\d+$/.test(s)) return Number(s) >>> 0;
    if (K.flag("run")) return RUN_SEED;
    return (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
  }

  /* ====== one question ====== */
  function onAct(a) {
    if (busy || over) return;
    if (mode === "tutorial") { if (a !== tutAct) return; }
    else if (mode !== "play") return;
    busy = true;
    setButtons();
    sfx("cursor");
    playTurn(a, gen);
  }

  /* the outcome of a move: the tutorial's script, or the rules on the quiz's luck.
     gives { next, reward, right } where `right` is true for a correct answer (false for STOP) */
  function outcomeOf(a, step) {
    if (mode === "tutorial") {
      var forced = TUT_NOW ? TUT_NOW.result : "stop";
      if (a === "STOP") return { next: R.OVER, reward: RUNGS[lit], right: false };
      if (forced === "right") return { next: (qIndex < QUESTIONS - 1 ? "Q" + (qIndex + 2) : R.OVER), reward: qIndex < QUESTIONS - 1 ? 0 : R.TOP_PRIZE, right: true };
      return { next: R.OVER, reward: 0, right: false };
    }
    var s = "Q" + (qIndex + 1), u = R.luck(baseSeed, step), t = R.transition(s, a, u);
    return { next: t.next, reward: t.reward, right: a === "ANSWER" && u < R.PROBABILITY[qIndex] };
  }

  async function playTurn(a, my) {
    var step = qIndex + 1, s = "Q" + step;
    var oc = outcomeOf(a, step);
    var e = { s: s, a: a, r: oc.reward, n: oc.next };
    log.push(e);
    renderQ();

    if (a === "STOP") {
      sfx("coin");
      renderHost("happy");
      setMsg(oc.reward > 0 ? "Locking in the safe cash..." : "Walking away...");
      bump(safePill);
      await animate(cardEl, [{ transform: "scale(1)" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }], M(260));
      if (my !== gen) return;
      if (oc.reward > 0) { confetti(26); sfx("win"); }
    } else {
      /* the question: suspense, then the reveal */
      sfx("think");
      setMsg("Locking in your answer...");
      renderHost("plain");
      await animate(cardEl, [{ transform: "rotate(0deg)" }, { transform: "rotate(-4deg)" }, { transform: "rotate(4deg)" },
        { transform: "rotate(-3deg)" }, { transform: "rotate(3deg)" }, { transform: "rotate(0deg)" }], M(520));
      if (my !== gen) return;
      await wait(D(260));
      if (my !== gen) return;
      if (oc.right) {
        sfx("right");
        renderCard("right");
        renderHost(oc.next === R.OVER ? "win" : "cheer");
        popAbove(cardEl, "CORRECT!", "good");
        await animate(cardEl, [{ transform: "scale(0.7)", opacity: 0.4 }, { transform: "scale(1.12)", opacity: 1, offset: 0.6 }, { transform: "scale(1)" }], M(300), "ease-out");
        if (my !== gen) return;
      } else {
        sfx("wrong");
        renderCard("wrong");
        renderHost("oops");
        popAbove(cardEl, "WRONG!", "bad");
        field.classList.add("don-flash");
        await animate(cardEl, [{ transform: "translateX(0)" }, { transform: "translateX(-7px)" }, { transform: "translateX(7px)" },
          { transform: "translateX(-5px)" }, { transform: "translateX(0)" }], M(300));
        if (my !== gen) return;
        setTimeout(function () { field.classList.remove("don-flash"); }, 400);
      }
    }
    await wait(D(520));
    if (my !== gen) return;

    /* the spotlight moves, the money settles */
    if (a === "ANSWER" && oc.right) {
      lit += 1;
      renderLadder(false, oc.next === R.OVER);
      var litEl = rungs[TOP - lit];
      if (litEl) animate(litEl, [{ transform: "scale(1)" }, { transform: "scale(1.08)", offset: 0.6 }, { transform: "scale(1)" }], M(360), "ease-out");
      showSafe();
      bump(safePill);
      sfx(oc.next === R.OVER ? "coin" : "climb");
    } else if (a === "ANSWER") {
      lit = 0;
      renderLadder(true, false);
    }

    /* did the quiz end? */
    over = oc.next === R.OVER;
    if (over) {
      won = oc.reward;
      result = a === "STOP" ? (oc.reward > 0 ? "banked" : "walked") : oc.right ? "jackpot" : "busted";
      showSafe();
    } else {
      qIndex += 1;
      renderQ();
      renderDiff();
      await animate(cardEl, [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], M(170), "ease-in");
      if (my !== gen) return;
      renderCard("q");
      renderHost("plain");
      await animate(cardEl, [{ transform: "scaleX(0)" }, { transform: "scaleX(1.08)", offset: 0.7 }, { transform: "scaleX(1)" }], M(230), "ease-out");
      if (my !== gen) return;
    }
    setMsg(tell(e, oc));
    busy = false;
    setButtons();

    if (over && mode === "play") {
      stage.setAttribute("data-mode", "end");
      setButtons();
      await wait(D(620));
      if (my !== gen) return;
      showEnd();
    }
    if (turnWaiter) { var cb = turnWaiter; turnWaiter = null; cb(e); }
  }

  function tell(e, oc) {
    if (e.a === "STOP") return oc.reward > 0 ? "You banked " + money(oc.reward) + ". Smart!" : "You walked away with nothing.";
    if (oc.right && oc.next === R.OVER) return "JACKPOT! You won " + money(R.TOP_PRIZE) + "!";
    if (oc.right) return "Correct! You climbed to " + money(RUNGS[lit]) + ".";
    return "Wrong answer! You lose it all.";
  }

  /* ====== the end of a quiz ====== */
  function teams() {
    return { stopEarly: R.play(R.TEAMS.stopEarly, baseSeed).money, answerAll: R.play(R.TEAMS.answerAll, baseSeed).money };
  }
  function resultLine() {
    if (result === "jackpot") return "JACKPOT! You won the top prize of " + money(R.TOP_PRIZE) + "!";
    if (result === "busted") return "Busted! A wrong answer cost you everything.";
    if (result === "walked") return "You walked away with nothing this time.";
    return "You banked " + money(won) + " and left the show.";
  }
  function showEnd() {
    var have = STARS.filter(function (t) { return won >= t; }).length;
    var b = K.best(BEST_KEY, won), o = teams();
    sfx(have > 0 ? "win" : "loss");
    if (window.Music && window.Music.setTrack) {
      try { window.Music.setTrack("end", { gap: 1.4 }); } catch (e) { /* no music */ }
    }
    endCard = K.endScreen(stage, {
      title: result === "jackpot" ? "JACKPOT!" : "SHOW OVER!",
      big: money(won),
      bigTone: won > 0 ? "good" : "bad",
      line: resultLine(),
      stars: { have: have, marks: STARS.map(money) },
      best: { text: "BEST: " + money(b.best), isNew: b.isNew },
      again: { label: "PLAY AGAIN", onClick: function () { startGame(); } },
      arcade: { label: "BACK TO THE ARCADE", href: "../index.html" }
    });
    var rows = [["YOU", won, "you"], ["STOP EARLY", o.stopEarly, "se"], ["ANSWER ALL", o.answerAll, "aa"]];
    var topv = Math.max(won, o.stopEarly, o.answerAll);
    var vs = document.createElement("div");
    vs.className = "don-vs";
    vs.innerHTML = '<div class="don-vs-cap">SAME QUIZ, OTHER PLAYERS</div><div class="don-vs-row">' + rows.map(function (row) {
      return '<div class="don-vs-cell don-vs-' + row[2] + (row[1] === topv ? " win" : "") + '">' + (row[1] === topv ? '<i class="don-crown">' + ART.crown() + "</i>" : "") +
        '<span class="don-vs-name">' + row[0] + '</span><b class="don-vs-money">' + money(row[1]) + "</b></div>";
    }).join("") + "</div>";
    var line = endCard.el.querySelector(".k-end-line");
    line.parentNode.insertBefore(vs, line.nextSibling);
    var acts = endCard.el.querySelector(".k-end-actions"), same = document.createElement("button");
    same.type = "button";
    same.className = "k-btn k-btn-white don-same";
    same.textContent = "SAME QUIZ AGAIN";
    same.addEventListener("click", function () { sfx("cursor"); startGame(baseSeed); });
    acts.insertBefore(same, acts.querySelector(".k-arcade"));
  }

  /* ====== the screens ====== */
  function closeCoach() {
    if (coach) { coach.close(); coach = null; }
    tutAct = null;
    turnWaiter = null;
  }
  function showTitle() {
    closeCoach();
    setMode("title");
    resetQuiz();
    var b = parseFloat(K.store.get(BEST_KEY));
    bestEl.hidden = !isFinite(b);
    if (isFinite(b)) bestEl.textContent = "BEST: " + money(b);
    try { playBtn.focus({ preventScroll: true }); } catch (e) { /* nicety */ }
  }
  function startGame(seed) {
    closeCoach();
    setMode("play");
    baseSeed = seed != null ? seed >>> 0 : pinnedSeed();
    resetQuiz();
    setMsg("Question 1 of " + QUESTIONS + ": ANSWER or STOP?");
  }

  /* The tutorial: a scripted rehearsal on the real screen. It forces its outcomes (a right answer, then another, then
     a STOP, then a wrong answer), so it always shows the same four moves. Nothing here counts. */
  var TUT = [
    { k: 2, act: "ANSWER", result: "right", ask: "Tap ANSWER to try the first question.",
      tell: function () { return "Correct! You climbed to " + money(RUNGS[lit]) + "."; } },
    { k: 3, act: "ANSWER", result: "right", ask: "Answer again to climb higher.",
      tell: function () { return "Nice! " + money(RUNGS[lit]) + " is now in reach."; } },
    { k: 4, act: "STOP", result: "stop", ask: "Happy with " + money(RUNGS[2]) + "? Tap STOP to bank it.",
      tell: function () { return "STOP pockets the lit cash. Safe!"; } },
    { k: 5, act: "ANSWER", result: "wrong", ask: "Or risk it: tap ANSWER one more time.",
      tell: function () { return "Wrong! You lose it all. That is the risk."; } }
  ];
  var TUT_NOW = null;

  /* replay a tutorial step without animation, to open the tutorial partway (&step=N) */
  function replayTut(st) {
    if (st.act === "ANSWER" && st.result === "right") { lit += 1; qIndex += 1; }
    else if (st.act === "STOP") { /* banks, the spotlight stays */ }
    else if (st.result === "wrong") { lit = 0; qIndex = 0; }
    log.push({ s: "Q" + Math.min(qIndex + 1, QUESTIONS), a: st.act, r: 0, n: "Q" });
  }

  async function runTutorial(first) {
    closeCoach();
    setMode("tutorial");
    resetQuiz();
    var my = gen;
    coach = K.coach({ root: stage, onSkip: finishTutorial, labels: { next: "NEXT", skip: "SKIP" } });
    var s = Math.max(1, Math.min(TUT_STEPS, first || 1)), rr;
    TUT.forEach(function (st) { if (st.k < s) replayTut(st); });
    showSafe();
    renderQ();
    renderLadder(false, false);
    renderDiff();
    renderCard("q");
    renderHost("plain");
    setButtons();
    setMsg("Practice: nothing here counts.");
    if (s <= 1) {
      rr = await coach.step({ target: ladderEl, text: "Climb this prize ladder for cash. Each rung doubles up!",
        wait: "next", index: 1, count: TUT_STEPS, pad: 6, place: "below" });
      if (rr !== "next" || my !== gen) return;
    }
    for (var k = 0; k < TUT.length; k += 1) {
      var st = TUT[k];
      if (st.k < s) continue;
      tutAct = st.act;
      TUT_NOW = st;
      setButtons();
      var done = new Promise(function (res) { turnWaiter = res; });
      rr = await coach.step({ target: actBtns[st.act], text: st.ask, wait: "tap", index: st.k, count: TUT_STEPS });
      if (rr !== "tap" || my !== gen) return;
      var e = await done;
      if (my !== gen) return;
      tutAct = null;
      TUT_NOW = null;
      /* the tutorial never truly ends: keep the screen alive after STOP and after a wrong answer */
      over = false;
      busy = false;
      setButtons();
      rr = await coach.step({ target: st.look || hostEl, text: st.tell(e), wait: "next", index: st.k, count: TUT_STEPS, pointer: false });
      if (rr !== "next" || my !== gen) return;
      if (st.result === "wrong") { renderCard("q"); renderHost("plain"); showSafe(); renderQ(); renderLadder(false, false); renderDiff(); }
    }
    rr = await coach.step({ target: null, text: "Climb high, but stop before you fall. Good luck!", wait: "next",
      next: "▶ PLAY", index: TUT_STEPS, count: TUT_STEPS, skip: false });
    if (rr !== "next" || my !== gen) return;
    finishTutorial();
  }
  function finishTutorial() {
    K.store.set(TUT_KEY, "1");
    startGame();
  }

  playBtn.addEventListener("click", function () {
    sfx("cursor");
    if (K.store.get(TUT_KEY)) startGame(); else runTutorial(1);
  });
  howBtn.addEventListener("click", function () { sfx("cursor"); runTutorial(1); });

  /* keys: 1 or A presses ANSWER, 2 or S presses STOP, the arrows pick one for Enter; M the SOUND button */
  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target;
    if (t && /input|textarea|select/i.test(t.tagName || "")) return;
    if (e.key === "m" || e.key === "M") {
      var mb = document.getElementById("music-toggle");
      if (mb) { mb.click(); e.preventDefault(); }
      return;
    }
    var key = e.key.toLowerCase(), b = null;
    if (key === "1" || key === "a") b = actBtns.ANSWER;
    else if (key === "2" || key === "s") b = actBtns.STOP;
    if (b) { if (!b.disabled) { b.click(); e.preventDefault(); } return; }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      b = actBtns[e.key === "ArrowLeft" ? "ANSWER" : "STOP"];
      if (b && !b.disabled) { b.focus(); e.preventDefault(); }
    }
  });

  /* &run presses ANSWER through one quiz only: the loop ends with that quiz, so a PLAY AGAIN after it is never pressed for */
  function autoRun(g0) {
    if (g0 == null) g0 = gen;
    if (g0 !== gen || mode !== "play" || over) return;
    if (!actBtns.ANSWER.disabled) actBtns.ANSWER.click();
    setTimeout(function () { autoRun(g0); }, 120);
  }

  var scene = K.param("scene");
  if (scene === "1") runTutorial(parseInt(K.param("step"), 10) || 1);
  else if (scene === "2") {
    startGame();
    if (K.flag("run")) setTimeout(function () { autoRun(); }, 220);
  } else showTitle();

  window.DoubleOrNothing = {
    mode: function () { return mode; },
    step: function () { return qIndex + 1; },
    bank: function () { return over ? won : RUNGS[lit]; },
    over: function () { return over; },
    result: function () { return result; },
    seed: function () { return baseSeed; },
    lit: function () { return lit; },
    log: function () { return log.map(function (e) { return { s: e.s, a: e.a, r: e.r, n: e.n }; }); },
    teams: teams,
    STARS: STARS,
    RUNGS: RUNGS,
    QUESTIONS: QUESTIONS,
    RUN_SEED: RUN_SEED
  };
})();
