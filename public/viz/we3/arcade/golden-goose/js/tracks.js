/* tracks.js: the songs of GOLDEN GOOSE for ../kit/music.js, written for this game (a sunny farm, a bright pastoral
   pop). Modeled structurally on ../ship-or-fix/js/tracks.js; the melodies stay within each bar's chord.
     title     "Golden Morning": a three-note bell, then the theme on chip lead over pad, synth bass and a soft beat
               (D major, 112 bpm)
     tutorial  the theme slower on whistle, pad, bass and a brushed beat (D major)
     play      "Egg Hunt": a lighter tune in G major on marimba lead over a gentle beat
     end       "Market Day": bell and pad, slow (G major)
   js/game.js calls Music.setTrack with the screen's name; the notation is in ../kit/music.js. */
(function () {
  var M = window.Music;
  if (!M) return;

  function tune(rows, voice) {
    return rows.map(function (r) { var b = { c: r[0] }; b[voice] = r[1]; return b; });
  }
  function put(list, i, more) { Object.keys(more).forEach(function (k) { list[i][k] = more[k]; }); }
  var BELL_IN = "D5 . Fs5 . A5 - - -";

  /* the theme, 16 bars, D major */
  var THEME = [
    ["D", "D5 - Fs5 - A5 - Fs5 E5"],
    ["G", "B4 - D5 - G5 - D5 -"],
    ["A", "Cs5 - E5 - A5 - E5 -"],
    ["D", "D5 - - - Fs5 - A5 -"],
    ["Bm", "Fs5 - D5 - B4 - D5 -"],
    ["G", "G5 - B5 - D5 - B4 -"],
    ["A", "A5 - E5 - Cs5 - E5 -"],
    ["D", "D5 - - - A4 - D5 -"],
    ["G", "B4 - D5 - G5 - - -"],
    ["A", "Cs5 - E5 - A5 - - -"],
    ["Bm", "B5 - - Fs5 D5 - B4 -"],
    ["Fsm", "Fs5 - - A5 Cs6 - A5 -"],
    ["G", "G5 - - B5 D6 - B5 -"],
    ["A", "A5 - E5 - Cs5 - E5 -"],
    ["D", "D5 - Fs5 - A5 - D6 -"],
    ["A7", "Cs6 - - - A5 - . ."]
  ];

  /* ====== title: Golden Morning ====== */
  var title = tune(THEME, "lead");
  title.unshift({ c: "D", bell: BELL_IN, lead: "", keys: "", bass: "", drums: "" });

  /* ====== tutorial ====== */
  var tutorial = tune(THEME, "lead");

  /* ====== play: Egg Hunt ====== */
  var HUNT_A = [
    ["G", "G5 B5 D6 B5 G5 B5 D6 -"],
    ["C", "C5 E5 G5 E5 C5 E5 G5 -"],
    ["D", "D5 Fs5 A5 Fs5 D5 Fs5 A5 -"],
    ["G", "G5 B5 D6 B5 G5 - D5 -"],
    ["Em", "E5 - G5 - B5 - G5 -"],
    ["C", "C6 - G5 - E5 - G5 -"],
    ["Am", "A5 - E5 - C5 - E5 -"],
    ["D7", "Fs5 - A5 - C6 - D5 -"]
  ];
  var HUNT_B = [
    ["C", "E5 - - - G5 - - -"],
    ["G", "D5 - - - B4 - - -"],
    ["Am", "C5 - - - E5 - - -"],
    ["D", "Fs5 - - - A5 - - -"],
    ["Em", "E5 - G5 - B5 - - -"],
    ["C", "C5 - E5 - G5 - - -"],
    ["G", "B4 - - - D5 - - -"],
    ["D7", "A4 - - - Fs5 - D5 -"]
  ];
  var play = tune(HUNT_A.concat(HUNT_B), "lead");
  play.unshift({ c: "G", lead: "", keys: "", drums: "x . . . k . k .", bass: "G2 - - - D2 - - -" });
  for (var i = 0; i <= 8; i++) put(play, i, { pluck: "" });

  /* ====== end: Market Day ====== */
  var end = tune([
    ["G", "D5 - - - B4 - - -"],
    ["Em", "G5 - - - E5 - - -"],
    ["C", "E5 - - - G5 - - -"],
    ["D", "Fs5 - - - A5 - - -"],
    ["G", "G5 - - - D5 - - -"],
    ["C", "C5 - - - E5 - - -"],
    ["D7", "A4 - - - Fs5 - - -"],
    ["G", ""]
  ], "lead");
  put(end, 7, { bell: "G5 . B5 . D6 - - -" });

  var PAD = { inst: "pad", gain: 0.36, pan: -0.2, rev: 0.3, range: "A3 A4", rootless: true, pat: "C - - - - - - -" };
  var BASS = { inst: "synthbass", gain: 0.9, range: "E2 D3", pat: "R . R . O . R F" };
  var DRUMS = { inst: "kit", gain: 0.82, pan: 0.1, rev: 0.06, pat: ["k h s h k h s h", "k h s h k k s o"] };
  var BELL = { inst: "bell", gain: 0.9, rev: 0.35 };

  M.define({
    title: {
      bpm: 112, swing: 0.54, intro: 1, gain: 0.82, bars: title,
      voices: { lead: { inst: "chip", gain: 1, pan: 0.1, rev: 0.2 }, bell: BELL, keys: PAD, bass: BASS, drums: DRUMS }
    },
    tutorial: {
      bpm: 94, swing: 0.56, gain: 0.84, bars: tutorial,
      voices: {
        lead: { inst: "whistle", gain: 0.9, pan: 0.05, rev: 0.3 }, keys: PAD, bass: BASS,
        drums: { inst: "kit", gain: 0.8, pan: 0.15, rev: 0.08, pat: "k b s b k b s b" }
      }
    },
    play: {
      bpm: 124, swing: 0.54, intro: 1, gain: 0.8, bars: play,
      voices: {
        lead: { inst: "marimba", gain: 0.95, pan: 0.1, rev: 0.22 }, keys: PAD, bass: BASS, drums: DRUMS,
        pluck: { inst: "pluck", gain: 0.5, pan: -0.15, pat: "a . c . e . c ." }
      }
    },
    end: {
      bpm: 82, gain: 0.9, bars: end,
      voices: {
        lead: { inst: "bell", gain: 0.85, pan: 0.1, rev: 0.4 }, bell: BELL, keys: PAD,
        bass: { inst: "synthbass", gain: 0.8, range: "E2 D3", pat: "R - - - F - - -" },
        drums: { inst: "kit", gain: 0.7, pan: 0.15, rev: 0.08, pat: "k . z_ . s . z_ ." }
      }
    }
  });
})();
