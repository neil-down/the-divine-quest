// Animated scene art: a live backdrop per chapter, drawn procedurally.
//
// Thirty chapters of "text on a gradient" was the single largest visual gap.
// This gives every chapter its own composition - parallax silhouettes,
// atmospheric particles, and light - so the campaign reads as a world rather
// than a page. Zero files, zero network, no licensing: it is all canvas maths,
// which is also why it runs offline and in the service worker.
//
//   window.tdqScene.mount(theme, seedText)  - draw/enter a scene
//   window.tdqScene.stop()
//
// Deterministic: the same theme + text always produces the same composition,
// so a shared card or a replay looks identical. Reduced-motion draws one
// static frame instead of animating.
window.tdqScene = (function () {
  var cv = null, ctx = null, raf = 0, t0 = 0;
  var theme = null, parts = [], layers = [], seed = 1;
  var W = 1280, H = 720;
  // Prerendered static plates: sky+light (bgCv), one plate per parallax layer,
  // and a vignette. Silhouette painters consume the seeded RNG, so drawing
  // them once at mount (a) keeps the composition deterministic and stable
  // instead of re-rolling every frame, and (b) makes richer detail free.
  var bgCv = null, layerCvs = [], vigCv = null;

  // Compositions. Each is a set of parallax layers (far to near) built from
  // simple silhouettes, plus a particle kind. Silhouettes are described, not
  // drawn, so adding a landscape never means adding an image.
  var SETS = {
    wilderness: { sky: ['#1b1440', '#3a2a5e', '#6b4a7a'], sun: 0.2, far: 'ridge', mid: 'hill', near: 'tree', parts: 'leaf', count: 26, tint: 'rgba(255,235,190,0.5)' },
    garden:     { sky: ['#0e2436', '#2b5a56', '#6b9a72'], sun: 0.75, far: 'ridge', mid: 'hill', near: 'bush', parts: 'petal', count: 22, tint: 'rgba(255,245,200,0.55)' },
    interior:   { sky: ['#1a1026', '#2d1c3d', '#4a2f52'], sun: 0.5, far: 'arch', mid: 'colonnade', near: 'table', parts: 'dust', count: 40, tint: 'rgba(255,214,140,0.42)' },
    city:       { sky: ['#12172e', '#2b3352', '#5a5273'], sun: 0.35, far: 'roof', mid: 'tower', near: 'stall', parts: 'dust', count: 34, tint: 'rgba(255,200,150,0.4)' },
    temple:     { sky: ['#241645', '#4a2d63', '#7a5a8a'], sun: 0.85, far: 'mountain', mid: 'pillar', near: 'altar', parts: 'dust', count: 30, tint: 'rgba(255,225,160,0.6)' },
    battle:     { sky: ['#2a0f12', '#5a1f22', '#8a3a2a'], sun: 0.15, far: 'ridge', mid: 'banner', near: 'spear', parts: 'ember', count: 46, tint: 'rgba(255,120,80,0.45)' },
    water:      { sky: ['#0a1f33', '#1d4a5e', '#4a8a86'], sun: 0.55, far: 'ridge', mid: 'wave', near: 'reed', parts: 'spark', count: 28, tint: 'rgba(180,235,255,0.5)' },
    night:      { sky: ['#05060f', '#131a33', '#26304f'], sun: 0.9, far: 'mountain', mid: 'hill', near: 'tree', parts: 'star', count: 70, tint: 'rgba(200,215,255,0.35)' },
    light:      { sky: ['#2b2350', '#6a5a8e', '#d8c7a8'], sun: 0.6, far: 'arch', mid: 'pillar', near: 'floor', parts: 'dust', count: 55, tint: 'rgba(255,240,205,0.75)' }
  };

  // theme -> composition pool
  var THEMES = {
    'grace': 'wilderness', 'prayer': 'garden', 'scripture': 'interior', 'evangelism': 'city',
    'glory': 'light', 'worship': 'temple', 'sanctification': 'garden', 'living-water': 'water',
    'pentecost': 'light', 'faith-in-darkness': 'night', 'spiritual-warfare': 'battle', 'hope': 'light',
    'communion': 'interior', 'eschatology': 'temple', 'reformation': 'interior', 'church-history': 'city',
    'perseverance': 'battle', 'discipleship': 'garden', 'justification': 'light', 'assurance': 'water',
    'comfort': 'night', 'mission': 'city', 'ecclesiology': 'temple', 'trials': 'battle',
    'transformation': 'light', 'consummation': 'temple', 'refuge': 'wilderness', 'resurrection': 'light'
  };

  function hash(s) { var h = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; } return h >>> 0; }
  function rnd() { seed ^= seed << 13; seed >>>= 0; seed ^= seed >> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296; }

  function set(key) {
    var n = THEMES[key] || 'wilderness';
    var s = SETS[n];
    theme = { name: n, set: s };
    layers = [
      { kind: s.far, depth: 0.22, h: 0.42, alpha: 0.5 },
      { kind: s.mid, depth: 0.5, h: 0.3, alpha: 0.75 },
      { kind: s.near, depth: 0.95, h: 0.24, alpha: 1 }
    ];
    parts = [];
    var n2 = s.count;
    for (var i = 0; i < n2; i++) {
      parts.push({
        x: rnd() * W, y: rnd() * H,
        r: 0.6 + rnd() * 2.2,
        sp: 6 + rnd() * 30,
        ph: rnd() * 6.28,
        drift: (rnd() - 0.5) * 14,
        a: 0.25 + rnd() * 0.6
      });
    }
    buildStatic();
  }

  function plate() {
    try {
      var c = document.createElement('canvas');
      c.width = W; c.height = H;
      var g = c.getContext('2d');
      return g ? { cv: c, g: g } : null;
    } catch (e) { return null; }
  }

  // Static plates: sky + celestial disc + god rays, one plate per layer, and
  // a vignette. Runs once per mount, right after the seeded RNG builds the
  // composition - so the art is stable (no per-frame re-roll) and cheap.
  function buildStatic() {
    bgCv = null; layerCvs = []; vigCv = null;
    try {
      var s = theme.set;

      var bg = plate();
      if (bg) {
        var g = bg.g;
        var grd = g.createLinearGradient(0, 0, 0, H);
        grd.addColorStop(0, s.sky[0]); grd.addColorStop(0.55, s.sky[1]); grd.addColorStop(1, s.sky[2]);
        g.fillStyle = grd; g.fillRect(0, 0, W, H);

        // celestial disc (sun or moon) with a breathing halo - small and high
        // in the sky band, clear of the chapter header; the canvas renders at
        // a non-uniform scale (1280x720 into a taller box), so keep the disc
        // dainty or it stretches into an egg over the title
        var sx = s.sun * W, sy = H * 0.1;
        var isNight = s.parts === 'star';
        var discR = isNight ? 16 : 22;
        var halo = g.createRadialGradient(sx, sy, discR * 0.5, sx, sy, discR * 6);
        halo.addColorStop(0, s.tint); halo.addColorStop(1, 'rgba(0,0,0,0)');
        g.globalAlpha = 0.38; g.fillStyle = halo;
        g.beginPath(); g.arc(sx, sy, discR * 6, 0, 6.2832); g.fill();
        g.globalAlpha = 1;
        g.fillStyle = isNight ? 'rgba(244,241,224,0.97)' : 'rgba(255,247,226,0.97)';
        g.beginPath(); g.arc(sx, sy, discR, 0, 6.2832); g.fill();
        if (isNight) { // crescent bite
          g.globalCompositeOperation = 'destination-out';
          g.beginPath(); g.arc(sx + discR * 0.42, sy - discR * 0.18, discR * 0.86, 0, 6.2832); g.fill();
          g.globalCompositeOperation = 'source-over';
        }

        // god rays fanning down from the disc - wide and faint so they read
        // as atmospheric light, not a spotlight column behind the title
        g.save();
        for (var ri = -1; ri <= 1; ri++) {
          var a = Math.PI / 2 + ri * 0.5;
          var len = H * 1.3, half = ri === 0 ? 0.13 : 0.08;
          g.globalAlpha = ri === 0 ? 0.13 : 0.09;
          var ray = g.createLinearGradient(sx, sy, sx + Math.cos(a) * len, sy + Math.sin(a) * len);
          ray.addColorStop(0, s.tint);
          ray.addColorStop(0.35, s.tint);
          ray.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = ray;
          g.beginPath(); g.moveTo(sx, sy);
          g.lineTo(sx + Math.cos(a - half) * len, sy + Math.sin(a - half) * len);
          g.lineTo(sx + Math.cos(a + half) * len, sy + Math.sin(a + half) * len);
          g.closePath(); g.fill();
        }
        g.restore();
        bgCv = bg.cv;
      }

      // one plate per parallax layer (painters consume the seeded RNG here)
      for (var li = 0; li < layers.length; li++) {
        var L = layers[li];
        var pl = plate();
        if (!pl) { layerCvs.push(null); continue; }
        (PAINT[L.kind] || PAINT.ridge)(pl.g, L);
        pl.g.globalAlpha = 1;
        layerCvs.push(pl.cv);
      }

      // vignette plate: cinematic corner falloff over everything
      var vg = plate();
      if (vg) {
        var v = vg.g;
        var rg = v.createRadialGradient(W / 2, H * 0.46, H * 0.32, W / 2, H * 0.5, H * 1.05);
        rg.addColorStop(0, 'rgba(0,0,0,0)');
        rg.addColorStop(0.62, 'rgba(4,3,10,0.14)');
        rg.addColorStop(1, 'rgba(3,2,8,0.62)');
        v.fillStyle = rg; v.fillRect(0, 0, W, H);
        vigCv = vg.cv;
      }
    } catch (e) { bgCv = null; layerCvs = []; vigCv = null; }
  }

  // ---- silhouette painters (all procedural) ----
  function ridge(g, y, h, amp, step, alpha) {
    g.globalAlpha = alpha; g.fillStyle = '#000';
    g.beginPath(); g.moveTo(0, H);
    for (var x = 0; x <= W; x += step) {
      var n = Math.sin(x * 0.004) * 0.6 + Math.sin(x * 0.011 + 1.7) * 0.4;
      g.lineTo(x, y + n * amp);
    }
    g.lineTo(W, H); g.closePath(); g.fill();
  }
  function hill(g, y, h, amp, step, alpha) {
    g.globalAlpha = alpha; g.fillStyle = '#05030c';
    g.beginPath(); g.moveTo(0, H);
    for (var x = 0; x <= W; x += step) {
      g.lineTo(x, y + Math.sin(x * 0.003 + 2) * amp * 1.4);
    }
    g.lineTo(W, H); g.closePath(); g.fill();
  }
  function mountain(g, y, amp, alpha) {
    g.globalAlpha = alpha; g.fillStyle = '#05030c';
    g.beginPath(); g.moveTo(0, H);
    var peaks = 5;
    for (var i = 0; i <= peaks; i++) {
      var px = (i / peaks) * W;
      g.lineTo(px - W / (peaks * 2), y + amp * (0.4 + 0.6 * Math.abs(Math.sin(i * 2.3))));
      g.lineTo(px, y - amp * 0.2);
    }
    g.lineTo(W, H); g.closePath(); g.fill();
  }
  function tree(g, baseY, scale, alpha) {
    g.globalAlpha = alpha; g.fillStyle = '#040209';
    var n = 7;
    for (var i = 0; i < n; i++) {
      var x = (i + 0.5) / n * W + (rnd() - 0.5) * 60;
      var h = (40 + rnd() * 52) * scale;
      var w = (11 + rnd() * 7) * scale;
      g.fillRect(x - 1.6 * scale, baseY - h * 0.16, 3.2 * scale, h * 0.18);
      // three stacked branch tiers (widest at the base) - a layered pine
      // silhouette instead of a single flat diamond
      for (var k = 0; k < 3; k++) {
        var ty = baseY - h * (0.12 + k * 0.24);
        var tw = w * (1 - k * 0.26);
        var th = h * 0.42;
        g.beginPath();
        g.moveTo(x - tw, ty);
        g.lineTo(x - tw * 0.35, ty - th * 0.5);
        g.lineTo(x, ty - th);
        g.lineTo(x + tw * 0.35, ty - th * 0.5);
        g.lineTo(x + tw, ty);
        g.closePath(); g.fill();
      }
    }
  }
  function bush(g, baseY, scale, alpha) {
    g.globalAlpha = alpha; g.fillStyle = '#04020a';
    for (var i = 0; i < 16; i++) {
      var x = rnd() * W, r = (10 + rnd() * 22) * scale;
      g.beginPath(); g.arc(x, baseY - r * 0.3, r, 0, 6.2832); g.fill();
    }
  }
  function reed(g, baseY, scale, alpha) {
    g.globalAlpha = alpha; g.strokeStyle = '#04020a'; g.lineWidth = 2 * scale;
    for (var i = 0; i < 40; i++) {
      var x = rnd() * W, h = (28 + rnd() * 40) * scale;
      g.beginPath(); g.moveTo(x, baseY);
      g.quadraticCurveTo(x + 6, baseY - h * 0.6, x + 2, baseY - h);
      g.stroke();
    }
  }
  function arch(g, y, h, alpha) {
    g.globalAlpha = alpha; g.fillStyle = '#06040f';
    for (var i = 0; i < 4; i++) {
      var x = (i + 0.5) / 4 * W, w = W / 9, top = y - h;
      g.beginPath();
      g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, top + w / 2);
      g.arc(x, top + w / 2, w / 2, Math.PI, 0);
      g.lineTo(x + w / 2, y); g.closePath(); g.fill();
    }
  }
  function colonnade(g, y, h, alpha) {
    g.globalAlpha = alpha; g.fillStyle = '#07050f';
    for (var i = 0; i < 9; i++) {
      var x = i / 8 * W, w = 16;
      g.fillRect(x - w / 2, y - h, w, h);
    }
    g.fillRect(0, y - h - 14, W, 14);
  }
  function pillar(g, y, h, alpha) {
    g.globalAlpha = alpha; g.fillStyle = '#07050f';
    for (var i = 0; i < 6; i++) {
      var x = (i + 0.5) / 6 * W, w = 26;
      g.fillRect(x - w / 2, y - h, w, h);
      g.fillRect(x - w * 0.8, y - h - 10, w * 1.6, 12);
    }
  }
  function roof(g, y, h, alpha) {
    g.globalAlpha = alpha; g.fillStyle = '#06040e';
    for (var i = 0; i < 12; i++) {
      var x = i / 11 * W, w = 60 + (hash(String(i)) % 40);
      g.fillRect(x - w / 2, y - h * (0.6 + (i % 3) * 0.2), w, h);
    }
  }
  function tower(g, y, h, alpha) {
    g.globalAlpha = alpha; g.fillStyle = '#06040e';
    for (var i = 0; i < 7; i++) {
      var x = (i + 0.5) / 7 * W + (rnd() - 0.5) * 40, w = 34 + rnd() * 30;
      g.fillRect(x - w / 2, y - h * (0.7 + rnd() * 0.5), w, h * 1.4);
    }
  }
  function banner(g, y, h, alpha) {
    g.globalAlpha = alpha; g.fillStyle = '#0a0407';
    for (var i = 0; i < 8; i++) {
      var x = (i + 0.5) / 8 * W, w = 12, top = y - h;
      g.fillRect(x - w / 2, top, w, h * 0.7);
      g.beginPath(); g.moveTo(x - w / 2, top + h * 0.7);
      g.lineTo(x, top + h * 0.95); g.lineTo(x + w / 2, top + h * 0.7);
      g.closePath(); g.fill();
    }
  }
  function spear(g, y, h, alpha) {
    g.globalAlpha = alpha; g.strokeStyle = '#0b0406'; g.lineWidth = 3;
    for (var i = 0; i < 22; i++) {
      var x = rnd() * W, hh = (30 + rnd() * 40) * (h / 40);
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 8, y - hh); g.stroke();
      g.beginPath(); g.moveTo(x + (rnd() - 0.5) * 8, y - hh);
      g.lineTo(x + (rnd() - 0.5) * 4, y - hh - 12); g.stroke();
    }
  }
  function stall(g, y, h, alpha) {
    g.globalAlpha = alpha; g.fillStyle = '#06040e';
    for (var i = 0; i < 10; i++) {
      var x = (i + 0.5) / 10 * W, w = 70, top = y - h;
      g.fillRect(x - w / 2, top + 20, w, h - 20);
      g.fillRect(x - w / 2 - 8, top, w + 16, 16);
      g.fillStyle = '#0d0812'; g.fillRect(x - w / 2 + 8, top + 34, w - 16, 10); g.fillStyle = '#06040e';
    }
  }
  function table(g, y, h, alpha) {
    g.globalAlpha = alpha; g.fillStyle = '#07050f';
    g.fillRect(W * 0.3, y - h * 0.6, W * 0.4, 18);
    g.fillRect(W * 0.34, y - h * 0.6 + 18, 14, h * 0.6);
    g.fillRect(W * 0.62, y - h * 0.6 + 18, 14, h * 0.6);
  }
  function altar(g, y, h, alpha) {
    g.globalAlpha = alpha; g.fillStyle = '#08050f';
    g.fillRect(W * 0.42, y - h, W * 0.16, h);
    g.fillRect(W * 0.38, y - h - 16, W * 0.24, 16);
  }
  function floor(g, y, alpha) {
    g.globalAlpha = alpha; g.fillStyle = '#08050f';
    g.fillRect(0, y, W, H - y);
  }
  function wave(g, y, amp, alpha) {
    g.globalAlpha = alpha; g.fillStyle = '#060a18';
    g.beginPath(); g.moveTo(0, H);
    for (var x = 0; x <= W; x += 8) g.lineTo(x, y + Math.sin(x * 0.006) * amp);
    g.lineTo(W, H); g.closePath(); g.fill();
  }

  var PAINT = {
    ridge: function (g, L) { ridge(g, H * 0.62, L.h, 46 * L.depth + 14, 26, L.alpha * 0.9); },
    hill: function (g, L) { hill(g, H * 0.68, L.h, 26 * L.depth + 10, 18, L.alpha); },
    mountain: function (g, L) { mountain(g, H * 0.66, 70 * L.depth + 24, L.alpha); },
    tree: function (g, L) { tree(g, H * 0.78, 0.7 + L.depth, L.alpha); },
    bush: function (g, L) { bush(g, H * 0.8, 0.6 + L.depth * 0.8, L.alpha); },
    reed: function (g, L) { reed(g, H * 0.82, 0.7 + L.depth, L.alpha); },
    arch: function (g, L) { arch(g, H * 0.74, 120 * L.depth + 60, L.alpha * 0.9); },
    colonnade: function (g, L) { colonnade(g, H * 0.8, 150 * L.depth + 70, L.alpha); },
    pillar: function (g, L) { pillar(g, H * 0.82, 190 * L.depth + 90, L.alpha); },
    roof: function (g, L) { roof(g, H * 0.76, 90 * L.depth + 40, L.alpha); },
    tower: function (g, L) { tower(g, H * 0.8, 140 * L.depth + 60, L.alpha); },
    banner: function (g, L) { banner(g, H * 0.8, 90 * L.depth + 44, L.alpha); },
    spear: function (g, L) { spear(g, H * 0.84, 70 * L.depth + 30, L.alpha); },
    stall: function (g, L) { stall(g, H * 0.82, 80 * L.depth + 34, L.alpha); },
    table: function (g, L) { table(g, H * 0.84, 110 * L.depth + 50, L.alpha); },
    altar: function (g, L) { altar(g, H * 0.86, 130 * L.depth + 60, L.alpha); },
    floor: function (g, L) { floor(g, H * 0.86, L.alpha); },
    wave: function (g, L) { wave(g, H * 0.74, 10 + 8 * L.depth, L.alpha); }
  };

  function particles(dt, t) {
    var s = theme.set;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.y += p.sp * dt * (s.parts === 'star' ? 0.15 : 1);
      p.x += p.drift * dt + Math.sin(t * 0.6 + p.ph) * 6 * dt;
      if (p.y > H + 6) { p.y = -6; p.x = rnd() * W; }
      if (p.x > W + 8) p.x = -8; if (p.x < -8) p.x = W + 8;
      var g = ctx;
      g.globalAlpha = p.a;
      if (s.parts === 'star') {
        g.fillStyle = '#ffeec2';
        var tw = 0.55 + 0.45 * Math.sin(t * 2.2 + p.ph);
        g.beginPath(); g.arc(p.x, p.y, p.r * tw, 0, 6.2832); g.fill();
      } else if (s.parts === 'petal') {
        g.fillStyle = 'rgba(255,225,235,0.95)';
        g.save(); g.translate(p.x, p.y); g.rotate(t * 0.8 + p.ph);
        g.beginPath(); g.ellipse(0, 0, p.r * 2.2, p.r, 0, 0, 6.2832); g.fill(); g.restore();
      } else if (s.parts === 'ember') {
        g.fillStyle = 'rgba(255,150,90,0.95)';
        g.beginPath(); g.arc(p.x, p.y, p.r * 0.8, 0, 6.2832); g.fill();
      } else if (s.parts === 'spark' || s.parts === 'dust') {
        g.fillStyle = s.tint;
        g.beginPath(); g.arc(p.x, p.y, p.r * (s.parts === 'dust' ? 0.7 : 1), 0, 6.2832); g.fill();
      } else { // leaf / fallback
        g.fillStyle = 'rgba(240,220,170,0.85)';
        g.save(); g.translate(p.x, p.y); g.rotate(t + p.ph);
        g.beginPath(); g.ellipse(0, 0, p.r * 2.4, p.r * 0.8, 0, 0, 6.2832); g.fill(); g.restore();
      }
      g.globalAlpha = 1;
    }
  }

  // Luminous haze band across the horizon (aerial depth between plates).
  function fogBand(g, s) {
    g.save();
    g.globalAlpha = 0.32;
    var fg = g.createLinearGradient(0, H * 0.5, 0, H * 0.95);
    fg.addColorStop(0, 'rgba(0,0,0,0)');
    fg.addColorStop(0.5, s.tint);
    fg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = fg;
    g.fillRect(0, H * 0.5, W, H * 0.45);
    g.restore();
  }

  function draw(dt) {
    // jsdom has no canvas 2d context at all, so every draw path must be able
    // to no-op rather than assuming createLinearGradient exists.
    if (!ctx) return;
    var s = theme.set, g = ctx;
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';

    if (bgCv) {
      g.drawImage(bgCv, 0, 0);
    } else {
      // fallback: inline sky + halo if plates could not be built
      var grd = g.createLinearGradient(0, 0, 0, H);
      grd.addColorStop(0, s.sky[0]); grd.addColorStop(0.55, s.sky[1]); grd.addColorStop(1, s.sky[2]);
      g.fillStyle = grd; g.fillRect(0, 0, W, H);
      var sx = s.sun * W, sy = H * 0.24;
      var halo = g.createRadialGradient(sx, sy, 6, sx, sy, 260);
      halo.addColorStop(0, s.tint); halo.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalAlpha = 0.55; g.fillStyle = halo;
      g.beginPath(); g.arc(sx, sy, 260, 0, 6.2832); g.fill(); g.globalAlpha = 1;
    }

    var t = (performance.now() - t0) / 1000;
    // parallax: nearer plates shift more; fog sits over the far plate
    for (var i = 0; i < layers.length; i++) {
      var L = layers[i], pl = layerCvs[i];
      if (!pl) continue;
      var ox = Math.sin(t * 0.05 * L.depth) * 10 * L.depth;
      g.save(); g.translate(ox, 0);
      g.drawImage(pl, 0, 0);
      g.restore();
      if (i === 0) fogBand(g, s);
    }
    particles(dt, t);
    if (vigCv) g.drawImage(vigCv, 0, 0);
  }

  function ensure() {
    if (cv) return true;
    try {
      var host = document.getElementById('story-text');
      if (!host) return false;
      var parent = host.parentElement;
      if (!parent) return false;
      cv = document.createElement('canvas');
      cv.id = 'tdq-scene-art';
      cv.width = W; cv.height = H;
      cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;opacity:.92';
      if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
      parent.insertBefore(cv, parent.firstChild);
      ctx = cv.getContext('2d');
      return !!ctx;
    } catch (e) { return false; }
  }

  function reduced() {
    try {
      if (document.body && document.body.classList.contains('reduced-motion')) return true;
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)')).matches;
    } catch (e) { return false; }
  }

  function loop(t) {
    if (!cv || !ctx) return;
    var dt = Math.min(0.05, (t - (loop.last || t)) / 1000);
    loop.last = t;
    draw(dt);
    raf = requestAnimationFrame(loop);
  }

  function mount(themeKey, seedText) {
    if (!ensure()) return null;
    seed = hash(seedText || themeKey) || 1;
    set(themeKey || 'grace');
    // re-seed the silhouette RNG so the composition is stable per scene
    seed = hash((seedText || '') + (themeKey || '')) || 1;
    set(themeKey || 'grace');
    t0 = performance.now();
    if (reduced()) { draw(0); return theme; }
    if (raf) cancelAnimationFrame(raf);
    loop.last = t0;
    raf = requestAnimationFrame(loop);
    return theme;
  }

  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }

  return {
    mount: mount,
    stop: stop,
    themeName: function () { return theme ? theme.name : null; },
    setNames: function () { return Object.keys(SETS); },
    themeCount: function () { return Object.keys(THEMES).length; },
    _themeKeys: function () { return Object.keys(THEMES); }
  };
})();