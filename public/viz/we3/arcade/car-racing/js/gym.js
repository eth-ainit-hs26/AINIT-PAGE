/* gym.js: Gymnasium 1.4.0's CarRacing-v3 (gymnasium/envs/box2d/car_racing.py and car_dynamics.py) translated line by
   line into JavaScript, on planck.js 1.5.1 (vendor/planck.min.js, MIT), a JavaScript translation of Box2D 2.3.
   Gymnasium runs Box2D 2.3.10 through pybox2d. window.CarRacingGym in the browser (load planck first), module.exports
   in Node (the checks in tools/).

   In the order of the Python files: numpy's random numbers (SeedSequence, PCG64, Generator.uniform), so that reset(k)
   builds the track of Gymnasium's reset(seed=k); the constants; FrictionDetector; CarRacing (reset, _create_track,
   step, render of the human window, 1000 x 800 px); Car (gas, brake, steer, step, draw).

   Where planck and Box2D 2.3 differ, this file does what Box2D 2.3 does:
     f32         Box2D stores float32: every number Python hands to Box2D or reads from it goes through Math.fround.
     wake23      Box2D 2.3's SetAwake(true) changes nothing on an awake body; planck's restarts the sleep clock.
     setMotorSpeed23   Box2D 2.3's SetMotorSpeed always wakes both bodies; planck's skips an unchanged speed.
     bodyAngle   Box2D keeps a body's starting angle as given; planck stores atan2(sin, cos) of it.
   The world steps with Math.fround(1 / 50), the float32 time step Box2D receives.

   Kept out: the 96 x 96 picture the agent sees (STATE_W, STATE_H), domain_randomize, the Python checks of the
   action. tools/compare.mjs runs this file against Gymnasium (../CLAUDE.md, section Checks). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("../vendor/planck.min.js"));
  else root.CarRacingGym = factory(root.planck);
})(typeof self !== "undefined" ? self : this, function (planck) {
  "use strict";

  var Vec2 = planck.Vec2;
  var f32 = Math.fround;

  /* ================= numpy: SeedSequence, PCG64, Generator.uniform (numpy/random/bit_generator.pyx, _pcg64.pyx,
     pcg64.h, distributions.c). gymnasium.utils.seeding.np_random(seed) is Generator(PCG64(SeedSequence(seed))). */
  var INIT_A = 0x43b0d7e5, MULT_A = 0x931e8875, INIT_B = 0x8b51f9dd, MULT_B = 0x58f38ded;
  var MIX_MULT_L = 0xca01f9dd, MIX_MULT_R = 0x4973f715, XSHIFT = 16, POOL_SIZE = 4;

  function mul32(a, b) { return Math.imul(a, b) >>> 0; }
  function hashmix(value, hc) {
    value = (value ^ hc[0]) >>> 0;
    hc[0] = mul32(hc[0], MULT_A);
    value = mul32(value, hc[0]);
    return (value ^ (value >>> XSHIFT)) >>> 0;
  }
  function mix(x, y) {
    var result = (mul32(MIX_MULT_L, x) - mul32(MIX_MULT_R, y)) >>> 0;
    return (result ^ (result >>> XSHIFT)) >>> 0;
  }
  /* _coerce_to_uint32_array(n) for an integer n >= 0: its 32-bit words, lowest first ([0] for 0) */
  function uint32Words(n) {
    var big = BigInt(n), words = [];
    if (big === BigInt(0)) words.push(0);
    while (big > BigInt(0)) {
      words.push(Number(big & BigInt(0xFFFFFFFF)));
      big = big >> BigInt(32);
    }
    return words;
  }
  function SeedSequence(entropy) {
    this.entropy = entropy;
    var ent = uint32Words(entropy), pool = [0, 0, 0, 0], hc = [INIT_A], i, s, d;
    for (i = 0; i < POOL_SIZE; i++) pool[i] = hashmix(i < ent.length ? ent[i] : 0, hc);
    for (s = 0; s < POOL_SIZE; s++) {
      for (d = 0; d < POOL_SIZE; d++) if (s !== d) pool[d] = mix(pool[d], hashmix(pool[s], hc));
    }
    for (s = POOL_SIZE; s < ent.length; s++) {
      for (d = 0; d < POOL_SIZE; d++) pool[d] = mix(pool[d], hashmix(ent[s], hc));
    }
    this.pool = pool;
  }
  /* generate_state(n_words, np.uint64): 2 n_words uint32 words, paired little-endian */
  SeedSequence.prototype.generate_state64 = function (nWords) {
    var hc = INIT_B, w32 = [], out = [], i, v;
    for (i = 0; i < 2 * nWords; i++) {
      v = this.pool[i % POOL_SIZE];
      v = (v ^ hc) >>> 0;
      hc = mul32(hc, MULT_B);
      v = mul32(v, hc);
      w32.push((v ^ (v >>> XSHIFT)) >>> 0);
    }
    for (i = 0; i < nWords; i++) out.push((BigInt(w32[2 * i + 1]) << BigInt(32)) | BigInt(w32[2 * i]));
    return out;
  };

  var B64 = BigInt(64), MASK64 = (BigInt(1) << B64) - BigInt(1), MASK128 = (BigInt(1) << BigInt(128)) - BigInt(1);
  var PCG_MULT = (BigInt("0x2360ED051FC65DA4") << B64) | BigInt("0x4385DF649FCCF645");
  function PCG64(seedSeq) {
    var val = seedSeq.generate_state64(4);
    var initstate = (val[0] << B64) | val[1], initseq = (val[2] << B64) | val[3];
    this.state = BigInt(0);                                   /* pcg_setseq_128_srandom_r */
    this.inc = ((initseq << BigInt(1)) | BigInt(1)) & MASK128;
    this._step();
    this.state = (this.state + initstate) & MASK128;
    this._step();
  }
  PCG64.prototype._step = function () { this.state = (this.state * PCG_MULT + this.inc) & MASK128; };
  /* pcg_setseq_128_xsl_rr_64_random_r: step, then XSL RR output of the new state */
  PCG64.prototype.random_raw = function () {
    this._step();
    var s = this.state, x = ((s >> B64) ^ s) & MASK64, rot = Number(s >> BigInt(122));
    return ((x >> BigInt(rot)) | (x << BigInt((64 - rot) & 63))) & MASK64;
  };
  PCG64.prototype.next_double = function () {
    return Number(this.random_raw() >> BigInt(11)) * (1.0 / 9007199254740992.0);
  };
  function Generator(seed) { this.bit_generator = new PCG64(new SeedSequence(seed)); }
  Generator.prototype.random = function () { return this.bit_generator.next_double(); };
  /* random_uniform: lower + range * next_double */
  Generator.prototype.uniform = function (low, high) {
    var rng = high - low;
    return low + rng * this.bit_generator.next_double();
  };
  /* np_random(None): fresh entropy, 128 bits */
  function entropySeed() {
    var w = new Uint32Array(4), s = BigInt(0), i;
    if (typeof crypto !== "undefined" && crypto.getRandomValues) crypto.getRandomValues(w);
    else for (i = 0; i < 4; i++) w[i] = Math.floor(Math.random() * 4294967296);
    for (i = 0; i < 4; i++) s = (s << BigInt(32)) | BigInt(w[i]);
    return s;
  }

  /* ================= Box2D 2.3 behaviour on planck ================= */
  function wake23(body) { if (!body.isAwake()) body.setAwake(true); }
  function setMotorSpeed23(joint, speed) {
    wake23(joint.getBodyA());
    wake23(joint.getBodyB());
    joint.m_motorSpeed = f32(speed);
  }
  /* b2World::CreateBody with b2BodyDef { type, position, angle } */
  function createBody(world, type, x, y, angle) {
    var a = f32(angle);
    var body = world.createBody({ type: type, position: Vec2(f32(x), f32(y)), angle: a });
    body.m_sweep.a = a;
    body.m_sweep.a0 = a;
    return body;
  }
  function polygon(points) {
    return new planck.Polygon(points.map(function (p) { return Vec2(f32(p[0]), f32(p[1])); }));
  }
  function pyIndex(i, n) { return i < 0 ? i + n : i; }
  function sign(x) { return x > 0 ? 1 : (x < 0 ? -1 : (x === 0 ? 0 : NaN)); }

  /* ================= car_racing.py ================= */
  var STATE_W = 96, STATE_H = 96, VIDEO_W = 600, VIDEO_H = 400, WINDOW_W = 1000, WINDOW_H = 800;
  var SCALE = 6.0;
  var TRACK_RAD = 900 / SCALE;
  var PLAYFIELD = 2000 / SCALE;
  var FPS = 50;
  var ZOOM = 2.7;
  var TRACK_DETAIL_STEP = 21 / SCALE;
  var TRACK_TURN_RATE = 0.31;
  var TRACK_WIDTH = 40 / SCALE;
  var BORDER = 8 / SCALE;
  var BORDER_MIN_COUNT = 4;
  var GRASS_DIM = PLAYFIELD / 20.0;
  var MAX_SHAPE_DIM = Math.max(GRASS_DIM, TRACK_WIDTH, TRACK_DETAIL_STEP) * Math.sqrt(2) * ZOOM * SCALE;

  function FrictionDetector(env, lap_complete_percent) {
    this.env = env;
    this.lap_complete_percent = lap_complete_percent;
  }
  FrictionDetector.prototype.BeginContact = function (contact) { this._contact(contact, true); };
  FrictionDetector.prototype.EndContact = function (contact) { this._contact(contact, false); };
  FrictionDetector.prototype._contact = function (contact, begin) {
    var tile = null, obj = null;
    var u1 = contact.getFixtureA().getBody().getUserData();
    var u2 = contact.getFixtureB().getBody().getUserData();
    if (u1 && "road_friction" in u1) { tile = u1; obj = u2; }
    if (u2 && "road_friction" in u2) { tile = u2; obj = u1; }
    if (!tile) return;
    /* inherit tile color from env: tile.color[:] = road_color, the array that road_poly shares */
    var rc = this.env.road_color;
    tile.color[0] = rc[0]; tile.color[1] = rc[1]; tile.color[2] = rc[2];
    if (!obj || !("tiles" in obj)) return;
    if (begin) {
      obj.tiles.add(tile);
      if (!tile.road_visited) {
        tile.road_visited = true;
        this.env.reward += 1000.0 / this.env.track.length;
        this.env.tile_visited_count += 1;
        /* Lap is considered completed if enough % of the track was covered */
        if (tile.idx === 0 && this.env.tile_visited_count / this.env.track.length > this.lap_complete_percent) {
          this.env.new_lap = true;
        }
      }
    } else {
      obj.tiles.delete(tile);
    }
  };

  /* opts: { continuous (true, as Gymnasium), lap_complete_percent (0.95) } */
  function CarRacing(opts) {
    opts = opts || {};
    this.continuous = opts.continuous !== undefined ? !!opts.continuous : true;
    this.lap_complete_percent = opts.lap_complete_percent !== undefined ? opts.lap_complete_percent : 0.95;
    this._init_colors();
    this.contactListener = new FrictionDetector(this, this.lap_complete_percent);
    this.world = new planck.World({ gravity: Vec2(0, 0) });
    var env = this;
    this.world.on("begin-contact", function (c) { env.contactListener.BeginContact(c); });
    this.world.on("end-contact", function (c) { env.contactListener.EndContact(c); });
    this.road = null;
    this.car = null;
    this.reward = 0.0;
    this.prev_reward = 0.0;
    this.new_lap = false;
    this.np_random = null;
  }

  CarRacing.prototype._destroy = function () {
    if (!this.road || !this.road.length) return;
    for (var i = 0; i < this.road.length; i++) this.world.destroyBody(this.road[i]);
    this.road = [];
    this.car.destroy();
  };

  CarRacing.prototype._init_colors = function () {
    this.road_color = [102, 102, 102];
    this.bg_color = [102, 204, 102];
    this.grass_color = [102, 230, 102];
  };

  CarRacing.prototype._create_track = function () {
    var CHECKPOINTS = 12, c, alpha, rad, noise;

    /* Create checkpoints */
    var checkpoints = [];
    for (c = 0; c < CHECKPOINTS; c++) {
      noise = this.np_random.uniform(0, 2 * Math.PI * 1 / CHECKPOINTS);
      alpha = 2 * Math.PI * c / CHECKPOINTS + noise;
      rad = this.np_random.uniform(TRACK_RAD / 3, TRACK_RAD);
      if (c === 0) {
        alpha = 0;
        rad = 1.5 * TRACK_RAD;
      }
      if (c === CHECKPOINTS - 1) {
        alpha = 2 * Math.PI * c / CHECKPOINTS;
        this.start_alpha = 2 * Math.PI * (-0.5) / CHECKPOINTS;
        rad = 1.5 * TRACK_RAD;
      }
      checkpoints.push([alpha, rad * Math.cos(alpha), rad * Math.sin(alpha)]);
    }
    this.road = [];

    /* Go from one checkpoint to another to create track */
    var x = 1.5 * TRACK_RAD, y = 0, beta = 0;
    var dest_i = 0, laps = 0, track = [], no_freeze = 2500, visited_other_side = false;
    var dest_alpha, dest_x, dest_y, failed, cp;
    while (true) {
      alpha = Math.atan2(y, x);
      if (visited_other_side && alpha > 0) {
        laps += 1;
        visited_other_side = false;
      }
      if (alpha < 0) {
        visited_other_side = true;
        alpha += 2 * Math.PI;
      }
      while (true) { /* Find destination from checkpoints */
        failed = true;
        while (true) {
          cp = checkpoints[dest_i % checkpoints.length];
          dest_alpha = cp[0]; dest_x = cp[1]; dest_y = cp[2];
          if (alpha <= dest_alpha) {
            failed = false;
            break;
          }
          dest_i += 1;
          if (dest_i % checkpoints.length === 0) break;
        }
        if (!failed) break;
        alpha -= 2 * Math.PI;
      }
      var r1x = Math.cos(beta);
      var r1y = Math.sin(beta);
      var p1x = -r1y;
      var p1y = r1x;
      var dest_dx = dest_x - x; /* vector towards destination */
      var dest_dy = dest_y - y;
      /* destination vector projected on rad: */
      var proj = r1x * dest_dx + r1y * dest_dy;
      while (beta - alpha > 1.5 * Math.PI) beta -= 2 * Math.PI;
      while (beta - alpha < -1.5 * Math.PI) beta += 2 * Math.PI;
      var prev_beta = beta;
      proj *= SCALE;
      if (proj > 0.3) beta -= Math.min(TRACK_TURN_RATE, Math.abs(0.001 * proj));
      if (proj < -0.3) beta += Math.min(TRACK_TURN_RATE, Math.abs(0.001 * proj));
      x += p1x * TRACK_DETAIL_STEP;
      y += p1y * TRACK_DETAIL_STEP;
      track.push([alpha, prev_beta * 0.5 + beta * 0.5, x, y]);
      if (laps > 4) break;
      no_freeze -= 1;
      if (no_freeze === 0) break;
    }

    /* Find closed loop range i1..i2, first loop should be ignored, second is OK */
    var i1 = -1, i2 = -1, i = track.length, pass_through_start;
    while (true) {
      i -= 1;
      if (i === 0) return false; /* Failed */
      pass_through_start = track[i][0] > this.start_alpha && track[i - 1][0] <= this.start_alpha;
      if (pass_through_start && i2 === -1) {
        i2 = i;
      } else if (pass_through_start && i1 === -1) {
        i1 = i;
        break;
      }
    }
    track = track.slice(i1, i2 - 1);

    var first_beta = track[0][1];
    var first_perp_x = Math.cos(first_beta);
    var first_perp_y = Math.sin(first_beta);
    /* Length of perpendicular jump to put together head and tail */
    var last = track[track.length - 1];
    var gx = first_perp_x * (track[0][2] - last[2]), gy = first_perp_y * (track[0][3] - last[3]);
    var well_glued_together = Math.sqrt(gx * gx + gy * gy);
    if (well_glued_together > TRACK_DETAIL_STEP) return false;

    /* Red-white border on hard turns */
    var n = track.length, border = [], neg, good, oneside, beta1, beta2;
    for (i = 0; i < n; i++) border.push(false);
    for (i = 0; i < n; i++) {
      good = true;
      oneside = 0;
      for (neg = 0; neg < BORDER_MIN_COUNT; neg++) {
        beta1 = track[pyIndex(i - neg - 0, n)][1];
        beta2 = track[pyIndex(i - neg - 1, n)][1];
        good = good && Math.abs(beta1 - beta2) > TRACK_TURN_RATE * 0.2;
        oneside += sign(beta1 - beta2);
      }
      good = good && Math.abs(oneside) === BORDER_MIN_COUNT;
      border[i] = good;
    }
    for (i = 0; i < n; i++) {
      for (neg = 0; neg < BORDER_MIN_COUNT; neg++) border[pyIndex(i - neg, n)] = border[pyIndex(i - neg, n)] || border[i];
    }

    /* Create tiles */
    for (i = 0; i < n; i++) {
      var a = track[i], b = track[pyIndex(i - 1, n)];
      beta1 = a[1]; var x1 = a[2], y1 = a[3];
      beta2 = b[1]; var x2 = b[2], y2 = b[3];
      var road1_l = [x1 - TRACK_WIDTH * Math.cos(beta1), y1 - TRACK_WIDTH * Math.sin(beta1)];
      var road1_r = [x1 + TRACK_WIDTH * Math.cos(beta1), y1 + TRACK_WIDTH * Math.sin(beta1)];
      var road2_l = [x2 - TRACK_WIDTH * Math.cos(beta2), y2 - TRACK_WIDTH * Math.sin(beta2)];
      var road2_r = [x2 + TRACK_WIDTH * Math.cos(beta2), y2 + TRACK_WIDTH * Math.sin(beta2)];
      var vertices = [road1_l, road1_r, road2_r, road2_l];
      var t = createBody(this.world, "static", 0, 0, 0);
      t.createFixture(polygon(vertices), { isSensor: true });
      t.setUserData(t);
      c = 0.01 * (i % 3) * 255;
      t.color = [this.road_color[0] + c, this.road_color[1] + c, this.road_color[2] + c];
      t.road_visited = false;
      t.road_friction = 1.0;
      t.idx = i;
      this.road_poly.push([[road1_l, road1_r, road2_r, road2_l], t.color]);
      this.road.push(t);
      if (border[i]) {
        var side = sign(beta2 - beta1);
        var b1_l = [x1 + side * TRACK_WIDTH * Math.cos(beta1), y1 + side * TRACK_WIDTH * Math.sin(beta1)];
        var b1_r = [x1 + side * (TRACK_WIDTH + BORDER) * Math.cos(beta1), y1 + side * (TRACK_WIDTH + BORDER) * Math.sin(beta1)];
        var b2_l = [x2 + side * TRACK_WIDTH * Math.cos(beta2), y2 + side * TRACK_WIDTH * Math.sin(beta2)];
        var b2_r = [x2 + side * (TRACK_WIDTH + BORDER) * Math.cos(beta2), y2 + side * (TRACK_WIDTH + BORDER) * Math.sin(beta2)];
        this.road_poly.push([[b1_l, b1_r, b2_r, b2_l], i % 2 === 0 ? [255, 255, 255] : [255, 0, 0]]);
      }
    }
    this.track = track;
    return true;
  };

  /* reset(seed): Gymnasium's reset(seed=seed); without a seed the generator goes on (a fresh one the first time).
     Returns what step(null) returns. */
  CarRacing.prototype.reset = function (seed) {
    if (seed !== undefined && seed !== null) this.np_random = new Generator(seed);
    else if (!this.np_random) this.np_random = new Generator(entropySeed());
    this._destroy();
    this.contactListener = new FrictionDetector(this, this.lap_complete_percent);
    this.reward = 0.0;
    this.prev_reward = 0.0;
    this.tile_visited_count = 0;
    this.t = 0.0;
    this.new_lap = false;
    this.road_poly = [];
    while (true) {
      if (this._create_track()) break;
    }
    this.car = new Car(this.world, this.track[0][1], this.track[0][2], this.track[0][3]);
    return this.step(null);
  };

  /* step(action): action null (the step inside reset), 0 to 4 when continuous is false (0 do nothing, 1 steer right,
     2 steer left, 3 gas, 4 brake), [steer, gas, brake] when continuous. Returns { reward, terminated, truncated, info };
     the time limit of 1000 steps (TimeLimit of CarRacing-v3) is the caller's. */
  CarRacing.prototype.step = function (action) {
    var has = action !== null && action !== undefined;
    if (has) {
      if (this.continuous) {
        this.car.steer(-action[0]);
        this.car.gas(action[1]);
        this.car.brake(action[2]);
      } else {
        if (!(action === 0 || action === 1 || action === 2 || action === 3 || action === 4)) {
          throw new Error("you passed the invalid action `" + action + "`. The supported action_space is `Discrete(5)`");
        }
        this.car.steer(-0.6 * (action === 1 ? 1 : 0) + 0.6 * (action === 2 ? 1 : 0));
        this.car.gas(0.2 * (action === 3 ? 1 : 0));
        this.car.brake(0.8 * (action === 4 ? 1 : 0));
      }
    }

    this.car.step(1.0 / FPS);
    this.world.step(f32(1.0 / FPS), 6 * 30, 2 * 30);
    this.t += 1.0 / FPS;

    var step_reward = 0, terminated = false, truncated = false, info = {};
    if (has) { /* First step without action, called from reset() */
      this.reward -= 0.1;
      this.car.fuel_spent = 0.0;
      step_reward = this.reward - this.prev_reward;
      this.prev_reward = this.reward;
      if (this.tile_visited_count === this.track.length || this.new_lap) {
        /* Termination due to finishing lap */
        terminated = true;
        info.lap_finished = true;
      }
      var p = this.car.hull.getPosition(), x = f32(p.x), y = f32(p.y);
      if (Math.abs(x) > PLAYFIELD || Math.abs(y) > PLAYFIELD) {
        terminated = true;
        info.lap_finished = false;
        step_reward = -100;
      }
    }
    return { reward: step_reward, terminated: terminated, truncated: truncated, info: info };
  };

  /* ================= the picture of render_mode "human", 1000 x 800 px =================
     render(ctx): ctx draws in a 1000 x 800 space (the caller scales it). Gymnasium draws the road and the car on a
     surface and flips it upside down; here every y of that surface becomes WINDOW_H - y. */
  function rgb(c) { return "rgb(" + Math.trunc(c[0]) + "," + Math.trunc(c[1]) + "," + Math.trunc(c[2]) + ")"; }
  function View(zoom, translation, angle) {
    this.zoom = zoom; this.tx = translation[0]; this.ty = translation[1];
    this.cos = Math.cos(angle); this.sin = Math.sin(angle);
  }
  /* pygame.math.Vector2(c).rotate_rad(angle), then * zoom + translation */
  View.prototype.map = function (c) {
    return [(c[0] * this.cos - c[1] * this.sin) * this.zoom + this.tx, (c[0] * this.sin + c[1] * this.cos) * this.zoom + this.ty];
  };
  function pathFlipped(ctx, pts) {
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) {
      if (i === 0) ctx.moveTo(pts[i][0], WINDOW_H - pts[i][1]);
      else ctx.lineTo(pts[i][0], WINDOW_H - pts[i][1]);
    }
    ctx.closePath();
  }
  /* gfxdraw.aapolygon and gfxdraw.filled_polygon: the fill and a one-pixel outline of the same colour */
  function drawColoredPolygon(ctx, view, poly, color, clip) {
    var pts = poly.map(function (c) { return view.map(c); });
    var show = !clip || pts.some(function (q) {
      return -MAX_SHAPE_DIM <= q[0] && q[0] <= WINDOW_W + MAX_SHAPE_DIM && -MAX_SHAPE_DIM <= q[1] && q[1] <= WINDOW_H + MAX_SHAPE_DIM;
    });
    if (!show) return;
    var s = rgb(color);
    pathFlipped(ctx, pts);
    ctx.fillStyle = s;
    ctx.fill();
    ctx.strokeStyle = s;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  CarRacing.prototype.render = function (ctx) {
    var hull = this.car.hull, hp = hull.getPosition();
    ctx.save();
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, WINDOW_W, WINDOW_H);
    /* computing transformations */
    var angle = -f32(hull.m_sweep.a);
    /* Animating first second zoom. */
    var zoom = 0.1 * SCALE * Math.max(1 - this.t, 0) + ZOOM * SCALE * Math.min(this.t, 1);
    var scroll_x = -f32(hp.x) * zoom;
    var scroll_y = -f32(hp.y) * zoom;
    var ca = Math.cos(angle), sa = Math.sin(angle);
    var trans = [WINDOW_W / 2 + (scroll_x * ca - scroll_y * sa), WINDOW_H / 4 + (scroll_x * sa + scroll_y * ca)];
    var view = new View(zoom, trans, angle);
    ctx.lineJoin = "miter";
    this._render_road(ctx, view);
    this.car.draw(ctx, view, true);
    this._render_indicators(ctx, WINDOW_W, WINDOW_H);
    ctx.font = "bold 42px FreeSans, 'Helvetica Neue', Helvetica, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(formatScore(this.reward), 60, WINDOW_H - WINDOW_H * 2.5 / 40.0);
    ctx.restore();
  };

  CarRacing.prototype._render_road = function (ctx, view) {
    var bounds = PLAYFIELD, x, y, k;
    var field = [[bounds, bounds], [bounds, -bounds], [-bounds, -bounds], [-bounds, bounds]];
    /* draw background */
    drawColoredPolygon(ctx, view, field, this.bg_color, false);
    /* draw grass patches */
    for (x = -20; x < 20; x += 2) {
      for (y = -20; y < 20; y += 2) {
        drawColoredPolygon(ctx, view, [
          [GRASS_DIM * x + GRASS_DIM, GRASS_DIM * y + 0],
          [GRASS_DIM * x + 0, GRASS_DIM * y + 0],
          [GRASS_DIM * x + 0, GRASS_DIM * y + GRASS_DIM],
          [GRASS_DIM * x + GRASS_DIM, GRASS_DIM * y + GRASS_DIM]
        ], this.grass_color, true);
      }
    }
    /* draw road */
    for (k = 0; k < this.road_poly.length; k++) drawColoredPolygon(ctx, view, this.road_poly[k][0], this.road_poly[k][1], true);
  };

  CarRacing.prototype._render_indicators = function (ctx, W, H) {
    var s = W / 40.0, h = H / 40.0, car = this.car;
    function fillPoly(pts, color) {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      ctx.fillStyle = rgb(color);
      ctx.fill();
    }
    fillPoly([[W, H], [W, H - 5 * h], [0, H - 5 * h], [0, H]], [0, 0, 0]);
    function vertical_ind(place, val) {
      return [[place * s, H - (h + h * val)], [(place + 1) * s, H - (h + h * val)], [(place + 1) * s, H - h], [(place + 0) * s, H - h]];
    }
    function horiz_ind(place, val) {
      return [[(place + 0) * s, H - 4 * h], [(place + val) * s, H - 4 * h], [(place + val) * s, H - 2 * h], [(place + 0) * s, H - 2 * h]];
    }
    var v = car.hull.getLinearVelocity(), vx = f32(v.x), vy = f32(v.y);
    var true_speed = Math.sqrt(vx * vx + vy * vy);
    /* simple wrapper to render if the indicator value is above a threshold */
    function render_if_min(value, points, color) { if (Math.abs(value) > 1e-4) fillPoly(points, color); }
    render_if_min(true_speed, vertical_ind(5, 0.02 * true_speed), [255, 255, 255]);
    /* ABS sensors */
    render_if_min(car.wheels[0].omega, vertical_ind(7, 0.01 * car.wheels[0].omega), [0, 0, 255]);
    render_if_min(car.wheels[1].omega, vertical_ind(8, 0.01 * car.wheels[1].omega), [0, 0, 255]);
    render_if_min(car.wheels[2].omega, vertical_ind(9, 0.01 * car.wheels[2].omega), [51, 0, 255]);
    render_if_min(car.wheels[3].omega, vertical_ind(10, 0.01 * car.wheels[3].omega), [51, 0, 255]);
    var ja = f32(car.wheels[0].joint.getJointAngle());
    render_if_min(ja, horiz_ind(20, -10.0 * ja), [0, 255, 0]);
    var av = f32(car.hull.getAngularVelocity());
    render_if_min(av, horiz_ind(30, -0.8 * av), [255, 0, 0]);
  };

  /* f"{reward:04.0f}": rounded half to even, a minus sign for any negative value (-0.4 gives -000), width 4 */
  function formatScore(x) {
    var fl = Math.floor(x), d = x - fl, r = d > 0.5 ? fl + 1 : (d < 0.5 ? fl : (fl % 2 === 0 ? fl : fl + 1));
    var neg = x < 0 || Object.is(x, -0), digits = String(Math.abs(r));
    var width = neg ? 3 : 4;
    while (digits.length < width) digits = "0" + digits;
    return (neg ? "-" : "") + digits;
  }

  /* ================= car_dynamics.py ================= */
  var SIZE = 0.02;
  var ENGINE_POWER = 100000000 * SIZE * SIZE;
  var WHEEL_MOMENT_OF_INERTIA = 4000 * SIZE * SIZE;
  var FRICTION_LIMIT = 1000000 * SIZE * SIZE; /* friction ~= mass ~= size^2 (calculated implicitly using density) */
  var WHEEL_R = 27;
  var WHEEL_W = 14;
  var WHEELPOS = [[-55, +80], [+55, +80], [-55, -82], [+55, -82]];
  var HULL_POLY1 = [[-60, +130], [+60, +130], [+60, +110], [-60, +110]];
  var HULL_POLY2 = [[-15, +120], [+15, +120], [+20, +20], [-20, 20]];
  var HULL_POLY3 = [[+25, +20], [+50, -10], [+50, -40], [+20, -90], [-20, -90], [-50, -40], [-50, -10], [-25, +20]];
  var HULL_POLY4 = [[-50, -120], [+50, -120], [+50, -90], [-50, -90]];
  var WHEEL_COLOR = [0, 0, 0];
  var WHEEL_WHITE = [77, 77, 77];
  var MUD_COLOR = [102, 102, 0];

  function Particle(color, poly, grass) {
    this.color = color;
    this.poly = poly;
    this.grass = grass;
    this.ttl = 1;
  }

  function Car(world, init_angle, init_x, init_y) {
    this.world = world;
    this.hull = createBody(world, "dynamic", init_x, init_y, init_angle);
    [HULL_POLY1, HULL_POLY2, HULL_POLY3, HULL_POLY4].forEach(function (poly) {
      this.hull.createFixture(polygon(poly.map(function (v) { return [v[0] * SIZE, v[1] * SIZE]; })), { density: 1.0 });
    }, this);
    this.hull.color = [0.8, 0.0, 0.0];
    this.wheels = [];
    this.fuel_spent = 0.0;
    var WHEEL_POLY = [[-WHEEL_W, +WHEEL_R], [+WHEEL_W, +WHEEL_R], [+WHEEL_W, -WHEEL_R], [-WHEEL_W, -WHEEL_R]];
    for (var k = 0; k < WHEELPOS.length; k++) {
      var wx = WHEELPOS[k][0], wy = WHEELPOS[k][1];
      var front_k = wy > 0 ? 1.0 : 1.0;
      var w = createBody(world, "dynamic", init_x + wx * SIZE, init_y + wy * SIZE, init_angle);
      w.createFixture(polygon(WHEEL_POLY.map(function (v) { return [v[0] * front_k * SIZE, v[1] * front_k * SIZE]; })), {
        density: f32(0.1),
        filterCategoryBits: 0x0020,
        filterMaskBits: 0x001,
        restitution: 0.0
      });
      w.wheel_rad = front_k * WHEEL_R * SIZE;
      w.color = WHEEL_COLOR;
      w.gas = 0.0;
      w.brake = 0.0;
      w.steer = 0.0;
      w.phase = 0.0; /* wheel angle */
      w.omega = 0.0; /* angular velocity */
      w.skid_start = null;
      w.skid_particle = null;
      w.joint = world.createJoint(new planck.RevoluteJoint({
        localAnchorA: Vec2(f32(wx * SIZE), f32(wy * SIZE)),
        localAnchorB: Vec2(0, 0),
        referenceAngle: 0,
        enableMotor: true,
        enableLimit: true,
        maxMotorTorque: f32(180 * 900 * SIZE * SIZE),
        motorSpeed: 0,
        lowerAngle: f32(-0.4),
        upperAngle: f32(+0.4)
      }, this.hull, w));
      w.tiles = new Set();
      w.setUserData(w);
      this.wheels.push(w);
    }
    this.drawlist = this.wheels.concat([this.hull]);
    this.particles = []; /* deque(maxlen=30) */
  }

  /* control: rear wheel drive. gas is clipped between 0 and 1. */
  Car.prototype.gas = function (gas) {
    gas = Math.min(Math.max(gas, 0), 1);
    for (var k = 2; k < 4; k++) {
      var w = this.wheels[k];
      var diff = gas - w.gas;
      if (diff > 0.1) diff = 0.1; /* gradually increase, but stop immediately */
      w.gas += diff;
    }
  };
  /* control: brake. More than 0.9 blocks the wheels to zero rotation */
  Car.prototype.brake = function (b) {
    for (var k = 0; k < this.wheels.length; k++) this.wheels[k].brake = b;
  };
  /* control: steer, -1..1 target position, it takes time to rotate steering wheel from side-to-side */
  Car.prototype.steer = function (s) {
    this.wheels[0].steer = s;
    this.wheels[1].steer = s;
  };

  Car.prototype.step = function (dt) {
    for (var k = 0; k < this.wheels.length; k++) {
      var w = this.wheels[k];
      /* Steer each wheel */
      var jangle = f32(w.joint.getJointAngle());
      var dir = sign(w.steer - jangle);
      var val = Math.abs(w.steer - jangle);
      setMotorSpeed23(w.joint, dir * Math.min(50.0 * val, 3.0));

      /* Position => friction_limit */
      var grass = true;
      var friction_limit = FRICTION_LIMIT * 0.6; /* Grass friction if no tile */
      w.tiles.forEach(function (tile) {
        friction_limit = Math.max(friction_limit, FRICTION_LIMIT * tile.road_friction);
        grass = false;
      });

      /* Force: GetWorldVector((0, 1)) and ((1, 0)) are (-s, c) and (c, s) of the wheel's rotation */
      var q = w.getTransform().q;
      var forw = [f32(-q.s), f32(q.c)];
      var side = [f32(q.c), f32(q.s)];
      var lv = w.getLinearVelocity(), v0 = f32(lv.x), v1 = f32(lv.y);
      var vf = forw[0] * v0 + forw[1] * v1; /* forward speed */
      var vs = side[0] * v0 + side[1] * v1; /* side speed */

      /* add small coef not to divide by zero */
      w.omega += dt * ENGINE_POWER * w.gas / WHEEL_MOMENT_OF_INERTIA / (Math.abs(w.omega) + 5.0);
      this.fuel_spent += dt * ENGINE_POWER * w.gas;

      if (w.brake >= 0.9) {
        w.omega = 0;
      } else if (w.brake > 0) {
        var BRAKE_FORCE = 15; /* radians per second */
        var bdir = -sign(w.omega);
        var bval = BRAKE_FORCE * w.brake;
        if (Math.abs(bval) > Math.abs(w.omega)) bval = Math.abs(w.omega); /* low speed => same as = 0 */
        w.omega += bdir * bval;
      }
      w.phase += w.omega * dt;

      var vr = w.omega * w.wheel_rad; /* rotating wheel speed */
      var f_force = -vf + vr; /* force direction is direction of speed difference */
      var p_force = -vs;

      /* Random coefficient to cut oscillations in few steps (have no effect on friction_limit) */
      f_force *= 205000 * SIZE * SIZE;
      p_force *= 205000 * SIZE * SIZE;
      var force = Math.sqrt(f_force * f_force + p_force * p_force);

      /* Skid trace. pybox2d's w.position is a live view of the wheel's position (tools/probe_box2d.py), so the
         skid_start kept one step earlier reads the current position when the particle is made. */
      if (Math.abs(force) > 2.0 * friction_limit) {
        var wp = w.getPosition();
        if (w.skid_particle && w.skid_particle.grass === grass && w.skid_particle.poly.length < 30) {
          w.skid_particle.poly.push([f32(wp.x), f32(wp.y)]);
        } else if (w.skid_start === null) {
          w.skid_start = true;
        } else {
          w.skid_particle = this._create_particle([f32(wp.x), f32(wp.y)], [f32(wp.x), f32(wp.y)], grass);
          w.skid_start = null;
        }
      } else {
        w.skid_start = null;
        w.skid_particle = null;
      }

      if (Math.abs(force) > friction_limit) {
        f_force /= force;
        p_force /= force;
        force = friction_limit; /* Correct physics here */
        f_force *= force;
        p_force *= force;
      }

      w.omega -= dt * f_force * w.wheel_rad / WHEEL_MOMENT_OF_INERTIA;

      w.applyForceToCenter(Vec2(f32(p_force * side[0] + f_force * forw[0]), f32(p_force * side[1] + f_force * forw[1])), true);
    }
  };

  Car.prototype.draw = function (ctx, view, draw_particles) {
    var k, i, pts;
    if (draw_particles) {
      for (k = 0; k < this.particles.length; k++) {
        var p = this.particles[k];
        pts = p.poly.map(function (c) { return view.map(c); });
        ctx.beginPath();
        for (i = 0; i < pts.length; i++) {
          if (i === 0) ctx.moveTo(pts[i][0], WINDOW_H - pts[i][1]);
          else ctx.lineTo(pts[i][0], WINDOW_H - pts[i][1]);
        }
        ctx.strokeStyle = rgb(p.color);
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    for (k = 0; k < this.drawlist.length; k++) {
      var obj = this.drawlist[k];
      var xf = obj.getTransform();
      for (var f = obj.getFixtureList(); f; f = f.getNext()) {
        var verts = f.getShape().m_vertices;
        pts = verts.map(function (v) { return view.map(xfMul(xf, v.x, v.y)); });
        pathFlipped(ctx, pts);
        ctx.fillStyle = rgb(obj.color.map(function (c) { return Math.trunc(c * 255); }));
        ctx.fill();
        if (!("phase" in obj)) continue;
        var a1 = obj.phase;
        var a2 = obj.phase + 1.2; /* radians */
        var s1 = Math.sin(a1), s2 = Math.sin(a2), c1 = Math.cos(a1), c2 = Math.cos(a2);
        if (s1 > 0 && s2 > 0) continue;
        if (s1 > 0) c1 = sign(c1);
        if (s2 > 0) c2 = sign(c2);
        var white_poly = [
          [-WHEEL_W * SIZE, +WHEEL_R * c1 * SIZE],
          [+WHEEL_W * SIZE, +WHEEL_R * c1 * SIZE],
          [+WHEEL_W * SIZE, +WHEEL_R * c2 * SIZE],
          [-WHEEL_W * SIZE, +WHEEL_R * c2 * SIZE]
        ];
        pts = white_poly.map(function (v) { return view.map(xfMul(xf, v[0], v[1])); });
        pathFlipped(ctx, pts);
        ctx.fillStyle = rgb(WHEEL_WHITE);
        ctx.fill();
      }
    }
  };
  function xfMul(xf, x, y) { return [xf.q.c * x - xf.q.s * y + xf.p.x, xf.q.s * x + xf.q.c * y + xf.p.y]; }

  Car.prototype._create_particle = function (point1, point2, grass) {
    var p = new Particle(!grass ? WHEEL_COLOR : MUD_COLOR, [[point1[0], point1[1]], [point2[0], point2[1]]], grass);
    this.particles.push(p);
    if (this.particles.length > 30) this.particles.shift();
    return p;
  };

  Car.prototype.destroy = function () {
    this.world.destroyBody(this.hull);
    this.hull = null;
    for (var k = 0; k < this.wheels.length; k++) this.world.destroyBody(this.wheels[k]);
    this.wheels = [];
  };

  /* For the checks and the game: the numbers Python reads from Box2D, as Python reads them */
  CarRacing.prototype.snapshot = function () {
    var car = this.car, h = car.hull, hp = h.getPosition(), hv = h.getLinearVelocity();
    return {
      t: this.t, reward: this.reward, tiles: this.tile_visited_count, n: this.track.length,
      hull: [f32(hp.x), f32(hp.y), f32(h.m_sweep.a), f32(hv.x), f32(hv.y), f32(h.getAngularVelocity())],
      wheels: car.wheels.map(function (w) {
        var p = w.getPosition(), v = w.getLinearVelocity();
        return [f32(p.x), f32(p.y), f32(w.m_sweep.a), f32(v.x), f32(v.y), f32(w.getAngularVelocity()), w.omega, w.phase,
          f32(w.joint.getJointAngle()), w.tiles.size];
      })
    };
  };

  return {
    CarRacing: CarRacing,
    Car: Car,
    FrictionDetector: FrictionDetector,
    SeedSequence: SeedSequence,
    PCG64: PCG64,
    Generator: Generator,
    formatScore: formatScore,
    WINDOW_W: WINDOW_W, WINDOW_H: WINDOW_H, FPS: FPS, PLAYFIELD: PLAYFIELD, STATE_W: STATE_W, STATE_H: STATE_H,
    VIDEO_W: VIDEO_W, VIDEO_H: VIDEO_H, MAX_STEPS: 1000
  };
});
