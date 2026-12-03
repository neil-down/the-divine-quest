// World layer for The Divine Quest — hub map + placed location trials.
//
// The RPG loop (vertical slice): story chapters are places on the map.
// Walking a location's story ends in its trial — combat against that
// place's foe — and winning the fight cleanses the place, opening the road
// to the chapter the story routed you toward. No trivia gates: gameplay is
// battle, choices, and exploration. The map is the hub between locations.
// Random 15%-per-choice fights and the 30-second puzzle timer were removed:
// fights now live where they belong, at places.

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

    // Chapter theme -> map glyph (covers Act I themes + scene compositions).
    const THEME_GLYPH = {
        grace: '<i class="fas fa-dove"></i>', prayer: '<i class="fas fa-pray"></i>', scripture: '<i class="fas fa-book"></i>', evangelism: '<i class="fas fa-bullhorn"></i>',
        glory: '<i class="fas fa-crown"></i>', sanctification: '<i class="fas fa-house"></i>', 'living-water': '<i class="fas fa-water"></i>', pentecost: '<i class="fas fa-fire"></i>',
        'faith-in-darkness': '<i class="fas fa-cross"></i>', 'spiritual-warfare': '<i class="fas fa-khanda"></i>', hope: '<i class="fas fa-sun"></i>',
        communion: '<i class="fas fa-bread-slice"></i>', eschatology: '<i class="fas fa-meteor"></i>', reformation: '<i class="fas fa-scroll"></i>',
        'church-history': '<i class="fas fa-landmark"></i>', perseverance: '<i class="fas fa-person-running"></i>',
        wilderness: '<i class="fas fa-campground"></i>', garden: '<i class="fas fa-seedling"></i>', interior: '<i class="fas fa-chair"></i>', city: '<i class="fas fa-city"></i>',
        temple: '<i class="fas fa-church"></i>', battle: '<i class="fas fa-khanda"></i>', water: '<i class="fas fa-water"></i>', night: '<i class="fas fa-moon"></i>', light: '<i class="fas fa-star"></i>'
    };

    // Trial narrative beats — what you find standing where the road stops.
    const TRIAL_INTRO = {
        0: 'The road you chose will not stay quiet. Something stepped out behind you at the fork — doubt, wearing your own voice — and it has already begun to speak.',
        1: 'The hedge tears. The Beast of Ignorance comes through the garden blind to what it flattens, and it will not be reasoned with while it stands.',
        2: 'The stacks go cold. Apathy has nested in the high shelves — patient, indifferent, certain that nothing carried out of here will ever matter.',
        3: 'The holiday street narrows to one pair of standing feet: the Doubter, arms folded where the whole crowd can watch him be right.',
        4: 'The chamber fills with a voice that knows your name — and your best arguments, and the hour you are most tired.'
    };
    const TRIAL_INTRO_FALLBACK = 'The road narrows and stops. Something built from the dark of this place stands where the way should be.';
    const TRIAL_FOE_FALLBACK = '⚔️ The road is barred.';

    // Travel epigraphs — said on the way in, shown on the map as the hint.
    const TRAVEL_EPIGRAPH = {
        0: 'Three roads leave this place. Only one of them leaves you unchanged.',
        1: 'First light on wet stone. Someone has been praying here longer than you have.',
        2: 'A library with no ceiling — every book open, every page waiting on a reader.',
        3: 'Stalls, loud voices, and a street that has never once asked a stranger to leave.',
        4: 'A chamber that admits each person once. It has admitted you.'
    };
    const TRAVEL_EPIGRAPH_FALLBACK = 'The road goes where the road goes. The story goes with you.';

    // Gift-kept roads (Zelda/Metroid keys): some places open only when the
    // matching spiritual gift has grown. Two keys, not one — the road must be
    // walked AND the gift received. Levers: choice.gift on reachable chapters
    // (replayable) and THEME_GIFT grants on every cleanse. scripts/
    // audit-gift-gates.mjs proves each gate satisfiable on every path — a
    // gate that cannot be satisfied must not ship here.
    const GIFT_GATE = {
        8:  { gift: 'faith',      min: 1 },
        11: { gift: 'hope',       min: 1 },
        12: { gift: 'worship',    min: 1 },
        13: { gift: 'knowledge',  min: 1 },
        14: { gift: 'teaching',   min: 1 },
        21: { gift: 'evangelism', min: 1 }
    };

    // Each place's trial teaches its theme gift — the dependable key-lever
    // behind GIFT_GATE. Unknown themes simply teach nothing.
    const THEME_GIFT = {
        grace: 'faith', prayer: 'worship', scripture: 'teaching',
        evangelism: 'evangelism', glory: 'hope', sanctification: 'service',
        'living-water': 'mercy', pentecost: 'discernment',
        'faith-in-darkness': 'hope', 'spiritual-warfare': 'discernment',
        hope: 'hope', communion: 'giving', eschatology: 'prophecy',
        reformation: 'knowledge', 'church-history': 'knowledge',
        perseverance: 'faith', discipleship: 'service',
        justification: 'faith', assurance: 'hope', comfort: 'mercy',
        mission: 'evangelism', ecclesiology: 'leadership', trials: 'faith',
        transformation: 'discernment', consummation: 'worship',
        refuge: 'faith', resurrection: 'hope'
    };

    function cap(s) {
        return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
    }

    // Hidden reliquaries (Metroid/Zelda delayed-key caches): every cleansed
    // place hides a small cache of grace that answers only to a grown gift —
    // and never the gift that place itself teaches, so you must walk back
    // across the map once a later trial has grown the right key. Optional,
    // fail-open, and never gates a road (so it cannot softlock a run).
    const RELIQUARY = {
        0:  { gift: 'knowledge',  min: 1 },
        1:  { gift: 'hope',       min: 1 },
        2:  { gift: 'mercy',      min: 1 },
        3:  { gift: 'discernment', min: 1 },
        4:  { gift: 'giving',     min: 1 },
        5:  { gift: 'prophecy',   min: 1 },
        6:  { gift: 'knowledge',  min: 1 },
        7:  { gift: 'worship',    min: 1 },
        8:  { gift: 'teaching',   min: 1 },
        9:  { gift: 'faith',      min: 1 },
        10: { gift: 'evangelism', min: 1 },
        11: { gift: 'mercy',      min: 1 },
        12: { gift: 'service',    min: 1 },
        13: { gift: 'worship',    min: 1 },
        14: { gift: 'hope',       min: 1 },
        15: { gift: 'discernment', min: 1 },
        16: { gift: 'knowledge',  min: 1 },
        17: { gift: 'giving',     min: 1 },
        18: { gift: 'teaching',   min: 1 },
        19: { gift: 'mercy',      min: 1 },
        20: { gift: 'prophecy',   min: 1 },
        21: { gift: 'worship',    min: 1 },
        22: { gift: 'hope',       min: 1 },
        23: { gift: 'knowledge',  min: 1 },
        24: { gift: 'faith',      min: 1 },
        25: { gift: 'mercy',      min: 1 },
        26: { gift: 'hope',       min: 1 },
        27: { gift: 'knowledge',  min: 1 },
        28: { gift: 'worship',    min: 1 },
        29: { gift: 'discernment', min: 1 }
    };

    // Which character the cache feeds, by the gift that opens it.
    const RELIQUARY_STAT = {
        faith: 'faith', hope: 'faith', worship: 'faith',
        knowledge: 'wisdom', teaching: 'wisdom', discernment: 'wisdom', prophecy: 'wisdom',
        mercy: 'compassion', service: 'compassion', giving: 'compassion',
        evangelism: 'compassion', leadership: 'compassion'
    };

    // Lookout towers (Breath of the Wild): cleansing a lookout reveals the
    // road ahead on the map — every chapter up to its range becomes visible
    // (still sealed until walked). Optional payoff, never gates progress.
    const LOOKOUT = {
        4: 12,   // The Glory of God — reveals through The New Heavens
        14: 22,  // The Church Fathers — reveals through The Communion of the Body
        27: 29   // The Coming King — reveals the whole road
    };

    function lookoutReveal() {
        try {
            const g = window.game;
            return g && g.world && typeof g.world.reveal === 'number' ? g.world.reveal : 0;
        } catch (e) { return 0; }
    }

    function reliquaryOpen(i) {
        try {
            const r = window.game && window.game.world && window.game.world.reliquaries;
            return !!(r && typeof r === 'object' && r[i]);
        } catch (e) { return false; }
    }

    // Fail-open: no gift system (or no entry) means the cache simply answers.
    function reliquaryGiftOk(i) {
        const req = RELIQUARY[i];
        if (!req) return true;
        try {
            const s = window.GiftSystem && typeof window.GiftSystem.summary === 'function'
                ? window.GiftSystem.summary() : null;
            if (!s || !s.gifts) return true;
            return (s.gifts[req.gift] || 0) >= req.min;
        } catch (e) { return true; }
    }

    // Fail-open: if the gift system is missing, no road stays gift-kept —
    // never strand the map on an absent subsystem.
    function giftHas(gate) {
        if (!gate) return true;
        try {
            const s = window.GiftSystem && typeof window.GiftSystem.summary === 'function'
                ? window.GiftSystem.summary() : null;
            if (!s || !s.gifts) return true;
            return (s.gifts[gate.gift] || 0) >= gate.min;
        } catch (e) { return true; }
    }

    // Per-location mastery stars (Odyssey moons): world.stars[i] = 1..3,
    // persisted with the world blob; best score kept across New Game+.
    function starCount(i) {
        try {
            const s = window.game && window.game.world && window.game.world.stars;
            return s && typeof s === 'object' ? (Number(s[i]) || 0) : 0;
        } catch (e) { return 0; }
    }

    function starGlyphs(n) {
        const c = Math.max(0, Math.min(3, Number(n) || 0));
        return '⭐'.repeat(c) + '☆'.repeat(3 - c);
    }

    // Deeper Witness (post-cleanse optional gate) — world.witness[i] = true
    // once answered without a net; persisted with the world blob.
    function witnessDone(i) {
        try {
            const w = window.game && window.game.world && window.game.world.witness;
            return !!(w && typeof w === 'object' && w[i]);
        } catch (e) { return false; }
    }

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
            // roads ahead as a hint of what is coming — and, once a lookout
            // tower is cleansed, every chapter up to its revealed range.
            const shown = new Set();
            const reveal = lookoutReveal();
            const horizon = Math.max(maxOpen + 2, reveal);
            for (let i = 0; i <= Math.min(g.storyChapters.length - 1, horizon); i++) shown.add(i);
            unlocked.forEach((i) => shown.add(i));
            completed.forEach((i) => shown.add(i));

            const objective = typeof g.world.objective === 'number' ? g.world.objective : 0;
            const burstI = typeof this._justCleansed === 'number' ? this._justCleansed : null;
            const stirI = typeof this._justStirred === 'number' ? this._justStirred : null;

            let idx = 0;
            const nodes = Array.from(shown).sort((a, b) => a - b).map((i) => {
                const c = chapterAt(i);
                const isDone = completed.has(i);
                const isOpen = unlocked.has(i) || isDone;
                const isObjective = i === objective && !isDone;
                const gate = GIFT_GATE[i];
                const giftOk = giftHas(gate);
                const giftKept = isOpen && !isDone && gate && !giftOk;
                const cls = (isDone ? 'done' : (isOpen ? 'open' : 'locked')) +
                    (isObjective ? ' obj' : '') +
                    (giftKept ? ' gift-locked' : '') +
                    (i === burstI ? ' tdq-burst' : '') +
                    (i === stirI ? ' tdq-stir' : '');
                const glyph = (c && c.theme && THEME_GLYPH[c.theme]) || '<i class="fas fa-route"></i>';
                const isLookout = !!LOOKOUT[i];
                const badge = isDone ? '✓ Cleansed'
                    : (giftKept ? '<i class="fas fa-key"></i> ' + cap(gate.gift) + ' ' + gate.min
                        : (isLookout ? '<i class="fas fa-tower-observation"></i> Lookout'
                            : (isObjective ? 'Your road' : (isOpen ? 'Open' : '<i class="fas fa-lock"></i> Sealed'))));
                const title = c && c.title ? c.title : 'Unknown';
                const loc = c && c.location ? c.location : '';
                const delay = 'animation-delay:' + (idx * 55) + 'ms';
                idx += 1;
                const req = RELIQUARY[i];
                const relOpen = isDone && req && reliquaryOpen(i);
                const relBtn = isDone && req && !relOpen;
                const relMet = relBtn && reliquaryGiftOk(i);
                return '<li class="tdq-map-node ' + cls + '" data-node-i="' + i + '" style="' + delay + '">' +
                    '<span class="node-icon" aria-hidden="true">' + glyph + '</span>' +
                    '<span class="node-body"><span class="node-title">' + title + '</span>' +
                    (loc ? '<span class="node-loc">' + loc + '</span>' : '') + '</span>' +
                    (isLookout ? '<span class="node-lookout" title="Lookout tower — cleansing it reveals the road ahead" aria-label="Lookout"><i class="fas fa-tower-observation"></i></span>' : '') +
                    (isDone ? '<span class="node-stars" aria-label="' + starCount(i) + ' of 3 stars">' +
                        starGlyphs(starCount(i)) + '</span>' : '') +
                    (relOpen ? '<span class="node-reliquary" title="Reliquary opened" aria-label="Reliquary opened">⚱</span>' : '') +
                    (relBtn ? '<button type="button" class="node-reliquary-btn' + (relMet ? '' : ' locked') +
                        '" data-reliquary-i="' + i + '" title="Reliquary — ' +
                        (relMet ? 'the cache answers to you' : 'needs ' + cap(req.gift) + ' ' + req.min) +
                        '" aria-label="Reliquary">' + (relMet ? '⚱' : '<i class="fas fa-lock"></i>') + '</button>' : '') +
                    (isDone ? (witnessDone(i)
                        ? '<span class="node-witness" title="Deeper Witness" aria-label="Deeper Witness">✦</span>'
                        : '<button type="button" class="node-witness-btn" data-witness-i="' + i + '" title="Deeper Witness — optional one-attempt trial" aria-label="Deeper Witness">✝</button>') : '') +
                    (isDone ? '<button type="button" class="node-rest-btn" data-rest-i="' + i +
                        '" title="Rest here — restore vitality" aria-label="Rest"><i class="fas fa-campground"></i></button>' : '') +
                    '<span class="node-badge">' + badge + '</span></li>';
            }).join('');
            this._justCleansed = null;
            this._justStirred = null;

            const hp = typeof g.playerHP === 'number' ? g.playerHP : 100;
            const ps = window.progressionSystem;
            const lvl = ps ? ('Lv ' + (ps.playerLevel || 1) + ' · ' + (ps.experience || 0) + ' XP · ' + (ps.gracePoints || 0) + ' grace') : 'Level 1';
            const hint = TRAVEL_EPIGRAPH[objective] || TRAVEL_EPIGRAPH_FALLBACK;

            ov.innerHTML =
                '<div class="tdq-map-card">' +
                '<div class="tdq-map-head">' +
                '<h2 class="cinzel">The Way</h2>' +
                '<button type="button" class="tdq-map-close" aria-label="Close map">✕</button>' +
                '</div>' +
                '<div class="tdq-map-vitals">' +
                '<div class="tdq-map-vital-row">' +
                '<span class="tdq-map-hp-label"><i class="fas fa-heart"></i> Vitality</span>' +
                '<span data-vitals="hp-text">' + hp + '/100</span>' +
                '</div>' +
                '<div class="tdq-map-hp-track"><div class="tdq-map-hp-fill" data-vitals="hp-bar" style="width:' + Math.max(0, Math.min(100, hp)) + '%"></div></div>' +
                '<div class="tdq-map-vital-row tdq-map-sub">' +
                '<span data-vitals="level">' + lvl + '</span>' +
                '<span data-vitals="objective">Next: ' + chapterName(objective) + '</span>' +
                '</div>' +
                '</div>' +
                '<ol class="tdq-map-nodes">' + nodes + '</ol>' +
                '<p class="tdq-map-hint">' + hint + '</p>' +
                '</div>';

            const closeBtn = ov.querySelector('.tdq-map-close');
            if (closeBtn) closeBtn.addEventListener('click', () => worldMap.close());
            const list = ov.querySelector('.tdq-map-nodes');
            if (list) {
                list.addEventListener('click', (e) => {
                    const rest = e.target.closest ? e.target.closest('.node-rest-btn') : null;
                    if (rest) {
                        e.stopPropagation();
                        worldMap.openRest(Number(rest.getAttribute('data-rest-i')));
                        return;
                    }
                    const rb = e.target.closest ? e.target.closest('.node-reliquary-btn') : null;
                    if (rb) {
                        e.stopPropagation();
                        worldMap.openReliquary(Number(rb.getAttribute('data-reliquary-i')));
                        return;
                    }
                    const wb = e.target.closest ? e.target.closest('.node-witness-btn') : null;
                    if (wb) {
                        e.stopPropagation();
                        worldMap.startWitness(Number(wb.getAttribute('data-witness-i')));
                        return;
                    }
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
            const gate = GIFT_GATE[i];
            if (gate && !giftHas(gate)) {
                toast('Gift Required — ' + chapterName(i),
                    chapterName(i) + ' answers only to the gifted — ' + cap(gate.gift) + ' ' +
                    gate.min + ' is needed. Gifts grow where they are walked in.');
                return;
            }
            this.close();
            const c = chapterAt(i);
            const go = () => {
                const r = g.world.resume;
                if (r && r.ch === i) {
                    g.world.resume = null;
                    g.goToChapter(r.ch, r.sc || 0);
                } else {
                    g.goToChapter(i, 0);
                }
            };
            // Travel veil: name the place before the story renders.
            if (window.storyFX && typeof window.storyFX.travel === 'function') {
                window.storyFX.travel(
                    c && c.title ? c.title : '',
                    c && c.location ? c.location : '',
                    TRAVEL_EPIGRAPH[i] || TRAVEL_EPIGRAPH_FALLBACK,
                    go
                );
            } else {
                go();
            }
        },

        // Deeper Witness — the optional one-attempt duel offered on a
        // cleansed card and by the witness button on a cleansed map node.
        // It is a real fight: victory marks it done, losing falters it
        // (the cleanse never moves).
        startWitness(i) {
            const g = window.game;
            if (!g || !g.world || !isFinite(i)) return;
            const completed = g.world.completed || new Set();
            if (!completed.has(i) || witnessDone(i)) return;
            this.close();
            this._startWitnessGate(i);
        },

        _startWitnessGate(i) {
            const bs = window.battleEncounters && window.battleEncounters.battleSystem;
            let opened = false;
            try {
                if (bs && typeof bs.startBattle === 'function' && Array.isArray(bs.enemies) &&
                    bs.enemies.some((e) => e.type === 'witness-shade')) {
                    bs._pendingWitnessFlag = true;
                    bs._witnessFrom = i;
                    bs.startBattle('witness-shade');
                    opened = !!bs.inBattle;
                }
            } catch (e) {
                opened = false;
            }
            if (!opened) {
                try {
                    if (bs) {
                        bs._pendingWitnessFlag = false;
                        bs._witnessFrom = null;
                    }
                } catch (e) {}
                toast('Witness Unavailable', 'The deeper witness waits for another day.');
                this.open();
            }
        },

        // Rest shrine (Souls bonfire): any cleansed place is a rest point —
        // restore vitality and favor, and the run is saved. Free, frequent,
        // and it never advances the story.
        openRest(i) {
            const g = window.game;
            if (!g || !g.world || !isFinite(i)) return;
            const completed = g.world.completed || new Set();
            if (!completed.has(i)) return;
            g.playerHP = typeof g.maxHP === 'function' ? g.maxHP() : 100;
            g.playerMP = typeof g.maxMP === 'function' ? g.maxMP() : 50;
            this.updateVitals();
            try { g.saveGame(); } catch (e) {}
            toast('Rested — ' + chapterName(i),
                'Vitality and favor restored. The road waits.');
        },

        // Hidden reliquary: a cleansed place's cache, keyed to a gift grown
        // elsewhere. Opening it is instant (no puzzle) — the challenge is
        // having walked back with the right key.
        openReliquary(i) {
            const g = window.game;
            if (!g || !g.world || !isFinite(i)) return;
            const req = RELIQUARY[i];
            if (!req) return;
            const completed = g.world.completed || new Set();
            if (!completed.has(i) || reliquaryOpen(i)) return;
            if (!reliquaryGiftOk(i)) {
                toast('Reliquary Sealed — ' + chapterName(i),
                    'A cache sleeps here — it answers to ' + cap(req.gift) + ' ' + req.min + '.');
                return;
            }
            this.close();

            const stat = RELIQUARY_STAT[req.gift] || 'faith';
            g.world.reliquaries = g.world.reliquaries || {};
            g.world.reliquaries[i] = true;
            g.playerStats[stat] = (g.playerStats[stat] || 0) + 2;
            try { if (window.progressionSystem) window.progressionSystem.gracePoints += 8; } catch (e) {}
            try { if (window.inventory) window.inventory.fromReliquary(i); } catch (e) {}
            try { g.updateStats(); } catch (e) {}
            toast('Reliquary — ' + chapterName(i),
                'A cache opened: +8 grace, +2 ' + stat + ', and a relic for the satchel.');

            // A line of the Word, pulled from the content pack the story quotes.
            let found = '';
            try {
                const verses = ((window.__TDQ_CONTENT && window.__TDQ_CONTENT.packs &&
                    window.__TDQ_CONTENT.packs.verses && window.__TDQ_CONTENT.packs.verses.verses) || []);
                if (verses.length) {
                    const v = verses[(i * 3 + 1) % verses.length];
                    if (v && v.text) found = '\u201C' + String(v.text).trim() + '\u201D \u2014 ' + (v.ref || '');
                }
            } catch (e) {}

            try { g.saveGame(); } catch (e) {}

            const ov = document.createElement('div');
            ov.id = 'tdq-reliquary-overlay';
            ov.setAttribute('role', 'dialog');
            ov.setAttribute('aria-modal', 'true');
            ov.setAttribute('aria-label', 'Reliquary');
            ov.className = 'fixed inset-0 z-50 flex items-center justify-center p-4';
            ov.style.background = 'radial-gradient(ellipse at center, rgba(10,14,28,0.94), rgba(0,0,0,0.97))';
            ov.innerHTML =
                '<div class="tdq-reliquary-card">' +
                '<div class="tdq-cleansed-mark">⚱</div>' +
                '<h2 class="cinzel">Reliquary</h2>' +
                '<div class="tdq-reliquary-place">' + chapterName(i) + '</div>' +
                (found ? '<p class="tdq-reliquary-found">' + found + '</p>' : '') +
                '<div class="tdq-reliquary-reward">+8 grace · +2 ' + stat + '</div>' +
                '<button type="button" class="tdq-reliquary-go">Return to the Map</button>' +
                '</div>';
            document.body.appendChild(ov);
            const go = ov.querySelector('.tdq-reliquary-go');
            if (go) {
                go.addEventListener('click', () => {
                    if (ov.parentNode) ov.remove();
                    worldMap.open();
                });
            }
        },

        updateVitals() {
            const g = window.game;
            if (!g) return;
            const hp = typeof g.playerHP === 'number' ? g.playerHP : 100;
            const hpMax = typeof g.maxHP === 'function' ? g.maxHP() : 100;
            const ps = window.progressionSystem;
            const lvl = ps ? ('Lv ' + (ps.playerLevel || 1) + ' � ' + (ps.experience || 0) + ' XP � ' + (ps.gracePoints || 0) + ' grace') : 'Level 1';
            const obj = g.world && typeof g.world.objective === 'number' ? chapterName(g.world.objective) : '';
            document.querySelectorAll('[data-vitals="hp-bar"]').forEach((el) => {
                el.style.width = Math.max(0, Math.min(100, (hp / hpMax) * 100)) + '%';
                // colour by health: emerald full, amber wounded, red critical
                el.classList.toggle('tdq-hp-mid', hp >= 40 && hp < 75);
                el.classList.toggle('tdq-hp-low', hp < 40);
                const box = el.closest('.bg-red-50');
                if (box) box.classList.toggle('tdq-hp-alert', hp < 40);
            });
            document.querySelectorAll('[data-vitals="hp-text"]').forEach((el) => {
                el.textContent = hp + '/' + hpMax;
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
        // Star tracking: flags accumulate across the attempts of ONE
        // location's trial (a retreat must not erase the miss) and reset
        // when the trail moves to a different place.
        _starFrom: null,
        _trialFled: false,
        _trialDefeated: false,

        // Called by game._advanceChapter when the story tries to leave a
        // location whose trial is still open. The narrative beat comes
        // first; the battle starts when the player stands firm.
        begin(from, to) {
            const g = window.game;
            if (!g || !g.world) return;
            if (g.world.pending) return;
            if (this._starFrom !== from) {
                this._starFrom = from;
                this._trialFled = false;
                this._trialDefeated = false;
            }
            g.world.pending = { from: from, to: to };
            g.world.resume = { ch: g.currentChapter, sc: g.currentScene };
            g.world.objective = from;
            worldMap.updateVitals();

            const bs = window.battleEncounters && window.battleEncounters.battleSystem;
            if (!bs || typeof bs.startBattle !== 'function') {
                // Fail-open: no battle system means no fight — the road
                // settles directly instead of stalling on a gate.
                this._gate = true;
                this._complete();
                return;
            }
            this._intro(from, bs);
        },

        // The trial beat: where the road stops, and what is standing on it.
        _intro(from, bs) {
            // A stale 64px chapter title from the arrival cinematic would
            // wash through the translucent card — give the beat a clean stage.
            try {
                const cine = document.getElementById('tdq-cine');
                if (cine && cine.parentNode) cine.remove();
            } catch (e) {}
            const enemyType = ENEMY_BY_CHAPTER[from] || 'random';
            let foeLine = TRIAL_FOE_FALLBACK;
            try {
                const list = bs.enemies;
                const found = enemyType !== 'random' && Array.isArray(list)
                    ? list.find((e) => e.type === enemyType)
                    : null;
                if (found && found.name) foeLine = '⚔️ ' + found.name + ' bars the way.';
            } catch (e) {}
            const c = chapterAt(from);
            const prose = TRIAL_INTRO[from] || TRIAL_INTRO_FALLBACK;

            const ov = document.createElement('div');
            ov.id = 'trial-intro';
            ov.setAttribute('role', 'dialog');
            ov.setAttribute('aria-modal', 'true');
            ov.setAttribute('aria-label', 'Location trial');
            ov.innerHTML =
                '<div class="tdq-trial-card">' +
                '<div class="tdq-trial-kicker">Location Trial</div>' +
                '<h2 class="tdq-trial-title cinzel"></h2>' +
                '<div class="tdq-trial-loc"></div>' +
                '<p class="tdq-trial-prose"></p>' +
                '<div class="tdq-trial-foe"></div>' +
                '<button type="button" class="tdq-trial-go">Stand firm</button>' +
                '</div>';
            ov.querySelector('.tdq-trial-title').textContent = c && c.title ? c.title : chapterName(from);
            ov.querySelector('.tdq-trial-loc').textContent = c && c.location ? c.location : '';
            ov.querySelector('.tdq-trial-prose').textContent = prose;
            ov.querySelector('.tdq-trial-foe').textContent = foeLine;
            document.body.appendChild(ov);
            const btn = ov.querySelector('.tdq-trial-go');
            const fire = () => {
                if (ov.parentNode) ov.remove();
                const g = window.game;
                if (!g || !g.world || !g.world.pending) return;
                toast('Location Trial', chapterName(from) + ' bars the way — stand firm.');
                try {
                    bs._pendingTrialFlag = true;
                    bs.startBattle(enemyType);
                } catch (e) {
                    this._gate = true;
                    this._complete();
                }
            };
            if (btn) btn.addEventListener('click', fire);
            // Test/probe seam: the beat may be stepped through programmatically.
            ov._fire = fire;
        },

        onBattleEnded(e) {
            const d = e && e.detail ? e.detail : {};
            if (d.witness) {
                this._onWitnessBattle(d);
                return;
            }
            const g = window.game;
            if (!g || !g.world || !g.world.pending) return;
            if (!d.trial) return;
            if (d.outcome === 'victory') {
                // The victory IS the gate: no quiz stands between the fight
                // and the cleanse. _gate marks the settle beat, then the
                // cleansed card takes the stage.
                this._gate = true;
                setTimeout(() => this._complete(), 500);
            } else if (d.outcome === 'defeat') {
                this._trialDefeated = true;
                g.world.pending = null;
                g.playerHP = Math.round((typeof g.maxHP === 'function' ? g.maxHP() : 100) * 0.5);
                g.playerMP = Math.round((typeof g.maxMP === 'function' ? g.maxMP() : 50) * 0.25);
                worldMap.updateVitals();
                try { g.loadChapter(g.currentChapter, g.currentScene); } catch (e2) {}
                toast('Repelled', 'You rise again — the trial awaits your return.');
            } else if (d.outcome === 'flee') {
                this._trialFled = true;
                this._retreat('Withdrawn', 'You fell back to the map. The location still waits.');
            }
        },

        // Deeper Witness duel ended — resolve the optional objective by the
        // outcome: victory marks it done (rewards arrive via the enemy
        // reward + grace below), anything else falters but never touches
        // the cleanse. Then the result card hosts the return to the map.
        _onWitnessBattle(d) {
            const g = window.game;
            const from = typeof d.from === 'number' ? d.from : null;
            const ok = d.outcome === 'victory';
            if (g && !ok) {
                // Losing the optional duel costs you your footing, not the
                // road: never carry 0 HP onto the map.
                g.playerHP = Math.max(50, g.playerHP || 0);
                g.playerMP = Math.max(25, g.playerMP || 0);
                worldMap.updateVitals();
            }
            if (ok) {
                try { if (window.progressionSystem) window.progressionSystem.gracePoints += 3; } catch (e) {}
                if (g && from !== null) {
                    try {
                        g.showAchievement('Deeper Witness — ' + chapterName(from),
                            'Cast down the Witness Shade without a net.');
                    } catch (e) {}
                }
            }
            document.dispatchEvent(new CustomEvent('witnessResolved', {
                detail: { ok: ok, from: from }
            }));
            this._witnessCard(ok, from);
        },

        // The witness result card — same stage the cleansed card uses.
        // Fail-open: if the stage cannot be built, dispatch the close beat
        // so the witness listener reopens the map anyway.
        _witnessCard(ok, from) {
            let ov = document.getElementById('puzzle-overlay');
            if (!ov) {
                ov = document.createElement('div');
                ov.id = 'puzzle-overlay';
                ov.className = 'fixed inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center z-50';
                ov.setAttribute('role', 'dialog');
                ov.setAttribute('aria-modal', 'true');
                ov.setAttribute('aria-label', 'Deeper Witness');
                ov.innerHTML =
                    '<div class="bg-black bg-opacity-80 rounded-2xl p-8 max-w-3xl w-full mx-4 border-2 border-yellow-500 shadow-2xl"></div>';
                document.body.appendChild(ov);
            }
            const card = ov.querySelector('.bg-black');
            if (!card) {
                document.dispatchEvent(new CustomEvent('puzzleClosed'));
                return;
            }
            card.innerHTML =
                '<div class="tdq-cleansed">' +
                '<div class="tdq-cleansed-mark">' + (ok ? '✝' : '✕') + '</div>' +
                '<h2 class="cinzel">' + (ok ? 'Deeper Witness' : 'The Witness Falters') + '</h2>' +
                '<p class="tdq-cleansed-prose">' +
                (ok
                    ? 'The Witness Shade is cast down. ' + chapterName(from) +
                      ' is witnessed — answered without a net: +6 faith, +4 wisdom, +3 grace.'
                    : 'The duel is lost — but one attempt was always the price, and the cleanse remains. Come back wiser.') +
                '</p>' +
                '<button type="button" class="tdq-cleansed-go">Return to the Map</button>' +
                '</div>';
            const go = card.querySelector('.tdq-cleansed-go');
            if (go) {
                go.addEventListener('click', () => {
                    if (ov.parentNode) ov.remove();
                    document.dispatchEvent(new CustomEvent('puzzleClosed'));
                });
            } else {
                if (ov.parentNode) ov.remove();
                document.dispatchEvent(new CustomEvent('puzzleClosed'));
            }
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
            this._gate = false;
            const p = g.world.pending;
            g.world.pending = null;
            g.world.completed.add(p.from);
            g.world.unlocked.add(p.from);
            g.world.unlocked.add(p.to);
            g.world.objective = p.to;
            g.world.resume = null;
            // Read the vitals the fight ended on before the restore — the
            // Wise star depends on them.
            const hpAtEnd = typeof g.playerHP === 'number' ? g.playerHP : 100;
            const maxHp = typeof g.maxHP === 'function' ? g.maxHP() : 100;
            g.playerHP = maxHp;
            g.playerMP = typeof g.maxMP === 'function' ? g.maxMP() : 50;
            worldMap.updateVitals();

            // Three stars per location (Odyssey moons): Cleanse (finished the
            // trial), Steadfast (stood without falling or fleeing), Wise (left
            // the fight standing tall — half your vitality or better). All
            // deterministic, all read from the fight itself; no quiz, no RNG.
            // Best score kept, so a New Game+ rerun can never erase a 3/3.
            let earned = 1;
            if (!this._trialFled && !this._trialDefeated) earned += 1;
            if (hpAtEnd >= maxHp * 0.5) earned += 1;
            g.world.stars = g.world.stars || {};
            g.world.stars[p.from] = Math.max(g.world.stars[p.from] || 0, earned);
            const missed = [];
            if (this._trialFled) missed.push('Steadfast — you withdrew from the fight');
            else if (this._trialDefeated) missed.push('Steadfast — the fight threw you down');
            if (hpAtEnd < maxHp * 0.5) missed.push('Wise — you left the road bloodied');
            this._starFrom = null;
            this._trialFled = false;
            this._trialDefeated = false;

            // The trial teaches: cleansing a place grows its theme gift — the
            // dependable lever behind GIFT_GATE. Fires giftsChanged, so a door
            // that just met its threshold announces itself (door-stirs).
            let taught = '';
            let taughtGift = null;
            try {
                const fc = chapterAt(p.from);
                const fg = fc && fc.theme ? THEME_GIFT[fc.theme] : null;
                if (fg && window.GiftSystem && typeof window.GiftSystem.gift === 'function') {
                    window.GiftSystem.gift(fg, 1);
                    if (typeof window.GiftSystem.refresh === 'function') window.GiftSystem.refresh();
                    taughtGift = fg;
                    taught = ' The trial teaches: +1 ' + cap(fg) + '.';
                }
            } catch (e) {}

            // Scholar's Insight (tree passive): +1 wisdom per cleansed chapter.
            try {
                const wb = window.progressionSystem && typeof window.progressionSystem.getPassiveBonus === 'function'
                    ? Number(window.progressionSystem.getPassiveBonus('wisdom_gain')) || 0 : 0;
                if (wb > 0) {
                    g.playerStats.wisdom = Math.min(100, (g.playerStats.wisdom || 0) + wb);
                    try { g.updateStats(); } catch (e2) {}
                }
            } catch (e) {}

            // Lookout tower (Breath of the Wild): cleansing one lifts the
            // fog — every road up to its range is now visible on the map.
            let revealed = false;
            try {
                const range = LOOKOUT[p.from];
                if (range) {
                    g.world.reveal = Math.max(typeof g.world.reveal === 'number' ? g.world.reveal : 0, range);
                    revealed = true;
                }
            } catch (e) {}

            toast('Location Cleansed',
                chapterName(p.from) + ' is at peace — the road to ' + chapterName(p.to) + ' is open.');
            if (revealed) {
                toast('Lookout — ' + chapterName(p.from),
                    'From the heights, the road ahead is revealed.');
            }
            try { g.saveGame(); } catch (e) {}
            worldMap._justCleansed = p.from;

            // Cleansing beat: say what changed before the map returns.
            // The battle left no puzzle overlay behind, so host the card on
            // the same stage the gates used to own.
            const openGate = () => worldMap.open();
            let pOv = document.getElementById('puzzle-overlay');
            if (!pOv) {
                pOv = document.createElement('div');
                pOv.id = 'puzzle-overlay';
                pOv.className = 'fixed inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center z-50';
                pOv.setAttribute('role', 'dialog');
                pOv.setAttribute('aria-modal', 'true');
                pOv.setAttribute('aria-label', 'Location Cleansed');
                pOv.innerHTML =
                    '<div class="bg-black bg-opacity-80 rounded-2xl p-8 max-w-3xl w-full mx-4 border-2 border-yellow-500 shadow-2xl"></div>';
                document.body.appendChild(pOv);
            }
            const card = pOv.querySelector('.bg-black');
            if (pOv && card) {
                card.innerHTML =
                    '<div class="tdq-cleansed">' +
                    '<div class="tdq-cleansed-mark">🌟</div>' +
                    '<h2 class="cinzel">Location Cleansed</h2>' +
                    '<div class="tdq-cleansed-stars">' + starGlyphs(earned) +
                    '<span class="tdq-cleansed-count"> ' + earned + '/3</span></div>' +
                    (missed.length
                        ? '<div class="tdq-cleansed-missed">Missed: ' + missed.join(' · ') + '</div>'
                        : '<div class="tdq-cleansed-missed tdq-cleansed-perfect">Perfect witness — nothing missed.</div>') +
                    '<p class="tdq-cleansed-prose"></p>' +
                    (witnessDone(p.from) ? '' :
                        '<button type="button" class="tdq-cleansed-witness">✝ Deeper Witness — one attempt (optional)</button>') +
                    '<button type="button" class="tdq-cleansed-go">Open the Map</button>' +
                    '</div>';
                card.querySelector('.tdq-cleansed-prose').textContent =
                    chapterName(p.from) + ' is at peace. The seal lifts like a held breath let go, ' +
                    'and the road to ' + chapterName(p.to) + ' opens under your feet.' + taught;
                const go = card.querySelector('.tdq-cleansed-go');
                if (go) {
                    go.addEventListener('click', () => {
                        if (pOv.parentNode) pOv.remove();
                        openGate();
                    });
                }
                const wit = card.querySelector('.tdq-cleansed-witness');
                if (wit) {
                    wit.addEventListener('click', () => {
                        if (pOv.parentNode) pOv.remove();
                        worldMap._startWitnessGate(p.from);
                    });
                }
                if (go) return;
            }
            // No card hosted the taught line — say it on the map instead.
            if (taughtGift) {
                toast('The Trial Teaches — ' + cap(taughtGift),
                    chapterName(p.from) + ' has grown your ' + cap(taughtGift) + ' (+1).');
            }
            if (earned === 3) {
                toast('Perfect Witness — ' + chapterName(p.from),
                    'Three stars — cleanse, steadfast, and wise.');
            }
            openGate();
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

        // Deeper Witness resolved — mark the optional objective done (or
        // note the falter), then reopen the map when the overlay closes.
        document.addEventListener('witnessResolved', (e) => {
            const d = (e && e.detail) || {};
            worldMap._witnessClosing = true;
            if (d.ok && typeof d.from === 'number') {
                const g = window.game;
                if (g && g.world) {
                    g.world.witness = g.world.witness || {};
                    g.world.witness[d.from] = true;
                    try { g.saveGame(); } catch (e2) {}
                }
                toast('Deeper Witness — ' + chapterName(d.from),
                    'Answered without a net: +6 faith, +4 wisdom, +3 grace.');
            } else {
                toast('Witness Falters',
                    'One attempt only — the cleanse remains. Come back wiser.');
            }
        });
        document.addEventListener('puzzleClosed', () => {
            if (!worldMap._witnessClosing) return;
            worldMap._witnessClosing = false;
            worldMap.open();
        });

        // Door-stirs payoff (item-acquisition beat): a gift just crossed a
        // gate's threshold — name the door that opened; the next map render
        // bursts it gold. Transitions only (false → true); boot state is
        // snapshotted silently.
        const gateSat = {};
        try {
            Object.keys(GIFT_GATE).forEach((k) => { gateSat[k] = giftHas(GIFT_GATE[k]); });
        } catch (e) {}
        document.addEventListener('giftsChanged', () => {
            const stirred = [];
            Object.keys(GIFT_GATE).forEach((k) => {
                const sat = giftHas(GIFT_GATE[k]);
                if (sat && gateSat[k] === false) stirred.push(Number(k));
                gateSat[k] = sat;
            });
            if (!stirred.length) return;
            worldMap._justStirred = stirred[0];
            stirred.forEach((i) => {
                toast('A Door Stirs — ' + chapterName(i),
                    chapterName(i) + ' now opens — ' + cap(GIFT_GATE[i].gift) + ' has grown.');
            });
            if (worldMap.isOpen) worldMap.render();
        });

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
