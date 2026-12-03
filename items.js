(function () {
    'use strict';

    const CATALOG = {
        bread: { name: "Pilgrim's Bread", icon: 'fas fa-bread-slice', kind: 'consumable', desc: 'Restores 30 vitality. Shared by every table on the road.', heal: 30 },
        oil: { name: 'Oil of Gladness', icon: 'fas fa-oil-can', kind: 'consumable', desc: 'Restores 20 prayer strength.', mp: 20 },
        balm: { name: 'Balm of Gilead', icon: 'fas fa-kit-medical', kind: 'consumable', desc: 'Restores 60 vitality. Scarce, and worth saving.', heal: 60 },
        incense: { name: 'Incense of Watchfulness', icon: 'fas fa-cloud', kind: 'consumable', desc: 'Adds 35 Prayer Surge charge.', surge: 35 },
        helmet: { name: 'Broken Helmet', icon: 'fas fa-shield', kind: 'relic', desc: '+5 damage on the first strike of every battle.', firstHit: 5 },
        book: { name: 'Book of Names', icon: 'fas fa-book', kind: 'relic', desc: 'Begin each battle with 8 extra MP.', mpStart: 8 },
        key: { name: 'Key of the Lower Room', icon: 'fas fa-key', kind: 'relic', desc: '+6 damage against bosses.', bossDamage: 6 },
        lamp: { name: 'Lamp of the Narrow Way', icon: 'fas fa-sun', kind: 'relic', desc: 'Recover 5 vitality after every victory.', victoryHeal: 5 },
        stone: { name: 'Stone of Witness', icon: 'fas fa-gem', kind: 'relic', desc: 'Begin each battle with 15 Prayer Surge.', surgeStart: 15 },
        dove: { name: 'Dove Feather', icon: 'fas fa-feather', kind: 'relic', desc: 'Intercession heals 4 more each turn.', intercessionBonus: 4 },
        crown: { name: 'Crown Shard', icon: 'fas fa-star', kind: 'relic', desc: '+3 damage on every hit.', damageBonus: 3 },
        scroll: { name: 'Scroll of the First Word', icon: 'fas fa-scroll', kind: 'relic', desc: '+2 to Wisdom checks on the road.', wisdomBonus: 2 }
    };

    const FLAG_ITEMS = {
        touched_the_helmet: 'helmet',
        carried_the_book: 'book',
        asked_who_wrote_it: 'scroll',
        chose_the_blue_first: 'stone',
        refused_the_book: 'dove',
        asked_the_reader: 'bread',
        picked_up_the_sword: 'crown'
    };

    const BOSS_ITEMS = {
        despair: 'key',
        'false-prophet': 'crown',
        deceiver: 'scroll',
        accuser: 'lamp',
        'hollow-crown': 'key'
    };

    const RELIQUARY_ITEMS = ['lamp', 'key', 'crown', 'dove', 'stone', 'helmet', 'scroll', 'book'];

    const state = { owned: {}, equipped: [] };
    const MAX_EQUIPPED = 2;

    function known(id) { return Object.prototype.hasOwnProperty.call(CATALOG, id); }

    function notify(text) {
        try {
            if (window.game && typeof window.game._funToast === 'function') window.game._funToast(text);
        } catch (e) {}
    }

    function grant(id, n) {
        if (!known(id)) return false;
        const amount = Math.max(1, Number(n) || 1);
        const first = !state.owned[id];
        state.owned[id] = (state.owned[id] || 0) + amount;
        if (first && CATALOG[id].kind === 'relic' && state.equipped.length < MAX_EQUIPPED) {
            state.equipped.push(id);
        }
        notify('Found: ' + CATALOG[id].name + (amount > 1 ? ' x' + amount : ''));
        refresh();
        return true;
    }

    function count(id) { return state.owned[id] || 0; }
    function has(id) { return count(id) > 0; }

    function mods() {
        const out = {};
        state.equipped.forEach(function (id) {
            const item = CATALOG[id];
            if (!item) return;
            Object.keys(item).forEach(function (k) {
                if (['firstHit', 'mpStart', 'bossDamage', 'victoryHeal', 'surgeStart', 'intercessionBonus', 'damageBonus', 'wisdomBonus'].indexOf(k) !== -1) {
                    out[k] = (out[k] || 0) + item[k];
                }
            });
        });
        return out;
    }

    function equip(id) {
        if (!known(id) || CATALOG[id].kind !== 'relic' || !has(id)) return false;
        const at = state.equipped.indexOf(id);
        if (at !== -1) {
            state.equipped.splice(at, 1);
            refresh();
            return true;
        }
        if (state.equipped.length >= MAX_EQUIPPED) {
            notify('Relic slots full — unequip one first.');
            return false;
        }
        state.equipped.push(id);
        refresh();
        return true;
    }

    function use(id, inBattle) {
        if (!known(id) || CATALOG[id].kind !== 'consumable' || !has(id)) return false;
        const item = CATALOG[id];
        const battle = inBattle ? window.battle : null;
        const game = window.game;
        let applied = false;
        if (item.heal) {
            const target = battle || game;
            if (target && typeof target.playerHP === 'number') {
                const cap = (battle && battle.playerMaxHP) ||
                    (game && typeof game.maxHP === 'function' ? game.maxHP() : 100);
                target.playerHP = Math.min(cap, target.playerHP + item.heal);
                applied = true;
            }
        }
        if (item.mp) {
            const target = battle || game;
            if (target && typeof target.playerMP === 'number') {
                const cap = (battle && battle.playerMaxMP) ||
                    (game && typeof game.maxMP === 'function' ? game.maxMP() : 50);
                target.playerMP = Math.min(cap, target.playerMP + item.mp);
                applied = true;
            }
        }
        if (item.surge && battle) {
            battle.surge = Math.min(100, (battle.surge || 0) + item.surge);
            applied = true;
        }
        if (!applied) return false;
        state.owned[id] -= 1;
        if (state.owned[id] <= 0) delete state.owned[id];
        if (battle) {
            try {
                battle.updatePlayerStats();
                const log = document.getElementById('battle-log');
                if (log) {
                    log.innerHTML += '<div class="text-emerald-300">' + item.name + ' used.</div>';
                    log.scrollTop = log.scrollHeight;
                }
            } catch (e) {}
        } else {
            try { if (game && typeof game.updateStats === 'function') game.updateStats(); } catch (e) {}
        }
        notify(item.name + ' used.');
        refresh();
        return true;
    }

    function useInBattle(id) { return use(id, true); }

    function fromFlag(flag) {
        const id = FLAG_ITEMS[flag];
        if (id && !has(id)) grant(id, CATALOG[id].kind === 'relic' ? 1 : 2);
    }

    function fromVictory(enemy) {
        if (!enemy) return;
        grant('bread', 1);
        const chapter = window.game ? Number(window.game.currentChapter) || 0 : 0;
        grant(chapter % 2 === 0 ? 'oil' : 'incense', 1);
        const id = enemy.isBoss ? BOSS_ITEMS[enemy.type] : null;
        if (id && !has(id)) grant(id);
    }

    function fromReliquary(i) {
        const id = RELIQUARY_ITEMS[Number(i) % RELIQUARY_ITEMS.length];
        if (id && !has(id)) grant(id);
    }

    function serialize() { return { owned: Object.assign({}, state.owned), equipped: state.equipped.slice() }; }

    function restore(data) {
        state.owned = {};
        state.equipped = [];
        if (!data || typeof data !== 'object') return;
        Object.keys(data.owned || {}).forEach(function (id) {
            if (known(id) && Number(data.owned[id]) > 0) state.owned[id] = Math.floor(Number(data.owned[id]));
        });
        (Array.isArray(data.equipped) ? data.equipped : []).forEach(function (id) {
            if (known(id) && CATALOG[id].kind === 'relic' && has(id) && state.equipped.length < MAX_EQUIPPED && state.equipped.indexOf(id) === -1) {
                state.equipped.push(id);
            }
        });
        refresh();
    }

    function reset() {
        state.owned = {};
        state.equipped = [];
        refresh();
    }

    function card(id) {
        const item = CATALOG[id];
        if (!item) return '';
        const equipped = state.equipped.indexOf(id) !== -1;
        const action = item.kind === 'relic'
            ? '<button type="button" class="tdq-item-btn' + (equipped ? ' is-on' : '') + '" onclick="window.inventory.equip(\'' + id + '\')">' + (equipped ? 'Equipped' : 'Equip') + '</button>'
            : '<button type="button" class="tdq-item-btn" onclick="window.inventory.use(\'' + id + '\')">Use (' + count(id) + ')</button>';
        return '<div class="tdq-item-card' + (equipped ? ' is-equipped' : '') + '">' +
            '<div class="tdq-item-icon"><i class="' + item.icon + '"></i></div>' +
            '<div class="tdq-item-info"><div class="tdq-item-name">' + item.name + '</div>' +
            '<div class="tdq-item-desc">' + item.desc + '</div></div>' + action + '</div>';
    }

    function refresh() {
        const grid = document.getElementById('tdq-satchel-grid');
        if (grid) {
            const ids = Object.keys(state.owned).filter(function (id) { return known(id); });
            if (!ids.length) {
                grid.innerHTML = '<p class="tdq-satchel-empty">Your satchel is empty. Choose carefully on the road, and the road will give you something to carry.</p>';
            } else {
                ids.sort(function (a, b) { return (CATALOG[a].kind === CATALOG[b].kind) ? a.localeCompare(b) : (CATALOG[a].kind === 'relic' ? -1 : 1); });
                grid.innerHTML = ids.map(card).join('');
            }
            const badge = document.getElementById('tdq-satchel-count');
            if (badge) badge.textContent = ids.length;
            const slots = document.getElementById('tdq-satchel-slots');
            if (slots) slots.textContent = state.equipped.length + '/' + MAX_EQUIPPED + ' relics equipped';
        }
        const battleBar = document.getElementById('battle-items');
        if (battleBar) {
            const consumables = Object.keys(state.owned).filter(function (id) { return known(id) && CATALOG[id].kind === 'consumable'; });
            battleBar.innerHTML = consumables.length
                ? consumables.map(function (id) {
                    return '<button type="button" class="tdq-battle-item" onclick="window.inventory.useInBattle(\'' + id + '\')"><i class="' + CATALOG[id].icon + '"></i> ' + CATALOG[id].name + ' <span>(' + count(id) + ')</span></button>';
                }).join('')
                : '<span class="tdq-battle-item-empty">No provisions — the road provides after a victory.</span>';
        }
    }

    function open() {
        let overlay = document.getElementById('tdq-satchel-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'tdq-satchel-overlay';
            overlay.className = 'tdq-modal-overlay';
            overlay.innerHTML = '<div class="tdq-satchel-card">' +
                '<button type="button" class="tdq-modal-x" aria-label="Close" onclick="window.inventory.close()"><i class="fas fa-xmark"></i></button>' +
                '<h2 class="cinzel">The Satchel</h2>' +
                '<p class="tdq-satchel-sub">What you carry is what you are. Equip up to two relics; use provisions anywhere.</p>' +
                '<div class="tdq-satchel-meta"><span id="tdq-satchel-slots"></span></div>' +
                '<div id="tdq-satchel-grid" class="tdq-satchel-grid"></div>' +
                '</div>';
            document.body.appendChild(overlay);
            overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
        }
        overlay.style.display = 'flex';
        refresh();
    }

    function close() {
        const overlay = document.getElementById('tdq-satchel-overlay');
        if (overlay) overlay.style.display = 'none';
    }

    window.inventory = {
        catalog: CATALOG, grant: grant, count: count, has: has, mods: mods,
        equip: equip, use: use, useInBattle: useInBattle, fromFlag: fromFlag,
        fromVictory: fromVictory, fromReliquary: fromReliquary,
        serialize: serialize, restore: restore, reset: reset,
        open: open, close: close, refresh: refresh
    };
})();
