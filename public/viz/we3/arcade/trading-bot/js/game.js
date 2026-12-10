/* game.js: the TRADING BOT, the game (2026-12-10, REQUESTS.md 20.7, ../REDESIGN.md's rules). Four screens on one
   page: the title, the tutorial (scripted, on the real game screen, with the coach of ../kit/kit.js), the game (8
   days; each day BUY one share, sold the next day, or WAIT) and the end card. The rules and the numbers are
   js/market.js, the live coding's MDP: every number on screen comes from it, or from STARS (tools/stars.js).

   URL flags, in the hash:
     #scene=0   the title (the default)
     #scene=1   the tutorial;  &step=N  opens it at step N, 1 to 6, the earlier practice days already played
     #scene=2   a game at once, without the tutorial
     &seed=N    the game's prices (js/market.js, pathFor(N)); PLAY AGAIN draws new ones unless &seed is given
     &run       with scene=2: seed RUN_SEED and BUY on every day, pressed to the end; no motion
     &instant   no motion and no pauses (the checks) */
(function () {
  "use strict";
  var MK = window.Market, K = window.Kit, ART = window.TBArt;

  var DAYS = MK.DAYS;
  var STARS = [100, 150, 200];
  var RUN_SEED = 20261211;
  var BEST_KEY = "trading-bot.best";
  var TUT_KEY = "trading-bot.tutorial-done";
  var TUT_STEPS = 6;
  var LANES = ["HIGH", "MEDIUM", "LOW"];
  var COLS = DAYS + 2; /* day 0 (yesterday of day 1) to day 9 (the last sale) */

  var INSTANT = K.flag("instant") || K.flag("run");
  var REDUCED = K.reduced();
  function D(ms) { return INSTANT ? 0 : (REDUCED ? Math.min(ms, 450) : ms); }
  function M(ms) { return INSTANT || REDUCED ? 0 : ms; }
  function money(n) { return (n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US"); }
  function signed(n) { return (n > 0 ? "+$" : n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US"); }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }
  function usd(p) { return money(MK.DOLLARS[p]); }
  function sfx(n) { if (window.SFX) window.SFX.play(n); }

  /* a price tile: the shape, and the word and the dollars where asked */
  function tileHtml(p, opts) {
    var o = opts || {};
    return '<span class="tb-tile tb-p-' + p + (o.cls ? " " + o.cls : "") + '" data-price="' + p + '">' +
      '<span class="tb-tile-pic">' + ART.tile(p) + "</span>" +
      (o.word ? '<span class="tb-tile-word">' + p + "</span>" : "") +
      (o.usd ? '<span class="tb-tile-usd">' + usd(p) + "</span>" : "") + "</span>";
  }

  /* ====== the page ====== */
  var stage = document.getElementById("stage");
  var plot = "", d, i;
  for (d = 0; d < COLS; d++) {
    plot += '<div class="tb-col" data-col="' + d + '" style="grid-column:' + (d + 2) + '"></div>';
    plot += '<div class="tb-trade" data-col="' + d + '" style="grid-column:' + (d + 2) + '"></div>';
    plot += '<div class="tb-dnum" style="grid-column:' + (d + 2) + '">' + (d >= 1 && d <= DAYS ? d : "") + "</div>";
  }
  LANES.forEach(function (p, k) {
    plot += '<div class="tb-lane tb-lane-' + p + '" style="grid-row:' + (k + 2) + '"></div>';
    plot += '<div class="tb-lab" style="grid-row:' + (k + 2) + '">' + tileHtml(p, { word: true, usd: true }) + "</div>";
  });
  plot += '<div class="tb-dcap">DAY</div>';
  plot += '<svg class="tb-line" viewBox="0 0 ' + (COLS * 10) + ' 30" preserveAspectRatio="none" aria-hidden="true">' +
    '<polyline id="tb-poly" points="" fill="none"/></svg>';
  plot += '<div class="tb-pts" id="tb-pts"></div>';

  stage.innerHTML =
    '<section class="tb-hud" aria-label="Day and money">' +
      '<div class="tb-pill tb-day" id="tb-day">' + ART.calendar() +
        '<div class="tb-pill-col"><span class="tb-lab-s" id="tb-day-lab">DAY</span>' +
        '<div class="tb-val"><span class="tb-num"><span id="tb-day-num">1</span> <span class="tb-of">/ ' + DAYS + '</span></span>' +
        '<span class="tb-pips" id="tb-pips"></span></div></div></div>' +
      '<div class="tb-pill tb-money" id="tb-money">' + ART.coin() +
        '<div class="tb-pill-col"><span class="tb-lab-s">MONEY</span><span class="tb-num" id="tb-money-num">$0</span></div></div>' +
    '</section>' +
    '<section class="tb-field" id="tb-field" aria-label="The trading room">' +
      '<div class="tb-window"><div class="tb-cloud c1">' + ART.cloud() + '</div><div class="tb-cloud c2">' + ART.cloud() + '</div>' +
        '<div class="tb-city">' + ART.city() + '</div></div>' +
      '<div class="tb-floor"></div>' +
      '<div class="tb-board" id="tb-board"><div class="tb-board-head">PRICE BOARD</div>' +
        '<div class="tb-plot" id="tb-plot" style="grid-template-columns: auto repeat(' + COLS + ', minmax(0, 1fr))">' + plot + '</div></div>' +
      '<div class="tb-desk">' +
        '<div class="tb-pair" id="tb-pair">' +
          '<div class="tb-slot"><span class="tb-cap">YESTERDAY</span><div class="tb-holder" id="tb-yh"></div></div>' +
          '<div class="tb-arrow" aria-hidden="true"><svg viewBox="0 0 30 20"><path d="M3 10 H24 M17 3 L25 10 L17 17" fill="none" stroke="#22314D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
          '<div class="tb-slot tb-slot-today"><span class="tb-cap">TODAY</span><div class="tb-holder" id="tb-th"></div></div>' +
        '</div>' +
        '<div class="tb-botzone" id="tb-botzone">' +
          '<div class="tb-share" id="tb-share">' + ART.share() + '<span class="tb-share-tag" id="tb-share-tag"></span></div>' +
          '<div class="tb-bot" id="tb-bot">' + ART.bot() + '</div>' +
          '<div class="tb-desktop">' + ART.desk() + '</div>' +
        '</div>' +
      '</div>' +
    '</section>' +
    '<div class="tb-msg" id="tb-msg" aria-live="polite"></div>' +
    '<section class="tb-acts" id="tb-acts" aria-label="Your move today"></section>' +
    '<div class="tb-title" id="tb-title">' +
      '<h1 class="tb-logo"><span class="l1">TRADING</span><span class="l2">BOT</span></h1>' +
      '<div class="tb-ribbon">BUY OR WAIT</div>' +
      '<div class="tb-tagline">' + DAYS + ' days, one share at a time: make as much money as you can!</div>' +
      '<div class="tb-title-btns"><button type="button" class="k-btn k-btn-big tb-play">▶ PLAY</button>' +
      '<button type="button" class="k-btn k-btn-white k-btn-big tb-how">HOW TO PLAY</button></div>' +
      '<div class="tb-title-best" hidden></div>' +
    '</div>';

  function $(id) { return document.getElementById(id); }
  var field = $("tb-field"), plotEl = $("tb-plot"), poly = $("tb-poly"), ptsEl = $("tb-pts");
  var dayPill = $("tb-day"), dayLab = $("tb-day-lab"), dayNum = $("tb-day-num"), pipsEl = $("tb-pips");
  var moneyPill = $("tb-money"), moneyNum = $("tb-money-num");
  var yHold = $("tb-yh"), tHold = $("tb-th"), pairEl = $("tb-pair"), shareEl = $("tb-share"), shareTag = $("tb-share-tag");
  var botEl = $("tb-bot"), msgEl = $("tb-msg"), actsEl = $("tb-acts"), titleEl = $("tb-title");
  var playBtn = titleEl.querySelector(".tb-play"), howBtn = titleEl.querySelector(".tb-how");
  var bestEl = titleEl.querySelector(".tb-title-best");
  var cols = [].slice.call(plotEl.querySelectorAll(".tb-col")), trades = [].slice.call(plotEl.querySelectorAll(".tb-trade"));
  var dnums = [].slice.call(plotEl.querySelectorAll(".tb-dnum"));

  var actBtns = {};
  [["BUY", "Buy now, sell tomorrow", ART.cart()], ["WAIT", "Keep your money today", ART.pause()]].forEach(function (a, k) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "k-btn tb-act tb-act-" + a[0];
    b.setAttribute("data-act", a[0]);
    b.innerHTML = '<kbd aria-hidden="true">' + (k + 1) + '</kbd><span class="tb-ic">' + a[2] + "</span>" +
      '<span class="tb-act-name">' + a[0] + '</span><span class="tb-act-sub">' + a[1] + "</span>";
    b.addEventListener("click", function () { onAct(a[0]); });
    actsEl.appendChild(b);
    actBtns[a[0]] = b;
  });
  for (i = 0; i < DAYS; i++) pipsEl.appendChild(document.createElement("i"));

  /* ====== the state of a game ====== */
  var mode = "title", gen = 0, day = 1, bank = 0, busy = false, over = false, baseSeed = 0, path = [], log = [];
  var shown = 0, countRaf = 0, endCard = null, coach = null, tutAct = null, dayWaiter = null, lastSeed = null;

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
      var w = { res: res, t: setTimeout(function () { waits.splice(waits.indexOf(w), 1); res(); }, ms) };
      waits.push(w);
    });
  }
  function animate(el, frames, ms, easing, done) {
    return new Promise(function (res) {
      if (!ms || !el.animate) { if (done) done(); res(); return; }
      var a = el.animate(frames, { duration: ms, easing: easing || "ease-in-out", fill: "forwards" });
      anims.push(a);
      function end() { var k = anims.indexOf(a); if (k >= 0) anims.splice(k, 1); res(); }
      a.onfinish = function () { if (done) done(); a.cancel(); end(); };
      a.oncancel = end;
    });
  }
  function stopMotion() {
    anims.slice().forEach(function (a) { try { a.cancel(); } catch (e) { /* gone */ } });
    anims = [];
    waits.slice().forEach(function (w) { clearTimeout(w.t); w.res(); });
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
      c.className = "tb-flycoin";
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
    el.classList.remove("tb-bump");
    void el.offsetWidth;
    el.classList.add("tb-bump");
  }

  /* ====== the HUD, the board, the pair of tiles, the bot ====== */
  function showMoney(to, ms) {
    if (countRaf) cancelAnimationFrame(countRaf);
    var from = shown, t0 = performance.now();
    function frame(now) {
      var k = ms ? Math.min(1, (now - t0) / ms) : 1;
      shown = Math.round(from + (to - from) * k);
      moneyNum.textContent = money(shown);
      moneyNum.classList.toggle("neg", shown < 0);
      countRaf = k < 1 ? requestAnimationFrame(frame) : 0;
    }
    frame(t0);
  }
  function addMoney(delta) {
    bank += delta;
    showMoney(bank, 0);
    bump(moneyPill);
  }
  function renderDay() {
    var practice = mode === "tutorial";
    dayLab.textContent = practice ? "PRACTICE" : "DAY";
    dayPill.classList.toggle("practice", practice);
    dayNum.textContent = String(Math.min(over ? DAYS : day, DAYS));
    var pips = pipsEl.children, n = practice ? TUT.length : DAYS;
    for (var k = 0; k < pips.length; k++) {
      var e = log[k];
      pips[k].hidden = k >= n;
      pips[k].className = e ? e.a : (k === day - 1 && !over ? "now" : "");
    }
    cols.forEach(function (c, k) { c.classList.toggle("today", !over && k === day); });
    dnums.forEach(function (c, k) { c.classList.toggle("today", !over && k === day); });
  }
  /* the board shows the prices of days 0 to `upto` */
  function renderBoard(upto) {
    var pts = "", html = "";
    for (var k = 0; k <= upto && k < path.length; k++) {
      var lane = LANES.indexOf(path[k]);
      pts += (k * 10 + 5) + "," + (lane * 10 + 5) + " ";
      html += '<div class="tb-pt" data-col="' + k + '" style="grid-column:' + (k + 2) + "; grid-row:" + (lane + 2) + '">' + tileHtml(path[k]) + "</div>";
    }
    poly.setAttribute("points", pts.trim());
    ptsEl.innerHTML = html;
    trades.forEach(function (t, k) {
      var e = log[k - 1];
      t.innerHTML = e ? tradeChip(e) : "";
    });
  }
  function tradeChip(e) {
    if (e.a === "WAIT") return '<span class="tb-chip WAIT" title="WAIT">' + ART.pause() + "</span>" +
      (e.done ? '<span class="tb-chip-r">' + signed(0) + "</span>" : "");
    return '<span class="tb-chip BUY" title="BUY">' + ART.cart() + "</span>" +
      (e.done ? '<span class="tb-chip-r ' + (e.r > 0 ? "up" : e.r < 0 ? "down" : "") + '">' + signed(e.r) + "</span>" : "");
  }
  function renderPair() {
    yHold.innerHTML = tileHtml(path[day - 1], { word: true, usd: true, cls: "tb-big" });
    tHold.innerHTML = tileHtml(path[day], { word: true, usd: true, cls: "tb-big" });
  }
  function setBot(mood) { botEl.innerHTML = ART.bot(mood); botEl.setAttribute("data-mood", mood || "plain"); }
  function setShare(on, text) {
    shareEl.classList.toggle("on", !!on);
    shareTag.textContent = text || "";
  }
  function setMsg(text) { msgEl.textContent = text; }
  function setButtons() {
    MK.ACTIONS.forEach(function (a) {
      actBtns[a].disabled = busy || over || (mode !== "play" && mode !== "tutorial") || (mode === "tutorial" && tutAct !== a);
    });
  }

  function resetBoard(p) {
    gen++;
    stopMotion();
    if (endCard) { endCard.close(); endCard = null; }
    path = p;
    day = 1;
    bank = 0;
    busy = false;
    over = false;
    log = [];
    setShare(false);
    setBot();
    showMoney(0, 0);
    renderBoard(1);
    renderPair();
    renderDay();
    setMsg("");
    setButtons();
  }
  function pinnedSeed() {
    var s = K.param("seed");
    if (s != null && /^\d+$/.test(s)) return Number(s) >>> 0;
    if (K.flag("run")) return RUN_SEED;
    return (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
  }

  /* ====== one day ====== */
  function onAct(a) {
    if (busy || over) return;
    if (mode === "tutorial") { if (a !== tutAct) return; }
    else if (mode !== "play") return;
    busy = true;
    setButtons();
    sfx("cursor");
    playDay(a, gen);
  }

  async function playDay(a, my) {
    var today = path[day], next = path[day + 1], r = a === "BUY" ? MK.DOLLARS[next] - MK.DOLLARS[today] : 0;
    var e = { a: a, r: r, done: false };
    log.push(e);
    renderDay();
    renderBoard(day);
    bump(trades[day]);
    if (a === "BUY") {
      setShare(true, "BOUGHT AT " + usd(today));
      setBot("wow");
      sfx("buy");
      setMsg("You bought one share at " + usd(today) + ". What will tomorrow bring?");
    } else {
      setBot();
      sfx("wait");
      setMsg("You wait today. What will tomorrow bring?");
    }
    await wait(D(750));
    if (my !== gen) return;
    /* tomorrow's price lands on the board */
    sfx("tick");
    renderBoard(day + 1);
    var pt = ptsEl.querySelector('.tb-pt[data-col="' + (day + 1) + '"]');
    if (pt && M(1)) animate(pt, [{ transform: "translateY(-60%) scale(0.4)", opacity: 0 }, { transform: "translateY(8%) scale(1.12)", opacity: 1, offset: 0.7 }, { transform: "none", opacity: 1 }], 420, "ease-out");
    await wait(D(520));
    if (my !== gen) return;
    e.done = true;
    if (a === "BUY") {
      setShare(true, "SOLD AT " + usd(next));
      popAbove(botEl, signed(r), r >= 0 ? "good" : "bad");
      addMoney(r);
      if (r > 0) { flyCoins(shareEl, 3); sfx("up"); setBot("happy"); } else { sfx("down"); setBot("sad"); }
      setMsg(next + " tomorrow: you sold for " + usd(next) + ", " + signed(r) + ".");
    } else {
      var miss = MK.DOLLARS[next] - MK.DOLLARS[today];
      setBot(miss < 0 ? "happy" : null);
      setMsg(next + " tomorrow. WAIT earns " + signed(0) + (miss < 0 ? ": your money stayed safe." : miss > 0 ? ": a BUY would have earned more." : "."));
    }
    renderBoard(day + 1);
    await wait(D(900));
    if (my !== gen) return;
    /* the tiles move on: today becomes yesterday, tomorrow becomes today */
    await shiftPair(my);
    if (my !== gen) return;
    day += 1;
    over = day > (mode === "tutorial" ? TUT.length : DAYS);
    setShare(false);
    setBot();
    if (!over) renderPair();
    renderDay();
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
    if (dayWaiter) { var w = dayWaiter; dayWaiter = null; w(e); }
  }
  async function shiftPair(my) {
    if (!M(1) || day + 1 >= path.length) return;
    var dx = tHold.getBoundingClientRect().left - yHold.getBoundingClientRect().left;
    var oldY = yHold.firstChild, oldT = tHold.firstChild;
    if (oldY) animate(oldY, [{ transform: "none", opacity: 1 }, { transform: "translateX(-40%) scale(0.7)", opacity: 0 }], 360, "ease-in");
    if (oldT) await animate(oldT, [{ transform: "none" }, { transform: "translateX(" + (-dx) + "px)" }], 380, "ease-in-out");
    if (my !== gen) return;
    yHold.innerHTML = tileHtml(path[day], { word: true, usd: true, cls: "tb-big" });
    tHold.innerHTML = tileHtml(path[day + 1], { word: true, usd: true, cls: "tb-big" });
    await animate(tHold.firstChild, [{ transform: "translateY(-30%) scale(0.5)", opacity: 0 }, { transform: "scale(1.1)", opacity: 1, offset: 0.7 }, { transform: "none", opacity: 1 }], 380, "ease-out");
  }

  /* ====== the end of a game ====== */
  function bots() {
    return { alwaysBuy: MK.play(MK.BOTS.alwaysBuy, path).money, buyOnLow: MK.play(MK.BOTS.buyOnLow, path).money };
  }
  function showEnd() {
    var have = STARS.filter(function (t) { return bank >= t; }).length;
    var b = K.best(BEST_KEY, bank), o = bots();
    sfx(have > 0 ? "win" : "loss");
    if (window.Music && window.Music.setTrack) {
      try { window.Music.setTrack("end", { gap: 1.4 }); } catch (e) { /* no music */ }
    }
    endCard = K.endScreen(stage, {
      title: "MARKET CLOSED!",
      big: money(bank),
      bigTone: bank < 0 ? "bad" : "good",
      line: (bank < 0 ? "You lost " + money(-bank) : "You made " + money(bank)) + " in " + DAYS + " days.",
      stars: { have: have, marks: STARS.map(money) },
      best: { text: "BEST: " + money(b.best), isNew: b.isNew },
      again: { label: "PLAY AGAIN", onClick: function () { startGame(); } },
      arcade: { label: "BACK TO THE ARCADE", href: "../index.html" }
    });
    var rows = [["YOU", bank, "you"], ["ALWAYS BUY", o.alwaysBuy, "ab"], ["BUY ON LOW", o.buyOnLow, "bl"]];
    var top = Math.max(bank, o.alwaysBuy, o.buyOnLow);
    var vs = document.createElement("div");
    vs.className = "tb-vs";
    vs.innerHTML = '<div class="tb-vs-cap">SAME PRICES, OTHER BOTS</div><div class="tb-vs-row">' + rows.map(function (r) {
      return '<div class="tb-vs-cell tb-vs-' + r[2] + (r[1] === top ? " win" : "") + '">' + (r[1] === top ? '<i class="tb-crown">' + ART.crown() + "</i>" : "") +
        '<span class="tb-vs-name">' + r[0] + '</span><b class="tb-vs-money' + (r[1] < 0 ? " neg" : "") + '">' + money(r[1]) + "</b></div>";
    }).join("") + "</div>";
    var line = endCard.el.querySelector(".k-end-line");
    line.parentNode.insertBefore(vs, line.nextSibling);
    var acts = endCard.el.querySelector(".k-end-actions"), same = document.createElement("button");
    same.type = "button";
    same.className = "k-btn k-btn-white tb-same";
    same.textContent = "SAME PRICES AGAIN";
    same.addEventListener("click", function () { sfx("cursor"); startGame(baseSeed); });
    acts.insertBefore(same, acts.querySelector(".k-arcade"));
  }

  /* ====== the screens ====== */
  function closeCoach() {
    if (coach) { coach.close(); coach = null; }
    tutAct = null;
    dayWaiter = null;
  }
  function showTitle() {
    closeCoach();
    setMode("title");
    resetBoard(MK.pathFor(1));
    var b = parseFloat(K.store.get(BEST_KEY));
    bestEl.hidden = !isFinite(b);
    if (isFinite(b)) bestEl.textContent = "BEST: " + money(b);
    try { playBtn.focus({ preventScroll: true }); } catch (e) { /* nicety */ }
  }
  function startGame(seed) {
    closeCoach();
    setMode("play");
    baseSeed = seed != null ? seed >>> 0 : pinnedSeed();
    resetBoard(MK.pathFor(baseSeed));
    setMsg("Day 1 of " + DAYS + ": BUY or WAIT?");
  }

  /* The tutorial: four practice days on the real screen, on prices the rules allow (each step has a weight above 0 in
     market.js's P), so it always shows the same days: a BUY that wins, a WAIT before a fall, a BUY that loses, a WAIT
     before a rise. */
  var TUT_PATH = ["LOW", "MEDIUM", "HIGH", "MEDIUM", "LOW", "MEDIUM"];
  for (i = 2; i < TUT_PATH.length; i++) {
    if (!(MK.P[TUT_PATH[i - 2] + "," + TUT_PATH[i - 1] + "," + TUT_PATH[i]] > 0)) console.error("tutorial prices the rules do not allow at " + i);
  }
  var TUT = [];
  function tutorialSteps() {
    return [
      { k: 2, act: "BUY", look: moneyPill, ask: "Tap BUY: buy one share today, sell it tomorrow.",
        tell: function (e) { return "Tomorrow was HIGH: this BUY earned " + signed(e.r) + "!"; } },
      { k: 3, act: "WAIT", look: plotEl, ask: "Now tap WAIT: keep your money today.",
        tell: function () { return "It fell back to MEDIUM. WAIT kept your money safe."; } },
      { k: 4, act: "BUY", look: moneyPill, ask: "Tap BUY again.",
        tell: function (e) { return "Ouch, it dropped to LOW: this BUY earned " + signed(e.r) + "."; } },
      { k: 5, act: "WAIT", look: pairEl, ask: "Last practice day: tap WAIT.",
        tell: function () { return "Back up to MEDIUM. WAIT earned " + signed(0) + ", BUY would have won."; } }
    ];
  }
  TUT = tutorialSteps();

  function replayDay(st) {
    var today = path[day], next = path[day + 1], r = st.act === "BUY" ? MK.DOLLARS[next] - MK.DOLLARS[today] : 0;
    log.push({ a: st.act, r: r, done: true });
    bank += r;
    day += 1;
  }

  async function runTutorial(first) {
    closeCoach();
    setMode("tutorial");
    resetBoard(TUT_PATH.slice());
    var my = gen;
    coach = K.coach({ root: stage, onSkip: finishTutorial, labels: { next: "NEXT", skip: "SKIP" } });
    var s = Math.max(1, Math.min(TUT_STEPS, first || 1)), r;
    TUT.forEach(function (st) { if (st.k < s) replayDay(st); });
    showMoney(bank, 0);
    renderBoard(day);
    renderPair();
    renderDay();
    setButtons();
    setMsg("Practice: nothing here counts.");
    if (s <= 1) {
      r = await coach.step({ target: pairEl, text: "Each day shows yesterday's price and today's price.",
        wait: "next", index: 1, count: TUT_STEPS, pad: 6 });
      if (r !== "next" || my !== gen) return;
    }
    for (var k = 0; k < TUT.length; k++) {
      var st = TUT[k];
      if (st.k < s) continue;
      tutAct = st.act;
      setButtons();
      var done = new Promise(function (res) { dayWaiter = res; });
      r = await coach.step({ target: actBtns[st.act], text: st.ask, wait: "tap", index: st.k, count: TUT_STEPS });
      if (r !== "tap" || my !== gen) return;
      var e = await done;
      if (my !== gen) return;
      tutAct = null;
      setButtons();
      r = await coach.step({ target: st.look, text: st.tell(e), wait: "next", index: st.k, count: TUT_STEPS, pointer: false });
      if (r !== "next" || my !== gen) return;
    }
    r = await coach.step({ target: null, text: "Read the prices and make as much money as you can!", wait: "next",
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

  /* keys: 1 or B presses BUY, 2 or W presses WAIT, the arrows pick one for Enter; M the SOUND button */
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
    if (key === "1" || key === "b") b = actBtns.BUY;
    else if (key === "2" || key === "w") b = actBtns.WAIT;
    if (b) { if (!b.disabled) { b.click(); e.preventDefault(); } return; }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      b = actBtns[e.key === "ArrowLeft" ? "BUY" : "WAIT"];
      if (b && !b.disabled) { b.focus(); e.preventDefault(); }
    }
  });

  function autoRun() {
    if (mode !== "play" || over) return;
    if (!actBtns.BUY.disabled) actBtns.BUY.click();
    setTimeout(autoRun, 120);
  }

  var scene = K.param("scene");
  if (scene === "1") runTutorial(parseInt(K.param("step"), 10) || 1);
  else if (scene === "2") {
    startGame();
    if (K.flag("run")) setTimeout(autoRun, 220);
  } else showTitle();

  window.TradingBot = {
    mode: function () { return mode; },
    day: function () { return day; },
    bank: function () { return bank; },
    over: function () { return over; },
    seed: function () { return baseSeed; },
    path: function () { return path.slice(); },
    log: function () { return log.map(function (e) { return { a: e.a, r: e.r }; }); },
    bots: bots,
    STARS: STARS,
    DAYS: DAYS,
    RUN_SEED: RUN_SEED
  };
})();
