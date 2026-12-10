/* art.js: the drawings of GOLDEN GOOSE as SVG strings, window.GGArt. Flat, saturated, light, navy outlines, in the look
   of the other arcade games (../kit). A farmyard: a goose that lays golden eggs, or the butcher's coins.
   The state card is a rounded signboard with a coloured header bar (data-fill, the check reads it): GOOSE shows the
   white goose, SOLD shows the empty nest with a SOLD tag. KEEP is blue with an egg, SELL amber with a price tag.
   Colours (../../COLOR.md): GOOSE turquoise #2EC4B6, SOLD grey #9AA7BC; KEEP #2F6BFF, SELL #FF9E1B; the golden egg and
   the goose's gold #FFC531. Each colour also carries a shape (the goose vs the empty nest, the egg vs the tag). */
(function () {
  "use strict";
  var NAVY = "#1E1442";
  var COL = {
    GOOSE: { fill: "#2EC4B6", soft: "#E5F8F6", ink: "#0B776D" },
    SOLD: { fill: "#9AA7BC", soft: "#ECEFF4", ink: "#5A6578" },
    KEEP: { fill: "#2F6BFF", soft: "#E1E9FF", ink: "#2456D6", dark: "#1F4FCC" },
    SELL: { fill: "#FF9E1B", soft: "#FFEFD6", ink: "#A35F00", dark: "#C27400" }
  };
  var GOLD = "#FFC531", GOLD_DARK = "#E3A100";

  function svg(vb, body, cls) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" class="' + (cls || "") + '" aria-hidden="true">' + body + "</svg>";
  }

  /* a goose facing right, white body with gold accents, within a 132 x 102 box; mini drops a detail or two */
  function gooseFigure(mini) {
    var o = 'stroke="' + NAVY + '" stroke-width="3" stroke-linejoin="round"';
    var s = "";
    /* feet */
    s += '<path d="M54 86 L50 96 M54 86 L58 96 M54 86 L46 95" stroke="' + GOLD_DARK + '" stroke-width="3.2" stroke-linecap="round" fill="none"/>';
    s += '<path d="M70 86 L66 96 M70 86 L74 96 M70 86 L62 95" stroke="' + GOLD_DARK + '" stroke-width="3.2" stroke-linecap="round" fill="none"/>';
    /* body */
    s += '<path d="M24 66 Q22 52 40 48 Q58 40 80 50 Q94 56 92 72 Q90 88 62 88 Q30 88 24 66 Z" fill="#FFFFFF" ' + o + "/>";
    /* tail */
    s += '<path d="M24 62 Q14 58 10 64 Q16 66 24 70 Z" fill="#FFFFFF" ' + o + "/>";
    /* wing with gold edge */
    s += '<path d="M44 60 Q62 52 82 62 Q66 74 50 72 Q44 68 44 60 Z" fill="' + GOLD + '" stroke="' + NAVY + '" stroke-width="2.4" stroke-linejoin="round"/>';
    if (!mini) s += '<path d="M52 62 Q62 60 72 63" fill="none" stroke="' + GOLD_DARK + '" stroke-width="2" stroke-linecap="round"/>';
    /* neck and head */
    s += '<path d="M80 54 Q96 48 98 32" fill="none" stroke="#FFFFFF" stroke-width="13" stroke-linecap="round"/>';
    s += '<path d="M80 54 Q96 48 98 32" fill="none" ' + o + ' stroke-width="3"/>';
    s += '<circle cx="99" cy="26" r="11" fill="#FFFFFF" ' + o + "/>";
    /* beak */
    s += '<path d="M108 22 L122 25 L108 31 Z" fill="' + GOLD + '" stroke="' + NAVY + '" stroke-width="2.4" stroke-linejoin="round"/>';
    /* eye */
    s += '<circle cx="101" cy="23" r="2.6" fill="' + NAVY + '"/><circle cx="102" cy="22" r="0.9" fill="#FFFFFF"/>';
    return s;
  }
  /* an empty straw nest for the SOLD card, with a hanging SOLD tag; grey, the goose is gone */
  function emptyNest(mini) {
    var o = 'stroke="' + NAVY + '" stroke-width="3" stroke-linejoin="round"';
    var s = "";
    s += nestShape(26, 54, 80, "#D7CBB0", "#B9A882");
    /* a couple of grey feathers left behind */
    s += '<path d="M44 52 Q50 44 54 50 Q50 54 44 52 Z" fill="#CBD2DE" stroke="' + NAVY + '" stroke-width="2"/>';
    if (!mini) s += '<path d="M78 56 Q84 49 88 55 Q84 59 78 56 Z" fill="#CBD2DE" stroke="' + NAVY + '" stroke-width="2"/>';
    /* the SOLD tag */
    s += '<g transform="rotate(-8 66 40)"><rect x="44" y="28" width="44" height="22" rx="6" fill="#C0262D" ' + o + '/>' +
      '<circle cx="50" cy="39" r="2.6" fill="#FFFFFF"/>' +
      '<text x="69" y="44" text-anchor="middle" font-family="Lilita One, system-ui, sans-serif" font-size="14" fill="#FFFFFF">SOLD</text></g>';
    return s;
  }
  function nestShape(x, y, w, light, dark) {
    var cx = x + w / 2;
    return '<path d="M' + x + ' ' + (y + 10) + ' Q' + cx + ' ' + (y + 30) + ' ' + (x + w) + ' ' + (y + 10) +
      ' Q' + (x + w + 2) + ' ' + (y + 26) + ' ' + cx + ' ' + (y + 34) + ' Q' + (x - 2) + ' ' + (y + 26) + ' ' + x + ' ' + (y + 10) + ' Z" fill="' + dark + '"/>' +
      '<path d="M' + x + ' ' + (y + 8) + ' Q' + cx + ' ' + (y + 24) + ' ' + (x + w) + ' ' + (y + 8) + '" fill="none" stroke="' + light + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M' + (x + 6) + ' ' + (y + 13) + ' Q' + cx + ' ' + (y + 27) + ' ' + (x + w - 6) + ' ' + (y + 13) + '" fill="none" stroke="' + dark + '" stroke-width="4" stroke-linecap="round"/>';
  }

  /* the state card, viewBox 132 x 102; a signboard with a coloured header bar carrying data-fill */
  function face(state, opts) {
    opts = opts || {};
    var mini = !!opts.mini, c = COL[state] || COL.GOOSE;
    var o = 'stroke="' + NAVY + '" stroke-width="3" stroke-linejoin="round"';
    var s = [];
    s.push('<rect x="6" y="6" width="116" height="86" rx="13" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="9"/>');
    s.push('<rect x="10" y="10" width="116" height="86" rx="13" fill="' + NAVY + '"/>');
    s.push('<rect x="6" y="6" width="116" height="86" rx="13" fill="' + c.soft + '" ' + o + "/>");
    s.push('<path data-fill="1" d="M6 19 Q6 6 19 6 H109 Q122 6 122 19 V26 H6 Z" fill="' + c.fill + '" ' + o + "/>");
    [18, 29, 40].forEach(function (x) { s.push('<circle cx="' + x + '" cy="16" r="3.3" fill="#FFFFFF" stroke="' + NAVY + '" stroke-width="1.7"/>'); });
    s.push('<g transform="translate(0 2)">' + (state === "SOLD" ? emptyNest(mini) : gooseFigure(mini)) + "</g>");
    return svg("0 0 132 102", s.join(""), "gg-face");
  }

  /* the line glyphs, viewBox 24 x 24, in currentColor: KEEP an egg, SELL a price tag */
  var GLYPH = {
    KEEP: '<path d="M12 3 C16 7 18 12 18 15.5 A6 6 0 0 1 6 15.5 C6 12 8 7 12 3 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M9.5 13.5 a3 3 0 0 0 2 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    SELL: '<path d="M11 3 H19 V11 L11 19 Q10 20 9 19 L4.5 14.5 Q3.5 13.5 4.5 12.5 L12 5 Q13 4 11 3 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="15.5" cy="7.5" r="1.6" fill="currentColor"/>'
  };
  function glyph(a) { return svg("0 0 24 24", GLYPH[a], "gg-glyph"); }

  /* a golden egg, viewBox 44 x 56; empty true draws a plain pale egg (no egg this week) */
  function egg(empty) {
    var fill = empty ? "#E7E2D4" : GOLD, dk = empty ? "#C7C0AE" : GOLD_DARK;
    return svg("0 0 44 56",
      '<path d="M22 3 C34 15 39 30 39 38 A17 19 0 0 1 5 38 C5 30 10 15 22 3 Z" fill="' + fill + '" stroke="' + NAVY + '" stroke-width="3" stroke-linejoin="round"/>' +
      (empty ? "" : '<path d="M14 34 a9 11 0 0 0 7 9" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.75"/>' +
        '<circle cx="16" cy="18" r="2.4" fill="#FFFFFF" opacity="0.85"/>') +
      '<path d="M12 44 h20" stroke="' + dk + '" stroke-width="2.4" stroke-linecap="round" opacity="0.5"/>', "gg-egg");
  }
  /* the nest in the yard (the KEEP prop), viewBox 120 x 60 */
  function nest() {
    return svg("0 0 120 60", nestShape(8, 10, 104, "#F0DCA8", "#C99A52") +
      '<path d="M18 22 l-6 -6 M34 18 l-4 -8 M102 22 l6 -6 M86 18 l4 -8" stroke="#C99A52" stroke-width="3" stroke-linecap="round"/>', "gg-nest");
  }
  /* the butcher's cart with its coin pouch (the SELL prop), viewBox 110 x 86, in SELL's amber */
  function cart() {
    var c = COL.SELL, o = 'stroke="' + NAVY + '" stroke-width="3" stroke-linejoin="round"';
    return svg("0 0 110 86",
      '<path d="M18 20 H92 L84 56 H26 Z" fill="' + c.fill + '" ' + o + "/>" +
      '<rect x="12" y="14" width="86" height="9" rx="4" fill="' + c.dark + '" ' + o + "/>" +
      '<path d="M26 56 L22 70 M84 56 L88 70" stroke="' + NAVY + '" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="34" cy="76" r="8" fill="#5A6578" stroke="' + NAVY + '" stroke-width="3"/>' +
      '<circle cx="78" cy="76" r="8" fill="#5A6578" stroke="' + NAVY + '" stroke-width="3"/>' +
      /* a coin pouch on the cart */
      '<path d="M46 30 Q40 28 42 24 Q50 22 56 24 Q66 22 72 26 Q66 30 64 30 Q72 36 70 44 Q60 52 50 48 Q42 42 46 30 Z" fill="#FFF0C4" stroke="' + NAVY + '" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<circle cx="56" cy="40" r="5" fill="' + GOLD + '" stroke="' + GOLD_DARK + '" stroke-width="2"/>' +
      '<path d="M54 39 h4" stroke="' + GOLD_DARK + '" stroke-width="1.6"/>', "gg-cart");
  }
  function coin() {
    return '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13.5" fill="' + GOLD + '" stroke="' + NAVY + '" stroke-width="3"/>' +
      '<circle cx="16" cy="16" r="8" fill="none" stroke="' + GOLD_DARK + '" stroke-width="2.5"/><path d="M10.5 11.5a7 7 0 0 1 4-3" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/></svg>';
  }
  function calendar() {
    return '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="6" width="26" height="23" rx="5" fill="#FFFFFF" stroke="' + NAVY + '" stroke-width="3"/>' +
      '<path d="M3.5 13 H28.5" stroke="' + NAVY + '" stroke-width="3"/><rect x="5" y="7.5" width="22" height="4.5" rx="2" fill="#2E9A4E"/>' +
      '<path d="M10 3 V9 M22 3 V9" stroke="' + NAVY + '" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="9" y="17" width="5" height="4" rx="1" fill="' + NAVY + '"/><rect x="18" y="17" width="5" height="4" rx="1" fill="#C9D3E6"/>' +
      '<rect x="9" y="23" width="5" height="3" rx="1" fill="#C9D3E6"/></svg>';
  }
  function crown() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18 L4.5 7 L9 12 L12 5 L15 12 L19.5 7 L21 18 Z" fill="' + GOLD + '" stroke="' + NAVY + '" stroke-width="2" stroke-linejoin="round"/></svg>';
  }
  function sparkle(color) {
    return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 C22 15 25 18 38 20 C25 22 22 25 20 38 C18 25 15 22 2 20 C15 18 18 15 20 2 Z" fill="' + (color || GOLD) + '" stroke="' + NAVY + '" stroke-width="2"/></svg>';
  }
  function cloud() {
    return '<svg viewBox="0 0 160 70" aria-hidden="true"><path d="M24 62 q-20 0 -20 -16 q0 -16 20 -16 q2 -22 28 -22 q18 0 26 14 q8 -10 22 -8 q22 4 20 24 q20 0 20 12 q0 12 -18 12 z" fill="#FFFFFF"/></svg>';
  }
  /* rolling hills behind the farm, viewBox 400 x 100 */
  function hills() {
    return '<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M0 60 Q50 20 110 48 T230 40 T340 46 T400 36 V100 H0 Z" fill="#B9E79A"/>' +
      '<path d="M0 78 Q70 48 140 72 T280 66 T400 70 V100 H0 Z" fill="#8FD67A"/></svg>';
  }
  /* a little red barn behind the yard, viewBox 120 x 100 */
  function barn() {
    var o = 'stroke="' + NAVY + '" stroke-width="3" stroke-linejoin="round"';
    return svg("0 0 120 100",
      '<rect x="14" y="44" width="92" height="52" rx="4" fill="#E0452F" ' + o + "/>" +
      '<path d="M8 46 L60 14 L112 46 Z" fill="#C8371F" ' + o + "/>" +
      '<path d="M60 14 L104 42" stroke="#FF7A5E" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M48 96 V64 a12 12 0 0 1 24 0 V96 Z" fill="#FFE7BF" ' + o + "/>" +
      '<path d="M60 64 V96 M48 80 H72" stroke="#C99A52" stroke-width="2.6"/>' +
      '<rect x="24" y="54" width="16" height="14" rx="3" fill="#FFE7BF" ' + o + "/>" +
      '<rect x="80" y="54" width="16" height="14" rx="3" fill="#FFE7BF" ' + o + "/>", "gg-barn");
  }

  window.GGArt = { NAVY: NAVY, COL: COL, GOLD: GOLD, face: face, glyph: glyph, egg: egg, nest: nest, cart: cart,
    coin: coin, calendar: calendar, crown: crown, sparkle: sparkle, cloud: cloud, hills: hills, barn: barn };
})();
