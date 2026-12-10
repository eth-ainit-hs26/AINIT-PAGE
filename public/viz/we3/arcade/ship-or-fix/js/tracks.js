/* tracks.js: the songs of SHIP OR FIX for ../kit/music.js, written for this game (a small software studio, bright
   pop with a countdown feel).
     title     "Launch Day": a three-note bell, then the theme on chip lead over pad, synth bass and a pop beat
               (D major, 116 bpm)
     tutorial  the theme slower on whistle, pad, bass and a brushed beat (D major)
     play      "Sprint": a faster tune in E minor on robot lead over a driving beat, the blips of a build in its
               second half
     end       "Release Notes": bell and pad, slow (G major)
   js/game.js calls Music.setTrack with the screen's name; the notation is in ../kit/music.js. */
(function () {
  var M = window.Music;
  if (!M) return;

  function tune(rows, voice) {
    return rows.map(function (r) { var b = { c: r[0] }; b[voice] = r[1]; return b; });
  }
  function put(list, i, more) { Object.keys(more).forEach(function (k) { list[i][k] = more[k]; }); }
  var BELL_IN = "A5 . Fs5 . D5 - - -";

  /* the theme, 16 bars, D major */
  var THEME = [
    ["D", "D5 - Fs5 - A5 - Fs5 E5"],
    ["A", "E5 - - Cs5 A4 - E5 -"],
    ["Bm", "D5 - B4 - Fs5 - D5 -"],
    ["G", "G5 - - - D5 - B4 -"],
    ["D", "A5 - Fs5 - D5 - Fs5 A5"],
    ["G", "B5 - G5 - D5 - G5 -"],
    ["Em", "E5 - G5 - B5 - G5 -"],
    ["A7", "A5 - - - E5 - Cs5 -"],
    ["G", "B4 - D5 - G5 - - -"],
    ["A", "Cs5 - E5 - A5 - - -"],
    ["Fsm", "Fs5 - - A5 Cs6 - A5 -"],
    ["Bm", "B5 - - Fs5 D5 - B4 -"],
    ["G", "G5 - - B5 D6 - B5 -"],
    ["A", "A5 - E5 - Cs5 - E5 -"],
    ["D", "D5 - Fs5 - A5 - D6 -"],
    ["A7", "Cs6 - - - A5 - . ."]
  ];

  /* ====== title: Launch Day ====== */
  var title = tune(THEME, "lead");
  title.unshift({ c: "D", bell: BELL_IN, lead: "", keys: "", bass: "", drums: "" });

  /* ====== tutorial ====== */
  var tutorial = tune(THEME, "lead");

  /* ====== play: Sprint ====== */
  var SPRINT_A = [
    ["Em", "E5 G5 B5 G5 E5 G5 B5 -"],
    ["C", "C5 E5 G5 E5 C5 E5 G5 -"],
    ["G", "D5 G5 B5 G5 D5 G5 B5 -"],
    ["D", "D5 Fs5 A5 Fs5 D5 - A4 -"],
    ["Em", "B5 - G5 - E5 - G5 -"],
    ["C", "C6 - G5 - E5 - G5 -"],
    ["Am", "A5 - E5 - C5 - E5 -"],
    ["B7", "Ds5 - Fs5 - A5 - B5 -"]
  ];
  var SPRINT_B = [
    ["C", "E5 - - - G5 - - -"],
    ["D", "Fs5 - - - A5 - - -"],
    ["Bm", "D5 - - - Fs5 - - -"],
    ["Em", "E5 - - - B4 - - -"],
    ["Am", "C5 - E5 - A5 - - -"],
    ["D", "D5 - Fs5 - A5 - - -"],
    ["C", "G5 - - - E5 - - -"],
    ["B7", "Fs5 - - - Ds5 - B4 -"]
  ];
  var play = tune(SPRINT_A.concat(SPRINT_B), "lead");
  play.unshift({ c: "B7", lead: "", keys: "", drums: "x . . . k . k .", bass: "B2 - - - Fs2 - - -" });
  for (var i = 0; i <= 8; i++) put(play, i, { build: "" });

  /* ====== end: Release Notes ====== */
  var end = tune([
    ["G", "B4 - - - D5 - - -"],
    ["Em", "G5 - - - E5 - - -"],
    ["C", "E5 - - - G5 - - -"],
    ["D", "Fs5 - - - A5 - - -"],
    ["G", "D5 - - - B4 - - -"],
    ["C", "C5 - - - E5 - - -"],
    ["D7", "A4 - - - Fs5 - - -"],
    ["G", ""]
  ], "lead");
  put(end, 7, { bell: "G5 . B5 . D6 - - -" });

  var PAD = { inst: "pad", gain: 0.36, pan: -0.2, rev: 0.3, range: "A3 A4", rootless: true, pat: "C - - - - - - -" };
  var BASS = { inst: "synthbass", gain: 0.9, range: "E2 D3", pat: "R . R . O . R F" };
  var DRUMS = { inst: "kit", gain: 0.85, pan: 0.1, rev: 0.06, pat: ["k h s h k h s h", "k h s h k k s o"] };
  var BELL = { inst: "bell", gain: 0.9, rev: 0.35 };

  M.define({
    title: {
      bpm: 116, swing: 0.52, intro: 1, gain: 0.8, bars: title,
      voices: { lead: { inst: "chip", gain: 1, pan: 0.1, rev: 0.2 }, bell: BELL, keys: PAD, bass: BASS, drums: DRUMS }
    },
    tutorial: {
      bpm: 96, swing: 0.55, gain: 0.82, bars: tutorial,
      voices: {
        lead: { inst: "whistle", gain: 0.9, pan: 0.05, rev: 0.3 }, keys: PAD, bass: BASS,
        drums: { inst: "kit", gain: 0.8, pan: 0.15, rev: 0.08, pat: "k b s b k b s b" }
      }
    },
    play: {
      bpm: 132, intro: 1, gain: 0.75, bars: play,
      voices: {
        lead: { inst: "robot", gain: 0.9, pan: 0.1, rev: 0.2 }, keys: PAD, bass: BASS, drums: DRUMS,
        build: { inst: "kit", gain: 0.55, pan: -0.15, pat: "q . p . q p . p" }
      }
    },
    end: {
      bpm: 84, gain: 0.88, bars: end,
      voices: {
        lead: { inst: "bell", gain: 0.85, pan: 0.1, rev: 0.4 }, bell: BELL, keys: PAD,
        bass: { inst: "synthbass", gain: 0.8, range: "E2 D3", pat: "R - - - F - - -" },
        drums: { inst: "kit", gain: 0.7, pan: 0.15, rev: 0.08, pat: "k . z_ . s . z_ ." }
      }
    }
  });
})();
