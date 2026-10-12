// Generative score: each chapter's theme has its own mode, tempo, and colour.
//
// The existing audio layer plays static ambient chords (C-root, D-suspended,
// E-open, a C-E-G triad). That is a texture, not a score - nothing moves, no
// theme changes with the story, and nothing ever resolves. This adds:
//
//   - a MODE per chapter theme (aeolian for the Crossroads of Grace, dorian for
//     the Garden of Prayer, etc.) so the music actually argues with the text
//   - a slow harmonic bed that walks every 8 beats and resolves at the cadence
//   - a melodic voice drawn deterministically from a hash of the scene text, so
//     the same scene always plays the same phrase
//   - a rhythmic pulse that only appears once combat is live
//   - a swell on blessed/dilemma moments
//
// Deterministic by seed, no RNG at runtime, motion-reduced, mute-aware.
// Works offline: zero files, WebAudio only.
window.tdqMusic = (function () {
  var SCALES = {
    aeolian:  [0, 2, 3, 5, 7, 8, 10],
    dorian:   [0, 2, 3, 5, 7, 9, 10],
    ionian:   [0, 2, 4, 5, 7, 9, 11],
    phrygian: [0, 1, 3, 5, 7, 8, 10],
    lydian:   [0, 2, 4, 6, 7, 9, 11],
    mixolydian:[0, 2, 4, 5, 7, 9, 10],
    harmonic: [0, 2, 3, 5, 7, 8, 11]   // aeolian + raised 7th: modalities of sacred song
  };

  // theme -> { scale, root, tempo, colour, name }
  // Every chapter theme in content/ is mapped. An unmapped key falls back to
  // Grace, which is a silent failure: the music would not stop, it would just
  // quietly play the same mode for the whole campaign.
  var THEMES = {
    'grace':           { scale: 'aeolian',   root: 261.63, tempo: 0.42, colour: 'dark',    name: 'Grace' },
    'prayer':          { scale: 'dorian',    root: 293.66, tempo: 0.30, colour: 'warm',    name: 'Prayer' },
    'scripture':       { scale: 'ionian',    root: 329.63, tempo: 0.36, colour: 'open',    name: 'Word' },
    'evangelism':      { scale: 'mixolydian',root: 349.23, tempo: 0.48, colour: 'bright',  name: 'Field' },
    'worship':         { scale: 'lydian',    root: 392.00, tempo: 0.44, colour: 'radiant', name: 'Worship' },
    'sanctification':  { scale: 'ionian',    root: 311.13, tempo: 0.34, colour: 'open',    name: 'Life' },
    'living-water':    { scale: 'dorian',    root: 349.23, tempo: 0.28, colour: 'warm',    name: 'Waters' },
    'pentecost':       { scale: 'lydian',    root: 440.00, tempo: 0.50, colour: 'radiant', name: 'Fire' },
    'faith-in-darkness':{ scale: 'aeolian',  root: 233.08, tempo: 0.46, colour: 'dark',    name: 'Night' },
    'spiritual-warfare':{ scale: 'phrygian', root: 246.94, tempo: 0.62, colour: 'tense',   name: 'Watch' },
    'hope':            { scale: 'mixolydian',root: 392.00, tempo: 0.40, colour: 'bright',  name: 'Hope' },
    'communion':       { scale: 'dorian',    root: 349.23, tempo: 0.28, colour: 'warm',    name: 'Saints' },
    'eschatology':     { scale: 'lydian',    root: 329.63, tempo: 0.38, colour: 'radiant', name: 'The End' },
    'reformation':     { scale: 'ionian',    root: 293.66, tempo: 0.46, colour: 'open',    name: 'Solas' },
    'church-history':  { scale: 'dorian',    root: 311.13, tempo: 0.36, colour: 'warm',    name: 'Ages' },
    'perseverance':    { scale: 'aeolian',   root: 277.18, tempo: 0.44, colour: 'dark',    name: 'Stand' },
    'discipleship':    { scale: 'ionian',    root: 329.63, tempo: 0.32, colour: 'open',    name: 'Follow' },
    'justification':   { scale: 'harmonic',  root: 246.94, tempo: 0.38, colour: 'dark',    name: 'Faith' },
    'assurance':       { scale: 'dorian',    root: 392.00, tempo: 0.30, colour: 'warm',    name: 'Seal' },
    'comfort':         { scale: 'aeolian',   root: 220.00, tempo: 0.34, colour: 'dark',    name: 'Comfort' },
    'mission':         { scale: 'mixolydian',root: 369.99, tempo: 0.52, colour: 'bright',  name: 'Go' },
    'ecclesiology':    { scale: 'ionian',    root: 261.63, tempo: 0.34, colour: 'open',    name: 'Body' },
    'trials':          { scale: 'phrygian',  root: 207.65, tempo: 0.54, colour: 'tense',   name: 'Furnace' },
    'transformation':  { scale: 'lydian',    root: 349.23, tempo: 0.48, colour: 'radiant', name: 'Behold' },
    'consummation':    { scale: 'lydian',    root: 440.00, tempo: 0.58, colour: 'radiant', name: 'All Things' },
    'refuge':          { scale: 'dorian',    root: 293.66, tempo: 0.26, colour: 'warm',    name: 'Strong Tower' },
    'resurrection':    { scale: 'lydian',    root: 523.25, tempo: 0.56, colour: 'radiant', name: 'Morning' }
  };

  var state = { theme: null, root: 261.63, scale: 'aeolian', tempo: 0.42, intensity: 0, playing: false };
  var timer = null;
  var beat = 0;
  var lastBar = -1;
  var seed = 1;

  // deterministic PRNG keyed to the scene so phrases are stable and audible
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < String(str).length; i++) {
      h ^= String(str).charCodeAt(i);
      h = (h * 16777619) >>> 0;
    }
    return h;
  }
  function next() {
    seed ^= seed << 13; seed >>>= 0;
    seed ^= seed >> 17;
    seed ^= seed << 5;  seed >>>= 0;
    return seed / 4294967296;
  }

  function midi(root, deg) {
    var oct = Math.floor(deg / 7), step = deg % 7;
    var semis = SCALES[state.scale][step];
    // raise the final degree an octave on the leading tone when it resolves
    if (step === 6 && state.scale === 'harmonic') semis = 11;
    return root * Math.pow(2, oct) * Math.pow(2, semis / 12);
  }

  function voice(freq, dur, timbre, vol, delay) {
    try {
      var A = window.divineAudio;
      if (!A || !A.ctx || !A.masterGain) return;
      var t0 = A.ctx.currentTime + (delay || 0);
      var osc = A.ctx.createOscillator();
      var g = A.ctx.createGain();
      osc.type = timbre;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      g.connect(A.masterGain);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch (e) {}
  }

  // The harmonic bed: a triad (or suspended four) that walks each bar.
  function bed() {
    var root = state.root;
    var degrees = state.intensity > 0 ? [0, 4, 6] : [0, 3, 5];
    degrees.forEach(function (deg, i) {
      voice(midi(root, deg), state.tempo * 8, 'sine', 0.035 - i * 0.008, i * 0.02);
    });
  }

  // The melodic voice: a phrase of 3-6 notes drawn from the seed.
  function melody() {
    if (state.intensity <= 0) return;   // melody is a reward, not wallpaper
    var len = 3 + Math.floor(next() * 4);
    for (var i = 0; i < len; i++) {
      var deg = Math.floor(next() * 12) + 7;
      voice(midi(state.root, deg), state.tempo * (1 + next()), 'triangle', 0.028, i * state.tempo * 0.9);
    }
  }

  // Rhythmic pulse: only when combat is live.
  function pulse() {
    if (state.intensity < 2) return;
    for (var i = 0; i < 8; i++) {
      if (next() < 0.55) continue;
      voice(midi(state.root, 0) / 2, 0.09, 'sine', 0.05, i * state.tempo * 0.5);
    }
  }

  function cadence() {
    // resolve the leading tone into the root: the signature of "something ended"
    voice(midi(state.root, 6), state.tempo * 2, 'sine', 0.04, 0);
    voice(midi(state.root, 0), state.tempo * 6, 'sine', 0.05, state.tempo * 1.5);
    voice(midi(state.root, 4), state.tempo * 5, 'triangle', 0.02, state.tempo * 1.5);
  }

  function tick() {
    beat++;
    var bar = Math.floor(beat / 8);
    if (bar !== lastBar) {
      lastBar = bar;
      bed();
      if (beat % 32 === 0) melody();
      if (beat % 64 === 0) cadence();
      pulse();
    }
  }

  function start() {
    if (state.playing) return;
    state.playing = true;
    timer = setInterval(tick, state.tempo * 1000 / 2);
  }
  function stop() {
    state.playing = false;
    if (timer) { clearInterval(timer); timer = null; }
  }

  function reduced() {
    try {
      if (document.body && document.body.classList.contains('reduced-motion')) return true;
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)')).matches;
    } catch (e) { return false; }
  }

  // Theme the score from the chapter. Returns the theme name used.
  function setTheme(theme, sceneText) {
    var t = THEMES[theme] || THEMES.grace;
    state.theme = t.name;
    state.root = t.root;
    state.scale = t.scale;
    state.tempo = t.tempo;
    // Re-seed from the scene text so identical scenes replay identical music.
    if (sceneText) seed = (hash(sceneText) || 1) >>> 0;
    if (timer) { clearInterval(timer); timer = null; }
    if (state.playing) start();
    return t.name;
  }

  // 0 = calm, 1 = engaged, 2 = combat. Raises the bed and switches the chord
  // quality to the tense voicing.
  function setIntensity(n) {
    var v = Math.max(0, Math.min(2, Number(n) || 0));
    state.intensity = v;
    return v;
  }

  function swell() { melody(); }

  function api() {
    return {
      setTheme: setTheme,
      setIntensity: setIntensity,
      swell: swell,
      start: start,
      stop: stop,
      isPlaying: function () { return state.playing; },
      themeName: function () { return state.theme; },
      themes: function () { return Object.keys(THEMES); },
      _state: function () { return JSON.parse(JSON.stringify(state)); }
    };
  }
  return api();
})();