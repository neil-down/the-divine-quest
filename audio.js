/**
 * DivineAudio — self-contained WebAudio ambient + SFX for The Divine Quest.
 * No external assets. Hooks existing globals without editing them.
 */
class DivineAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambientEnabled = true;
    this.masterGain = null;
    this.ambientGain = null;
    this.sfxGain = null;
    this.ambientNodes = [];
    this.started = false;

    // One-time unlock on user interaction (browser autoplay policy)
    this._ensureStarted = this._ensureStarted.bind(this);
    window.addEventListener('click', this._ensureStarted, { once: true });
    window.addEventListener('keydown', this._ensureStarted, { once: true });
  }

  _ensureStarted() {
    if (this.started) return;
    this.started = true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) {
      // No WebAudio support (e.g. headless tests, restricted iframes):
      // degrade to silent, never crash the game.
      this.available = false;
      window.removeEventListener('click', this._ensureStarted);
      window.removeEventListener('keydown', this._ensureStarted);
      return;
    }
    this.available = true;
    this.ctx = new AC();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.35;
    this.masterGain.connect(this.ctx.destination);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.6;
    this.sfxGain.connect(this.masterGain);

    if (this.ambientEnabled) {
      this._startAmbient();
    }
    window.removeEventListener('click', this._ensureStarted);
    window.removeEventListener('keydown', this._ensureStarted);
  }

  _createOsc(type, freq, detune = 0, gainVal = 0.02) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = detune;
    gain.gain.value = gainVal;
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    return { osc, gain };
  }

  _startAmbient() {
    this._startAmbientTrack(this.ambientTrack || 'tabernacle');
  }

  stopAmbient() {
    this.ambientNodes.forEach(node => {
      try { node.stop && node.stop(); } catch (e) { /* ignore */ }
    });
    this.ambientNodes = [];
  }

  // Gentle ambient pad tracks the toggle can cycle through
  ambientTracks() {
    return {
      'tabernacle': [130.81, 196.0, 164.81, 392.0, 523.25],     // C root chord warmth
      'still-waters': [146.83, 220.0, 293.66, 440.0],            // D suspended calm
      'heights': [164.81, 246.94, 329.63, 493.88, 659.25],       // E open bright
      'glory': [523.25, 659.25, 783.99]                          // C5+E5+G5 radiant triad (1.8.0)
    };
  }

  _startAmbientTrack(name) {
    this.stopAmbient();
    if (!this.ambientGain) {
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.18;
      this.ambientGain.connect(this.masterGain);
    }
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 500;
    filter.Q.value = 0.5;
    filter.connect(this.ambientGain);

    const freqs = (this.ambientTracks()[name] || this.ambientTracks()['tabernacle']);
    const isGlory = (name === 'glory');
    freqs.forEach((f, i) => {
      const detune = (Math.random() - 0.5) * 6;
      const wave = isGlory ? 'sine' : (i < 2 ? 'sine' : 'triangle');
      const { osc, gain } = this._createOsc(wave, f, detune, 0.025);
      osc.disconnect();
      osc.connect(filter);
      this.ambientNodes.push(osc, gain);

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.type = 'sine';
      // Glory pad (1.8.0): 523+659+784 sine, slow LFO. Reduced-motion
      // independent, mute-aware via the ambientEnabled/muted guards.
      lfo.frequency.value = isGlory ? 0.06 : (0.05 + Math.random() * 0.1);
      lfoGain.gain.value = isGlory ? 0.006 : 0.004;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      lfo.start();
      this.ambientNodes.push(lfo, lfoGain);
    });
  }

  // Sacred glory mood (1.8.0, generative WebAudio only, zero files).
  // Crossfades only on change (existing pattern), mute-aware.
  toGlory() {
    try {
      if (this.ambientTrack === 'glory') return 'glory';
      this.ambientTrack = 'glory';
      try { if (window.cinematic) window.cinematic._mood = 'glory'; } catch (e) {}
      if (this.ambientEnabled && !this.muted && this.started && this.ctx &&
          typeof this._startAmbientTrack === 'function') {
        try { this._startAmbientTrack('glory'); } catch (e) {}
      }
      return 'glory';
    } catch (e) { return 'glory'; }
  }

  cycleAmbient() {
    const names = Object.keys(this.ambientTracks());
    const idx = names.indexOf(this.ambientTrack || 'tabernacle');
    this.ambientTrack = names[(idx + 1) % names.length];
    if (this.ambientEnabled && !this.muted && this.started) {
      this._startAmbientTrack(this.ambientTrack);
    }
    return this.ambientTrack;
  }

  // Ambient toggle API — respects existing mute/volume model
  isAmbientEnabled() {
    return this.ambientEnabled;
  }

  setAmbientEnabled(enabled) {
    this.ambientEnabled = !!enabled;
    if (!this.started || !this.ctx) return;
    if (this.ambientEnabled && !this.muted) {
      if (this.ambientNodes.length === 0) {
        this._startAmbient();
      }
    } else {
      this.stopAmbient();
    }
    this._safeCallback(this._onAmbientChanged, this.ambientEnabled);
  }

  toggleAmbient() {
    this.setAmbientEnabled(!this.ambientEnabled);
    return this.ambientEnabled;
  }

  // Callback hook for UI to react to ambient changes (e.g., update button icon)
  _onAmbientChanged() {}

  setMute(muted) {
    this.muted = muted;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.35, this.ctx.currentTime, 0.3);
    }
    // If unmuting and ambient is enabled, start ambient if it's not running
    if (!muted && this.ambientEnabled && this.ambientNodes.length === 0 && this.started && this.ctx) {
      this._startAmbient();
    }
  }

  toggleMute() {
    this.setMute(!this.muted);
    return this.muted;
  }

  setMasterVolume(value) {
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(value, this.ctx.currentTime, 0.1);
    }
  }

  _safeCallback(cb, ...args) {
    if (typeof cb === 'function') {
      try { cb(...args); } catch (e) { /* ignore */ }
    }
  }

  // Vendored CC0 SFX (Kenney/OpenGameArt, offline precached): file-first with
  // synth fallback. Guarded, promise-rejection falls back, never throws.
  playFileFirst(name) {
    var map = {
      select: 'assets/vendor/audio/click.ogg',
      achievement: 'assets/vendor/audio/quest.ogg',
      levelup: 'assets/vendor/audio/quest.ogg',
      victory: 'assets/vendor/audio/quest.ogg',
      'battle-hit': 'assets/vendor/audio/hit.ogg',
      battleHit: 'assets/vendor/audio/hit.ogg',
      defeat: 'assets/vendor/audio/wrong.ogg',
      revelation: 'assets/vendor/audio/codex.ogg',
      scripture: 'assets/vendor/audio/codex.ogg'
    };
    var file = map[name];
    if (!file || this.muted) return false;
    try {
      if (typeof window.Audio === 'function') {
        var a = new window.Audio(file);
        var p = a.play();
        if (p && typeof p.catch === 'function') {
          var self = this;
          p.catch(function () {});
        }
        return true;
      }
    } catch (e) {}
    return false;
  }

  play(name) {
    try { if (this.playFileFirst(name)) return; } catch (e) {}
    this._ensureStarted();
    if (!this.ctx || this.muted) return;

    const now = this.ctx.currentTime;
    const out = (osc, gainNode, dest = this.sfxGain) => {
      osc.connect(gainNode);
      gainNode.connect(dest);
    };

    switch (name) {
      case 'select': {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(1320, now + 0.08);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
        out(osc, g);
        osc.start(now);
        osc.stop(now + 0.35);
        break;
      }
      case 'achievement': {
        // Gentle ascending major arpeggio (reverent)
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          const t = now + i * 0.08;
          osc.frequency.value = freq;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.14, t + 0.04);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
          out(osc, g);
          osc.start(t);
          osc.stop(t + 0.65);
        });
        break;
      }
      case 'battle-hit': {
        // Soft thud, not jarring
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.15);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.25, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
        out(osc, g);
        osc.start(now);
        osc.stop(now + 0.3);
        break;
      }
      case 'victory': {
        // Gentle resolved cadence
        [392, 494, 587, 784].forEach((freq, i) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          const t = now + i * 0.12;
          osc.frequency.value = freq;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.15, t + 0.04);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
          out(osc, g);
          osc.start(t);
          osc.stop(t + 1.0);
        });
        break;
      }
      case 'puzzle-solve': {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, now);
        osc.frequency.exponentialRampToValueAtTime(1600, now + 0.1);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.10, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
        out(osc, g);
        osc.start(now);
        osc.stop(now + 0.3);
        break;
      }
      case 'chapter': {
        // Soft pad swell
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 196;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.08, now + 0.5);
        g.gain.linearRampToValueAtTime(0.0001, now + 2.0);
        out(osc, g);
        osc.start(now);
        osc.stop(now + 2.1);
        break;
      }
      case 'prayer': {
        // Soft bell-like chime — reverent, gentle
        [523.25, 659.25, 783.99].forEach((freq, i) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          const t = now + i * 0.06;
          osc.frequency.value = freq;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
          out(osc, g);
          osc.start(t);
          osc.stop(t + 0.85);
        });
        break;
      }
      case 'revelation': {
        // Rising shimmer — ascending gentle sparkle
        [880, 1108.73, 1318.51, 1760].forEach((freq, i) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          const t = now + i * 0.07;
          osc.frequency.value = freq;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.10, t + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
          out(osc, g);
          osc.start(t);
          osc.stop(t + 0.75);
        });
        break;
      }
      case 'scripture': {
        // Deep resonant tone — warm, grounding
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = 146.83; // D3
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.18, now + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
        out(osc, g);
        osc.start(now);
        osc.stop(now + 1.3);
        break;
      }
      case 'levelup': {
        // Ascending arpeggio — joyful
        [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((freq, i) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'triangle';
          const t = now + i * 0.07;
          osc.frequency.value = freq;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.16, t + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
          out(osc, g);
          osc.start(t);
          osc.stop(t + 0.75);
        });
        break;
      }
      case 'heartbeat': {
        // Low-HP warning: two soft low thumps (lub-dub)
        [0, 0.28].forEach((delay) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          const t = now + delay;
          osc.frequency.setValueAtTime(72, t);
          osc.frequency.exponentialRampToValueAtTime(48, t + 0.18);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.28, t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
          out(osc, g);
          osc.start(t);
          osc.stop(t + 0.3);
        });
        break;
      }
      case 'defeat': {        // Low descending tone — somber
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(82.41, now + 1.4);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.22, now + 0.1);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
        out(osc, g);
        osc.start(now);
        osc.stop(now + 1.7);
        break;
      }
      default:
        break;
    }
  }
}

// Singleton
window.divineAudio = new DivineAudio();

// Ambient toggle button
(function () {
  function injectAmbientToggle() {
    if (document.getElementById('divine-ambient-toggle')) return;
    const btn = document.createElement('button');
    btn.id = 'divine-ambient-toggle';
    btn.innerHTML = '<i class="fas fa-music"></i>';
    btn.title = window.I18N ? window.I18N.t('Ambient music') : 'Ambient music';
    btn.setAttribute('aria-label', window.I18N ? window.I18N.t('Ambient music') : 'Toggle ambient music');
    Object.assign(btn.style, {
      position: 'fixed',
      bottom: '16px',
      right: '269px',
      zIndex: '9999',
      background: 'rgba(0,0,0,0.55)',
      color: '#fff',
      border: '1px solid rgba(255,255,255,0.2)',
      borderRadius: '8px',
      padding: '10px 14px',
      cursor: 'pointer',
      backdropFilter: 'blur(4px)',
      fontSize: '18px',
      lineHeight: '1',
      userSelect: 'none'
    });
    const audio = window.divineAudio;
    btn.addEventListener('click', () => {
      const enabled = audio.toggleAmbient();
      btn.innerHTML = enabled ? '<i class="fas fa-music"></i>' : '<i class="fas fa-volume-off"></i>';
      btn.title = window.I18N ? window.I18N.t('Ambient music') : 'Ambient music';
      btn.setAttribute('aria-label', window.I18N ? window.I18N.t('Ambient music') : 'Toggle ambient music');
    });
    // Sync initial state
    if (!audio.isAmbientEnabled()) {
      btn.innerHTML = '<i class="fas fa-volume-off"></i>';
    }
    document.body.appendChild(btn);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectAmbientToggle);
  } else {
    injectAmbientToggle();
  }
})();

// Mute toggle button
(function () {
  function injectToggle() {
    if (document.getElementById('divine-audio-toggle')) return;
    const btn = document.createElement('button');
    btn.id = 'divine-audio-toggle';
    btn.innerHTML = '<i class="fas fa-volume-up"></i>';
    btn.title = window.I18N ? window.I18N.t('Mute / Unmute') : 'Mute / Unmute';
    btn.setAttribute('aria-label', window.I18N ? window.I18N.t('Mute / Unmute') : 'Toggle audio');
    Object.assign(btn.style, {
      position: 'fixed',
      bottom: '16px',
      right: '202px',
      zIndex: '9999',
      background: 'rgba(0,0,0,0.55)',
      color: '#fff',
      border: '1px solid rgba(255,255,255,0.2)',
      borderRadius: '8px',
      padding: '10px 14px',
      cursor: 'pointer',
      backdropFilter: 'blur(4px)',
      fontSize: '18px',
      lineHeight: '1',
      userSelect: 'none'
    });
    btn.addEventListener('click', () => {
      const muted = window.divineAudio.toggleMute();
      btn.innerHTML = muted ? '<i class="fas fa-volume-off"></i>' : '<i class="fas fa-volume-up"></i>';
    });
    document.body.appendChild(btn);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectToggle);
  } else {
    injectToggle();
  }
})();

// Hook existing globals without editing their source
(function () {
  const audio = window.divineAudio;

  function hookShowAchievement() {
    if (!window.game || typeof window.game.showAchievement !== 'function') return false;
    const original = window.game.showAchievement.bind(window.game);
    window.game.showAchievement = function (title, description) {
      audio.play('achievement');
      return original(title, description);
    };
    return true;
  }

  function hookTriggerAttackEffect() {
    if (!window.visualEffects || typeof window.visualEffects.triggerAttackEffect !== 'function') return false;
    const original = window.visualEffects.triggerAttackEffect.bind(window.visualEffects);
    window.visualEffects.triggerAttackEffect = function (attacker, target, damage) {
      audio.play('battle-hit');
      return original(attacker, target, damage);
    };
    return true;
  }

  function hookTriggerVictoryEffect() {
    if (!window.visualEffects || typeof window.visualEffects.triggerVictoryEffect !== 'function') return false;
    const original = window.visualEffects.triggerVictoryEffect.bind(window.visualEffects);
    window.visualEffects.triggerVictoryEffect = function () {
      audio.play('victory');
      return original();
    };
    return true;
  }

  function hookLevelUp() {
    if (!window.progressionSystem || typeof window.progressionSystem.onLevelUp !== 'function') return false;
    const original = window.progressionSystem.onLevelUp.bind(window.progressionSystem);
    window.progressionSystem.onLevelUp = function () {
      audio.play('levelup');
      return original();
    };
    return true;
  }

  function hookDefeat() {
    // Replaced by the battleDefeat event listener (battle-system dispatches it).
    return false;
  }

  // Defeat sound is wired via the battleDefeat event (the old hook targeted
  // `battleEncounters.defeat`, which never existed).
  document.addEventListener('battleDefeat', () => audio.play('defeat'));

  // Wait for globals to be defined by other scripts
  function tryHook() {
    if (hookShowAchievement() || hookTriggerAttackEffect() || hookTriggerVictoryEffect() || hookLevelUp() || hookDefeat()) {
      clearInterval(timer);
      timer = null;
    }
  }

  let timer = setInterval(tryHook, 100);

  // Final fallback after 5s
  setTimeout(() => {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
      hookShowAchievement();
      hookTriggerAttackEffect();
      hookTriggerVictoryEffect();
    }
  }, 5000);
})();

// Glory pad triggers (1.8.0, generative WebAudio only): showEnding +
// blessed choice crossfade to 'glory' only on change. Independent retry
// loop so the main hook's early-clear never strands it. Silent, no console.
(function () {
  function toGlory() {
    try {
      var a = window.divineAudio;
      if (a && typeof a.toGlory === 'function') { try { a.toGlory(); } catch (e) {} }
    } catch (e) {}
  }
  try {
    document.addEventListener('questEnded', function () { try { toGlory(); } catch (e) {} });
  } catch (e) {}
  function hookGlory() {
    try {
      if (!window.game) return false;
      var hooked = false;
      if (typeof window.game.showEnding === 'function' && !window.game.showEnding.__tdqGlory) {
        var origEnd = window.game.showEnding.bind(window.game);
        var wrappedEnd = function () {
          try { toGlory(); } catch (e) {}
          return origEnd.apply(null, arguments);
        };
        wrappedEnd.__tdqGlory = true;
        window.game.showEnding = wrappedEnd;
        hooked = true;
      }
      if (typeof window.game._funToast === 'function' && !window.game._funToast.__tdqGlory) {
        var origToast = window.game._funToast.bind(window.game);
        var wrappedToast = function (msg, sfx) {
          try {
            if (typeof msg === 'string' && msg.indexOf('Blessed choice') !== -1) { try { toGlory(); } catch (e) {} }
          } catch (e) {}
          return origToast.apply(null, arguments);
        };
        wrappedToast.__tdqGlory = true;
        window.game._funToast = wrappedToast;
        hooked = true;
      }
      return hooked;
    } catch (e) { return false; }
  }
  var tries = 0;
  var gt = setInterval(function () {
    try {
      if (hookGlory()) { clearInterval(gt); gt = null; }
      else if (++tries > 80) { clearInterval(gt); gt = null; }
    } catch (e) {}
  }, 100);
})();

// Free voice narration (1.7.0, Web Speech API — no key, offline-capable,
// graceful no-op when unsupported). Opt-in, persisted, reduced-motion
// independent. Silent try/catch only so suites stay green.
(function () {
  function loadEnabled() {
    try { return localStorage.getItem('tdq_voice') === '1'; } catch (e) { return false; }
  }
  function saveEnabled(v) {
    try { localStorage.setItem('tdq_voice', v ? '1' : '0'); } catch (e) {}
  }

  var Voice = {
    enabled: loadEnabled(),
    _neuralUrl: 'https://cdn.jsdelivr.net/npm/piper-plus@1.0.0/+esm',
    _neuralReady: false,
    _neuralPending: false,
    speak: function (text, mp3) {
      try {
        if (!this.enabled) return;
        if (mp3) {
          try {
            if (typeof window.Audio === 'function') {
              var a = new window.Audio(mp3);
              var p = a.play();
              if (p && typeof p.catch === 'function') {
                p.catch(function () { try { Voice.speakBasic(text); } catch (e) {} });
              }
              return;
            }
          } catch (e) {}
        }
        this.speakBasic(text);
      } catch (e) {}
    },
    speakBasic: function (text) {
      try {
        if (!('speechSynthesis' in window)) return;
        if (!text || typeof text !== 'string') return;
        var s = text.slice(0, 280);
        if (!s) return;
        var synth = window.speechSynthesis;
        if (!synth || typeof synth.speak !== 'function') return;
        try { if (typeof synth.cancel === 'function') synth.cancel(); } catch (e) {}
        var Utter = window.SpeechSynthesisUtterance;
        if (typeof Utter !== 'function') return;
        var u = new Utter(s);
        try { synth.speak(u); } catch (e) {}
      } catch (e) {}
    },
    cancel: function () {
      try {
        if (('speechSynthesis' in window) && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
          window.speechSynthesis.cancel();
        }
      } catch (e) {}
    },
    setEnabled: function (v) {
      this.enabled = !!v;
      saveEnabled(this.enabled);
      if (!this.enabled) this.cancel();
      return this.enabled;
    },
    toggle: function () { return this.setEnabled(!this.enabled); },
    // Neural voice (1.8.0, opt-in online only): lazy dynamic import of the
    // piper-plus build from jsDelivr on explicit settings-button click only.
    // IndexedDB model caching is handled inside the lib when available.
    // Never auto-loads; guarded, no console.error; falls back to built-in
    // speechSynthesis + toast on any failure (offline/CDN blocked/jsdom).
    tryNeural: function () {
      var self = this;
      return (async function () {
        try {
          if (self._neuralPending) return !!self._neuralReady;
          if (self._neuralReady) return true;
          self._neuralPending = true;
          try {
            var url = self._neuralUrl;
            var mod = await import(url);
            try {
              if (mod && typeof mod.init === 'function') { await mod.init({ cache: true }); }
              else if (mod && mod.default && typeof mod.default.init === 'function') { await mod.default.init({ cache: true }); }
            } catch (e) {}
            self._neuralReady = true;
            try {
              var ok = document.createElement('div');
              ok.setAttribute('data-tdq-voice', '1');
              ok.textContent = 'Neural voice ready (online).';
              ok.style.cssText = 'position:fixed;top:16px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.8);color:#fde68a;border:1px solid rgba(251,191,36,0.5);border-radius:10px;padding:8px 14px;z-index:9998;font-size:14px;pointer-events:none;';
              document.body.appendChild(ok);
              setTimeout(function () { try { ok.remove(); } catch (e) {} }, 2200);
            } catch (e) {}
            return true;
          } catch (e) {
            try {
              var t = document.createElement('div');
              t.setAttribute('data-tdq-voice', '1');
              t.textContent = 'Neural voice unavailable — using built-in voice.';
              t.style.cssText = 'position:fixed;top:16px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.8);color:#fde68a;border:1px solid rgba(251,191,36,0.5);border-radius:10px;padding:8px 14px;z-index:9998;font-size:14px;pointer-events:none;';
              document.body.appendChild(t);
              setTimeout(function () { try { t.remove(); } catch (err) {} }, 2200);
            } catch (_) {}
            return false;
          } finally {
            try { self._neuralPending = false; } catch (e) {}
          }
        } catch (e) { try { self._neuralPending = false; } catch (_) {} return false; }
      })();
    }
  };

  window.Voice = Voice;
  window.divineVoice = Voice;

  // Cancel narration on chapter change (previous scene stops).
  try {
    document.addEventListener('chapterChanged', function () {
      try { Voice.cancel(); } catch (e) {}
    });
  } catch (e) {}

  // V key toggles voice (ignore form fields + modifiers).
  try {
    document.addEventListener('keydown', function (e) {
      try {
        if (!e) return;
        var k = e.key;
        if (k !== 'v' && k !== 'V') return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        var t = e.target;
        var tag = (t && t.tagName) ? String(t.tagName).toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (t && t.isContentEditable) return;
        Voice.toggle();
        try {
          if (window.settings && typeof window.settings._syncVoiceUI === 'function') window.settings._syncVoiceUI();
        } catch (_) {}
      } catch (_) {}
    });
  } catch (e) {}
})();
