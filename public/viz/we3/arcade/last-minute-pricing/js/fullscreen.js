/* fullscreen.js: the full-screen button of the AINIT games (2026-11-11; Carlos shows the games from his iPad).
   The same file in every game of the arcade. The button goes after the light or dark switch (.themebtn) and takes its
   look; a page without that switch marks the place with data-fullscreen. One tap and the page fills the whole screen,
   with no address bar or tabs, in Safari and Chrome on an iPad and on a computer. While the page is full screen the
   button shows the exit icon (four corners pointing in) and a tap leaves full screen (since 2026-11-27; the pages of
   weekend 2 and the Old Bessie and Coupon pages keep the first text, which hides the button in full screen). The
   button is left out where the browser cannot do that (an iPhone, a frame that does not allow it) and hidden on
   screens under 561 px. Escape, the browser's own exit button or a swipe down on an iPad leave full screen too. */
(function () {
  var doc = document, root = doc.documentElement;
  var request = root.requestFullscreen || root.webkitRequestFullscreen;
  var leave = doc.exitFullscreen || doc.webkitExitFullscreen;
  if (!request || !(doc.fullscreenEnabled || doc.webkitFullscreenEnabled)) return;
  var host = doc.querySelector("[data-fullscreen]"), twin = host ? null : doc.querySelector(".themebtn");
  if (!host && !twin) return;

  var ENTER = "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5";
  var EXIT = "M9 4v5H4M15 4v5h5M15 20v-5h5M9 20v-5H4";
  function icon(d) {
    return '<svg viewBox="0 0 24 24" width="16" height="16" style="display:block; margin:auto" aria-hidden="true"' +
      ' fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="' + d + '"/></svg>';
  }

  var btn = doc.createElement("button");
  btn.type = "button";
  btn.className = twin ? twin.className + " fullbtn" : "fullbtn";

  var narrow = window.matchMedia ? window.matchMedia("(max-width: 560px)") : null;
  function isFull() { return !!(doc.fullscreenElement || doc.webkitFullscreenElement); }
  function sync() {
    var full = isFull();
    btn.style.display = !full && narrow && narrow.matches ? "none" : "";
    btn.innerHTML = icon(full ? EXIT : ENTER);
    btn.title = full ? "Exit full screen" : "Full screen";
    btn.setAttribute("aria-label", btn.title);
  }

  btn.addEventListener("click", function () {
    btn.blur();
    var p = isFull() ? (leave ? leave.call(doc) : null) : request.call(root);
    if (p && typeof p.catch === "function") p.catch(function () {});
  });
  doc.addEventListener("fullscreenchange", sync);
  doc.addEventListener("webkitfullscreenchange", sync);
  if (narrow && narrow.addEventListener) narrow.addEventListener("change", sync);
  else if (narrow && narrow.addListener) narrow.addListener(sync);

  if (twin) twin.parentNode.insertBefore(btn, twin.nextSibling);
  else host.appendChild(btn);
  sync();
})();
