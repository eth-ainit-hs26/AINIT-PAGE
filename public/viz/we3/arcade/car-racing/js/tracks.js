/* tracks.js: the songs of CAR RACING for ../kit/music.js, written for this game (a race against the clock, synth
   rock).
     title     "Green Light": a bell, then brass over pad, synth bass and a rock beat (A minor, 120 bpm)
     tutorial  "Practice Lap": the same chords, slower, marimba over pad and a brushed beat (A minor, 100 bpm)
     play      "Full Throttle": a syncopated square lead over a driving beat, a second half in long notes
               (D minor, 144 bpm)
     end       "Checkered Flag": electric piano and a bell, slow (C major, 84 bpm)
   js/game.js calls Music.setTrack with the screen's name (the countdown plays "play"); the notation is in
   ../kit/music.js. */
(function () {
  var M = window.Music;
  if (!M) return;

  function tune(rows, voice) {
    return rows.map(function (r) { var b = { c: r[0] }; b[voice] = r[1]; return b; });
  }
  function put(list, i, more) { Object.keys(more).forEach(function (k) { list[i][k] = more[k]; }); }

  /* ====== title: Green Light ====== */
  var GREEN = [
    ["Am", "E5 - A5 - C6 - A5 -"],
    ["F", "F5 - A5 - C6 - A5 -"],
    ["C", "E5 - G5 - C6 - G5 -"],
    ["G", "D5 - G5 - B5 - D6 -"],
    ["Am", "C6 - A5 - E5 - A5 B5"],
    ["F", "C6 - A5 - F5 - A5 -"],
    ["C", "G5 - E5 - G5 - C6 -"],
    ["E7", "B5 - Gs5 - E5 - D5 -"]
  ];
  var title = tune(GREEN, "lead");
  title.unshift({ c: "Am", bell: "E5 . A5 . C6 - - -", lead: "", keys: "", bass: "", drums: "" });

  /* ====== tutorial: Practice Lap ====== */
  var tutorial = tune([
    ["Am", "E5 - - - A5 - - -"],
    ["F", "F5 - - - C5 - - -"],
    ["C", "E5 - - - G5 - - -"],
    ["G", "D5 - - - B4 - - -"],
    ["Am", "C5 - - - E5 - - -"],
    ["F", "A5 - - - F5 - - -"],
    ["C", "G5 - - - E5 - - -"],
    ["E7", "Gs5 - - - E5 - - -"]
  ], "lead");

  /* ====== play: Full Throttle ====== */
  var THROTTLE = [
    ["Dm", "D5 . D5 F5 . A5 . F5"],
    ["Bb", "D5 . D5 F5 . Bb5 . F5"],
    ["C", "E5 . E5 G5 . C6 . G5"],
    ["A", "Cs5 . E5 . A5 - - ."],
    ["Dm", "A5 - F5 - D5 - F5 A5"],
    ["Bb", "Bb5 - F5 - D5 - F5 Bb5"],
    ["Gm", "G5 - D5 - Bb4 - D5 G5"],
    ["A7", "E5 - Cs5 - A4 - G5 -"],
    ["Bb", "F5 - - - D5 - - -"],
    ["C", "G5 - - - E5 - - -"],
    ["Am", "A5 - - - E5 - - -"],
    ["Dm", "F5 - - - D5 - - -"],
    ["Gm", "G5 - Bb5 - D6 - - -"],
    ["C", "E5 - G5 - C6 - - -"],
    ["F", "F5 - A5 - C6 - - -"],
    ["A7", "Cs6 - - - A5 - . ."]
  ];
  var play = tune(THROTTLE, "lead");
  play.unshift({ c: "A7", lead: "", keys: "", drums: "x . . . k . k k", bass: "A2 - - - E2 - - -" });

  /* ====== end: Checkered Flag ====== */
  var end = tune([
    ["C", "E5 - - - G5 - - -"],
    ["Am", "C5 - - - E5 - - -"],
    ["F", "A5 - - - F5 - - -"],
    ["G", "D5 - - - B4 - - -"],
    ["C", "G5 - - - E5 - - -"],
    ["F", "C5 - - - A4 - - -"],
    ["G7", "B4 - - - D5 - F5 -"],
    ["C", ""]
  ], "lead");
  put(end, 7, { bell: "G5 . C6 . E6 - - -" });

  var PAD = { inst: "pad", gain: 0.34, pan: -0.2, rev: 0.3, range: "A3 A4", rootless: true, pat: "C - - - - - - -" };
  var BASS = { inst: "synthbass", gain: 0.9, range: "E2 D3", pat: "R . R . R . F O" };
  var ROCK = { inst: "kit", gain: 0.85, pan: 0.1, rev: 0.06, pat: ["k h s h k k s h", "k h s h k h s o"] };
  var BELL = { inst: "bell", gain: 0.9, rev: 0.35 };

  M.define({
    title: {
      bpm: 120, swing: 0.5, intro: 1, gain: 1.12, bars: title,
      voices: { lead: { inst: "brass", gain: 0.9, pan: 0.1, rev: 0.2 }, bell: BELL, keys: PAD, bass: BASS, drums: ROCK }
    },
    tutorial: {
      bpm: 100, swing: 0.55, gain: 1.08, bars: tutorial,
      voices: {
        lead: { inst: "marimba", gain: 0.95, pan: 0.05, rev: 0.25 }, keys: PAD,
        bass: { inst: "synthbass", gain: 0.85, range: "E2 D3", pat: "R - - - F - - -" },
        drums: { inst: "kit", gain: 0.8, pan: 0.15, rev: 0.08, pat: "k b s b k b s b" }
      }
    },
    play: {
      bpm: 144, intro: 1, gain: 1.04, bars: play,
      voices: {
        lead: { inst: "square", gain: 0.85, pan: 0.1, rev: 0.18 }, keys: PAD, bass: BASS, drums: ROCK
      }
    },
    end: {
      bpm: 84, gain: 1.2, bars: end,
      voices: {
        lead: { inst: "epiano", gain: 0.9, pan: 0.1, rev: 0.35 }, bell: BELL, keys: PAD,
        bass: { inst: "synthbass", gain: 0.8, range: "E2 D3", pat: "R - - - F - - -" },
        drums: { inst: "kit", gain: 0.7, pan: 0.15, rev: 0.08, pat: "k . z_ . s . z_ ." }
      }
    }
  });
})();
