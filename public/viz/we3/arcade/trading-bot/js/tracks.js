/* tracks.js: the TRADING BOT's songs for ../kit/music.js, written for this game (a trading room, light funk).
     title     "Opening Bell": a three-note bell, then the theme on marimba over electric piano, synth bass and a funk
               beat (A minor, 108 bpm)
     tutorial  the theme slower on flute, electric piano, bass and shaker (A minor)
     play      "Ticker": a faster tune in E minor on pluck over a busy beat, the ticker's blips in the first part
     end       "Closing Bell": vibraphone and electric piano, the bell to close (C major)
   js/game.js calls Music.setTrack with the screen's name; the notation is in ../kit/music.js. */
(function () {
  var M = window.Music;
  if (!M) return;

  function tune(rows, voice) {
    return rows.map(function (r) { var b = { c: r[0] }; b[voice] = r[1]; return b; });
  }
  function put(list, i, more) { Object.keys(more).forEach(function (k) { list[i][k] = more[k]; }); }
  var BELL_IN = "E5 . A5 . C6 - - -";

  /* the theme, 16 bars */
  var THEME = [
    ["Am7", "E5 - C5 - A4 - C5 E5"],
    ["D7", "Fs5 - - E5 D5 - A4 -"],
    ["Gmaj7", "G5 - - Fs5 D5 - B4 -"],
    ["Cmaj7", "E5 - - - . . G4 B4"],
    ["Fmaj7", "C5 - A4 - C5 - E5 -"],
    ["E7", "D5 - B4 - Gs4 - B4 -"],
    ["Am7", "A4 - C5 - E5 - G5 -"],
    ["E7", "Gs5 - - - E5 - - -"],
    ["Dm7", "F5 - - E5 D5 - A4 -"],
    ["G7", "B4 - D5 - F5 - - -"],
    ["Cmaj7", "E5 - - D5 C5 - G4 -"],
    ["Am7", "A4 - C5 - E5 - - -"],
    ["Dm7", "D5 - F5 - A5 - - G5"],
    ["G7", "F5 - - D5 B4 - G4 -"],
    ["Cmaj7", "C5 - E5 - G5 - B5 -"],
    ["E7", "B4 - - Gs4 - - . ."]
  ];

  /* ====== title: Opening Bell ====== */
  var title = tune(THEME, "lead");
  title.unshift({ c: "Am7", bell: BELL_IN, lead: "", keys: "", bass: "", drums: "" });

  /* ====== tutorial ====== */
  var tutorial = tune(THEME, "lead");

  /* ====== play: Ticker ====== */
  var TICK_A = [
    ["Em7", "E5 - G5 - B5 - G5 E5"],
    ["Em7", "D5 - - B4 - - . ."],
    ["Cmaj7", "C5 - E5 - G5 - E5 C5"],
    ["D", "D5 - Fs5 - A5 - - -"],
    ["Em7", "B5 - G5 - E5 - D5 -"],
    ["Am7", "C5 - E5 - A5 - G5 -"],
    ["B7", "Fs5 - - Ds5 B4 - - -"],
    ["B7", "A4 - B4 - Ds5 - Fs5 -"]
  ];
  var TICK_B = [
    ["Cmaj7", "G5 - - E5 - - C5 -"],
    ["D", "A5 - - Fs5 - - D5 -"],
    ["Bm7", "Fs5 - - D5 - - B4 -"],
    ["Em7", "G5 - - E5 - - B4 -"],
    ["Am7", "E5 - - C5 - - A4 -"],
    ["D", "Fs5 - - A5 - - D5 -"],
    ["Cmaj7", "E5 - - - G5 - - -"],
    ["B7", "Ds5 - - - Fs5 - B4 -"]
  ];
  var play = tune(TICK_A.concat(TICK_B), "lead");
  play.unshift({ c: "B7", lead: "", keys: "", drums: "", bass: "B2 - - - Fs2 - - -" });
  for (var i = 9; i <= 16; i++) put(play, i, { ticker: "" });

  /* ====== end: Closing Bell ====== */
  var end = tune([
    ["Cmaj7", "E5 - - - G5 - - -"],
    ["Am7", "C5 - - - E5 - - -"],
    ["Dm7", "F5 - - - A5 - - -"],
    ["G7", "B4 - - - D5 - - -"],
    ["Cmaj7", "G5 - - - E5 - - -"],
    ["Fmaj7", "A5 - - - C5 - - -"],
    ["G7", "D5 - - - B4 - - -"],
    ["Cmaj7", ""]
  ], "lead");
  put(end, 7, { bell: "C5 . E5 . G5 - - -" });

  var KEYS = { inst: "epiano", gain: 0.42, pan: -0.2, rev: 0.18, range: "A3 A4", rootless: true, legato: 0.6,
    pat: [". C . C . . C .", ". C . . C . C -"] };
  var BASS = { inst: "synthbass", gain: 0.9, range: "E2 D3", pat: "R . R O . R F ." };
  var DRUMS = { inst: "kit", gain: 0.85, pan: 0.1, rev: 0.06, pat: ["k h s h k k s h", "k h s h k h s o"] };
  var BELL = { inst: "bell", gain: 0.9, rev: 0.35 };

  M.define({
    title: {
      bpm: 108, swing: 0.56, intro: 1, gain: 0.8, bars: title,
      voices: { lead: { inst: "marimba", gain: 1, pan: 0.1, rev: 0.25 }, bell: BELL, keys: KEYS, bass: BASS, drums: DRUMS }
    },
    tutorial: {
      bpm: 92, swing: 0.56, gain: 0.82, bars: tutorial,
      voices: {
        lead: { inst: "flute", gain: 0.9, pan: 0.05, rev: 0.3 }, keys: KEYS, bass: BASS,
        drums: { inst: "kit", gain: 0.8, pan: 0.15, rev: 0.08, pat: "k z s z k z s z" }
      }
    },
    play: {
      bpm: 128, intro: 1, gain: 0.75, bars: play,
      voices: {
        lead: { inst: "pluck", gain: 1, pan: 0.1, rev: 0.22 }, keys: KEYS, bass: BASS, drums: DRUMS,
        ticker: { inst: "kit", gain: 0.6, pan: -0.15, pat: "p . q . p . q ." }
      }
    },
    end: {
      bpm: 88, gain: 0.88, bars: end,
      voices: {
        lead: { inst: "vibes", gain: 1, pan: 0.1, rev: 0.35 }, bell: BELL, keys: KEYS, bass: { inst: "synthbass", gain: 0.8, range: "E2 D3", pat: "R - - - F - - -" },
        drums: { inst: "kit", gain: 0.7, pan: 0.15, rev: 0.08, pat: "k . z_ . s . z_ ." }
      }
    }
  });
})();
