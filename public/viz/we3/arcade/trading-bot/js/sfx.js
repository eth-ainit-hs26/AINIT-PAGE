/* sfx.js: the TRADING BOT's sound effects, synthesised with Web Audio (no audio files), on the synth of Last-Minute
   Pricing's sfx.js. They play only while the SOUND button is on (js/music-ui.js calls SFX.setEnabled), so nothing
   sounds on a fresh load.
     cursor   a button               buy      a share bought          wait     a day of waiting
     tick     tomorrow's price lands up       the share sold higher   down     the share sold lower
     sparkle  a new best day         win      a game with a star      loss     a game without one
   SFX.play(name), SFX.setEnabled(on), SFX.isEnabled(). */
(function () {
  var ctx = null, master = null, noiseBuf = null, enabled = false;

  function ensure() {
    if (ctx) return ctx;
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
    master = ctx.createGain();
    master.gain.value = 0.3;
    master.connect(ctx.destination);
    var sr = ctx.sampleRate;
    noiseBuf = ctx.createBuffer(1, Math.floor(sr * 1.6), sr);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }
  function tone(type, f0, f1, t, dur, peak) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.008);
    g.gain.setValueAtTime(peak, t + Math.max(0.01, dur - 0.04));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  function hiss(t, dur, peak, filter, f0, f1) {
    var n = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    n.buffer = noiseBuf;
    f.type = filter;
    f.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + Math.min(0.25, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(f).connect(g).connect(master);
    n.start(t);
    n.stop(t + dur + 0.02);
  }

  var SOUNDS = {
    cursor: function (t) { tone("square", 660, 660, t, 0.045, 0.2); tone("square", 990, 990, t + 0.03, 0.05, 0.18); },
    buy: function (t) { tone("square", 784, 784, t, 0.06, 0.2); tone("square", 1047, 1047, t + 0.06, 0.06, 0.2); hiss(t + 0.1, 0.18, 0.12, "highpass", 3000); },
    wait: function (t) { tone("triangle", 440, 440, t, 0.12, 0.16); tone("triangle", 392, 392, t + 0.14, 0.18, 0.14); },
    tick: function (t) { for (var i = 0; i < 4; i++) tone("square", 1200, 1200, t + i * 0.07, 0.025, 0.1); tone("triangle", 220, 440, t + 0.3, 0.12, 0.22); },
    up: function (t) { tone("square", 988, 988, t, 0.07, 0.22); tone("square", 1319, 1319, t + 0.07, 0.22, 0.22); },
    down: function (t) { tone("triangle", 392, 330, t, 0.22, 0.22); tone("triangle", 330, 262, t + 0.24, 0.32, 0.22); },
    sparkle: function (t) {
      var n = [784, 988, 1175, 1568];
      for (var i = 0; i < n.length; i++) tone("triangle", n[i], n[i], t + i * 0.07, 0.16, 0.25);
    },
    win: function (t) {
      var n = [523.25, 659.25, 783.99, 1046.5];
      for (var i = 0; i < n.length; i++) tone("square", n[i], n[i], t + i * 0.11, 0.16, 0.3);
      tone("square", 261.63, 261.63, t + 0.33, 0.3, 0.2);
    },
    loss: function (t) {
      var n = [392, 311.13, 261.63];
      for (var i = 0; i < n.length; i++) tone("square", n[i], n[i], t + i * 0.16, 0.22, 0.26);
    }
  };

  function play(name) {
    if (!enabled || !SOUNDS[name]) return;
    var c = ensure();
    if (!c || c.state === "suspended") return;
    try { SOUNDS[name](c.currentTime); } catch (e) { /* sound is a nicety */ }
  }
  window.SFX = { play: play, setEnabled: function (b) { enabled = !!b; }, isEnabled: function () { return enabled; } };
})();
