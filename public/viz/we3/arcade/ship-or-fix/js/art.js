/* art.js: the drawings of SHIP OR FIX as SVG strings, window.SFArt. Flat, saturated, light, navy outlines, in the look
   of the other arcade games (../kit).
   The window faces of STABLE and BUGGY are copied from the Ship or Fix pages of the live coding,
   ../../08_live_coding/source/shared/sof-notation.js (face, star, bug; canonical since 2026-12-08), drawing unchanged:
   an app window whose title bar has the state's colour; STABLE smiles with rosy cheeks and sparkles, BUGGY has crossed
   eyes, a wavy mouth, a drop of sweat, a crack and bugs. The title bar carries data-fill (the check reads it).
   The glyphs of SHIP (a rocket) and FIX (Old Bessie's wrench) are copied from the same file.
   Colours (../../COLOR.md, Ship or Fix): STABLE #2EC4B6, BUGGY #D81B60, SHIP #2F6BFF, FIX #FF9E1B. */
(function () {
  "use strict";
  var NAVY = "#1E1442";
  var COL = {
    STABLE: { fill: "#2EC4B6", soft: "#D2F4F0", ink: "#0B776D" },
    BUGGY: { fill: "#D81B60", soft: "#FBD3E1", ink: "#B3124E" },
    SHIP: { fill: "#2F6BFF", soft: "#E1E9FF", ink: "#2456D6", dark: "#1F4FCC" },
    FIX: { fill: "#FF9E1B", soft: "#FFEFD6", ink: "#A35F00", dark: "#C27400" }
  };

  function svg(vb, w, h, body, cls) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '"' + (w ? ' width="' + w + '" height="' + h + '"' : "") +
      ' class="' + (cls || "") + '" aria-hidden="true">' + body + "</svg>";
  }
  function star(x, y, r, fill) {
    return '<path d="M' + x + " " + (y - r) + " Q" + x + " " + y + " " + (x + r) + " " + y + " Q" + x + " " + y + " " + x + " " + (y + r) +
      " Q" + x + " " + y + " " + (x - r) + " " + y + " Q" + x + " " + y + " " + x + " " + (y - r) + ' Z" fill="' + (fill || "#FFC736") +
      '" stroke="' + NAVY + '" stroke-width="1.4" stroke-linejoin="round"/>';
  }
  function bug(x, y, sc, rot) {
    var st = 'stroke="' + NAVY + '"';
    return '<g transform="translate(' + x + " " + y + ") rotate(" + rot + ") scale(" + sc + ')">' +
      '<path d="M-5 -2 L-11 -6 M-6 3 L-12 3.5 M-5 7.5 L-10 11.5 M5 -2 L11 -6 M6 3 L12 3.5 M5 7.5 L10 11.5" ' + st +
      ' stroke-width="2" stroke-linecap="round" fill="none"/>' +
      '<path d="M-1.6 -11 Q-4 -16 -7 -16.4 M1.6 -11 Q4 -16 7 -16.4" ' + st + ' stroke-width="1.6" stroke-linecap="round" fill="none"/>' +
      '<circle cx="-7" cy="-16.4" r="1.4" fill="' + NAVY + '"/><circle cx="7" cy="-16.4" r="1.4" fill="' + NAVY + '"/>' +
      '<circle cx="0" cy="-8" r="4.8" fill="' + NAVY + '"/>' +
      '<ellipse cx="0" cy="3.2" rx="7.6" ry="9" fill="' + COL.BUGGY.fill + '" ' + st + ' stroke-width="2"/>' +
      '<path d="M0 -5.6 V12" ' + st + ' stroke-width="1.6"/>' +
      '<circle cx="-3.5" cy="1.4" r="1.7" fill="' + NAVY + '"/><circle cx="3.6" cy="5.8" r="1.5" fill="' + NAVY + '"/>' +
      '<circle cx="-2.9" cy="7.6" r="1.2" fill="' + NAVY + '"/><circle cx="3.1" cy="-0.2" r="1.1" fill="' + NAVY + '"/>' +
      '<circle cx="-1.8" cy="-8.9" r="1.35" fill="#FFFFFF"/><circle cx="1.8" cy="-8.9" r="1.35" fill="#FFFFFF"/>' +
      "</g>";
  }
  /* the window face of a state, viewBox 132 x 102; opts.mini: fewer details (for small sizes) */
  function face(state, opts) {
    opts = opts || {};
    var mini = !!opts.mini, c = COL[state] || COL.STABLE;
    var o = 'stroke="' + NAVY + '" stroke-width="3" stroke-linejoin="round"';
    var s = [];
    s.push('<rect x="6" y="6" width="116" height="86" rx="13" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="9"/>');
    s.push('<rect x="10" y="10" width="116" height="86" rx="13" fill="' + NAVY + '"/>');
    s.push('<rect x="6" y="6" width="116" height="86" rx="13" fill="#FFFFFF" ' + o + "/>");
    s.push('<path data-fill="1" d="M6 19 Q6 6 19 6 H109 Q122 6 122 19 V26 H6 Z" fill="' + c.fill + '" ' + o + "/>");
    [18, 29, 40].forEach(function (x) { s.push('<circle cx="' + x + '" cy="16" r="3.3" fill="#FFFFFF" stroke="' + NAVY + '" stroke-width="1.7"/>'); });
    if (state === "BUGGY") {
      s.push('<path d="M47 47 L56 56 M56 47 L47 56 M72 47 L81 56 M81 47 L72 56" stroke="' + NAVY + '" stroke-width="3.2" stroke-linecap="round"/>');
      s.push('<path d="M50 70 Q53.5 65.5 57 70 T64 70 T71 70 T78 70" fill="none" stroke="' + NAVY + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>');
      s.push('<path d="M89 41 Q94 49 89 53 Q84 49 89 41 Z" fill="#8FD8FF" stroke="' + NAVY + '" stroke-width="1.7" stroke-linejoin="round"/>');
      if (!mini) s.push('<path d="M114 27 L106 41 L113 50 L105 63" fill="none" stroke="' + NAVY + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>');
      if (mini) s.push(bug(101, 73, 1.05, 24));
      else s.push(bug(101, 75, 0.95, 24), bug(24, 52, 0.82, -32));
    } else {
      s.push('<ellipse cx="52" cy="51" rx="3.8" ry="5.4" fill="' + NAVY + '"/><ellipse cx="76" cy="51" rx="3.8" ry="5.4" fill="' + NAVY + '"/>');
      s.push('<circle cx="53.4" cy="48.5" r="1.4" fill="#FFFFFF"/><circle cx="77.4" cy="48.5" r="1.4" fill="#FFFFFF"/>');
      s.push('<path d="M50 63 Q64 77 78 63" fill="none" stroke="' + NAVY + '" stroke-width="3.4" stroke-linecap="round"/>');
      s.push('<ellipse cx="41" cy="62" rx="5.2" ry="3.1" fill="#FF8FB1" opacity="0.8"/><ellipse cx="87" cy="62" rx="5.2" ry="3.1" fill="#FF8FB1" opacity="0.8"/>');
      if (!mini) s.push(star(103, 44, 6.5), star(26, 76, 5), star(108, 78, 3.6, "#FFFFFF"));
    }
    return svg("0 0 132 102", 0, 0, s.join(""), "sf-face");
  }
  /* the line glyphs, viewBox 24 x 24, in currentColor: SHIP a rocket, FIX a wrench */
  var GLYPH = {
    SHIP: '<g transform="rotate(40 12 12)" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">' +
      '<path d="M12 2.4 C15.5 5 16.8 9.3 15.9 15 H8.1 C7.2 9.3 8.5 5 12 2.4 Z"/><circle cx="12" cy="9.4" r="1.9"/>' +
      '<path d="M8.4 12.2 L5.4 16.8 L8.2 16.4 M15.6 12.2 L18.6 16.8 L15.8 16.4"/><path d="M10.2 18 L12 21.6 L13.8 18"/></g>',
    FIX: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"' +
      ' fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>'
  };
  function glyph(a) { return svg("0 0 24 24", 0, 0, GLYPH[a], "sf-glyph"); }

  /* the rocket on its pad, viewBox 80 x 120, body in SHIP's blue */
  function rocket(flame) {
    var c = COL.SHIP, i = 'stroke="' + NAVY + '" stroke-width="3" stroke-linejoin="round"';
    return svg("0 0 80 120", 0, 0,
      (flame ? '<path class="sf-flame" d="M30 92 Q40 126 50 92 Z" fill="#FFC736" stroke="#FF6B2C" stroke-width="3" stroke-linejoin="round"/>' : "") +
      '<path d="M22 64 L8 88 L24 86 Z" fill="' + c.dark + '" ' + i + '/>' +
      '<path d="M58 64 L72 88 L56 86 Z" fill="' + c.dark + '" ' + i + '/>' +
      '<path d="M40 4 C58 18 62 46 56 90 H24 C18 46 22 18 40 4 Z" fill="' + c.fill + '" ' + i + '/>' +
      '<path d="M30 20 Q34 12 40 9" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.6"/>' +
      '<circle cx="40" cy="44" r="10" fill="#EAF6FF" ' + i + '/><circle cx="37" cy="41" r="3" fill="#FFFFFF"/>' +
      '<rect x="26" y="86" width="28" height="8" rx="3" fill="' + NAVY + '"/>', "sf-rocket");
  }
  /* the launch pad, viewBox 120 x 26 */
  function pad() {
    return svg("0 0 120 26", 0, 0,
      '<rect x="4" y="4" width="112" height="12" rx="5" fill="#C9D3E6" stroke="' + NAVY + '" stroke-width="3"/>' +
      '<path d="M18 16 L12 24 M102 16 L108 24" stroke="' + NAVY + '" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M30 10 H42 M54 10 H66 M78 10 H90" stroke="#FFC736" stroke-width="3" stroke-linecap="round"/>', "sf-pad");
  }
  /* the toolbox with its wrench, viewBox 100 x 70, in FIX's orange */
  function toolbox() {
    var c = COL.FIX, i = 'stroke="' + NAVY + '" stroke-width="3" stroke-linejoin="round"';
    return svg("0 0 100 70", 0, 0,
      '<path d="M34 18 V8 H66 V18" fill="none" stroke="' + NAVY + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<rect x="6" y="18" width="88" height="46" rx="8" fill="' + c.fill + '" ' + i + '/>' +
      '<path d="M6 34 H94" stroke="' + NAVY + '" stroke-width="3"/>' +
      '<rect x="42" y="29" width="16" height="10" rx="3" fill="#FFFFFF" ' + i + '/>' +
      '<path d="M14 24 Q20 21 28 21" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.6"/>', "sf-toolbox");
  }
  /* a big wrench, viewBox 64 x 64, for the FIX motion */
  function wrench() {
    return svg("0 0 24 24", 0, 0, '<g transform="translate(0.5 0.5)">' + GLYPH.FIX.replace('stroke="currentColor" stroke-width="2"', 'stroke="' + NAVY + '" stroke-width="2.2"').replace('fill="none"', 'fill="' + COL.FIX.fill + '"') + "</g>", "sf-wrench-svg");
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
  /* rolling hills behind the studio window, viewBox 400 x 100 */
  function hills() {
    return '<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M0 60 Q50 20 110 48 T230 40 T340 46 T400 36 V100 H0 Z" fill="#B9E79A"/>' +
      '<path d="M0 78 Q70 48 140 72 T280 66 T400 70 V100 H0 Z" fill="#8FD67A"/></svg>';
  }

  window.SFArt = { NAVY: NAVY, COL: COL, face: face, glyph: glyph, rocket: rocket, pad: pad, toolbox: toolbox, wrench: wrench,
    coin: coin, calendar: calendar, crown: crown, sparkle: sparkle, cloud: cloud, hills: hills };
})();
