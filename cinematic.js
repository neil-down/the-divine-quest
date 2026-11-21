/**
 * Cinematic Engine — AAA presentation layer for The Divine Quest.
 *
 * - Chapter title cinematics + letterbox bars on chapter change
 * - Staggered choice-button entrance (CSS only, never disables buttons)
 * - Story-container reveal re-trigger (CSS only, textContent untouched so
 *   smoke tests and screen readers always see the full text immediately)
 * - Animated stat count-up that always settles on the exact value
 * - Journey progress bar (chapter X / total)
 * - Loading-veil fade
 *
 * Everything is event-driven, null-safe, and reduced-motion aware.
 */
(function () {
  'use strict';

  function reducedMotion() {
    try {
      if (document.body && document.body.classList.contains('reduced-motion')) return true;
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { return false; }
  }

  function el(id) { try { return document.getElementById(id); } catch (e) { return null; } }

  class CinematicEngine {
    constructor() {
      this.tweens = {};
      this.journeyBar = null;
      this.journeyLabel = null;
      this.cineTimer = 0;
      this.boxTimer = 0;
      this.onChapter = this.onChapter.bind(this);
      this.onStats = this.onStats.bind(this);
    }

    init() {
      try {
        this.injectJourneyBar();
        this.dismissLoader();
        this.primeNgPlus();
        document.addEventListener('chapterChanged', this.onChapter);
        document.addEventListener('statsChanged', this.onStats);
        document.addEventListener('questEnded', () => this.offerNgPlus());
        // Every battle won pays +1 grace (progression-system) — announce it
        // once the victory banner has had its moment.
        document.addEventListener('battleVictory', () => {
          setTimeout(() => {
            try { this.announce('<span class="tdq-gain-up">+1 ✨ Grace</span>'); } catch (e) {}
          }, 3200);
        });
        // Crownfall cutscene: letterbox + heaven-flash + sky-burst.
        document.addEventListener('crownfall', () => {
          try {
            this.letterbox();
            if (window.visualEffects && typeof window.visualEffects.screenFlashEffect === 'function') {
              try { window.visualEffects.screenFlashEffect('gold'); } catch (e) {}
            }
            if (window.divineCosmos && typeof window.divineCosmos.screenBurst === 'function') {
              try { window.divineCosmos.screenBurst(); } catch (e) {}
            }
          } catch (e) {}
        });
        // Parchment shortcuts: J journeys, H honors (never inside inputs)
        document.addEventListener('keydown', (e) => {
          try {
            if (e.key !== 'j' && e.key !== 'J' && e.key !== 'h' && e.key !== 'H') return;
            var tag = (document.activeElement && document.activeElement.tagName) || '';
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
            if (document.getElementById('tdq-modal')) { this.closeModal(); return; }
            if (e.key === 'j' || e.key === 'J') this.openJourney();
            else this.openAchievements();
          } catch (err) {}
        });
        // Click / tap the story to finish the narration instantly
        document.addEventListener('click', (e) => {
          try {
            var story = e.target && e.target.closest ? e.target.closest('#story-container') : null;
            if (story) {
              var text = el('story-text');
              if (text) text.classList.add('tdq-words-done');
            }
            // Choice select blip
            var choice = e.target && e.target.closest ? e.target.closest('.choice-button') : null;
            if (choice && window.divineAudio && typeof window.divineAudio.play === 'function') {
              try { window.divineAudio.play('select'); } catch (err) {}
            }
          } catch (err) {}
        });
        // Reveal the opening scene once the game boots. The game fires its
        // first chapterChanged before we subscribe, so prime state here —
        // including the stat baseline so the first reward already toasts.
        setTimeout(() => {
          try {
            var cur = (window.game && typeof window.game.currentChapter === 'number')
              ? window.game.currentChapter : 0;
            this.updateJourney(cur, this.chapterTotal());
            this.renderSigil(cur);
            this.applyMood(cur);
            if (window.game && window.game.playerStats) {
              var s = window.game.playerStats;
              this._lastStats = { faith: s.faith, wisdom: s.wisdom, compassion: s.compassion };
            }
          } catch (e) {}
          this.revealScene(false);
        }, 600);
        // Puzzle module boots on a later timer — retry the hook briefly.
        var tries = 0;
        var pt = setInterval(() => {
          try { this.hookPuzzles(); } catch (e) {}
          try { this.hookProgression(); } catch (e) {}
          if (this._puzzleHooked && this._progHooked || ++tries > 30) clearInterval(pt);
        }, 400);
      } catch (e) {}
    }

    injectJourneyBar() {
      try {
        if (el('tdq-journey')) return;
        var bar = document.createElement('div');
        bar.id = 'tdq-journey';
        bar.setAttribute('aria-hidden', 'true');
        bar.innerHTML = '<div id="tdq-journey-fill"></div>';
        document.body.appendChild(bar);
        this.journeyBar = el('tdq-journey-fill');
      } catch (e) {}
    }

    updateJourney(chapter, total) {
      try {
        if (!this.journeyBar) this.journeyBar = el('tdq-journey-fill');
        if (!this.journeyBar || !total) return;
        var pct = Math.max(2, Math.min(100, ((chapter + 1) / total) * 100));
        this.journeyBar.style.width = pct.toFixed(1) + '%';
      } catch (e) {}
    }

    dismissLoader() {
      try {
        var loader = el('tdq-loader');
        if (!loader) return;
        var remove = () => { try { loader.remove(); } catch (e) {} };
        loader.classList.add('tdq-loader-hide');
        setTimeout(remove, 700);
        // Hard fallback: never trap the player behind the veil
        setTimeout(remove, 4000);
      } catch (e) {}
    }

    chapterTitle(index) {
      try {
        if (window.game && window.game.storyChapters && window.game.storyChapters[index]) {
          return window.game.storyChapters[index].title || ('Chapter ' + (index + 1));
        }
      } catch (e) {}
      return 'Chapter ' + (index + 1);
    }

    chapterTotal() {
      try {
        if (window.game && window.game.storyChapters) return window.game.storyChapters.length;
      } catch (e) {}
      return 30;
    }

    onChapter(e) {
      try {
        var d = (e && e.detail) || {};
        var chapter = typeof d.chapter === 'number' ? d.chapter : (window.game ? window.game.currentChapter : 0);
        this.updateJourney(chapter, this.chapterTotal());
        this.renderSigil(chapter);
        this.revealScene(true);
        this.applyMood(chapter);
        this.announceDiscovery(chapter);
        if (!reducedMotion()) {
          this.letterbox();
          this.cinematicTitle(this.chapterTitle(chapter), chapter);
        }
        if (window.divineAudio && typeof window.divineAudio.play === 'function') {
          try { window.divineAudio.play('chapter'); } catch (err) {}
        }
      } catch (err) {}
    }

    /* Per-chapter ambient moods: the soundscape follows the story from
       still waters (contemplative) to heights (glorious) and back. */
    moodFor(chapter) {
      try {
        var t = (this.chapterTitle(chapter) || '').toLowerCase();
        if (/garden|well|prayer|upper|shepherd|stillness|meditation|valley|night/.test(t)) return 'still-waters';
        if (/glory|heaven|supper|resurrect|risen|triumph|victory|new|king|face/.test(t)) return 'heights';
      } catch (e) {}
      return 'tabernacle';
    }

    applyMood(chapter) {
      try {
        var mood = this.moodFor(chapter);
        var audio = window.divineAudio;
        if (!audio || this._mood === mood) return;
        this._mood = mood;
        audio.ambientTrack = mood;
        // If the soundscape is already live, crossfade into the new mood.
        if (audio.started && audio.ctx && audio.ambientEnabled && !audio.muted &&
            typeof audio._startAmbientTrack === 'function') {
          try { audio._startAmbientTrack(mood); } catch (e) {}
        }
      } catch (e) {}
    }

    /* Chapter sigil: a small sacred emblem above the title, keyed to theme.
       Decorative only (aria-hidden) — the h2 carries the real title. */
    sigilFor(chapter) {
      try {
        var t = (this.chapterTitle(chapter) || '').toLowerCase();
        if (/garden|prayer|well|water|shepherd|stillness|meditation/.test(t)) return '🙏';
        if (/librar|scripture|word|abraham|sola|reformation|fathers|scroll/.test(t)) return '📖';
        if (/village|mission|service|commission|compassion|sheep|body/.test(t)) return '🤲';
        if (/summit|mountain|glory|heights|transfig/.test(t)) return '⛰️';
        if (/upper|spirit|pentecost|wind|fire/.test(t)) return '🔥';
        if (/valley|doubt|night|shadow|trial|test/.test(t)) return '🌫️';
        if (/warfare|battle|armor|legion|war|stand/.test(t)) return '⚔️';
        if (/hope|resurrect|risen|easter|morning|dawn/.test(t)) return '🌟';
        if (/saints|communion|church|fellowship|body/.test(t)) return '👥';
        if (/heaven|earth|new|kingdom|supper|wedding|city/.test(t)) return '🌅';
        if (/cross|grace|faith|believe|trust/.test(t)) return '✝️';
        if (/persever|endur|finish|race|crown|prize/.test(t)) return '🏁';
      } catch (e) {}
      return '✨';
    }

    renderSigil(chapter) {
      try {
        var container = el('story-container');
        if (!container) return;
        var old = el('tdq-sigil');
        if (old) old.remove();
        var sigil = document.createElement('div');
        sigil.id = 'tdq-sigil';
        sigil.setAttribute('aria-hidden', 'true');
        var ring = document.createElement('div');
        ring.className = 'tdq-sigil-ring';
        ring.textContent = this.sigilFor(chapter);
        var cap = document.createElement('div');
        cap.className = 'tdq-sigil-cap';
        cap.textContent = 'Chapter ' + (chapter + 1);
        sigil.appendChild(ring);
        sigil.appendChild(cap);
        container.insertBefore(sigil, container.firstChild);
      } catch (e) {}
    }

    /* Word-by-word narration reveal. Splits #story-text paragraphs into
       word spans with staggered fade/blur — textContent is preserved
       exactly, so smoke probes and screen readers see the full text.
       Clicking the story skips to the finished state instantly. */
    wordReveal() {
      try {
        if (reducedMotion()) return;
        var text = el('story-text');
        if (!text || text.dataset.tdqWords === '1') return;
        var paras = text.querySelectorAll('p');
        var total = 0;
        paras.forEach((p) => { total += (p.textContent || '').split(/\s+/).length; });
        if (total > 260 || total === 0) return; // long scenes: keep paragraph fade
        var delay = 0;
        paras.forEach((p) => {
          var nodes = Array.prototype.slice.call(p.childNodes);
          nodes.forEach((node) => {
            if (node.nodeType !== 3) return;
            var frag = document.createDocumentFragment();
            (node.textContent || '').split(/(\s+)/).forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) {
                frag.appendChild(document.createTextNode(part));
              } else {
                var s = document.createElement('span');
                s.className = 'tdq-w';
                s.style.animationDelay = Math.min(delay, 1.8).toFixed(2) + 's';
                s.textContent = part;
                frag.appendChild(s);
                delay += 0.02;
              }
            });
            p.replaceChild(frag, node);
          });
        });
        text.dataset.tdqWords = '1';
        text.classList.remove('tdq-words-done');
      } catch (e) {}
    }

    revealScene(withChoices) {
      try {
        var story = el('story-container');
        if (story) {
          story.classList.remove('tdq-scene-in');
          void story.offsetWidth; // restart animation
          story.classList.add('tdq-scene-in');
        }
        var text = el('story-text');
        if (text) {
          text.dataset.tdqWords = '';
          var paras = text.querySelectorAll('p');
          paras.forEach((p, i) => {
            p.classList.remove('tdq-para-in');
            p.style.animationDelay = Math.min(i * 0.12, 0.5) + 's';
            void p.offsetWidth;
            p.classList.add('tdq-para-in');
          });
        }
        if (withChoices !== false) {
          var btns = document.querySelectorAll('#choices-container .choice-button');
          btns.forEach((b, i) => {
            b.classList.remove('tdq-choice-enter');
            b.style.animationDelay = Math.min(0.08 + i * 0.09, 0.6) + 's';
            void b.offsetWidth;
            b.classList.add('tdq-choice-enter');
          });
        }
        this.wordReveal();
        // Scripture panel glow re-trigger when a verse is shown
        try {
          var sc = el('scripture-container');
          if (sc && !sc.classList.contains('hidden')) {
            sc.classList.remove('tdq-scripture-in');
            void sc.offsetWidth;
            sc.classList.add('tdq-scripture-in');
          }
        } catch (e) {}
        // On small screens bring the new scene into view (nearest = no jump
        // when already visible; fixed overlays are unaffected).
        try {
          var story = el('story-container');
          if (story && window.innerWidth < 768 && typeof story.scrollIntoView === 'function') {
            story.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
          }
        } catch (e) {}
      } catch (e) {}
    }

    letterbox() {
      try {
        var top = el('tdq-bar-top'), bot = el('tdq-bar-bot');
        if (!top) {
          top = document.createElement('div'); top.id = 'tdq-bar-top'; document.body.appendChild(top);
          bot = document.createElement('div'); bot.id = 'tdq-bar-bot'; document.body.appendChild(bot);
        }
        top.classList.add('tdq-bar-show'); bot.classList.add('tdq-bar-show');
        clearTimeout(this.boxTimer);
        this.boxTimer = setTimeout(() => {
          try { top.classList.remove('tdq-bar-show'); bot.classList.remove('tdq-bar-show'); } catch (e) {}
        }, 1300);
      } catch (e) {}
    }

    cinematicTitle(title, chapter) {
      try {
        var old = el('tdq-cine');
        if (old) old.remove();
        clearTimeout(this.cineTimer);
        var cine = document.createElement('div');
        cine.id = 'tdq-cine';
        cine.setAttribute('aria-hidden', 'true');
        cine.innerHTML =
          '<div class="tdq-cine-veil"></div>' +
          '<div class="tdq-cine-window"><div class="tdq-cine-glass"></div><div class="tdq-cine-lead"></div><div class="tdq-cine-heart"><i class="fas fa-cross"></i></div></div>' +
          '<div class="tdq-cine-rule"></div>' +
          '<div class="tdq-cine-kicker">Chapter ' + (chapter + 1) + '</div>' +
          '<div class="tdq-cine-title cinzel"></div>' +
          '<div class="tdq-cine-foot"><span>&#10022;</span> THE WAY <span>&#10022;</span></div>';
        cine.querySelector('.tdq-cine-title').textContent = title;
        document.body.appendChild(cine);
        requestAnimationFrame(() => { try { cine.classList.add('tdq-cine-show'); } catch (e) {} });
        this.cineTimer = setTimeout(() => {
          try {
            cine.classList.remove('tdq-cine-show');
            setTimeout(() => { try { cine.remove(); } catch (e) {} }, 600);
          } catch (e) {}
        }, 2600);
      } catch (e) {}
    }

    /* ---------- Journey map & achievements gallery ---------- */

    ACHIEVEMENTS() {
      return [
        { id: 'Established in Grace', icon: '🌟', hint: 'Reach 80+ in Faith, Wisdom and Compassion (growth received, not earned)' },
        { id: 'True Believer', icon: '🙏', hint: 'Reach 90+ Faith' },
        { id: 'Divine Scholar', icon: '📖', hint: 'Reach 90+ Wisdom' },
        { id: 'Compassionate Heart', icon: '💚', hint: 'Reach 90+ Compassion' },
        { id: 'Gifts Abound', icon: '🎁', hint: 'Unlock 6 spiritual gifts' },
        { id: 'Abounding in Fruit', icon: '🍇', hint: 'Grow 7 fruits of the Spirit' },
        { id: 'Pilgrim of the Word', icon: '🗝️', hint: 'Unlock 5 memory verses' },
        { id: 'Spiritual Warrior', icon: '⚔️', hint: 'Win a spiritual battle' },
        { id: 'Act II: The Deeper Walk', icon: '🚶', hint: 'Reach chapter 16' },
        { id: 'Face to Face', icon: '👑', hint: 'Reach chapter 26' },
        { id: 'A Name Among the Faithful', icon: '🏅', hint: 'Reach faction standing 10' },
        { id: 'Pathfinder', icon: '🧭', hint: 'Walk 2 hidden variant paths' },
        { id: 'Giantslayer', icon: '🗡️', hint: 'Fell a boss in spiritual combat' },
        { id: 'Crownbreaker', icon: '👑', hint: 'Shatter the Hollow Crown (New Game+)' }
      ];
    }

    openModal(title, bodyHtml) {
      try {
        this.closeModal();
        var ov = document.createElement('div');
        ov.id = 'tdq-modal';
        ov.innerHTML = '<div class="tdq-modal-card" role="dialog" aria-modal="true" aria-label="' +
          String(title).replace(/"/g, '') + '">' +
          '<div class="tdq-modal-head"><span class="cinzel">' + title + '</span>' +
          '<button class="tdq-modal-x" aria-label="Close">✕</button></div>' +
          '<div class="tdq-modal-body">' + bodyHtml + '</div></div>';
        document.body.appendChild(ov);
        var close = () => this.closeModal();
        ov.addEventListener('click', (e) => {
          if (e.target === ov || (e.target.closest && e.target.closest('.tdq-modal-x'))) close();
        });
        if (!this._escWired) {
          this._escWired = true;
          document.addEventListener('keydown', (e) => { if (e.key === 'Escape') this.closeModal(); });
        }
      } catch (e) {}
    }

    closeModal() {
      try { var m = el('tdq-modal'); if (m) m.remove(); } catch (e) {}
    }

    visitedChapters() {
      var v = new Set();
      try {
        if (window.game) {
          (window.game.choices || []).forEach((c) => { if (typeof c.chapter === 'number') v.add(c.chapter); });
          if (typeof window.game.currentChapter === 'number') v.add(window.game.currentChapter);
        }
      } catch (e) {}
      return v;
    }

    openJourney() {
      try {
        var chapters = (window.game && window.game.storyChapters) || [];
        var visited = this.visitedChapters();
        var cur = window.game ? window.game.currentChapter : 0;
        // Fog of war: visited/current chapters are known; chapters reachable
        // from the current scene's choices are rumored; the rest are veiled.
var rumored = new Set();
        try {
          // Rumoured = chapters you could walk to from here. Scan the whole
          // current chapter, not just the active scene: multi-scene chapters
          // route with `nextScene` inside the chapter and `next` out of it, so
          // scene-only scanning found nothing.
          var chapter = window.game.storyChapters[cur] || { scenes: [] };
          var scan = [chapter.scenes[window.game.currentScene || 0]].concat(chapter.scenes);
          scan.forEach(function (scene) {
            if (!scene) return;
            (scene.choices || []).forEach(function (c) {
              if (typeof c.next === 'number' && c.next !== cur) rumored.add(c.next);
            });
          });
          if (chapter.verse && typeof cur === 'number') rumored.delete(cur);
        } catch (e) {}
var known = 0;
        // Illustrated map: chapters sit as waypoints along a winding road
        // instead of a flat grid. Same hooks (tdq-chip*, data-chapter,
        // data-locked) so travel, fog-of-war and existing probes still work.
        // Positions are percentages and the road SVG shares that same box, so
        // road and chips cannot drift apart at any container width.
        var COLS = 4;
        var rowsN = Math.max(1, Math.ceil(chapters.length / COLS));
        var CHIP_W = 21;   // % of map width — leaves gaps so the road shows through
        var CHIP_H = 11;   // % of map height
        var pos = function (i) {
          var row = Math.floor(i / COLS), col = i % COLS;
          var perRow = Math.min(COLS, chapters.length - row * COLS);
          var x = perRow > 1 ? (CHIP_W / 2 + (100 - CHIP_W) * (perRow === 1 ? 0 : col / (perRow - 1))) : 50;
          // Serpentine so the road reads as one continuous journey.
          if (row % 2 === 1) x = 100 - x;
          var y = CHIP_H / 2 + (100 - CHIP_H) * (rowsN === 1 ? 0 : row / (rowsN - 1));
          return { x: x, y: y };
        };
        var chips = chapters.map(function (ch, i) {
          var isCur = i === cur, isKnown = visited.has(i) || isCur, isRumor = !isKnown && rumored.has(i);
          if (isKnown || isRumor) known++;
          var cls = 'tdq-chip' + (isCur ? ' tdq-chip-cur' : isKnown ? ' tdq-chip-done' : isRumor ? ' tdq-chip-rumor' : ' tdq-chip-veiled');
          var label = (ch && ch.title) || ('Chapter ' + (i + 1));
          var shown = isKnown ? label : (isRumor ? label + ' (rumored)' : 'Unwalked lands');
          var locked = (!isKnown && !isRumor) ? ' data-locked="1"' : '';
          // Vendored Kenney CC0 star for the current chapter (img alongside
          // text so chip counts + "of N" probes are untouched; onerror hides).
          var curIcon = isCur ? '<img class="tdq-chip-icon" src="assets/vendor/icons/star.png" alt="" width="12" height="12" onerror="this.style.display=\'none\'">' : '';
          var p = pos(i);
          return '<div class="' + cls + '" data-chapter="' + i + '"' + locked +
            ' style="position:absolute;left:' + (p.x - CHIP_W / 2).toFixed(3) + '%;top:' + (p.y - CHIP_H / 2).toFixed(3) +
            '%;width:' + CHIP_W + '%;aspect-ratio:22/11"' +
            ' title="' + String(shown).replace(/"/g, '') + '">' +
            curIcon +
            '<span class="tdq-chip-num">' + ((isKnown || isRumor) ? (i + 1) : '🔒') + '</span>' +
            '<span class="tdq-chip-name tdq-chip-wrap">' + shown + '</span></div>';
        }).join('');
        // Road: one polyline through every waypoint, in the same percentage
        // space as the chips (viewBox 0 0 100 100 + preserveAspectRatio none).
        var pts = chapters.map(function (ch, i) {
          var p = pos(i);
          return p.x.toFixed(3) + ',' + p.y.toFixed(3);
        }).join(' ');
        var start = chapters.length ? pos(0) : { x: 50, y: 50 };
        var art = '<svg class="tdq-map-art" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" ' +
          'style="position:absolute;inset:0;width:100%;height:100%;z-index:0">' +
          '<polyline points="' + pts + '" fill="none" stroke="rgba(201,162,39,0.75)" stroke-width="2.5" ' +
          'stroke-dasharray="8 8" stroke-linejoin="round" vector-effect="non-scaling-stroke" ' +
          'style="mix-blend-mode:screen"/>' +
          '</svg>';
        var startTag = '<span class="tdq-map-start">Start</span>';
        this.openModal('🗺️ Journey Map',
          '<p class="tdq-modal-sub">' + visited.size + ' of ' + chapters.length + ' chapters walked (' + known + ' revealed) — select a revealed chapter to travel</p>' +
          '<div class="tdq-map" data-travel="1">' + art + startTag + chips + '</div>');
        // Travel only to revealed chapters; the veil holds elsewhere.
        try {
          var grid = document.querySelector('#tdq-modal [data-travel="1"]');
          if (grid) grid.addEventListener('click', (e) => {
            var chip = e.target && e.target.closest ? e.target.closest('[data-chapter]') : null;
            if (!chip || chip.hasAttribute('data-locked') || !window.game) return;
            var idx = parseInt(chip.getAttribute('data-chapter'), 10);
            if (isFinite(idx)) {
              this.closeModal();
              window.game.goToChapter(idx, 0);
            }
          });
        } catch (e) {}
      } catch (e) {}
    }

    openAchievements() {
      try {
        var earned = (window.game && window.game.earnedAchievements) || new Set();
        var list = this.ACHIEVEMENTS();
        var got = list.filter((a) => { try { return earned.has(a.id); } catch (e) { return false; } }).length;
        var rows = list.map((a) => {
          var has = false;
          try { has = earned.has(a.id); } catch (e) {}
          // Vendored Kenney CC0 trophy for earned honors (img + emoji kept so
          // row counts + text probes are untouched; onerror hides the img).
          var medal = has ? '<img class="tdq-ach-medal" src="assets/vendor/icons/trophy.png" alt="" width="16" height="16" onerror="this.style.display=\'none\'">' : '';
          return '<div class="tdq-ach ' + (has ? 'tdq-ach-got' : 'tdq-ach-lock') + '">' +
            medal +
            '<span class="tdq-ach-icon">' + (has ? a.icon : '🔒') + '</span>' +
            '<span class="tdq-ach-text"><b>' + a.id + '</b><i>' + a.hint + '</i></span></div>';
        }).join('');
        this.openModal('🏆 Honors',
          '<p class="tdq-modal-sub">' + got + ' of ' + list.length + ' honors earned</p>' +
          '<div class="tdq-ach-list">' + rows + '</div>');
      } catch (e) {}
    }

    /* ---------- New Game+ ---------- */

    ngPlusLevel() {
      try {
        var n = parseInt(localStorage.getItem('tdq_ngplus') || '0', 10);
        return isFinite(n) && n > 0 ? n : 0;
      } catch (e) { return 0; }
    }

    primeNgPlus() {
      try {
        var n = this.ngPlusLevel();
        window.questNGPlus = n;
        if (n < 1 || el('tdq-ngplus')) return;
        var badge = document.createElement('div');
        badge.id = 'tdq-ngplus';
        badge.setAttribute('aria-label', 'New Game Plus cycle ' + n);
        badge.textContent = '✨ NG+' + n;
        document.body.appendChild(badge);
      } catch (e) {}
    }

    /* After any ending, offer the next cycle: gifts, verses and grace-shop
       perks carry over while foes grow +12%/cycle. Purely additive — the
       original restart button is untouched. */
    offerNgPlus() {
      try {
        setTimeout(() => {
          var restart = el('ending-restart');
          if (!restart || el('tdq-ngplus-btn')) return;
          var n = this.ngPlusLevel();
          // Crownbreaker epilogue: the shattered Crown testifies in the ending.
          try {
            if (window.game && window.game.flags && window.game.flags.has('crownbreaker')) {
              var ov = document.getElementById('ending-overlay');
              var verseCard = ov && ov.querySelector('.border-yellow-500');
              if (ov && verseCard && !document.getElementById('tdq-crown-epilogue')) {
                var epi = document.createElement('div');
                epi.id = 'tdq-crown-epilogue';
                epi.innerHTML = '<p class="italic text-amber-200 text-lg leading-relaxed mb-2">"And the Hollow Crown lies shattered among the pilgrim\'s footsteps — what refused glory now testifies to it."</p>' +
                  '<p class="text-sm text-amber-300 font-semibold">👑 Crownbreaker — Revelation 19:16, "On his robe and on his thigh he has a name written, King of kings and Lord of lords."</p>';
                verseCard.parentNode.insertBefore(epi, verseCard.nextSibling);
              }
            }
          } catch (e) {}
          var btn = document.createElement('button');
          btn.id = 'tdq-ngplus-btn';
          btn.className = restart.className;
          btn.textContent = '✨ Begin Cycle ' + (n + 2) + ' — New Game+';
          btn.addEventListener('click', () => {
            try { localStorage.setItem('tdq_ngplus', String(n + 1)); } catch (e) {}
            location.reload();
          });
          restart.parentNode.insertBefore(btn, restart.nextSibling);
          var note = document.createElement('p');
          note.className = 'tdq-ngplus-note';
          note.textContent = 'Carry your gifts, verses and grace into a harder pilgrimage (+12% foe strength).';
          btn.parentNode.insertBefore(note, btn.nextSibling);
        }, 400);
      } catch (e) {}
    }

    /* ---------- stats ---------- */
    onStats() {
      try {
        if (!window.game || !window.game.playerStats) return;
        var stats = window.game.playerStats;
        this.gainToast(stats);
        ['faith', 'wisdom', 'compassion'].forEach((key) => this.tweenStat(key, stats[key]));
        this.pulseBars();
      } catch (e) {}
    }

    /* Reward toast: every stat change surfaces as floating +N/−N lines.
       Single live element, pointer-events none, always self-clearing. */
    announce(html) {
      try {
        if (reducedMotion() || !html) return;
        var toast = el('tdq-gain');
        if (!toast) {
          toast = document.createElement('div');
          toast.id = 'tdq-gain';
          toast.setAttribute('aria-hidden', 'true');
          document.body.appendChild(toast);
        }
        toast.innerHTML = html;
        toast.classList.remove('tdq-gain-show');
        void toast.offsetWidth;
        toast.classList.add('tdq-gain-show');
        clearTimeout(this._gainT);
        this._gainT = setTimeout(() => { try { var t = el('tdq-gain'); if (t) t.remove(); } catch (e) {} }, 2200);
      } catch (e) {}
    }

    gainToast(stats) {
      try {
        if (reducedMotion()) { this._lastStats = { faith: stats.faith, wisdom: stats.wisdom, compassion: stats.compassion }; return; }
        var prev = this._lastStats;
        this._lastStats = { faith: stats.faith, wisdom: stats.wisdom, compassion: stats.compassion };
        if (!prev) return;
        var parts = [];
        [['faith', 'Faith'], ['wisdom', 'Wisdom'], ['compassion', 'Compassion']].forEach(([k, label]) => {
          var d = Math.round(stats[k]) - Math.round(prev[k]);
          if (d !== 0) parts.push({ t: (d > 0 ? '+' : '') + d + ' ' + label, up: d > 0 });
        });
        if (!parts.length) return;
        this.announce(parts.map((p) => '<span class="' + (p.up ? 'tdq-gain-up' : 'tdq-gain-down') + '">' + p.t + '</span>').join(''));
      } catch (e) {}
    }

    /* Fog-of-war payoff: first visit to a chapter announces its discovery. */
    announceDiscovery(chapter) {
      try {
        var key = 'tdq_discovered';
        var seen = {};
        try { seen = JSON.parse(localStorage.getItem(key) || '{}'); } catch (e) { seen = {}; }
        if (seen[chapter]) return;
        seen[chapter] = 1;
        try { localStorage.setItem(key, JSON.stringify(seen)); } catch (e) {}
        this.announce('<span class="tdq-gain-up">📍 Discovered — ' + this.chapterTitle(chapter) + '</span>');
      } catch (e) {}
    }

    /* Stat bars flash brighter briefly on every change — pure glow. */
    pulseBars() {
      try {
        if (reducedMotion()) return;
        ['.faith-bar', '.wisdom-bar', '.compassion-bar'].forEach((sel) => {
          var bar = document.querySelector(sel);
          if (!bar) return;
          bar.classList.remove('tdq-stat-pulse');
          void bar.offsetWidth;
          bar.classList.add('tdq-stat-pulse');
        });
        clearTimeout(this._pulseT);
        this._pulseT = setTimeout(() => {
          try {
            document.querySelectorAll('.tdq-stat-pulse').forEach((b) => b.classList.remove('tdq-stat-pulse'));
          } catch (e) {}
        }, 800);
      } catch (e) {}
    }

    /* Grace economy hooks: affordable shop perks glow, and every grace
       point earned announces itself. */
    hookProgression() {
      try {
        if (this._progHooked) return;
        var pr = window.progressionSystem || window.progression;
        if (!pr || typeof pr.showShop !== 'function') return;
        this._progHooked = true;
        var self = this;
        if (typeof pr.showShop === 'function' && !pr.showShop.__tdqCine) {
          var origShop = pr.showShop.bind(pr);
          var wrappedShop = function () {
            var r = origShop.apply(null, arguments);
            try { self.gildAffordable(pr); } catch (e) {}
            return r;
          };
          wrappedShop.__tdqCine = true;
          pr.showShop = wrappedShop;
        }
        ['awardMilestone', 'evaluateAchievements'].forEach((name) => {
          if (typeof pr[name] !== 'function' || pr[name].__tdqCine) return;
          var orig = pr[name].bind(pr);
          var wrapped = function () {
            var before = 0;
            try { before = pr.gracePoints || 0; } catch (e) {}
            var r = orig.apply(null, arguments);
            try {
              if ((pr.gracePoints || 0) > before) {
                self.announce('<span class="tdq-gain-up">+1 ✨ Grace</span>');
              }
            } catch (e) {}
            return r;
          };
          wrapped.__tdqCine = true;
          pr[name] = wrapped;
        });
      } catch (e) {}
    }

    gildAffordable(pr) {
      try {
        if (reducedMotion()) return;
        var ov = document.getElementById('shop-overlay');
        if (!ov) return;
        var gp = 0;
        try { gp = pr.gracePoints || 0; } catch (e) {}
        ov.querySelectorAll('button').forEach((btn) => {
          var m = /(\d+)\s*GP/.exec(btn.textContent || '');
          if (!m) return;
          var card = btn.closest ? btn.closest('div.bg-gray-700') : null;
          if (!card) return;
          if (parseInt(m[1], 10) <= gp) card.classList.add('tdq-affordable');
        });
      } catch (e) {}
    }

    /* Puzzle answer hooks: wrong picks shake the overlay, right picks flash
       gold. Wired by retry (puzzle module boots after us). */
    hookPuzzles() {      try {
        if (this._puzzleHooked) return;
        var ps = window.puzzleSystem;
        if (!ps || typeof ps.submitAnswer !== 'function') return;
        this._puzzleHooked = true;
        var self = this;
        ['submitAnswer', 'makeChoice'].forEach((name) => {
          if (typeof ps[name] !== 'function' || ps[name].__tdqCine) return;
          var orig = ps[name].bind(ps);
          var wrapped = function () {
            var before = 0;
            try { before = (ps.solvedPuzzles || []).length; } catch (e) {}
            var r = orig.apply(null, arguments);
            try { self.flashPuzzle(ps, before); } catch (e) {}
            return r;
          };
          wrapped.__tdqCine = true;
          ps[name] = wrapped;
        });
      } catch (e) {}
    }

    flashPuzzle(ps, before) {
      try {
        if (reducedMotion()) return;
        var ov = document.getElementById('puzzle-overlay');
        if (!ov) return;
        var after = (ps.solvedPuzzles || []).length;
        var cls = after > before ? 'tdq-right-flash' : 'tdq-wrong-shake';
        ov.classList.remove('tdq-right-flash', 'tdq-wrong-shake');
        void ov.offsetWidth;
        ov.classList.add(cls);
        setTimeout(() => { try { ov.classList.remove(cls); } catch (e) {} }, 650);
      } catch (e) {}
    }

    tweenStat(key, target) {
      try {
        target = Math.max(0, Math.min(100, Math.round(Number(target) || 0)));
        var numEl = el(key);
        var txtEl = el(key + '-text');
        if (!numEl && !txtEl) return;
        if (reducedMotion()) {
          if (numEl) numEl.textContent = String(target);
          if (txtEl) txtEl.textContent = target + '/100';
          return;
        }
        var prev = this.tweens[key];
        if (prev) cancelAnimationFrame(prev);
        if (this._tweenFallback && this._tweenFallback[key]) { try { clearTimeout(this._tweenFallback[key]); } catch (e) {} }
        var startVal = 0;
        try { startVal = parseInt((numEl && numEl.textContent) || '0', 10) || 0; } catch (e) {}
        if (startVal === target) {
          if (numEl) numEl.textContent = String(target);
          if (txtEl) txtEl.textContent = target + '/100';
          return;
        }
        var t0 = performance.now(), dur = 550;
        var self = this;
        // Safety net for throttled rAF (background tabs, loaded renderers):
        // force the exact settle shortly after the tween should have ended.
        // rAF completion clears it; it never fires otherwise. Real UX fix —
        // tab-switching mid-tween used to freeze numbers partway.
        try {
          if (!self._tweenFallback) self._tweenFallback = {};
          self._tweenFallback[key] = setTimeout(function () {
            try {
              if (self.tweens[key]) {
                if (numEl) numEl.textContent = String(target);
                if (txtEl) txtEl.textContent = target + '/100';
                self.tweens[key] = 0;
              }
            } catch (e) {}
          }, dur + 250);
        } catch (e) {}
        var step = (now) => {
          try {
            var t = Math.min(1, (now - t0) / dur);
            var ease = 1 - Math.pow(1 - t, 3);
            var val = Math.round(startVal + (target - startVal) * ease);
            if (numEl) numEl.textContent = String(val);
            if (txtEl) txtEl.textContent = val + '/100';
            if (t < 1) {
              this.tweens[key] = requestAnimationFrame(step);
            } else {
              if (numEl) numEl.textContent = String(target);
              if (txtEl) txtEl.textContent = target + '/100';
              this.tweens[key] = 0;
              try { if (self._tweenFallback && self._tweenFallback[key]) { clearTimeout(self._tweenFallback[key]); self._tweenFallback[key] = 0; } } catch (e) {}
            }
          } catch (e) {}
        };
        this.tweens[key] = requestAnimationFrame(step);
      } catch (e) {}
    }
  }

  function boot() {
    try {
      var engine = new CinematicEngine();
      window.cinematic = engine;
      setTimeout(() => { try { engine.init(); } catch (e) {} }, 500);
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
