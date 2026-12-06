/**
 * Battle Ascension — AAA game-feel hooks for the SpiritualBattle system.
 *
 * Hooks (never edits) battle-system.js via prototype wrapping:
 * - Cinematic battle intro banner with enemy name
 * - Floating damage numbers + enemy hit-flash/shake on every skill
 * - "SUPER EFFECTIVE" weakness badge + combo-pop celebrations
 * - Victory / defeat fullscreen banners (children of the overlay, so the
 *   existing 3s cleanup removes them — no leaks, no stuck overlays)
 * - Enemy aura glow keyed to enemy archetype
 *
 * Fully null-safe: every DOM touch is guarded so jsdom + Playwright
 * smoke suites stay green.
 */
(function () {
  'use strict';

  var HOOKED = false;

  function $(sel, root) {
    try { return (root || document).querySelector(sel); } catch (e) { return null; }
  }

  function reducedMotion() {
    try {
      if (document.body && document.body.classList.contains('reduced-motion')) return true;
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { return false; }
  }

  /* Duel epithets: bosses announce themselves with dread titles. */
  function epithetFor(enemy) {
    try {
      if (!enemy) return '';
      if (enemy.type === 'despair') return 'The Abyssal Avatar — Devourer of Hope';
      if (enemy.type === 'legion') return 'We Are Many — We Are Legion';
      if (enemy.type === 'pharisee') return 'The Whitewashed Wall — Keeper of Dead Law';
      if (enemy.type === 'false-prophet') return 'The Twisting Tongue — Counterfeiter of Truth';
      if (enemy.type === 'accuser' || enemy.type === 'accusation') return 'The Voice of Condemnation';
      if (enemy.type === 'hollow-crown') return 'The Hollow Crown — What Remains When Glory Is Refused';
      if (enemy.type === 'deceiver') return 'The Mask of a Thousand Faces';
      if (enemy.type === 'temptation') return 'The Gilded Snare';
      if (enemy.type === 'sorrow') return 'The Grief That Feeds';
      if (enemy.type === 'scoffer') return 'The Laughing Abyss';
      if (enemy.type === 'rationalist') return 'The Closed Heaven';
      if (enemy.type === 'indoctrinator') return 'The Honeyed Chain';
      if (enemy.isBoss) return 'A Power of the Dark';
    } catch (e) {}
    return '';
  }

  function enemyAura(enemy) {
    try {
      var t = (enemy && enemy.type) || '';
      if (t === 'despair' || enemy.isBoss) return { emoji: '👹', glow: 'rgba(239,68,68,0.65)' };
      if (t.indexOf('doubt') === 0 || t === 'scoffer') return { emoji: '🌫️', glow: 'rgba(147,197,253,0.6)' };
      if (t === 'ignorance' || t === 'rationalist') return { emoji: '🦉', glow: 'rgba(251,191,36,0.6)' };
      if (t === 'apathy' || t === 'sorrow') return { emoji: '🧊', glow: 'rgba(103,232,249,0.6)' };
      if (t === 'pharisee') return { emoji: '🗿', glow: 'rgba(196,181,253,0.6)' };
      if (t === 'legion') return { emoji: '👥', glow: 'rgba(249,115,22,0.6)' };
      if (t === 'false-prophet' || t === 'indoctrinator') return { emoji: '🐍', glow: 'rgba(192,132,252,0.6)' };
      if (t === 'deceiver') return { emoji: '🎭', glow: 'rgba(240,171,252,0.6)' };
      if (t === 'accuser' || t === 'accusation') return { emoji: '⚖️', glow: 'rgba(252,165,165,0.6)' };
      if (t === 'temptation') return { emoji: '🔥', glow: 'rgba(251,146,60,0.6)' };
      if (t === 'hollow-crown') return { emoji: '👑', glow: 'rgba(251,191,36,0.7)' };
      return { emoji: '👹', glow: 'rgba(196,181,253,0.55)' };
    } catch (e) { return { emoji: '👹', glow: 'rgba(196,181,253,0.55)' }; }
  }

  function overlay() {
    try { return document.getElementById('battle-overlay'); } catch (e) { return null; }
  }

  // NG+ trial scaling: each completed cycle tempers harder foes.
  // Tests and first pilgrimages run at cycle 0 → multipliers are 1.
  function ngPlusLevel() {
    try {
      var n = parseInt(localStorage.getItem('tdq_ngplus') || '0', 10);
      return isFinite(n) && n > 0 ? n : 0;
    } catch (e) { return 0; }
  }

  function applyNgScaling(bs) {    try {
      var n = ngPlusLevel();
      if (!n || !bs || !bs.currentEnemy) return;
      var mul = 1 + 0.12 * n;
      bs.currentEnemy.maxHp = Math.round(bs.currentEnemy.maxHp * mul);
      bs.currentEnemy.hp = Math.round(bs.currentEnemy.hp * mul);
      bs.currentEnemy.damage = Math.round(bs.currentEnemy.damage * mul);
    } catch (e) {}
  }

  /* The Hollow Crown: an NG+-exclusive final boss, registered into the
     live roster only on cycle 1+. Tests and first pilgrimages (cycle 0)
     never see it, so their pools are byte-identical. */
  function ensureHollowCrown(bs) {
    try {
      if (!bs || !Array.isArray(bs.enemies)) return;
      if (ngPlusLevel() < 1) return;
      if (bs.enemies.some((e) => e && e.type === 'hollow-crown')) return;
      // Base stats only — applyNgScaling owns the per-cycle multiplier.
      bs.enemies.push({
        name: 'The Hollow Crown',
        hp: 260,
        maxHp: 260,
        damage: 30,
        defense: 14,
        type: 'hollow-crown',
        behavior: 'dread',
        description: 'What remains when glory is refused — a crown with no king, hungering for yours.',
        weakness: 'ultimate',
        isBoss: true,
        phase2: false,
        reward: { faith: 20, wisdom: 20, compassion: 20 }
      });
    } catch (e) {}
  }

  /* Slash arc: a diagonal light streak across the enemy on every hit. */
  function spawnSlash(crit) {
    try {
      var ov = overlay();
      if (!ov || reducedMotion()) return;
      var slash = document.createElement('div');
      slash.className = 'tdq-slash' + (crit ? ' tdq-slash-crit' : '');
      slash.setAttribute('aria-hidden', 'true');
      var anchor = ov.querySelector('#enemy-emoji');
      if (anchor) {
        var r = ov.getBoundingClientRect();
        var a = anchor.getBoundingClientRect();
        slash.style.left = ((a.left - r.left) + a.width / 2) + 'px';
        slash.style.top = ((a.top - r.top) + a.height / 2) + 'px';
      } else {
        slash.style.left = '50%';
        slash.style.top = '34%';
      }
      slash.style.setProperty('--tilt', (Math.random() * 40 - 65).toFixed(0) + 'deg');
      ov.appendChild(slash);
      setTimeout(() => { try { slash.remove(); } catch (e) {} }, 550);
    } catch (e) {}
  }

  /* Clash canvas: real-time particle physics (gravity + floor bounce)
     inside the arena. One canvas per battle, removed with the overlay.
     Vendored Kenney CC0 glow sprite (offline precached) when loaded,
     canvas-arc fallback otherwise. Guarded for jsdom (Image never loads). */
  var __glowImg = null;
  try {
    if (typeof window.Image === 'function') {
      __glowImg = new window.Image();
      __glowImg.decoding = 'async';
      __glowImg.src = 'assets/vendor/art/glow.png';
    }
  } catch (e) { __glowImg = null; }
  function glowReady() {
    try { return !!(__glowImg && __glowImg.complete && __glowImg.naturalWidth > 0); } catch (e) { return false; }
  }
  function ensureClash(bs) {
    try {
      if (reducedMotion()) return null;
      var ov = overlay();
      if (!ov) return null;
      var cv = ov.querySelector('.tdq-clash');
      if (!cv) {
        cv = document.createElement('canvas');
        cv.className = 'tdq-clash';
        cv.setAttribute('aria-hidden', 'true');
        ov.appendChild(cv);
      }
      var r = ov.getBoundingClientRect();
      var dpr = Math.min(1.5, window.devicePixelRatio || 1);
      cv.width = Math.max(2, Math.floor(r.width * dpr));
      cv.height = Math.max(2, Math.floor(r.height * dpr));
      var ctx = cv.getContext && cv.getContext('2d');
      if (!ctx) return null;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!bs.__clashParts) bs.__clashParts = [];
      if (!bs.__clashOn) {
        bs.__clashOn = true;
        var step = function () {
          try {
            if (!document.getElementById('battle-overlay') || !bs.inBattle && bs.battleEnded) {
              bs.__clashOn = false;
              return;
            }
            var c2 = ov.querySelector('.tdq-clash');
            if (!c2) { bs.__clashOn = false; return; }
            var g = c2.getContext && c2.getContext('2d');
            if (!g) { bs.__clashOn = false; return; }
            var W = r.width, H = r.height;
            g.clearRect(0, 0, W, H);
            g.globalCompositeOperation = 'lighter';
            var parts = bs.__clashParts;
            for (var i = parts.length - 1; i >= 0; i--) {
              var p = parts[i];
              p.vy += 900 * 0.016;
              p.vx *= 0.995;
              p.x += p.vx * 0.016;
              p.y += p.vy * 0.016;
              if (p.y > H - 8 && p.vy > 0) { // floor bounce
                p.y = H - 8;
                p.vy *= -0.55;
                p.vx *= 0.8;
              }
              p.life -= 0.016 * p.decay;
              if (p.life <= 0) { parts.splice(i, 1); continue; }
              if (glowReady()) {
                try {
                  var s = (p.r * p.life + 0.5) * 7;
                  g.globalAlpha = Math.max(0, Math.min(1, p.life));
                  g.drawImage(__glowImg, p.x - s / 2, p.y - s / 2, s, s);
                  g.globalAlpha = 1;
                  continue;
                } catch (e) {}
              }
              g.fillStyle = p.crit
                ? 'rgba(255,170,80,' + p.life.toFixed(3) + ')'
                : 'rgba(255,230,160,' + p.life.toFixed(3) + ')';
              g.beginPath();
              g.arc(p.x, p.y, p.r * p.life + 0.5, 0, 6.2832);
              g.fill();
            }
            bs.__clashRAF = requestAnimationFrame(step);
          } catch (e) { bs.__clashOn = false; }
        };
        bs.__clashRAF = requestAnimationFrame(step);
      }
      return { cv: cv, w: r.width, h: r.height };
    } catch (e) { return null; }
  }

  function clashBurst(bs, x, y, n, crit) {
    try {
      if (reducedMotion() || !bs.__clashParts) return;
      if (bs.__clashParts.length > 220) return;
      for (var i = 0; i < (n || 16); i++) {
        var ang = Math.random() * Math.PI * 2;
        var spd = (crit ? 220 : 140) + Math.random() * (crit ? 320 : 220);
        bs.__clashParts.push({
          x: x, y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 140,
          r: 1.5 + Math.random() * (crit ? 3.5 : 2.5),
          life: 1, decay: 0.8 + Math.random() * 0.8,
          crit: !!crit
        });
      }
    } catch (e) {}
  }

  function clashPoint() {
    try {
      var ov = overlay();
      var anchor = ov && ov.querySelector('#enemy-emoji');
      if (ov && anchor) {
        var r = ov.getBoundingClientRect();
        var a = anchor.getBoundingClientRect();
        return { x: (a.left - r.left) + a.width / 2, y: (a.top - r.top) + a.height / 2 };
      }
    } catch (e) {}
    return { x: 200, y: 150 };
  }

  function spawnSparks(n) {    try {
      var ov = overlay();
      if (!ov || reducedMotion()) return;
      var anchor = ov.querySelector('#enemy-emoji');
      var ox = '50%', oy = '34%';
      if (anchor) {
        var r = ov.getBoundingClientRect();
        var a = anchor.getBoundingClientRect();
        ox = ((a.left - r.left) + a.width / 2) + 'px';
        oy = ((a.top - r.top) + a.height / 2) + 'px';
      }
      for (var i = 0; i < (n || 8); i++) {
        var sp = document.createElement('div');
        sp.className = 'tdq-spark';
        sp.setAttribute('aria-hidden', 'true');
        sp.style.left = ox;
        sp.style.top = oy;
        var ang = Math.random() * Math.PI * 2;
        var vel = 30 + Math.random() * 70;
        sp.style.setProperty('--vx', (Math.cos(ang) * vel).toFixed(0) + 'px');
        sp.style.setProperty('--vy', (Math.sin(ang) * vel - 20).toFixed(0) + 'px');
        ov.appendChild(sp);
        (function (elm) { setTimeout(() => { try { elm.remove(); } catch (e) {} }, 700); })(sp);
      }
    } catch (e) {}
  }

  /* Damage-ghost bars: a white trail that drains slower than the real bar.
     Tracks the previous width so the trail starts where the bar was. */
  function ensureGhost(barId, key, bs) {
    try {
      var bar = document.getElementById(barId);
      if (!bar || !bar.parentElement) return null;
      var wrap = bar.parentElement;
      wrap.classList.add('tdq-hp-wrap');
      var ghost = wrap.querySelector('.tdq-ghost');
      if (!ghost) {
        ghost = document.createElement('div');
        ghost.className = 'tdq-ghost';
        ghost.setAttribute('aria-hidden', 'true');
        wrap.insertBefore(ghost, wrap.firstChild);
      }
      return ghost;
    } catch (e) { return null; }
  }

  function syncGhost(barId, key, bs, curPct) {
    try {
      var ghost = ensureGhost(barId, key, bs);
      if (!ghost) return;
      var prev = bs[key];
      if (typeof prev !== 'number') {
        ghost.style.width = curPct + '%';
      } else if (Math.abs(prev - curPct) > 0.01) {
        ghost.style.transition = 'none';
        ghost.style.width = prev + '%';
        void ghost.offsetWidth; // reflow: start trail from the old value
        ghost.style.transition = '';
        ghost.style.width = curPct + '%';
      }
      bs[key] = curPct;
    } catch (e) {}
  }

  /* Low-HP warning: red pulse on the warrior's bar + heartbeat thumps,
     throttled so it warns instead of spamming. */
  function refreshLowHp(bs) {
    try {
      var ov = overlay();
      if (!ov) return;
      var low = bs && bs.inBattle && bs.playerHP > 0 && bs.playerHP <= 30;
      ov.classList.toggle('tdq-lowhp', !!low);
      var now = Date.now();
      if (low && (!bs.__lastBeat || now - bs.__lastBeat > 2600)) {
        bs.__lastBeat = now;
        if (window.divineAudio && typeof window.divineAudio.play === 'function') {
          try { window.divineAudio.play('heartbeat'); } catch (e) {}
        }
      }
    } catch (e) {}
  }

  function updateTurnPill(bs) {    try {
      var ov = overlay();
      if (!ov) return;
      var pill = ov.querySelector('.tdq-turn-pill');
      if (!pill) {
        pill = document.createElement('div');
        pill.className = 'tdq-turn-pill';
        pill.setAttribute('aria-hidden', 'true');
        ov.appendChild(pill);
      }
      pill.textContent = 'TURN ' + ((bs && typeof bs.battleTurn === 'number') ? bs.battleTurn + 1 : 1);
    } catch (e) {}
  }

  function spawnFloat(text, cls) {    try {
      var ov = overlay();
      if (!ov) return;
      var f = document.createElement('div');
      f.className = 'tdq-dmg-float ' + (cls || '');
      f.textContent = text;
      f.setAttribute('aria-hidden', 'true');
      // Anchor near the enemy portrait when possible
      var anchor = ov.querySelector('#enemy-emoji');
      if (anchor) {
        var r = ov.getBoundingClientRect();
        var a = anchor.getBoundingClientRect();
        f.style.left = ((a.left - r.left) + a.width / 2 + (Math.random() * 60 - 30)) + 'px';
        f.style.top = ((a.top - r.top) - 10) + 'px';
      } else {
        f.style.left = '50%';
        f.style.top = '34%';
      }
      ov.appendChild(f);
      setTimeout(() => { try { f.remove(); } catch (e) {} }, 1300);
    } catch (e) {}
  }

  function badge(text, cls) {
    try {
      var ov = overlay();
      if (!ov) return;
      var b = document.createElement('div');
      b.className = 'tdq-battle-badge ' + (cls || '');
      b.textContent = text;
      b.setAttribute('aria-hidden', 'true');
      ov.appendChild(b);
      setTimeout(() => { try { b.remove(); } catch (e) {} }, 1400);
    } catch (e) {}
  }

  function hitFlash() {
    try {
      var ov = overlay();
      if (!ov || reducedMotion()) return;
      var enemy = ov.querySelector('#enemy-emoji');
      if (enemy) {
        enemy.classList.remove('tdq-enemy-hit');
        void enemy.offsetWidth;
        enemy.classList.add('tdq-enemy-hit');
        setTimeout(() => { try { enemy.classList.remove('tdq-enemy-hit'); } catch (e) {} }, 450);
      }
      ov.classList.remove('tdq-arena-hit');
      void ov.offsetWidth;
      ov.classList.add('tdq-arena-hit');
      setTimeout(() => { try { ov.classList.remove('tdq-arena-hit'); } catch (e) {} }, 400);
    } catch (e) {}
  }

  function banner(title, sub, cls) {
    try {
      var ov = overlay();
      if (!ov) return;
      var old = ov.querySelector('.tdq-battle-banner');
      if (old) old.remove();
      var b = document.createElement('div');
      b.className = 'tdq-battle-banner ' + (cls || '');
      b.setAttribute('aria-hidden', 'true');
      var t = document.createElement('div');
      t.className = 'tdq-battle-banner-title';
      t.textContent = title;
      var s = document.createElement('div');
      s.className = 'tdq-battle-banner-sub';
      s.textContent = sub || '';
      b.appendChild(t);
      b.appendChild(s);
      ov.appendChild(b);
      // Overlay cleanup (3s victory / defeat timers) removes us automatically.
      setTimeout(() => { try { b.classList.add('tdq-battle-banner-out'); } catch (e) {} }, 2200);
    } catch (e) {}
  }

  function applyEnemyAura(bs) {
    try {
      var ov = overlay();
      if (!ov || !bs || !bs.currentEnemy) return;
      var aura = enemyAura(bs.currentEnemy);
      var emoji = ov.querySelector('#enemy-emoji');
      if (emoji) {
        emoji.textContent = aura.emoji;
        emoji.style.textShadow = '0 0 34px ' + aura.glow + ', 0 0 80px ' + aura.glow;
        if (!reducedMotion()) emoji.classList.add('tdq-enemy-idle');
      }
      var name = ov.querySelector('#enemy-name');
      if (name && bs.currentEnemy.isBoss) name.classList.add('tdq-boss-name');
      // The warrior (second .text-6xl) bobs gently; enemy already idles.
      try {
        var giants = ov.querySelectorAll('.text-6xl');
        giants.forEach((g) => {
          if (g.id !== 'enemy-emoji' && !reducedMotion()) g.classList.add('tdq-player-idle');
        });
      } catch (e) {}
    } catch (e) {}
  }

  function hookPrototype() {
    try {
      var Proto = null;
      if (typeof SpiritualBattle !== 'undefined' && SpiritualBattle && SpiritualBattle.prototype) {
        Proto = SpiritualBattle.prototype;
      } else if (window.battle && window.battle.constructor && window.battle.constructor.prototype) {
        Proto = window.battle.constructor.prototype;
      } else if (window.battleEncounters && window.battleEncounters.battleSystem) {
        var bs = window.battleEncounters.battleSystem;
        if (bs.constructor && bs.constructor.prototype) Proto = bs.constructor.prototype;
      }
      if (!Proto || Proto.__tdqAscended) return !!Proto;
      Proto.__tdqAscended = true;

      // --- startBattle: intro banner + aura ---
      var origStart = Proto.startBattle;
      if (typeof origStart === 'function') {
        Proto.startBattle = function () {
          // NG+ stalk: on late-pilgrimage random encounters the Crown hunts.
          // (Suites fight at low chapters / fixed enemies — never affected.)
          try {
            ensureHollowCrown(this);
            var asked = arguments.length ? arguments[0] : 'random';
            this.__encounterCount = (this.__encounterCount || 0) + 1;
            if ((!asked || asked === 'random') && ngPlusLevel() >= 1 &&
                window.game && window.game.currentChapter >= 10 && this.__encounterCount % 5 === 0) {
              arguments[0] = 'hollow-crown';
            }
          } catch (e) {}
          var r = origStart.apply(this, arguments);
          try {
            applyNgScaling(this);
            try { this.updateEnemyStats(); } catch (e) {}
            this.__tdqGhostE = undefined;
            this.__tdqGhostP = undefined;
            this.__clashParts = [];
            this.__clashOn = false;
            this.__crownEnraged = false;
            this.__lastBeat = 0;
            applyEnemyAura(this);
            updateTurnPill(this);
            ensureClash(this);
            try {
              var ePct = this.currentEnemy ? Math.max(0, (this.currentEnemy.hp / this.currentEnemy.maxHp) * 100) : 100;
              syncGhost('enemy-hp-bar', '__tdqGhostE', this, ePct);
              syncGhost('player-hp-bar', '__tdqGhostP', this, Math.max(0, (this.playerHP / (this.playerMaxHP || 100)) * 100));
            } catch (e) {}
            if (!reducedMotion() && this.currentEnemy) {
              var epi = epithetFor(this.currentEnemy);
              if (epi) {
                banner('⚔️ ' + String(this.currentEnemy.name).toUpperCase() + ' ⚔️',
                  epi, 'tdq-boss');
              } else {
                banner('⚔️ ' + String(this.currentEnemy.name).toUpperCase() + ' ⚔️',
                  this.currentEnemy.description || '', this.currentEnemy.isBoss ? 'tdq-boss' : '');
              }
            }
            if (window.divineAudio && typeof window.divineAudio.play === 'function') {
              try { window.divineAudio.play('battle-hit'); } catch (e) {}
            }
          } catch (e) {}
          return r;
        };
      }

      // --- useSkill: damage numbers, badges, combo pops ---
      var origSkill = Proto.useSkill;
      if (typeof origSkill === 'function') {
        Proto.useSkill = function (skillName) {
          var before = 0, comboBefore = 0, enemyName = '';
          try {
            before = (this.currentEnemy && this.currentEnemy.hp) || 0;
            comboBefore = this.combo || 0;
            enemyName = (this.currentEnemy && this.currentEnemy.name) || '';
          } catch (e) {}
          var r = origSkill.apply(this, arguments);
          try {
            var after = (this.currentEnemy && this.currentEnemy.hp) || 0;
            var dealt = Math.max(0, Math.round(before - after));
            if (dealt > 0 && this.inBattle) {
              spawnFloat('-' + dealt, dealt >= 30 ? 'tdq-crit' : '');
              spawnSlash(dealt >= 30);
              spawnSparks(dealt >= 30 ? 14 : 8);
              try {
                var cp = clashPoint();
                clashBurst(this, cp.x, cp.y, dealt >= 30 ? 26 : 14, dealt >= 30);
              } catch (e) {}
              hitFlash();
            } else if (this.inBattle && skillName === 'sanctuary') {
              spawnFloat('+Heal', 'tdq-heal');
            }
            // Weakness exploited? The core logs SUPER EFFECTIVE — mirror it big.
            try {
              var log = document.getElementById('battle-log');
              var html = (log && log.innerHTML) || '';
              if (html.indexOf('SUPER EFFECTIVE') !== -1 && html.length !== (this.__tdqLastLogLen || 0)) {
                badge('💥 SUPER EFFECTIVE!', 'tdq-weak');
              }
              this.__tdqLastLogLen = html.length;
            } catch (e) {}
            var comboNow = this.combo || 0;
            if (comboNow >= 2 && comboNow > comboBefore && this.inBattle) {
              badge('⚡ COMBO x' + (comboNow + 1), 'tdq-combo');
            }
            if (!this.inBattle && enemyName) { /* victory path handles its own banner */ }
          } catch (e) {}
          return r;
        };
      }

      // --- victory / defeat: fullscreen banners ---
      var origVictory = Proto.victory;
      if (typeof origVictory === 'function') {
        Proto.victory = function () {
          var r = origVictory.apply(this, arguments);
          try {
            var name = (this.currentEnemy && this.currentEnemy.name) || 'the darkness';
            var rw = (this.currentEnemy && this.currentEnemy.reward) || null;
            var spoils = name + ' is defeated';
            if (rw) spoils += '  •  +' + (rw.faith || 0) + ' Faith  +' + (rw.wisdom || 0) + ' Wisdom  +' + (rw.compassion || 0) + ' Compassion';
            spoils += '  •  +10 MP restored';
            banner('🎉 VICTORY', spoils, 'tdq-win');
            // AAA cinematic depth (2.4.0): slow-zoom the arena for the 3s
            // victory window. Parented to the overlay so the existing
            // endBattle cleanup removes it; defeat path untouched;
            // reduced-motion skips the class (CSS kill-list covers it too).
            try {
              var __ov = overlay();
              if (__ov && !reducedMotion()) __ov.classList.add('tdq-victory-zoom');
            } catch (e) {}
            // Crownbreaker: felling the Hollow Crown earns an honor + grace.
            if (this.currentEnemy && this.currentEnemy.type === 'hollow-crown' && window.game) {
              try { window.game.flags.add('crownbreaker'); } catch (e) {}
              try {
                window.game.showAchievement('Crownbreaker', 'The Hollow Crown lies shattered. Glory refuses to be refused.');
                window.game.milestoneEarned('Crownbreaker');
              } catch (e) {}
              try { document.dispatchEvent(new CustomEvent('crownfall')); } catch (e) {}
            }
            // Giantslayer: any boss felled earns its honor.
            if (this.currentEnemy && this.currentEnemy.isBoss && this.currentEnemy.type !== 'hollow-crown' && window.game) {
              try {
                window.game.showAchievement('Giantslayer', 'A great foe has fallen before the pilgrim: ' + this.currentEnemy.name + '.');
                window.game.milestoneEarned('Giantslayer');
              } catch (e) {}
            }
          } catch (e) {}
          return r;
        };
      }
      var origDefeat = Proto.defeat;
      if (typeof origDefeat === 'function') {
        Proto.defeat = function () {
          var r = origDefeat.apply(this, arguments);
          try { banner('💀 DEFEAT', 'Rise again, pilgrim', 'tdq-lose'); } catch (e) {}
          return r;
        };
      }

      // --- HP bars: trail the ghost behind the real bar on every update ---
      var origUpdE = Proto.updateEnemyStats;
      if (typeof origUpdE === 'function') {
        Proto.updateEnemyStats = function () {
          var r = origUpdE.apply(this, arguments);
          try {
            if (this.currentEnemy) {
              var pct = Math.max(0, (this.currentEnemy.hp / this.currentEnemy.maxHp) * 100);
              syncGhost('enemy-hp-bar', '__tdqGhostE', this, pct);
              // Hollow Crown's own fury: once below half, it remembers its king.
              if (this.currentEnemy.type === 'hollow-crown' && pct <= 50 && !this.__crownEnraged && this.inBattle) {
                this.__crownEnraged = true;
                this.currentEnemy.damage += 8;
                badge('👑 THE CROWN REMEMBERS ITS KING', 'tdq-combo');
              }
            }
          } catch (e) {}
          return r;
        };
      }
      var origUpdP = Proto.updatePlayerStats;
      if (typeof origUpdP === 'function') {
        Proto.updatePlayerStats = function () {
          var r = origUpdP.apply(this, arguments);
          try { syncGhost('player-hp-bar', '__tdqGhostP', this, Math.max(0, (this.playerHP / (this.playerMaxHP || 100)) * 100)); } catch (e) {}
          return r;
        };
      }

      // --- enemyTurn: keep the turn pill current ---
      var origEnemy = Proto.enemyTurn;
      if (typeof origEnemy === 'function') {
        Proto.enemyTurn = function () {
          var r = origEnemy.apply(this, arguments);
          try { updateTurnPill(this); } catch (e) {}
          try { refreshLowHp(this); } catch (e) {}
          return r;
        };
      }
      return true;
    } catch (e) { return false; }
  }

  function tryHook() {
    if (HOOKED) return;
    try {
      var ready = (typeof SpiritualBattle !== 'undefined') ||
        (window.battleEncounters && window.battleEncounters.battleSystem) ||
        window.battle;
      if (!ready) return;
      if (hookPrototype()) {
        HOOKED = true;
        window.battleAscension = { hooked: true, at: Date.now() };
        if (hookTimer) { clearInterval(hookTimer); hookTimer = null; }
      }
    } catch (e) {}
  }

  var hookTimer = setInterval(tryHook, 400);
  setTimeout(() => { try { tryHook(); } catch (e) {} }, 250);
  setTimeout(() => { if (hookTimer) { clearInterval(hookTimer); hookTimer = null; } }, 12000);

  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(tryHook, 2500); // battle module boots on a 2s timer
  });
})();
