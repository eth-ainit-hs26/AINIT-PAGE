/* art.js: the drawings of WAVERING CUSTOMER as SVG strings, window.WCArt. Flat, saturated, light, navy outlines, in the
   look of the other arcade games (../kit). The customer is a little shopper on a card: LOYAL smiles with a turquoise
   bag and a heart, WAVERING frowns with a yellow bag and a sweat drop, GONE is an empty grey doorway (the customer has
   left). The card's top band carries data-fill with the state's colour (the check reads it), as Ship or Fix's title bar
   does. The glyphs of FULL_PRICE (a price tag) and DISCOUNT (a percent) ride the buttons, the dots and the board's chips.
   Colours (../../COLOR.md, Wavering Customer): LOYAL #2EC4B6, WAVERING #FFD447, GONE grey; FULL_PRICE #2F6BFF, DISCOUNT
   #FF9E1B. */
(function () {
  "use strict";
  var NAVY = "#1E1442";
  var COL = {
    LOYAL: { fill: "#2EC4B6", soft: "#D2F4F0", ink: "#0B776D" },
    WAVERING: { fill: "#FFD447", soft: "#FFF4C6", ink: "#8A6500" },
    GONE: { fill: "#9AA3AF", soft: "#E7E9ED", ink: "#59606B" },
    FULL_PRICE: { fill: "#2F6BFF", soft: "#E1E9FF", ink: "#2456D6", dark: "#1F4FCC" },
    DISCOUNT: { fill: "#FF9E1B", soft: "#FFEFD6", ink: "#A35F00", dark: "#C27400" }
  };
  var SKIN = "#F3C39B", HAIR = "#4A3526", SHIRT = "#8C7BD6", SHIRT_DARK = "#6A569F";

  function svg(vb, body, cls) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" class="' + (cls || "") + '" aria-hidden="true">' + body + "</svg>";
  }
  function heart(x, y, r, fill) {
    return '<path transform="translate(' + x + ' ' + y + ') scale(' + (r / 10) + ')" d="M0 3 C-4 -3 -11 -1 -11 4 C-11 8 -5 12 0 16 C5 12 11 8 11 4 C11 -1 4 -3 0 3 Z" fill="' + (fill || "#FF6FA3") + '" stroke="' + NAVY + '" stroke-width="1.6" stroke-linejoin="round"/>';
  }
  function star(x, y, r, fill) {
    return '<path d="M' + x + " " + (y - r) + " Q" + x + " " + y + " " + (x + r) + " " + y + " Q" + x + " " + y + " " + x + " " + (y + r) +
      " Q" + x + " " + y + " " + (x - r) + " " + y + " Q" + x + " " + y + " " + x + " " + (y - r) + ' Z" fill="' + (fill || "#FFC736") +
      '" stroke="' + NAVY + '" stroke-width="1.4" stroke-linejoin="round"/>';
  }
  /* the shopper's bag (the state's colour), viewBox-local at (x, y), the bag carries no data-fill */
  function bag(x, y, fill, ink) {
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      '<path d="M-10 -2 H10 L8 16 H-8 Z" fill="' + fill + '" stroke="' + NAVY + '" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M-5 -2 V-5 Q0 -11 5 -5 V-2" fill="none" stroke="' + NAVY + '" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M-5 3 H5" stroke="' + (ink || NAVY) + '" stroke-width="1.8" stroke-linecap="round" opacity="0.6"/></g>';
  }
  /* the customer card of a state, viewBox 132 x 102; opts.mini: fewer details (for small sizes) */
  function face(state, opts) {
    opts = opts || {};
    var mini = !!opts.mini, c = COL[state] || COL.LOYAL;
    var o = 'stroke="' + NAVY + '" stroke-width="3" stroke-linejoin="round"';
    var s = [];
    s.push('<rect x="6" y="6" width="116" height="86" rx="13" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="9"/>');
    s.push('<rect x="10" y="10" width="116" height="86" rx="13" fill="' + NAVY + '"/>');
    s.push('<rect x="6" y="6" width="116" height="86" rx="13" fill="' + c.soft + '" ' + o + "/>");
    /* the shop awning / name band carries data-fill */
    s.push('<path data-fill="1" d="M6 19 Q6 6 19 6 H109 Q122 6 122 19 V26 H6 Z" fill="' + c.fill + '" ' + o + "/>");
    [18, 29, 40].forEach(function (x) { s.push('<circle cx="' + x + '" cy="16" r="3.3" fill="#FFFFFF" stroke="' + NAVY + '" stroke-width="1.7"/>'); });
    if (state === "GONE") {
      /* an empty doorway: the customer has left */
      s.push('<rect x="46" y="34" width="40" height="56" rx="4" fill="#CFD4DC" stroke="' + NAVY + '" stroke-width="3"/>');
      s.push('<rect x="50" y="38" width="32" height="52" fill="#5B626E"/>');
      /* the door swung open */
      s.push('<path d="M50 38 L34 30 V84 L50 90 Z" fill="' + c.fill + '" stroke="' + NAVY + '" stroke-width="3" stroke-linejoin="round"/>');
      s.push('<circle cx="46" cy="60" r="2.4" fill="' + NAVY + '"/>');
      if (!mini) {
        s.push('<path d="M62 48 h10 M62 58 h10 M62 68 h6" stroke="#8A919D" stroke-width="2.4" stroke-linecap="round"/>');
        s.push('<circle cx="98" cy="46" r="2.3" fill="#B6BCC6"/><circle cx="104" cy="54" r="1.7" fill="#B6BCC6"/>');
      }
      return svg("0 0 132 102", s.join(""), "wc-face");
    }
    /* the shopper: shoulders, head, hair, a bag */
    s.push('<path d="M38 92 Q40 70 64 70 Q88 70 90 92 Z" fill="' + SHIRT + '" stroke="' + NAVY + '" stroke-width="3" stroke-linejoin="round"/>');
    s.push('<path d="M52 74 Q64 82 76 74" fill="none" stroke="' + SHIRT_DARK + '" stroke-width="2.2" stroke-linecap="round"/>');
    s.push('<circle cx="64" cy="52" r="17" fill="' + SKIN + '" stroke="' + NAVY + '" stroke-width="3"/>');
    s.push('<path d="M47 50 Q46 33 64 33 Q82 33 81 50 Q76 42 64 43 Q52 42 47 50 Z" fill="' + HAIR + '" stroke="' + NAVY + '" stroke-width="2.6" stroke-linejoin="round"/>');
    if (state === "WAVERING") {
      /* worried: slanted brows, flat eyes, a wavy mouth, a sweat drop */
      s.push('<path d="M53 44 l9 3 M75 44 l-9 3" stroke="' + NAVY + '" stroke-width="2.4" stroke-linecap="round"/>');
      s.push('<circle cx="57" cy="52" r="2.6" fill="' + NAVY + '"/><circle cx="71" cy="52" r="2.6" fill="' + NAVY + '"/>');
      s.push('<path d="M56 62 Q60 58 64 62 T72 62" fill="none" stroke="' + NAVY + '" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>');
      s.push('<path d="M82 47 Q86 54 82 58 Q78 54 82 47 Z" fill="#8FD8FF" stroke="' + NAVY + '" stroke-width="1.7" stroke-linejoin="round"/>');
      s.push(bag(100, 70, c.fill, c.ink));
      if (!mini) s.push('<text x="98" y="40" font-family="Nunito, sans-serif" font-size="16" font-weight="900" fill="' + NAVY + '">?</text>');
    } else {
      /* loyal: happy eyes, a smile, rosy cheeks, a bag and a heart */
      s.push('<circle cx="57" cy="51" r="2.9" fill="' + NAVY + '"/><circle cx="71" cy="51" r="2.9" fill="' + NAVY + '"/>');
      s.push('<circle cx="58" cy="50" r="1" fill="#FFFFFF"/><circle cx="72" cy="50" r="1" fill="#FFFFFF"/>');
      s.push('<path d="M55 59 Q64 68 73 59" fill="none" stroke="' + NAVY + '" stroke-width="2.8" stroke-linecap="round"/>');
      s.push('<ellipse cx="51" cy="58" rx="4" ry="2.4" fill="#FF8FB1" opacity="0.8"/><ellipse cx="77" cy="58" rx="4" ry="2.4" fill="#FF8FB1" opacity="0.8"/>');
      s.push(bag(100, 70, c.fill, c.ink));
      if (!mini) s.push(heart(102, 40, 7), star(28, 42, 4.5, "#FFFFFF"));
    }
    return svg("0 0 132 102", s.join(""), "wc-face");
  }

  /* the line glyphs, viewBox 24 x 24, in currentColor: FULL_PRICE a price tag, DISCOUNT a percent */
  var GLYPH = {
    FULL_PRICE: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">' +
      '<path d="M12.6 2.5 H20 a1.6 1.6 0 0 1 1.6 1.6 V11.5 a1.6 1.6 0 0 1-.5 1.2 l-8 8 a1.6 1.6 0 0 1-2.3 0 l-7-7 a1.6 1.6 0 0 1 0-2.3 l8-8 A1.6 1.6 0 0 1 12.6 2.5 Z"/>' +
      '<circle cx="17" cy="7" r="1.5"/></g>',
    DISCOUNT: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
      '<path d="M19 5 L5 19"/><circle cx="7.5" cy="7.5" r="2.4"/><circle cx="16.5" cy="16.5" r="2.4"/></g>'
  };
  function glyph(a) { return svg("0 0 24 24", GLYPH[a], "wc-glyph"); }

  /* the cash register (for FULL_PRICE), viewBox 100 x 86, body in FULL_PRICE's blue */
  function register() {
    var c = COL.FULL_PRICE, i = 'stroke="' + NAVY + '" stroke-width="3" stroke-linejoin="round"';
    return svg("0 0 100 86",
      '<rect x="12" y="34" width="76" height="46" rx="7" fill="' + c.fill + '" ' + i + '/>' +
      '<rect class="wc-drawer" x="16" y="62" width="68" height="14" rx="3" fill="' + c.dark + '" ' + i + '/>' +
      '<circle cx="50" cy="69" r="2.6" fill="#FFFFFF"/>' +
      '<rect x="22" y="12" width="40" height="26" rx="5" fill="#EAF6FF" ' + i + '/>' +
      '<rect x="27" y="17" width="30" height="16" rx="3" fill="#CDE8D6" stroke="' + NAVY + '" stroke-width="2"/>' +
      '<path d="M31 25 h22 M38 21 v8" stroke="#2E8B57" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="70" cy="24" r="4.2" fill="#FFC736" stroke="' + NAVY + '" stroke-width="2.4"/>' +
      '<g fill="#FFFFFF" stroke="' + NAVY + '" stroke-width="1.7">' +
      '<circle cx="28" cy="46" r="3"/><circle cx="40" cy="46" r="3"/><circle cx="52" cy="46" r="3"/><circle cx="64" cy="46" r="3"/>' +
      '<circle cx="28" cy="56" r="3"/><circle cx="40" cy="56" r="3"/><circle cx="52" cy="56" r="3"/><circle cx="64" cy="56" r="3"/></g>', "wc-register");
  }
  /* the discount coupon (for DISCOUNT), viewBox 110 x 70, body in DISCOUNT's orange */
  function coupon() {
    var c = COL.DISCOUNT, i = 'stroke="' + NAVY + '" stroke-width="3" stroke-linejoin="round"';
    return svg("0 0 110 70",
      '<rect x="8" y="12" width="94" height="46" rx="8" fill="' + c.fill + '" ' + i + '/>' +
      '<path d="M8 20 v30" stroke="#FFFFFF" stroke-width="3" stroke-dasharray="5 5"/>' +
      '<circle cx="8" cy="12" r="4" fill="#FFF9F0"/><circle cx="8" cy="58" r="4" fill="#FFF9F0"/>' +
      '<circle cx="102" cy="12" r="4" fill="#FFF9F0"/><circle cx="102" cy="58" r="4" fill="#FFF9F0"/>' +
      '<g fill="none" stroke="' + NAVY + '" stroke-width="3.4" stroke-linecap="round">' +
      '<path d="M72 26 L50 46"/></g>' +
      '<circle cx="52" cy="28" r="4.6" fill="none" stroke="' + NAVY + '" stroke-width="3.4"/>' +
      '<circle cx="70" cy="44" r="4.6" fill="none" stroke="' + NAVY + '" stroke-width="3.4"/>', "wc-coupon");
  }
  function coin() {
    return '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13.5" fill="#FFC736" stroke="' + NAVY + '" stroke-width="3"/>' +
      '<circle cx="16" cy="16" r="8" fill="none" stroke="#D9A514" stroke-width="2.5"/><path d="M10.5 11.5a7 7 0 0 1 4-3" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/></svg>';
  }
  function calendar() {
    return '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="6" width="26" height="23" rx="5" fill="#FFFFFF" stroke="' + NAVY + '" stroke-width="3"/>' +
      '<path d="M3.5 13 H28.5" stroke="' + NAVY + '" stroke-width="3"/><rect x="5" y="7.5" width="22" height="4.5" rx="2" fill="#7A3FE0"/>' +
      '<path d="M10 3 V9 M22 3 V9" stroke="' + NAVY + '" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="9" y="17" width="5" height="4" rx="1" fill="' + NAVY + '"/><rect x="18" y="17" width="5" height="4" rx="1" fill="#C9D3E6"/>' +
      '<rect x="9" y="23" width="5" height="3" rx="1" fill="#C9D3E6"/></svg>';
  }
  function crown() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18 L4.5 7 L9 12 L12 5 L15 12 L19.5 7 L21 18 Z" fill="#FFC736" stroke="' + NAVY + '" stroke-width="2" stroke-linejoin="round"/></svg>';
  }
  function sparkle(color) {
    return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 C22 15 25 18 38 20 C25 22 22 25 20 38 C18 25 15 22 2 20 C15 18 18 15 20 2 Z" fill="' + (color || "#FFC736") + '" stroke="' + NAVY + '" stroke-width="2"/></svg>';
  }
  function cloud() {
    return '<svg viewBox="0 0 160 70" aria-hidden="true"><path d="M24 62 q-20 0 -20 -16 q0 -16 20 -16 q2 -22 28 -22 q18 0 26 14 q8 -10 22 -8 q22 4 20 24 q20 0 20 12 q0 12 -18 12 z" fill="#FFFFFF"/></svg>';
  }
  /* a rack of shelves behind the shop counter, viewBox 400 x 100 */
  function shelves() {
    var s = '<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">' +
      '<rect x="0" y="0" width="400" height="100" fill="#F6E7CB"/>';
    for (var y = 26; y < 100; y += 30) s += '<rect x="0" y="' + y + '" width="400" height="7" fill="#D9B98A"/>';
    var jars = ["#FF8FB1", "#8FD8FF", "#B9E79A", "#FFC736", "#C4B6E8", "#FF9E1B"];
    for (var x = 18; x < 400; x += 48) {
      var c = jars[(x / 48 | 0) % jars.length], row = ((x / 48 | 0) % 3) * 30 + 6;
      s += '<rect x="' + x + '" y="' + row + '" width="22" height="18" rx="4" fill="' + c + '" stroke="#C7A878" stroke-width="2"/>';
    }
    return s + "</svg>";
  }

  window.WCArt = { NAVY: NAVY, COL: COL, face: face, glyph: glyph, register: register, coupon: coupon,
    coin: coin, calendar: calendar, crown: crown, sparkle: sparkle, cloud: cloud, shelves: shelves };
})();
