/* game.js: NIM, the game (2026-12-10), from the Project 3 prep notebook (09_cx_project_prep_solutions.ipynb, Part 1:
   "Play against the bot"), in the screens of the other arcade games (../REDESIGN.md's rules). Four screens on one page:
   the title, the tutorial (scripted, on the real game screen, with the coach of ../kit/kit.js), the match (5 rounds
   against the notebook's epsilon-perfect bot, one level smarter each round) and the end card. The rules and the bot
   are js/rules.js, the notebook's legal_moves_py, perfect_moves_py and bot_move_py.

   How a move is made: tap a stone, and it is picked with every stone above it (the stones that would come off glow);
   TAKE takes them. Keys: A, B, C (or 1, 2, 3) pick a heap, pressed again one stone more; the up and down arrows change
   the number, left and right the heap; Enter takes; M the SOUND button.

   URL flags, in the hash:
     #scene=0   the title (the default)
     #scene=1   the tutorial
     #scene=2   a match at once, without the tutorial
     &seed=N    the match's luck (js/rules.js); PLAY AGAIN draws new luck unless &seed is given
     &run       with scene=2: seed RUN_SEED, and perfect moves played for you to the end; no motion
     &instant   no motion and no pauses (the checks) */
(function () {
  "use strict";
  var R = window.Nim, K = window.Kit, ART = window.NimArt;

  var ROUNDS = R.ROUNDS, H = R.NUM_HEAPS, MAXS = R.MAX_STONES, NAMES = R.HEAP_NAMES;
  var STARS = [2, 3, 4];
  var RUN_SEED = 20261210;
  var BEST_KEY = "nim.best";
  var TUT_KEY = "nim.tutorial-done";
  var TUT_STEPS = 6;

  var INSTANT = K.flag("instant") || K.flag("run");
  var REDUCED = K.reduced();
  function D(ms) { return INSTANT ? 0 : (REDUCED ? Math.min(ms, 450) : ms); }
  function M(ms) { return INSTANT || REDUCED ? 0 : ms; }
  function sfx(n) { if (window.SFX) window.SFX.play(n); }
  function wins(n) { return n + (n === 1 ? " WIN" : " WINS"); }
  function stones(n) { return n + (n === 1 ? " stone" : " stones"); }

  /* ====== the page ====== */
  var stage = document.getElementById("stage");
  var heapsHtml = "";
  for (var h = 0; h < H; h++) {
    heapsHtml += '<div class="nm-heap" data-heap="' + h + '"><div class="nm-pile" id="nm-pile-' + h + '" style="grid-template-rows: repeat(' + MAXS + ', minmax(0, 1fr))"></div>' +
      '<div class="nm-base"><span class="nm-letter">' + NAMES[h] + '</span><span class="nm-count" id="nm-count-' + h + '">0</span></div></div>';
  }
  stage.innerHTML =
    '<section class="nm-hud" aria-label="Round, bot and score">' +
      '<div class="nm-pill nm-round" id="nm-round">' + ART.flag() +
        '<div class="nm-pill-col"><span class="nm-lab-s" id="nm-round-lab">ROUND</span>' +
        '<div class="nm-val"><span class="nm-num"><span id="nm-round-num">1</span> <span class="nm-of">/ ' + ROUNDS + '</span></span>' +
        '<span class="nm-pips" id="nm-pips"></span></div></div></div>' +
      '<div class="nm-pill nm-level" id="nm-level"><span class="nm-meter" id="nm-meter"></span>' +
        '<div class="nm-pill-col"><span class="nm-lab-s">BOT LEVEL</span><span class="nm-num nm-lvname" id="nm-lvname">RANDOM</span>' +
        '<span class="nm-eps" id="nm-eps"></span></div></div>' +
      '<div class="nm-pill nm-score" id="nm-score">' +
        '<div class="nm-pill-col"><span class="nm-lab-s">SCORE</span><span class="nm-num"><span class="nm-who you">' + ART.you() + '</span><span id="nm-sc-you">0</span>' +
        '<span class="nm-colon">:</span><span id="nm-sc-bot">0</span><span class="nm-who bot">' + ART.botMini() + '</span></span></div></div>' +
    '</section>' +
    '<section class="nm-field" id="nm-field" aria-label="The table">' +
      '<div class="nm-window"><div class="nm-cloud c1">' + ART.cloud() + '</div><div class="nm-cloud c2">' + ART.cloud() + '</div>' +
        '<div class="nm-hills">' + ART.hills() + '</div></div>' +
      '<div class="nm-floor"></div>' +
      '<div class="nm-corner" id="nm-corner">' +
        '<div class="nm-say" id="nm-say" aria-live="polite"></div>' +
        '<div class="nm-bot" id="nm-bot"></div>' +
      '</div>' +
      '<div class="nm-table" id="nm-table">' +
        '<div class="nm-turn" id="nm-turn"></div>' +
        '<div class="nm-heaps" id="nm-heaps">' + heapsHtml + '</div>' +
      '</div>' +
    '</section>' +
    '<div class="nm-msg" id="nm-msg" aria-live="polite"></div>' +
    '<section class="nm-acts" id="nm-acts" aria-label="Your move">' +
      '<button type="button" class="k-btn nm-take" id="nm-take"><kbd aria-hidden="true">ENTER</kbd><span id="nm-take-txt">TAKE</span></button>' +
    '</section>' +
    '<div class="nm-title" id="nm-title">' +
      '<h1 class="nm-logo"><span class="l1">THE LAST</span><span class="l2">STONE</span></h1>' +
      '<div class="nm-ribbon">A GAME OF NIM</div>' +
      '<div class="nm-tagline">Three heaps, ' + ROUNDS + ' rounds against the bot: take stones from one heap, and take the LAST stone to win!</div>' +
      '<div class="nm-title-btns"><button type="button" class="k-btn k-btn-big nm-play">&#9654; PLAY</button>' +
      '<button type="button" class="k-btn k-btn-white k-btn-big nm-how">HOW TO PLAY</button></div>' +
      '<div class="nm-title-best" hidden></div>' +
    '</div>';

  function $(id) { return document.getElementById(id); }
  var field = $("nm-field"), tableEl = $("nm-table"), turnEl = $("nm-turn"), botEl = $("nm-bot"), sayEl = $("nm-say");
  var roundLab = $("nm-round-lab"), roundNum = $("nm-round-num"), pipsEl = $("nm-pips"), roundPill = $("nm-round");
  var meterEl = $("nm-meter"), lvName = $("nm-lvname"), epsEl = $("nm-eps"), levelPill = $("nm-level");
  var scYou = $("nm-sc-you"), scBot = $("nm-sc-bot"), scorePill = $("nm-score");
  var msgEl = $("nm-msg"), takeBtn = $("nm-take"), takeTxt = $("nm-take-txt"), titleEl = $("nm-title");
  var playBtn = titleEl.querySelector(".nm-play"), howBtn = titleEl.querySelector(".nm-how"), bestEl = titleEl.querySelector(".nm-title-best");
  var piles = [], counts = [], heapEls = [].slice.call(field.querySelectorAll(".nm-heap"));
  for (h = 0; h < H; h++) { piles.push($("nm-pile-" + h)); counts.push($("nm-count-" + h)); }
  for (h = 0; h < ROUNDS; h++) pipsEl.appendChild(document.createElement("i"));

  /* ====== the state of a match ====== */
  /* heaps: the stones on each heap; sel: the picked move { heap, n } or null; results[r]: true when you won round r */
  var mode = "title", gen = 0, round = 0, heaps = [0, 0, 0], turn = "YOU", sel = null, busy = false, roundOver = false;
  var results = [], baseSeed = 0, botRng = null, moveLog = [];
  var endCard = null, coach = null, tut = null, waiter = null;

  function setMode(m) {
    mode = m;
    stage.setAttribute("data-mode", m);
    if (window.Music && window.Music.setTrack) {
      try { window.Music.setTrack(m); } catch (e) { /* no music */ }
    }
  }

  /* ====== motion: every animation and pause can be cut short by a new game ====== */
  var anims = [], waits = [], fx = [];
  function wait(ms) {
    return new Promise(function (res) {
      var t = { res: res, t: setTimeout(function () { waits.splice(waits.indexOf(t), 1); res(); }, ms) };
      waits.push(t);
    });
  }
  function animate(el, frames, ms, easing, delay) {
    return new Promise(function (res) {
      if (!ms || !el || !el.animate) { res(); return; }
      var a = el.animate(frames, { duration: ms, delay: delay || 0, easing: easing || "ease-in-out", fill: "forwards" });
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
  function box(el) {
    var f = field.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { l: r.left - f.left, t: r.top - f.top, w: r.width, h: r.height, cx: r.left - f.left + r.width / 2 };
  }
  function popAt(el, text, tone, dy) { var b = box(el); fx.push(K.pop(field, b.cx, b.t + (dy || 6), text, tone)); }
  function bump(el) {
    if (!M(1)) return;
    el.classList.remove("nm-bump");
    void el.offsetWidth;
    el.classList.add("nm-bump");
  }

  /* ====== the HUD, the heaps, the bot ====== */
  function level() { return R.LEVELS[Math.min(round, ROUNDS - 1)]; }
  function renderHud() {
    var practice = mode === "tutorial";
    roundLab.textContent = practice ? "PRACTICE" : "ROUND";
    roundPill.classList.toggle("practice", practice);
    roundNum.textContent = String(Math.min(round + 1, ROUNDS));
    [].forEach.call(pipsEl.children, function (p, k) {
      p.className = k < results.length ? (results[k] ? "won" : "lost") : (k === round && !practice ? "now" : "");
      p.hidden = practice;
    });
    var lv = practice ? { eps: 1, name: "PRACTICE" } : level(), n = practice ? 0 : R.LEVELS.indexOf(lv) + 1;
    meterEl.innerHTML = ART.meter(n);
    lvName.textContent = lv.name;
    epsEl.textContent = practice ? "" : "ε = " + lv.eps;
    var you = results.filter(Boolean).length;
    scYou.textContent = String(you);
    scBot.textContent = String(results.length - you);
  }
  function setBot(mood, say) {
    botEl.innerHTML = ART.bot(mood || "plain");
    botEl.setAttribute("data-mood", mood || "plain");
    if (say != null) { sayEl.textContent = say; sayEl.hidden = !say; }
  }
  function setTurn() {
    var t = roundOver ? "" : turn;
    turnEl.setAttribute("data-turn", t);
    turnEl.innerHTML = t === "YOU" ? '<span class="nm-turn-ic">' + ART.you() + "</span>YOUR TURN" :
      t === "BOT" ? '<span class="nm-turn-ic">' + ART.botMini() + "</span>THE BOT'S TURN" : "";
  }
  function renderHeaps() {
    for (var i = 0; i < H; i++) {
      var html = "", n = heaps[i];
      for (var k = 0; k < n; k++) {
        var take = n - k;
        html += '<button type="button" class="nm-stone" data-heap="' + i + '" data-k="' + k + '" style="grid-row:' + (MAXS - k) + '"' +
          ' aria-label="Take ' + stones(take) + " from heap " + NAMES[i] + '">' + ART.stone(i * 7 + k * 3) + "</button>";
      }
      piles[i].innerHTML = html;
      counts[i].textContent = String(n);
      heapEls[i].classList.toggle("empty", n === 0);
    }
    showSel();
  }
  function stoneEls(i) { return [].slice.call(piles[i].querySelectorAll(".nm-stone")); }
  /* the stones a move takes: the top n of heap i */
  function topStones(i, n) { return stoneEls(i).filter(function (s) { return +s.getAttribute("data-k") >= heaps[i] - n; }); }
  function canAct() { return !busy && !roundOver && turn === "YOU" && (mode === "play" || mode === "tutorial"); }
  function showSel() {
    [].forEach.call(field.querySelectorAll(".nm-stone"), function (s) { s.classList.remove("pick"); });
    heapEls.forEach(function (e, i) { e.classList.toggle("sel", !!sel && sel.heap === i); });
    if (sel) topStones(sel.heap, sel.n).forEach(function (s) { s.classList.add("pick"); });
    stage.classList.toggle("can-pick", canAct());
    setTake();
  }
  function setTake() {
    if (roundOver && (mode === "play")) {
      takeTxt.textContent = round + 1 >= ROUNDS ? "SEE THE RESULTS ▶" : "NEXT ROUND ▶";
      takeBtn.classList.add("next");
      takeBtn.disabled = busy;
      return;
    }
    takeBtn.classList.remove("next");
    takeTxt.textContent = sel ? "TAKE " + sel.n + " FROM " + NAMES[sel.heap] : "TAKE";
    takeBtn.disabled = !canAct() || !sel || (tut && !tut.take);
  }
  function setMsg(text) { msgEl.textContent = text; }

  /* ====== picking ====== */
  function select(i, n) {
    if (!canAct() || heaps[i] < 1) return;
    n = Math.max(1, Math.min(heaps[i], n));
    if (tut && !(tut.pick && tut.pick[0] === i && tut.pick[1] === n)) return;
    sel = { heap: i, n: n };
    sfx("pick");
    showSel();
    setMsg("Take " + stones(n) + " from heap " + NAMES[i] + "? Tap TAKE." + (n === heaps[i] ? " That is the whole heap." : ""));
  }
  field.addEventListener("click", function (e) {
    var s = e.target.closest ? e.target.closest(".nm-stone") : null;
    if (!s) return;
    var i = +s.getAttribute("data-heap"), k = +s.getAttribute("data-k");
    select(i, heaps[i] - k);
  });
  takeBtn.addEventListener("click", function () {
    if (roundOver && mode === "play") { if (!busy) { sfx("cursor"); nextRound(); } return; }
    if (!canAct() || !sel) return;
    if (tut) { if (!tut.take) return; tut.take = false; }
    var m = [sel.heap, sel.n];
    sel = null;
    busy = true;
    showSel();
    playerMove(m, gen);
  });

  /* ====== the moves ====== */
  async function takeAway(m, who, my) {
    var gone = topStones(m[0], m[1]);
    gone.forEach(function (s) { s.classList.add(who === "YOU" ? "pick" : "botpick"); });
    var dx = who === "YOU" ? 40 : -40;
    await Promise.all(gone.map(function (s, k) {
      return animate(s, [{ transform: "none", opacity: 1 }, { transform: "translate(" + dx * 0.3 + "px, -18px) scale(1.08)", opacity: 1, offset: 0.35 },
        { transform: "translate(" + dx + "px, -70px) scale(0.6)", opacity: 0 }], M(420), "ease-in", M(k * 60));
    }));
    if (my !== gen) return false;
    heaps = R.apply(heaps, m);
    moveLog.push({ who: who, heap: m[0], n: m[1], after: heaps.slice() });
    renderHeaps();
    popAt(heapEls[m[0]], "−" + m[1], who === "YOU" ? "ink" : "bad", 0);
    bump(counts[m[0]]);
    return true;
  }

  async function playerMove(m, my) {
    sfx("take");
    setBot("wow", null);
    if (!(await takeAway(m, "YOU", my))) return;
    if (R.total(heaps) === 0) { await endRound(true, my); return; }
    setMsg("You took " + stones(m[1]) + " from heap " + NAMES[m[0]] + ".");
    turn = "BOT";
    setTurn();
    await botTurn(my);
  }

  async function botTurn(my) {
    busy = true;
    showSel();
    setTurn();
    setBot("think", "Hmm…");
    sfx("think");
    setMsg("The bot is thinking…");
    await wait(D(950));
    if (my !== gen) return;
    var m = tut ? tut.bot : R.botMove(heaps, level().eps, botRng);
    setBot("plain", "I take " + m[1] + " from " + NAMES[m[0]] + ".");
    topStones(m[0], m[1]).forEach(function (s) { s.classList.add("botpick"); });
    await wait(D(650));
    if (my !== gen) return;
    sfx("bot");
    if (!(await takeAway(m, "BOT", my))) return;
    if (R.total(heaps) === 0) { await endRound(false, my); return; }
    turn = "YOU";
    busy = false;
    setTurn();
    setBot("plain", "Your move!");
    setMsg("The bot took " + stones(m[1]) + " from heap " + NAMES[m[0]] + ". Your turn: tap a stone.");
    showSel();
    if (waiter) { var t = waiter; waiter = null; t("bot"); }
    if (K.flag("run")) autoMove();
  }

  async function endRound(won, my) {
    roundOver = true;
    busy = true;
    setTurn();
    if (mode === "play") results.push(won);
    renderHud();
    bump(scorePill);
    sfx(won ? "round" : "lost");
    setBot(won ? "sad" : "happy", won ? "You got me!" : "The last stone is mine!");
    popAt(tableEl, won ? "YOU WIN!" : "BOT WINS", won ? "good" : "bad", 40);
    setMsg(won ? "You took the last stone: you win the round!" : "The bot took the last stone: it wins the round.");
    await wait(D(700));
    if (my !== gen) return;
    busy = false;
    showSel();
    if (waiter) { var t = waiter; waiter = null; t(won ? "won" : "lost"); }
    if (mode === "play" && K.flag("run")) setTimeout(function () { if (my === gen) takeBtn.click(); }, 60);
  }

  /* ====== the rounds of a match ====== */
  function startRound(r) {
    gen++;
    stopMotion();
    var my = gen;
    round = r;
    heaps = R.startHeaps(baseSeed, r);
    botRng = R.botRng(baseSeed, r);
    turn = R.FIRST[r];
    sel = null;
    roundOver = false;
    busy = false;
    moveLog = [];
    renderHeaps();
    renderHud();
    setTurn();
    bump(levelPill);
    var lv = level();
    if (turn === "BOT") {
      setMsg("Round " + (r + 1) + " of " + ROUNDS + ": the bot is " + lv.name + ", and it moves first.");
      setBot("plain", "My move first!");
      botTurn(my);
    } else {
      setMsg("Round " + (r + 1) + " of " + ROUNDS + ": the bot is " + lv.name + ". You move first: tap a stone.");
      setBot("plain", r === 0 ? "Hi! Let's play." : r === ROUNDS - 1 ? "I never miss now." : "Your move!");
      showSel();
      if (K.flag("run")) autoMove();
    }
  }
  function nextRound() {
    if (round + 1 < ROUNDS) { startRound(round + 1); return; }
    mode = "end";
    stage.setAttribute("data-mode", "end");
    showSel();
    showEnd();
  }

  /* ====== the end of a match ====== */
  function others() {
    return { random: R.play(R.PLAYERS.random, baseSeed).wins, perfect: R.play(R.PLAYERS.perfect, baseSeed).wins };
  }
  function showEnd() {
    var n = results.filter(Boolean).length;
    var have = STARS.filter(function (t) { return n >= t; }).length;
    var b = K.best(BEST_KEY, n), o = others();
    sfx(have > 0 ? "win" : "loss");
    if (window.Music && window.Music.setTrack) {
      try { window.Music.setTrack("end", { gap: 1.4 }); } catch (e) { /* no music */ }
    }
    endCard = K.endScreen(stage, {
      title: "MATCH OVER!",
      big: n + " / " + ROUNDS,
      bigTone: n === 0 ? "bad" : "good",
      line: "You won " + n + " of " + ROUNDS + " rounds against the bot.",
      stars: { have: have, marks: STARS.map(wins) },
      best: { text: "BEST: " + wins(b.best), isNew: b.isNew },
      again: { label: "PLAY AGAIN", onClick: function () { startGame(); } },
      arcade: { label: "BACK TO THE ARCADE", href: "../index.html" }
    });
    var rows = [["YOU", n, "you"], ["RANDOM PLAYER", o.random, "rnd"], ["PERFECT PLAYER", o.perfect, "pf"]];
    var top = Math.max(n, o.random, o.perfect);
    var vs = document.createElement("div");
    vs.className = "nm-vs";
    vs.innerHTML = '<div class="nm-vs-cap">SAME ROUNDS, OTHER PLAYERS</div><div class="nm-vs-row">' + rows.map(function (r) {
      return '<div class="nm-vs-cell nm-vs-' + r[2] + (r[1] === top ? " win" : "") + '">' + (r[1] === top ? '<i class="nm-crown">' + ART.crown() + "</i>" : "") +
        '<span class="nm-vs-name">' + r[0] + '</span><b class="nm-vs-n">' + r[1] + " / " + ROUNDS + "</b></div>";
    }).join("") + "</div>" +
      '<details class="nm-secret"><summary>THE SECRET OF NIM (SPOILER)</summary>' +
      "<p>Write the heaps in binary and XOR them: that is the <b>nim-sum</b>. Leave the bot a nim-sum of 0 after every move, " +
      "and you take the last stone. When the nim-sum is already 0 on your turn, no move can save you against a perfect bot.</p>" +
      "<p>The notebook's agent was never told this: it learned it from wins and losses alone.</p></details>";
    var line = endCard.el.querySelector(".k-end-line");
    line.parentNode.insertBefore(vs, line.nextSibling);
    var acts = endCard.el.querySelector(".k-end-actions"), same = document.createElement("button");
    same.type = "button";
    same.className = "k-btn k-btn-white nm-same";
    same.textContent = "SAME ROUNDS AGAIN";
    same.addEventListener("click", function () { sfx("cursor"); startGame(baseSeed); });
    acts.insertBefore(same, acts.querySelector(".k-arcade"));
  }

  /* ====== the screens ====== */
  function closeCoach() {
    if (coach) { coach.close(); coach = null; }
    tut = null;
    waiter = null;
  }
  function reset() {
    gen++;
    stopMotion();
    if (endCard) { endCard.close(); endCard = null; }
    results = [];
    round = 0;
    sel = null;
    busy = false;
    roundOver = false;
  }
  function pinnedSeed() {
    var s = K.param("seed");
    if (s != null && /^\d+$/.test(s)) return Number(s) >>> 0;
    if (K.flag("run")) return RUN_SEED;
    return (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
  }
  function showTitle() {
    closeCoach();
    reset();
    setMode("title");
    heaps = [3, 4, 5];
    renderHeaps();
    renderHud();
    setBot("happy", "");
    var b = parseFloat(K.store.get(BEST_KEY));
    bestEl.hidden = !isFinite(b);
    if (isFinite(b)) bestEl.textContent = "BEST: " + wins(b);
    try { playBtn.focus({ preventScroll: true }); } catch (e) { /* nicety */ }
  }
  function startGame(seed) {
    closeCoach();
    reset();
    setMode("play");
    baseSeed = seed != null ? seed >>> 0 : pinnedSeed();
    startRound(0);
  }

  /* The tutorial: the notebook's own example, heaps A=1, B=0, C=3. Take 2 from C (leaving 1, 0, 1: a nim-sum of 0),
     the bot must take one of the two last-but-one stones, and you take the last. */
  async function runTutorial() {
    closeCoach();
    reset();
    setMode("tutorial");
    var my = gen;
    heaps = [1, 0, 3];
    turn = "YOU";
    renderHeaps();
    renderHud();
    setTurn();
    setBot("plain", "Let's practise!");
    setMsg("Practice: nothing here counts.");
    coach = K.coach({ root: stage, onSkip: finishTutorial, labels: { next: "NEXT", skip: "SKIP" } });
    tut = { pick: null, take: false, bot: [0, 1] };
    showSel();
    var r = await coach.step({ target: $("nm-heaps"), text: "Three heaps of stones: A, B and C. On your turn, take as many stones as you like, but from ONE heap.",
      wait: "next", index: 1, count: TUT_STEPS });
    if (r !== "next" || my !== gen) return;

    tut.pick = [2, 2];
    showSel();
    r = await coach.step({ target: topStones(2, 2)[0], text: "Tap this stone: it picks itself and every stone above it, 2 from heap C.",
      wait: "tap", index: 2, count: TUT_STEPS, pad: 4 });
    if (r !== "tap" || my !== gen) return;
    tut.take = true;
    setTake();
    var botDone = new Promise(function (res) { waiter = res; });
    r = await coach.step({ target: takeBtn, text: "Now tap TAKE.", wait: "tap", index: 3, count: TUT_STEPS });
    if (r !== "tap" || my !== gen) return;
    await botDone;
    if (my !== gen) return;

    tut.pick = [2, 1];
    showSel();
    r = await coach.step({ target: topStones(2, 1)[0], text: "The bot took the stone of heap A. One stone is left: tap it!",
      wait: "tap", index: 4, count: TUT_STEPS, pad: 4 });
    if (r !== "tap" || my !== gen) return;
    tut.take = true;
    setTake();
    var roundDone = new Promise(function (res) { waiter = res; });
    r = await coach.step({ target: takeBtn, text: "Take it: whoever takes the LAST stone wins!", wait: "tap", index: 5, count: TUT_STEPS });
    if (r !== "tap" || my !== gen) return;
    await roundDone;
    if (my !== gen) return;

    r = await coach.step({ target: null, text: "You win! Now " + ROUNDS + " rounds: the bot gets smarter every round, and you take turns to move first.",
      wait: "next", next: "▶ PLAY", index: TUT_STEPS, count: TUT_STEPS, skip: false });
    if (r !== "next" || my !== gen) return;
    finishTutorial();
  }
  function finishTutorial() {
    K.store.set(TUT_KEY, "1");
    startGame();
  }

  playBtn.addEventListener("click", function () {
    sfx("cursor");
    if (K.store.get(TUT_KEY)) startGame(); else runTutorial();
  });
  howBtn.addEventListener("click", function () { sfx("cursor"); runTutorial(); });

  /* keys: A B C or 1 2 3 pick a heap (again: one stone more), up and down the number, left and right the heap, Enter takes */
  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target;
    if (t && /input|textarea|select/i.test(t.tagName || "")) return;
    if (e.key === "m" || e.key === "M") {
      var mb = document.getElementById("music-toggle");
      if (mb) { mb.click(); e.preventDefault(); }
      return;
    }
    if (mode !== "play" || tut) return;
    if (e.key === "Enter" && roundOver) { if (!takeBtn.disabled) { takeBtn.click(); e.preventDefault(); } return; }
    if (!canAct()) return;
    var key = e.key.toLowerCase(), i = "abc".indexOf(key);
    if (i < 0 && /^[1-3]$/.test(key)) i = +key - 1;
    if (i >= 0 && key.length === 1) {
      if (heaps[i] > 0) select(i, sel && sel.heap === i ? (sel.n % heaps[i]) + 1 : 1);
      e.preventDefault();
      return;
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      var d = e.key === "ArrowLeft" ? -1 : 1, j = sel ? sel.heap : (d > 0 ? -1 : H);
      for (var k = 0; k < H; k++) { j = (j + d + H) % H; if (heaps[j] > 0) break; }
      if (heaps[j] > 0) select(j, sel ? Math.min(sel.n, heaps[j]) : 1);
      e.preventDefault();
    } else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && sel) {
      select(sel.heap, sel.n + (e.key === "ArrowUp" ? 1 : -1));
      e.preventDefault();
    } else if (e.key === "Enter" && sel && t !== takeBtn) {
      takeBtn.click();
      e.preventDefault();
    }
  });

  /* &run plays perfect moves for you through one match */
  function autoMove() {
    var g0 = gen;
    setTimeout(function () {
      if (g0 !== gen || mode !== "play" || !canAct()) return;
      var m = R.botMove(heaps, 0, R.makeRng(round + 7 * R.total(heaps)));
      select(m[0], m[1]);
      takeBtn.click();
    }, 40);
  }

  var scene = K.param("scene");
  if (scene === "1") runTutorial();
  else if (scene === "2") startGame();
  else showTitle();

  window.NimGame = {
    mode: function () { return mode; },
    round: function () { return round; },
    heaps: function () { return heaps.slice(); },
    turn: function () { return turn; },
    results: function () { return results.slice(); },
    seed: function () { return baseSeed; },
    log: function () { return moveLog.slice(); },
    others: others,
    STARS: STARS,
    ROUNDS: ROUNDS,
    RUN_SEED: RUN_SEED
  };
})();
