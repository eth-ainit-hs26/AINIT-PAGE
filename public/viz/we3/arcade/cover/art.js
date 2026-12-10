/* art.js: the pictures of the cover as inline SVG strings (window.CoverArt). Flat, saturated, light, ink outlines.
   Copied on 2026-11-17 from the three redesigned games, drawings unchanged unless noted: the van and the garage from
   repair-or-replace/js/art.js; the dog, the ghosts, the bone, the kennel, the trees, bushes and flowers from
   anymal/js/art.js; the plane (with its passengers), the tower and the windsock from last-minute-pricing/js/art.js.
   Changes: text inside a drawing is optional (opts.text false leaves the sign blank), each plane gets ids of its own,
   the kennel's sign is set larger. New: the scenes (CoverArt.scene). Since 2026-12-10 the price tiles and the bot of
   trading-bot/js/art.js, and a fourth scene, "trading" (a price board and the bot). Since the same day the window faces, the rocket,
   its pad and the toolbox of ship-or-fix/js/art.js, and a fifth scene, "ship" (the STABLE window and the rocket). Since
   the same day the stone and the bot of nim/js/art.js, and a sixth scene, "nim" (three heaps and the bot), by a teaching
   assistant (AINIT-PAGE 23b44c2); and a seventh scene, "car": the field, a bend of the road and the red car of
   car-racing/js/gym.js. */
(function () {
  "use strict";
  var INK = "#22314D";
  var uid = 0;

  /* put an art string (an <svg> with a viewBox) at x, y with size w x h inside a parent svg */
  function place(svg, x, y, w, h) {
    return svg.replace(/^<svg /, '<svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" overflow="visible" ');
  }
  function T(x, y, size, text, extra) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" class="cv-t"' + (extra || "") + '>' + text + '</text>';
  }

  /* ==== Old Bessie ==== */
  function wheel(x, y) {
    return '<g transform="translate(' + x + ' ' + y + ')"><g class="cv-wheel">' +
      '<circle r="16" fill="#2A3550"/><circle r="7.5" fill="#DCE4F0"/>' +
      '<path d="M0 -7.5 V7.5 M-7.5 0 H7.5" stroke="#2A3550" stroke-width="2.6"/></g></g>';
  }
  /* Old Bessie, HEALTHY, facing right, viewBox 200 x 112 */
  function van(opts) {
    var o = opts || {}, body = "#2EC4B6", dark = "#1A9A8E";   /* HEALTHY, as in the game (COLOR.md) */
    return '<svg class="cv-van" viewBox="0 0 200 112" aria-hidden="true">' +
      '<ellipse cx="104" cy="105" rx="88" ry="6" fill="' + INK + '" opacity="0.16"/>' +
      '<g class="cv-van-body">' +
      '<rect x="4" y="80" width="20" height="8" rx="4" fill="#8A97AD" stroke="' + INK + '" stroke-width="3"/>' +
      '<rect x="16" y="14" width="118" height="74" rx="14" fill="' + body + '" stroke="' + INK + '" stroke-width="4"/>' +
      '<rect x="20" y="18" width="110" height="9" rx="4.5" fill="' + dark + '" opacity="0.55"/>' +
      '<path d="M132 34 h28 q10 0 16 9 l14 22 q3 5 3 10 v9 q0 4 -4 4 h-57 z" fill="' + body + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M142 41 h17 q6 0 10 6 l10 16 h-37 z" fill="#C8ECFF" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M147 46 l5 0 l-4 12" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.85"/>' +
      '<circle cx="186" cy="72" r="5" fill="#FFE36B" stroke="' + INK + '" stroke-width="3"/>' +
      '<rect x="178" y="84" width="20" height="8" rx="4" fill="#C4CEDD" stroke="' + INK + '" stroke-width="3"/>' +
      '<rect x="27" y="38" width="96" height="30" rx="10" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3"/>' +
      (o.text === false ? "" : T(75, 61, 22, "BESSIE")) +
      '</g>' + wheel(48, 90) + wheel(158, 90) + '</svg>';
  }
  /* the garage, viewBox 240 x 200 */
  function garage(opts) {
    var o = opts || {}, slats = "";
    for (var y = 112; y < 196; y += 12) slats += '<line x1="40" y1="' + y + '" x2="200" y2="' + y + '" stroke="#A9B5C8" stroke-width="3"/>';
    return '<svg viewBox="0 0 240 200" aria-hidden="true">' +
      '<rect x="10" y="40" width="220" height="158" rx="12" fill="#FBE7C6" stroke="' + INK + '" stroke-width="4"/>' +
      '<rect x="4" y="26" width="232" height="24" rx="9" fill="#A7714A" stroke="' + INK + '" stroke-width="4"/>' +
      '<rect x="36" y="54" width="168" height="40" rx="11" fill="#E08A00" stroke="' + INK + '" stroke-width="3.5"/>' +
      (o.text === false ? "" : T(120, 84, 27, "GARAGE", ' fill="#FFFFFF" letter-spacing="1"')) +
      '<rect x="34" y="100" width="172" height="98" rx="6" fill="#3E4A63" stroke="' + INK + '" stroke-width="4"/>' +
      '<g><rect x="38" y="104" width="164" height="92" fill="#D7DFEA"/>' + slats +
        '<rect x="106" y="182" width="28" height="7" rx="3.5" fill="#8A97AD"/></g>' +
      '<g transform="translate(214 166)"><circle r="14" fill="#2A3550"/><circle r="6" fill="#8A97AD"/></g>' +
      '<g transform="translate(214 140)"><circle r="14" fill="#2A3550"/><circle r="6" fill="#8A97AD"/></g>' +
      '</svg>';
  }

  /* ==== ANYmal ==== */
  var DOG = { body: "#EF5A3C", shade: "#CC3F27", light: "#FF8F73", leg: "#4A5774", far: "#364260", joint: "#7A88A3" };
  var GHOST = [
    { body: "#FFFFFF", shade: "#DCD2FF", blush: "#FFB3CF" },
    { body: "#FFE3F0", shade: "#FFB1D3", blush: "#FF86B4" }
  ];
  function leg(d, color, cls) {
    return '<g class="' + cls + '"><path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>';
  }
  function foot(x, y) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="7" ry="4" fill="' + INK + '"/>'; }
  function knee(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="4.6" fill="' + DOG.joint + '" stroke="' + INK + '" stroke-width="2.5"/>'; }
  /* ANYmal, the robot dog, facing right, viewBox 120 x 100 */
  function dog() {
    return '<svg class="cv-dog" viewBox="0 0 120 100" aria-hidden="true">' +
      '<ellipse cx="60" cy="93" rx="40" ry="5" fill="' + INK + '" opacity="0.16"/>' +
      '<g>' + leg("M40 58 L33 74 L39 87", DOG.far, "cv-leg") + leg("M80 58 L88 74 L81 87", DOG.far, "cv-leg") + '</g>' +
      '<g class="cv-tail"><path d="M24 44 L12 31" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/>' +
        '<circle cx="11" cy="30" r="5" fill="#FFC531" stroke="' + INK + '" stroke-width="3"/></g>' +
      '<rect x="20" y="33" width="72" height="31" rx="14" fill="' + DOG.body + '" stroke="' + INK + '" stroke-width="4"/>' +
      '<rect x="27" y="38" width="46" height="6" rx="3" fill="' + DOG.light + '"/>' +
      '<rect x="36" y="48" width="34" height="10" rx="5" fill="' + INK + '"/>' +
      '<circle cx="43" cy="53" r="2.4" fill="#7FF0FF"/><circle cx="51" cy="53" r="2.4" fill="#FFC531"/><circle cx="59" cy="53" r="2.4" fill="#9BE36D"/>' +
      '<g>' + leg("M34 58 L26 74 L33 87", DOG.leg, "cv-leg") + leg("M86 58 L94 74 L87 87", DOG.leg, "cv-leg") + '</g>' +
      knee(26, 74) + knee(94, 74) + foot(34, 89) + foot(88, 89) +
      '<circle cx="34" cy="58" r="6.5" fill="' + DOG.shade + '" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle cx="86" cy="58" r="6.5" fill="' + DOG.shade + '" stroke="' + INK + '" stroke-width="3"/>' +
      '<g class="cv-head">' +
        '<path d="M92 23 L88 11" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>' +
        '<circle class="cv-bulb" cx="87.5" cy="9.5" r="4.6" fill="#FFC531" stroke="' + INK + '" stroke-width="2.5"/>' +
        '<rect x="80" y="20" width="36" height="32" rx="13" fill="' + DOG.body + '" stroke="' + INK + '" stroke-width="4"/>' +
        '<rect x="85" y="23" width="20" height="5" rx="2.5" fill="' + DOG.light + '"/>' +
        '<rect x="91" y="28" width="22" height="18" rx="7.5" fill="' + INK + '"/>' +
        '<ellipse cx="98.5" cy="37" rx="3.2" ry="4.2" fill="#7FF0FF"/><ellipse cx="106.5" cy="37" rx="3.2" ry="4.2" fill="#7FF0FF"/>' +
        '<circle cx="99.6" cy="35.4" r="1.2" fill="#FFFFFF"/><circle cx="107.6" cy="35.4" r="1.2" fill="#FFFFFF"/>' +
        '<ellipse cx="96" cy="48" rx="3.5" ry="2" fill="#FFB3A3" opacity="0.9"/>' +
      '</g></svg>';
  }
  /* a ghost, viewBox 100 x 100; tone 0 lilac, 1 pink; flip mirrors it */
  function ghost(tone, flip) {
    var t = GHOST[tone ? 1 : 0];
    return '<svg class="cv-ghost" viewBox="0 0 100 100" aria-hidden="true"><g' + (flip ? ' transform="translate(100 0) scale(-1 1)"' : "") + '>' +
      '<path d="M18 52 C18 26 32 11 50 11 C68 11 82 26 82 52 L82 83 C78 78 74 78 70 83 C66 89 60 89 56 83 C53 78 47 78 44 83 C40 89 34 89 30 83 C26 78 22 78 18 83 Z" fill="' + t.body + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M64 16 C76 24 80 38 80 52 L80 80 C77 78 74 78 71 81 C73 58 72 32 64 16 Z" fill="' + t.shade + '"/>' +
      '<ellipse cx="32" cy="29" rx="5" ry="8.5" fill="#FFFFFF" opacity="0.85" transform="rotate(28 32 29)"/>' +
      '<ellipse cx="38" cy="46" rx="8.5" ry="10.5" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3"/>' +
      '<ellipse cx="62" cy="46" rx="8.5" ry="10.5" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle cx="35" cy="47" r="4.8" fill="' + INK + '"/><circle cx="59" cy="47" r="4.8" fill="' + INK + '"/>' +
      '<circle cx="36.6" cy="45" r="1.6" fill="#FFFFFF"/><circle cx="60.6" cy="45" r="1.6" fill="#FFFFFF"/>' +
      '<ellipse cx="27" cy="61" rx="6" ry="3.5" fill="' + t.blush + '" opacity="0.8"/>' +
      '<ellipse cx="73" cy="61" rx="6" ry="3.5" fill="' + t.blush + '" opacity="0.8"/>' +
      '<path d="M44 62 Q50 69 56 62" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
      '</g></svg>';
  }
  /* the treat, a golden bone, viewBox 100 x 64 */
  function bone() {
    var shapes = function (fill, stroke, sw) {
      var a = ' fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + sw + '"' : "");
      return '<circle cx="19" cy="21" r="13"' + a + '/><circle cx="19" cy="43" r="13"' + a + '/>' +
        '<circle cx="81" cy="21" r="13"' + a + '/><circle cx="81" cy="43" r="13"' + a + '/>' +
        '<rect x="19" y="21" width="62" height="22"' + a + '/>';
    };
    return '<svg class="cv-bone" viewBox="0 0 100 64" aria-hidden="true">' + shapes(INK, INK, 8) + shapes("#FFC531") +
      '<path d="M10 46 q9 9 18 0 h44 q9 9 18 0" fill="none" stroke="#E3A100" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M26 26 h40" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="0.85"/>' +
      '<circle cx="15" cy="16" r="3.5" fill="#FFFFFF" opacity="0.9"/></svg>';
  }
  /* ANYmal's kennel, viewBox 170 x 150 (the sign's letters 22 in place of 18) */
  function kennel(opts) {
    var o = opts || {};
    return '<svg viewBox="0 0 170 150" aria-hidden="true">' +
      '<ellipse cx="85" cy="145" rx="78" ry="5" fill="' + INK + '" opacity="0.14"/>' +
      '<rect x="22" y="58" width="126" height="86" rx="6" fill="#FFE7BF" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M30 80 h110 M30 102 h110 M30 124 h110" stroke="#F0CD92" stroke-width="3"/>' +
      '<path d="M85 8 L164 66 Q167 70 162 72 L8 72 Q3 70 6 66 Z" fill="#E0452F" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M85 18 L148 64" stroke="#FF7A5E" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M63 144 V121 a22 22 0 0 1 44 0 V144 Z" fill="' + INK + '"/>' +
      '<rect x="31" y="76" width="108" height="27" rx="8" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3"/>' +
      (o.text === false ? "" : T(85, 97, 22, "ANYMAL", ' letter-spacing="1"')) +
      '</svg>';
  }
  function tree() {
    return '<svg viewBox="0 0 60 90" aria-hidden="true"><rect x="25" y="46" width="10" height="40" rx="4" fill="#9A6A3C" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle cx="30" cy="32" r="25" fill="#4FBF6A" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle cx="22" cy="24" r="7" fill="#7FD98F" opacity="0.9"/><path d="M16 40 q14 9 28 0" fill="none" stroke="#2E9A4E" stroke-width="3" stroke-linecap="round"/></svg>';
  }
  function bush() {
    return '<svg viewBox="0 0 100 50" aria-hidden="true"><path d="M8 48 C0 30 14 18 26 24 C30 8 52 4 60 18 C70 8 92 14 90 30 C100 34 98 48 90 48 Z" fill="#4FBF6A" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<circle cx="34" cy="26" r="4" fill="#FF8FB8"/><circle cx="62" cy="22" r="4" fill="#FFE36B"/><circle cx="76" cy="34" r="4" fill="#FFFFFF"/></svg>';
  }
  function flower(color) {
    return '<svg viewBox="0 0 30 50" aria-hidden="true"><path d="M15 48 V22" stroke="#3E9F55" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M15 36 q-8 -2 -9 -9 q8 1 9 9z" fill="#5CC46E"/>' +
      '<g fill="' + color + '" stroke="' + INK + '" stroke-width="1.8"><circle cx="15" cy="9" r="6"/><circle cx="23" cy="15" r="6"/>' +
      '<circle cx="20" cy="24" r="6"/><circle cx="10" cy="24" r="6"/><circle cx="7" cy="15" r="6"/></g>' +
      '<circle cx="15" cy="17" r="4.5" fill="#FFD84A" stroke="' + INK + '" stroke-width="1.8"/></svg>';
  }

  /* ==== Last-Minute Pricing ==== */
  var LIVERY = "#F2655A", SEAT = "#33B5A5", SEAT_DARK = "#23877B";
  var PAX = [
    { skin: "#FFD8B5", hair: "#5A3A22", shirt: "#E85D75" },
    { skin: "#C98B5E", hair: "#2B2B2B", shirt: "#4AA3DF" },
    { skin: "#F2C29B", hair: "#F2B33D", shirt: "#7BC96F" },
    { skin: "#8D5A3B", hair: "#1F1A17", shirt: "#B07BE0" },
    { skin: "#FFE0C7", hair: "#C65A2E", shirt: "#F2A33A" }
  ];
  var WIN_X = [150, 194, 238, 282, 326], WIN_Y = 96, WIN_R = 18;
  var BODY = "M64 64 H330 C372 64 398 84 406 104 C410 116 402 128 386 132 C376 135 360 136 340 136 H64 C44 136 28 120 28 100 C28 80 44 64 64 64 Z";
  function seated(n, cx, cy) {
    var p = PAX[n % PAX.length];
    return '<path d="M' + (cx - 15) + ' ' + (cy + 20) + ' q0 -11 15 -11 q15 0 15 11 z" fill="' + p.shirt + '" stroke="' + INK + '" stroke-width="2"/>' +
      '<circle cx="' + cx + '" cy="' + (cy - 1) + '" r="9.5" fill="' + p.skin + '" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M' + (cx - 9.5) + ' ' + (cy - 2) + ' q0 -10 9.5 -10 q9.5 0 9.5 10 q-4 -5 -9.5 -4 q-6 0 -9.5 4 z" fill="' + p.hair + '" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="' + (cx - 3.5) + '" cy="' + cy + '" r="1.5" fill="' + INK + '"/><circle cx="' + (cx + 3.5) + '" cy="' + cy + '" r="1.5" fill="' + INK + '"/>' +
      '<path d="M' + (cx - 3) + ' ' + (cy + 3.5) + ' q3 3 6 0" fill="none" stroke="' + INK + '" stroke-width="1.6" stroke-linecap="round"/>';
  }
  function wheelP(x, y, r) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#2A3550"/><circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.42) + '" fill="#C4CEDD"/>';
  }
  /* the plane, viewBox 420 x 180, facing right; opts.pax: the windows (0 to 4) with a passenger in them */
  function plane(opts) {
    var o = opts || {}, pax = o.pax || [], id = "cvp" + (++uid), wins = "", clips = "";
    for (var i = 0; i < WIN_X.length; i++) {
      var x = WIN_X[i];
      clips += '<clipPath id="' + id + "w" + i + '"><circle cx="' + x + '" cy="' + WIN_Y + '" r="' + (WIN_R - 1.5) + '"/></clipPath>';
      wins += '<g clip-path="url(#' + id + "w" + i + ')">' +
          '<circle cx="' + x + '" cy="' + WIN_Y + '" r="' + WIN_R + '" fill="#FFF1D6"/>' +
          '<rect x="' + (x - 12) + '" y="' + (WIN_Y - 2) + '" width="24" height="26" rx="8" fill="' + SEAT + '" stroke="' + SEAT_DARK + '" stroke-width="2"/>' +
          (pax.indexOf(i) >= 0 ? seated(i, x, WIN_Y) : "") +
        '</g>' +
        '<circle cx="' + x + '" cy="' + WIN_Y + '" r="' + WIN_R + '" fill="none" stroke="' + INK + '" stroke-width="3.5"/>' +
        '<path d="M' + (x - 12) + ' ' + (WIN_Y - 7) + ' a13 13 0 0 1 7 -7" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.85"/>';
    }
    return '<svg class="cv-plane" viewBox="0 0 420 180" aria-hidden="true"><defs>' + clips +
      '<clipPath id="' + id + 'b"><path d="' + BODY + '"/></clipPath></defs>' +
      (o.shadow === false ? "" : '<ellipse cx="225" cy="174" rx="178" ry="6" fill="' + INK + '" opacity="0.16"/>') +
      '<path d="M50 74 L30 16 Q28 7 37 7 L64 7 Q72 7 76 14 L114 74 Z" fill="' + LIVERY + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M58 22 l3.2 7.4 7.8 0.8 -5.9 5.2 1.7 7.7 -6.8 -4 -6.8 4 1.7 -7.7 -5.9 -5.2 7.8 -0.8z" fill="#FFFFFF"/>' +
      '<path d="' + BODY + '" fill="#FFFFFF"/>' +
      '<g clip-path="url(#' + id + 'b)"><rect x="20" y="121" width="400" height="20" fill="#E6ECF5"/>' +
        '<rect x="20" y="112" width="400" height="7" fill="' + LIVERY + '"/></g>' +
      '<path d="M350 78 H376 Q392 84 400 100 H350 Q344 100 344 94 V84 Q344 78 350 78 Z" fill="#C8ECFF" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M353 95 l7 -12 M361 95 l4 -7" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" opacity="0.9"/>' +
      '<rect x="100" y="72" width="24" height="56" rx="7" fill="#F4F7FB" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle cx="112" cy="88" r="5" fill="#C8ECFF" stroke="' + INK + '" stroke-width="2"/>' +
      wins +
      '<path d="' + BODY + '" fill="none" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M204 118 L292 118 L240 158 L176 158 Z" fill="#DCE5F1" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<rect x="214" y="140" width="58" height="22" rx="11" fill="#F4F7FB" stroke="' + INK + '" stroke-width="3"/>' +
      '<ellipse cx="270" cy="151" rx="5" ry="9" fill="#9AA7BC" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<path d="M226 162 V164 M372 134 V160" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
      wheelP(226, 166, 8) + wheelP(372, 166, 8) + '</svg>';
  }
  function tower() {
    return '<svg viewBox="0 0 60 160" aria-hidden="true">' +
      '<path d="M30 2 V16" stroke="' + INK + '" stroke-width="3"/><circle cx="30" cy="4" r="3.5" fill="' + LIVERY + '" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M22 60 L18 158 H42 L38 60 Z" fill="#F4F7FB" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M21 90 H39 M20 120 H40" stroke="#C4CEDD" stroke-width="3"/>' +
      '<path d="M6 30 H54 L48 58 H12 Z" fill="#8FD3FF" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M18 32 V56 M30 32 V56 M42 32 V56" stroke="' + INK + '" stroke-width="2"/>' +
      '<rect x="2" y="16" width="56" height="14" rx="5" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3"/>' +
      '<rect x="10" y="58" width="40" height="8" rx="3" fill="#DCE5F1" stroke="' + INK + '" stroke-width="3"/>' +
      '</svg>';
  }
  function windsock() {
    return '<svg viewBox="0 0 70 90" aria-hidden="true">' +
      '<path d="M8 6 V88" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>' +
      '<g class="cv-sock"><path d="M10 8 L64 16 L62 28 L10 34 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M10 8 L24 10 L24 33 L10 34 Z M37 12 L50 14 L50 30 L37 31 Z" fill="' + LIVERY + '"/>' +
      '<path d="M10 8 L64 16 L62 28 L10 34 Z" fill="none" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/></g>' +
      '</svg>';
  }

  /* a spark, viewBox 40 x 40 */
  function spark(color) {
    return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 C22 15 25 18 38 20 C25 22 22 25 20 38 C18 25 15 22 2 20 C15 18 18 15 20 2 Z" fill="' + (color || "#FFC531") + '" stroke="' + INK + '" stroke-width="2"/></svg>';
  }

  /* ==== Trading Bot (2026-12-10): the price tiles and the bot, copied from trading-bot/js/art.js ==== */
  var TILE = {
    LOW: { fill: "#2EC4B6", dark: "#1A9A8E", soft: "#D2F4F0", ink: "#0B776D", mark: "#FFFFFF" },
    MEDIUM: { fill: "#FFC736", dark: "#D9A514", soft: "#FFF4C6", ink: "#8A6500", mark: INK },
    HIGH: { fill: "#D81B60", dark: "#A8124A", soft: "#FBD3E1", ink: "#B3124E", mark: "#FFFFFF" }
  };
  var SHAPE = {
    LOW: '<path d="M11.5 14 H28.5 L20 27.5 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round"/>',
    MEDIUM: '<rect x="10.5" y="17" width="19" height="6.5" rx="3.2" fill="' + INK + '"/>',
    HIGH: '<path d="M11.5 26.5 H28.5 L20 13 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round"/>'
  };
  /* a price tile, viewBox 40 x 40 */
  function priceTile(p) {
    var t = TILE[p];
    return '<svg viewBox="0 0 40 40" aria-hidden="true">' +
      '<rect x="2" y="3.5" width="36" height="35" rx="10" fill="' + t.dark + '"/>' +
      '<rect x="2" y="1.5" width="36" height="34" rx="10" fill="' + t.fill + '" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<path d="M9 7.5 q3 -2.5 8 -2.5" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.55"/>' +
      SHAPE[p] + '</svg>';
  }

  /* the bot, viewBox 120 x 150, facing us; mood "happy", "sad", "wow" or plain */
  function bot(mood) {
    var eyes, mouth;
    if (mood === "happy") {
      eyes = '<path d="M38 56 q6 -8 12 0 M70 56 q6 -8 12 0" fill="none" stroke="#7FE7FF" stroke-width="4.5" stroke-linecap="round"/>';
      mouth = '<path d="M48 68 q12 10 24 0" fill="none" stroke="#7FE7FF" stroke-width="4" stroke-linecap="round"/>';
    } else if (mood === "sad") {
      eyes = '<path d="M38 52 l12 4 M82 52 l-12 4" fill="none" stroke="#7FE7FF" stroke-width="4.5" stroke-linecap="round"/>';
      mouth = '<path d="M48 72 q12 -9 24 0" fill="none" stroke="#7FE7FF" stroke-width="4" stroke-linecap="round"/>';
    } else if (mood === "wow") {
      eyes = '<circle cx="44" cy="54" r="6" fill="#7FE7FF"/><circle cx="76" cy="54" r="6" fill="#7FE7FF"/>';
      mouth = '<circle cx="60" cy="70" r="4.5" fill="none" stroke="#7FE7FF" stroke-width="3.5"/>';
    } else {
      eyes = '<rect x="39" y="49" width="10" height="11" rx="4" fill="#7FE7FF"/><rect x="71" y="49" width="10" height="11" rx="4" fill="#7FE7FF"/>';
      mouth = '<path d="M50 69 h20" stroke="#7FE7FF" stroke-width="4" stroke-linecap="round"/>';
    }
    return '<svg viewBox="0 0 120 150" aria-hidden="true">' +
      '<ellipse cx="60" cy="146" rx="40" ry="4" fill="' + INK + '" opacity="0.15"/>' +
      '<path d="M60 8 V22" stroke="' + INK + '" stroke-width="3.5"/>' +
      '<circle cx="60" cy="8" r="6" fill="#FF8A3D" stroke="' + INK + '" stroke-width="3"/>' +
      '<rect x="10" y="44" width="10" height="24" rx="5" fill="#B9A8FF" stroke="' + INK + '" stroke-width="3"/>' +
      '<rect x="100" y="44" width="10" height="24" rx="5" fill="#B9A8FF" stroke="' + INK + '" stroke-width="3"/>' +
      '<rect x="18" y="22" width="84" height="66" rx="22" fill="#EEF1FB" stroke="' + INK + '" stroke-width="3.5"/>' +
      '<rect x="28" y="36" width="64" height="44" rx="14" fill="' + INK + '"/>' +
      eyes + mouth +
      '<path d="M26 34 q6 -8 18 -8" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="44" y="88" width="32" height="8" fill="#B9A8FF" stroke="' + INK + '" stroke-width="3"/>' +
      '<rect class="tb-body" x="26" y="94" width="68" height="46" rx="14" fill="#7C6CF2" stroke="' + INK + '" stroke-width="3.5"/>' +
      '<rect x="44" y="104" width="32" height="18" rx="6" fill="#EEF1FB" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<circle cx="53" cy="113" r="3" fill="#2EC4B6"/><circle cx="67" cy="113" r="3" fill="#FF8A3D"/>' +
      '</svg>';
  }

  /* the price board of the cover: four days of prices joined by a line, viewBox 180 x 120 */
  function board() {
    var pts = [["LOW", 20, 88], ["MEDIUM", 62, 58], ["HIGH", 104, 28], ["MEDIUM", 146, 58]], s = "", line = "";
    pts.forEach(function (q) { line += q[1] + "," + q[2] + " "; });
    s += '<rect x="3" y="5" width="174" height="112" rx="14" fill="#C9D3E6"/>';
    s += '<rect x="3" y="3" width="174" height="110" rx="14" fill="#FFFFFF" stroke="' + INK + '" stroke-width="4"/>';
    s += '<rect x="10" y="14" width="160" height="26" rx="7" fill="#FDEAF1"/><rect x="10" y="44" width="160" height="28" rx="7" fill="#FFF8DE"/><rect x="10" y="76" width="160" height="28" rx="7" fill="#E5F8F6"/>';
    s += '<polyline points="' + line.trim() + '" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
    pts.forEach(function (q) { s += place(priceTile(q[0]), q[1] - 15, q[2] - 15, 30, 30); });
    return '<svg viewBox="0 0 180 120" aria-hidden="true">' + s + '</svg>';
  }

  /* ==== Ship or Fix (2026-12-10): the window faces, the rocket, its pad and the toolbox, copied from
     ship-or-fix/js/art.js (the faces are the live coding's, 08_live_coding/source/shared/sof-notation.js) ==== */
  var NAVY = "#1E1442";
  var SOF = {
    STABLE: { fill: "#2EC4B6" }, BUGGY: { fill: "#D81B60" },
    SHIP: { fill: "#2F6BFF", dark: "#1F4FCC" }, FIX: { fill: "#FF9E1B", dark: "#C27400" }
  };
  function sofSvg(vb, body) { return '<svg viewBox="' + vb + '" aria-hidden="true">' + body + "</svg>"; }
  function sofStar(x, y, r, fill) {
    return '<path d="M' + x + " " + (y - r) + " Q" + x + " " + y + " " + (x + r) + " " + y + " Q" + x + " " + y + " " + x + " " + (y + r) +
      " Q" + x + " " + y + " " + (x - r) + " " + y + " Q" + x + " " + y + " " + x + " " + (y - r) + ' Z" fill="' + (fill || "#FFC736") +
      '" stroke="' + NAVY + '" stroke-width="1.4" stroke-linejoin="round"/>';
  }
  function sofBug(x, y, sc, rot) {
    var st = 'stroke="' + NAVY + '"';
    return '<g transform="translate(' + x + " " + y + ") rotate(" + rot + ") scale(" + sc + ')">' +
      '<path d="M-5 -2 L-11 -6 M-6 3 L-12 3.5 M-5 7.5 L-10 11.5 M5 -2 L11 -6 M6 3 L12 3.5 M5 7.5 L10 11.5" ' + st +
      ' stroke-width="2" stroke-linecap="round" fill="none"/>' +
      '<path d="M-1.6 -11 Q-4 -16 -7 -16.4 M1.6 -11 Q4 -16 7 -16.4" ' + st + ' stroke-width="1.6" stroke-linecap="round" fill="none"/>' +
      '<circle cx="-7" cy="-16.4" r="1.4" fill="' + NAVY + '"/><circle cx="7" cy="-16.4" r="1.4" fill="' + NAVY + '"/>' +
      '<circle cx="0" cy="-8" r="4.8" fill="' + NAVY + '"/>' +
      '<ellipse cx="0" cy="3.2" rx="7.6" ry="9" fill="' + SOF.BUGGY.fill + '" ' + st + ' stroke-width="2"/>' +
      '<path d="M0 -5.6 V12" ' + st + ' stroke-width="1.6"/>' +
      '<circle cx="-3.5" cy="1.4" r="1.7" fill="' + NAVY + '"/><circle cx="3.6" cy="5.8" r="1.5" fill="' + NAVY + '"/>' +
      '<circle cx="-2.9" cy="7.6" r="1.2" fill="' + NAVY + '"/><circle cx="3.1" cy="-0.2" r="1.1" fill="' + NAVY + '"/>' +
      '<circle cx="-1.8" cy="-8.9" r="1.35" fill="#FFFFFF"/><circle cx="1.8" cy="-8.9" r="1.35" fill="#FFFFFF"/>' +
      "</g>";
  }
  function sofFace(state, opts) {
    opts = opts || {};
    var mini = !!opts.mini, c = SOF[state] || SOF.STABLE;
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
      if (mini) s.push(sofBug(101, 73, 1.05, 24));
      else s.push(sofBug(101, 75, 0.95, 24), sofBug(24, 52, 0.82, -32));
    } else {
      s.push('<ellipse cx="52" cy="51" rx="3.8" ry="5.4" fill="' + NAVY + '"/><ellipse cx="76" cy="51" rx="3.8" ry="5.4" fill="' + NAVY + '"/>');
      s.push('<circle cx="53.4" cy="48.5" r="1.4" fill="#FFFFFF"/><circle cx="77.4" cy="48.5" r="1.4" fill="#FFFFFF"/>');
      s.push('<path d="M50 63 Q64 77 78 63" fill="none" stroke="' + NAVY + '" stroke-width="3.4" stroke-linecap="round"/>');
      s.push('<ellipse cx="41" cy="62" rx="5.2" ry="3.1" fill="#FF8FB1" opacity="0.8"/><ellipse cx="87" cy="62" rx="5.2" ry="3.1" fill="#FF8FB1" opacity="0.8"/>');
      if (!mini) s.push(sofStar(103, 44, 6.5), sofStar(26, 76, 5), sofStar(108, 78, 3.6, "#FFFFFF"));
    }
    return sofSvg("0 0 132 102", s.join(""));
  }
  function sofRocket(flame) {
    var c = SOF.SHIP, i = 'stroke="' + NAVY + '" stroke-width="3" stroke-linejoin="round"';
    return sofSvg("0 0 80 120",
      (flame ? '<path class="sf-flame" d="M30 92 Q40 126 50 92 Z" fill="#FFC736" stroke="#FF6B2C" stroke-width="3" stroke-linejoin="round"/>' : "") +
      '<path d="M22 64 L8 88 L24 86 Z" fill="' + c.dark + '" ' + i + '/>' +
      '<path d="M58 64 L72 88 L56 86 Z" fill="' + c.dark + '" ' + i + '/>' +
      '<path d="M40 4 C58 18 62 46 56 90 H24 C18 46 22 18 40 4 Z" fill="' + c.fill + '" ' + i + '/>' +
      '<path d="M30 20 Q34 12 40 9" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.6"/>' +
      '<circle cx="40" cy="44" r="10" fill="#EAF6FF" ' + i + '/><circle cx="37" cy="41" r="3" fill="#FFFFFF"/>' +
      '<rect x="26" y="86" width="28" height="8" rx="3" fill="' + NAVY + '"/>');
  }
  function sofPad() {
    return sofSvg("0 0 120 26",
      '<rect x="4" y="4" width="112" height="12" rx="5" fill="#C9D3E6" stroke="' + NAVY + '" stroke-width="3"/>' +
      '<path d="M18 16 L12 24 M102 16 L108 24" stroke="' + NAVY + '" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M30 10 H42 M54 10 H66 M78 10 H90" stroke="#FFC736" stroke-width="3" stroke-linecap="round"/>');
  }
  function sofToolbox() {
    var c = SOF.FIX, i = 'stroke="' + NAVY + '" stroke-width="3" stroke-linejoin="round"';
    return sofSvg("0 0 100 70",
      '<path d="M34 18 V8 H66 V18" fill="none" stroke="' + NAVY + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<rect x="6" y="18" width="88" height="46" rx="8" fill="' + c.fill + '" ' + i + '/>' +
      '<path d="M6 34 H94" stroke="' + NAVY + '" stroke-width="3"/>' +
      '<rect x="42" y="29" width="16" height="10" rx="3" fill="#FFFFFF" ' + i + '/>' +
      '<path d="M14 24 Q20 21 28 21" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.6"/>');
  }

  /* ==== Car Racing (2026-12-10): the field, the road and the red car of car-racing/js/gym.js (Gymnasium's
     CarRacing-v3), seen from above, in the gym's own colours; the car is the gym's four hull polygons and four wheels ==== */
  var GYM = { bg: "#66CC66", grass: "#66E666", road: "#666666", red: "#CC0000", kerb: "#FF0000" };
  var GYM_HULL = [
    [[-60, 130], [60, 130], [60, 110], [-60, 110]],
    [[-15, 120], [15, 120], [20, 20], [-20, 20]],
    [[25, 20], [50, -10], [50, -40], [20, -90], [-20, -90], [-50, -40], [-50, -10], [-25, 20]],
    [[-50, -120], [50, -120], [50, -90], [-50, -90]]
  ];
  var GYM_WHEELS = [[-55, 80], [55, 80], [-55, -82], [55, -82]];
  /* the car, nose up, viewBox 150 x 280 */
  function racer() {
    var s = '<svg viewBox="-75 -140 150 280" aria-hidden="true"><g transform="scale(1 -1)">';
    GYM_WHEELS.forEach(function (w) {
      s += '<rect x="' + (w[0] - 14) + '" y="' + (w[1] - 27) + '" width="28" height="54" rx="5" fill="#111111" stroke="' + INK + '" stroke-width="6"/>';
    });
    GYM_HULL.forEach(function (p) {
      s += '<polygon points="' + p.map(function (q) { return q.join(","); }).join(" ") + '" fill="' + GYM.red + '" stroke="' + INK + '" stroke-width="7" stroke-linejoin="round"/>';
    });
    s += '<path d="M-30 -20 L-36 -45" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" opacity="0.55"/>';
    return s + "</g></svg>";
  }
  /* a checkered flag on its pole, viewBox 60 x 90 */
  function flag() {
    var s = '<svg viewBox="0 0 60 90" aria-hidden="true"><path d="M8 6 V86" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M10 8 H54 V38 H10 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>';
    for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) {
      if ((r + c) % 2 === 0) s += '<rect x="' + (10 + c * 11) + '" y="' + (8 + r * 10) + '" width="11" height="10" fill="' + INK + '"/>';
    }
    return s + "</svg>";
  }
  /* the field and a bend of the road with its kerbs, viewBox 320 x 220 */
  var BEND = "M-40 196 C60 200 100 118 160 100 S250 40 360 38";
  function field() {
    var s = '<svg viewBox="0 0 320 220" aria-hidden="true"><rect x="-4" y="-4" width="328" height="228" fill="' + GYM.bg + '"/>';
    for (var x = 0; x < 320; x += 40) for (var y = 0; y < 220; y += 40) {
      if ((x + y) % 80 === 0) s += '<rect x="' + x + '" y="' + y + '" width="40" height="40" fill="' + GYM.grass + '"/>';
    }
    s += '<path d="' + BEND + '" fill="none" stroke="' + INK + '" stroke-width="66"/>' +
      '<path d="' + BEND + '" fill="none" stroke="#FFFFFF" stroke-width="60"/>' +
      '<path d="' + BEND + '" fill="none" stroke="' + GYM.kerb + '" stroke-width="60" stroke-dasharray="11 11"/>' +
      '<path d="' + BEND + '" fill="none" stroke="' + GYM.road + '" stroke-width="48"/>';
    return s + "</svg>";
  }

  /* ==== sky ==== */
  function cloud() {
    return '<svg viewBox="0 0 160 70" aria-hidden="true"><path d="M24 62 q-20 0 -20 -16 q0 -16 20 -16 q2 -22 28 -22 q18 0 26 14 q8 -10 22 -8 q22 4 20 24 q20 0 20 12 q0 12 -18 12 z" fill="#FFFFFF"/></svg>';
  }
  function hills() {
    return '<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M0 60 Q50 20 110 48 T230 40 T340 46 T400 36 V100 H0 Z" fill="#B9E79A"/>' +
      '<path d="M0 78 Q70 48 140 72 T280 66 T400 70 V100 H0 Z" fill="#8FD67A"/></svg>';
  }
  function star(on) {
    return '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2.5l4.1 8.4 9.2 1.3-6.7 6.5 1.6 9.2L16 23.6l-8.2 4.3 1.6-9.2-6.7-6.5 9.2-1.3z" fill="' + (on === false ? "#DCE5F1" : "#FFC531") + '" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/></svg>';
  }

  /* ==== Nim (since 2026-12-10, from nim/js/art.js) ==== */
  var NIM_NAVY = "#1E1442";
  var NIM_COL = { BOT: { fill: "#F2386F", dark: "#B81E4F" }, PICK: { fill: "#FFC736" } };
  var NIM_STONES = [
    { fill: "#B9C2D3", dark: "#8F9AB0" }, { fill: "#C9BBA8", dark: "#A08E77" },
    { fill: "#A8B8B4", dark: "#7F948F" }, { fill: "#C4B6CC", dark: "#9A88A6" }, { fill: "#BCC6B0", dark: "#94A085" }
  ];
  function svg(vb, body, cls) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" class="' + (cls || "") + '" aria-hidden="true">' + body + "</svg>";
  }
  /* a heap of n stones, viewBox 100 x (16 + 44 n), the bottom stone first; top: the k of the topmost stone's tone */
  function nimHeap(n, k) {
    var h = 16 + 44 * n, s = "";
    for (var i = 0; i < n; i++) s += place(nimStone(k + i * 3), 0, h - 64 - i * 44, 100, 64);
    return '<svg viewBox="0 0 100 ' + h + '" aria-hidden="true" overflow="visible">' + s + "</svg>";
  }
  /* a stone, viewBox 100 x 64; k picks the tone and the shape */
  function nimStone(k) {
    var t = NIM_STONES[((k % NIM_STONES.length) + NIM_STONES.length) % NIM_STONES.length];
    var shapes = [
      "M12 38 C8 20 26 8 50 8 C76 8 94 18 90 38 C88 54 70 58 50 58 C28 58 14 54 12 38 Z",
      "M10 36 C10 18 30 10 52 9 C74 8 92 20 90 36 C88 52 72 58 48 58 C26 58 10 52 10 36 Z",
      "M14 40 C6 24 24 10 46 9 C70 8 94 16 90 36 C87 52 68 58 48 58 C30 58 18 52 14 40 Z"
    ];
    var d = shapes[k % shapes.length];
    return svg("0 0 100 64",
      '<path d="' + d + '" transform="translate(0 4)" fill="' + t.dark + '"/>' +
      '<path d="' + d + '" fill="' + t.fill + '" stroke="' + NIM_NAVY + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M26 22 Q36 15 52 15" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.7"/>' +
      '<circle cx="68" cy="38" r="3" fill="' + t.dark + '" opacity="0.7"/><circle cx="58" cy="44" r="2" fill="' + t.dark + '" opacity="0.6"/>',
      "nm-stone-svg");
  }

  /* the bot, viewBox 120 x 132: a boulder with a screen for a face; mood "plain", "think", "happy", "sad", "wow" */
  function nimBot(mood) {
    var c = NIM_COL.BOT, eye = "#FFE3EC", face;
    if (mood === "happy") {
      face = '<path d="M40 62 q7 -9 14 0 M66 62 q7 -9 14 0" fill="none" stroke="' + eye + '" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M48 74 q12 11 24 0" fill="none" stroke="' + eye + '" stroke-width="4.5" stroke-linecap="round"/>';
    } else if (mood === "sad") {
      face = '<path d="M40 57 l13 4 M80 57 l-13 4" fill="none" stroke="' + eye + '" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M48 79 q12 -10 24 0" fill="none" stroke="' + eye + '" stroke-width="4.5" stroke-linecap="round"/>';
    } else if (mood === "think") {
      face = '<ellipse cx="47" cy="60" rx="5" ry="6" fill="' + eye + '"/><ellipse cx="73" cy="60" rx="5" ry="6" fill="' + eye + '"/>' +
        '<circle cx="49" cy="57" r="2" fill="' + NIM_NAVY + '"/><circle cx="75" cy="57" r="2" fill="' + NIM_NAVY + '"/>' +
        '<circle cx="50" cy="77" r="3" fill="' + eye + '" class="nm-dot d1"/><circle cx="60" cy="77" r="3" fill="' + eye + '" class="nm-dot d2"/>' +
        '<circle cx="70" cy="77" r="3" fill="' + eye + '" class="nm-dot d3"/>';
    } else if (mood === "wow") {
      face = '<circle cx="47" cy="60" r="7" fill="' + eye + '"/><circle cx="73" cy="60" r="7" fill="' + eye + '"/>' +
        '<circle cx="47" cy="60" r="2.6" fill="' + NIM_NAVY + '"/><circle cx="73" cy="60" r="2.6" fill="' + NIM_NAVY + '"/>' +
        '<ellipse cx="60" cy="78" rx="5" ry="6" fill="' + eye + '"/>';
    } else {
      face = '<ellipse cx="47" cy="60" rx="5" ry="6.5" fill="' + eye + '"/><ellipse cx="73" cy="60" rx="5" ry="6.5" fill="' + eye + '"/>' +
        '<path d="M50 75 q10 6 20 0" fill="none" stroke="' + eye + '" stroke-width="4.5" stroke-linecap="round"/>';
    }
    var o = 'stroke="' + NIM_NAVY + '" stroke-width="4" stroke-linejoin="round"';
    return svg("0 0 120 132",
      '<ellipse cx="60" cy="126" rx="44" ry="5" fill="' + NIM_NAVY + '" opacity="0.16"/>' +
      /* the antenna with its light */
      '<path d="M60 22 V8" stroke="' + NIM_NAVY + '" stroke-width="4" stroke-linecap="round"/>' +
      '<circle class="nm-bulb" cx="60" cy="8" r="6" fill="' + NIM_COL.PICK.fill + '" stroke="' + NIM_NAVY + '" stroke-width="3"/>' +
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

  /* ==== the three scenes, viewBox 320 x 220, the ground at y 212 ====
     opts.text false: no letters inside the drawings; opts.trim true: the hero alone with a prop or two */
  function g(cls, inner) { return '<g class="cv-h ' + cls + '">' + inner + '</g>'; }
  /* ---- Golden Goose cover (from golden-goose/cover-scene.js) ---- */
  var GG_GOLD = "#FFC531", GG_GOLDDK = "#E3A100";
  function ggGoose() {
    var o = 'stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"';
    return '<svg viewBox="0 0 140 130" aria-hidden="true">' +
      '<ellipse cx="70" cy="124" rx="48" ry="5" fill="' + INK + '" opacity="0.15"/>' +
      '<path d="M46 118 L40 130 M46 118 L52 130 M46 118 L34 129" stroke="' + GG_GOLDDK + '" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      '<path d="M74 118 L68 130 M74 118 L80 130 M74 118 L62 129" stroke="' + GG_GOLDDK + '" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      '<path d="M18 78 Q14 54 40 46 Q66 36 96 52 Q116 62 112 90 Q108 118 66 118 Q26 118 18 78 Z" fill="#FFFFFF" ' + o + '/>' +
      '<path d="M18 72 Q4 66 -2 76 Q8 80 20 84 Z" fill="#FFFFFF" ' + o + '/>' +
      '<path d="M44 66 Q70 54 100 68 Q78 86 54 82 Q44 76 44 66 Z" fill="' + GG_GOLD + '" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M54 68 Q70 65 86 70" fill="none" stroke="' + GG_GOLDDK + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M94 56 Q116 48 120 24" fill="none" stroke="#FFFFFF" stroke-width="18" stroke-linecap="round"/>' +
      '<path d="M94 56 Q116 48 120 24" fill="none" ' + o + ' stroke-width="4"/>' +
      '<circle cx="121" cy="20" r="14" fill="#FFFFFF" ' + o + '/>' +
      '<path d="M133 15 L152 19 L133 26 Z" fill="' + GG_GOLD + '" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<circle cx="124" cy="16" r="3.2" fill="' + INK + '"/><circle cx="125.4" cy="14.8" r="1.1" fill="#FFFFFF"/>' +
      '</svg>';
  }
  function ggNest() {
    return '<svg viewBox="0 0 110 56" aria-hidden="true">' +
      '<path d="M55 0 C68 12 73 26 73 33 A18 20 0 0 1 37 33 C37 26 42 12 55 0 Z" fill="' + GG_GOLD + '" stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"/>' +
      '<path d="M46 28 a9 11 0 0 0 7 9" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.7"/>' +
      '<circle cx="48" cy="14" r="2.2" fill="#FFFFFF" opacity="0.85"/>' +
      '<path d="M8 20 Q55 44 102 20 Q106 40 55 50 Q4 40 8 20 Z" fill="#C99A52"/>' +
      '<path d="M8 16 Q55 36 102 16" fill="none" stroke="#F0DCA8" stroke-width="8" stroke-linecap="round"/></svg>';
  }
  function ggBarn() {
    var o = 'stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"';
    return '<svg viewBox="0 0 120 100" aria-hidden="true">' +
      '<rect x="14" y="44" width="92" height="52" rx="4" fill="#E0452F" ' + o + '/>' +
      '<path d="M6 46 L60 12 L114 46 Z" fill="#C8371F" ' + o + '/>' +
      '<path d="M60 12 L106 42" stroke="#FF7A5E" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M48 96 V64 a12 12 0 0 1 24 0 V96 Z" fill="#FFE7BF" ' + o + '/>' +
      '<path d="M60 64 V96 M48 80 H72" stroke="#C99A52" stroke-width="2.6"/>' +
      '<rect x="24" y="54" width="16" height="14" rx="3" fill="#FFE7BF" ' + o + '/>' +
      '<rect x="80" y="54" width="16" height="14" rx="3" fill="#FFE7BF" ' + o + '/></svg>';
  }
  function ggCoin() {
    return '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="' + GG_GOLD + '" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle cx="20" cy="20" r="10" fill="none" stroke="' + GG_GOLDDK + '" stroke-width="2.6"/>' +
      '<path d="M13 14 a9 9 0 0 1 5 -4" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/></svg>';
  }

  /* ---- Wavering Customer cover (a shop front and a happy shopper) ---- */
  function custShop() {
    var o = 'stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"';
    var s = '<svg viewBox="0 0 150 150" aria-hidden="true">';
    s += '<rect x="8" y="42" width="134" height="108" rx="6" fill="#FDF3E0" ' + o + '/>';
    s += '<rect x="24" y="98" width="102" height="52" fill="#EAD9B6" ' + o + '/>';
    s += '<rect x="24" y="98" width="102" height="12" fill="#D8C090" stroke="' + INK + '" stroke-width="3"/>';
    s += '<path d="M2 42 H148 V60 Q130 74 112 60 Q94 74 76 60 Q58 74 40 60 Q22 74 4 60 Z" fill="#12B5C9" ' + o + '/>';
    var stripes = ["#12B5C9", "#FFFFFF", "#12B5C9", "#FFFFFF", "#12B5C9", "#FFFFFF"];
    for (var i = 0; i < stripes.length; i += 1) {
      if (i % 2 === 1) s += '<path d="M' + (4 + i * 24) + ' 42 H' + (28 + i * 24) + ' V60 Q' + (16 + i * 24) + ' 70 ' + (4 + i * 24) + ' 60 Z" fill="#FFFFFF" opacity="0.9"/>';
    }
    s += '<rect x="42" y="14" width="66" height="24" rx="6" fill="#FFFFFF" ' + o + '/>';
    s += '<text x="75" y="32" text-anchor="middle" font-family="Lilita One, system-ui, sans-serif" font-size="16" fill="' + INK + '">SHOP</text>';
    s += '<circle cx="110" cy="124" r="10" fill="#FF9E1B" stroke="' + INK + '" stroke-width="3"/>';
    s += '<text x="110" y="129" text-anchor="middle" font-family="Lilita One, system-ui, sans-serif" font-size="11" fill="#7A3B00">$</text>';
    return s + '</svg>';
  }
  function custShopper() {
    var o = 'stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"';
    var skin = "#F6C89B", coat = "#12B5C9", hair = "#4A3220";
    return '<svg viewBox="0 0 120 140" aria-hidden="true">' +
      '<ellipse cx="58" cy="134" rx="40" ry="5" fill="' + INK + '" opacity="0.15"/>' +
      '<path d="M24 140 V104 Q24 78 58 78 Q92 78 92 104 V140 Z" fill="' + coat + '" ' + o + '/>' +
      '<path d="M42 82 h32 v8 h-32 z" fill="#FFFFFF" ' + o + '/>' +
      '<rect x="49" y="70" width="18" height="12" fill="#E0A878"/>' +
      '<path d="M32 46 Q32 22 58 22 Q84 22 84 46 Q84 70 58 74 Q32 70 32 46 Z" fill="' + skin + '" ' + o + '/>' +
      '<path d="M32 44 Q36 20 58 20 Q80 20 84 44 Q76 36 58 36 Q40 36 32 44 Z" fill="' + hair + '" ' + o + '/>' +
      '<ellipse cx="41" cy="56" rx="4" ry="5" fill="#F4A9A0" opacity="0.6"/><ellipse cx="75" cy="56" rx="4" ry="5" fill="#F4A9A0" opacity="0.6"/>' +
      '<circle cx="48" cy="52" r="3.8" fill="' + INK + '"/><circle cx="68" cy="52" r="3.8" fill="' + INK + '"/>' +
      '<circle cx="49.2" cy="50.6" r="1.2" fill="#FFFFFF"/><circle cx="69.2" cy="50.6" r="1.2" fill="#FFFFFF"/>' +
      '<path d="M47 62 q11 10 22 0" fill="none" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"/>' +
      '<g transform="translate(84 98)"><rect x="0" y="6" width="26" height="30" rx="3" fill="' + GG_GOLD + '" stroke="' + INK + '" stroke-width="3.2"/>' +
      '<path d="M6 8 Q6 -2 13 -2 Q20 -2 20 8" fill="none" stroke="' + INK + '" stroke-width="3"/></g>' +
      '</svg>';
  }

  /* ---- Double or Nothing cover (from double-or-nothing handoff) ---- */
  function quizLadder() {
    var amts = ["$100", "$200", "$400"], s = "";
    s += '<rect x="5" y="8" width="140" height="166" rx="16" fill="#3A2A6E" stroke="' + INK + '" stroke-width="4"/>';
    s += '<rect x="14" y="16" width="122" height="150" rx="11" fill="#2A1E54"/>';
    s += '<rect x="20" y="22" width="110" height="30" rx="8" fill="#FFC531" stroke="' + INK + '" stroke-width="3"/>';
    s += '<path d="M40 37 l4 -9 4 9 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="1.6" stroke-linejoin="round"/>';
    s += '<text x="92" y="43" text-anchor="middle" font-family="Lilita One, system-ui, sans-serif" font-size="17" fill="#2A1E54">$800</text>';
    for (var i = 0; i < 3; i += 1) {
      var y = 60 + i * 34, lit = i === 0;
      s += '<rect x="20" y="' + y + '" width="110" height="28" rx="8" fill="' + (lit ? "#FFD761" : "rgba(255,255,255,0.12)") + '" stroke="' + (lit ? "#D9A514" : "rgba(255,255,255,0.3)") + '" stroke-width="' + (lit ? 3 : 2) + '"/>';
      s += '<circle cx="36" cy="' + (y + 14) + '" r="8" fill="#FFC531" stroke="' + INK + '" stroke-width="2"/><text x="36" y="' + (y + 18) + '" text-anchor="middle" font-family="Lilita One, system-ui, sans-serif" font-size="10" fill="#B4870C">$</text>';
      s += '<text x="84" y="' + (y + 19) + '" text-anchor="middle" font-family="Lilita One, system-ui, sans-serif" font-size="15" fill="' + (lit ? "#2A1E54" : "#FFFFFF") + '">' + amts[2 - i] + '</text>';
    }
    s += '<path d="M12 74 l10 -6 0 12 z" fill="#FFC531" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"/>';
    return '<svg viewBox="0 0 150 180" aria-hidden="true">' + s + '</svg>';
  }
  function quizHost() {
    var o = 'stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"';
    var skin = "#F6C89B", hair = "#5A3A22", suit = "#5B2DB0";
    return '<svg class="cv-host" viewBox="0 0 120 150" aria-hidden="true">' +
      '<ellipse cx="60" cy="145" rx="42" ry="5" fill="' + INK + '" opacity="0.15"/>' +
      '<path d="M26 150 V118 Q26 94 60 94 Q94 94 94 118 V150 Z" fill="' + suit + '" ' + o + '/>' +
      '<path d="M60 94 L49 118 L60 126 L71 118 Z" fill="#FFFFFF" ' + o + '/>' +
      '<path d="M54 110 L60 116 L66 110 L64 122 H56 Z" fill="#FFC531" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M49 96 L60 108 L49 116 Z M71 96 L60 108 L71 116 Z" fill="#FFFFFF" ' + o + '/>' +
      '<rect x="52" y="84" width="16" height="12" fill="#E0A878"/>' +
      '<path d="M34 54 Q34 28 60 28 Q86 28 86 54 Q86 80 60 84 Q34 80 34 54 Z" fill="' + skin + '" ' + o + '/>' +
      '<path d="M34 50 Q38 26 60 26 Q82 26 86 50 Q78 42 60 42 Q42 42 34 50 Z" fill="' + hair + '" ' + o + '/>' +
      '<ellipse cx="39" cy="62" rx="4.5" ry="5.5" fill="#F4A9A0" opacity="0.6"/><ellipse cx="81" cy="62" rx="4.5" ry="5.5" fill="#F4A9A0" opacity="0.6"/>' +
      '<circle cx="50" cy="59" r="4.2" fill="' + INK + '"/><circle cx="70" cy="59" r="4.2" fill="' + INK + '"/>' +
      '<circle cx="51.4" cy="57.4" r="1.4" fill="#FFFFFF"/><circle cx="71.4" cy="57.4" r="1.4" fill="#FFFFFF"/>' +
      '<path d="M48 70 q12 11 24 0" fill="none" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"/>' +
      '<g transform="rotate(18 96 106)"><rect x="92" y="94" width="9" height="26" rx="4" fill="#9AA7BC" stroke="' + INK + '" stroke-width="2.6"/>' +
      '<circle cx="96.5" cy="90" r="10" fill="' + INK + '"/></g></svg>';
  }

  function scene(name, opts) {
    var o = opts || {}, s = "", tx = o.text !== false;
    if (name === "bessie") {
      s += place(tree(), 214, 104, 52, 78) + place(tree(), 254, 124, 40, 60);
      s += place(garage({ text: tx }), 6, 44, 186, 155);
      s += g("cv-h1", place(van({ text: tx }), 104, 112, 190, 106));
    } else if (name === "anymal") {
      s += place(tree(), 272, 112, 44, 66);
      s += place(kennel({ text: tx }), 0, 76, 142, 125);
      s += place(bone(), 18, 194, 44, 28);
      s += g("cv-h1", place(dog(), 132, 86, 156, 130));
      s += g("cv-h2", place(ghost(0), 240, 16, 68, 68) + place(ghost(1, true), 176, 0, 50, 50));
      s += place(flower("#FF8FB8"), 280, 180, 17, 28) + place(flower("#FFFFFF"), 297, 186, 15, 25);
    } else if (name === "trading") {
      s += place(board(), 8, 34, 186, 124);
      s += g("cv-h1", place(bot("happy"), 196, 66, 116, 145));
    } else if (name === "ship") {
      s += place(sofFace("STABLE"), 4, 52, 166, 128);
      s += place(sofToolbox(), 112, 160, 66, 46);
      s += place(sofPad(), 196, 186, 112, 24);
      s += g("cv-h1", place(sofRocket(true), 212, 36, 80, 154));
    } else if (name === "nim") {
      s += place(nimHeap(3, 0), 10, 122, 52, 83) + place(nimHeap(4, 1), 66, 99, 52, 106) + place(nimHeap(5, 2), 122, 76, 52, 129);
      s += '<rect x="2" y="202" width="182" height="10" rx="5" fill="#C98A4B" stroke="' + INK + '" stroke-width="3"/>';
      s += g("cv-h1", place(nimBot("happy"), 192, 74, 120, 132));
    } else if (name === "car") {
      s += place(field(), 0, 0, 320, 220);
      s += place(flag(), 252, 112, 44, 66);
      s += g("cv-h1", '<g transform="rotate(62 158 104)">' + place(racer(), 136, 63, 44, 82) + '</g>');
    } else if (name === "pricing") {
      s += place(tower(), 6, 40, 48, 128) + place(windsock(), 268, 114, 44, 57);
      s += g("cv-h1", place(plane({ pax: [0, 2, 3] }), 18, 92, 300, 129));
    } else if (name === "goose") {
      s += place(ggBarn(), 4, 70, 118, 98);
      s += place(ggNest(), 8, 170, 104, 53);
      s += place(ggCoin(), 274, 24, 38, 38);
      s += g("cv-h1", place(ggGoose(), 150, 70, 158, 147));
    } else if (name === "customer") {
      s += place(custShop(), 2, 20, 150, 150);
      s += g("cv-h1", place(custShopper(), 182, 72, 128, 149));
    } else if (name === "quiz") {
      s += place(quizLadder(), 8, 26, 158, 190);
      s += g("cv-h1", place(quizHost(), 196, 60, 120, 150));
    }
    return '<svg class="cv-scene cv-' + name + '" viewBox="0 0 320 220" aria-hidden="true" overflow="visible">' + s + '</svg>';
  }

  /* ==== hero shots for box art and screens, viewBox 220 x 180 ==== */
  function hero(name, opts) {
    var o = opts || {}, s = "", tx = o.text !== false;
    if (name === "bessie") {
      s += place(spark("#FFFFFF"), 18, 26, 22, 22) + place(spark("#FFFFFF"), 184, 36, 16, 16);
      s += g("cv-h1", place(van({ text: tx }), 8, 56, 204, 114));
    } else if (name === "anymal") {
      s += place(bone(), 4, 146, 54, 34);
      s += g("cv-h2", place(ghost(1, true), 150, 2, 64, 64));
      s += g("cv-h1", place(dog(), 34, 44, 160, 133));
    } else if (name === "trading") {
      s += place(spark("#FFFFFF"), 18, 26, 22, 22);
      s += g("cv-h1", place(bot("happy"), 52, 20, 124, 155));
    } else if (name === "ship") {
      s += place(spark("#FFFFFF"), 18, 26, 22, 22);
      s += place(sofFace("STABLE"), 6, 70, 130, 100);
      s += g("cv-h1", place(sofRocket(true), 140, 10, 70, 135));
    } else if (name === "nim") {
      s += place(spark("#FFFFFF"), 18, 26, 22, 22);
      s += place(nimHeap(3, 0), 8, 86, 56, 85) + place(nimStone(4), 152, 140, 56, 36);
      s += g("cv-h1", place(nimBot("happy"), 66, 18, 120, 132));
    } else if (name === "car") {
      s += place(flag(), 150, 8, 52, 78);
      s += g("cv-h1", '<g transform="rotate(30 100 96)">' + place(racer(), 72, 44, 56, 104) + '</g>');
    } else if (name === "pricing") {
      s += place(cloud(), 4, 120, 80, 35) + place(cloud(), 150, 18, 64, 28);
      s += g("cv-h1", '<g transform="rotate(-11 110 96)">' + place(plane({ pax: [0, 2, 3], shadow: false }), -6, 44, 232, 99) + '</g>');
    }
    return '<svg class="cv-hero cv-' + name + '" viewBox="0 0 220 180" aria-hidden="true" overflow="visible">' + s + '</svg>';
  }
  /* a potted plant, viewBox 80 x 110 */
  function plant() {
    return '<svg viewBox="0 0 80 110" aria-hidden="true">' +
      '<path d="M40 70 C30 50 12 46 6 30 C22 30 36 42 40 62 Z" fill="#4FBF6A" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M40 66 C46 40 62 30 76 26 C74 46 58 60 42 70 Z" fill="#55C26E" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M40 68 C36 42 40 18 50 4 C58 24 52 50 42 70 Z" fill="#3FA65A" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M16 66 H64 L58 106 H22 Z" fill="#E8835A" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<rect x="12" y="62" width="56" height="12" rx="4" fill="#F29A72" stroke="' + INK + '" stroke-width="3.5"/></svg>';
  }
  /* a gamepad, generic, viewBox 120 x 72 */
  function gamepad() {
    return '<svg viewBox="0 0 120 72" aria-hidden="true">' +
      '<path d="M30 8 H90 C108 8 118 26 118 46 C118 62 108 70 98 66 C90 63 86 54 78 50 H42 C34 54 30 63 22 66 C12 70 2 62 2 46 C2 26 12 8 30 8 Z" fill="#B48CF2" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<path d="M24 22 h8 v8 h8 v8 h-8 v8 h-8 v-8 h-8 v-8 h8 z" fill="' + INK + '"/>' +
      '<circle cx="86" cy="26" r="6" fill="#FF6B7A" stroke="' + INK + '" stroke-width="2.5"/><circle cx="98" cy="36" r="6" fill="#FFC531" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<rect x="50" y="24" width="8" height="5" rx="2.5" fill="' + INK + '"/><rect x="62" y="24" width="8" height="5" rx="2.5" fill="' + INK + '"/>' +
      '<path d="M30 12 q-12 4 -16 14" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.6"/></svg>';
  }

  window.CoverArt = {
    INK: INK, place: place, van: van, garage: garage, dog: dog, ghost: ghost, bone: bone, kennel: kennel, tree: tree,
    bush: bush, flower: flower, plane: plane, tower: tower, windsock: windsock, priceTile: priceTile, bot: bot, board: board,
    sofFace: sofFace, sofRocket: sofRocket, sofPad: sofPad, sofToolbox: sofToolbox, nimStone: nimStone, nimBot: nimBot, nimHeap: nimHeap,
    racer: racer, flag: flag, field: field,
    spark: spark, cloud: cloud, hills: hills, star: star, scene: scene,
    hero: hero, plant: plant, gamepad: gamepad
  };
})();
