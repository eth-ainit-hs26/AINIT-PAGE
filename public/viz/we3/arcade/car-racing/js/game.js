/* game.js: CAR RACING, the game (2026-12-10, ../../REQUESTS.md C.8, ../REDESIGN.md's rules). Gymnasium 1.4.0's
   CarRacing-v3 as js/gym.js translates it, driven with its five keys, the discrete actions of the PPO notebook
   ../../12_car_racing/ (nothing, steer right, steer left, gas, brake), one key at a time: the key pressed last wins.
   Four screens on one page: the title, the tutorial (scripted, on the real game screen, with the coach of
   ../kit/kit.js), the race (a countdown, then at most 1,000 steps of 1/50 s, the time limit of CarRacing-v3: 20
   seconds) and the end card. The picture is the gym's human window (1000 x 800). The HUD's POINTS is the gym's own
   counter, the number in the picture's corner; the end card's points are the sum of the gym's step rewards, the
   return of the race (a comment: the screen never says so). The two differ only before the first step and after a
   step off the map (its -100).

   URL flags, in the hash:
     #scene=0   the title (the default)
     #scene=1   the tutorial;  &step=N  opens it at step N, 1 to 6 (the keys of the earlier steps replayed)
     #scene=2   a race at once, after the countdown
     &seed=N    the first track: Gymnasium's reset(seed=N) (one at random without it); NEW TRACK draws another
     &run       the FAST driver of tools/stars.mjs presses the keys in every race (track 1 unless &seed is given)
     &instant   no countdown and no pauses; a race runs 40 steps a frame, the tutorial in real time (the checks) */
(function () {
  "use strict";
  var GYM = window.CarRacingGym, K = window.Kit;

  var FPS = GYM.FPS, MAX = GYM.MAX_STEPS, WW = GYM.WINDOW_W, WH = GYM.WINDOW_H;
  var STARS = [300, 700, 900];
  var BEST_KEY = "car-racing.best";
  var TUT_KEY = "car-racing.tutorial-done";
  var TUT_STEPS = 6, TUT_TRACK = 0, RUN_TRACK = 1, TRACKS = 1000;
  /* the tutorial's practice keys: how many steps of each the player holds before the tutorial goes on */
  var TUT_GAS = 60, TUT_STEER = 25, TUT_BRAKE = 15;
  var NONE = 0, RIGHT = 1, LEFT = 2, GAS = 3, BRAKE = 4;
  var KEYMAP = { ArrowLeft: LEFT, ArrowRight: RIGHT, ArrowUp: GAS, ArrowDown: BRAKE, a: LEFT, d: RIGHT, w: GAS, s: BRAKE };

  var INSTANT = K.flag("instant"), RUN = K.flag("run");
  function D(ms) { return INSTANT ? 0 : ms; }
  function sfx(n) { if (window.SFX) window.SFX.play(n); }
  /* the points as the gym's picture shows them (f"{x:04.0f}": half to even), without the zeros in front */
  function shown(x) { var n = parseInt(GYM.formatScore(x), 10); return n === 0 ? 0 : n; }
  function fmt(x) { return String(shown(x)); }

  var ICON = {
    flag: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 4v25" stroke="#22314D" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M8 5h18v13H8z" fill="#FFFFFF" stroke="#22314D" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M8 5h4.5v4.3H8zM17 5h4.5v4.3H17zM12.5 9.3H17v4.4h-4.5zM21.5 9.3H26v4.4h-4.5zM8 13.7h4.5V18H8zM17 13.7h4.5V18H17z" fill="#22314D"/></svg>',
    clock: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="18" r="11" fill="#FFFFFF" stroke="#22314D" stroke-width="3"/>' +
      '<path d="M13 4h6M16 4v3M16 18l5-4" stroke="#22314D" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="18" r="2" fill="#22314D"/></svg>',
    tile: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 27L11 5h10l5 22z" fill="#666666" stroke="#22314D" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M16 8v4M16 15v4M16 22v3" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/><path d="M6 27l2.4-10.5" stroke="#FF0000" stroke-width="3"/></svg>'
  };

  /* ====== the page ====== */
  var stage = document.getElementById("stage");
  stage.innerHTML =
    '<section class="cr-hud" aria-label="Track, time and points">' +
      '<div class="cr-pill cr-p-track">' + ICON.flag + '<div class="cr-pill-col"><span class="cr-lab">TRACK</span><span class="cr-num" id="cr-track">0</span></div></div>' +
      '<div class="cr-pill cr-p-time" id="cr-time-pill">' + ICON.clock + '<div class="cr-pill-col"><span class="cr-lab" id="cr-time-lab">TIME</span><span class="cr-num" id="cr-time">20.0</span></div></div>' +
      '<div class="cr-pill cr-p-points" id="cr-points-pill">' + ICON.tile + '<div class="cr-pill-col"><span class="cr-lab">POINTS</span><span class="cr-num" id="cr-points">0</span></div></div>' +
    '</section>' +
    '<section class="cr-view" id="cr-view">' +
      '<div class="cr-screen" id="cr-screen"><canvas id="cr-canvas" width="' + WW + '" height="' + WH + '" role="img" aria-label="The race track and the red car"></canvas>' +
        '<div class="cr-count" id="cr-count" aria-live="assertive"></div></div>' +
      '<div class="cr-title" id="cr-title">' +
        '<h1 class="cr-logo"><span class="l1">CAR</span><span class="l2">RACING</span></h1>' +
        '<div class="cr-ribbon">BEAT THE CLOCK</div>' +
        '<div class="cr-tagline">20 seconds on the track: every new road tile under your wheels gives points!</div>' +
        '<div class="cr-title-btns"><button type="button" class="k-btn k-btn-big cr-play">&#9654; PLAY</button>' +
        '<button type="button" class="k-btn k-btn-white k-btn-big cr-how">HOW TO PLAY</button></div>' +
        '<div class="cr-title-best" hidden></div>' +
      '</div>' +
    '</section>' +
    '<section class="cr-pad" id="cr-pad" aria-label="The keys">' +
      '<div class="cr-steer" id="cr-steer">' +
        '<button type="button" class="k-btn cr-key cr-key-left" data-key="2" aria-label="Steer left"><span class="cr-glyph">&#9664;</span><span class="cr-key-name">LEFT</span></button>' +
        '<button type="button" class="k-btn cr-key cr-key-right" data-key="1" aria-label="Steer right"><span class="cr-glyph">&#9654;</span><span class="cr-key-name">RIGHT</span></button>' +
      '</div>' +
      '<div class="cr-msg" id="cr-msg" aria-live="polite"></div>' +
      '<div class="cr-pedals" id="cr-pedals">' +
        '<button type="button" class="k-btn cr-key cr-key-brake" data-key="4" aria-label="Brake"><span class="cr-glyph">&#9660;</span><span class="cr-key-name">BRAKE</span></button>' +
        '<button type="button" class="k-btn cr-key cr-key-gas" data-key="3" aria-label="Gas"><span class="cr-glyph">&#9650;</span><span class="cr-key-name">GAS</span></button>' +
      '</div>' +
    '</section>';

  function $(id) { return document.getElementById(id); }
  var viewEl = $("cr-view"), screenEl = $("cr-screen"), canvas = $("cr-canvas"), ctx = canvas.getContext("2d");
  var countEl = $("cr-count"), msgEl = $("cr-msg"), titleEl = $("cr-title"), steerEl = $("cr-steer");
  var trackNum = $("cr-track"), timeLab = $("cr-time-lab"), timeNum = $("cr-time"), timePill = $("cr-time-pill");
  var pointsNum = $("cr-points"), pointsPill = $("cr-points-pill");
  var playBtn = titleEl.querySelector(".cr-play"), howBtn = titleEl.querySelector(".cr-how");
  var bestEl = titleEl.querySelector(".cr-title-best");
  var keyBtns = [].slice.call(stage.querySelectorAll(".cr-key"));
  var keyBtn = {};
  keyBtns.forEach(function (b) { keyBtn[+b.getAttribute("data-key")] = b; });

  /* ====== the race ====== */
  var env = new GYM.CarRacing({ continuous: false });
  /* mode: title, tutorial, count, play, end. track: the seed. steps: the race's steps. points: the sum of the step
     rewards. log: the key of every step. counts: steps per key (the tutorial). why: lap, time or off. */
  var mode = "title", gen = 0, track = 0, steps = 0, points = 0, log = [], counts = [0, 0, 0, 0, 0], why = "";
  var running = false, dirty = true, endCard = null, coach = null;

  function setMode(m) {
    mode = m;
    stage.setAttribute("data-mode", m);
    var song = m === "count" ? "play" : m;
    if (m !== "end" && window.Music && window.Music.setTrack) {
      try { window.Music.setTrack(song); } catch (e) { /* no music */ }
    }
  }
  function newRace(seed) {
    gen++;
    running = false;
    if (endCard) { endCard.close(); endCard = null; }
    track = seed;
    env.reset(seed);
    steps = 0;
    points = 0;
    log = [];
    counts = [0, 0, 0, 0, 0];
    why = "";
    countEl.textContent = "";
    countEl.className = "cr-count";
    trackNum.textContent = String(seed);
    dirty = true;
    hud();
  }
  function hud() {
    var practice = mode === "tutorial";
    timeLab.textContent = practice ? "PRACTICE" : "TIME";
    timePill.classList.toggle("practice", practice);
    timeNum.textContent = ((MAX - steps) / FPS).toFixed(1);
    timeNum.classList.toggle("low", !practice && MAX - steps <= 5 * FPS && steps > 0);
    /* POINTS: the gym's own counter, the number in the picture's corner (0 on the title). It is the sum of the step
       rewards, except before the first step (the tiles under the car at the start) and after the step off the map
       (that step's -100 is in the race's points only, which the end card shows). */
    var p = hudPoints();
    pointsNum.textContent = String(p);
    pointsNum.classList.toggle("neg", p < 0);
  }
  function hudPoints() { return mode === "title" ? 0 : shown(env.reward); }
  function setMsg(t) { msgEl.textContent = t; }

  /* one step of 1/50 s with the key pressed last (or the FAST driver's with &run) */
  function tick() {
    var key = RUN && mode === "play" ? autoKey() : current();
    var out = env.step(key);
    steps += 1;
    log.push(key);
    counts[key] += 1;
    points += out.reward;
    dirty = true;
    if (mode === "play") {
      if (out.terminated || steps >= MAX) finish(out.terminated ? (out.info.lap_finished ? "lap" : "off") : "time");
    } else if (mode === "tutorial" && out.terminated) {
      /* practice: the car left the map, or finished the lap; the same track again, the counts kept */
      var c = counts;
      env.reset(TUT_TRACK);
      steps = 0;
      points = 0;
      counts = c;
    }
  }

  /* ====== the picture: the gym's window, scaled to the screen ====== */
  function fit() {
    var r = viewEl.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var cw = Math.floor(Math.min(r.width, r.height * WW / WH)), ch = Math.floor(cw * WH / WW);
    screenEl.style.width = cw + "px";
    screenEl.style.height = ch + "px";
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var bw = Math.max(1, Math.round(cw * dpr)), bh = Math.max(1, Math.round(ch * dpr));
    if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
    dirty = true;
  }
  function draw() {
    dirty = false;
    var s = canvas.width / WW;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    env.render(ctx);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  if (window.ResizeObserver) new ResizeObserver(fit).observe(viewEl);
  window.addEventListener("resize", fit);

  var last = 0, acc = 0;
  function frame(now) {
    window.requestAnimationFrame(frame);
    var dt = last ? Math.min(0.1, (now - last) / 1000) : 0; /* a hidden page or a stall: the race waits */
    last = now;
    if (running) {
      var fast = INSTANT && mode === "play"; /* the tutorial keeps real time, so its car can be watched */
      var n = 0, cap = fast ? 40 : 6;
      acc = fast ? cap / FPS : acc + dt;
      while (running && acc >= 1 / FPS - 1e-9 && n < cap) { acc -= 1 / FPS; tick(); n++; }
      if (n >= cap) acc = 0;
      hud();
    } else {
      acc = 0;
    }
    if (dirty) draw();
  }

  /* ====== the keys: the one pressed last wins ====== */
  var held = [];
  function current() { return held.length ? held[held.length - 1] : NONE; }
  function lightKeys() {
    var c = current();
    keyBtns.forEach(function (b) {
      var k = +b.getAttribute("data-key");
      b.classList.toggle("on", k === c);
      b.classList.toggle("held", k !== c && held.indexOf(k) >= 0);
    });
  }
  function press(k) {
    var i = held.indexOf(k);
    if (i >= 0) held.splice(i, 1);
    held.push(k);
    lightKeys();
  }
  function release(k) {
    var i = held.indexOf(k);
    if (i >= 0) { held.splice(i, 1); lightKeys(); }
  }
  function releaseAll() { held = []; lightKeys(); }
  keyBtns.forEach(function (b) {
    var k = +b.getAttribute("data-key");
    b.addEventListener("pointerdown", function (e) {
      if (e.button != null && e.button > 0) return;
      e.preventDefault();
      try { b.setPointerCapture(e.pointerId); } catch (err) { /* an old browser */ }
      press(k);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (t) { b.addEventListener(t, function () { release(k); }); });
    b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  });
  function keyOf(e) { return KEYMAP[e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key]; }
  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target;
    if (t && /input|textarea|select/i.test(t.tagName || "")) return;
    if (e.key === "m" || e.key === "M") {
      var mb = document.getElementById("music-toggle");
      if (mb) { mb.click(); e.preventDefault(); }
      return;
    }
    var k = keyOf(e);
    if (k == null) return;
    e.preventDefault();
    if (!e.repeat) press(k);
  });
  document.addEventListener("keyup", function (e) {
    var k = keyOf(e);
    if (k == null) return;
    e.preventDefault();
    release(k);
  });
  window.addEventListener("blur", releaseAll);
  document.addEventListener("visibilitychange", function () { if (document.hidden) releaseAll(); });

  /* ====== the FAST driver of tools/stars.mjs (&run): one key a step, as a player ====== */
  var FASTD = { look: 6, ahead: 12, sharp: 0.6, aim: 0.2, margin: 6, fast: 70, slow: 50 };
  var runTrack = null;
  function autoKey() {
    var f32 = Math.fround, o = FASTD;
    if (!runTrack) runTrack = env.track.map(function (q) { return [q[2], q[3]]; });
    var tr = runTrack, n = tr.length, hull = env.car.hull, hp = hull.getPosition(), lv = hull.getLinearVelocity();
    var p = [f32(hp.x), f32(hp.y)], a = f32(hull.m_sweep.a), h = [-Math.sin(a), Math.cos(a)];
    var v = Math.hypot(f32(lv.x), f32(lv.y)), i = 0, best = Infinity, j;
    for (j = 0; j < n; j++) {
      var dx = tr[j][0] - p[0], dy = tr[j][1] - p[1], d2 = dx * dx + dy * dy;
      if (d2 < best) { best = d2; i = j; }
    }
    function t(m) { return tr[((m % n) + n) % n]; }
    var d = [t(i + o.look)[0] - p[0], t(i + o.look)[1] - p[1]];
    var err = Math.atan2(h[0] * d[1] - h[1] * d[0], h[0] * d[0] + h[1] * d[1]);
    var b0 = [t(i + 1)[0] - t(i)[0], t(i + 1)[1] - t(i)[1]];
    var b1 = [t(i + o.ahead + 1)[0] - t(i + o.ahead)[0], t(i + o.ahead + 1)[1] - t(i + o.ahead)[1]];
    var bend = Math.abs(Math.atan2(b0[0] * b1[1] - b0[1] * b1[0], b0[0] * b1[0] + b0[1] * b1[1]));
    var target = bend > o.sharp ? o.slow : o.fast, key;
    if (Math.abs(err) > o.aim) key = err > 0 ? LEFT : RIGHT;
    else if (v > target + o.margin) key = BRAKE;
    else if (v < target) key = GAS;
    else key = NONE;
    held = key ? [key] : [];
    lightKeys();
    return key;
  }

  /* ====== the end of a race ====== */
  function finish(w) {
    running = false;
    why = w;
    mode = "end";
    stage.setAttribute("data-mode", "end");
    releaseAll();
    hud();
    sfx(w === "lap" ? "lap" : w === "off" ? "off" : "timeup");
    setMsg(w === "lap" ? "LAP DONE!" : w === "off" ? "OFF THE MAP!" : "TIME UP!");
    var my = gen;
    setTimeout(function () { if (my === gen) showEnd(); }, D(900));
  }
  function showEnd() {
    var score = shown(points), have = STARS.filter(function (x) { return score >= x; }).length;
    var b = K.best(BEST_KEY, score), secs = (steps / FPS).toFixed(1);
    sfx(have > 0 ? "win" : "loss");
    if (window.Music && window.Music.setTrack) {
      try { window.Music.setTrack("end", { gap: 1.4 }); } catch (e) { /* no music */ }
    }
    var line = why === "off" ? "You drove off the map: 100 points gone." :
      why === "lap" ? "A whole lap before the clock ran out!" : "Faster next time: more road tiles, more points!";
    endCard = K.endScreen(stage, {
      title: why === "lap" ? "LAP DONE!" : why === "off" ? "OFF THE MAP!" : "TIME UP!",
      big: String(score),
      bigTone: score < 0 ? "bad" : "good",
      line: line,
      stars: { have: have, marks: STARS.map(String) },
      best: { text: "BEST: " + b.best + " POINTS", isNew: b.isNew },
      chips: ["TRACK <b>" + track + "</b>", "<b>" + env.tile_visited_count + "</b> OF <b>" + env.track.length + "</b> TILES", "<b>" + secs + "</b> SECONDS"],
      again: { label: "PLAY AGAIN", onClick: function () { sfx("cursor"); startRace(track); } },
      arcade: { label: "BACK TO THE ARCADE", href: "../index.html" }
    });
    endCard.el.querySelector(".k-end-big").classList.add("cr-big");
    var acts = endCard.el.querySelector(".k-end-actions"), next = document.createElement("button");
    next.type = "button";
    next.className = "k-btn k-btn-white cr-new";
    next.textContent = "NEW TRACK";
    next.addEventListener("click", function () { sfx("cursor"); startRace(newTrack()); });
    acts.insertBefore(next, acts.querySelector(".k-arcade"));
  }

  /* ====== the screens ====== */
  /* the first track of a visit: &seed, else track 1 with &run, else one at random; NEW TRACK: always another one */
  function pickTrack() {
    var s = K.param("seed");
    if (s != null && /^\d+$/.test(s)) return Number(s);
    if (RUN) return RUN_TRACK;
    return newTrack();
  }
  function newTrack() {
    var t = Math.floor(Math.random() * TRACKS);
    return t === track ? (t + 1) % TRACKS : t;
  }
  function closeCoach() {
    if (coach) { coach.close(); coach = null; }
    stage.classList.remove("cr-live");
  }
  var titleTrack = null;  /* the track the title shows: the race after the tutorial is on it */
  function showTitle() {
    closeCoach();
    setMode("title");
    newRace(pickTrack());
    titleTrack = track;
    /* the picture behind the title: one second later, the car still at the start and the gym's zoom done */
    for (var i = 0; i < FPS; i++) env.step(NONE);
    dirty = true;
    setMsg("");
    var b = parseFloat(K.store.get(BEST_KEY));
    bestEl.hidden = !isFinite(b);
    if (isFinite(b)) bestEl.textContent = "BEST: " + b + " POINTS";
    try { playBtn.focus({ preventScroll: true }); } catch (e) { /* nicety */ }
  }
  async function startRace(seed) {
    closeCoach();
    setMode("count");
    newRace(seed);
    runTrack = null;
    var my = gen;
    setMsg("Hold ▲ to go!");
    if (!INSTANT) {
      var words = ["3", "2", "1", "GO!"];
      for (var k = 0; k < words.length; k++) {
        countEl.textContent = words[k];
        countEl.className = "cr-count on" + (k === 3 ? " go" : "");
        sfx(k === 3 ? "go" : "tick");
        if (k === 3) break;
        await wait(800);
        if (my !== gen) return;
        countEl.className = "cr-count";
        void countEl.offsetWidth;
      }
    }
    if (my !== gen) return;
    setMode("play");
    running = true;
    setMsg("");
    setTimeout(function () { if (my === gen && countEl.textContent === "GO!") { countEl.textContent = ""; countEl.className = "cr-count"; } }, D(700));
  }
  function wait(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }

  /* The tutorial: six steps on the real game screen, track 0. The car moves only in the steps that ask for a key: the
     physics runs while such a step is up, and the step is done once the asked key was held long enough (TUT_GAS,
     TUT_STEER, TUT_BRAKE steps of 1/50 s). A tap that ends sooner shows the step again. While the car moves, the
     picture sits above the coach's veil (.cr-live), so the player sees it clearly. */
  function holdStep(target, text, index, done) {
    return new Promise(function (resolve) {
      var my = gen, over = false;
      /* a SKIP has already started the race (gen moved on): leave its physics alone */
      function end(r) { if (over) return; over = true; if (my === gen) { running = false; stage.classList.remove("cr-live"); } resolve(r); }
      function show() {
        if (over) return;
        coach.step({ target: target, text: text, wait: "tap", index: index, count: TUT_STEPS }).then(function (r) {
          if (over) return;
          if (r === "tap") { if (!done()) show(); return; }
          if (r === "skip" || r === "closed" || my !== gen) end("skip");
        });
      }
      stage.classList.add("cr-live");
      running = true;
      show();
      (function watch() {
        if (over) return;
        if (my !== gen || !coach) { end("skip"); return; }
        if (done()) { end("done"); return; }
        window.requestAnimationFrame(watch);
      })();
    });
  }
  function replayKeys(key, n) {
    for (var i = 0; i < n; i++) {
      var out = env.step(key);
      steps += 1;
      counts[key] += 1;
      points += out.reward;
    }
    dirty = true;
  }
  async function runTutorial(first) {
    closeCoach();
    setMode("tutorial");
    newRace(TUT_TRACK);
    hud();
    var my = gen, r;
    coach = K.coach({ root: stage, onSkip: finishTutorial, labels: { next: "NEXT", skip: "SKIP" }, arrowNext: false });
    var s = Math.max(1, Math.min(TUT_STEPS, first || 1));
    if (s > 2) replayKeys(GAS, TUT_GAS);
    if (s > 4) replayKeys(LEFT, TUT_STEER);
    if (s > 5) replayKeys(BRAKE, TUT_BRAKE);
    var base = counts.slice();
    hud();
    setMsg("Practice: nothing here counts.");
    if (s <= 1) {
      r = await coach.step({ target: screenEl, text: "Here is the whole track, seen from far above.",
        wait: "next", index: 1, count: TUT_STEPS, pad: 4 });
      if (r !== "next" || my !== gen) return;
    }
    if (s <= 2) {
      r = await holdStep(keyBtn[GAS], "Hold ▲ GAS to drive forward.", 2, function () { return counts[GAS] - base[GAS] >= TUT_GAS; });
      if (r !== "done" || my !== gen) return;
      hud();
    }
    if (s <= 3) {
      r = await coach.step({ target: pointsPill, text: "Every new road tile adds points. Every second costs\u00A05.",
        wait: "next", index: 3, count: TUT_STEPS, pad: 6 });
      if (r !== "next" || my !== gen) return;
    }
    if (s <= 4) {
      r = await holdStep(steerEl, "Hold ◀ or ▶ to steer along the road.", 4,
        function () { return counts[LEFT] + counts[RIGHT] - base[LEFT] - base[RIGHT] >= TUT_STEER; });
      if (r !== "done" || my !== gen) return;
      hud();
    }
    if (s <= 5) {
      r = await holdStep(keyBtn[BRAKE], "Hold ▼ BRAKE to slow down before a sharp bend.", 5,
        function () { return counts[BRAKE] - base[BRAKE] >= TUT_BRAKE; });
      if (r !== "done" || my !== gen) return;
      hud();
    }
    r = await coach.step({ target: null, text: "One key works at a time. Race for 20 seconds!", wait: "next",
      next: "▶ PLAY", index: TUT_STEPS, count: TUT_STEPS, skip: false });
    if (r !== "next" || my !== gen) return;
    finishTutorial();
  }
  function finishTutorial() {
    K.store.set(TUT_KEY, "1");
    releaseAll();
    startRace(titleTrack != null ? titleTrack : pickTrack());
  }

  playBtn.addEventListener("click", function () {
    sfx("cursor");
    if (K.store.get(TUT_KEY)) startRace(track); else runTutorial(1);
  });
  howBtn.addEventListener("click", function () { sfx("cursor"); runTutorial(1); });

  /* a replay of a race on a fresh copy of the gym: the checks compare it with the race on screen */
  function replay(seed, keys) {
    var e = new GYM.CarRacing({ continuous: false }), sum = 0, n = 0, w = "time";
    e.reset(seed);
    for (n = 0; n < keys.length; n++) {
      var out = e.step(keys[n]);
      sum += out.reward;
      if (out.terminated) { w = out.info.lap_finished ? "lap" : "off"; n += 1; break; }
    }
    return { points: sum, steps: n, why: w, tiles: e.tile_visited_count, n: e.track.length };
  }

  fit();
  var scene = K.param("scene");
  if (scene === "1") runTutorial(parseInt(K.param("step"), 10) || 1);
  else if (scene === "2") startRace(pickTrack());
  else showTitle();
  window.requestAnimationFrame(frame);

  window.CarRacingGame = {
    mode: function () { return mode; },
    track: function () { return track; },
    steps: function () { return steps; },
    points: function () { return points; },
    shown: function () { return shown(points); },
    hudPoints: hudPoints,
    why: function () { return why; },
    keys: function () { return log.slice(); },
    held: function () { return held.slice(); },
    counts: function () { return counts.slice(); },
    tiles: function () { return env.tile_visited_count; },
    car: function () {
      var h = env.car.hull, p = h.getPosition(), v = h.getLinearVelocity();
      return { x: p.x, y: p.y, angle: h.getAngle(), speed: Math.hypot(v.x, v.y) };
    },
    replay: replay,
    STARS: STARS,
    MAX_STEPS: MAX,
    TUT_TRACK: TUT_TRACK,
    RUN_TRACK: RUN_TRACK,
    TUT: { gas: TUT_GAS, steer: TUT_STEER, brake: TUT_BRAKE }
  };
})();
