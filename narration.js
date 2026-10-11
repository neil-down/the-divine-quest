// Narration: plays a vendored Edge-TTS clip for the current scene.
//
// No network, no key, no account - clips are plain MP3 precached by the
// service worker, so narration works offline like every other vendored asset.
// Falls back silently when a clip is missing or the user has voice off, so a
// chapter without narration is no worse than before this existed.
window.tdqNarration = (function () {
  var manifest = null;
  var loaded = false;
  var current = null;   // HTMLAudioElement currently playing
  var wanted = false;

  function enabled() {
    try {
      return !!(window.divineVoice && window.divineVoice.enabled);
    } catch (e) { return false; }
  }

  function loadManifest() {
    if (loaded) return manifest;
    loaded = true;
    // The manifest is authored as a classic script so it loads in both the dev
    // page and the esbuild bundle with zero loader config.
    try {
      if (window.__TDQ_VOICE && window.__TDQ_VOICE.clips) manifest = window.__TDQ_VOICE;
    } catch (e) { manifest = null; }
    return manifest;
  }

  // Keys are ch{chapter:02d}s{scene} - the chapter is zero-padded, the scene
  // is NOT. Padding both here produced 'ch00s00' against the generator's
  // 'ch00s0', so every lookup silently missed.
  function clipFor(ch, scene) {
    var m = loadManifest();
    if (!m || !m.clips) return null;
    var key = 'ch' + (ch < 10 ? '0' + ch : ch) + 's' + scene;
    return m.clips[key] || null;
  }

  function stop() {
    try {
      if (current) { current.pause(); }
    } catch (e) {}
    current = null;
  }

  // Play the clip for the current chapter/scene. `force` ignores the voice
  // setting (used by probes so the wiring is testable without toggling audio).
  function play(ch, scene, force) {
    stop();
    if (!force && !enabled()) return false;
    var clip = clipFor(ch, scene);
    if (!clip) return false;
    try {
      var a = new Audio(clip.file);
      a.preload = 'auto';
      // Legacy chapter 0 keeps its original single file when present, so
      // existing players do not lose the one clip they already had.
      current = a;
      var p = a.play();
      if (p && typeof p.catch === 'function') {
        // Autoplay rejection is normal before a user gesture; it is not an error.
        p.catch(function () {});
      }
      return true;
    } catch (e) { return false; }
  }

  function setWanted(on) {
    wanted = !!on;
    if (!on) stop();
    else if (window.game) {
      play(window.game.currentChapter, window.game.currentScene, false);
    }
  }

  function isWanted() { return wanted || enabled(); }

  return {
    play: play,
    stop: stop,
    setWanted: setWanted,
    isWanted: isWanted,
    clipFor: clipFor,
    clipCount: function () { var m = loadManifest(); return m && m.clips ? Object.keys(m.clips).length : 0; },
    // Test seam: what is playing right now. A bare new Audio() never joins the
    // DOM, so DOM queries cannot see it - probes need a way in.
    nowPlaying: function () {
      return current ? { src: current.getAttribute('src'), paused: current.paused, readyState: current.readyState } : null;
    }
  };
})();

// The game dispatches this every time a scene mounts.
try {
  document.addEventListener('tdq:narrate', function (e) {
    try {
      var d = (e && e.detail) || {};
      if (typeof d.chapter === 'number' && typeof d.scene === 'number') {
        window.tdqNarration.play(d.chapter, d.scene, false);
      }
    } catch (err) {}
  });
} catch (e) {}