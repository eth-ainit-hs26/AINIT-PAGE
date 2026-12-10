/* The SOUND button of the topbar (arcade cut).
 *
 *   Sound is off on every page load: nothing plays until the button is
 *   pressed (that click also unlocks the browser's AudioContext). The one
 *   button turns the music and the sound effects on and off together
 *   (js/sfx.js gates every effect on it). 'm' presses the button (js/game.js).
 *
 *   Since 2026-11-27 the button shows a speaker and the word SOUND: sound
 *   waves while the sound is on, a red cross while it is off (the shape is
 *   the cue, the red a second one). aria-pressed holds the state.
 */
(function () {
  var SPEAKER = '<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/>';
  var WAVES = '<path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
  var CROSS = '<path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="#C0262D" stroke-width="2.6" stroke-linecap="round"/>';
  function icon(on) {
    return '<svg class="snd-ic" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">' + SPEAKER + (on ? WAVES : CROSS) + '</svg>';
  }
  function setLabel(btn, on) {
    btn.innerHTML = icon(on) + '<span class="snd-word">SOUND</span>';
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? 'Sound is on (M)' : 'Sound is off (M)';
  }

  function init() {
    var btn = document.getElementById('music-toggle');
    if (!btn) return;
    setLabel(btn, false);
    if (!window.Music) return;
    btn.addEventListener('click', function () {
      var on = window.Music.toggle();
      setLabel(btn, on);
      if (window.SFX) window.SFX.setEnabled(on);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
