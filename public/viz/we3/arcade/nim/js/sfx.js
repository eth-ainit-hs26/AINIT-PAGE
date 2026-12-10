/* sfx.js: the sound effects of NIM, synthesised with Web Audio (no audio files), on the synth of Ship or Fix's sfx.js.
   They play only while the SOUND button is on (js/music-ui.js calls SFX.setEnabled), so nothing sounds on a fresh load.
     cursor   a button               pick     a stone picked          take     your stones come off
     bot      the bot's stones       think    the bot thinks          round    you win a round
     lost     the bot wins a round   win      a match with a star     loss     a match without one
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
    pick: function (t) { tone("triangle", 880, 1175, t, 0.07, 0.22); },
    take: function (t) { for (var i = 0; i < 3; i++) { hiss(t + i * 0.07, 0.06, 0.2, "bandpass", 2600, 1800); tone("triangle", 420 - i * 40, 300, t + i * 0.07, 0.05, 0.18); } },
    bot: function (t) { for (var i = 0; i < 3; i++) { hiss(t + i * 0.07, 0.06, 0.18, "bandpass", 1500, 1100); tone("triangle", 300 - i * 30, 220, t + i * 0.07, 0.05, 0.18); } },
    think: function (t) { tone("square", 1320, 1320, t, 0.04, 0.1); tone("square", 1568, 1568, t + 0.12, 0.04, 0.1); tone("square", 1760, 1760, t + 0.24, 0.04, 0.1); },
    round: function (t) { tone("square", 784, 784, t, 0.09, 0.24); tone("square", 1047, 1047, t + 0.09, 0.09, 0.24); tone("square", 1319, 1319, t + 0.18, 0.24, 0.24); },
    lost: function (t) { tone("square", 330, 330, t, 0.14, 0.22); tone("square", 262, 247, t + 0.15, 0.3, 0.22); },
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
