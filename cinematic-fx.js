// Cinematic presentation layer: the production values a "this is a real game"
// reaction depends on. All of it is procedural and offline-first, so it needs no
// assets, no network, and no licensing.
//
//   window.tdqFX.enter(scene)   - letterbox wipe when a scene mounts
//   window.tdqFX.speakCue(text) - voice/subtitle cue with on-screen text
//   window.tdqFX.shake(mag)     - camera shake on impact
//   window.tdqFX.parallax(dt)  - parallax starfield over the story panel
//
// Everything here is opt-in, motion-reduced, and safe to call when the DOM
// pieces are missing (jsdom, probes, tests).
window.tdqFX = (function () {
  var EASE = 'cubic-bezier(.16,1,.3,1)';
  var root = null;
  var bar = null;
  var stars = [];
  var lastSpeak = 0;

  function reduced() {
    try {
      if (document.body && document.body.classList.contains('reduced-motion')) return true;
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { return false; }
  }

  function ensureRoot() {
    if (root) return root;
    try {
      root = document.createElement('div');
      root.id = 'tdq-cine-layer';
      root.setAttribute('aria-hidden', 'true');
      root.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:60;overflow:hidden';
      document.body.appendChild(root);
    } catch (e) { root = null; }
    return root;
  }

  // ---------- letterbox: two bars that meet, then release ----------
  function letterbox(on) {
    if (reduced() || !ensureRoot()) return;
    try {
      if (on && !bar) {
        bar = document.createElement('div');
        bar.style.cssText =
          'position:absolute;left:0;right:0;top:0;height:22%;' +
          'background:linear-gradient(#000,rgba(0,0,0,0.92));' +
          'transform:translateY(-100%);transition:transform .55s ' + EASE;
        root.appendChild(bar);
        var lower = document.createElement('div');
        lower.style.cssText =
          'position:absolute;left:0;right:0;bottom:0;height:22%;' +
          'background:linear-gradient(rgba(0,0,0,.92),#000);' +
          'transform:translateY(100%);transition:transform .55s ' + EASE;
        root.appendChild(lower);
        bar._twin = lower;
        requestAnimationFrame(function () {
          try { bar.style.transform = 'translateY(0)'; lower.style.transform = 'translateY(0)'; } catch (e) {}
        });
        // release on the next frame so the wipe is visible at all
        setTimeout(function () {
          try {
            bar.style.transform = 'translateY(-100%)';
            lower.style.transform = 'translateY(100%)';
          } catch (e) {}
          setTimeout(function () { try { bar.remove(); lower.remove(); } catch (err) {} }, 600);
        }, 420);
      }
    } catch (e) {}
  }

  // ---------- parallax starfield over the story panel ----------
  function mountParallax() {
    try {
      var host = document.getElementById('story-text');
      if (!host) return;
      var c = document.getElementById('tdq-cine-parallax');
      if (c || !host.parentElement) return;
      c = document.createElement('canvas');
      c.id = 'tdq-cine-parallax';
      c.width = 900; c.height = 400;
      c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:.5';
      var parent = host.parentElement;
      if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
      parent.insertBefore(c, parent.firstChild);
      for (var i = 0; i < 70; i++) {
        stars.push({ x: Math.random() * 900, y: Math.random() * 400, z: 0.2 + Math.random() * 0.8, r: Math.random() * 1.6 });
      }
    } catch (e) {}
  }

  function parallax(dt) {
    var c = document.getElementById('tdq-cine-parallax');
    if (!c || !stars.length) return;
    try {
      var g = c.getContext('2d');
      if (!g) return;
      g.clearRect(0, 0, 900, 400);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        s.y += s.z * 26 * dt;
        if (s.y > 400) { s.y = 0; s.x = Math.random() * 900; }
        g.globalAlpha = 0.25 + s.z * 0.5;
        g.fillStyle = '#ffe9b0';
        g.beginPath();
        g.arc(s.x, s.y, s.r, 0, 6.2832);
        g.fill();
      }
      g.globalAlpha = 1;
    } catch (e) {}
  }

  // ---------- camera shake ----------
  function shake(mag) {
    if (reduced()) return;
    try {
      var el = document.querySelector('#story-container') || document.body;
      if (!el || el.__tdqShake) return;
      el.__tdqShake = true;
      var t0 = performance.now();
      var d = 320;
      (function frame(t) {
        var k = 1 - (t - t0) / d;
        if (k <= 0) { el.style.transform = ''; delete el.__tdqShake; return; }
        var m = mag * k;
        el.style.transform = 'translate(' + ((Math.random() - 0.5) * m).toFixed(2) + 'px,' +
          ((Math.random() - 0.5) * m * 0.7).toFixed(2) + 'px)';
        requestAnimationFrame(frame);
      })(t0);
    } catch (e) {}
  }

  // ---------- subtitle/voice cue ----------
  function speakCue(text, who) {
    // Always debounced: a cue firing on every keystroke is unreadable.
    var now = performance.now();
    if (now - lastSpeak < 900) return;
    lastSpeak = now;
    try {
      var host = document.getElementById('story-text');
      if (!host) return;
      var box = document.getElementById('tdq-cue');
      if (!box) {
        box = document.createElement('div');
        box.id = 'tdq-cue';
        box.style.cssText =
          'position:absolute;left:0;right:0;bottom:0;padding:12px 16px;' +
          'background:linear-gradient(to top,rgba(6,4,18,.97) 60%,rgba(6,4,18,0));' +
          'color:#f6ecd4;font-size:15px;line-height:1.5;pointer-events:none;' +
          'opacity:0;transition:opacity .4s ease;z-index:5';
        var parent = host.parentElement;
        if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
        parent.appendChild(box);
      }
      box.innerHTML = (who ? '<strong style="color:#e8c766">' + who + '</strong><br>' : '') +
        '<span>' + String(text || '').slice(0, 240) + '</span>';
      box.style.opacity = '1';
      // Reserve the space the cue occupies so it can never sit on top of the
      // last paragraph of prose (which is what it did without this).
      var reserve = box.offsetHeight || 74;
      host.style.paddingBottom = (reserve + 12) + 'px';
      clearTimeout(box.__t);
      box.__t = setTimeout(function () {
        box.style.opacity = '0';
        host.style.paddingBottom = '';
      }, 5200);
    } catch (e) {}
  }

  function enter(scene) {
    try {
      letterbox(true);
      mountParallax();
      // The cue is for NARRATION, not the setting - the setting already has
      // its own styled paragraph, so reading it out duplicated the text and
      // covered the closing line of the scene.
      if (scene && typeof scene.text === 'string') {
        var first = scene.text.split(/\n\s*\n/)[0] || scene.text;
        // A whole paragraph is a subtitle, not a cue. Take its opening sentence.
        var open = first.split(/(?<=[.!?])\s/)[0] || first;
        speakCue(open, 'Narrator');
      }
    } catch (e) {}
  }

  // RAF loop for parallax; only runs while a canvas is mounted.
  (function loop(t) {
    try {
      if (performance.now() - (loop.last || 0) > 33) {
        parallax(Math.min(0.05, (t - (loop.last || t)) / 1000));
        loop.last = t;
      }
    } catch (e) {}
    requestAnimationFrame(loop);
  })(performance.now());

  return { enter: enter, letterbox: letterbox, speakCue: speakCue, shake: shake, parallax: parallax };
})();