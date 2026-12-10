/* game.js: SHIP OR FIX, the game (2026-12-10, REQUESTS.md 20.11, ../REDESIGN.md's rules). Four screens on one page:
   the title, the tutorial (scripted, on the real game screen, with the coach of ../kit/kit.js), the game (8 weeks;
   each week SHIP new features or FIX bugs) and the end card. The rules and the numbers are js/rules.js, the live
   coding's MDP (../../08_live_coding/source/code/block1_mdp.py): every number on screen comes from it, or from STARS
   (tools/stars.js).

   URL flags, in the hash:
     #scene=0   the title (the default)
     #scene=1   the tutorial;  &step=N  opens it at step N, 1 to 6, the earlier practice weeks already played
     #scene=2   a game at once, without the tutorial
     &seed=N    the game's luck (js/rules.js, luck(N, week)); PLAY AGAIN draws new luck unless &seed is given
     &run       with scene=2: seed RUN_SEED and SHIP every week, pressed to the end; no motion
     &instant   no motion and no pauses (the checks) */
(function () {
  "use strict";
  var R = window.ShipFix, K = window.Kit, ART = window.SFArt;

  var WEEKS = R.WEEKS;
  var STARS = [400, 500, 700];
  var RUN_SEED = 20261211;
  var BEST_KEY = "ship-or-fix.best";
  var TUT_KEY = "ship-or-fix.tutorial-done";
  var TUT_STEPS = 6;
  var LANES = ["STABLE", "BUGGY"];
  var COLS = WEEKS;
  var SAYS = { STABLE: "Users are happy", BUGGY: "Users see bugs" };

  var INSTANT = K.flag("instant") || K.flag("run");
  var REDUCED = K.reduced();
  function D(ms) { return INSTANT ? 0 : (REDUCED ? Math.min(ms, 450) : ms); }
  function M(ms) { return INSTANT || REDUCED ? 0 : ms; }
  function money(n) { return (n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US"); }
  function signed(n) { return (n > 0 ? "+$" : n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US"); }
  function sfx(n) { if (window.SFX) window.SFX.play(n); }

  /* a state: the window face, and the word where asked */
  function stateHtml(s, opts) {
    var o = opts || {};
    return '<span class="sf-st sf-s-' + s + (o.cls ? " " + o.cls : "") + '" data-state="' + s + '">' +
      '<span class="sf-st-pic">' + ART.face(s, { mini: !!o.mini }) + "</span>" +
      (o.word ? '<span class="sf-st-word">' + s + "</span>" : "") + "</span>";
  }

  /* ====== the page ====== */
  var stage = document.getElementById("stage");
  var plot = "", w, i;
  for (w = 0; w < COLS; w++) {
    plot += '<div class="sf-col" data-col="' + (w + 1) + '" style="grid-column:' + (w + 2) + '"></div>';
    plot += '<div class="sf-trade" data-col="' + (w + 1) + '" style="grid-column:' + (w + 2) + '"></div>';
    plot += '<div class="sf-wnum" style="grid-column:' + (w + 2) + '">' + (w + 1) + "</div>";
  }
  LANES.forEach(function (s, k) {
    plot += '<div class="sf-lane sf-lane-' + s + '" style="grid-row:' + (k + 2) + '"></div>';
    plot += '<div class="sf-lab" style="grid-row:' + (k + 2) + '">' + stateHtml(s, { word: true, mini: true }) + "</div>";
  });
  plot += '<div class="sf-wcap">WEEK</div>';
  plot += '<svg class="sf-line" viewBox="0 0 ' + (COLS * 10) + ' 20" preserveAspectRatio="none" aria-hidden="true">' +
    '<polyline id="sf-poly" points="" fill="none"/></svg>';
  plot += '<div class="sf-pts" id="sf-pts"></div>';

  stage.innerHTML =
    '<section class="sf-hud" aria-label="Week and money">' +
      '<div class="sf-pill sf-week" id="sf-week">' + ART.calendar() +
        '<div class="sf-pill-col"><span class="sf-lab-s" id="sf-week-lab">WEEK</span>' +
        '<div class="sf-val"><span class="sf-num"><span id="sf-week-num">1</span> <span class="sf-of">/ ' + WEEKS + '</span></span>' +
        '<span class="sf-pips" id="sf-pips"></span></div></div></div>' +
      '<div class="sf-pill sf-money" id="sf-money">' + ART.coin() +
        '<div class="sf-pill-col"><span class="sf-lab-s">MONEY</span><span class="sf-num" id="sf-money-num">$0</span></div></div>' +
    '</section>' +
    '<section class="sf-field" id="sf-field" aria-label="The studio">' +
      '<div class="sf-window"><div class="sf-cloud c1">' + ART.cloud() + '</div><div class="sf-cloud c2">' + ART.cloud() + '</div>' +
        '<div class="sf-hills">' + ART.hills() + '</div></div>' +
      '<div class="sf-floor"></div>' +
      '<div class="sf-board" id="sf-board"><div class="sf-board-head">THE WEEKS</div>' +
        '<div class="sf-plot" id="sf-plot" style="grid-template-columns: auto repeat(' + COLS + ', minmax(0, 1fr))">' + plot + '</div></div>' +
      '<div class="sf-desk">' +
        '<div class="sf-now" id="sf-now"><span class="sf-cap">THIS WEEK</span>' +
          '<div class="sf-holder" id="sf-holder"></div>' +
          '<div class="sf-says" id="sf-says"></div>' +
          '<div class="sf-wrench" id="sf-wrench">' + ART.wrench() + '</div>' +
        '</div>' +
        '<div class="sf-yard" id="sf-yard">' +
          '<div class="sf-launch"><div class="sf-rocket" id="sf-rocket">' + ART.rocket(false) + '</div><div class="sf-padbox">' + ART.pad() + '</div></div>' +
          '<div class="sf-box" id="sf-box">' + ART.toolbox() + '</div>' +
        '</div>' +
      '</div>' +
    '</section>' +
    '<div class="sf-msg" id="sf-msg" aria-live="polite"></div>' +
    '<section class="sf-acts" id="sf-acts" aria-label="Your move this week"></section>' +
    '<div class="sf-title" id="sf-title">' +
      '<h1 class="sf-logo"><span class="l1">SHIP OR</span><span class="l2">FIX</span></h1>' +
      '<div class="sf-ribbon">KEEP THE APP HAPPY</div>' +
      '<div class="sf-tagline">' + WEEKS + ' weeks, one app: ship new features for money, fix the bugs they bring!</div>' +
      '<div class="sf-title-btns"><button type="button" class="k-btn k-btn-big sf-play">&#9654; PLAY</button>' +
      '<button type="button" class="k-btn k-btn-white k-btn-big sf-how">HOW TO PLAY</button></div>' +
      '<div class="sf-title-best" hidden></div>' +
    '</div>';

  function $(id) { return document.getElementById(id); }
  var field = $("sf-field"), plotEl = $("sf-plot"), poly = $("sf-poly"), ptsEl = $("sf-pts");
  var weekPill = $("sf-week"), weekLab = $("sf-week-lab"), weekNum = $("sf-week-num"), pipsEl = $("sf-pips");
  var moneyPill = $("sf-money"), moneyNum = $("sf-money-num");
  var nowEl = $("sf-now"), holder = $("sf-holder"), saysEl = $("sf-says"), wrenchEl = $("sf-wrench");
  var rocketEl = $("sf-rocket"), boxEl = $("sf-box");
  var msgEl = $("sf-msg"), actsEl = $("sf-acts"), titleEl = $("sf-title");
  var playBtn = titleEl.querySelector(".sf-play"), howBtn = titleEl.querySelector(".sf-how");
  var bestEl = titleEl.querySelector(".sf-title-best");
  var cols = [].slice.call(plotEl.querySelectorAll(".sf-col")), trades = [].slice.call(plotEl.querySelectorAll(".sf-trade"));
  var wnums = [].slice.call(plotEl.querySelectorAll(".sf-wnum"));

  var actBtns = {};
  [["SHIP", "New features, more money"], ["FIX", "A week on the bugs"]].forEach(function (a, k) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "k-btn sf-act sf-act-" + a[0];
    b.setAttribute("data-act", a[0]);
    b.innerHTML = '<kbd aria-hidden="true">' + (k + 1) + '</kbd><span class="sf-ic">' + ART.glyph(a[0]) + "</span>" +
      '<span class="sf-act-name">' + a[0] + '</span><span class="sf-act-sub">' + a[1] + "</span>";
    b.addEventListener("click", function () { onAct(a[0]); });
    actsEl.appendChild(b);
    actBtns[a[0]] = b;
  });
  for (i = 0; i < WEEKS; i++) pipsEl.appendChild(document.createElement("i"));

  /* ====== the state of a game ====== */
  /* states[k] is the app's state in week k + 1; log[k] the move of week k + 1: { s, a, r, n, done } */
  var mode = "title", gen = 0, week = 1, bank = 0, busy = false, over = false, baseSeed = 0, states = [], log = [];
  var endCard = null, coach = null, tutAct = null, weekWaiter = null;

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
    var f = field.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { l: r.left - f.left, t: r.top - f.top, w: r.width, h: r.height, cx: r.left - f.left + r.width / 2 };
  }
  var lastPop = null;
  function popAbove(el, text, tone) { drop(lastPop); var b = box(el); lastPop = K.pop(field, b.cx, b.t + 6, text, tone); fx.push(lastPop); }
  function flyCoins(fromEl, n) {
    if (!M(1) || !document.body.animate) return;
    var a = fromEl.getBoundingClientRect(), b = moneyPill.querySelector("svg").getBoundingClientRect();
    for (var k = 0; k < n; k++) {
      var c = document.createElement("div");
      c.className = "sf-flycoin";
      c.innerHTML = ART.coin();
      var x0 = a.left + a.width * (0.3 + 0.4 * k / Math.max(1, n - 1)) - 14, y0 = a.top + a.height * 0.2;
      c.style.left = x0 + "px";
      c.style.top = y0 + "px";
      document.body.appendChild(c);
      fx.push(c);
      var dx = b.left + b.width / 2 - 14 - x0, dy = b.top + b.height / 2 - 14 - y0;
      c.animate([{ transform: "translate(0, 0) scale(1)", opacity: 1 },
        { transform: "translate(" + dx * 0.4 + "px, " + (dy * 0.4 - 50) + "px) scale(1.2)", opacity: 1, offset: 0.4 },
        { transform: "translate(" + dx + "px, " + dy + "px) scale(0.7)", opacity: 0.9 }],
        { duration: 700, delay: k * 90, easing: "ease-in", fill: "forwards" });
      (function (node, ms) { setTimeout(function () { drop(node); }, ms); })(c, 700 + k * 90 + 30);
    }
  }
  function bump(el) {
    if (!M(1)) return;
    el.classList.remove("sf-bump");
    void el.offsetWidth;
    el.classList.add("sf-bump");
  }

  /* ====== the HUD, the board, the app this week ====== */
  function showMoney() {
    moneyNum.textContent = money(bank);
    moneyNum.classList.toggle("neg", bank < 0);
  }
  function addMoney(delta) {
    bank += delta;
    showMoney();
    bump(moneyPill);
  }
  function weeksIn() { return mode === "tutorial" ? TUT.length : WEEKS; }
  function renderWeek() {
    var practice = mode === "tutorial";
    weekLab.textContent = practice ? "PRACTICE" : "WEEK";
    weekPill.classList.toggle("practice", practice);
    weekNum.textContent = String(Math.min(over ? WEEKS : week, WEEKS));
    var pips = pipsEl.children, n = weeksIn();
    for (var k = 0; k < pips.length; k++) {
      var e = log[k];
      pips[k].hidden = k >= n;
      pips[k].className = e ? e.a : (k === week - 1 && !over ? "now" : "");
    }
    cols.forEach(function (c, k) { c.classList.toggle("today", !over && k === week - 1); });
    wnums.forEach(function (c, k) { c.classList.toggle("today", !over && k === week - 1); });
  }
  /* the board shows the app's state in weeks 1 to `upto` and the moves of the log */
  function renderBoard(upto) {
    var pts = "", html = "";
    for (var k = 0; k < upto && k < states.length && k < COLS; k++) {
      var lane = LANES.indexOf(states[k]);
      pts += (k * 10 + 5) + "," + (lane * 10 + 5) + " ";
      html += '<div class="sf-pt" data-col="' + (k + 1) + '" style="grid-column:' + (k + 2) + "; grid-row:" + (lane + 2) + '">' + stateHtml(states[k], { mini: true }) + "</div>";
    }
    poly.setAttribute("points", pts.trim());
    ptsEl.innerHTML = html;
    trades.forEach(function (t, k) { var e = log[k]; t.innerHTML = e ? tradeChip(e) : ""; });
  }
  function tradeChip(e) {
    return '<span class="sf-chip ' + e.a + '" title="' + e.a + '">' + ART.glyph(e.a) + "</span>" +
      (e.done ? '<span class="sf-chip-r' + (e.r > 0 ? " up" : "") + '">' + (e.r > 0 ? '<span class="sf-plus">+</span>' + signed(e.r).slice(1) : signed(e.r)) + "</span>" : "");
  }
  function renderNow(s) {
    holder.innerHTML = stateHtml(s, { word: true, cls: "sf-big" });
    saysEl.textContent = SAYS[s];
    nowEl.setAttribute("data-state", s);
  }
  function setMsg(text) { msgEl.textContent = text; }
  function setButtons() {
    R.ACTIONS.forEach(function (a) {
      actBtns[a].disabled = busy || over || (mode !== "play" && mode !== "tutorial") || (mode === "tutorial" && tutAct !== a);
    });
  }

  function resetBoard(first) {
    gen++;
    stopMotion();
    if (endCard) { endCard.close(); endCard = null; }
    states = [first];
    week = 1;
    bank = 0;
    busy = false;
    over = false;
    log = [];
    rocketEl.style.opacity = "";
    showMoney();
    renderBoard(1);
    renderNow(first);
    renderWeek();
    setMsg("");
    setButtons();
  }
  function pinnedSeed() {
    var s = K.param("seed");
    if (s != null && /^\d+$/.test(s)) return Number(s) >>> 0;
    if (K.flag("run")) return RUN_SEED;
    return (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
  }
  /* next week's state: the tutorial's script, or the rules on the game's luck */
  function nextState(s, a) {
    if (mode === "tutorial") return TUT_STATES[week];
    return R.next(s, a, R.luck(baseSeed, week));
  }

  /* ====== one week ====== */
  function onAct(a) {
    if (busy || over) return;
    if (mode === "tutorial") { if (a !== tutAct) return; }
    else if (mode !== "play") return;
    busy = true;
    setButtons();
    sfx("cursor");
    playWeek(a, gen);
  }

  function tell(e, last) {
    var after = last ? "" : (e.n === e.s ? " Still " + e.n + "." : " Now " + e.n + ".");
    if (e.a === "SHIP" && e.s === "STABLE") return "Shipped! " + signed(e.r) + "." + (last ? "" : e.n === "BUGGY" ? " But bugs slipped in: now BUGGY." : " Still STABLE.");
    if (e.a === "SHIP") return "Shipped with bugs: only " + signed(e.r) + "." + after;
    if (e.s === "STABLE") return "A week of polish: " + signed(e.r) + "." + after;
    return "A week of fixing: " + signed(e.r) + "." + (last ? "" : e.n === "STABLE" ? " STABLE again!" : " Some bugs are still there.");
  }

  async function playWeek(a, my) {
    var s = states[week - 1], r = R.reward(s, a);
    var e = { s: s, a: a, r: r, n: null, done: false };
    log.push(e);
    renderWeek();
    renderBoard(week);
    bump(trades[week - 1]);
    if (a === "SHIP") {
      sfx("ship");
      setMsg(s === "STABLE" ? "Launching new features..." : "Launching, bugs and all...");
      rocketEl.innerHTML = ART.rocket(true);
      /* up to the top of the studio, fading out on the way, so it is never seen cut off by the studio's edge */
      var rr = rocketEl.getBoundingClientRect(), fr = field.getBoundingClientRect(), up = Math.max(60, Math.round(rr.top - fr.top));
      await animate(rocketEl, [{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(4px)", opacity: 1, offset: 0.15 },
        { transform: "translateY(" + (-0.55 * up) + "px) rotate(2deg)", opacity: 1, offset: 0.6 }, { transform: "translateY(" + (-up) + "px) rotate(4deg)", opacity: 0 }], M(850), "cubic-bezier(.5,0,.8,.6)");
      if (my !== gen) return;
      rocketEl.style.opacity = "0";
    } else {
      sfx("fix");
      setMsg(s === "BUGGY" ? "Hunting bugs..." : "Polishing the app...");
      wrenchEl.classList.add("on");
      await animate(wrenchEl, [{ transform: "rotate(0deg)" }, { transform: "rotate(-35deg)" }, { transform: "rotate(25deg)" }, { transform: "rotate(-35deg)" }, { transform: "rotate(25deg)" }, { transform: "rotate(0deg)" }], M(800));
      if (my !== gen) return;
    }
    /* the week's money */
    e.done = true;
    renderBoard(week);
    popAbove(holder, signed(r), r > 0 ? "good" : null);
    addMoney(r);
    if (r > 0) { flyCoins(nowEl, r >= 100 ? 3 : 1); sfx("coin"); }
    await wait(D(650));
    if (my !== gen) return;
    /* next week's state lands on the board and in the window */
    var last = week >= weeksIn();
    e.n = nextState(s, a);
    if (!last || mode === "tutorial") {
      states.push(e.n);
      if (week < COLS) {
        renderBoard(week + 1);
        var pt = ptsEl.querySelector('.sf-pt[data-col="' + (week + 1) + '"]');
        if (pt) animate(pt, [{ transform: "translateY(-60%) scale(0.4)", opacity: 0 }, { transform: "translateY(8%) scale(1.12)", opacity: 1, offset: 0.7 }, { transform: "none", opacity: 1 }], M(420), "ease-out");
      }
      sfx(e.n === "BUGGY" ? "bug" : "tick");
      await animate(holder, [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], M(180), "ease-in");
      if (my !== gen) return;
      renderNow(e.n);
      await animate(holder, [{ transform: "scaleX(0)" }, { transform: "scaleX(1.08)", offset: 0.7 }, { transform: "scaleX(1)" }], M(240), "ease-out");
      if (my !== gen) return;
    }
    wrenchEl.classList.remove("on");
    setMsg(tell(e, last && mode !== "tutorial"));
    await wait(D(900));
    if (my !== gen) return;
    /* the rocket is back on its pad */
    rocketEl.innerHTML = ART.rocket(false);
    rocketEl.style.opacity = "";
    animate(rocketEl, [{ transform: "translateY(30px)", opacity: 0 }, { transform: "none", opacity: 1 }], M(300), "ease-out");
    week += 1;
    over = week > weeksIn();
    renderWeek();
    busy = false;
    setButtons();
    if (over && mode === "play") {
      mode = "end";
      stage.setAttribute("data-mode", "end");
      setButtons();
      await wait(D(400));
      if (my !== gen) return;
      showEnd();
    }
    if (weekWaiter) { var t = weekWaiter; weekWaiter = null; t(e); }
  }

  /* ====== the end of a game ====== */
  function teams() {
    return { alwaysShip: R.play(R.TEAMS.alwaysShip, baseSeed).money, alwaysFix: R.play(R.TEAMS.alwaysFix, baseSeed).money };
  }
  function showEnd() {
    var have = STARS.filter(function (t) { return bank >= t; }).length;
    var b = K.best(BEST_KEY, bank), o = teams();
    sfx(have > 0 ? "win" : "loss");
    if (window.Music && window.Music.setTrack) {
      try { window.Music.setTrack("end", { gap: 1.4 }); } catch (e) { /* no music */ }
    }
    endCard = K.endScreen(stage, {
      title: "RELEASE DONE!",
      big: money(bank),
      bigTone: bank < 0 ? "bad" : "good",
      line: "You made " + money(bank) + " in " + WEEKS + " weeks.",
      stars: { have: have, marks: STARS.map(money) },
      best: { text: "BEST: " + money(b.best), isNew: b.isNew },
      again: { label: "PLAY AGAIN", onClick: function () { startGame(); } },
      arcade: { label: "BACK TO THE ARCADE", href: "../index.html" }
    });
    var rows = [["YOU", bank, "you"], ["ALWAYS SHIP", o.alwaysShip, "as"], ["ALWAYS FIX", o.alwaysFix, "af"]];
    var top = Math.max(bank, o.alwaysShip, o.alwaysFix);
    var vs = document.createElement("div");
    vs.className = "sf-vs";
    vs.innerHTML = '<div class="sf-vs-cap">SAME WEEKS, OTHER TEAMS</div><div class="sf-vs-row">' + rows.map(function (r) {
      return '<div class="sf-vs-cell sf-vs-' + r[2] + (r[1] === top ? " win" : "") + '">' + (r[1] === top ? '<i class="sf-crown">' + ART.crown() + "</i>" : "") +
        '<span class="sf-vs-name">' + r[0] + '</span><b class="sf-vs-money">' + money(r[1]) + "</b></div>";
    }).join("") + "</div>";
    var line = endCard.el.querySelector(".k-end-line");
    line.parentNode.insertBefore(vs, line.nextSibling);
    var acts = endCard.el.querySelector(".k-end-actions"), same = document.createElement("button");
    same.type = "button";
    same.className = "k-btn k-btn-white sf-same";
    same.textContent = "SAME WEEKS AGAIN";
    same.addEventListener("click", function () { sfx("cursor"); startGame(baseSeed); });
    acts.insertBefore(same, acts.querySelector(".k-arcade"));
  }

  /* ====== the screens ====== */
  function closeCoach() {
    if (coach) { coach.close(); coach = null; }
    tutAct = null;
    weekWaiter = null;
  }
  function showTitle() {
    closeCoach();
    setMode("title");
    resetBoard(R.START);
    var b = parseFloat(K.store.get(BEST_KEY));
    bestEl.hidden = !isFinite(b);
    if (isFinite(b)) bestEl.textContent = "BEST: " + money(b);
    try { playBtn.focus({ preventScroll: true }); } catch (e) { /* nicety */ }
  }
  function startGame(seed) {
    closeCoach();
    setMode("play");
    baseSeed = seed != null ? seed >>> 0 : pinnedSeed();
    resetBoard(R.START);
    setMsg("Week 1 of " + WEEKS + ": SHIP or FIX?");
  }

  /* The tutorial: four practice weeks on the real screen, on outcomes the rules allow (each step has a weight above 0
     in rules.js's P), so it always shows the same weeks: a SHIP that stays STABLE, a SHIP that brings bugs, a SHIP
     while BUGGY, a FIX that works. */
  var TUT_STATES = ["STABLE", "STABLE", "BUGGY", "BUGGY", "STABLE"];
  var TUT_ACTS = ["SHIP", "SHIP", "SHIP", "FIX"];
  for (i = 0; i < TUT_ACTS.length; i++) {
    if (!(R.P[TUT_STATES[i] + "," + TUT_ACTS[i] + "," + TUT_STATES[i + 1]] > 0)) console.error("tutorial week the rules do not allow at " + i);
  }
  var TUT = [
    { k: 2, act: "SHIP", look: moneyPill, ask: "Tap SHIP: release new features and earn money.",
      tell: function (e) { return "A STABLE app sells well: " + signed(e.r) + "!"; } },
    { k: 3, act: "SHIP", look: nowEl, ask: "Tap SHIP again.",
      tell: function (e) { return signed(e.r) + ", but bugs slipped in: the app is BUGGY."; } },
    { k: 4, act: "SHIP", look: moneyPill, ask: "The app is BUGGY. Tap SHIP anyway.",
      tell: function (e) { return "A BUGGY app earns only " + signed(e.r) + ", and stays BUGGY."; } },
    { k: 5, act: "FIX", look: nowEl, ask: "Now tap FIX: spend the week on the bugs.",
      tell: function (e) { return "FIX earns " + signed(e.r) + ", but the app is STABLE again!"; } }
  ];

  function replayWeek(st) {
    var s = states[week - 1], r = R.reward(s, st.act);
    log.push({ s: s, a: st.act, r: r, n: TUT_STATES[week], done: true });
    states.push(TUT_STATES[week]);
    bank += r;
    week += 1;
  }

  async function runTutorial(first) {
    closeCoach();
    setMode("tutorial");
    resetBoard(TUT_STATES[0]);
    var my = gen;
    coach = K.coach({ root: stage, onSkip: finishTutorial, labels: { next: "NEXT", skip: "SKIP" } });
    var s = Math.max(1, Math.min(TUT_STEPS, first || 1)), r;
    TUT.forEach(function (st) { if (st.k < s) replayWeek(st); });
    showMoney();
    renderBoard(week);
    renderNow(states[week - 1]);
    renderWeek();
    setButtons();
    setMsg("Practice: nothing here counts.");
    if (s <= 1) {
      r = await coach.step({ target: nowEl, text: "This is your app this week. It is STABLE.",
        wait: "next", index: 1, count: TUT_STEPS, pad: 6 });
      if (r !== "next" || my !== gen) return;
    }
    for (var k = 0; k < TUT.length; k++) {
      var st = TUT[k];
      if (st.k < s) continue;
      tutAct = st.act;
      setButtons();
      var done = new Promise(function (res) { weekWaiter = res; });
      r = await coach.step({ target: actBtns[st.act], text: st.ask, wait: "tap", index: st.k, count: TUT_STEPS });
      if (r !== "tap" || my !== gen) return;
      var e = await done;
      if (my !== gen) return;
      tutAct = null;
      setButtons();
      r = await coach.step({ target: st.look, text: st.tell(e), wait: "next", index: st.k, count: TUT_STEPS, pointer: false });
      if (r !== "next" || my !== gen) return;
    }
    r = await coach.step({ target: null, text: "Ship, fix, and make as much money as you can!", wait: "next",
      next: "\u25B6 PLAY", index: TUT_STEPS, count: TUT_STEPS, skip: false });
    if (r !== "next" || my !== gen) return;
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

  /* keys: 1 or S presses SHIP, 2 or F presses FIX, the arrows pick one for Enter; M the SOUND button */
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
    if (key === "1" || key === "s") b = actBtns.SHIP;
    else if (key === "2" || key === "f") b = actBtns.FIX;
    if (b) { if (!b.disabled) { b.click(); e.preventDefault(); } return; }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      b = actBtns[e.key === "ArrowLeft" ? "SHIP" : "FIX"];
      if (b && !b.disabled) { b.focus(); e.preventDefault(); }
    }
  });

  /* &run presses SHIP through one game only: the loop ends with that game, so a PLAY AGAIN after it is never pressed for */
  function autoRun(g0) {
    if (g0 == null) g0 = gen;
    if (g0 !== gen || mode !== "play" || over) return;
    if (!actBtns.SHIP.disabled) actBtns.SHIP.click();
    setTimeout(function () { autoRun(g0); }, 120);
  }

  var scene = K.param("scene");
  if (scene === "1") runTutorial(parseInt(K.param("step"), 10) || 1);
  else if (scene === "2") {
    startGame();
    if (K.flag("run")) setTimeout(function () { autoRun(); }, 220);
  } else showTitle();

  window.ShipOrFix = {
    mode: function () { return mode; },
    week: function () { return week; },
    bank: function () { return bank; },
    over: function () { return over; },
    seed: function () { return baseSeed; },
    states: function () { return states.slice(); },
    log: function () { return log.map(function (e) { return { s: e.s, a: e.a, r: e.r, n: e.n }; }); },
    teams: teams,
    STARS: STARS,
    WEEKS: WEEKS,
    RUN_SEED: RUN_SEED
  };
})();
