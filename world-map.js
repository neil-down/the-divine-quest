// World layer for The Divine Quest — hub map + placed location trials.
//
// The RPG loop (vertical slice): story chapters are places on the map.
// Walking a location's story ends in its trial — combat against that
// place's foe, then a verse gate — and cleansing it opens the road to the
// chapter the story routed you toward. The map is the hub between
// locations. Random 15%-per-choice fights and the 30-second puzzle timer
// were removed: fights and puzzles now live where they belong, at places.

(function () {
    'use strict';

    // The foe that bars each early location (chapter index -> enemy type
    // from battle-system's roster). Chapters beyond the slice fall back to
    // the chapter-scaled pool inside startBattle('random').
    const ENEMY_BY_CHAPTER = {
        0: 'doubt',        // The Crossroads of Grace — Shadow of Doubt
        1: 'ignorance',    // The Garden of Prayer — Beast of Ignorance
        2: 'apathy',       // The Library of God's Word — Demon of Apathy
        3: 'doubt2',       // chapter 3 — the Doubter
        4: 'temptation'    // chapter 4 — the Tempter
    };

    function chapterAt(i) {
        try {
            const g = window.game;
            if (!g || !Array.isArray(g.storyChapters)) return null;
            return g.storyChapters[i] || null;
        } catch (e) { return null; }
    }

    function chapterName(i) {
        const c = chapterAt(i);
        return c && c.title ? c.title : 'the road ahead';
    }

    function toast(title, desc) {
        try {
            if (window.game && typeof window.game.showAchievement === 'function') {
                window.game.showAchievement(title, desc);
            }
        } catch (e) {}
    }

    // ------------------------------------------------------------- map UI
    const worldMap = {
        isOpen: false,

        open() {
            let ov = document.getElementById('world-map');
            if (!ov) {
                ov = document.createElement('div');
                ov.id = 'world-map';
                ov.setAttribute('role', 'dialog');
                ov.setAttribute('aria-modal', 'true');
                ov.setAttribute('aria-label', 'World map');
                ov.className = 'fixed inset-0 z-40 flex items-center justify-center p-4';
                ov.style.background = 'radial-gradient(ellipse at center, rgba(10,14,28,0.94), rgba(0,0,0,0.97))';
                ov.addEventListener('click', (e) => { if (e.target === ov) this.close(); });
                document.body.appendChild(ov);
            }
            // Render only after the overlay exists — render() reads it by id.
            this.render();
            ov.classList.remove('hidden');
            this.isOpen = true;
            this.updateVitals();
            try {
                const esc = (e) => { if (e.key === 'Escape') worldMap.close(); };
                document.removeEventListener('keydown', this._esc);
                this._esc = esc;
                document.addEventListener('keydown', esc);
            } catch (e) {}
        },

        close() {
            const ov = document.getElementById('world-map');
            if (ov) ov.classList.add('hidden');
            this.isOpen = false;
            try { if (this._esc) document.removeEventListener('keydown', this._esc); } catch (e) {}
        },

        render() {
            const g = window.game;
            const ov = document.getElementById('world-map');
            if (!g || !ov || !g.world) return;

            const unlocked = g.world.unlocked || new Set([0]);
            const completed = g.world.completed || new Set();
            let maxOpen = 0;
            unlocked.forEach((i) => { if (i > maxOpen) maxOpen = i; });
            completed.forEach((i) => { if (i > maxOpen) maxOpen = i; });

            // Show everything walked, everything unlocked, plus two sealed
            // roads ahead as a hint of what is coming.
            const shown = new Set();
            for (let i = 0; i <= Math.min(g.storyChapters.length - 1, maxOpen + 2); i++) shown.add(i);
            unlocked.forEach((i) => shown.add(i));
            completed.forEach((i) => shown.add(i));

            const objective = typeof g.world.objective === 'number' ? g.world.objective : 0;

            const nodes = Array.from(shown).sort((a, b) => a - b).map((i) => {
                const c = chapterAt(i);
                const isDone = completed.has(i);
                const isOpen = unlocked.has(i) || isDone;
                const isObjective = i === objective && !isDone;
                const cls = isDone ? 'done' : (isOpen ? 'open' : 'locked');
                const icon = isDone ? '✓' : (isOpen ? '◉' : '🔒');
                const badge = isDone ? 'Cleansed' : (isObjective ? 'Your road' : (isOpen ? 'Open' : 'Sealed'));
                const title = c && c.title ? c.title : 'Unknown';
                const loc = c && c.location ? c.location : '';
                return '<li class="tdq-map-node ' + cls + '" data-node-i="' + i + '">' +
                    '<span class="node-icon" aria-hidden="true">' + icon + '</span>' +
                    '<span class="node-body"><span class="node-title">' + title + '</span>' +
                    (loc ? '<span class="node-loc">' + loc + '</span>' : '') + '</span>' +
                    '<span class="node-badge">' + badge + '</span></li>';
            }).join('');

            const hp = typeof g.playerHP === 'number' ? g.playerHP : 100;
            const ps = window.progressionSystem;
            const lvl = ps ? ('Lv ' + (ps.playerLevel || 1) + ' · ' + (ps.experience || 0) + ' XP · ' + (ps.gracePoints || 0) + ' grace') : 'Level 1';

            ov.innerHTML =
                '<div class="tdq-map-card">' +
                '<div class="tdq-map-head">' +
                '<h2 class="cinzel">The Way</h2>' +
                '<button type="button" class="tdq-map-close" aria-label="Close map">✕</button>' +
                '</div>' +
                '<div class="tdq-map-vitals">' +
                '<div class="tdq-map-vital-row">' +
                '<span class="tdq-map-hp-label">❤️ Vitality</span>' +
                '<span data-vitals="hp-text">' + hp + '/100</span>' +
                '</div>' +
                '<div class="tdq-map-hp-track"><div class="tdq-map-hp-fill" data-vitals="hp-bar" style="width:' + Math.max(0, Math.min(100, hp)) + '%"></div></div>' +
                '<div class="tdq-map-vital-row tdq-map-sub">' +
                '<span data-vitals="level">' + lvl + '</span>' +
                '<span data-vitals="objective">Next: ' + chapterName(objective) + '</span>' +
                '</div>' +
                '</div>' +
                '<ol class="tdq-map-nodes">' + nodes + '</ol>' +
                '<p class="tdq-map-hint">Walk the story of a place to reach its trial — win the fight and answer the verse gate to open the road.</p>' +
                '</div>';

            const closeBtn = ov.querySelector('.tdq-map-close');
            if (closeBtn) closeBtn.addEventListener('click', () => worldMap.close());
            const list = ov.querySelector('.tdq-map-nodes');
            if (list) {
                list.addEventListener('click', (e) => {
                    const li = e.target.closest ? e.target.closest('.tdq-map-node') : null;
                    if (!li) return;
                    worldMap.enter(Number(li.getAttribute('data-node-i')));
                });
            }
        },

        enter(i) {
            const g = window.game;
            if (!g || !g.world || !isFinite(i)) return;
            const unlocked = g.world.unlocked || new Set([0]);
            const completed = g.world.completed || new Set();
            if (!unlocked.has(i) && !completed.has(i)) {
                toast('Road Sealed', 'Finish the location before it and this road opens.');
                return;
            }
            this.close();
            const r = g.world.resume;
            if (r && r.ch === i) {
                g.world.resume = null;
                g.goToChapter(r.ch, r.sc || 0);
            } else {
                g.goToChapter(i, 0);
            }
        },

        updateVitals() {
            const g = window.game;
            if (!g) return;
            const hp = typeof g.playerHP === 'number' ? g.playerHP : 100;
            const ps = window.progressionSystem;
            const lvl = ps ? ('Lv ' + (ps.playerLevel || 1) + ' · ' + (ps.experience || 0) + ' XP · ' + (ps.gracePoints || 0) + ' grace') : 'Level 1';
            const obj = g.world && typeof g.world.objective === 'number' ? chapterName(g.world.objective) : '';
            document.querySelectorAll('[data-vitals="hp-bar"]').forEach((el) => {
                el.style.width = Math.max(0, Math.min(100, hp)) + '%';
            });
            document.querySelectorAll('[data-vitals="hp-text"]').forEach((el) => {
                el.textContent = hp + '/100';
            });
            document.querySelectorAll('[data-vitals="level"]').forEach((el) => {
                el.textContent = lvl;
            });
            document.querySelectorAll('[data-vitals="objective"]').forEach((el) => {
                el.textContent = obj ? ('Next: ' + obj) : '';
            });
        }
    };

    // -------------------------------------------------------- trial flow
    const trials = {
        _gate: false,

        // Called by game._advanceChapter when the story tries to leave a
        // location whose trial is still open.
        begin(from, to) {
            const g = window.game;
            if (!g || !g.world) return;
            if (g.world.pending) return;
            g.world.pending = { from: from, to: to };
            g.world.resume = { ch: g.currentChapter, sc: g.currentScene };
            g.world.objective = from;
            worldMap.updateVitals();

            const bs = window.battleEncounters && window.battleEncounters.battleSystem;
            if (!bs || typeof bs.startBattle !== 'function') {
                this._openGate();
                return;
            }
            bs._pendingTrialFlag = true;
            toast('Location Trial', chapterName(from) + ' bars the way — stand firm.');
            try {
                bs.startBattle(ENEMY_BY_CHAPTER[from] || 'random');
            } catch (e) {
                this._openGate();
            }
        },

        onBattleEnded(e) {
            const g = window.game;
            if (!g || !g.world || !g.world.pending) return;
            const d = e && e.detail ? e.detail : {};
            if (!d.trial) return;
            if (d.outcome === 'victory') {
                setTimeout(() => this._openGate(), 500);
            } else if (d.outcome === 'defeat') {
                g.world.pending = null;
                g.playerHP = 50;
                g.playerMP = 25;
                worldMap.updateVitals();
                try { g.loadChapter(g.currentChapter, g.currentScene); } catch (e2) {}
                toast('Repelled', 'You rise again — the trial awaits your return.');
            } else if (d.outcome === 'flee') {
                this._retreat('Withdrawn', 'You fell back to the map. The location still waits.');
            }
        },

        _openGate() {
            const g = window.game;
            if (!g || !g.world || !g.world.pending) return;
            const ps = window.puzzleSystem;
            let unsolved = [];
            try {
                unsolved = ps && Array.isArray(ps.puzzles)
                    ? ps.puzzles.filter((p) => (ps.solvedPuzzles || []).indexOf(p.id) === -1)
                    : [];
            } catch (e) {}
            if (!ps || !unsolved.length) {
                // Every verse already answered — the Word itself is the gate.
                this._complete();
                return;
            }
            this._gate = true;
            toast('Verse Gate', 'The way is sealed until the Word is answered.');
            try {
                ps.startRandomPuzzle();
            } catch (e) {
                this._gate = false;
                this._complete();
                return;
            }
            // Never strand a run if the puzzle system held its overlay back.
            setTimeout(() => {
                if (this._gate && !document.getElementById('puzzle-overlay')) {
                    this._gate = false;
                    this._complete();
                }
            }, 600);
        },

        onPuzzleSolved() {
            if (!this._gate) return;
            this._gate = false;
            this._complete();
        },

        onPuzzleClosed() {
            if (!this._gate) return;
            this._gate = false;
            this._retreat('Gate Holds', 'The seal remains. Return when you are ready.');
        },

        _complete() {
            const g = window.game;
            if (!g || !g.world || !g.world.pending) return;
            const p = g.world.pending;
            g.world.pending = null;
            g.world.completed.add(p.from);
            g.world.unlocked.add(p.from);
            g.world.unlocked.add(p.to);
            g.world.objective = p.to;
            g.world.resume = null;
            g.playerHP = 100;
            g.playerMP = 50;
            worldMap.updateVitals();
            toast('Location Cleansed',
                chapterName(p.from) + ' is at peace — the road to ' + chapterName(p.to) + ' is open.');
            try { g.saveGame(); } catch (e) {}
            worldMap.open();
        },

        _retreat(title, msg) {
            const g = window.game;
            if (!g || !g.world) return;
            const p = g.world.pending;
            g.world.pending = null;
            if (p) g.world.objective = p.from;
            worldMap.updateVitals();
            toast(title, msg);
            worldMap.open();
        }
    };

    window.worldMap = worldMap;
    window.trials = trials;

    document.addEventListener('DOMContentLoaded', () => {
        document.addEventListener('battleEnded', (e) => trials.onBattleEnded(e));
        document.addEventListener('puzzleSolved', () => trials.onPuzzleSolved());
        document.addEventListener('puzzleClosed', () => trials.onPuzzleClosed());
        document.addEventListener('chapterChanged', () => worldMap.updateVitals());
        document.addEventListener('statsChanged', () => worldMap.updateVitals());

        // Fresh journeys open on the map; saved ones resume in the story.
        // Automated runs (Playwright / jsdom probes) never auto-open.
        setTimeout(() => {
            try {
                if (!window.game) return;
                const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
                const automated = (typeof navigator !== 'undefined' && !!navigator.webdriver) || /jsdom/i.test(ua);
                let hasSave = false;
                try { hasSave = !!localStorage.getItem('divineQuestSave'); } catch (e) {}
                if (!automated && !hasSave) worldMap.open();
            } catch (e) {}
        }, 1500);
    });
})();
