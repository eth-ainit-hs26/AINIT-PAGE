/* menu.js: what every start screen of the round "many games" does (design round of 2026-12-10). The master copy is
   design/arcade-many-games/tools/menu.js; each version carries it unchanged as cover/menu.js, after its own
   cover/dress.js, which builds the version's parts around each game.

   The games: one block of markup each, in the order of the arcade,
     <a class="cart" href="<game>/index.html" data-scene="bessie" style="--c:#E04A3A">
       <span class="nm"><em>OLD</em> BESSIE</span> <span class="sub">REPAIR OR REPLACE</span>
       <span class="line">One old van, 13 weeks. Drive her, fix her or buy new!</span></a>
   data-scene names a picture of cover/art.js (CoverArt.scene, CoverArt.hero); --c is the game's colour, from which
   this script derives --cd (darker), --ct (lighter) and --cl (a pale tint) on the same element.

   The selection: the first game is selected at start (class is-sel on its a.cart, data-sel on body), as the cursor
   of a game menu sits on its first item. ArrowLeft and ArrowRight move one game back or on in the arcade's order;
   ArrowUp and ArrowDown move to the nearest game above or below on screen (a grid, a list, a tower); a mouse over a
   game selects it; Enter or Space opens the selected game. Each change sends "cover:select" with
   detail { index, focus, cart }.

   Opening: a click drops a coin into the coin slot of the game (its .door i, or the element that a version marks
   with data-coin-slot while that game is selected), the slot lights up and the game opens; a click with a modifier
   key or another button keeps the link's own behaviour (a new tab); reduced motion, or a slot out of sight, opens the
   game at once. With body[data-pick="first"] and a visible [data-spotlight], a tap of a finger on a game that is not
   selected only selects it (the spotlight shows it) and a second tap opens it; a mouse selects on hover, so one click
   opens. */
(function () {
  "use strict";
  var body = document.body;
  var carts = [].slice.call(document.querySelectorAll("a.cart"));
  var sel = 0, lastPointer = "mouse";

  /* ==== the colours of each game, from its --c ==== */
  function hex(c) { c = c.trim().replace("#", ""); if (c.length === 3) c = c.replace(/./g, "$&$&"); var n = parseInt(c, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(a, b, t) { return "#" + a.map(function (v, i) { var x = Math.round(v + (b[i] - v) * t); return (x < 16 ? "0" : "") + x.toString(16); }).join(""); }
  carts.forEach(function (c) {
    var raw = c.style.getPropertyValue("--c");
    if (!raw) return;
    var k = hex(raw);
    if (!c.style.getPropertyValue("--cd")) c.style.setProperty("--cd", mix(k, [24, 16, 52], 0.34));
    if (!c.style.getPropertyValue("--ct")) c.style.setProperty("--ct", mix(k, [255, 255, 255], 0.42));
    if (!c.style.getPropertyValue("--cl")) c.style.setProperty("--cl", mix(k, [255, 255, 255], 0.86));
  });

  /* ==== the selection ==== */
  function show(i, focus) {
    sel = (i + carts.length) % carts.length;
    carts.forEach(function (c, k) { c.classList.toggle("is-sel", k === sel); });
    body.setAttribute("data-sel", String(sel));
    if (focus && document.activeElement !== carts[sel]) carts[sel].focus({ preventScroll: false });
    document.dispatchEvent(new CustomEvent("cover:select", { detail: { index: sel, focus: !!focus, cart: carts[sel] } }));
  }
  function centre(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height }; }
  function vertical(cur, dir) {
    var p = centre(carts[cur]), best = -1, score = Infinity;
    carts.forEach(function (c, k) {
      if (k === cur) return;
      var q = centre(c), dy = dir > 0 ? q.y - p.y : p.y - q.y;
      if (dy < Math.min(p.h, q.h) * 0.45) return;
      var s = dy + Math.abs(q.x - p.x) * 2.2;
      if (s < score) { score = s; best = k; }
    });
    return best;
  }
  var pointerDown = false;
  carts.forEach(function (c, k) {
    c.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && k !== sel) show(k, false); });
    /* a focus that a pointer brings selects nothing: the click decides (a tap may only select, see below) */
    c.addEventListener("focus", function () { if (k !== sel && !pointerDown) show(k, false); });
  });
  document.addEventListener("pointerdown", function (e) { lastPointer = e.pointerType || "mouse"; pointerDown = true; }, true);
  document.addEventListener("pointerup", function () { setTimeout(function () { pointerDown = false; }, 0); }, true);
  document.addEventListener("pointercancel", function () { pointerDown = false; }, true);
  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var cur = carts.indexOf(document.activeElement), from = cur < 0 ? sel : cur;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { show(from + (e.key === "ArrowRight" ? 1 : -1), true); e.preventDefault(); return; }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      var to = vertical(from, e.key === "ArrowDown" ? 1 : -1);
      show(to < 0 ? from : to, true); e.preventDefault(); return;
    }
    var free = !document.activeElement || document.activeElement === body || document.activeElement === document.documentElement;
    if ((e.key === "Enter" || e.key === " ") && cur < 0 && free) { e.preventDefault(); open(sel); }
    else if (e.key === " " && cur >= 0) { e.preventDefault(); open(cur); }
  });

  /* ==== the coin ==== */
  var COIN = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13.5" fill="#FFC736" stroke="#1E1442" stroke-width="3"/>' +
    '<circle cx="16" cy="16" r="8" fill="none" stroke="#D9A514" stroke-width="2.5"/>' +
    '<path d="M10.5 11.5a7 7 0 0 1 4-3" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/></svg>';
  [].forEach.call(document.querySelectorAll(".tag-coin"), function (el) { el.innerHTML = COIN; });
  var paying = false;
  function reducedMotion() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function inView(r) { return r.width > 0 && r.top >= 0 && r.bottom <= window.innerHeight && r.left >= 0 && r.right <= window.innerWidth; }
  function visible(el) { return !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden"; }
  function slotOf(k) {
    var s = document.querySelector("[data-coin-slot]");
    if (s && k === sel && visible(s)) return s;
    return carts[k].querySelector(".door i");
  }
  function open(k) {
    if (paying) return;
    paying = true;
    show(k, false);
    var c = carts[k], href = c.href, slot = slotOf(k), r = slot ? slot.getBoundingClientRect() : null;
    function go() { window.location.href = href; }
    if (!r || !inView(r) || reducedMotion() || !document.body.animate) { go(); return; }
    var coin = document.createElement("span");
    coin.className = "coin";
    coin.innerHTML = COIN;
    coin.style.left = (r.left + r.width / 2) + "px";
    coin.style.top = (r.top + r.height / 2) + "px";
    document.body.appendChild(coin);
    var landed = false;
    function land() {
      if (landed) return;
      landed = true;
      coin.style.opacity = "0";
      c.classList.add("is-in");
      body.classList.add("paid");
      setTimeout(go, 300);
    }
    var a = coin.animate([
      { transform: "translate(-50%, -50%) translateY(-84px) scale(1.1)", opacity: 0 },
      { transform: "translate(-50%, -50%) translateY(-70px) scale(1)", opacity: 1, offset: 0.18 },
      { transform: "translate(-50%, -50%) translateY(-10px) scaleX(1)", opacity: 1, offset: 0.72 },
      { transform: "translate(-50%, -50%) translateY(-2px) scaleX(0.25)", opacity: 1, offset: 0.88 },
      { transform: "translate(-50%, -50%) translateY(6px) scaleX(0.2)", opacity: 0 }
    ], { duration: 720, easing: "ease-in", fill: "forwards" });
    a.onfinish = land;
    setTimeout(land, 1200);
  }
  function pickFirst() {
    if (body.getAttribute("data-pick") !== "first") return false;
    return visible(document.querySelector("[data-spotlight]"));
  }
  carts.forEach(function (c, k) {
    c.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (k !== sel && lastPointer !== "mouse" && e.detail > 0 && pickFirst()) { show(k, false); return; }
      open(k);
    });
  });
  [].forEach.call(document.querySelectorAll("[data-open-selected]"), function (b) {
    b.addEventListener("click", function (e) { e.preventDefault(); open(sel); });
  });
  window.addEventListener("pageshow", function () {
    paying = false;
    body.classList.remove("paid");
    [].forEach.call(document.querySelectorAll(".coin"), function (n) { n.parentNode.removeChild(n); });
    carts.forEach(function (c) { c.classList.remove("is-in"); });
  });

  window.CoverMenu = { carts: carts, show: show, open: open, selected: function () { return sel; } };
  show(0, false);
  requestAnimationFrame(function () { requestAnimationFrame(function () { body.classList.add("ready"); }); });
})();
