/**
 * Divine Cosmos — high-performance canvas background engine for The Divine Quest.
 *
 * Replaces DOM-spam ambient particles with a single full-screen canvas:
 * parallax starfields, drifting nebulae, rising golden dust, occasional
 * shooting stars and subtle god-rays with mouse parallax.
 *
 * Test-safe: no-ops when canvas 2D is unavailable (jsdom), honors
 * prefers-reduced-motion (renders one static frame), pauses when the tab
 * is hidden, and never throws into the game loop.
 */
(function () {
  'use strict';

  var CANVAS_ID = 'divine-cosmos';
  var DPR_CAP = 1.75;

  function reducedMotion() {
    try {
      if (document.body && document.body.classList.contains('reduced-motion')) return true;
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { return false; }
  }

  function rand(a, b) { return a + Math.random() * (b - a); }

  class DivineCosmos {
    constructor() {
      this.canvas = null;
      this.ctx = null;
      this.running = false;
      this.raf = 0;
      this.last = 0;
      this.w = 0;
      this.h = 0;
      this.dpr = 1;
      this.mouseX = 0.5;
      this.mouseY = 0.5;
      this.stars = [];
      this.dust = [];
      this.nebulae = [];
      this.shooters = [];
      this.nextShooter = 0;
      this.bursts = [];
      // Weather: calm | rain | radiance | embers. level lerps toward target
      // so atmospheres crossfade instead of popping.
      this.weather = { mode: 'calm', level: 0, target: 0 };
      this.lightning = 0;
      // Biome palette: the sky itself re-tints per chapter family.
      this.pal = { cur: [8, 6, 26], tgt: [8, 6, 26], dust: 'gold' };
      this.rain = [];
      this.embers = [];
      this.time = 0;
      this.onResize = this.onResize.bind(this);
      this.onMouse = this.onMouse.bind(this);
      this.onBurst = this.onBurst.bind(this);
      this.onVis = this.onVis.bind(this);
      this.frame = this.frame.bind(this);
    }

    init() {
      try {
        if (document.getElementById(CANVAS_ID)) return true;
        var canvas = document.createElement('canvas');
        canvas.id = CANVAS_ID;
        canvas.setAttribute('aria-hidden', 'true');
        document.body.insertBefore(canvas, document.body.firstChild);
        var ctx = canvas.getContext && canvas.getContext('2d');
        if (!ctx) { canvas.remove(); return false; } // jsdom / no canvas: silent no-op
        this.canvas = canvas;
        this.ctx = ctx;
        this.onResize();
        this.buildField();
        window.addEventListener('resize', this.onResize);
        window.addEventListener('mousemove', this.onMouse, { passive: true });
        window.addEventListener('touchmove', this.onMouseTouch.bind(this), { passive: true });
        // Click/tap bursts: golden physics motes erupt where the player touches.
        // The canvas is pointer-events:none so gameplay clicks pass through.
        window.addEventListener('pointerdown', this.onBurst, { passive: true });
        document.addEventListener('visibilitychange', this.onVis);
        // Follow the story's atmosphere (game boots before us; prime later).
        document.addEventListener('chapterChanged', (e) => {
          try {
            var d = (e && e.detail) || {};
            var ch = typeof d.chapter === 'number' ? d.chapter
              : (window.game ? window.game.currentChapter : 0);
            this.syncWeatherToChapter(ch);
          } catch (err) {}
        });
        setTimeout(() => {
          try {
            var cur = (window.game && typeof window.game.currentChapter === 'number')
              ? window.game.currentChapter : 0;
            this.syncWeatherToChapter(cur);
          } catch (err) {}
        }, 2500);
        if (reducedMotion()) {
          this.renderStatic();
          return true;
        }
        this.start();
        return true;
      } catch (e) { return false; }
    }

    onMouseTouch(e) {
      try {
        var t = e.touches && e.touches[0];
        if (t) {
          this.mouseX = t.clientX / Math.max(1, window.innerWidth);
          this.mouseY = t.clientY / Math.max(1, window.innerHeight);
        }
      } catch (err) {}
    }

    onMouse(e) {
      try {
        this.mouseX = e.clientX / Math.max(1, window.innerWidth);
        this.mouseY = e.clientY / Math.max(1, window.innerHeight);
      } catch (err) {}
    }

    onBurst(e) {      try {
        if (reducedMotion() || !this.running) return;
        if (this.bursts.length > 6) return; // cap concurrent bursts
        var x = e.clientX, y = e.clientY;
        if (typeof x !== 'number') return;
        var parts = [];
        var n = 16 + Math.floor(Math.random() * 10);
        for (var i = 0; i < n; i++) {
          var ang = Math.random() * Math.PI * 2;
          var spd = 60 + Math.random() * 260;
          parts.push({
            x: x, y: y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 60,
            r: 1 + Math.random() * 3,
            life: 1,
            decay: 0.9 + Math.random() * 0.9,
            gold: Math.random() < 0.75
          });
        }
        this.bursts.push({ parts: parts });
      } catch (err) {}
    }

    /* Crownfall sky-burst: a heaven-wide eruption from screen center. */
    screenBurst() {
      try {
        if (reducedMotion() || !this.running) return;
        var x = (window.innerWidth || 1280) / 2;
        var y = (window.innerHeight || 800) * 0.4;
        var parts = [];
        for (var i = 0; i < 70; i++) {
          var ang = Math.random() * Math.PI * 2;
          var spd = 120 + Math.random() * 480;
          parts.push({
            x: x, y: y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 120,
            r: 1.5 + Math.random() * 4,
            life: 1,
            decay: 0.5 + Math.random() * 0.6,
            gold: Math.random() < 0.85
          });
        }
        this.bursts.push({ parts: parts });
      } catch (err) {}
    }

    onVis() {
      try {
        if (document.hidden) this.stop();
        else if (!reducedMotion()) this.start();
      } catch (e) {}
    }

    /* Atmosphere follows the story: rain over valleys of doubt, embers on
       battlefields, radiance at the summits of glory. */
    weatherFor(title) {
      try {
        var t = String(title || '').toLowerCase();
        if (/valley|doubt|night|sorrow|trial|test|shadow|storm|grief|desert/.test(t)) return 'rain';
        if (/warfare|battle|armor|legion|war\b|refin|furnace|martyr/.test(t)) return 'embers';
        if (/glory|heaven|supper|resurrect|risen|triumph|victor|new|king|face|summit|mountain|throne/.test(t)) return 'radiance';
      } catch (e) {}
      return 'calm';
    }

    chapterTitle(index) {
      try {
        if (window.game && window.game.storyChapters && window.game.storyChapters[index]) {
          return window.game.storyChapters[index].title || '';
        }
      } catch (e) {}
      return '';
    }

    setWeather(mode) {
      try {
        if (!mode) mode = 'calm';
        if (this.weather.mode === mode) return;
        this.weather.mode = mode;
        this.weather.target = mode === 'calm' ? 0 : 1;
      } catch (e) {}
    }

    syncWeatherToChapter(index) {
      try {
        var title = this.chapterTitle(index);
        this.setWeather(this.weatherFor(title));
        this.setPalette(this.paletteFor(title));
      } catch (e) {}
    }

    /* Sky tints: cold slate over doubt, blood-violet over battlefields,
       warm amber heights, deep teal gardens, indigo everywhere else. */
    paletteFor(title) {
      try {
        var t = String(title || '').toLowerCase();
        if (/valley|doubt|night|sorrow|trial|test|shadow|storm|grief|desert/.test(t)) {
          return { base: [10, 14, 36], dust: 'pale' };
        }
        if (/warfare|battle|armor|legion|war\b|refin|furnace|martyr/.test(t)) {
          return { base: [28, 8, 20], dust: 'ember' };
        }
        if (/glory|heaven|supper|resurrect|risen|triumph|victor|new|king|face|summit|mountain|throne/.test(t)) {
          return { base: [28, 15, 32], dust: 'gold' };
        }
        if (/garden|well|prayer|shepherd|stillness|pasture|water/.test(t)) {
          return { base: [6, 26, 28], dust: 'gold' };
        }
      } catch (e) {}
      return { base: [8, 6, 26], dust: 'gold' };
    }

    setPalette(p) {
      try {
        if (!p) return;
        this.pal.tgt = p.base;
        this.pal.dust = p.dust || 'gold';
      } catch (e) {}
    }

    dustRGB(a) {
      var d = this.pal.dust;
      if (d === 'pale') return 'rgba(190,205,255,' + a + ')';
      if (d === 'ember') return 'rgba(255,150,70,' + a + ')';
      return 'rgba(255,215,130,' + a + ')';
    }

    onResize() {
      try {
        var dpr = Math.min(DPR_CAP, window.devicePixelRatio || 1);
        this.dpr = dpr;
        this.w = window.innerWidth || 1280;
        this.h = window.innerHeight || 800;
        this.canvas.width = Math.floor(this.w * dpr);
        this.canvas.height = Math.floor(this.h * dpr);
        this.canvas.style.width = this.w + 'px';
        this.canvas.style.height = this.h + 'px';
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.buildField();
      } catch (e) {}
    }

    buildField() {
      var area = this.w * this.h;
      var starCount = Math.max(60, Math.min(230, Math.floor(area / 8500)));
      var dustCount = Math.max(24, Math.min(70, Math.floor(area / 28000)));
      this.stars = [];
      this.dust = [];
      var i;
      for (i = 0; i < starCount; i++) {
        var depth = Math.random();
        this.stars.push({
          x: Math.random() * this.w,
          y: Math.random() * this.h,
          r: depth < 0.33 ? rand(0.4, 0.9) : depth < 0.66 ? rand(0.8, 1.5) : rand(1.4, 2.4),
          depth: depth,
          tw: rand(0, Math.PI * 2),
          tws: rand(0.6, 2.2),
          hue: Math.random()
        });
      }
      for (i = 0; i < dustCount; i++) {
        this.dust.push({
          x: Math.random() * this.w,
          y: Math.random() * this.h,
          r: rand(1.5, 4.2),
          vy: rand(6, 22),
          sway: rand(8, 30),
          ph: rand(0, Math.PI * 2),
          sp: rand(0.3, 1.1),
          a: rand(0.25, 0.75)
        });
      }
      this.nebulae = [
        { x: 0.22, y: 0.3, r: 0.42, hue: '255,200,80', a: 0.10, dx: 0.02, sp: 0.05, ph: rand(0, 6) },
        { x: 0.8, y: 0.24, r: 0.36, hue: '150,90,255', a: 0.12, dx: -0.02, sp: 0.04, ph: rand(0, 6) },
        { x: 0.62, y: 0.78, r: 0.4, hue: '80,140,255', a: 0.09, dx: 0.015, sp: 0.06, ph: rand(0, 6) },
        { x: 0.12, y: 0.82, r: 0.3, hue: '255,150,220', a: 0.07, dx: -0.015, sp: 0.07, ph: rand(0, 6) }
      ];
      this.shooters = [];
      this.nextShooter = performance.now() + rand(5000, 11000);
      // Recycled weather pools (fixed size, zero per-frame allocation)
      this.rain = [];
      for (var ri = 0; ri < 130; ri++) {
        this.rain.push({ x: Math.random() * this.w, y: Math.random() * this.h, v: rand(700, 1150), l: rand(12, 26) });
      }
      this.embers = [];
      for (var ei = 0; ei < 60; ei++) {
        this.embers.push({
          x: Math.random() * this.w, y: Math.random() * this.h,
          vy: rand(20, 70), sway: rand(10, 40), ph: rand(0, 6.28),
          r: rand(1, 3), fl: rand(2, 6)
        });
      }
    }

    start() {
      if (this.running || !this.ctx) return;
      this.running = true;
      this.last = performance.now();
      var loop = this.frame;
      this.raf = requestAnimationFrame(loop);
    }

    stop() {
      this.running = false;
      try { cancelAnimationFrame(this.raf); } catch (e) {}
    }

    renderStatic() {
      try {
        this.time = 1;
        this.draw(0.016);
      } catch (e) {}
    }

    frame(now) {
      if (!this.running) return;
      try {
        var dt = Math.min(0.05, (now - this.last) / 1000 || 0.016);
        this.last = now;
        this.time += dt;
        this.draw(dt);
      } catch (e) {}
      if (this.running) this.raf = requestAnimationFrame(this.frame);
    }

    draw(dt) {
      var ctx = this.ctx, w = this.w, h = this.h;
      var px = (this.mouseX - 0.5), py = (this.mouseY - 0.5);
      // Biome-tinted deep-space base (lerped, translucent over body gradient)
      var pc = this.pal.cur, pt = this.pal.tgt, kf = Math.min(1, dt * 0.9);
      pc[0] += (pt[0] - pc[0]) * kf;
      pc[1] += (pt[1] - pc[1]) * kf;
      pc[2] += (pt[2] - pc[2]) * kf;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(' + (pc[0] | 0) + ',' + (pc[1] | 0) + ',' + (pc[2] | 0) + ',0.55)';
      ctx.fillRect(0, 0, w, h);

      var i, s, ox, oy;
      // Nebulae
      for (i = 0; i < this.nebulae.length; i++) {
        var n = this.nebulae[i];
        var nx = (n.x + Math.sin(this.time * n.sp + n.ph) * n.dx) * w;
        var ny = n.y * h;
        var nr = n.r * Math.max(w, h);
        var g = ctx.createRadialGradient(nx, ny, 0, nx, ny, nr);
        g.addColorStop(0, 'rgba(' + n.hue + ',' + n.a + ')');
        g.addColorStop(1, 'rgba(' + n.hue + ',0)');
        ctx.fillStyle = g;
        ctx.fillRect(nx - nr, ny - nr, nr * 2, nr * 2);
      }

      // God rays (two slow rotating beams from the top)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.05 + 0.015 * Math.sin(this.time * 0.3);
      ctx.translate(w * (0.5 + px * 0.02), -h * 0.1);
      ctx.rotate(0.35 + Math.sin(this.time * 0.07) * 0.05);
      var rayGrad = ctx.createLinearGradient(0, 0, 0, h * 1.2);
      rayGrad.addColorStop(0, 'rgba(255,220,140,0.55)');
      rayGrad.addColorStop(1, 'rgba(255,220,140,0)');
      ctx.fillStyle = rayGrad;
      ctx.fillRect(-w * 0.06, 0, w * 0.12, h * 1.2);
      ctx.rotate(-0.7);
      ctx.fillRect(-w * 0.04, 0, w * 0.08, h * 1.2);
      ctx.restore();

      // Stars with parallax + twinkle
      for (i = 0; i < this.stars.length; i++) {
        s = this.stars[i];
        var par = 6 + s.depth * 22;
        ox = px * par * (s.depth + 0.3);
        oy = py * par * (s.depth + 0.3);
        var tw = 0.55 + 0.45 * Math.sin(this.time * s.tws + s.tw);
        var alpha = (0.25 + s.depth * 0.65) * tw;
        if (s.hue < 0.12) ctx.fillStyle = 'rgba(255,220,150,' + alpha.toFixed(3) + ')';
        else if (s.hue < 0.3) ctx.fillStyle = 'rgba(190,170,255,' + alpha.toFixed(3) + ')';
        else ctx.fillStyle = 'rgba(220,235,255,' + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(s.x - ox, s.y - oy, s.r, 0, 6.2832);
        ctx.fill();
      }

      // Rising golden dust with sway + mouse repel
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < this.dust.length; i++) {
        var d = this.dust[i];
        d.y -= d.vy * dt;
        d.ph += dt * d.sp;
        if (d.y < -12) { d.y = h + 10; d.x = Math.random() * w; }
        var dx = d.x + Math.sin(d.ph) * d.sway - px * 26;
        var dy = d.y - py * 18;
        var pulse = 0.7 + 0.3 * Math.sin(d.ph * 2);
        var dg = ctx.createRadialGradient(dx, dy, 0, dx, dy, d.r * 3);
        dg.addColorStop(0, this.dustRGB((d.a * pulse).toFixed(3)));
        dg.addColorStop(1, this.dustRGB('0'));
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.arc(dx, dy, d.r * 3, 0, 6.2832);
        ctx.fill();
      }
      ctx.restore();

      // Shooting stars + rare meteor showers
      var nowMs = performance.now();
      if (nowMs > this.nextShooter && !reducedMotion()) {
        if (Math.random() < 0.12) {
          // Shower: a volley across the sky
          for (var mi = 0; mi < 5; mi++) {
            this.shooters.push({
              x: rand(w * 0.1, w * 0.95), y: rand(h * 0.02, h * 0.3),
              vx: rand(-560, -340), vy: rand(150, 230), life: 1
            });
          }
          this.nextShooter = nowMs + rand(22000, 42000);
        } else {
          this.nextShooter = nowMs + rand(7000, 16000);
          this.shooters.push({
            x: rand(w * 0.15, w * 0.9), y: rand(h * 0.05, h * 0.35),
            vx: rand(-520, -320), vy: rand(140, 220), life: 1
          });
        }
      }
      for (i = this.shooters.length - 1; i >= 0; i--) {
        var sh = this.shooters[i];
        sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.life -= dt * 1.1;
        if (sh.life <= 0) { this.shooters.splice(i, 1); continue; }
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = 'rgba(255,240,200,' + (0.8 * sh.life).toFixed(3) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sh.x, sh.y);
        ctx.lineTo(sh.x - sh.vx * 0.18, sh.y - sh.vy * 0.18);
        ctx.stroke();
        ctx.restore();
      }

      // Click-burst physics: velocity + gravity + drag + fade
      if (this.bursts.length) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (var bi = this.bursts.length - 1; bi >= 0; bi--) {
          var bp = this.bursts[bi].parts;
          for (var pi = bp.length - 1; pi >= 0; pi--) {
            var m = bp[pi];
            m.vy += 320 * dt;            // gravity
            m.vx *= (1 - 1.6 * dt);      // drag
            m.vy *= (1 - 0.6 * dt);
            m.x += m.vx * dt;
            m.y += m.vy * dt;
            m.life -= m.decay * dt;
            if (m.life <= 0) { bp.splice(pi, 1); continue; }
            var ma = Math.max(0, Math.min(1, m.life));
            ctx.fillStyle = m.gold
              ? 'rgba(255,214,130,' + ma.toFixed(3) + ')'
              : 'rgba(190,170,255,' + ma.toFixed(3) + ')';
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.r * ma + 0.4, 0, 6.2832);
            ctx.fill();
          }
          if (!bp.length) this.bursts.splice(bi, 1);
        }
        ctx.restore();
      }

      // Weather crossfade + active-mode rendering
      var wth = this.weather;
      wth.level += (wth.target - wth.level) * Math.min(1, dt * 0.9);
      if (wth.level > 0.02 && wth.mode !== 'calm') {
        if (wth.mode === 'rain') {
          ctx.save();
          ctx.strokeStyle = 'rgba(170,200,255,0.4)';
          ctx.lineWidth = 1;
          ctx.globalAlpha = Math.min(1, wth.level) * 0.7;
          ctx.beginPath();
          for (var qi = 0; qi < this.rain.length; qi++) {
            var drop = this.rain[qi];
            drop.y += drop.v * dt;
            if (drop.y > h + 20) { drop.y = -20; drop.x = Math.random() * (w + 60) - 30; }
            ctx.moveTo(drop.x, drop.y);
            ctx.lineTo(drop.x - 3, drop.y + drop.l);
          }
          ctx.stroke();
          ctx.restore();
          // Distant lightning: rare full-sky flicker while it rains
          if (Math.random() < dt * 0.35) this.lightning = 1;
        } else if (wth.mode === 'embers') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          for (var ki = 0; ki < this.embers.length; ki++) {
            var em = this.embers[ki];
            em.y -= em.vy * dt * wth.level;
            em.ph += dt * em.fl;
            if (em.y < -12) { em.y = h + 10; em.x = Math.random() * w; }
            var flick = 0.5 + 0.5 * Math.sin(em.ph);
            ctx.fillStyle = 'rgba(255,' + Math.floor(120 + 80 * flick) + ',60,' + (0.55 * wth.level * flick).toFixed(3) + ')';
            ctx.beginPath();
            ctx.arc(em.x + Math.sin(em.ph * 0.7) * em.sway * 0.3, em.y, em.r, 0, 6.2832);
            ctx.fill();
          }
          ctx.restore();
        } else if (wth.mode === 'radiance') {
          // Radiance: brighter god-rays + slowly orbiting light orbs
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.10 * wth.level;
          ctx.translate(w * 0.5, -h * 0.1);
          var rg = ctx.createLinearGradient(0, 0, 0, h * 1.2);
          rg.addColorStop(0, 'rgba(255,236,180,0.9)');
          rg.addColorStop(1, 'rgba(255,236,180,0)');
          ctx.fillStyle = rg;
          ctx.fillRect(-w * 0.16, 0, w * 0.32, h * 1.2);
          ctx.restore();
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          for (var oi = 0; oi < 14; oi++) {
            var oa = this.time * 0.25 + (oi / 14) * 6.2832;
            var orr = Math.min(w, h) * (0.2 + 0.08 * Math.sin(this.time * 0.4 + oi));
            var ox2 = w / 2 + Math.cos(oa) * orr * 1.4;
            var oy2 = h * 0.42 + Math.sin(oa) * orr * 0.7;
            ctx.fillStyle = 'rgba(255,230,160,' + (0.28 * wth.level).toFixed(3) + ')';
            ctx.beginPath();
            ctx.arc(ox2, oy2, 3 + (oi % 3), 0, 6.2832);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      // Lightning decay + flash (any mode, only ever charged in rain)
      if (this.lightning > 0.01) {
        ctx.fillStyle = 'rgba(220,230,255,' + (this.lightning * 0.22).toFixed(3) + ')';
        ctx.fillRect(0, 0, w, h);
        this.lightning *= Math.max(0, 1 - dt * 6);
      }

      // Vignette
      var vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(0,0,0,0.42)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
    }
  }

  function boot() {
    try {
      var cosmos = new DivineCosmos();
      window.divineCosmos = cosmos;
      // Delay slightly so the game shell paints first (fast FCP, no layout shift)
      setTimeout(function () { try { cosmos.init(); } catch (e) {} }, 350);
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
