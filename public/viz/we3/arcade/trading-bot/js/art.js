/* art.js: the drawings of the TRADING BOT as SVG strings, window.TBArt. Flat, saturated, light, navy outlines, in
   the look of the other arcade games (../kit).
   The price tiles follow the coordinator's spec of 2026-12-10, shared with the live coding pages of
   ../../09_live_coding_trading_bot: a rounded tile of solid colour with a shape on it, LOW turquoise #2EC4B6 with a
   white down triangle, MEDIUM yellow #FFC736 with a navy bar, HIGH raspberry #D81B60 with a white up triangle; the
   word beside it where there is room. BUY (#1666C8, a cart) and WAIT (#E08A00, a pause sign) use none of the three
   (../../COLOR.md). */
(function () {
  "use strict";
  var INK = "#22314D";
  var TILE = {
    LOW: { fill: "#2EC4B6", dark: "#1A9A8E", soft: "#D2F4F0", ink: "#0B776D", mark: "#FFFFFF" },
    MEDIUM: { fill: "#FFC736", dark: "#D9A514", soft: "#FFF4C6", ink: "#8A6500", mark: INK },
    HIGH: { fill: "#D81B60", dark: "#A8124A", soft: "#FBD3E1", ink: "#B3124E", mark: "#FFFFFF" }
  };
  var ACT = {
    BUY: { fill: "#1666C8", dark: "#0E4A94" },
    WAIT: { fill: "#E08A00", dark: "#9C5F00" }
  };
  var SHAPE = {
    LOW: '<path d="M11.5 14 H28.5 L20 27.5 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round"/>',
    MEDIUM: '<rect x="10.5" y="17" width="19" height="6.5" rx="3.2" fill="' + INK + '"/>',
    HIGH: '<path d="M11.5 26.5 H28.5 L20 13 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round"/>'
  };
  /* a price tile, viewBox 40 x 40 */
  function tile(p) {
    var t = TILE[p];
    return '<svg class="tb-tsvg" viewBox="0 0 40 40" aria-hidden="true">' +
      '<rect x="2" y="3.5" width="36" height="35" rx="10" fill="' + t.dark + '"/>' +
      '<rect x="2" y="1.5" width="36" height="34" rx="10" data-fill="1" fill="' + t.fill + '" stroke="' + INK + '" stroke-width="2.5"/>' +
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
    return '<svg class="tb-botsvg" viewBox="0 0 120 150" aria-hidden="true">' +
      '<ellipse cx="60" cy="146" rx="40" ry="4" fill="' + INK + '" opacity="0.15"/>' +
      '<path d="M60 8 V22" stroke="' + INK + '" stroke-width="3.5"/>' +
      '<circle class="tb-bulb" cx="60" cy="8" r="6" fill="#FF8A3D" stroke="' + INK + '" stroke-width="3"/>' +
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

  /* one share, viewBox 90 x 60: a little certificate */
  function share() {
    return '<svg viewBox="0 0 90 60" aria-hidden="true">' +
      '<rect x="3" y="5" width="84" height="52" rx="8" fill="#C9D3E6"/>' +
      '<rect x="3" y="3" width="84" height="50" rx="8" fill="#FFFDF6" stroke="' + INK + '" stroke-width="3"/>' +
      '<rect x="10" y="10" width="70" height="36" rx="5" fill="none" stroke="#7C6CF2" stroke-width="2" stroke-dasharray="4 3"/>' +
      '<path d="M18 36 L32 26 L44 31 L60 18 L72 22" fill="none" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="72" cy="22" r="4" fill="#7C6CF2" stroke="' + INK + '" stroke-width="2"/></svg>';
  }
  function cart() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 4 H6 L8.5 15 H18.5 L21 7.5 H7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="10" cy="19.5" r="2" fill="currentColor"/><circle cx="17" cy="19.5" r="2" fill="currentColor"/></svg>';
  }
  function pause() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5.5" y="4" width="4.6" height="16" rx="1.6" fill="currentColor"/><rect x="13.9" y="4" width="4.6" height="16" rx="1.6" fill="currentColor"/></svg>';
  }
  function coin() {
    return '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13.5" fill="#FFC531" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle cx="16" cy="16" r="8" fill="none" stroke="#D99A00" stroke-width="2.5"/><path d="M10.5 11.5a7 7 0 0 1 4-3" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/></svg>';
  }
  function calendar() {
    return '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="6" width="26" height="23" rx="5" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M3.5 13 H28.5" stroke="' + INK + '" stroke-width="3"/><rect x="5" y="7.5" width="22" height="4.5" rx="2" fill="#7C6CF2"/>' +
      '<path d="M10 3 V9 M22 3 V9" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="9" y="17" width="5" height="4" rx="1" fill="' + INK + '"/><rect x="18" y="17" width="5" height="4" rx="1" fill="#C9D3E6"/>' +
      '<rect x="9" y="23" width="5" height="3" rx="1" fill="#C9D3E6"/></svg>';
  }
  function crown() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18 L4.5 7 L9 12 L12 5 L15 12 L19.5 7 L21 18 Z" fill="#FFC531" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"/></svg>';
  }
  function sparkle(color) {
    return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 C22 15 25 18 38 20 C25 22 22 25 20 38 C18 25 15 22 2 20 C15 18 18 15 20 2 Z" fill="' + (color || "#FFC531") + '" stroke="' + INK + '" stroke-width="2"/></svg>';
  }
  /* the city behind the office window, viewBox 400 x 120 */
  function city() {
    var b = [[0, 60, 40], [36, 40, 30], [62, 74, 46], [104, 30, 34], [134, 56, 40], [170, 20, 30], [196, 64, 44], [236, 44, 30],
      [262, 70, 40], [298, 36, 34], [328, 58, 38], [362, 28, 40]], s = "";
    b.forEach(function (r, i) {
      s += '<rect x="' + r[0] + '" y="' + (120 - r[1] - 20) + '" width="' + r[2] + '" height="' + (r[1] + 20) + '" rx="3" fill="' + (i % 2 ? "#C7D8F2" : "#B4C8EA") + '"/>';
      for (var y = 120 - r[1] - 10; y < 112; y += 14) s += '<rect x="' + (r[0] + 8) + '" y="' + y + '" width="' + (r[2] - 16) + '" height="5" rx="2" fill="#E6EEFB"/>';
    });
    return '<svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + s + '</svg>';
  }
  function cloud() {
    return '<svg viewBox="0 0 160 70" aria-hidden="true"><path d="M24 62 q-20 0 -20 -16 q0 -16 20 -16 q2 -22 28 -22 q18 0 26 14 q8 -10 22 -8 q22 4 20 24 q20 0 20 12 q0 12 -18 12 z" fill="#FFFFFF"/></svg>';
  }
  /* the desk the bot stands behind, viewBox 200 x 60 */
  function desk() {
    return '<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">' +
      '<rect x="4" y="4" width="192" height="16" rx="6" fill="#F2A66B" stroke="' + INK + '" stroke-width="3.5"/>' +
      '<rect x="16" y="20" width="168" height="38" fill="#E8894A" stroke="' + INK + '" stroke-width="3.5"/>' +
      '<rect x="30" y="28" width="60" height="22" rx="4" fill="#F2A66B" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<rect x="110" y="28" width="60" height="22" rx="4" fill="#F2A66B" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<circle cx="60" cy="39" r="3" fill="' + INK + '"/><circle cx="140" cy="39" r="3" fill="' + INK + '"/></svg>';
  }

  window.TBArt = { INK: INK, TILE: TILE, ACT: ACT, tile: tile, bot: bot, share: share, cart: cart, pause: pause, coin: coin,
    calendar: calendar, crown: crown, sparkle: sparkle, city: city, cloud: cloud, desk: desk };
})();
