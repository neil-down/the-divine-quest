// Progression System for The Divine Quest

class ProgressionSystem {
    constructor(game) {
        this.game = game;
        this.playerLevel = 1;
        this.experience = 0;
        this.unlocks = {
            skills: [],
            titles: [],
            abilities: []
        };
        this.achievements = [];
        this.achievementsUnlocked = new Set();
        this.gracePoints = 0;
        this.skillPoints = 0;
        this.spentPoints = 0;
        this.purchasedPerks = new Set();
        this.achState = { battlesWon: 0, battlesLost: 0, puzzlesSolved: 0, bossesDefeated: 0 };
        this.milestones = this.initMilestones();
        this.skillTree = this.initSkillTree();
        this.achievementDefs = this.initAchievements();
        this.shopPerks = this.initShopPerks();
        this.init();
    }
    
    init() {
        this.updateLevelDisplay();
        this.addProgressionUI();
        // A save restores achievementsUnlocked ~1s later (game.loadGame());
        // checking now would toast milestones before that restore and re-fire
        // the "Title Unlocked!" toast on every page load. loadGame() re-runs
        // checkMilestones() after restoring meta; with no save, award now so
        // the first-run experience is unchanged.
        try {
            if (!localStorage.getItem('divineQuestSave')) this.checkMilestones();
        } catch (e) { this.checkMilestones(); }
        this.wirePassiveEffects();
    }
    
    initMilestones() {
        return [
            { level: 1, name: "Seeker", description: "Beginning the spiritual journey", reward: { title: "Seeker" } },
            { level: 5, name: "Acolyte", description: "Dedicated to the divine path", reward: { skill: "meditation" } },
            { level: 10, name: "Priest", description: "Spiritual guide for others", reward: { ability: "heal" } },
            { level: 15, name: "Scholar", description: "Master of sacred texts", reward: { skill: "divine_wisdom" } },
            { level: 20, name: "Paladin", description: "Warrior of faith", reward: { ability: "divine_shield" } },
            { level: 25, name: "Prophet", description: "Voice of the divine", reward: { skill: "prophecy" } },
            { level: 30, name: "Saint", description: "Living embodiment of virtue", reward: { title: "Saint" } },
            { level: 50, name: "Archangel", description: "Divine messenger and protector", reward: { ability: "divine_wrath" } },
            { level: 100, name: "Soli Deo Gloria", description: "Crowned in grace, to God's glory alone — received, never earned (Eph 2:8)", reward: { title: "Kept by Grace" } }
        ];
    }
    
    initSkillTree() {
        return {
            faith: {
                name: "Path of Faith",
                skills: [
                    { id: "prayer", name: "Enhanced Prayer", description: "Prayers are 50% more effective", unlocked: false, cost: 1 },
                    { id: "divine_intervention", name: "Divine Intervention", description: "Chance for automatic blessings", unlocked: false, cost: 2 },
                    { id: "resilient_faith", name: "Resilient Faith", description: "+15 maximum vitality in battle", unlocked: false, cost: 3, prerequisites: ["prayer"], effect: { type: "max_hp", value: 15 } },
                    { id: "blessed_guard", name: "Blessed Guard", description: "Reduces battle damage by 10%", unlocked: false, cost: 3, prerequisites: ["divine_intervention"], effect: { type: "damage_reduction", value: 0.1 } },
                    { id: "discernment", name: "Discernment", description: "Battle XP +20% (pierce enemy deception)", unlocked: false, cost: 3, prerequisites: ["blessed_guard"], effect: { type: "battle_exp", value: 0.2 } },
                    { id: "word_of_rebuke", name: "Word of Rebuke", description: "Battle skill: name the lie — its blows fall weak for 3 turns", unlocked: false, cost: 3, prerequisites: ["prayer"], battleSkill: "rebuke" },
                    { id: "miracle", name: "Miracle Worker", description: "Can perform miracles", unlocked: false, cost: 5 }
                ]
            },
            wisdom: {
                name: "Path of Wisdom", 
                skills: [
                    { id: "insight", name: "Divine Insight", description: "See hidden meanings in texts", unlocked: false, cost: 1 },
                    { id: "prophecy", name: "Prophecy", description: "Foresee future events", unlocked: false, cost: 2 },
                    { id: "scholar_insight", name: "Scholar's Insight", description: "Gain +1 wisdom per chapter", unlocked: false, cost: 2, prerequisites: ["insight"], effect: { type: "wisdom_gain", value: 1 } },
                    { id: "scripture_mastery", name: "Scripture Mastery", description: "Puzzles award 20% more experience", unlocked: false, cost: 3, prerequisites: ["prophecy"], effect: { type: "puzzle_exp", value: 0.2 } },
                    { id: "enlightenment", name: "Illumination by the Word", description: "Growing in the knowledge of Christ through Scripture (received with thanks)", unlocked: false, cost: 3 },
                    { id: "evangelism", name: "Evangelism", description: "Choice XP +15% when sharing the gospel", unlocked: false, cost: 3, prerequisites: ["enlightenment"], effect: { type: "choice_exp", value: 0.15 } },
                    { id: "discerning_word", name: "Discerning Word", description: "Battle skill: read the pattern — +50% damage for 2 strikes", unlocked: false, cost: 3, prerequisites: ["insight"], battleSkill: "insight" }
                ]
            },
            compassion: {
                name: "Path of Compassion",
                skills: [
                    { id: "healing", name: "Divine Healing", description: "Heal others with compassion", unlocked: false, cost: 1 },
                    { id: "empathy", name: "Empathy", description: "Feel others' emotions", unlocked: false, cost: 2 },
                    { id: "healer_touch", name: "Healer's Touch", description: "Automatically heal 15 HP after each battle", unlocked: false, cost: 2, prerequisites: ["healing"], effect: { type: "post_battle_heal", value: 15 } },
                    { id: "steadfast", name: "Steadfast", description: "Reduce nightmare escalation by 25%", unlocked: false, cost: 3, prerequisites: ["empathy"], effect: { type: "nightmare_reduction", value: 0.25 } },
                    { id: "breaking_bread", name: "Breaking Bread", description: "Battle skill: heal 25 HP and restore 15 MP", unlocked: false, cost: 3, prerequisites: ["healing"], battleSkill: "bread" },
                    { id: "redemption", name: "Redemption", description: "Save lost souls", unlocked: false, cost: 4 },
                    { id: "stewardship", name: "Stewardship", description: "Post-battle heal +10 HP (faithful with little)", unlocked: false, cost: 3, prerequisites: ["redemption"], effect: { type: "post_battle_heal", value: 10 } }
                ]
            }
        };
    }
    
    initAchievements() {
        return [
            { id: 'first_victory', name: 'First Victory', description: 'Win your first battle', check: (s) => s.battlesWon >= 1 },
            { id: 'scripture_scholar', name: 'Scripture Scholar', description: 'Solve 5 puzzles', check: (s) => s.puzzlesSolved >= 5 },
            { id: 'faithful', name: 'Faithful', description: 'Reach 90 faith', check: (s) => s.faith >= 90 },
            { id: 'wise', name: 'Wise', description: 'Reach 90 wisdom', check: (s) => s.wisdom >= 90 },
            { id: 'compassionate', name: 'Compassionate', description: 'Reach 90 compassion', check: (s) => s.compassion >= 90 },
            { id: 'boss_slayer', name: 'Boss Slayer', description: 'Defeat a boss', check: (s) => s.bossesDefeated >= 1 },
            { id: 'level_10', name: 'Spiritual Maturity', description: 'Reach level 10', check: (s) => s.level >= 10 },
            { id: 'level_25', name: 'Saintly', description: 'Reach level 25', check: (s) => s.level >= 25 },
            { id: 'well_rounded', name: 'Well Rounded', description: 'Reach 70 in all three stats', check: (s) => s.faith >= 70 && s.wisdom >= 70 && s.compassion >= 70 },
            { id: 'pacifist_scholar', name: 'Pacifist Scholar', description: 'Solve 10 puzzles without losing a battle', check: (s) => s.puzzlesSolved >= 10 && s.battlesLost === 0 }
        ];
    }

    initShopPerks() {
        const qp = () => {
            if (!window.questPerks) window.questPerks = {};
            return window.questPerks;
        };
        return [
            { id: 'start_faith2', name: '+2 Starting Faith', description: 'Begin each new journey with +2 faith (the trust of a seasoned pilgrim)', cost: 3, effect: () => { qp().faithHeadStart = (Number(qp().faithHeadStart) || 0) + 2; } },
            { id: 'start_faith', name: '+1 Starting Faith', description: 'Begin each journey with +1 faith', cost: 4, effect: () => { qp().faithHeadStart = (Number(qp().faithHeadStart) || 0) + 1; } },
            { id: 'pathfinder_sight', name: "Pathfinder's Sight", description: 'Walk hidden variant paths even when the key flag is not yet carried', cost: 4, effect: () => { qp().pathfinder = true; } },
            { id: 'wisdom_insight', name: 'Keener Insight', description: 'Puzzles award +1 wisdom', cost: 5, effect: () => { qp().wisdomBonus = (Number(qp().wisdomBonus) || 0) + 1; } },
            { id: 'vital_grace', name: 'Vital Grace', description: '+20 maximum vitality (HP) in every battle', cost: 6, effect: () => { qp().maxHpBonus = (Number(qp().maxHpBonus) || 0) + 20; } },
            { id: 'deep_well', name: 'Deep Well', description: '+15 maximum spiritual energy (MP)', cost: 6, effect: () => { qp().maxMpBonus = (Number(qp().maxMpBonus) || 0) + 15; } },
            { id: 'kindled_surge', name: 'Kindled Surge', description: 'Begin every battle with 25% Prayer Surge already charged', cost: 5, effect: () => { qp().surgeHeadStart = (Number(qp().surgeHeadStart) || 0) + 25; } },
            { id: 'first_word', name: 'First Word', description: '+6 damage on your first landed hit each battle', cost: 4, effect: () => { qp().firstHitBonus = (Number(qp().firstHitBonus) || 0) + 6; } }
        ];
    }

    getAchievementState() {
        return {
            battlesWon: this.achState.battlesWon || 0,
            battlesLost: this.achState.battlesLost || 0,
            puzzlesSolved: this.achState.puzzlesSolved || 0,
            bossesDefeated: this.achState.bossesDefeated || 0,
            level: this.playerLevel,
            faith: (this.game && this.game.playerStats && this.game.playerStats.faith) || 0,
            wisdom: (this.game && this.game.playerStats && this.game.playerStats.wisdom) || 0,
            compassion: (this.game && this.game.playerStats && this.game.playerStats.compassion) || 0
        };
    }

    evaluateAchievements() {
        this.achievementDefs.forEach(def => {
            if (this.achievementsUnlocked.has(def.id)) return;
            const state = this.getAchievementState();
            if (def.check(state)) {
                this.achievementsUnlocked.add(def.id);
                this.gracePoints += 1;
                this.achievements.push(def.name);
                this.game.showAchievement(def.name, def.description);
            }
        });
        this.updateLevelDisplay();
    }

    // A journey milestone (awarded by the game engine) also notes a token of
    // thanks in the meta-ledger and registers in the achievements ledger.
    // Mechanics untouched: +1 per milestone, deduped. Never wages for eternity.
    awardMilestone(title) {
        if (title && !this.achievements.includes(title) && !this.achievementsUnlocked.has('mv_' + title)) {
            this.achievements.push(title);
            this.achievementsUnlocked.add('mv_' + title);
            this.gracePoints += 1;
        }
        this.updateLevelDisplay();
    }

    showAchievementsPanel() {
        const overlay = document.createElement('div');
        overlay.className = 'tdq-ledger-backdrop';
        overlay.id = 'achievements-overlay';
        const items = this.achievementDefs.map(def => {
            const unlocked = this.achievementsUnlocked.has(def.id);
            return `<div class="tdq-ach ${unlocked ? 'tdq-ach-got' : 'tdq-ach-lock'}">
                <i class="fas ${unlocked ? 'fa-trophy' : 'fa-lock'} tdq-ach-icon"></i>
                <div class="tdq-ach-text"><b>${def.name}</b><i>${def.description}</i></div>
            </div>`;
        }).join('');
        overlay.innerHTML = `
            <div class="tdq-ledger">
                <div class="tdq-ledger-head">
                    <h2 class="tdq-ledger-title"><i class="fas fa-trophy"></i> Achievements</h2>
                    <div class="tdq-ledger-sub">Tokens of thanks — received, never earned.</div>
                    <div class="tdq-ledger-points"><i class="fas fa-gift"></i> Tokens <b id="grace-points">${this.gracePoints}</b></div>
                </div>
                <div class="tdq-ledger-grid tdq-ledger-grid-2">${items}</div>
                <div class="tdq-ledger-foot">
                    <button onclick="window.progression.showShop()" class="tdq-ledger-link"><i class="fas fa-gift"></i> Tokens of Thanks</button>
                    <button onclick="document.getElementById('achievements-overlay').remove()" class="tdq-ledger-close">Close</button>
                </div>
            </div>`;
        document.body.appendChild(overlay);
        this._wireLedger(overlay);
    }

    showShop() {
        const overlay = document.createElement('div');
        overlay.className = 'tdq-ledger-backdrop';
        overlay.id = 'shop-overlay';
        const items = this.shopPerks.map(perk => {
            const owned = this.purchasedPerks.has(perk.id);
            return `<div class="tdq-perk">
                <div class="tdq-perk-name">${perk.name}</div>
                <div class="tdq-perk-desc">${perk.description}</div>
                <div class="tdq-perk-foot">
                    ${owned ? '<span class="tdq-perk-owned"><i class="fas fa-check"></i> Owned</span>' : `<button onclick="window.progression.purchasePerk('${perk.id}')" class="tdq-skill-btn ${this.gracePoints >= perk.cost ? 'tdq-affordable' : ''}">${perk.cost} GP</button>`}
                </div>
            </div>`;
        }).join('');
        overlay.innerHTML = `
            <div class="tdq-ledger">
                <div class="tdq-ledger-head">
                    <h2 class="tdq-ledger-title"><i class="fas fa-gift"></i> Tokens of Thanks</h2>
                    <div class="tdq-ledger-sub">Grace received, never earned — tokens of thanks, not wages (Eph 2:8).</div>
                    <div class="tdq-ledger-points"><i class="fas fa-gift"></i> Tokens <b id="shop-grace">${this.gracePoints}</b></div>
                </div>
                <div class="tdq-ledger-grid tdq-ledger-grid-2">${items}</div>
                <div class="tdq-ledger-foot">
                    <button onclick="document.getElementById('shop-overlay').remove(); window.progression.showAchievementsPanel();" class="tdq-ledger-close">Back</button>
                </div>
            </div>`;
        document.body.appendChild(overlay);
        this._wireLedger(overlay);
    }

    purchasePerk(perkId) {
        const perk = this.shopPerks.find(p => p.id === perkId);
        if (!perk || this.purchasedPerks.has(perkId)) return;
        if (this.gracePoints < perk.cost) {
            this.game.showAchievement('Not Yet Given', `Needs ${perk.cost} tokens of thanks — walk further in gratitude (received, not earned).`);
            return;
        }
        this.gracePoints -= perk.cost;
        this.purchasedPerks.add(perkId);
        perk.effect();
        this.game.showAchievement('Perk Purchased!', perk.name);
        this.showShop();
    }

    addProgressionUI() {
        const ui = document.createElement('div');
        ui.id = 'progression-hud';
        ui.className = 'fixed top-20 left-4 bg-black bg-opacity-80 rounded-lg p-4 text-white z-40';
        // Collapsible (default collapsed): the open card used to cover the
        // whole sidebar. Slim bar shows Level/XP; click the header to expand.
        ui.innerHTML = `
            <button id="progression-collapse" aria-label="Toggle progression panel" aria-expanded="false" style="display:flex;align-items:center;gap:8px;width:100%;background:none;border:none;color:inherit;cursor:pointer;padding:0;">
                <span class="text-sm text-gray-400">Level</span>
                <span class="text-2xl font-bold text-yellow-400" id="player-level">${this.playerLevel}</span>
                <span id="skill-points-badge" title="Unspent skill points" style="display:${this.skillPoints > 0 ? 'inline-block' : 'none'};font-size:11px;font-weight:700;color:#231303;background:linear-gradient(135deg,#f59e0b,#fbbf24);border-radius:999px;padding:1px 7px;">${this.skillPoints}</span>
                <span class="text-xs text-gray-400" id="progression-state">＋</span>
            </button>
            <div id="progression-body" style="display:none;">
            <div class="text-center mb-3" style="display:none;" aria-hidden="true">
                <div class="text-sm text-gray-400">Level</div>
                <div class="text-2xl font-bold text-yellow-400">x</div>
            </div>
            <div class="mb-3">
                <div class="text-sm text-gray-400 mb-1">Experience</div>
                <div class="w-full bg-gray-700 rounded-full h-2">
                    <div class="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500" 
                         id="exp-bar" style="width: ${(this.experience / this.getExpToNext()) * 100}%"></div>
                </div>
                <div class="text-xs text-gray-400 text-center">
                    <span id="current-exp">${this.experience}</span> / <span id="exp-needed">${this.getExpToNext()}</span>
                </div>
            </div>
            <div class="text-xs text-purple-200 mb-2 text-center">Skill points: <span id="skill-points-hud">${this.skillPoints}</span></div>
            <button onclick="window.progression.showSkillTree()" class="w-full bg-purple-600 hover:bg-purple-700 text-white p-2 rounded text-sm">
                <i class="fas fa-tree"></i> Skill Tree
            </button>
            <button onclick="window.progression.showAchievementsPanel()" class="w-full bg-yellow-600 hover:bg-yellow-700 text-white p-2 rounded text-sm mt-2">
                <i class="fas fa-trophy"></i> Achievements
            </button>
            </div>
        `;
        
        document.body.appendChild(ui);
        window.progression = this;
        try {
            const tgl = ui.querySelector('#progression-collapse');
            if (tgl) tgl.addEventListener('click', () => {
                try {
                    const body = ui.querySelector('#progression-body');
                    const open = body && body.style.display !== 'none';
                    if (body) body.style.display = open ? 'none' : '';
                    const st = ui.querySelector('#progression-state');
                    if (st) st.textContent = open ? '＋' : '－';
                    tgl.setAttribute('aria-expanded', open ? 'false' : 'true');
                } catch (e) {}
            });
        } catch (e) {}
    }
    
    gainExperience(amount) {
        this.experience += amount;
        this.checkLevelUp();
        this.updateLevelDisplay();
    }
    
    checkLevelUp() {
        const expNeeded = this.getExpToNext();
        if (this.experience >= expNeeded) {
            this.experience -= expNeeded;
            this.playerLevel++;
            // Every level pays one skill point — the tree's real currency.
            this.skillPoints = (this.skillPoints || 0) + 1;
            this.onLevelUp();
        }
    }
    
    getExpToNext() {
        return this.playerLevel * 100;
    }
    
    onLevelUp() {
        // Trigger visual effects
        if (window.visualEffects) {
            window.visualEffects.triggerLevelUpEffect();
        }
        
        // Show level up notification
        const notification = document.createElement('div');
        notification.className = 'fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white p-8 rounded-xl shadow-2xl z-50 text-center';
        notification.innerHTML = `
            <div class="text-6xl mb-4 animate-bounce">🎉</div>
            <h2 class="text-3xl font-bold mb-2">LEVEL UP!</h2>
            <div class="text-xl mb-4">You are now level ${this.playerLevel}</div>
            <div class="text-lg mb-6">${this.milestones.find(m => m.level === this.playerLevel)?.name || 'Growing stronger...'}</div>
            <button onclick="this.closest('.fixed').remove()" class="bg-white text-orange-500 px-6 py-2 rounded-lg font-bold">
                Continue
            </button>
        `;
        
        document.body.appendChild(notification);
        
        // Check for milestone rewards
        this.checkMilestones();
        
        // Grant skill points
        this.game.showAchievement('Level Up!', `Reached level ${this.playerLevel} — +1 skill point.`);
    }
    
    checkMilestones() {
        const milestone = this.milestones.find(m => m.level === this.playerLevel);
        // Guard on the PERSISTED achievementsUnlocked (saved in meta), not the
        // memory-only achievements[] — names are rebuilt empty on load, so the
        // old guard re-fired the "Title Unlocked!" toast on every page load.
        // Same 'mv_' pattern as awardMilestone. Covers titles/skills/abilities
        // below too, since they share this one block.
        const msId = milestone ? 'ms_' + milestone.level : null;
        if (milestone && msId && !this.achievementsUnlocked.has(msId)) {
            this.achievementsUnlocked.add(msId);
            this.achievements.push(milestone.name);
            
            if (milestone.reward.title) {
                this.unlocks.titles.push(milestone.reward.title);
                this.game.showAchievement('Title Unlocked!', milestone.reward.title);
            }
            
            if (milestone.reward.skill) {
                this.unlockSkill(milestone.reward.skill);
            }
            
            if (milestone.reward.ability) {
                this.unlocks.abilities.push(milestone.reward.ability);
                this.game.showAchievement('Ability Unlocked!', milestone.reward.ability);
            }
        }
    }
    
    unlockSkill(skillId) {
        Object.values(this.skillTree).forEach(path => {
            const skill = path.skills.find(s => s.id === skillId);
            if (skill) {
                skill.unlocked = true;
                if (!this.unlocks.skills.includes(skillId)) {
                    this.unlocks.skills.push(skillId);
                }
                this.game.showAchievement('Skill Unlocked!', skill.name);
            }
        });
    }
    
    updateLevelDisplay() {
        const levelEl = document.getElementById('player-level');
        const expBar = document.getElementById('exp-bar');
        const currentExp = document.getElementById('current-exp');
        const expNeeded = document.getElementById('exp-needed');
        
        if (levelEl) levelEl.textContent = this.playerLevel;
        if (expBar) expBar.style.width = `${(this.experience / this.getExpToNext()) * 100}%`;
        if (currentExp) currentExp.textContent = this.experience;
        if (expNeeded) expNeeded.textContent = this.getExpToNext();
        const spEl = document.getElementById('skill-points-hud');
        if (spEl) spEl.textContent = this.skillPoints || 0;
        const badge = document.getElementById('skill-points-badge');
        if (badge) {
            badge.textContent = this.skillPoints || 0;
            badge.style.display = (this.skillPoints || 0) > 0 ? 'inline-block' : 'none';
        }
    }
    
    showSkillTree() {
        const overlay = document.createElement('div');
        overlay.className = 'tdq-ledger-backdrop';
        overlay.id = 'skill-tree-overlay';
        
        let skillContent = '';
        const pathIcons = { faith: 'fa-cross', wisdom: 'fa-book', compassion: 'fa-heart' };
        
        Object.entries(this.skillTree).forEach(([pathKey, path]) => {
            skillContent += `
                <div class="tdq-path">
                    <h3><i class="fas ${pathIcons[pathKey] || 'fa-star'}"></i>${path.name}</h3>
                    ${path.skills.map(skill => {
                        const prereqText = skill.prerequisites && skill.prerequisites.length > 0 
                            ? `<div class="tdq-skill-req"><i class="fas fa-link"></i> Requires: ${skill.prerequisites.join(', ')}</div>` 
                            : '';
                        return `
                        <div class="tdq-skill ${skill.unlocked ? 'tdq-skill-open' : ''}">
                            <div>
                                <div class="tdq-skill-name">${skill.name}</div>
                                <div class="tdq-skill-desc">${skill.description}</div>
                                ${prereqText}
                            </div>
                            <div>
                                ${skill.unlocked ? 
                                    '<span class="tdq-skill-owned"><i class="fas fa-check"></i> Unlocked</span>' : 
                                    `<button onclick="window.progression.purchaseSkill('${pathKey}', '${skill.id}')" class="tdq-skill-btn ${this.skillPoints >= skill.cost ? 'tdq-affordable' : ''}">${skill.cost} pts</button>`
                                }
                            </div>
                        </div>
                    `;
                    }).join('')}
                </div>
            `;
        });
        
        overlay.innerHTML = `
            <div class="tdq-ledger">
                <div class="tdq-ledger-head">
                    <h2 class="tdq-ledger-title"><i class="fas fa-tree"></i> Divine Skill Tree</h2>
                    <div class="tdq-ledger-sub">+1 point each level · ${this.spentPoints} spent</div>
                    <div class="tdq-ledger-points"><i class="fas fa-star"></i> Skill Points <b id="skill-points">${this.skillPoints}</b></div>
                </div>
                <div class="tdq-ledger-grid">
                    ${skillContent}
                </div>
                <div class="tdq-ledger-foot">
                    ${this.spentPoints > 0 ? `<button onclick="window.progression.respecSkills()" class="tdq-ledger-close" style="margin-right:10px;"><i class="fas fa-rotate-left"></i> Reflect (refund ${this.spentPoints})</button>` : ''}
                    <button onclick="window.progression.closeSkillTree()" class="tdq-ledger-close">Close</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(overlay);
        this._wireLedger(overlay);
    }
    
    purchaseSkill(pathKey, skillId) {
        const skill = this.skillTree[pathKey].skills.find(s => s.id === skillId);
        if (!skill || skill.unlocked) return;

        // Check prerequisites before charging points.
        if (skill.prerequisites && skill.prerequisites.length > 0) {
            const allPrereqsMet = skill.prerequisites.every(prereqId =>
                this.unlocks.skills.includes(prereqId)
            );
            if (!allPrereqsMet) {
                this.game.showAchievement('Skill Locked', `Requires: ${skill.prerequisites.join(', ')}`);
                return;
            }
        }

        if (this.skillPoints < skill.cost) {
            this.game.showAchievement('Not Yet Given', `Needs ${skill.cost} skill points — gain levels to receive them.`);
            return;
        }

        this.skillPoints -= skill.cost;
        this.spentPoints += skill.cost;
        skill.unlocked = true;
        if (!this.unlocks.skills.includes(skillId)) this.unlocks.skills.push(skillId);
        this.game.showAchievement('Skill Purchased!', skill.name);
        this.showSkillTree(); // Refresh the tree
    }

    // Battle-skill gate: the tree node that teaches a combat technique sets
    // `battleSkill`; the battle layer asks here so the locked/unlocked state
    // has one source of truth.
    hasBattleSkill(skillId) {
        for (const path of Object.values(this.skillTree)) {
            for (const skill of path.skills) {
                if (skill.unlocked && skill.battleSkill === skillId) return true;
            }
        }
        return false;
    }

    // Refund every point spent in the tree so a build can be reconsidered.
    // Milestone-granted skills are free and are re-applied afterwards, so
    // reflecting never costs you what grace gave you.
    respecSkills() {
        const refund = this.spentPoints || 0;
        if (!refund) return;
        this.skillPoints = (this.skillPoints || 0) + refund;
        this.spentPoints = 0;
        this.unlocks.skills = [];
        for (const path of Object.values(this.skillTree)) {
            for (const skill of path.skills) skill.unlocked = false;
        }
        this.milestones.forEach((m) => {
            if ((this.playerLevel || 1) < m.level || !m.reward || !m.reward.skill) return;
            const id = m.reward.skill;
            if (!this.unlocks.skills.includes(id)) this.unlocks.skills.push(id);
            for (const path of Object.values(this.skillTree)) {
                const skill = path.skills.find((s) => s.id === id);
                if (skill) skill.unlocked = true;
            }
        });
        if (this.game && typeof this.game.showAchievement === 'function') {
            this.game.showAchievement('Reflected', `${refund} skill points returned.`);
        }
        this.updateLevelDisplay();
        this.showSkillTree();
    }

    // Restore persisted unlocks onto the tree (save/load) without re-charging
    // points or firing toasts.
    restoreUnlockedSkills(ids) {
        if (!Array.isArray(ids)) return;
        ids.forEach((id) => {
            if (!this.unlocks.skills.includes(id)) this.unlocks.skills.push(id);
            for (const path of Object.values(this.skillTree)) {
                const skill = path.skills.find(s => s.id === id);
                if (skill) skill.unlocked = true;
            }
        });
    }
    
    // Shared accessibility wiring for the ledger overlays: dialog semantics,
    // Escape to close, and focus moved to the first action.
    _wireLedger(overlay) {
        if (!overlay) return;
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        const onKey = (e) => {
            if (!document.body.contains(overlay)) { document.removeEventListener('keydown', onKey); return; }
            if (e.key === 'Escape') { overlay.remove(); document.removeEventListener('keydown', onKey); }
        };
        document.addEventListener('keydown', onKey);
        const focusable = overlay.querySelector('button:not([disabled])');
        if (focusable) { try { focusable.focus(); } catch (e) {} }
    }

    closeSkillTree() {
        const overlay = document.getElementById('skill-tree-overlay');
        if (overlay) overlay.remove();
    }
    
    // Add experience for various actions. `bonusPct` is a fraction (0.2 =
    // +20%) — the old code added it as flat XP, so "Battle XP +20%" awarded
    // +0 XP and the passive was invisible.
    addExperienceForAction(action, bonusPct = 0) {
        const expGains = {
            choice: 10,
            battle_win: 50,
            puzzle_solve: 30,
            meditation: 20,
            milestone: 100
        };
        
        const baseGain = expGains[action] || 5;
        const totalGain = baseGain + Math.round(baseGain * (Number(bonusPct) || 0));
        this.gainExperience(totalGain);
    }
    
    getUnlockedSkill(id) {
        for (const path of Object.values(this.skillTree)) {
            const skill = path.skills.find(s => s.id === id);
            if (skill && skill.unlocked) return skill;
        }
        return null;
    }
    
    getPassiveBonus(type) {
        let total = 0;
        for (const path of Object.values(this.skillTree)) {
            for (const skill of path.skills) {
                if (skill.unlocked && skill.effect && skill.effect.type === type) {
                    total += skill.effect.value;
                }
            }
        }
        return total;
    }
    
    // Passive effects that need no live wrapping: damage_reduction and
    // max_hp are read at battle time; post_battle_heal is applied in the
    // battle's victory path (a battleVictory listener would fire before the
    // battle carries its vitals out, so the heal would be overwritten).
    wirePassiveEffects() {
        if (!window.game) return;
        // Keener Insight: puzzles award bonus wisdom (the perk used to set a
        // property nothing ever read).
        document.addEventListener('puzzleSolved', () => {
            try {
                const bonus = Number(window.questPerks && window.questPerks.wisdomBonus) || 0;
                if (bonus > 0 && window.game && window.game.playerStats) {
                    window.game.playerStats.wisdom = Math.min(100, (window.game.playerStats.wisdom || 0) + bonus);
                    if (typeof window.game.updateStats === 'function') window.game.updateStats();
                }
            } catch (e) {}
        });
    }
}

// Initialize progression system. This must exist before game.loadGame() runs
// (the save-confirm prompt fires at 1s): loadGame() restores skill points,
// tree unlocks and questPerks onto window.progressionSystem, and re-runs
// milestone checks. The old 4s delay meant a confirmed save restored none of
// that and every purchased skill silently vanished on reload.
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (window.game) {
            window.progressionSystem = new ProgressionSystem(window.game);
            
            // Hook into game actions for experience gains
            const originalMakeChoice = window.game.makeChoice.bind(window.game);
            window.game.makeChoice = function(choiceIndex) {
                const result = originalMakeChoice(choiceIndex);
                const bonus = window.progressionSystem.getPassiveBonus('choice_exp');
                window.progressionSystem.addExperienceForAction('choice', bonus);
                return result;
            };
            
            // Battle victories
            document.addEventListener('battleVictory', () => {
                const bonus = window.progressionSystem.getPassiveBonus('battle_exp');
                window.progressionSystem.addExperienceForAction('battle_win', bonus);
                window.progressionSystem.achState.battlesWon++;
                window.progressionSystem.gracePoints += 1;
                if (window.battle && window.battle.currentEnemy && window.battle.currentEnemy.isBoss) {
                    window.progressionSystem.achState.bossesDefeated++;
                }
                window.progressionSystem.evaluateAchievements();
            });

            // Battle defeats
            document.addEventListener('battleDefeat', () => {
                window.progressionSystem.achState.battlesLost++;
            });

            // Puzzle solutions
            document.addEventListener('puzzleSolved', () => {
                const bonus = window.progressionSystem.getPassiveBonus('puzzle_exp');
                window.progressionSystem.addExperienceForAction('puzzle_solve', bonus);
                window.progressionSystem.achState.puzzlesSolved++;
                window.progressionSystem.gracePoints += 1;
                window.progressionSystem.evaluateAchievements();
            });

            // Stat changes re-check achievements
            document.addEventListener('statsChanged', () => {
                window.progressionSystem.evaluateAchievements();
            });
        }
    }, 0);
});
