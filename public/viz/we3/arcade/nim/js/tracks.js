/* tracks.js: the songs of NIM for ../kit/music.js, written for this game (a game of stones: wood and pebbles, a
   playful duel).
     title     "Three Heaps": a bell call, then the theme on marimba over pad, bass and a woodblock beat (C major, 108 bpm)
     tutorial  the theme slower on flute, pad, bass and a brushed beat
     play      "Last Stone": a quicker tune in A minor on pluck over a driving beat, clicking pebbles in its second half
     end       "Good Game": vibes and pad, slow (F major)
   js/game.js calls Music.setTrack with the screen's name; the notation is in ../kit/music.js. */
(function () {
  var M = window.Music;
  if (!M) return;

  function tune(rows, voice) {
    return rows.map(function (r) { var b = { c: r[0] }; b[voice] = r[1]; return b; });
  }
  function put(list, i, more) { Object.keys(more).forEach(function (k) { list[i][k] = more[k]; }); }

  /* the theme, 16 bars, C major */
  var THEME = [
    ["C", "E5 - G5 E5 C5 - D5 E5"],
    ["Am", "C5 - A4 - E5 - - -"],
    ["F", "F5 - A5 F5 C5 - F5 -"],
    ["G", "D5 - B4 - G4 - - -"],
    ["C", "G5 - E5 - C6 - G5 -"],
    ["Em", "B4 - E5 - G5 - E5 -"],
    ["F", "A5 - G5 F5 E5 - D5 -"],
    ["G7", "D5 - - F5 B4 - - -"],
    ["Am", "A4 - C5 - E5 - A5 -"],
    ["Dm", "F5 - D5 - A4 - D5 -"],
    ["G", "B4 - D5 - G5 - - -"],
    ["C", "E5 - - G5 C6 - - -"],
    ["F", "C6 - A5 - F5 - A5 -"],
    ["Dm7", "F5 - D5 - C5 - A4 -"],
    ["G7", "B4 - D5 - F5 - G5 -"],
    ["C", "C6 - - - G5 - . ."]
  ];

  /* ====== title: Three Heaps ====== */
  var title = tune(THEME, "lead");
  title.unshift({ c: "C", bell: "G5 . E5 . C5 - - -", lead: "", keys: "", bass: "", drums: "" });

  /* ====== tutorial ====== */
  var tutorial = tune(THEME, "lead");

  /* ====== play: Last Stone ====== */
  var STONE_A = [
    ["Am", "A4 C5 E5 C5 A4 C5 E5 -"],
    ["F", "A4 C5 F5 C5 A4 C5 F5 -"],
    ["C", "G4 C5 E5 C5 G4 C5 E5 -"],
    ["E7", "Gs4 B4 E5 B4 Gs4 - E4 -"],
    ["Am", "E5 - C5 - A4 - C5 -"],
    ["Dm", "F5 - D5 - A4 - D5 -"],
    ["G", "D5 - B4 - G4 - B4 -"],
    ["E7", "Gs4 - B4 - D5 - E5 -"]
  ];
  var STONE_B = [
    ["F", "A5 - - - F5 - - -"],
    ["G", "B5 - - - G5 - - -"],
    ["Em", "G5 - - - E5 - - -"],
    ["Am", "E5 - - - C5 - - -"],
    ["Dm", "D5 - F5 - A5 - - -"],
    ["E", "Gs5 - - - E5 - - -"],
    ["F", "C6 - A5 - F5 - - -"],
    ["E7", "B5 - - - Gs5 - E5 -"]
  ];
  var play = tune(STONE_A.concat(STONE_B), "lead");
  play.unshift({ c: "E7", lead: "", keys: "", drums: "x . . . k . k .", bass: "E2 - - - B2 - - -" });
  for (var i = 0; i <= 8; i++) put(play, i, { pebbles: "" });

  /* ====== end: Good Game ====== */
  var end = tune([
    ["F", "A4 - - - C5 - - -"],
    ["Dm", "F5 - - - D5 - - -"],
    ["Bb", "D5 - - - F5 - - -"],
    ["C", "E5 - - - G5 - - -"],
    ["F", "C5 - - - A4 - - -"],
    ["Bb", "Bb4 - - - D5 - - -"],
    ["C7", "G4 - - - E5 - - -"],
    ["F", ""]
  ], "lead");
  put(end, 7, { bell: "F5 . A5 . C6 - - -" });

  var PAD = { inst: "pad", gain: 0.34, pan: -0.2, rev: 0.3, range: "A3 A4", rootless: true, pat: "C - - - - - - -" };
  var BASS = { inst: "bass", gain: 0.9, range: "E2 D3", pat: "R . F . O . F R" };
  var DRUMS = { inst: "kit", gain: 0.8, pan: 0.1, rev: 0.06, pat: ["k w s w k w s w", "k w s w k k s v"] };
  var BELL = { inst: "bell", gain: 0.9, rev: 0.35 };

  M.define({
    title: {
      bpm: 108, swing: 0.56, intro: 1, gain: 0.8, bars: title,
      voices: { lead: { inst: "marimba", gain: 1, pan: 0.1, rev: 0.2 }, bell: BELL, keys: PAD, bass: BASS, drums: DRUMS }
    },
    tutorial: {
      bpm: 92, swing: 0.56, gain: 0.82, bars: tutorial,
      voices: {
        lead: { inst: "flute", gain: 0.9, pan: 0.05, rev: 0.3 }, keys: PAD, bass: BASS,
        drums: { inst: "kit", gain: 0.8, pan: 0.15, rev: 0.08, pat: "k b s b k b s b" }
      }
    },
    play: {
      bpm: 126, intro: 1, gain: 0.75, bars: play,
      voices: {
        lead: { inst: "pluck", gain: 0.95, pan: 0.1, rev: 0.2 }, keys: PAD, bass: BASS, drums: DRUMS,
        pebbles: { inst: "kit", gain: 0.55, pan: -0.15, pat: "w . v . w v . r" }
      }
    },
    end: {
      bpm: 80, gain: 0.88, bars: end,
      voices: {
        lead: { inst: "vibes", gain: 0.85, pan: 0.1, rev: 0.4 }, bell: BELL, keys: PAD,
        bass: { inst: "bass", gain: 0.8, range: "E2 D3", pat: "R - - - F - - -" },
        drums: { inst: "kit", gain: 0.7, pan: 0.15, rev: 0.08, pat: "k . z_ . s . z_ ." }
      }
    }
  });
})();
