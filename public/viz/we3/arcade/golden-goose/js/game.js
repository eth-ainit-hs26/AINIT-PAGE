/* game.js: GOLDEN GOOSE, the game (2026-12-10), a pure video game on the shared kit, built the way SHIP OR FIX
   (../ship-or-fix/) was. Four screens on one page: the title, the tutorial (scripted, on the real game screen, with
   the coach of ../kit/kit.js), the game (13 weeks; each week KEEP the goose for eggs or SELL her to the butcher) and
   the end card. The rules and the numbers are js/rules.js, the goose MDP of ../../04_mdps/source/notebook/cells.py:
   every number on screen comes from it, or from STARS (tools/stars.js).

   URL flags, in the hash:
     #scene=0   the title (the default)
     #scene=1   the tutorial;  &step=N  opens it at step N, 1 to 6, the earlier practice weeks already played
     #scene=2   a game at once, without the tutorial
     &seed=N    the game's luck (js/rules.js, luck(N, week)); PLAY AGAIN draws new luck unless &seed is given
     &run       with scene=2: seed RUN_SEED and KEEP every week, pressed to the end; no motion
     &instant   no motion and no pauses (the checks) */
(function () {
  "use strict";
  var R = window.Goose, K = window.Kit, ART = window.GGArt;

  var WEEKS = R.WEEKS;
  var STARS = [90, 110, 120];
  var RUN_SEED = 20261211;
  var BEST_KEY = "golden-goose.best";
  var TUT_KEY = "golden-goose.tutorial-done";
  var TUT_STEPS = 6;
  var LANES = ["GOOSE", "SOLD"];
  var COLS = WEEKS;
  var SAYS = { GOOSE: "She lays golden eggs", SOLD: "The goose is gone" };

  var INSTANT = K.flag("instant") || K.flag("run");
  var REDUCED = K.reduced();
  function D(ms) { return INSTANT ? 0 : (REDUCED ? Math.min(ms, 450) : ms); }
  function M(ms) { return INSTANT || REDUCED ? 0 : ms; }
  function money(n) { return (n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US"); }
  function signed(n) { return (n > 0 ? "+$" : n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US"); }
  function sfx(n) { if (window.SFX) window.SFX.play(n); }

  /* a state: the signboard card, and the word where asked */
  function stateHtml(s, opts) {
    var o = opts || {};
    return '<span class="gg-st gg-s-' + s + (o.cls ? " " + o.cls : "") + '" data-state="' + s + '">' +
      '<span class="gg-st-pic">' + ART.face(s, { mini: !!o.mini }) + "</span>" +
      (o.word ? '<span class="gg-st-word">' + s + "</span>" : "") + "</span>";
  }

  /* ====== the page ====== */
  var stage = document.getElementById("stage");
  var plot = "", w, i;
  for (w = 0; w < COLS; w++) {
    plot += '<div class="gg-col" data-col="' + (w + 1) + '" style="grid-column:' + (w + 2) + '"></div>';
    plot += '<div class="gg-trade" data-col="' + (w + 1) + '" style="grid-column:' + (w + 2) + '"></div>';
    plot += '<div class="gg-wnum" style="grid-column:' + (w + 2) + '">' + (w + 1) + "</div>";
  }
  LANES.forEach(function (s, k) {
    plot += '<div class="gg-lane gg-lane-' + s + '" style="grid-row:' + (k + 2) + '"></div>';
    plot += '<div class="gg-lab" style="grid-row:' + (k + 2) + '">' + stateHtml(s, { word: true, mini: true }) + "</div>";
  });
  plot += '<div class="gg-wcap">WEEK</div>';
  plot += '<svg class="gg-line" viewBox="0 0 ' + (COLS * 10) + ' 20" preserveAspectRatio="none" aria-hidden="true">' +
    '<polyline id="gg-poly" points="" fill="none"/></svg>';
  plot += '<div class="gg-pts" id="gg-pts"></div>';

  stage.innerHTML =
    '<section class="gg-hud" aria-label="Week and money">' +
      '<div class="gg-pill gg-week" id="gg-week">' + ART.calendar() +
        '<div class="gg-pill-col"><span class="gg-lab-s" id="gg-week-lab">WEEK</span>' +
        '<div class="gg-val"><span class="gg-num"><span id="gg-week-num">1</span> <span class="gg-of">/ ' + WEEKS + '</span></span>' +
        '<span class="gg-pips" id="gg-pips"></span></div></div></div>' +
      '<div class="gg-pill gg-money" id="gg-money">' + ART.coin() +
        '<div class="gg-pill-col"><span class="gg-lab-s">MONEY</span><span class="gg-num" id="gg-money-num">$0</span></div></div>' +
    '</section>' +
    '<section class="gg-field" id="gg-field" aria-label="The farm">' +
      '<div class="gg-window"><div class="gg-cloud c1">' + ART.cloud() + '</div><div class="gg-cloud c2">' + ART.cloud() + '</div>' +
        '<div class="gg-hills">' + ART.hills() + '</div></div>' +
      '<div class="gg-floor"></div>' +
      '<div class="gg-board" id="gg-board"><div class="gg-board-head">THE WEEKS</div>' +
        '<div class="gg-plot" id="gg-plot" style="grid-template-columns: auto repeat(' + COLS + ', minmax(0, 1fr))">' + plot + '</div></div>' +
      '<div class="gg-desk">' +
        '<div class="gg-now" id="gg-now"><span class="gg-cap">THIS WEEK</span>' +
          '<div class="gg-holder" id="gg-holder"></div>' +
          '<div class="gg-says" id="gg-says"></div>' +
        '</div>' +
        '<div class="gg-yard" id="gg-yard">' +
          '<div class="gg-prop gg-nestbox"><div class="gg-eggs" id="gg-eggs"></div><div class="gg-nest">' + ART.nest() + '</div></div>' +
          '<div class="gg-barn">' + ART.barn() + '</div>' +
          '<div class="gg-prop gg-cartbox" id="gg-cart">' + ART.cart() + '</div>' +
        '</div>' +
      '</div>' +
    '</section>' +
    '<div class="gg-msg" id="gg-msg" aria-live="polite"></div>' +
    '<section class="gg-acts" id="gg-acts" aria-label="Your move this week"></section>' +
    '<div class="gg-title" id="gg-title">' +
      '<h1 class="gg-logo"><span class="l1">GOLDEN</span><span class="l2">GOOSE</span></h1>' +
      '<div class="gg-ribbon">KEEP OR SELL</div>' +
      '<div class="gg-tagline">One goose, ' + WEEKS + ' weeks: keep her for golden eggs, or sell her to the butcher!</div>' +
      '<div class="gg-title-btns"><button type="button" class="k-btn k-btn-big gg-play">&#9654; PLAY</button>' +
      '<button type="button" class="k-btn k-btn-white k-btn-big gg-how">HOW TO PLAY</button></div>' +
      '<div class="gg-title-best" hidden></div>' +
    '</div>';

  function $(id) { return document.getElementById(id); }
  var field = $("gg-field"), plotEl = $("gg-plot"), poly = $("gg-poly"), ptsEl = $("gg-pts");
  var weekPill = $("gg-week"), weekLab = $("gg-week-lab"), weekNum = $("gg-week-num"), pipsEl = $("gg-pips");
  var moneyPill = $("gg-money"), moneyNum = $("gg-money-num");
  var nowEl = $("gg-now"), holder = $("gg-holder"), saysEl = $("gg-says");
  var eggsEl = $("gg-eggs"), cartEl = $("gg-cart");
  var msgEl = $("gg-msg"), actsEl = $("gg-acts"), titleEl = $("gg-title");
  var playBtn = titleEl.querySelector(".gg-play"), howBtn = titleEl.querySelector(".gg-how");
  var bestEl = titleEl.querySelector(".gg-title-best");
  var cols = [].slice.call(plotEl.querySelectorAll(".gg-col")), trades = [].slice.call(plotEl.querySelectorAll(".gg-trade"));
  var wnums = [].slice.call(plotEl.querySelectorAll(".gg-wnum"));

  var actBtns = {};
  [["KEEP", "She lays golden eggs"], ["SELL", "The butcher pays once"]].forEach(function (a, k) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "k-btn gg-act gg-act-" + a[0];
    b.setAttribute("data-act", a[0]);
    b.innerHTML = '<kbd aria-hidden="true">' + (k + 1) + '</kbd><span class="gg-ic">' + ART.glyph(a[0]) + "</span>" +
      '<span class="gg-act-name">' + a[0] + '</span><span class="gg-act-sub">' + a[1] + "</span>";
    b.addEventListener("click", function () { onAct(a[0]); });
    actsEl.appendChild(b);
    actBtns[a[0]] = b;
  });
  for (i = 0; i < WEEKS; i++) pipsEl.appendChild(document.createElement("i"));

  /* ====== the state of a game ====== */
  /* states[k] is the farm's state in week k + 1; log[k] the move of week k + 1: { s, a, r, n, done, auto } */
  var mode = "title", gen = 0, week = 1, bank = 0, busy = false, over = false, baseSeed = 0, states = [], log = [];
  var endCard = null, coach = null, tutAct = null, weekWaiter = null, lastEgg = null;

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
      c.className = "gg-flycoin";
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
    el.classList.remove("gg-bump");
    void el.offsetWidth;
    el.classList.add("gg-bump");
  }
  /* an egg settles into the nest: a golden egg, or a pale egg on a week with no egg */
  function layEgg(empty) {
    drop(lastEgg);
    var e = document.createElement("div");
    e.className = "gg-egg-drop" + (empty ? " empty" : "");
    e.innerHTML = ART.egg(empty);
    eggsEl.appendChild(e);
    fx.push(e);
    lastEgg = e;
    animate(e, [{ transform: "translateY(-120%) scale(0.5)", opacity: 0 },
      { transform: "translateY(8%) scale(1.1)", opacity: 1, offset: 0.7 }, { transform: "none", opacity: 1 }], M(420), "ease-out");
  }

  /* ====== the HUD, the board, the farm this week ====== */
  function showMoney() {
    moneyNum.textContent = money(bank);
    moneyNum.classList.toggle("neg", bank < 0);
  }
  function addMoney(delta) {
    bank += delta;
    showMoney();
    bump(moneyPill);
  }
  function weeksIn() { return mode === "tutorial" ? TUT_ACTS.length : WEEKS; }
  function renderWeek() {
    var practice = mode === "tutorial";
    weekLab.textContent = practice ? "PRACTICE" : "WEEK";
    weekPill.classList.toggle("practice", practice);
    weekNum.textContent = String(Math.min(over ? WEEKS : week, WEEKS));
    var pips = pipsEl.children, n = weeksIn();
    for (var k = 0; k < pips.length; k++) {
      var e = log[k];
      pips[k].hidden = k >= n;
      pips[k].className = e ? (e.auto ? "sold" : e.a) : (k === week - 1 && !over ? "now" : "");
    }
    cols.forEach(function (c, k) { c.classList.toggle("today", !over && k === week - 1); });
    wnums.forEach(function (c, k) { c.classList.toggle("today", !over && k === week - 1); });
  }
  /* the board shows the farm's state in weeks 1 to `upto` and the moves of the log */
  function renderBoard(upto) {
    var pts = "", html = "";
    for (var k = 0; k < upto && k < states.length && k < COLS; k++) {
      var lane = LANES.indexOf(states[k]);
      pts += (k * 10 + 5) + "," + (lane * 10 + 5) + " ";
      html += '<div class="gg-pt" data-col="' + (k + 1) + '" style="grid-column:' + (k + 2) + "; grid-row:" + (lane + 2) + '">' + stateHtml(states[k], { mini: true }) + "</div>";
    }
    poly.setAttribute("points", pts.trim());
    ptsEl.innerHTML = html;
    trades.forEach(function (t, k) { var e = log[k]; t.innerHTML = e ? tradeChip(e) : ""; });
  }
  function tradeChip(e) {
    if (e.auto) return '<span class="gg-chip auto" title="sold">' + ART.coin() + "</span>" +
      '<span class="gg-chip-r">' + signed(e.r) + "</span>";
    return '<span class="gg-chip ' + e.a + '" title="' + e.a + '">' + ART.glyph(e.a) + "</span>" +
      (e.done ? '<span class="gg-chip-r' + (e.r > 0 ? " up" : "") + '">' + (e.r > 0 ? '<span class="gg-plus">+</span>' + signed(e.r).slice(1) : signed(e.r)) + "</span>" : "");
  }
  function renderNow(s) {
    holder.innerHTML = stateHtml(s, { word: true, cls: "gg-big" });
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
    lastEgg = null;
    eggsEl.innerHTML = "";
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
  /* the week's outcome: the tutorial's script, or the rules on the game's luck */
  function outcome(s, a) {
    if (mode === "tutorial") return { next: TUT_STATES[week], reward: TUT_REWARDS[week - 1] };
    return R.transition(s, a, R.luck(baseSeed, week));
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
    if (e.a === "SELL") return "Sold! The butcher paid " + signed(e.r) + ". The goose is gone.";
    if (e.r > 0) return "A golden egg! " + signed(e.r) + "." + (last ? "" : " She stays.");
    return "No egg this week: " + signed(e.r) + "." + (last ? "" : " She stays.");
  }

  async function playWeek(a, my) {
    var s = states[week - 1], oc = outcome(s, a), r = oc.reward;
    var e = { s: s, a: a, r: r, n: null, done: false };
    log.push(e);
    renderWeek();
    renderBoard(week);
    bump(trades[week - 1]);
    if (a === "KEEP") {
      sfx("keep");
      setMsg("The goose settles on the nest...");
      await animate(holder, [{ transform: "translateY(0) scaleY(1)" }, { transform: "translateY(4px) scaleY(0.94)", offset: 0.5 }, { transform: "translateY(0) scaleY(1)" }], M(520));
      if (my !== gen) return;
      layEgg(r === 0);
      sfx(r > 0 ? "egg" : "noegg");
    } else {
      sfx("sell");
      setMsg("The butcher comes to the farm...");
      await animate(cartEl, [{ transform: "translateX(0)" }, { transform: "translateX(-10px)", offset: 0.4 }, { transform: "translateX(4px)", offset: 0.75 }, { transform: "translateX(0)" }], M(700));
      if (my !== gen) return;
    }
    /* the week's money */
    e.done = true;
    renderBoard(week);
    popAbove(holder, signed(r), r > 0 ? "good" : null);
    addMoney(r);
    if (r > 0) { flyCoins(a === "SELL" ? cartEl : eggsEl, r >= 50 ? 3 : 1); sfx("coin"); }
    await wait(D(650));
    if (my !== gen) return;
    /* next week's state lands on the board and in the window */
    var last = week >= weeksIn();
    e.n = oc.next;
    if (!last || mode === "tutorial") {
      states.push(e.n);
      if (week < COLS) {
        renderBoard(week + 1);
        var pt = ptsEl.querySelector('.gg-pt[data-col="' + (week + 1) + '"]');
        if (pt) animate(pt, [{ transform: "translateY(-60%) scale(0.4)", opacity: 0 }, { transform: "translateY(8%) scale(1.12)", opacity: 1, offset: 0.7 }, { transform: "none", opacity: 1 }], M(420), "ease-out");
      }
      sfx(e.n === "SOLD" ? "bye" : "tick");
      await animate(holder, [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], M(180), "ease-in");
      if (my !== gen) return;
      renderNow(e.n);
      await animate(holder, [{ transform: "scaleX(0)" }, { transform: "scaleX(1.08)", offset: 0.7 }, { transform: "scaleX(1)" }], M(240), "ease-out");
      if (my !== gen) return;
    }
    setMsg(tell(e, last && mode !== "tutorial"));
    await wait(D(900));
    if (my !== gen) return;
    week += 1;
    over = week > weeksIn();
    renderWeek();
    busy = false;
    setButtons();
    /* a sold goose: play out the rest of the quarter at once, then the end card */
    if (!over && mode === "play" && states[week - 1] === "SOLD") { finishSold(my); return; }
    if (over && mode === "play") { endGame(my); }
    if (weekWaiter) { var t = weekWaiter; weekWaiter = null; t(e); }
  }

  /* the goose is sold: the rest of the weeks are SOLD at $0, filled instantly and greyed */
  function finishSold(my) {
    while (week <= WEEKS) {
      var s = states[week - 1];
      log.push({ s: s, a: "KEEP", r: 0, n: "SOLD", done: true, auto: true });
      week += 1;
      if (states.length < COLS) states.push("SOLD");
    }
    over = true;
    renderBoard(COLS);
    renderWeek();
    setMsg("The goose is sold. The weeks run out at $0.");
    endGame(my);
  }
  async function endGame(my) {
    mode = "end";
    stage.setAttribute("data-mode", "end");
    setButtons();
    await wait(D(400));
    if (my !== gen) return;
    showEnd();
  }

  /* ====== the end of a game ====== */
  function teams() {
    return { keepAlways: R.play(R.TEAMS.keepAlways, baseSeed).money, sellNow: R.play(R.TEAMS.sellNow, baseSeed).money };
  }
  function showEnd() {
    var have = STARS.filter(function (t) { return bank >= t; }).length;
    var b = K.best(BEST_KEY, bank), o = teams();
    sfx(have > 0 ? "win" : "loss");
    if (window.Music && window.Music.setTrack) {
      try { window.Music.setTrack("end", { gap: 1.4 }); } catch (e) { /* no music */ }
    }
    endCard = K.endScreen(stage, {
      title: "THE QUARTER IS DONE!",
      big: money(bank),
      bigTone: bank < 0 ? "bad" : "good",
      line: "You made " + money(bank) + " in " + WEEKS + " weeks.",
      stars: { have: have, marks: STARS.map(money) },
      best: { text: "BEST: " + money(b.best), isNew: b.isNew },
      again: { label: "PLAY AGAIN", onClick: function () { startGame(); } },
      arcade: { label: "BACK TO THE ARCADE", href: "../index.html" }
    });
    var rows = [["YOU", bank, "you"], ["KEEP ALWAYS", o.keepAlways, "ka"], ["SELL NOW", o.sellNow, "sn"]];
    var top = Math.max(bank, o.keepAlways, o.sellNow);
    var vs = document.createElement("div");
    vs.className = "gg-vs";
    vs.innerHTML = '<div class="gg-vs-cap">SAME WEEKS, OTHER TEAMS</div><div class="gg-vs-row">' + rows.map(function (r) {
      return '<div class="gg-vs-cell gg-vs-' + r[2] + (r[1] === top ? " win" : "") + '">' + (r[1] === top ? '<i class="gg-crown">' + ART.crown() + "</i>" : "") +
        '<span class="gg-vs-name">' + r[0] + '</span><b class="gg-vs-money">' + money(r[1]) + "</b></div>";
    }).join("") + "</div>";
    var line = endCard.el.querySelector(".k-end-line");
    line.parentNode.insertBefore(vs, line.nextSibling);
    var acts = endCard.el.querySelector(".k-end-actions"), same = document.createElement("button");
    same.type = "button";
    same.className = "k-btn k-btn-white gg-same";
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
    setMsg("Week 1 of " + WEEKS + ": KEEP or SELL?");
  }

  /* The tutorial: four practice weeks on the real screen. KEEP brings a golden egg, then no egg, then an egg again, and
     SELL ends it at the butcher's $50. The practice is scripted, so it always shows the same weeks. */
  var TUT_STATES = ["GOOSE", "GOOSE", "GOOSE", "GOOSE", "SOLD"];
  var TUT_ACTS = ["KEEP", "KEEP", "KEEP", "SELL"];
  var TUT_REWARDS = [10, 0, 10, 50];
  var TUT = [
    { k: 2, act: "KEEP", look: moneyPill, ask: "Tap KEEP: let the goose lay.",
      tell: function (e) { return "A golden egg! " + signed(e.r) + "."; } },
    { k: 3, act: "KEEP", look: nowEl, ask: "Tap KEEP again.",
      tell: function (e) { return "No egg this week: " + signed(e.r) + ". She stays."; } },
    { k: 4, act: "KEEP", look: moneyPill, ask: "Keep her once more.",
      tell: function (e) { return "Another golden egg: " + signed(e.r) + "!"; } },
    { k: 5, act: "SELL", look: nowEl, ask: "Now tap SELL: the butcher buys her.",
      tell: function (e) { return "The butcher pays " + signed(e.r) + ". She is SOLD."; } }
  ];

  function replayWeek(st) {
    var r = TUT_REWARDS[week - 1];
    log.push({ s: states[week - 1], a: st.act, r: r, n: TUT_STATES[week], done: true });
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
      r = await coach.step({ target: nowEl, text: "This is your goose. She lays golden eggs.",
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
    r = await coach.step({ target: null, text: "Keep her for eggs, or sell her once. Earn the most!", wait: "next",
      next: "▶ PLAY", index: TUT_STEPS, count: TUT_STEPS, skip: false });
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

  /* keys: 1 or K presses KEEP, 2 or S presses SELL, the arrows pick one for Enter; M the SOUND button */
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
    if (key === "1" || key === "k") b = actBtns.KEEP;
    else if (key === "2" || key === "s") b = actBtns.SELL;
    if (b) { if (!b.disabled) { b.click(); e.preventDefault(); } return; }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      b = actBtns[e.key === "ArrowLeft" ? "KEEP" : "SELL"];
      if (b && !b.disabled) { b.focus(); e.preventDefault(); }
    }
  });

  /* &run presses KEEP through one game only: the loop ends with that game, so a PLAY AGAIN after it is never pressed for */
  function autoRun(g0) {
    if (g0 == null) g0 = gen;
    if (g0 !== gen || mode !== "play" || over) return;
    if (!actBtns.KEEP.disabled) actBtns.KEEP.click();
    setTimeout(function () { autoRun(g0); }, 120);
  }

  var scene = K.param("scene");
  if (scene === "1") runTutorial(parseInt(K.param("step"), 10) || 1);
  else if (scene === "2") {
    startGame();
    if (K.flag("run")) setTimeout(function () { autoRun(); }, 220);
  } else showTitle();

  window.GoldenGoose = {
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
