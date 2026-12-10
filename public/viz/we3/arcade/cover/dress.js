/* dress.js of Pocket Consoles (design round "many games", 2026-12-10). Each game of index.html becomes a pocket
   console lying on a table, its shell in the game's colour: the cartridge slot on top (where the coin goes), the
   screen with the game's scene, a white label with its name and subtitle, the cross of arrows, two buttons, START and
   SELECT, the speaker. The consoles lie in rows in the arcade's order, as many a row as give the largest consoles that
   fit the screen (two a row on phones). The line of each game stays in the markup and is not shown. Runs before
   cover/menu.js. */
(function () {
  "use strict";
  var A = window.CoverArt;
  var nav = document.querySelector("nav.games");
  var carts = [].slice.call(nav.querySelectorAll("a.cart"));
  var n = carts.length;
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }
  function scene(name) {
    var s = A.scene(name, { text: false });
    return s.indexOf("<svg x=") < 0 ? '<svg viewBox="0 0 320 220" aria-hidden="true">' + A.place(A.gamepad(), 90, 66, 140, 84) + "</svg>" : s;
  }
  carts.forEach(function (c) {
    var nm = c.querySelector(".nm"), sub = c.querySelector(".sub"), line = c.querySelector(".line");
    var shell = el("span", "shell");
    var door = el("span", "door", "<i></i>");
    var bez = el("span", "bez", '<i class="led"></i>');
    var scr = el("span", "scr", scene(c.getAttribute("data-scene")));
    var lab = el("span", "lab");
    var ctl = el("span", "ctl", '<i class="dpad"></i><i class="ab"><b></b><b></b></i>');
    var ss = el("span", "ss", "<i></i><i></i>");
    var spk = el("span", "spk", "<i></i><i></i><i></i><i></i>");
    [door, ctl, ss, spk].forEach(function (p) { p.setAttribute("aria-hidden", "true"); });
    bez.appendChild(scr);
    lab.appendChild(nm);
    lab.appendChild(sub);
    [door, bez, lab, ctl, ss, spk].forEach(function (p) { shell.appendChild(p); });
    c.insertBefore(shell, c.firstChild);
    if (line) c.appendChild(line);
  });
  nav.style.setProperty("--n", String(n));

  /* the names on the labels: one line, or two (the part in em first) when that makes them larger and one line would
     fall under 0.84 of the full size (and under 14 px on a large screen, 12 px on others, at the least) */
  function fit() {
    var min = window.innerWidth >= 1080 && window.innerHeight >= 740 ? 14 : 12;
    carts.forEach(function (c) {
      var nm = c.querySelector(".nm"), lab = nm.parentNode, cs = getComputedStyle(lab);
      nm.classList.remove("two");
      nm.style.fontSize = "";
      var max = parseFloat(getComputedStyle(nm).fontSize) || 20;
      var room = lab.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 1;
      var one = Math.min(max, max * room / nm.scrollWidth);
      if ((one < min || one < max * 0.84) && nm.querySelector("em") && nm.textContent.trim().indexOf(" ") > 0) {
        nm.classList.add("two");
        var two = Math.min(max, max * room / nm.scrollWidth);
        if (two > one) one = two; else nm.classList.remove("two");
      }
      if (one < max) nm.style.fontSize = one.toFixed(1) + "px";
    });
    /* every label as tall as the tallest, so that the consoles lie in even rows */
    var labs = carts.map(function (c) { return c.querySelector(".lab"); }), tall = 0;
    labs.forEach(function (l) { l.style.minHeight = ""; });
    labs.forEach(function (l) { tall = Math.max(tall, l.offsetHeight); });
    labs.forEach(function (l) { l.style.minHeight = tall + "px"; });
  }
  /* the width of the consoles: the number a row that gives the largest consoles on the screen */
  function size() {
    var W = document.documentElement.clientWidth, H = window.innerHeight;
    nav.style.removeProperty("--w");
    nav.style.removeProperty("--per");
    if (W > 600 && H > 560) {
      var cs = getComputedStyle(nav), gap = parseFloat(cs.columnGap) || 24, rgap = parseFloat(cs.rowGap) || 24;
      var head = document.querySelector(".head"), cover = getComputedStyle(document.querySelector(".cover"));
      var availH = H - head.offsetHeight - parseFloat(cover.paddingTop) - parseFloat(cover.paddingBottom) - parseFloat(cs.marginTop) - 16;
      var availW = W - 56;
      nav.style.setProperty("--w", "200px");
      fit();
      var c0 = carts[0], ratio = c0.offsetHeight / 200;
      var best = 0, bestPer = 2;
      for (var per = 2; per <= Math.min(n, 8); per++) {
        var rows = Math.ceil(n / per);
        var w = Math.min((availW - (per - 1) * gap) / per, ((availH - (rows - 1) * rgap) / rows) / ratio, 250);
        if (w > best * 1.04) { best = w; bestPer = per; }
      }
      nav.style.setProperty("--per", String(bestPer));
      nav.style.setProperty("--w", Math.floor(best) + "px");
      fit();
      for (var t = 0; t < 14 && document.documentElement.scrollHeight > H + 1; t++) {
        best *= 0.97;
        nav.style.setProperty("--w", Math.floor(best) + "px");
        fit();
      }
    }
    fit();
  }
  size();
  if (document.fonts && document.fonts.load) {
    Promise.all([document.fonts.load("400 24px 'Lilita One'"), document.fonts.load("900 15px Nunito")]).then(size, size);
  }
  window.addEventListener("load", size);
  window.addEventListener("resize", size);
})();
