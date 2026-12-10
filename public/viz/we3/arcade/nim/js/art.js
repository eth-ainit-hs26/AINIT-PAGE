/* art.js: the drawings of NIM as SVG strings, window.NimArt. Flat, saturated, light, navy outlines, in the look of the
   other arcade games (../kit). New for this game: the stone, the bot (a boulder with a screen for a face, its mood on
   the screen), its level meter, the flag of a round. The coin, the crown, the cloud and the hills are the other games'.
   Colours: the game's pink #F2386F (the bot), violet #7A3FE0 (you), stones in warm greys, the pick in gold. */
(function () {
  "use strict";
  var NAVY = "#1E1442";
  var COL = {
    BOT: { fill: "#F2386F", dark: "#B81E4F", soft: "#FFE0EA" },
    YOU: { fill: "#7A3FE0", dark: "#5426A8", soft: "#ECE3FF" },
    PICK: { fill: "#FFC736", dark: "#D99A00" }
  };
  /* stone tones, taken in turn so a heap is not one flat grey */
  var STONES = [
    { fill: "#B9C2D3", dark: "#8F9AB0" }, { fill: "#C9BBA8", dark: "#A08E77" },
    { fill: "#A8B8B4", dark: "#7F948F" }, { fill: "#C4B6CC", dark: "#9A88A6" }, { fill: "#BCC6B0", dark: "#94A085" }
  ];

  function svg(vb, body, cls) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" class="' + (cls || "") + '" aria-hidden="true">' + body + "</svg>";
  }

  /* a stone, viewBox 100 x 64; k picks the tone and the shape */
  function stone(k) {
    var t = STONES[((k % STONES.length) + STONES.length) % STONES.length];
    var shapes = [
      "M12 38 C8 20 26 8 50 8 C76 8 94 18 90 38 C88 54 70 58 50 58 C28 58 14 54 12 38 Z",
      "M10 36 C10 18 30 10 52 9 C74 8 92 20 90 36 C88 52 72 58 48 58 C26 58 10 52 10 36 Z",
      "M14 40 C6 24 24 10 46 9 C70 8 94 16 90 36 C87 52 68 58 48 58 C30 58 18 52 14 40 Z"
    ];
    var d = shapes[k % shapes.length];
    return svg("0 0 100 64",
      '<path d="' + d + '" transform="translate(0 4)" fill="' + t.dark + '"/>' +
      '<path d="' + d + '" fill="' + t.fill + '" stroke="' + NAVY + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M26 22 Q36 15 52 15" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.7"/>' +
      '<circle cx="68" cy="38" r="3" fill="' + t.dark + '" opacity="0.7"/><circle cx="58" cy="44" r="2" fill="' + t.dark + '" opacity="0.6"/>',
      "nm-stone-svg");
  }

  /* the bot, viewBox 120 x 132: a boulder with a screen for a face; mood "plain", "think", "happy", "sad", "wow" */
  function bot(mood) {
    var c = COL.BOT, eye = "#FFE3EC", face;
    if (mood === "happy") {
      face = '<path d="M40 62 q7 -9 14 0 M66 62 q7 -9 14 0" fill="none" stroke="' + eye + '" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M48 74 q12 11 24 0" fill="none" stroke="' + eye + '" stroke-width="4.5" stroke-linecap="round"/>';
    } else if (mood === "sad") {
      face = '<path d="M40 57 l13 4 M80 57 l-13 4" fill="none" stroke="' + eye + '" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M48 79 q12 -10 24 0" fill="none" stroke="' + eye + '" stroke-width="4.5" stroke-linecap="round"/>';
    } else if (mood === "think") {
      face = '<ellipse cx="47" cy="60" rx="5" ry="6" fill="' + eye + '"/><ellipse cx="73" cy="60" rx="5" ry="6" fill="' + eye + '"/>' +
        '<circle cx="49" cy="57" r="2" fill="' + NAVY + '"/><circle cx="75" cy="57" r="2" fill="' + NAVY + '"/>' +
        '<circle cx="50" cy="77" r="3" fill="' + eye + '" class="nm-dot d1"/><circle cx="60" cy="77" r="3" fill="' + eye + '" class="nm-dot d2"/>' +
        '<circle cx="70" cy="77" r="3" fill="' + eye + '" class="nm-dot d3"/>';
    } else if (mood === "wow") {
      face = '<circle cx="47" cy="60" r="7" fill="' + eye + '"/><circle cx="73" cy="60" r="7" fill="' + eye + '"/>' +
        '<circle cx="47" cy="60" r="2.6" fill="' + NAVY + '"/><circle cx="73" cy="60" r="2.6" fill="' + NAVY + '"/>' +
        '<ellipse cx="60" cy="78" rx="5" ry="6" fill="' + eye + '"/>';
    } else {
      face = '<ellipse cx="47" cy="60" rx="5" ry="6.5" fill="' + eye + '"/><ellipse cx="73" cy="60" rx="5" ry="6.5" fill="' + eye + '"/>' +
        '<path d="M50 75 q10 6 20 0" fill="none" stroke="' + eye + '" stroke-width="4.5" stroke-linecap="round"/>';
    }
    var o = 'stroke="' + NAVY + '" stroke-width="4" stroke-linejoin="round"';
    return svg("0 0 120 132",
      '<ellipse cx="60" cy="126" rx="44" ry="5" fill="' + NAVY + '" opacity="0.16"/>' +
      /* the antenna with its light */
      '<path d="M60 22 V8" stroke="' + NAVY + '" stroke-width="4" stroke-linecap="round"/>' +
      '<circle class="nm-bulb" cx="60" cy="8" r="6" fill="' + COL.PICK.fill + '" stroke="' + NAVY + '" stroke-width="3"/>' +
      /* the arms: two little stones */
      '<path d="M6 82 C2 72 10 66 18 68 C26 70 26 82 20 88 C14 92 8 90 6 82 Z" fill="#B9C2D3" ' + o + '/>' +
      '<path d="M114 82 C118 72 110 66 102 68 C94 70 94 82 100 88 C106 92 112 90 114 82 Z" fill="#B9C2D3" ' + o + '/>' +
      /* the boulder */
      '<path d="M22 64 C18 34 36 20 60 20 C86 20 104 34 100 66 C98 104 82 120 60 120 C36 120 22 102 22 64 Z" fill="#8F9AB0"/>' +
      '<path d="M20 62 C16 32 34 18 60 18 C86 18 104 32 100 62 C98 100 82 116 60 116 C36 116 22 98 20 62 Z" fill="#C3CBDA" ' + o + '/>' +
      '<path d="M32 36 Q42 26 58 25" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.75"/>' +
      '<circle cx="34" cy="98" r="3" fill="#8F9AB0"/><circle cx="88" cy="96" r="2.4" fill="#8F9AB0"/><circle cx="80" cy="106" r="1.8" fill="#8F9AB0"/>' +
      /* the screen */
      '<rect x="32" y="44" width="56" height="46" rx="14" fill="' + c.fill + '" ' + o + '/>' +
      '<rect x="36" y="48" width="48" height="38" rx="11" fill="' + c.dark + '"/>' + face +
      '<path d="M40 52 q4 -2 10 -2" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.5"/>',
      "nm-bot-svg");
  }

  /* the level meter: five bars, `n` of them lit, viewBox 60 x 24 */
  function meter(n) {
    var s = "";
    for (var i = 0; i < 5; i++) {
      var h = 8 + i * 3.5, on = i < n;
      s += '<rect x="' + (2 + i * 11.6) + '" y="' + (22 - h) + '" width="8.4" height="' + h + '" rx="2.4" fill="' +
        (on ? COL.BOT.fill : "#E3EAF4") + '" stroke="' + (on ? NAVY : "#C3CEDF") + '" stroke-width="1.8"/>';
    }
    return svg("0 0 60 24", s, "nm-meter-svg");
  }
  /* the round's flag, viewBox 32 x 32 */
  function flag() {
    return svg("0 0 32 32", '<path d="M8 4 V29" stroke="' + NAVY + '" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M9.5 5 H26 L22 11 L26 17 H9.5 Z" fill="' + COL.YOU.fill + '" stroke="' + NAVY + '" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M13 8.5 H19" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.7"/>');
  }
  /* a pointing hand made of the "you" colour, for the turn tag, viewBox 24 x 24 */
  function you() {
    return svg("0 0 24 24", '<circle cx="12" cy="8" r="4.6" fill="' + COL.YOU.fill + '" stroke="' + NAVY + '" stroke-width="2"/>' +
      '<path d="M3.5 21.5 C4 15.5 8 13.5 12 13.5 C16 13.5 20 15.5 20.5 21.5 Z" fill="' + COL.YOU.fill + '" stroke="' + NAVY + '" stroke-width="2" stroke-linejoin="round"/>');
  }
  function botMini() {
    return svg("0 0 24 24", '<path d="M4 13 C3 6 7 3 12 3 C17 3 21 6 20 13 C20 19 17 22 12 22 C7 22 4 19 4 13 Z" fill="#C3CBDA" stroke="' + NAVY + '" stroke-width="2"/>' +
      '<rect x="7" y="8.5" width="10" height="8" rx="3" fill="' + COL.BOT.fill + '" stroke="' + NAVY + '" stroke-width="1.6"/>' +
      '<circle cx="10" cy="12.4" r="1.2" fill="#FFE3EC"/><circle cx="14" cy="12.4" r="1.2" fill="#FFE3EC"/>');
  }
  function coin() {
    return '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13.5" fill="#FFC736" stroke="' + NAVY + '" stroke-width="3"/>' +
      '<circle cx="16" cy="16" r="8" fill="none" stroke="#D9A514" stroke-width="2.5"/><path d="M10.5 11.5a7 7 0 0 1 4-3" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/></svg>';
  }
  function crown() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18 L4.5 7 L9 12 L12 5 L15 12 L19.5 7 L21 18 Z" fill="#FFC736" stroke="' + NAVY + '" stroke-width="2" stroke-linejoin="round"/></svg>';
  }
  function cloud() {
    return '<svg viewBox="0 0 160 70" aria-hidden="true"><path d="M24 62 q-20 0 -20 -16 q0 -16 20 -16 q2 -22 28 -22 q18 0 26 14 q8 -10 22 -8 q22 4 20 24 q20 0 20 12 q0 12 -18 12 z" fill="#FFFFFF"/></svg>';
  }
  function hills() {
    return '<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M0 60 Q50 20 110 48 T230 40 T340 46 T400 36 V100 H0 Z" fill="#B9E79A"/>' +
      '<path d="M0 78 Q70 48 140 72 T280 66 T400 70 V100 H0 Z" fill="#8FD67A"/></svg>';
  }

  window.NimArt = { NAVY: NAVY, COL: COL, STONES: STONES, stone: stone, bot: bot, meter: meter, flag: flag, you: you,
    botMini: botMini, coin: coin, crown: crown, cloud: cloud, hills: hills };
})();
