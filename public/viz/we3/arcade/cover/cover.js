/* cover.js: what every concept of the cover does (design round of 2026-11-17).
   The pictures: an element with data-scene="bessie|anymal|pricing" gets CoverArt.scene, data-hero the same
   names CoverArt.hero (data-text="off" leaves the letters out of the drawings); data-art="cloud" (or "fn:arg") gets CoverArt[fn](arg).
   The selection: the first game is selected at start (class is-sel on its a.cart, data-sel on body), as the cursor
   of a game menu sits on its first item. The arrow keys move the selection and the focus; a pointer over a game
   selects it; Enter or Space with no game in focus opens the selected game; Enter on a game in focus is the link's
   own. Each change sends the event "cover:select" with detail { index, focus }. */
(function () {
  "use strict";
  var A = window.CoverArt;
  [].forEach.call(document.querySelectorAll("[data-scene]"), function (el) {
    el.innerHTML = A.scene(el.getAttribute("data-scene"), { text: el.getAttribute("data-text") !== "off" });
  });
  [].forEach.call(document.querySelectorAll("[data-hero]"), function (el) {
    el.innerHTML = A.hero(el.getAttribute("data-hero"), { text: el.getAttribute("data-text") !== "off" });
  });
  [].forEach.call(document.querySelectorAll("[data-art]"), function (el) {
    var p = el.getAttribute("data-art").split(":"), fn = A[p[0]];
    if (fn) el.innerHTML = fn(p[1] === undefined ? undefined : (isNaN(+p[1]) ? p[1] : +p[1]));
  });

  var carts = [].slice.call(document.querySelectorAll("a.cart"));
  var sel = 0, body = document.body;
  function show(i, focus) {
    sel = (i + carts.length) % carts.length;
    carts.forEach(function (c, k) { c.classList.toggle("is-sel", k === sel); });
    body.setAttribute("data-sel", String(sel));
    if (focus && document.activeElement !== carts[sel]) carts[sel].focus();
    document.dispatchEvent(new CustomEvent("cover:select", { detail: { index: sel, focus: !!focus } }));
  }
  carts.forEach(function (c, k) {
    c.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && k !== sel) show(k, false); });
    c.addEventListener("focus", function () { if (k !== sel) show(k, false); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    var cur = carts.indexOf(document.activeElement);
    if (step) { show((cur < 0 ? sel : cur) + step, true); e.preventDefault(); return; }
    var free = !document.activeElement || document.activeElement === body || document.activeElement === document.documentElement;
    if ((e.key === "Enter" || e.key === " ") && cur < 0 && free) { e.preventDefault(); carts[sel].click(); }
    else if (e.key === " " && cur >= 0) { e.preventDefault(); carts[cur].click(); }
  });
  /* The coin (since 2026-11-27, under the sign SELECT A GAME and the pill INSERT A COIN): a click on a game drops a
     coin into the left slot of its coin door, the slot lights up and the game opens. A click with a modifier key or
     another mouse button keeps the link's own behaviour (a new tab); reduced motion, or a door out of sight, opens the
     game at once. One coin at a time; a page brought back by the Back button is reset. */
  var COIN = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13.5" fill="#FFC736" stroke="#1E1442" stroke-width="3"/>' +
    '<circle cx="16" cy="16" r="8" fill="none" stroke="#D9A514" stroke-width="2.5"/>' +
    '<path d="M10.5 11.5a7 7 0 0 1 4-3" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/></svg>';
  [].forEach.call(document.querySelectorAll(".tag-coin"), function (el) { el.innerHTML = COIN; });
  var paying = false;
  function reducedMotion() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function inView(r) { return r.width > 0 && r.top >= 0 && r.bottom <= window.innerHeight && r.left >= 0 && r.right <= window.innerWidth; }
  carts.forEach(function (c, k) {
    c.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (paying) return;
      paying = true;
      show(k, false);
      var href = c.href, slot = c.querySelector(".door i"), r = slot ? slot.getBoundingClientRect() : null;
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
    });
  });
  window.addEventListener("pageshow", function () {
    paying = false;
    [].forEach.call(document.querySelectorAll(".coin"), function (n) { n.parentNode.removeChild(n); });
    carts.forEach(function (c) { c.classList.remove("is-in"); });
  });

  show(0, false);
  requestAnimationFrame(function () { requestAnimationFrame(function () { body.classList.add("ready"); }); });
})();
