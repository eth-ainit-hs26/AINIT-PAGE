/* art.js: the drawings of DOUBLE OR NOTHING as SVG strings, window.DonArt. Flat, saturated, light, navy outlines, in
   the look of the other arcade games (../kit). A TV quiz show: a presenter (the HOST) with a microphone, a mystery
   question card that flips to a tick or a cross, the money ladder of coins and bags, and the glyphs of the two moves.
   Colours (../../COLOR.md, Double or Nothing): ANSWER #2F6BFF (RUN's blue), STOP #FF9E1B (SERVICE's amber), the money
   ladder gold #FFC531, a wrong answer / OVER red #C0262D. Each colour also carries a shape and a word. */
(function () {
  "use strict";
  var NAVY = "#1E1442";
  var COL = {
    ANSWER: { fill: "#2F6BFF", soft: "#E1E9FF", ink: "#2456D6", dark: "#1F4FCC" },
    STOP: { fill: "#FF9E1B", soft: "#FFEFD6", ink: "#A35F00", dark: "#C27400" },
    GOLD: { fill: "#FFC531", dark: "#D9A514", soft: "#FFF0C2" },
    RIGHT: { fill: "#22A35A", dark: "#157A42" },
    WRONG: { fill: "#C0262D", dark: "#8E1C22" }
  };

  function svg(vb, body, cls) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" class="' + (cls || "") + '" aria-hidden="true">' + body + "</svg>";
  }
  function sparkle(color) {
    return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 C22 15 25 18 38 20 C25 22 22 25 20 38 C18 25 15 22 2 20 C15 18 18 15 20 2 Z" fill="' + (color || "#FFC531") + '" stroke="' + NAVY + '" stroke-width="2"/></svg>';
  }

  /* ==== the host: a cheerful game-show presenter with a microphone, viewBox 132 x 150 ====
     mood "plain", "happy", "cheer" (eyes shut, big grin), "oops" (wince), "win" (star eyes) */
  function host(mood) {
    var o = 'stroke="' + NAVY + '" stroke-width="3.2" stroke-linejoin="round"';
    var skin = "#F6C89B", skinDark = "#E0A878", hair = "#5A3A22", suit = "#5B2DB0", suitDark = "#43218A";
    var eyes, mouth, brows = "";
    if (mood === "cheer") {
      eyes = '<path d="M50 62 q6 -7 12 0 M70 62 q6 -7 12 0" fill="none" stroke="' + NAVY + '" stroke-width="3.4" stroke-linecap="round"/>';
      mouth = '<path d="M54 74 q12 14 24 0 q-12 5 -24 0 Z" fill="#B3262E" stroke="' + NAVY + '" stroke-width="2.6" stroke-linejoin="round"/>';
    } else if (mood === "oops") {
      eyes = '<path d="M50 60 l12 5 M82 60 l-12 5" fill="none" stroke="' + NAVY + '" stroke-width="3.4" stroke-linecap="round"/>';
      mouth = '<ellipse cx="66" cy="76" rx="6.5" ry="5" fill="#B3262E" stroke="' + NAVY + '" stroke-width="2.6"/>';
      brows = '<path d="M48 50 l12 4 M84 50 l-12 4" fill="none" stroke="' + NAVY + '" stroke-width="2.6" stroke-linecap="round"/>';
    } else if (mood === "win") {
      eyes = starSmall(56, 61, 7) + starSmall(76, 61, 7);
      mouth = '<path d="M52 72 q14 16 28 0 q-14 6 -28 0 Z" fill="#B3262E" stroke="' + NAVY + '" stroke-width="2.6" stroke-linejoin="round"/>';
    } else if (mood === "happy") {
      eyes = '<circle cx="56" cy="61" r="4.2" fill="' + NAVY + '"/><circle cx="76" cy="61" r="4.2" fill="' + NAVY + '"/><circle cx="57.4" cy="59.4" r="1.4" fill="#FFFFFF"/><circle cx="77.4" cy="59.4" r="1.4" fill="#FFFFFF"/>';
      mouth = '<path d="M54 72 q12 11 24 0" fill="none" stroke="' + NAVY + '" stroke-width="3.2" stroke-linecap="round"/>';
    } else {
      eyes = '<circle cx="56" cy="61" r="4.2" fill="' + NAVY + '"/><circle cx="76" cy="61" r="4.2" fill="' + NAVY + '"/><circle cx="57.4" cy="59.4" r="1.4" fill="#FFFFFF"/><circle cx="77.4" cy="59.4" r="1.4" fill="#FFFFFF"/>';
      mouth = '<path d="M56 73 q10 6 20 0" fill="none" stroke="' + NAVY + '" stroke-width="3" stroke-linecap="round"/>';
    }
    return svg("0 0 132 150",
      '<ellipse cx="66" cy="145" rx="46" ry="5" fill="' + NAVY + '" opacity="0.15"/>' +
      /* body / suit */
      '<path d="M30 150 V120 Q30 96 66 96 Q102 96 102 120 V150 Z" fill="' + suit + '" ' + o + '/>' +
      '<path d="M66 96 L54 120 L66 128 L78 120 Z" fill="#FFFFFF" ' + o + '/>' +
      '<path d="M60 112 L66 118 L72 112 L70 124 H62 Z" fill="' + COL.GOLD.fill + '" stroke="' + NAVY + '" stroke-width="2"/>' +
      /* collar */
      '<path d="M54 98 L66 110 L54 118 Z M78 98 L66 110 L78 118 Z" fill="#FFFFFF" ' + o + '/>' +
      /* neck */
      '<rect x="58" y="86" width="16" height="12" fill="' + skinDark + '"/>' +
      /* head */
      '<path d="M40 56 Q40 30 66 30 Q92 30 92 56 Q92 82 66 86 Q40 82 40 56 Z" fill="' + skin + '" ' + o + '/>' +
      '<path d="M40 52 Q44 28 66 28 Q88 28 92 52 Q84 44 66 44 Q48 44 40 52 Z" fill="' + hair + '" ' + o + '/>' +
      '<ellipse cx="45" cy="64" rx="4.5" ry="5.5" fill="#F4A9A0" opacity="0.6"/><ellipse cx="87" cy="64" rx="4.5" ry="5.5" fill="#F4A9A0" opacity="0.6"/>' +
      brows + eyes + mouth +
      /* microphone in hand */
      '<g transform="rotate(18 98 108)"><rect x="94" y="96" width="9" height="26" rx="4" fill="#9AA7BC" stroke="' + NAVY + '" stroke-width="2.6"/>' +
      '<circle cx="98.5" cy="92" r="10" fill="' + NAVY + '"/><circle cx="98.5" cy="92" r="10" fill="none" stroke="' + NAVY + '" stroke-width="2.6"/>' +
      '<path d="M93 89 h11 M93 93 h11" stroke="#7E8AA0" stroke-width="1.6"/></g>',
      "don-host");
  }
  function starSmall(x, y, r) {
    return '<path d="M' + x + " " + (y - r) + " " + (x + r * 0.3) + " " + (y - r * 0.3) + " " + (x + r) + " " + (y - r * 0.3) +
      " " + (x + r * 0.45) + " " + (y + r * 0.2) + " " + (x + r * 0.62) + " " + (y + r) + " " + x + " " + (y + r * 0.45) +
      " " + (x - r * 0.62) + " " + (y + r) + " " + (x - r * 0.45) + " " + (y + r * 0.2) + " " + (x - r) + " " + (y - r * 0.3) +
      " " + (x - r * 0.3) + " " + (y - r * 0.3) + ' Z" fill="' + COL.GOLD.fill + '" stroke="' + NAVY + '" stroke-width="1.6" stroke-linejoin="round"/>';
  }

  /* ==== the question card, viewBox 120 x 150. state: "q" a big mystery ?, "right" a tick, "wrong" a cross ==== */
  function card(state) {
    var top = state === "right" ? COL.RIGHT.fill : state === "wrong" ? COL.WRONG.fill : COL.GOLD.fill;
    var o = 'stroke="' + NAVY + '" stroke-width="3.4" stroke-linejoin="round"';
    var mark;
    if (state === "right") {
      mark = '<path d="M38 80 L54 98 L86 56" fill="none" stroke="' + COL.RIGHT.fill + '" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>';
    } else if (state === "wrong") {
      mark = '<path d="M42 56 L80 98 M80 56 L42 98" fill="none" stroke="' + COL.WRONG.fill + '" stroke-width="11" stroke-linecap="round"/>';
    } else {
      mark = '<text x="60" y="104" text-anchor="middle" font-family="Lilita One, system-ui, sans-serif" font-size="78" fill="' + COL.GOLD.dark + '">?</text>';
    }
    return svg("0 0 120 150",
      '<rect x="12" y="16" width="100" height="124" rx="16" fill="#C9D3E6"/>' +
      '<rect x="10" y="12" width="100" height="124" rx="16" fill="#FFFFFF" ' + o + '/>' +
      '<path d="M10 28 Q10 12 26 12 H94 Q110 12 110 28 V38 H10 Z" fill="' + top + '" ' + o + '/>' +
      '<circle cx="24" cy="25" r="3.1" fill="#FFFFFF"/><circle cx="34" cy="25" r="3.1" fill="#FFFFFF"/><circle cx="44" cy="25" r="3.1" fill="#FFFFFF"/>' +
      mark, "don-card");
  }

  /* ==== a coin and a money bag for the ladder rungs ==== */
  function coin() {
    return '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13.5" fill="#FFC531" stroke="' + NAVY + '" stroke-width="3"/>' +
      '<circle cx="16" cy="16" r="8" fill="none" stroke="#D9A514" stroke-width="2.5"/><text x="16" y="21" text-anchor="middle" font-family="Lilita One, system-ui, sans-serif" font-size="13" fill="#B4870C">$</text></svg>';
  }
  function bag() {
    return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M14 11 L12 5 H28 L26 11 Z" fill="#E7B32A" stroke="' + NAVY + '" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M13 11 Q4 20 7 30 Q9 37 20 37 Q31 37 33 30 Q36 20 27 11 Z" fill="#FFC531" stroke="' + NAVY + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<text x="20" y="30" text-anchor="middle" font-family="Lilita One, system-ui, sans-serif" font-size="15" fill="#B4870C">$</text>' +
      '<path d="M13 11 H27" stroke="' + NAVY + '" stroke-width="2.6" stroke-linecap="round"/></svg>';
  }
  /* a treasure chest for the top prize, viewBox 48 x 40 */
  function chest() {
    return '<svg viewBox="0 0 48 40" aria-hidden="true"><path d="M6 16 Q6 6 24 6 Q42 6 42 16 V20 H6 Z" fill="' + COL.GOLD.dark + '" stroke="' + NAVY + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<rect x="5" y="19" width="38" height="18" rx="4" fill="#B07A2E" stroke="' + NAVY + '" stroke-width="3"/>' +
      '<rect x="4" y="18" width="40" height="7" rx="3" fill="' + COL.GOLD.fill + '" stroke="' + NAVY + '" stroke-width="3"/>' +
      '<rect x="21" y="21" width="6" height="12" rx="2" fill="#FFF0C2" stroke="' + NAVY + '" stroke-width="2.4"/>' +
      '<circle cx="24" cy="25" r="2" fill="' + NAVY + '"/></svg>';
  }

  /* ==== the line glyphs, viewBox 24 x 24, in currentColor: ANSWER a lightbulb, STOP an open hand ==== */
  var GLYPH = {
    ANSWER: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">' +
      '<path d="M12 2.5 C7.9 2.5 5 5.6 5 9.2 C5 11.8 6.6 13.6 8 15 C8.7 15.7 9 16.4 9 17.4 H15 C15 16.4 15.3 15.7 16 15 C17.4 13.6 19 11.8 19 9.2 C19 5.6 16.1 2.5 12 2.5 Z"/>' +
      '<path d="M9.5 20 H14.5 M10.3 22.2 H13.7"/></g>',
    STOP: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">' +
      '<path d="M8 11 V5.4 A1.4 1.4 0 0 1 10.8 5.4 V10 M10.8 10 V4 A1.4 1.4 0 0 1 13.6 4 V10 M13.6 10 V5 A1.4 1.4 0 0 1 16.4 5 V11 M16.4 11 V8 A1.4 1.4 0 0 1 19.2 8 V15 C19.2 19 16.5 21.5 12.6 21.5 C10 21.5 8.6 20.4 7.2 18.4 L4.6 14.6 A1.5 1.5 0 0 1 7 12.8 L8 14"/></g>'
  };
  function glyph(a) { return svg("0 0 24 24", GLYPH[a], "don-glyph"); }

  function crown() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18 L4.5 7 L9 12 L12 5 L15 12 L19.5 7 L21 18 Z" fill="#FFC531" stroke="' + NAVY + '" stroke-width="2" stroke-linejoin="round"/></svg>';
  }
  /* a confetti bit, a small rounded rect in a colour */
  function confetti(color) {
    return '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="1" y="3" width="10" height="6" rx="2" fill="' + color + '"/></svg>';
  }
  /* a buzzer light, for a wrong answer, viewBox 40 x 40 */
  function buzzer() {
    return '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="' + COL.WRONG.fill + '" stroke="' + NAVY + '" stroke-width="3"/>' +
      '<path d="M20 11 V22" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/><circle cx="20" cy="28" r="2.6" fill="#FFFFFF"/></svg>';
  }
  /* a stage spotlight beam from the top, viewBox 80 x 80 */
  function spotlight() {
    return '<svg viewBox="0 0 80 80" preserveAspectRatio="none" aria-hidden="true"><path d="M30 0 H50 L72 80 H8 Z" fill="#FFF6D6" opacity="0.85"/></svg>';
  }

  window.DonArt = { NAVY: NAVY, COL: COL, host: host, card: card, coin: coin, bag: bag, chest: chest,
    glyph: glyph, crown: crown, sparkle: sparkle, confetti: confetti, buzzer: buzzer, spotlight: spotlight };
})();
