/* game.js: WAVERING CUSTOMER, the game (../REDESIGN.md's rules: a pure video game, no theory). Four screens on one
   page: the title, the tutorial (scripted, on the real game screen, with the coach of ../kit/kit.js), the game (13
   weeks; each week FULL PRICE or a DISCOUNT) and the end card. The rules and the numbers are js/rules.js, the MDP of
   ../../04_mdps/source/notebook/cells.py (customer_transition): every number on screen comes from it, or from STARS
   (tools/stars.js).

   URL flags, in the hash:
     #scene=0   the title (the default)
     #scene=1   the tutorial;  &step=N  opens it at step N, 1 to 6, the earlier practice weeks already played
     #scene=2   a game at once, without the tutorial
     &seed=N    the game's luck (js/rules.js, luck(N, week)); PLAY AGAIN draws new luck unless &seed is given
     &run       with scene=2: seed RUN_SEED and FULL PRICE every week, pressed to the end; no motion
     &instant   no motion and no pauses (the checks) */
(function () {
  "use strict";
  var R = window.Waver, K = window.Kit, ART = window.WCArt;

  var WEEKS = R.WEEKS;
  var STARS = [118, 121, 127];
  var RUN_SEED = 20261211;
  var BEST_KEY = "wavering-customer.best";
  var TUT_KEY = "wavering-customer.tutorial-done";
  var TUT_STEPS = 6;
  var LANES = ["LOYAL", "WAVERING", "GONE"];
  var COLS = WEEKS;
  var SAYS = { LOYAL: "Glad to pay full price", WAVERING: "Thinking of leaving...", GONE: "Gone for good" };

  var INSTANT = K.flag("instant") || K.flag("run");
  var REDUCED = K.reduced();
  function D(ms) { return INSTANT ? 0 : (REDUCED ? Math.min(ms, 450) : ms); }
  function M(ms) { return INSTANT || REDUCED ? 0 : ms; }
  function money(n) { return (n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US"); }
  function signed(n) { return (n > 0 ? "+$" : n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US"); }
  function sfx(n) { if (window.SFX) window.SFX.play(n); }

  /* a state: the customer card, and the word where asked */
  function stateHtml(s, opts) {
    var o = opts || {};
    return '<span class="wc-st wc-s-' + s + (o.cls ? " " + o.cls : "") + '" data-state="' + s + '">' +
      '<span class="wc-st-pic">' + ART.face(s, { mini: !!o.mini }) + "</span>" +
      (o.word ? '<span class="wc-st-word">' + s + "</span>" : "") + "</span>";
  }

  /* ====== the page ====== */
  var stage = document.getElementById("stage");
  var plot = "", w, i;
  for (w = 0; w < COLS; w++) {
    plot += '<div class="wc-col" data-col="' + (w + 1) + '" style="grid-column:' + (w + 2) + '"></div>';
    plot += '<div class="wc-trade" data-col="' + (w + 1) + '" style="grid-column:' + (w + 2) + '"></div>';
    plot += '<div class="wc-wnum" style="grid-column:' + (w + 2) + '">' + (w + 1) + "</div>";
  }
  LANES.forEach(function (s, k) {
    plot += '<div class="wc-lane wc-lane-' + s + '" style="grid-row:' + (k + 2) + '"></div>';
    plot += '<div class="wc-lab" style="grid-row:' + (k + 2) + '">' + stateHtml(s, { word: true, mini: true }) + "</div>";
  });
  plot += '<div class="wc-wcap">WEEK</div>';
  plot += '<svg class="wc-line" viewBox="0 0 ' + (COLS * 10) + ' 30" preserveAspectRatio="none" aria-hidden="true">' +
    '<polyline id="wc-poly" points="" fill="none"/></svg>';
  plot += '<div class="wc-pts" id="wc-pts"></div>';

  stage.innerHTML =
    '<section class="wc-hud" aria-label="Week and money">' +
      '<div class="wc-pill wc-week" id="wc-week">' + ART.calendar() +
        '<div class="wc-pill-col"><span class="wc-lab-s" id="wc-week-lab">WEEK</span>' +
        '<div class="wc-val"><span class="wc-num"><span id="wc-week-num">1</span> <span class="wc-of">/ ' + WEEKS + '</span></span>' +
        '<span class="wc-pips" id="wc-pips"></span></div></div></div>' +
      '<div class="wc-pill wc-money" id="wc-money">' + ART.coin() +
        '<div class="wc-pill-col"><span class="wc-lab-s">MONEY</span><span class="wc-num" id="wc-money-num">$0</span></div></div>' +
    '</section>' +
    '<section class="wc-field" id="wc-field" aria-label="The shop">' +
      '<div class="wc-window"><div class="wc-cloud c1">' + ART.cloud() + '</div><div class="wc-cloud c2">' + ART.cloud() + '</div>' +
        '<div class="wc-shelves">' + ART.shelves() + '</div></div>' +
      '<div class="wc-floor"></div>' +
      '<div class="wc-board" id="wc-board"><div class="wc-board-head">THE WEEKS</div>' +
        '<div class="wc-plot" id="wc-plot" style="grid-template-columns: auto repeat(' + COLS + ', minmax(0, 1fr))">' + plot + '</div></div>' +
      '<div class="wc-desk">' +
        '<div class="wc-now" id="wc-now"><span class="wc-cap">THIS WEEK</span>' +
          '<div class="wc-holder" id="wc-holder"></div>' +
          '<div class="wc-says" id="wc-says"></div>' +
        '</div>' +
        '<div class="wc-shop" id="wc-shop">' +
          '<div class="wc-counter"></div>' +
          '<div class="wc-reg" id="wc-reg">' + ART.register() + '</div>' +
          '<div class="wc-coup" id="wc-coup">' + ART.coupon() + '</div>' +
        '</div>' +
      '</div>' +
    '</section>' +
    '<div class="wc-msg" id="wc-msg" aria-live="polite"></div>' +
    '<section class="wc-acts" id="wc-acts" aria-label="Your move this week"></section>' +
    '<div class="wc-title" id="wc-title">' +
      '<h1 class="wc-logo"><span class="l1">WAVERING</span><span class="l2">CUSTOMER</span></h1>' +
      '<div class="wc-ribbon">KEEP THE CUSTOMER</div>' +
      '<div class="wc-tagline">' + WEEKS + ' weeks, one customer: charge full price for more money, or give a discount to keep them close!</div>' +
      '<div class="wc-title-btns"><button type="button" class="k-btn k-btn-big wc-play">&#9654; PLAY</button>' +
      '<button type="button" class="k-btn k-btn-white k-btn-big wc-how">HOW TO PLAY</button></div>' +
      '<div class="wc-title-best" hidden></div>' +
    '</div>';

  function $(id) { return document.getElementById(id); }
  var field = $("wc-field"), plotEl = $("wc-plot"), poly = $("wc-poly"), ptsEl = $("wc-pts");
  var weekPill = $("wc-week"), weekLab = $("wc-week-lab"), weekNum = $("wc-week-num"), pipsEl = $("wc-pips");
  var moneyPill = $("wc-money"), moneyNum = $("wc-money-num");
  var nowEl = $("wc-now"), holder = $("wc-holder"), saysEl = $("wc-says");
  var regEl = $("wc-reg"), coupEl = $("wc-coup");
  var msgEl = $("wc-msg"), actsEl = $("wc-acts"), titleEl = $("wc-title");
  var playBtn = titleEl.querySelector(".wc-play"), howBtn = titleEl.querySelector(".wc-how");
  var bestEl = titleEl.querySelector(".wc-title-best");
  var cols = [].slice.call(plotEl.querySelectorAll(".wc-col")), trades = [].slice.call(plotEl.querySelectorAll(".wc-trade"));
  var wnums = [].slice.call(plotEl.querySelectorAll(".wc-wnum"));

  var actBtns = {};
  [["FULL_PRICE", "FULL PRICE", "Earn $10, they may waver"], ["DISCOUNT", "DISCOUNT", "Earn $7, win them back"]].forEach(function (a, k) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "k-btn wc-act wc-act-" + a[0];
    b.setAttribute("data-act", a[0]);
    b.innerHTML = '<kbd aria-hidden="true">' + (k + 1) + '</kbd><span class="wc-ic">' + ART.glyph(a[0]) + "</span>" +
      '<span class="wc-act-name">' + a[1] + '</span><span class="wc-act-sub">' + a[2] + "</span>";
    b.addEventListener("click", function () { onAct(a[0]); });
    actsEl.appendChild(b);
    actBtns[a[0]] = b;
  });
  for (i = 0; i < WEEKS; i++) pipsEl.appendChild(document.createElement("i"));

  /* ====== the state of a game ====== */
  /* states[k] is the customer's state in week k + 1; log[k] the move of week k + 1: { s, a, r, n, done, idle } */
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
      c.className = "wc-flycoin";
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
    el.classList.remove("wc-bump");
    void el.offsetWidth;
    el.classList.add("wc-bump");
  }

  /* ====== the HUD, the board, the customer this week ====== */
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
      pips[k].className = e ? e.a + (e.idle ? " idle" : "") : (k === week - 1 && !over ? "now" : "");
    }
    cols.forEach(function (c, k) { c.classList.toggle("today", !over && k === week - 1); });
    wnums.forEach(function (c, k) { c.classList.toggle("today", !over && k === week - 1); });
  }
  /* the board shows the customer's state in weeks 1 to `upto` and the moves of the log */
  function renderBoard(upto) {
    var pts = "", html = "";
    for (var k = 0; k < upto && k < states.length && k < COLS; k++) {
      var lane = LANES.indexOf(states[k]);
      pts += (k * 10 + 5) + "," + (lane * 10 + 5) + " ";
      html += '<div class="wc-pt" data-col="' + (k + 1) + '" style="grid-column:' + (k + 2) + "; grid-row:" + (lane + 2) + '">' + stateHtml(states[k], { mini: true }) + "</div>";
    }
    poly.setAttribute("points", pts.trim());
    ptsEl.innerHTML = html;
    trades.forEach(function (t, k) { var e = log[k]; t.innerHTML = e ? tradeChip(e) : ""; });
  }
  function tradeChip(e) {
    return '<span class="wc-chip ' + e.a + (e.idle ? " idle" : "") + '" title="' + e.a + '">' + ART.glyph(e.a) + "</span>" +
      (e.done ? '<span class="wc-chip-r' + (e.r > 0 ? " up" : "") + '">' + (e.r > 0 ? '<span class="wc-plus">+</span>' + signed(e.r).slice(1) : signed(e.r)) + "</span>" : "");
  }
  function renderNow(s) {
    holder.innerHTML = stateHtml(s, { word: true, cls: "wc-big" });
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
    if (e.a === "FULL_PRICE") {
      if (e.s === "LOYAL") return "Full price: " + signed(e.r) + "." + (last ? "" : e.n === "WAVERING" ? " Now they are WAVERING." : " Still LOYAL.");
      return "Full price: " + signed(e.r) + "." + (last ? "" : e.n === "GONE" ? " But the customer walked out." : " Still WAVERING.");
    }
    if (e.s === "WAVERING") return "A discount: " + signed(e.r) + "." + (last ? "" : " They are LOYAL again!");
    return "A discount: " + signed(e.r) + "." + (last ? "" : " Still LOYAL.");
  }

  async function playWeek(a, my) {
    var s = states[week - 1], r = R.reward(s, a);
    var e = { s: s, a: a, r: r, n: null, done: false };
    log.push(e);
    renderWeek();
    renderBoard(week);
    bump(trades[week - 1]);
    if (a === "FULL_PRICE") {
      sfx("full");
      setMsg("Charging the full price...");
      regEl.classList.add("on");
      await animate(regEl, [{ transform: "translateY(0) rotate(0deg)" }, { transform: "translateY(-7px) rotate(-3deg)", offset: 0.35 },
        { transform: "translateY(2px) rotate(1deg)", offset: 0.7 }, { transform: "translateY(0) rotate(0deg)" }], M(520));
      if (my !== gen) return;
    } else {
      sfx("disc");
      setMsg("Handing over a discount...");
      coupEl.classList.add("on");
      await animate(coupEl, [{ transform: "translateY(-34px) rotate(-14deg)", opacity: 0.2 }, { transform: "translateY(4px) rotate(3deg)", opacity: 1, offset: 0.7 },
        { transform: "translateY(0) rotate(0deg)", opacity: 1 }], M(480), "ease-out");
      if (my !== gen) return;
    }
    /* the week's money */
    e.done = true;
    renderBoard(week);
    popAbove(holder, signed(r), r > 0 ? "good" : null);
    addMoney(r);
    if (r > 0) { flyCoins(nowEl, r >= 10 ? 2 : 1); sfx("coin"); }
    await wait(D(650));
    if (my !== gen) return;
    /* next week's state lands on the board and in the card */
    var last = week >= weeksIn();
    e.n = nextState(s, a);
    if (!last || mode === "tutorial") {
      states.push(e.n);
      if (week < COLS) {
        renderBoard(week + 1);
        var pt = ptsEl.querySelector('.wc-pt[data-col="' + (week + 1) + '"]');
        if (pt) animate(pt, [{ transform: "translateY(-60%) scale(0.4)", opacity: 0 }, { transform: "translateY(8%) scale(1.12)", opacity: 1, offset: 0.7 }, { transform: "none", opacity: 1 }], M(420), "ease-out");
      }
      sfx(e.n === "GONE" ? "gone" : "stay");
      await animate(holder, [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], M(180), "ease-in");
      if (my !== gen) return;
      renderNow(e.n);
      await animate(holder, [{ transform: "scaleX(0)" }, { transform: "scaleX(1.08)", offset: 0.7 }, { transform: "scaleX(1)" }], M(240), "ease-out");
      if (my !== gen) return;
    }
    regEl.classList.remove("on");
    coupEl.classList.remove("on");
    setMsg(tell(e, last && mode !== "tutorial"));
    await wait(D(900));
    if (my !== gen) return;
    week += 1;
    over = week > weeksIn();
    renderWeek();
    /* the customer has left: play out the rest of the quarter at $0, then end */
    if (mode === "play" && !over && states[week - 1] === "GONE") {
      await goneRest(my);
      if (my !== gen) return;
    }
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

  /* the remaining weeks after the customer is GONE: $0 each, greyed, played instantly */
  async function goneRest(my) {
    setMsg("The customer is gone. The rest of the quarter earns nothing.");
    await wait(D(650));
    if (my !== gen) return;
    while (week <= weeksIn()) {
      var s = states[week - 1], a = "FULL_PRICE", t = R.transition(s, a, R.luck(baseSeed, week));
      log.push({ s: s, a: a, r: t.reward, n: t.next, done: true, idle: true });
      if (week < weeksIn()) states.push(t.next);
      week += 1;
      renderBoard(Math.min(week, COLS));
      renderWeek();
      await wait(D(90));
      if (my !== gen) return;
    }
    over = true;
    renderWeek();
  }

  /* ====== the end of a game ====== */
  function teams() {
    return { alwaysFull: R.play(R.TEAMS.alwaysFull, baseSeed).money, alwaysDiscount: R.play(R.TEAMS.alwaysDiscount, baseSeed).money };
  }
  function showEnd() {
    var have = STARS.filter(function (t) { return bank >= t; }).length;
    var b = K.best(BEST_KEY, bank), o = teams();
    sfx(have > 0 ? "win" : "loss");
    if (window.Music && window.Music.setTrack) {
      try { window.Music.setTrack("end", { gap: 1.4 }); } catch (e) { /* no music */ }
    }
    var gone = states.indexOf("GONE") >= 0;
    endCard = K.endScreen(stage, {
      title: "QUARTER DONE!",
      big: money(bank),
      bigTone: bank < 0 ? "bad" : "good",
      line: gone ? "You made " + money(bank) + ". The customer left before the quarter was out." : "You kept the customer and made " + money(bank) + " in " + WEEKS + " weeks.",
      stars: { have: have, marks: STARS.map(money) },
      best: { text: "BEST: " + money(b.best), isNew: b.isNew },
      again: { label: "PLAY AGAIN", onClick: function () { startGame(); } },
      arcade: { label: "BACK TO THE ARCADE", href: "../index.html" }
    });
    var rows = [["YOU", bank, "you"], ["ALWAYS FULL PRICE", o.alwaysFull, "af"], ["ALWAYS DISCOUNT", o.alwaysDiscount, "ad"]];
    var top = Math.max(bank, o.alwaysFull, o.alwaysDiscount);
    var vs = document.createElement("div");
    vs.className = "wc-vs";
    vs.innerHTML = '<div class="wc-vs-cap">SAME WEEKS, OTHER TEAMS</div><div class="wc-vs-row">' + rows.map(function (r) {
      return '<div class="wc-vs-cell wc-vs-' + r[2] + (r[1] === top ? " win" : "") + '">' + (r[1] === top ? '<i class="wc-crown">' + ART.crown() + "</i>" : "") +
        '<span class="wc-vs-name">' + r[0] + '</span><b class="wc-vs-money">' + money(r[1]) + "</b></div>";
    }).join("") + "</div>";
    var line = endCard.el.querySelector(".k-end-line");
    line.parentNode.insertBefore(vs, line.nextSibling);
    var acts = endCard.el.querySelector(".k-end-actions"), same = document.createElement("button");
    same.type = "button";
    same.className = "k-btn k-btn-white wc-same";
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
    setMsg("Week 1 of " + WEEKS + ": full price or a discount?");
  }

  /* The tutorial: four practice weeks on the real screen, on outcomes the rules allow (each step has a weight above 0
     in rules.js's P), so it always shows the same weeks: a FULL PRICE that keeps the customer LOYAL, a FULL PRICE that
     makes them waver, a FULL PRICE that keeps them wavering (the risk), a DISCOUNT that wins them back. */
  var TUT_STATES = ["LOYAL", "LOYAL", "WAVERING", "WAVERING", "LOYAL"];
  var TUT_ACTS = ["FULL_PRICE", "FULL_PRICE", "FULL_PRICE", "DISCOUNT"];
  for (i = 0; i < TUT_ACTS.length; i++) {
    if (!(R.P[TUT_STATES[i] + "," + TUT_ACTS[i] + "," + TUT_STATES[i + 1]] > 0)) console.error("tutorial week the rules do not allow at " + i);
  }
  var TUT = [
    { k: 2, act: "FULL_PRICE", look: moneyPill, ask: "Tap FULL PRICE: charge the full price, earn $10.",
      tell: function (e) { return "A LOYAL customer pays up: " + signed(e.r) + "!"; } },
    { k: 3, act: "FULL_PRICE", look: nowEl, ask: "Tap FULL PRICE again.",
      tell: function (e) { return signed(e.r) + ", but now the customer is WAVERING."; } },
    { k: 4, act: "FULL_PRICE", look: nowEl, ask: "They are WAVERING. Tap FULL PRICE once more.",
      tell: function (e) { return signed(e.r) + ". A WAVERING customer might walk out!"; } },
    { k: 5, act: "DISCOUNT", look: nowEl, ask: "Now tap DISCOUNT: win them back for $7.",
      tell: function (e) { return "A discount earns " + signed(e.r) + ", and they are LOYAL again!"; } }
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
      r = await coach.step({ target: nowEl, text: "Meet your customer. Right now they are LOYAL.",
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
    r = await coach.step({ target: null, text: "Keep your customer and earn all you can!", wait: "next",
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

  /* keys: 1 or F presses FULL PRICE, 2 or D presses DISCOUNT, the arrows pick one for Enter; M the SOUND button */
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
    if (key === "1" || key === "f") b = actBtns.FULL_PRICE;
    else if (key === "2" || key === "d") b = actBtns.DISCOUNT;
    if (b) { if (!b.disabled) { b.click(); e.preventDefault(); } return; }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      b = actBtns[e.key === "ArrowLeft" ? "FULL_PRICE" : "DISCOUNT"];
      if (b && !b.disabled) { b.focus(); e.preventDefault(); }
    }
  });

  /* &run presses FULL PRICE through one game only: the loop ends with that game, so a PLAY AGAIN after it is never pressed for */
  function autoRun(g0) {
    if (g0 == null) g0 = gen;
    if (g0 !== gen || mode !== "play" || over) return;
    if (!actBtns.FULL_PRICE.disabled) actBtns.FULL_PRICE.click();
    setTimeout(function () { autoRun(g0); }, 120);
  }

  var scene = K.param("scene");
  if (scene === "1") runTutorial(parseInt(K.param("step"), 10) || 1);
  else if (scene === "2") {
    startGame();
    if (K.flag("run")) setTimeout(function () { autoRun(); }, 220);
  } else showTitle();

  window.WaveringCustomer = {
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
