/* tracks.js: the songs of WAVERING CUSTOMER for ../kit/music.js, written for this game (a friendly little shop, warm
   pop). Chord-safe: every lead note is a tone of its bar's chord.
     title     "Open for Business": a bell, then the theme on chip lead over pad, synth bass and a pop beat (D major, 112 bpm)
     tutorial  the theme slower on whistle, pad, bass and a soft beat (D major, 94 bpm)
     play      "Browsing": the theme a little faster on robot lead over a driving beat (D major, 128 bpm)
     end       "Till Receipt": bell and pad, slow (G major, 84 bpm)
   js/game.js calls Music.setTrack with the screen name; the notation is in ../kit/music.js. */
(function () {
  var M = window.Music;
  if (!M) return;

  function tune(rows, voice) {
    return rows.map(function (r) { var b = { c: r[0] }; b[voice] = r[1]; return b; });
  }
  function put(list, i, more) { Object.keys(more).forEach(function (k) { list[i][k] = more[k]; }); }
  var BELL_IN = "D5 . A4 . Fs4 - - -";

  /* the theme, 16 bars, D major; every lead note is a chord tone */
  var THEME = [
    ["D", "Fs4 - A4 - D5 - A4 -"],
    ["G", "G4 - B4 - D5 - B4 -"],
    ["A", "A4 - Cs5 - E5 - Cs5 -"],
    ["D", "D5 - A4 - Fs4 - A4 -"],
    ["Bm", "Fs4 - D5 - B4 - Fs4 -"],
    ["G", "D5 - B4 - G4 - B4 -"],
    ["A", "E5 - Cs5 - A4 - E5 -"],
    ["D", "D5 - - - A4 - Fs4 -"],
    ["Bm", "B4 - Fs5 - D5 - B4 -"],
    ["G", "G4 - D5 - B4 - G4 -"],
    ["A", "Cs5 - E5 - A5 - E5 -"],
    ["D", "Fs5 - D5 - A4 - Fs4 -"],
    ["G", "B4 - D5 - G5 - D5 -"],
    ["A", "A4 - E5 - Cs5 - A4 -"],
    ["D", "D5 - Fs5 - A5 - Fs5 -"],
    ["A", "E5 - - - A4 - . ."]
  ];

  /* ====== title: Open for Business ====== */
  var title = tune(THEME, "lead");
  title.unshift({ c: "D", bell: BELL_IN, lead: "", keys: "", bass: "", drums: "" });

  /* ====== tutorial ====== */
  var tutorial = tune(THEME, "lead");

  /* ====== play: Browsing ====== */
  var play = tune(THEME, "lead");
  play.unshift({ c: "D", lead: "", keys: "", drums: "x . . . k . k .", bass: "D2 - - - A2 - - -" });

  /* ====== end: Till Receipt ====== */
  var end = tune([
    ["G", "B4 - - - D5 - - -"],
    ["D", "A4 - - - Fs5 - - -"],
    ["Em", "G4 - - - E5 - - -"],
    ["A", "Cs5 - - - E5 - - -"],
    ["G", "D5 - - - B4 - - -"],
    ["C", "E5 - - - G5 - - -"],
    ["D", "Fs5 - - - A5 - - -"],
    ["G", ""]
  ], "lead");
  put(end, 7, { bell: "G5 . B5 . D6 - - -" });

  var PAD = { inst: "pad", gain: 0.36, pan: -0.2, rev: 0.3, range: "A3 A4", rootless: true, pat: "C - - - - - - -" };
  var BASS = { inst: "synthbass", gain: 0.9, range: "D2 D3", pat: "R . R . O . R F" };
  var DRUMS = { inst: "kit", gain: 0.85, pan: 0.1, rev: 0.06, pat: ["k h s h k h s h", "k h s h k k s o"] };
  var BELL = { inst: "bell", gain: 0.9, rev: 0.35 };

  M.define({
    title: {
      bpm: 112, swing: 0.54, intro: 1, gain: 0.82, bars: title,
      voices: { lead: { inst: "chip", gain: 1, pan: 0.1, rev: 0.2 }, bell: BELL, keys: PAD, bass: BASS, drums: DRUMS }
    },
    tutorial: {
      bpm: 94, swing: 0.56, gain: 0.82, bars: tutorial,
      voices: {
        lead: { inst: "whistle", gain: 0.9, pan: 0.05, rev: 0.3 }, keys: PAD, bass: BASS,
        drums: { inst: "kit", gain: 0.8, pan: 0.15, rev: 0.08, pat: "k b s b k b s b" }
      }
    },
    play: {
      bpm: 128, swing: 0.52, intro: 1, gain: 0.78, bars: play,
      voices: {
        lead: { inst: "robot", gain: 0.9, pan: 0.1, rev: 0.2 }, keys: PAD, bass: BASS, drums: DRUMS
      }
    },
    end: {
      bpm: 84, gain: 0.88, bars: end,
      voices: {
        lead: { inst: "bell", gain: 0.85, pan: 0.1, rev: 0.4 }, bell: BELL, keys: PAD,
        bass: { inst: "synthbass", gain: 0.8, range: "D2 D3", pat: "R - - - F - - -" },
        drums: { inst: "kit", gain: 0.7, pan: 0.15, rev: 0.08, pat: "k . z_ . s . z_ ." }
      }
    }
  });
})();
