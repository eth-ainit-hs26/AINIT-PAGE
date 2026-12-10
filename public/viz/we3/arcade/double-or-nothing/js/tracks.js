/* tracks.js: the songs of DOUBLE OR NOTHING for ../kit/music.js, written for this game (a bright TV quiz show, with a
   suspense pulse under the questions and a payout jingle at the end).
     title     "Spotlight": a bell flourish, then the theme on chip lead over pad, synth bass and a game-show beat
               (C major, 120 bpm)
     tutorial  the theme slower on whistle, pad, bass and a brushed beat
     play      "Hot Seat": a tenser tune in A minor on a robot lead over a driving beat, a ticking pulse in it
     end       "Payout": bell and pad, a warm finish (F major)
   js/game.js calls Music.setTrack with the screen name; the notation is in ../kit/music.js. */
(function () {
  var M = window.Music;
  if (!M) return;

  function tune(rows, voice) {
    return rows.map(function (r) { var b = { c: r[0] }; b[voice] = r[1]; return b; });
  }
  function put(list, i, more) { Object.keys(more).forEach(function (k) { list[i][k] = more[k]; }); }
  var BELL_IN = "G5 . E5 . C5 - - -";

  /* the theme, 16 bars, C major */
  var THEME = [
    ["C", "C5 - E5 - G5 - E5 D5"],
    ["G", "D5 - - B4 G4 - D5 -"],
    ["Am", "C5 - A4 - E5 - C5 -"],
    ["F", "F5 - - - C5 - A4 -"],
    ["C", "G5 - E5 - C5 - E5 G5"],
    ["F", "A5 - F5 - C5 - F5 -"],
    ["Dm", "D5 - F5 - A5 - F5 -"],
    ["G7", "G5 - - - D5 - B4 -"],
    ["F", "A4 - C5 - F5 - - -"],
    ["G", "B4 - D5 - G5 - - -"],
    ["Em", "E5 - - G5 B5 - G5 -"],
    ["Am", "A5 - - E5 C5 - A4 -"],
    ["F", "F5 - - A5 C6 - A5 -"],
    ["G", "G5 - D5 - B4 - D5 -"],
    ["C", "C5 - E5 - G5 - C6 -"],
    ["G7", "B5 - - - G5 - . ."]
  ];

  /* ====== title: Spotlight ====== */
  var title = tune(THEME, "lead");
  title.unshift({ c: "C", bell: BELL_IN, lead: "", keys: "", bass: "", drums: "" });

  /* ====== tutorial ====== */
  var tutorial = tune(THEME, "lead");

  /* ====== play: Hot Seat ====== */
  var HOT_A = [
    ["Am", "A4 C5 E5 C5 A4 C5 E5 -"],
    ["Dm", "D5 F5 A5 F5 D5 F5 A5 -"],
    ["G", "G4 B4 D5 B4 G4 B4 D5 -"],
    ["C", "C5 E5 G5 E5 C5 - G4 -"],
    ["Am", "E5 - C5 - A4 - C5 -"],
    ["F", "F5 - C5 - A4 - C5 -"],
    ["Dm", "D5 - A4 - F4 - A4 -"],
    ["E7", "Gs4 - B4 - E5 - D5 -"]
  ];
  var HOT_B = [
    ["F", "A4 - - - C5 - - -"],
    ["G", "B4 - - - D5 - - -"],
    ["Am", "C5 - - - E5 - - -"],
    ["E7", "B4 - - - Gs4 - - -"],
    ["Dm", "F4 - A4 - D5 - - -"],
    ["G", "G4 - B4 - D5 - - -"],
    ["F", "A4 - - - C5 - - -"],
    ["E7", "E5 - - - Gs4 - B4 -"]
  ];
  var play = tune(HOT_A.concat(HOT_B), "lead");
  play.unshift({ c: "Am", lead: "", keys: "", drums: "x . . . k . k .", bass: "A1 - - - E2 - - -" });
  for (var i = 0; i <= 8; i += 1) put(play, i, { tick: "" });

  /* ====== end: Payout ====== */
  var end = tune([
    ["F", "A4 - - - C5 - - -"],
    ["Dm", "F5 - - - D5 - - -"],
    ["Bb", "D5 - - - F5 - - -"],
    ["C", "E5 - - - G5 - - -"],
    ["F", "C5 - - - A4 - - -"],
    ["Bb", "D5 - - - F5 - - -"],
    ["C7", "G4 - - - E5 - - -"],
    ["F", ""]
  ], "lead");
  put(end, 7, { bell: "F5 . A5 . C6 - - -" });

  var PAD = { inst: "pad", gain: 0.36, pan: -0.2, rev: 0.3, range: "A3 A4", rootless: true, pat: "C - - - - - - -" };
  var BASS = { inst: "synthbass", gain: 0.9, range: "E2 D3", pat: "R . R . O . R F" };
  var DRUMS = { inst: "kit", gain: 0.85, pan: 0.1, rev: 0.06, pat: ["k h s h k h s h", "k h s h k k s o"] };
  var BELL = { inst: "bell", gain: 0.9, rev: 0.35 };

  M.define({
    title: {
      bpm: 120, swing: 0.52, intro: 1, gain: 0.82, bars: title,
      voices: { lead: { inst: "chip", gain: 1, pan: 0.1, rev: 0.2 }, bell: BELL, keys: PAD, bass: BASS, drums: DRUMS }
    },
    tutorial: {
      bpm: 98, swing: 0.55, gain: 0.82, bars: tutorial,
      voices: {
        lead: { inst: "whistle", gain: 0.9, pan: 0.05, rev: 0.3 }, keys: PAD, bass: BASS,
        drums: { inst: "kit", gain: 0.8, pan: 0.15, rev: 0.08, pat: "k b s b k b s b" }
      }
    },
    play: {
      bpm: 134, intro: 1, gain: 0.76, bars: play,
      voices: {
        lead: { inst: "robot", gain: 0.9, pan: 0.1, rev: 0.2 }, keys: PAD, bass: BASS, drums: DRUMS,
        tick: { inst: "kit", gain: 0.5, pan: -0.15, pat: "w . w . w . w ." }
      }
    },
    end: {
      bpm: 86, gain: 0.88, bars: end,
      voices: {
        lead: { inst: "bell", gain: 0.85, pan: 0.1, rev: 0.4 }, bell: BELL, keys: PAD,
        bass: { inst: "synthbass", gain: 0.8, range: "E2 D3", pat: "R - - - F - - -" },
        drums: { inst: "kit", gain: 0.7, pan: 0.15, rev: 0.08, pat: "k . z_ . s . z_ ." }
      }
    }
  });
})();
