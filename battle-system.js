// Epic Battle System for The Divine Quest

class SpiritualBattle {
    constructor(game) {
        this.game = game;
        this.inBattle = false;
        this.currentEnemy = null;
        this.playerHP = 100;
        this.playerMP = 50;
        this.combo = 0;
        this.surge = 0; // Prayer Surge charge (0-100) — the combo finisher.
        this.battleTurn = 0;
        this.triggeredEnrages = new Set();
        this.behaviorFlags = {};
        this.playerDefenseDebuff = 0;
        this.intercessionActive = false;
        this.intercessionTurns = 0;
        this.intercessionHeal = 0;
        this.battleEnded = false;
        this.playerMaxHP = 100;
        this.playerMaxMP = 50;
        this.enemyAtkDownTurns = 0;
        this.enemyAtkDownPct = 0;
        this._insightTurns = 0;
        this.skills = this.initSkills();
        this.enemies = this.initEnemies();
    }
    
    initSkills() {
        return {
            prayer: {
                name: "Divine Prayer",
                damage: 15,
                mpCost: 5,
                type: "faith",
                description: "Plead Christ's finished victory over evil (as in a parable — pictured, not presumed)",
                cooldown: 0
            },
            wisdom: {
                name: "Sacred Wisdom",
                damage: 20,
                mpCost: 8,
                type: "wisdom", 
                description: "Use ancient knowledge to expose weaknesses",
                cooldown: 0
            },
            compassion: {
                name: "Compassion Strike",
                damage: 14,
                mpCost: 3,
                type: "compassion",
                description: "Picture mercy's triumph in Christ (as in a parable, Jas 2:13)",
                cooldown: 0,
                heal: 8
            },
            ultimate: {
                name: "Divine Intervention",
                damage: 50,
                mpCost: 25,
                type: "ultimate",
                description: "Unleash ultimate divine power",
                cooldown: 3
            },
            smite: {
                name: "Divine Smite",
                damage: 35,
                mpCost: 15,
                // Burst answer to faith-weak foes (premium prayer: 70 vs 30).
                // Was "holy" — a dead type matching no weakness anywhere.
                type: "faith",
                description: "Call down holy fire upon the enemy",
                cooldown: 1
            },
            sanctuary: {
                name: "Divine Sanctuary",
                damage: 0,
                mpCost: 12,
                type: "holy",
                description: "Invoke divine protection and heal wounds",
                cooldown: 2,
                heal: 25
            },
            intercession: {
                name: "Divine Intercession",
                damage: 0,
                mpCost: 10,
                type: "faith",
                description: "Invoke continuous healing for 3 turns",
                cooldown: 3,
                heal: 0,
                hot: 8,
                hotTurns: 3
            },
            sword: {
                name: "Sword of the Spirit",
                damage: 30,
                mpCost: 14,
                type: "ultimate",
                description: "The piercing word that shatters all defenses",
                cooldown: 2,
                pierce: true
            },
            // Tree-taught techniques (progression-system.js unlocks them).
            rebuke: {
                name: "Word of Rebuke",
                damage: 0,
                mpCost: 8,
                type: "faith",
                description: "Name the lie — its blows fall weak for 3 turns",
                cooldown: 3,
                debuff: true
            },
            insight: {
                name: "Discerning Word",
                damage: 0,
                mpCost: 6,
                type: "wisdom",
                description: "Read the pattern — +50% damage for your next 2 strikes",
                cooldown: 2,
                buff: true
            },
            bread: {
                name: "Bread of Life",
                damage: 0,
                mpCost: 10,
                type: "compassion",
                description: "Heal 25 HP and restore 15 MP",
                cooldown: 3,
                heal: 25,
                mpRestore: 15
            }
        };
    }
    
    initEnemies() {
        return [
            {
                name: "Shadow of Doubt",
                hp: 50,
                maxHp: 50,
                damage: 8,
                type: "doubt",
                description: "A manifestation of uncertainty and fear",
                weakness: "faith",
                reward: { faith: 10, wisdom: 5, compassion: 5 }
            },
            {
                name: "Beast of Ignorance", 
                hp: 80,
                maxHp: 80,
                damage: 12,
                type: "ignorance",
                description: "Blind rage against divine truth",
                weakness: "wisdom",
                reward: { faith: 5, wisdom: 15, compassion: 5 }
            },
            {
                name: "Demon of Apathy",
                hp: 100,
                maxHp: 100,
                damage: 15,
                type: "apathy",
                description: "Cold indifference to all that is sacred",
                weakness: "compassion",
                reward: { faith: 5, wisdom: 5, compassion: 15 }
            },
            {
                name: "Archdemon of Despair",
                hp: 180,
                maxHp: 180,
                damage: 22,
                defense: 12,
                type: "despair",
                description: "The ultimate enemy of hope and faith",
                weakness: "ultimate",
                isBoss: true,
                phase2: false,
                reward: { faith: 25, wisdom: 25, compassion: 25 }
            },
            {
                name: "Doubter",
                hp: 120,
                maxHp: 120,
                damage: 18,
                type: "doubt2",
                description: "A persistent whisper of uncertainty",
                weakness: "faith",
                reward: { faith: 15, wisdom: 8, compassion: 7 }
            },
            {
                name: "Tempter",
                hp: 140,
                maxHp: 140,
                damage: 20,
                type: "temptation",
                description: "Seduces with promises of easy power",
                weakness: "wisdom",
                reward: { faith: 8, wisdom: 15, compassion: 7 }
            },
            {
                name: "Accuser",
                hp: 160,
                maxHp: 160,
                damage: 22,
                type: "accusation",
                description: "Points out every flaw and failure",
                weakness: "compassion",
                reward: { faith: 7, wisdom: 8, compassion: 15 }
            },
            {
                name: "Pharisee",
                hp: 120,
                maxHp: 120,
                damage: 10,
                defense: 25,
                type: "pharisee",
                behavior: "wall",
                description: "An immovable wall of rigid tradition",
                weakness: "wisdom",
                reward: { faith: 8, wisdom: 15, compassion: 5 }
            },
            {
                name: "Legion",
                hp: 170,
                maxHp: 170,
                damage: 18,
                defense: 10,
                type: "legion",
                behavior: "summon",
                description: "A horde of dark spirits bound as one",
                weakness: "faith",
                reward: { faith: 12, wisdom: 5, compassion: 10 }
            },
            {
                name: "False Prophet",
                hp: 130,
                maxHp: 130,
                damage: 14,
                defense: 8,
                type: "false-prophet",
                behavior: "debuff",
                description: "Twists truth to drain the spirit",
                weakness: "ultimate",
                reward: { faith: 5, wisdom: 10, compassion: 15 }
            },
            {
                name: "The Deceiver",
                hp: 130,
                maxHp: 130,
                damage: 16,
                type: "deceiver",
                description: "Masters of illusion and evasion",
                weakness: "wisdom",
                evasion: 0.25,
                reward: { faith: 8, wisdom: 12, compassion: 5 }
            },
            {
                name: "The Accuser",
                hp: 150,
                maxHp: 150,
                damage: 18,
                type: "accuser",
                description: "Whispers condemnations that weaken the spirit",
                weakness: "compassion",
                behavior: "debuff",
                reward: { faith: 5, wisdom: 8, compassion: 15 }
            },
            {
                name: "The Sorrower",
                hp: 120,
                maxHp: 120,
                damage: 14,
                type: "sorrow",
                description: "Feeds on compassion, leaving only grief",
                weakness: "faith",
                behavior: "drain",
                reward: { faith: 15, wisdom: 5, compassion: 10 }
            },
            {
                name: "The Rationalist",
                hp: 110,
                maxHp: 110,
                damage: 16,
                type: "rationalist",
                description: "Denies the supernatural, explaining away every miracle",
                weakness: "faith",
                behavior: "reduce-wisdom-gain",
                reward: { faith: 12, wisdom: 5, compassion: 8 }
            },
            {
                name: "The Scoffer",
                hp: 100,
                maxHp: 100,
                damage: 14,
                type: "scoffer",
                description: "Mocks your beliefs and amplifies doubt",
                weakness: "compassion",
                behavior: "scoffer-debuff",
                reward: { faith: 10, wisdom: 8, compassion: 12 }
            },
            {
                name: "The Indoctrinator",
                hp: 130,
                maxHp: 130,
                damage: 12,
                defense: 8,
                type: "indoctrinator",
                description: "Charms and confuses the faithful into error",
                weakness: "wisdom",
                behavior: "indoctrinate",
                reward: { faith: 5, wisdom: 18, compassion: 5 }
            },
            {
                // Deeper Witness duel only (world-map.js) — never picked by
                // the chapter pool: its index sits past the random-pool cap.
                name: "Witness Shade",
                hp: 130,
                maxHp: 130,
                damage: 18,
                defense: 10,
                evasion: 0.15,
                type: "witness-shade",
                description: "A veiled challenger that tests whether conviction survives being seen",
                weakness: "compassion",
                reward: { faith: 6, wisdom: 4, compassion: 0 }
            }
        ];
    }
    
    startBattle(enemyType = 'random') {
        if (this.inBattle) return;
        
        this.inBattle = true;
        // Trial flag (world-map.js): marks a placed location battle so the
        // world layer reacts to its outcome; probe/random battles stay false.
        this._trialBattle = !!this._pendingTrialFlag;
        this._pendingTrialFlag = false;
        // Witness flag (world-map.js): the optional Deeper Witness is a real
        // duel too — the world layer routes its outcome by this marker.
        this._witnessBattle = !!this._pendingWitnessFlag;
        this._pendingWitnessFlag = false;
        this.lastOutcome = null;
        // Persistent vitals: the pilgrim enters combat carrying HP/MP from
        // the road (the map restores), not a fresh 100/50 every fight.
        this.playerMaxHP = (this.game && typeof this.game.maxHP === 'function')
            ? Math.max(100, this.game.maxHP()) : 100;
        this.playerMaxMP = (this.game && typeof this.game.maxMP === 'function')
            ? Math.max(50, this.game.maxMP()) : 50;
        if (this.game && typeof this.game.playerHP === 'number') this.playerHP = this.game.playerHP;
        if (this.game && typeof this.game.playerMP === 'number') this.playerMP = this.game.playerMP;
        this.playerHP = Math.max(0, Math.min(this.playerHP, this.playerMaxHP));
        this.playerMP = Math.max(0, Math.min(this.playerMP, this.playerMaxMP));
        this.battleTurn = 0;
        this.combo = 0;
        this.surge = 0;
        this._enemyTurnSeq = 0;
        this._deceiverStrikes = 0;
        this._comboTechs = new Set();
        try {
            const mods = window.inventory ? window.inventory.mods() : {};
            this._relicFirstHit = mods.firstHit || 0;
            this._relicDamageBonus = mods.damageBonus || 0;
            this._relicBossDamage = mods.bossDamage || 0;
            this._relicIntercession = mods.intercessionBonus || 0;
            this._relicVictoryHeal = mods.victoryHeal || 0;
            if (mods.mpStart) this.playerMP = Math.min(this.playerMaxMP, this.playerMP + mods.mpStart);
            if (mods.surgeStart) this.surge = Math.min(100, this.surge + mods.surgeStart);
        } catch (e) {}
        // Grace-shop boons read live so a purchased perk applies this battle.
        try {
            const qp = window.questPerks || {};
            this._relicFirstHit = (this._relicFirstHit || 0) + (Number(qp.firstHitBonus) || 0);
            this.surge = Math.min(100, this.surge + (Number(qp.surgeHeadStart) || 0));
            this.enemyAtkDownTurns = 0;
            this.enemyAtkDownPct = 0;
            this._insightTurns = 0;
        } catch (e) {}
        this.battleEnded = false;
        this.triggeredEnrages = new Set();
        this.behaviorFlags = {};
        this.playerDefenseDebuff = 0;
        this.intercessionActive = false;
        this.intercessionTurns = 0;
        this.intercessionHeal = 0;
        // Fun layer (1.4.0-1.5.0, deterministic): crit hit counter (_funHits,
        // every 3rd damaging hit crits). Overcharge needs no counter — it is
        // MP-gated (>=30 at hit start).
        this._funHits = 0;
        // Cooldown fix: per-battle remaining-turn counters (the old check read
        // the static skill config, so every cooldown skill was locked forever).
        this.cooldowns = {};
        // Enemy intents (Spire-style perfect information, deterministic): the
        // foe's pattern is strike/strike/heavy by turn count — telegraphed in
        // the enemy panel, executed verbatim. No RNG added.
        this.intentTurn = 0;
        this.intentKind = 'strike';
        
        // Select enemy — random encounters never roll bosses (a 200HP
        // Archdemon from a 15%-per-choice stroll is a death wall, not a duel;
        // bosses arrive via trials, NG+ stalk, and explicit summons).
        if (enemyType === 'random') {
            const pool = this.enemies.filter((e, i) => !e.isBoss && i < Math.min(13, Math.floor(this.game.currentChapter) + 1));
            const list = pool.length ? pool : this.enemies.slice(0, 1);
            // Deterministic rotation: encounters walk the eligible roster in
            // order (offset by chapter), never repeating until it wraps.
            this._encounterSeq = (this._encounterSeq || 0) + 1;
            const pick = (this._encounterSeq + (this.game ? this.game.currentChapter : 0)) % list.length;
            this.currentEnemy = {...list[pick]};
        } else {
            this.currentEnemy = {...this.enemies.find(e => e.type === enemyType)};
        }
        
        this.createBattleUI();
        this.showBattleIntro();
        try { if (window.inventory) window.inventory.refresh(); } catch (e) {}
    }
    
    _skillButton(name, icon, label, sub, color) {
        const unlocked = this._skillUnlocked(name);
        if (!unlocked) {
            return '<button data-skill="' + name + '" type="button" disabled class="tdq-skill-locked p-3 rounded-lg" title="Unlock in the Skill Tree">' +
                '<div class="font-bold"><i class="fas fa-lock"></i> ' + label + '</div>' +
                '<div class="text-xs">Locked — Skill Tree</div></button>';
        }
        return '<button data-skill="' + name + '" onclick="window.battle.useSkill(\'' + name + '\')" class="' + color + ' text-white p-3 rounded-lg transition-all transform hover:scale-105">' +
            '<div class="font-bold"><i class="fas ' + icon + '"></i> ' + label + '</div>' +
            '<div class="text-xs">' + sub + '</div><span class="cd-pip"></span></button>';
    }

    _skillUnlocked(name) {
        if (name === 'rebuke' || name === 'insight' || name === 'bread') {
            try {
                return !!(window.progressionSystem &&
                    typeof window.progressionSystem.hasBattleSkill === 'function' &&
                    window.progressionSystem.hasBattleSkill(name));
            } catch (e) { return false; }
        }
        return true;
    }

    createBattleUI() {
        const overlay = document.createElement('div');
        overlay.className = 'fixed inset-0 bg-gradient-to-br from-purple-900 via-black to-blue-900 flex items-center justify-center z-50';
        overlay.id = 'battle-overlay';
        overlay.innerHTML = `
            <div class="bg-black bg-opacity-80 rounded-2xl p-8 max-w-4xl w-full mx-4 border-2 border-purple-500 shadow-2xl">
                <!-- Battle Header -->
                <div class="text-center mb-6">
                    <h2 class="text-3xl font-bold text-red-500 mb-2"><i class="fas fa-khanda"></i> SPIRITUAL COMBAT <i class="fas fa-khanda"></i></h2>
                    <div class="text-yellow-400">Turn ${this.battleTurn + 1} | Combo: <span id="combo">0</span>x</div>
                </div>
                
                <!-- Battle Arena -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <!-- Enemy Section -->
                    <div class="text-center">
                        <div class="text-6xl mb-2" id="enemy-emoji">👹</div>
                        <h3 class="text-xl font-bold text-red-400 mb-2" id="enemy-name">${this.currentEnemy.name}</h3>
                        <div class="bg-gray-800 rounded-lg p-2 mb-2">
                            <div class="text-sm text-gray-400 mb-1">HP: <span id="enemy-hp">${this.currentEnemy.hp}</span>/${this.currentEnemy.maxHp}</div>
                            <div class="w-full bg-gray-700 rounded-full h-4">
                                <div class="bg-red-500 h-4 rounded-full transition-all duration-300" id="enemy-hp-bar" style="width: ${(this.currentEnemy.hp / this.currentEnemy.maxHp) * 100}%"></div>
                            </div>
                            <div class="text-sm mt-1">Intent: <span id="enemy-intent"></span></div>
                        </div>
                        <p class="text-xs text-gray-400 italic">${this.currentEnemy.description}</p>
                    </div>
                    
                    <!-- VS -->
                    <div class="flex items-center justify-center">
                        <div class="text-4xl text-yellow-400 font-bold animate-pulse">VS</div>
                    </div>
                    
                    <!-- Player Section -->
                    <div class="text-center">
                        <div class="text-6xl mb-2"><i class="fas fa-pray text-blue-200"></i></div>
                        <h3 class="text-xl font-bold text-blue-400 mb-2">Divine Warrior</h3>
                        <div class="bg-gray-800 rounded-lg p-2 mb-2">
                            <div class="text-sm text-gray-400 mb-1">HP: <span id="player-hp">${this.playerHP}</span>/<span id="player-hp-max">${this.playerMaxHP}</span></div>
                            <div class="w-full bg-gray-700 rounded-full h-4 mb-2">
                                <div class="bg-green-500 h-4 rounded-full transition-all duration-300" id="player-hp-bar" style="width: ${(this.playerHP / this.playerMaxHP) * 100}%"></div>
                            </div>
                            <div class="text-sm text-gray-400 mb-1">MP: <span id="player-mp">${this.playerMP}</span>/<span id="player-mp-max">${this.playerMaxMP}</span></div>
                            <div class="w-full bg-gray-700 rounded-full h-4 mb-2">
                                <div class="bg-blue-500 h-4 rounded-full transition-all duration-300" id="player-mp-bar" style="width: ${(this.playerMP / this.playerMaxMP) * 100}%"></div>
                            </div>
                            <div class="text-sm text-gray-400 mb-1">Prayer Surge: <span id="surge-val">0</span>%</div>
                            <div class="w-full bg-gray-700 rounded-full h-4">
                                <div class="bg-gradient-to-r from-amber-500 to-orange-600 h-4 rounded-full transition-all duration-300" id="surge-bar" style="width: 0%"></div>
                            </div>
                            <div id="tdq-buff-line" class="text-xs text-amber-200 mt-1"></div>
                        </div>
                    </div>
                </div>
                
                <!-- Skills -->
                <div class="grid grid-cols-3 md:grid-cols-6 gap-3 mb-6">
                    <button data-skill="prayer" onclick="window.battle.useSkill('prayer')" class="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg transition-all transform hover:scale-105">
                        <div class="font-bold"><i class="fas fa-pray"></i> Prayer</div>
                        <div class="text-xs">15 DMG | 5 MP</div>
                        <span class="cd-pip"></span>
                    </button>
                    <button data-skill="wisdom" onclick="window.battle.useSkill('wisdom')" class="bg-yellow-600 hover:bg-yellow-700 text-white p-3 rounded-lg transition-all transform hover:scale-105">
                        <div class="font-bold"><i class="fas fa-book-open"></i> Wisdom</div>
                        <div class="text-xs">20 DMG | 8 MP</div>
                        <span class="cd-pip"></span>
                    </button>
                    <button data-skill="compassion" onclick="window.battle.useSkill('compassion')" class="bg-green-600 hover:bg-green-700 text-white p-3 rounded-lg transition-all transform hover:scale-105">
                        <div class="font-bold"><i class="fas fa-heart"></i> Compassion</div>
                        <div class="text-xs">14 DMG + 8 Heal | 3 MP</div>
                        <span class="cd-pip"></span>
                    </button>
                    <button data-skill="ultimate" onclick="window.battle.useSkill('ultimate')" class="bg-purple-600 hover:bg-purple-700 text-white p-3 rounded-lg transition-all transform hover:scale-105">
                        <div class="font-bold"><i class="fas fa-wand-magic-sparkles"></i> Ultimate</div>
                        <div class="text-xs">50 DMG | 25 MP</div>
                        <span class="cd-pip"></span>
                    </button>
                    <button data-skill="smite" onclick="window.battle.useSkill('smite')" class="bg-red-600 hover:bg-red-700 text-white p-3 rounded-lg transition-all transform hover:scale-105">
                        <div class="font-bold"><i class="fas fa-fire"></i> Smite</div>
                        <div class="text-xs">35 DMG | 15 MP</div>
                        <span class="cd-pip"></span>
                    </button>
                    <button data-skill="sanctuary" onclick="window.battle.useSkill('sanctuary')" class="bg-indigo-600 hover:bg-indigo-700 text-white p-3 rounded-lg transition-all transform hover:scale-105">
                        <div class="font-bold"><i class="fas fa-shield-halved"></i> Sanctuary</div>
                        <div class="text-xs">25 Heal | 12 MP</div>
                        <span class="cd-pip"></span>
                    </button>
                    <button data-skill="intercession" onclick="window.battle.useSkill('intercession')" class="bg-pink-600 hover:bg-pink-700 text-white p-3 rounded-lg transition-all transform hover:scale-105">
                        <div class="font-bold"><i class="fas fa-dove"></i> Intercession</div>
                        <div class="text-xs">8 HP/turn x3 | 10 MP</div>
                        <span class="cd-pip"></span>
                    </button>
                    <button data-skill="sword" onclick="window.battle.useSkill('sword')" class="bg-orange-600 hover:bg-orange-700 text-white p-3 rounded-lg transition-all transform hover:scale-105">
                        <div class="font-bold"><i class="fas fa-khanda"></i> Sword of Spirit</div>
                        <div class="text-xs">30 DMG | 14 MP</div>
                        <span class="cd-pip"></span>
                    </button>
                    ${this._skillButton('rebuke', 'fa-hand-fist', 'Rebuke', 'Atk -30% | 3 turns | 8 MP', 'bg-indigo-700 hover:bg-indigo-800')}
                    ${this._skillButton('insight', 'fa-eye', 'Insight', '+50% dmg | 2 hits | 6 MP', 'bg-amber-700 hover:bg-amber-800')}
                    ${this._skillButton('bread', 'fa-bread-slice', 'Bread', '+25 HP / +15 MP | 10 MP', 'bg-emerald-700 hover:bg-emerald-800')}
                </div>

                <!-- Prayer Surge finisher (combo tech) -->
                <div class="mb-4">
                    <button id="surge-finisher" onclick="window.battle.useSurge()" disabled
                        class="w-full p-3 rounded-lg font-bold text-white transition-all opacity-40 cursor-not-allowed"
                        style="background: linear-gradient(90deg,#b45309,#c2410c);">
                        <i class="fas fa-fire text-xl"></i> PRAYER SURGE
                        <span id="surge-finisher-sub" class="block text-xs font-normal opacity-80">Charge the surge with chained prayers and combo techs</span>
                    </button>
                </div>
                
                <!-- Battle items -->
                <div id="battle-items" class="tdq-battle-items"></div>

                <!-- Battle Log -->
                <div class="bg-gray-800 rounded-lg p-4 h-32 overflow-y-auto" id="battle-log">
                    <div class="text-yellow-400">⚔️ Battle Started! ${this.currentEnemy.name} appears!</div>
                </div>
                
                <!-- Flee Button -->
                <div class="text-center mt-4">
                    <button onclick="window.battle.flee()" class="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg">
                        <i class="fas fa-person-running"></i> Flee (Lose Progress)
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(overlay);
        window.battle = this;
        try { this.updateCooldownUI(); } catch (e) {}
    }
    
    showBattleIntro() {
        // Pilgrim's-Progress style allegory (2.5.0): this combat pictures
        // dependence on Christ's finished victory (Eph 6:12) — never magic words.
        const log = document.getElementById('battle-log');
        log.innerHTML = `<div class="text-yellow-400 animate-pulse">⚔️ A wild ${this.currentEnemy.name} appears!</div><div class="text-indigo-300 italic">As in a parable — prayer here pictures trust in Christ's finished victory, never a spell that compels Him.</div>`;
        try { this.renderIntent(); } catch (e) {}
        // One-time intent tutorial (localStorage flag; log-only, suite-safe).
        try {
            let seen = null;
            try { seen = localStorage.getItem('tdq_saw_intent'); } catch (e) {}
            if (!seen) {
                log.innerHTML += `<div class="text-indigo-200 italic">👁️ Watch its intent above its health — when it gathers (💢), strike hard or weather it.</div>`;
                try { localStorage.setItem('tdq_saw_intent', '1'); } catch (e) {}
            }
        } catch (e) {}
        
        setTimeout(() => {
            log.innerHTML += `<div class="text-gray-400">${this.currentEnemy.description}</div>`;
            log.scrollTop = log.scrollHeight;
        }, 1000);
    }
    
    useSkill(skillName) {
        if (!this.inBattle) return;
        
        const skill = this.skills[skillName];
        const log = document.getElementById('battle-log');
        if (!skill) return;

        // Tree-taught skills stay locked until their node is purchased.
        if (!this._skillUnlocked(skillName)) {
            log.innerHTML += `<div class="text-gray-400">${skill.name} is locked — unlock it in the Skill Tree.</div>`;
            log.scrollTop = log.scrollHeight;
            return;
        }
        
        // Check MP
        if (this.playerMP < skill.mpCost) {
            log.innerHTML += `<div class="text-red-400">${window.I18N.t("Not enough MP! Need")} ${skill.mpCost} MP</div>`;
            log.scrollTop = log.scrollHeight;
            return;
        }
        
        // Check cooldown (per-battle remaining turns — the static config
        // value is the duration, not the state).
        const cdLeft = (this.cooldowns && this.cooldowns[skillName]) || 0;
        if (cdLeft > 0) {
            log.innerHTML += `<div class="text-red-400">${window.I18N.t("Skill on cooldown for")} ${cdLeft} ${window.I18N.t("turns!")}</div>`;
            log.scrollTop = log.scrollHeight;
            return;
        }
        
        // Use skill
        // Risk/reward overcharge (1.5.0, deterministic, no RNG): if MP>=30 at
        // hit start and the skill deals damage, burn 8 extra MP for +4 damage.
        // Opt out by spending down (sanctuary/intercession). No modal — pure
        // log line so suites stay deterministic. Reduced-motion safe (no FX).
        const funOvercharge = (this.playerMP >= 30) && ((skill.damage || 0) > 0);
        this.playerMP -= skill.mpCost;
        if (funOvercharge) {
            this.playerMP = Math.max(0, this.playerMP - 8);
        }
        // Start this skill's cooldown countdown (ticks down each enemy turn).
        try {
            if (!this.cooldowns) this.cooldowns = {};
            if (skill.cooldown > 0) this.cooldowns[skillName] = skill.cooldown;
        } catch (e) {}
        this.updatePlayerStats();
        
        // Intercession: heal over time
        if (skillName === 'intercession') {
            this.intercessionActive = true;
            this.intercessionTurns = skill.hotTurns;
            this.intercessionHeal = skill.hot + (this._relicIntercession || 0);
            log.innerHTML += `<div class="text-pink-400 font-bold">${window.I18N.t("Divine Intercession begins! Healing")} ${skill.hot} ${window.I18N.t("HP per turn for")} ${skill.hotTurns} ${window.I18N.t("turns.")}</div>`;
            log.scrollTop = log.scrollHeight;
            setTimeout(() => this.enemyTurn(), 1000);
            return;
        }

        // Mercy (1.6.0, deterministic, no RNG, no JSON): a compassion strike
        // against a foe at death's door (hp<=8 at hit start) spares rather
        // than slays — set hp 0, flag spared, +5 compassion formation bonus,
        // then resolve as victory. Weakness x2 + SUPER EFFECTIVE path above
        // is untouched; smoke prayer-spams so this never fires there.
        if (skillName === 'compassion' && this.currentEnemy && (Number(this.currentEnemy.hp) || 0) <= 8 && (Number(this.currentEnemy.hp) || 0) > 0) {
            this.currentEnemy.hp = 0;
            this._funSpared = true;
            try { if (this.game && this.game.flags && typeof this.game.flags.add === 'function') this.game.flags.add('spared'); } catch (e) {}
            log.innerHTML += `<div class="text-emerald-300 font-bold">🤲 Spared — mercy triumphs (Jas 2:13)</div>`;
            try { if (window.divineAudio && typeof window.divineAudio.play === 'function') window.divineAudio.play('battle-hit'); } catch (e) {}
            if (skill.heal) {
                this.playerHP = Math.min(this.playerMaxHP, this.playerHP + skill.heal);
                log.innerHTML += `<div class="text-green-400">${window.I18N.t("You healed")} ${skill.heal} HP!</div>`;
            }
            try { this.updateEnemyStats(); } catch (e) {}
            log.scrollTop = log.scrollHeight;
            // Compassion formation bonus before victory rewards (clamped).
            try {
                if (this.game && this.game.playerStats) {
                    this.game.playerStats.compassion = Math.min(100, Math.max(0, (Number(this.game.playerStats.compassion) || 0) + 5));
                    this.game.updateStats();
                }
            } catch (e) {}
            try { if (this.game && typeof this.game._funToast === 'function') this.game._funToast('🤲 Spared — mercy triumphs (Jas 2:13)', null); } catch (e) {}
            this.victory();
            return;
        }
        
        // Heal-only path (sanctuary: damage 0): skip the damage block
        // entirely so a heal can never chip the enemy via the max(1, ...)
        // floor. No combo, no victory check — then the enemy answers.
        if (!skill.damage || skill.damage <= 0) {
            log.innerHTML += `<div class="text-blue-400">You invoked ${skill.name}!</div>`;
            if (skill.heal) {
                this.playerHP = Math.min(this.playerMaxHP, this.playerHP + skill.heal);
                log.innerHTML += `<div class="text-green-400">${window.I18N.t("You healed")} ${skill.heal} HP!</div>`;
            }
            if (skill.mpRestore) {
                this.playerMP = Math.min(this.playerMaxMP, this.playerMP + skill.mpRestore);
                log.innerHTML += `<div class="text-blue-300">Spiritual energy restored: +${skill.mpRestore} MP.</div>`;
            }
            // Tree-taught techniques: rebuke weakens the foe, insight sharpens
            // your next strikes. Both are deterministic turn counters.
            if (skillName === 'rebuke') {
                this.enemyAtkDownTurns = 3;
                this.enemyAtkDownPct = 0.3;
                log.innerHTML += `<div class="text-indigo-300 font-bold">The lie is named. Its blows fall weak for 3 turns.</div>`;
            }
            if (skillName === 'insight') {
                this._insightTurns = 3;
                log.innerHTML += `<div class="text-amber-300 font-bold">The pattern shows. Your next 2 strikes cut deeper (+50%).</div>`;
            }
            try {
                const tune = skillName === 'rebuke' ? 'scripture'
                    : skillName === 'insight' ? 'revelation'
                    : skillName === 'bread' ? 'prayer' : null;
                if (tune && window.divineAudio && typeof window.divineAudio.play === 'function') {
                    window.divineAudio.play(tune);
                }
            } catch (e) {}
            try { this.updatePlayerStats(); } catch (e) {}
            // Defensive prayers still bank a little surge (they cost MP/time).
            this._chargeSurge(8, log);
            log.scrollTop = log.scrollHeight;
            setTimeout(() => this.enemyTurn(), 1500);
            return;
        }

        // Calculate damage
        let damage = skill.damage;
        if (damage > 0) {
            damage += (this._relicDamageBonus || 0) + (this.currentEnemy.isBoss ? (this._relicBossDamage || 0) : 0);
            if (this._relicFirstHit && this.battleTurn === 0) {
                damage += this._relicFirstHit;
                this._relicFirstHit = 0;
                log.innerHTML += '<div class="text-amber-300">Broken Helmet strikes first.</div>';
            }
        }
        // Fun layer (1.4.0-1.5.0): last-stand check at hit start (HP<=25, deterministic, no RNG).
        const funLastStand = (this.playerHP <= 25) && ((skill.damage || 0) > 0);
        
        // Apply enemy defense (unless piercing)
        const enemyDefense = this.currentEnemy.defense || 0;
        if (!skill.pierce) {
            damage = Math.max(1, damage - Math.floor(enemyDefense / 2));
        }
        
        // Weakness bonus
        if (skill.type === this.currentEnemy.weakness) {
            damage *= 2;
            log.innerHTML += `<div class="text-green-400">${window.I18N.t("💥 SUPER EFFECTIVE! Weakness exploited!")}</div>`;
        }
        
        // Combo bonus
        if (this.combo > 0) {
            damage = Math.floor(damage * (1 + (this.combo * 0.1)));
            log.innerHTML += `<div class="text-yellow-400">${window.I18N.t("⚡ Combo x")}${this.combo + 1}${window.I18N.t(" bonus!")}</div>`;
        }

        // Prayer Surge charge: every damaging hit banks surge (combo techs
        // below add big bursts). Deterministic, no RNG.

        // Fun layer (1.4.0-1.5.0): last stand + deterministic crits + overcharge,
        // applied after weakness x2 + combo scaling (untouched above). No RNG.
        // Thresholds: last stand +5 at HP<=25 (hit start), crit 1.5x every 3rd
        // damaging hit per battle (_funHits%3==0), overcharge +4 when MP>=30.
        if (funOvercharge) {
            damage += 4;
            log.innerHTML += `<div class="text-cyan-300 font-bold">⚡ Overcharge +4 (8 MP)</div>`;
            try { if (window.divineAudio && typeof window.divineAudio.play === 'function') window.divineAudio.play('battle-hit'); } catch (e) {}
        }
        if (funLastStand) {
            damage += 5;
            log.innerHTML += `<div class="text-orange-400 font-bold">⚔️ Last stand +5</div>`;
        }
        if ((skill.damage || 0) > 0) {
            this._funHits = (this._funHits || 0) + 1;
            if (this._funHits % 3 === 0) {
                damage = Math.round(damage * 1.5);
                log.innerHTML += `<div class="text-yellow-300 font-bold">💥 CRIT! Heaven strikes true!</div>`;
                try { if (window.divineAudio && typeof window.divineAudio.play === 'function') window.divineAudio.play('battle-hit'); } catch (e) {}
            }
            if (this._insightTurns > 0) {
                damage = Math.round(damage * 1.5);
                log.innerHTML += `<div class="text-amber-300 font-bold">Insight — the pattern breaks (+50%).</div>`;
            }
        }
        
        // Deceiver evasion: every third strike against it slips away, so the
        // pattern is learnable instead of a dice roll.
        this._deceiverStrikes = (this._deceiverStrikes || 0) + 1;
        if (this.currentEnemy.type === 'deceiver' && (this.currentEnemy.evasion || 0) > 0
            && this._deceiverStrikes % 3 === 0) {
            damage = 0;
            log.innerHTML += `<div class="text-purple-400 font-bold">${window.I18N.t("💨 The Deceiver vanishes in a cloud of illusion! Your attack misses!")}</div>`;
        }
        
        // Apply damage
        this.currentEnemy.hp -= damage;
        this.combo++;

        // Prayer Surge: bank charge from a landed hit, then check for a
        // combo tech — a milestone finisher that rewards a sustained chain.
        this._chargeSurge(12 + Math.min(this.combo, 8) * 2, log);
        this._checkComboTech(log);

        log.innerHTML += `<div class="text-blue-400">${window.I18N.t("You used")} ${skill.name} ${window.I18N.t("for")} ${damage} ${window.I18N.t("damage!")}</div>`;
        
        // Visual effect hook - every landed strike gets a slash, damage
        // number and impact, not just Smite.
        if (damage > 0 && window.visualEffects && window.visualEffects.triggerAttackEffect) {
            window.visualEffects.triggerAttackEffect('player', 'enemy', damage);
        }
        
        // Heal effect
        if (skill.heal) {
            this.playerHP = Math.min(this.playerMaxHP, this.playerHP + skill.heal);
            log.innerHTML += `<div class="text-green-400">${window.I18N.t("You healed")} ${skill.heal} HP!</div>`;
        }
        
        this.updateEnemyStats();
        log.scrollTop = log.scrollHeight;
        
        // Check victory
        if (this.currentEnemy.hp <= 0) {
            this.victory();
            return;
        }
        
        // Enemy turn
        setTimeout(() => this.enemyTurn(), 1500);
    }

    // --- Prayer Surge (deterministic finisher; no RNG) ---
    // Every damaging hit banks surge; landing a combo milestone also fires a
    // combo tech that banks a big burst. At 100% the finisher unlocks.
    _chargeSurge(amount, log) {
        const before = this.surge;
        this.surge = Math.min(100, this.surge + amount);
        if (this.surge !== before) {
            try { this.updateSurge(); } catch (e) {}
        }
    }

    _checkComboTech(log) {
        // Combo techs fire once per milestone per battle (tracked in a Set).
        if (!this._comboTechs) this._comboTechs = new Set();
        const combo = this.combo;
        const techs = {
            3:  { name: 'Combo Tech — Triune Strike', surge: 18, dmg: 'The prayer lands as Father, Son, and Spirit as one.' },
            5:  { name: 'Combo Tech — Cloud of Witnesses', surge: 24, dmg: 'A great cloud cheers you on; your surge leaps.' },
            8:  { name: 'Combo Tech — Thunder of Heaven', surge: 32, dmg: 'The heavens ring out; your surge nearly fills.' }
        };
        const tech = techs[combo];
        if (tech && !this._comboTechs.has(combo)) {
            this._comboTechs.add(combo);
            if (log) {
                log.innerHTML += `<div class="text-amber-300 font-bold">🔥 ${tech.name}! ${tech.dmg} (+${tech.surge}% surge)</div>`;
                log.scrollTop = log.scrollHeight;
            }
            this._chargeSurge(tech.surge, log);
        }
    }

    useSurge() {
        if (!this.inBattle || this.battleEnded) return;
        const log = document.getElementById('battle-log');
        if (this.surge < 100) {
            if (log) {
                log.innerHTML += `<div class="text-orange-300">Your surge is at ${Math.floor(this.surge)}% — chain prayers and land combo techs to fill it.</div>`;
                log.scrollTop = log.scrollHeight;
            }
            return;
        }
        // Unleash: full-charge finisher. Pierces defense, hits hard, heals.
        this.surge = 0;
        try { this.updateSurge(); } catch (e) {}
        let damage = 55;
        damage += (this._relicDamageBonus || 0) + (this.currentEnemy.isBoss ? (this._relicBossDamage || 0) : 0);
        const enemyDefense = this.currentEnemy.defense || 0;
        damage = Math.max(1, damage - Math.floor(enemyDefense / 2));
        if (this.combo > 0) damage = Math.floor(damage * (1 + this.combo * 0.05));
        this.currentEnemy.hp -= damage;
        this.playerHP = Math.min(this.playerMaxHP, this.playerHP + 20);
        if (log) {
            log.innerHTML += `<div class="text-amber-200 text-lg font-bold animate-pulse">🔥 PRAYER SURGE! You unleash the fullness of your faith for ${damage} damage and recover 20 HP!</div>`;
            log.scrollTop = log.scrollHeight;
        }
        try { if (window.divineAudio && typeof window.divineAudio.play === 'function') window.divineAudio.play('battle-hit'); } catch (e) {}
        try { this.updateEnemyStats(); this.updatePlayerStats(); } catch (e) {}
        if (this.currentEnemy.hp <= 0) { this.victory(); return; }
        setTimeout(() => this.enemyTurn(), 1500);
    }

    updateSurge() {
        const bar = document.getElementById('surge-bar');
        const val = document.getElementById('surge-val');
        const btn = document.getElementById('surge-finisher');
        const sub = document.getElementById('surge-finisher-sub');
        const pct = Math.max(0, Math.min(100, this.surge));
        if (bar) bar.style.width = pct + '%';
        if (val) val.textContent = Math.floor(pct);
        if (btn) {
            const ready = pct >= 100;
            btn.disabled = !ready;
            btn.style.opacity = ready ? '1' : '0.4';
            btn.style.cursor = ready ? 'pointer' : 'not-allowed';
            if (ready) btn.classList.add('animate-pulse'); else btn.classList.remove('animate-pulse');
        }
        if (sub) {
            sub.textContent = pct >= 100
                ? 'Unleash — pierces defense, 55+ dmg, +20 HP'
                : `Charge: ${Math.floor(pct)}% — chain prayers and land combo techs`;
        }
    }

    enemyTurn() {
        if (!this.inBattle || !document.getElementById('battle-overlay')) return;
        
        const log = document.getElementById('battle-log');
        if (!log) return;

        // Deterministic enemy-turn counter: special attacks and debuff procs
        // cycle on a fixed rhythm instead of rolling dice, so a fight is
        // reproducible and the player can learn the pattern.
        this._enemyTurnSeq = (this._enemyTurnSeq || 0) + 1;

        // Tick down skill cooldowns one turn (see useSkill — durations are
        // set there; the old code compared the static config every time).
        try {
            if (this.cooldowns) {
                for (const k of Object.keys(this.cooldowns)) {
                    if (this.cooldowns[k] > 0) this.cooldowns[k]--;
                }
            }
        } catch (e) {}

        // Process Intercession heal over time
        if (this.intercessionActive) {
            this.playerHP = Math.min(this.playerMaxHP, this.playerHP + this.intercessionHeal);
            this.intercessionTurns--;
            log.innerHTML += `<div class="text-pink-400">${window.I18N.t("🕊️ Divine Intercession heals you for")} ${this.intercessionHeal} HP! (${this.intercessionTurns} ${window.I18N.t("turns remaining")})</div>`;
            if (this.intercessionTurns <= 0) {
                this.intercessionActive = false;
                log.innerHTML += `<div class="text-gray-400">${window.I18N.t("Divine Intercession fades.")}</div>`;
            }
            this.updatePlayerStats();
            log.scrollTop = log.scrollHeight;
        }
        
        // Enemy attack — executes the telegraphed intent (strike, or heavy
        // every 3rd turn at 1.5x). Phase specials below add on top untelegraphed
        // (documented chaos, phase-locked); the base pattern stays readable.
        let damage = this.currentEnemy.damage;
        // Blessed Guard (grace-shop perk): reduce battle damage. Guarded;
        // zero perks in suites means zero behavior change there.
        try {
            const red = window.progressionSystem && typeof window.progressionSystem.getPassiveBonus === 'function'
                ? Number(window.progressionSystem.getPassiveBonus('damage_reduction')) || 0 : 0;
            if (red > 0) damage = Math.max(1, Math.floor(damage * (1 - red)));
        } catch (e) {}
        if (this.intentKind === 'heavy') {
            damage = Math.round(damage * 1.5);
            log.innerHTML += `<div class="text-orange-400 font-bold">💢 ${this.currentEnemy.name} gathers itself for a heavy blow! (${damage})</div>`;
        }
        // Word of Rebuke (tree skill): the named lie cannot hit at full strength.
        if (this.enemyAtkDownTurns > 0) {
            damage = Math.max(1, Math.round(damage * (1 - this.enemyAtkDownPct)));
            log.innerHTML += `<div class="text-indigo-300">Rebuked — its blow falls weak (${damage}).</div>`;
        }
        
        // Player defense debuff
        if (this.playerDefenseDebuff > 0) {
            damage += this.playerDefenseDebuff;
            this.playerDefenseDebuff--;
            log.innerHTML += `<div class="text-orange-400">${window.I18N.t("Your guard is weakened! +")}${this.playerDefenseDebuff > 0 ? this.playerDefenseDebuff + 1 : 1} ${window.I18N.t("damage taken this turn.")}</div>`;
        }
        
        // Archdemon of Despair Phase 2 special attacks
        if (this.currentEnemy && this.currentEnemy.type === 'despair' && this.currentEnemy.phase2) {
            const roll = (this._enemyTurnSeq % 3) / 3;
            if (roll < 0.35) {
                // Abyssal Roar - heavy damage
                damage = Math.floor(damage * 1.5);
                log.innerHTML += `<div class="text-red-500 text-xl font-bold">${window.I18N.t("🌑 ABYSSAL ROAR! The Archdemon unleashes devastating dark energy for")} ${damage} ${window.I18N.t("damage!")}</div>`;
            } else if (roll < 0.65) {
                // Despair Wave - MP drain
                const mpDrain = 10;
                this.playerMP = Math.max(0, this.playerMP - mpDrain);
                log.innerHTML += `<div class="text-purple-400 font-bold">${window.I18N.t("🌊 DESPAIR WAVE! Your spiritual energy is drained! -")}${mpDrain} MP</div>`;
            } else {
                log.innerHTML += `<div class="text-red-400">${window.I18N.t("The Archdemon strikes with corrupted fury for")} ${damage} ${window.I18N.t("damage!")}</div>`;
            }
        } else {
            // Normal enemy attack
            log.innerHTML += `<div class="text-red-400">${this.currentEnemy.name} ${window.I18N.t("attacks for")} ${damage} ${window.I18N.t("damage!")}</div>`;
        }
        
        // False Prophet debuff
        if (this.currentEnemy.type === 'false-prophet' && this._enemyTurnSeq % 3 === 1) {
            this.playerMP = Math.max(0, this.playerMP - 5);
            log.innerHTML += `<div class="text-purple-400">${window.I18N.t("The False Prophet saps your spiritual energy! -5 MP")}</div>`;
        }
        
        // Accuser defense debuff
        if (this.currentEnemy.type === 'accuser' && this._enemyTurnSeq % 3 === 2) {
            this.playerDefenseDebuff += 5;
            log.innerHTML += `<div class="text-orange-400 font-bold">${window.I18N.t("⚖️ The Accuser's words weigh heavy on your conscience! Defense reduced! (+5 incoming damage)")}</div>`;
        }
        
        // Sorrower compassion drain
        if (this.currentEnemy.type === 'sorrow' && this._enemyTurnSeq % 4 === 2) {
            const drain = 5;
            this.game.playerStats.compassion = Math.max(0, this.game.playerStats.compassion - drain);
            this.game.updateStats();
            log.innerHTML += `<div class="text-gray-400 font-bold">${window.I18N.t("💔 The Sorrower feeds on your compassion! -")}${drain} ${window.I18N.t("Compassion")}</div>`;
        }

        // Scoffer amplifies doubt
        if (this.currentEnemy.type === 'scoffer' && this._enemyTurnSeq % 3 === 2) {
            this.playerDefenseDebuff += 3;
            log.innerHTML += `<div class="text-orange-400 font-bold">${window.I18N.t("😏 The Scoffer's words breed doubt! Defense weakened further!")}</div>`;
        }

        // Indoctrinator charms/confuses
        if (this.currentEnemy.type === 'indoctrinator' && this._enemyTurnSeq % 4 === 3) {
            const confusionDrain = 8;
            this.playerMP = Math.max(0, this.playerMP - confusionDrain);
            log.innerHTML += `<div class="text-purple-400 font-bold">${window.I18N.t("🌀 The Indoctrinator clouds your mind! You lose")} ${confusionDrain} MP!</div>`;
        }

        this.playerHP -= damage;
        
        // Player took a hit
        document.dispatchEvent(new CustomEvent('battleHit'));
        
        // Reset combo — but only heavy blows (15+) break it, so early-game
        // chains survive chipped hits and the combo system actually exists
        // (before: every scratch reset it, so the bonus never fired).
        if (damage >= 15) {
            if (this.combo > 0) {
                this.combo = 0;
                log.innerHTML += `<div class="text-gray-400">${window.I18N.t("Combo broken!")}</div>`;
            }
        }
        
        this.updatePlayerStats();
        log.scrollTop = log.scrollHeight;
        
        // Check defeat
        if (this.playerHP <= 0) {
            this.defeat();
            return;
        }
        
        // Next turn — roll the next intent (deterministic strike/strike/heavy
        // cycle; damage recomputed from current stats so enrages apply).
        this.battleTurn++;
        this.intentTurn = (this.intentTurn || 0) + 1;
        this.intentKind = ((this.intentTurn + 1) % 3 === 0) ? 'heavy' : 'strike';
        try { this.renderIntent(); } catch (e) {}
        const turnEl = document.querySelector('#battle-overlay .text-yellow-400');
        if (turnEl) turnEl.innerHTML = `${window.I18N.t("Turn")} ${this.battleTurn + 1} | ${window.I18N.t("Combo:")} <span id="combo">${this.combo}</span>x`;
        
        // Tick tree-technique durations (one enemy turn = one tick).
        if (this.enemyAtkDownTurns > 0) {
            this.enemyAtkDownTurns--;
            if (this.enemyAtkDownTurns === 0) {
                log.innerHTML += `<div class="text-gray-400">The rebuke fades.</div>`;
            }
        }
        if (this._insightTurns > 0) {
            this._insightTurns--;
            if (this._insightTurns === 0) {
                log.innerHTML += `<div class="text-gray-400">The insight fades.</div>`;
            }
        }

        // Regenerate MP (3/turn sustains wisdom-weak midgame rotations;
        // was 2 — sim showed OOM death spirals on 100+HP foes).
        this.playerMP = Math.min(this.playerMaxMP, this.playerMP + 3);
        this.updatePlayerStats();
    }
    
    renderIntent() {
        // Perfect-information display: kind + current damage. Recomputed from
        // live stats every render so enrage/summon buffs show immediately.
        try {
            const el = document.getElementById('enemy-intent');
            if (!el || !this.currentEnemy) return;
            const base = Number(this.currentEnemy.damage) || 0;
            if (this.intentKind === 'heavy') {
                el.innerHTML = `<i class="fas fa-hand-fist"></i> Heavy ~${Math.round(base * 1.5)}`;
            } else {
                el.innerHTML = `<i class="fas fa-khanda"></i> Strike ~${base}`;
            }
        } catch (e) {}
    }

    updateEnemyStats() {
        document.getElementById('enemy-hp').textContent = Math.max(0, this.currentEnemy.hp);
        document.getElementById('enemy-hp-bar').style.width = `${Math.max(0, (this.currentEnemy.hp / this.currentEnemy.maxHp) * 100)}%`;
        
        const hpPercent = this.currentEnemy.hp / this.currentEnemy.maxHp;
        const log = document.getElementById('battle-log');
        
        // Legion summon behavior
        if (this.currentEnemy && this.currentEnemy.type === 'legion' && hpPercent <= 0.5 && !this.behaviorFlags.legionSummon) {
            this.behaviorFlags.legionSummon = true;
            this.currentEnemy.damage += 10;
            if (log) {
                log.innerHTML += `<div class="text-red-400 font-bold">👥 ${window.I18N.t("Legion calls forth shadow minions! Attack surges!")}</div>`;
                log.scrollTop = log.scrollHeight;
            }
        }
        
        // Boss enrage phases (Archdemon script — gated to its own type so
        // future bosses like the Hollow Crown run their own mechanics).
        if (this.currentEnemy && this.currentEnemy.isBoss && this.currentEnemy.type === 'despair') {
            if (hpPercent < 0.4 && !this.triggeredEnrages.has(4)) {
                this.triggeredEnrages.add(4);
                this.currentEnemy.phase2 = true;
                this.currentEnemy.damage = Math.floor(this.currentEnemy.damage * 1.4);
                this.currentEnemy.maxHp = Math.floor(this.currentEnemy.maxHp * 1.2);
                this.currentEnemy.hp = Math.min(this.currentEnemy.hp + 30, this.currentEnemy.maxHp);
                if (log) {
                    log.innerHTML += `<div class="text-red-500 text-xl font-bold animate-pulse border-2 border-red-500 p-2 my-2 text-center">⚡ ${window.I18N.t("EN RAGE! The Archdemon of Despair transforms into its Abyssal Avatar! Phase 2 begins! ⚡")}</div>`;
                    log.scrollTop = log.scrollHeight;
                }
            } else if (hpPercent <= 0.6 && !this.triggeredEnrages.has(6)) {
                this.triggeredEnrages.add(6);
                this.currentEnemy.damage = Math.floor(this.currentEnemy.damage * 1.3);
                if (log) {
                    log.innerHTML += `<div class="text-orange-500 text-lg font-bold animate-pulse border-2 border-orange-500 p-2 my-2 text-center">⚠️ ${window.I18N.t("EN RAGE! Fading Light phase begins! ⚠️")}</div>`;
                    log.scrollTop = log.scrollHeight;
                }
            }
        }
        // Buffs above changed live damage — refresh the telegraphed intent.
        try { this.renderIntent(); } catch (e) {}
    }
    
    updatePlayerStats() {
        const maxHp = this.playerMaxHP || 100;
        const maxMp = this.playerMaxMP || 50;
        document.getElementById('player-hp').textContent = Math.max(0, this.playerHP);
        document.getElementById('player-hp-bar').style.width = `${Math.max(0, (this.playerHP / maxHp) * 100)}%`;
        const hpMaxEl = document.getElementById('player-hp-max');
        if (hpMaxEl) hpMaxEl.textContent = maxHp;
        document.getElementById('player-mp').textContent = this.playerMP;
        document.getElementById('player-mp-bar').style.width = `${(this.playerMP / maxMp) * 100}%`;
        const mpMaxEl = document.getElementById('player-mp-max');
        if (mpMaxEl) mpMaxEl.textContent = maxMp;
        try { this.updateSurge(); } catch (e) {}
        try { this.updateCooldownUI(); } catch (e) {}
        const buffEl = document.getElementById('tdq-buff-line');
        if (buffEl) {
            const parts = [];
            if (this.enemyAtkDownTurns > 0) parts.push(`Rebuke ${this.enemyAtkDownTurns}`);
            if (this._insightTurns > 0) parts.push(`Insight ${this._insightTurns}`);
            buffEl.textContent = parts.join(' · ');
        }
    }

    updateCooldownUI() {
        try {
            const overlay = document.getElementById('battle-overlay');
            if (!overlay) return;
            const btns = overlay.querySelectorAll('button[data-skill]');
            if (!btns || !btns.length) return;
            btns.forEach((btn) => {
                const name = btn.getAttribute('data-skill');
                if (!name) return;
                const cd = (this.cooldowns && this.cooldowns[name]) || 0;
                const pip = btn.querySelector('.cd-pip');
                if (pip) pip.textContent = cd > 0 ? `CD ${cd}` : '';
                if (cd > 0) btn.classList.add('on-cooldown');
                else btn.classList.remove('on-cooldown');
                try {
                    const cost = this.skills && this.skills[name] ? this.skills[name].mpCost : 0;
                    if (typeof this.playerMP === 'number' && typeof cost === 'number' && this.playerMP < cost) btn.classList.add('no-mp');
                    else btn.classList.remove('no-mp');
                } catch (e) {}
            });
        } catch (e) {}
    }
    
    victory() {
        if (this.battleEnded || !this.inBattle) return;
        this.battleEnded = true;
        this.lastOutcome = 'victory';
        
        const log = document.getElementById('battle-log');
        if (log) log.innerHTML += `<div class="text-green-400 text-xl font-bold animate-pulse">🎉 ${window.I18N.t("VICTORY!")} ${this.currentEnemy.name} ${window.I18N.t("defeated!")}</div>`;
        
        // Trigger visual effects
        if (window.visualEffects) {
            window.visualEffects.triggerVictoryEffect();
        }
        
        // Apply rewards
        const reward = { ...this.currentEnemy.reward };

        // The Rationalist reduces wisdom gain
        if (this.currentEnemy.type === 'rationalist') {
            reward.wisdom = Math.max(0, Math.floor(reward.wisdom * 0.5));
            if (log) log.innerHTML += `<div class="text-gray-400">${window.I18N.t("The Rationalist's arguments linger... Wisdom reward reduced!")}</div>`;
        }

        this.game.playerStats.faith += reward.faith;
        this.game.playerStats.wisdom += reward.wisdom;
        this.game.playerStats.compassion += reward.compassion;
        // Stakes (1.5.0): clamp 0-100 after victory rewards so repeated wins
        // never inflate bars past 100% (updateStats re-clamps centrally too).
        try {
            this.game.playerStats.faith = Math.min(100, Math.max(0, this.game.playerStats.faith));
            this.game.playerStats.wisdom = Math.min(100, Math.max(0, this.game.playerStats.wisdom));
            this.game.playerStats.compassion = Math.min(100, Math.max(0, this.game.playerStats.compassion));
        } catch (e) {}
        this.game.updateStats();

        // Fun layer (1.4.0): victory restores +10 MP (intercession/sanctuary
        // costs untouched — this only adds comeback tension, never scarcity).
        this.playerMP = Math.min(this.playerMaxMP, this.playerMP + 10);
        // Healer's Touch / Stewardship passives: heal after the fight, before
        // the vitals are carried back to the road.
        try {
            const healPassive = (window.progressionSystem && typeof window.progressionSystem.getPassiveBonus === 'function')
                ? Number(window.progressionSystem.getPassiveBonus('post_battle_heal')) || 0 : 0;
            if (healPassive > 0) {
                this.playerHP = Math.min(this.playerMaxHP, this.playerHP + healPassive);
                if (log) log.innerHTML += `<div class="text-emerald-300">Healer's Touch restores ${healPassive} vitality.</div>`;
            }
        } catch (e) {}
        try {
            if (window.inventory) {
                window.inventory.fromVictory(this.currentEnemy);
                if (this._relicVictoryHeal) {
                    this.playerHP = Math.min(this.playerMaxHP, this.playerHP + this._relicVictoryHeal);
                    if (log) log.innerHTML += `<div class="text-emerald-300">Lamp of the Narrow Way restores ${this._relicVictoryHeal} vitality.</div>`;
                }
                window.inventory.refresh();
            }
        } catch (e) {}
        try { this.updatePlayerStats(); } catch (e) {}
        
        if (log) {
            log.innerHTML += `<div class="text-yellow-400">${window.I18N.t("Rewards:")} +${reward.faith} ${window.I18N.t("Faith,")} +${reward.wisdom} ${window.I18N.t("Wisdom,")} +${reward.compassion} ${window.I18N.t("Compassion!")}</div>`;
            log.innerHTML += `<div class="text-blue-300">✨ +10 MP restored — breathe and press onward!</div>`;
            log.scrollTop = log.scrollHeight;
        }
        
        // Show achievement
        this.game.showAchievement('Spiritual Warrior', `${window.I18N.t("Defeated")} ${this.currentEnemy.name}!`);
        
        // Trigger progression event
        document.dispatchEvent(new CustomEvent('battleVictory'));
        
        setTimeout(() => {
            this.endBattle();
        }, 3000);
    }
    
    defeat() {
        if (this.battleEnded || !this.inBattle) return;
        this.battleEnded = true;
        this.lastOutcome = 'defeat';
        
        const log = document.getElementById('battle-log');
        if (log) log.innerHTML += `<div class="text-red-400 text-xl font-bold animate-pulse">💀 ${window.I18N.t("DEFEAT! You have been overwhelmed...")}</div>`;
        
        // Penalty
        this.game.playerStats.faith = Math.max(0, this.game.playerStats.faith - 10);
        this.game.playerStats.wisdom = Math.max(0, this.game.playerStats.wisdom - 10);
        this.game.playerStats.compassion = Math.max(0, this.game.playerStats.compassion - 10);
        this.game.updateStats();
        
        document.dispatchEvent(new CustomEvent('battleDefeat'));
        
        setTimeout(() => {
            this.endBattle();
        }, 3000);
    }
    
    flee() {
        if (this.battleEnded || !this.inBattle) return;
        this.battleEnded = true;
        this.lastOutcome = 'flee';
        
        const log = document.getElementById('battle-log');
        if (log) log.innerHTML += `<div class="text-gray-400">${window.I18N.t("You fled from battle...")}</div>`;
        
        // Small penalty
        this.game.playerStats.faith = Math.max(0, this.game.playerStats.faith - 5);
        this.game.updateStats();
        
        setTimeout(() => {
            this.endBattle();
        }, 1500);
    }
    
    endBattle() {
        const outcome = this.lastOutcome || null;
        const trial = !!this._trialBattle;
        const witness = !!this._witnessBattle;
        const witnessFrom = typeof this._witnessFrom === 'number' ? this._witnessFrom : null;
        this.inBattle = false;
        // Carry vitals out of combat (world loop): the map restores, not
        // every fight.
        if (this.game) {
            this.game.playerHP = Math.max(0, Math.min(this.playerMaxHP || 100, this.playerHP));
            this.game.playerMP = Math.max(0, Math.min(this.playerMaxMP || 50, this.playerMP));
        }
        this.lastOutcome = null;
        this._trialBattle = false;
        this._witnessBattle = false;
        this._witnessFrom = null;
        this.intercessionActive = false;
        this.intercessionTurns = 0;
        this.intercessionHeal = 0;
        
        const overlay = document.getElementById('battle-overlay');
        if (overlay) {
            overlay.remove();
        }
        // World layer listens here (after the overlay is gone) so the road
        // settles or the witness resolves on a clean stage. Probe battles
        // carry trial:false/witness:false.
        document.dispatchEvent(new CustomEvent('battleEnded', {
            detail: { outcome: outcome, trial: trial, witness: witness, from: witnessFrom }
        }));
    }
}

// Add random battle encounters
class BattleEncounters {
    constructor(game) {
        this.game = game;
        this.battleSystem = new SpiritualBattle(game);
        this.encounterChance = 0.15; // 15% chance per choice
    }
    
    checkForBattle() {
        if (Math.random() < this.encounterChance) {
            setTimeout(() => {
                this.battleSystem.startBattle();
            }, 1000);
            return true;
        }
        return false;
    }
}

// Initialize battle system. Random per-choice encounters were removed with
// the world loop — fights are placed at locations by window.trials
// (world-map.js); the BattleEncounters handle stays for API compatibility.
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (window.game) {
            window.battleEncounters = new BattleEncounters(window.game);
        }
    }, 2000);
});
