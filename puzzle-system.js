// Puzzle System for The Divine Quest

class DivinePuzzles {
    constructor(game) {
        this.game = game;
        this.currentPuzzle = null;
        this.puzzles = this.initPuzzles();
        this.solvedPuzzles = [];
    }
    
    initPuzzles() {
        return [
            {
                id: 'ancient_runes',
                name: 'Ancient Divine Runes',
                description: 'Arrange the sacred runes in the correct order to unlock divine wisdom',
                type: 'sequence',
                difficulty: 'easy',
                solution: ['faith', 'wisdom', 'compassion'],
                runes: ['faith', 'wisdom', 'compassion', 'love', 'hope', 'charity'],
                reward: { wisdom: 15, faith: 10 }
            },
            {
                id: 'moral_dilemma',
                name: 'The Moral Dilemma',
                description: 'Choose the most compassionate path in this complex ethical situation',
                type: 'choice',
                difficulty: 'medium',
                scenario: 'You see a starving person steal bread to feed their family. The shopkeeper will lose their livelihood. What do you do?',
                options: [
                    { text: 'Punish the thief to uphold justice', effect: { faith: 5, wisdom: 10, compassion: -10 } },
                    { text: 'Help the thief and pay the shopkeeper', effect: { faith: 10, wisdom: 5, compassion: 20 } },
                    { text: 'Teach both about forgiveness and community', effect: { faith: 15, wisdom: 15, compassion: 15 } }
                ],
                reward: { compassion: 20, wisdom: 10 }
            },
            {
                id: 'scripture_cipher',
                name: 'Sacred Scripture Cipher',
                description: 'Decode the hidden message in this ancient text',
                type: 'cipher',
                difficulty: 'hard',
                cipher: 'Vg\'f gur terng rabhtu gb gel naq gel ntnva.',
                solution: 'It\'s the best thing to try and try again.',
                hint: 'The letters have shifted in the alphabet',
                reward: { wisdom: 25, faith: 15 }
            },
            {
                id: 'light_pattern',
                name: 'Divine Light Pattern',
                description: 'Recreate the sacred pattern of divine light',
                type: 'pattern',
                difficulty: 'medium',
                pattern: [
                    [1, 0, 1],
                    [0, 1, 0],
                    [1, 0, 1]
                ],
                reward: { faith: 20, compassion: 10 }
            },
            {
                id: 'prayer_math',
                name: 'Mathematics of Prayer',
                description: 'Solve this divine mathematical puzzle',
                type: 'math',
                difficulty: 'easy',
                question: 'If 3 prayers grant 5 blessings, and 7 prayers grant 12 blessings, how many blessings do 10 prayers grant?',
                solution: '17',
                explanation: 'Pattern: blessings = prayers + 2, so 10 + 7 = 17',
                reward: { wisdom: 20 }
            },
            {
                id: 'parable_riddle',
                name: 'The Parable of Hidden Light',
                description: 'Answer this ancient riddle to uncover divine wisdom',
                type: 'riddle',
                difficulty: 'medium',
                riddle: 'I have no wings, yet I fly. I have no voice, yet I teach truth. I have no gold, yet I am more precious than rubies. What am I?',
                options: [
                    { text: 'A golden crown worn by kings', correct: false },
                    { text: 'Wisdom gifted from above', correct: true },
                    { text: 'A silent stone from the temple', correct: false }
                ],
                hint: 'The answer lies not in earthly riches, but in heavenly gifts...',
                reward: { wisdom: 20, faith: 10 }
            },
            {
                id: 'creation_memory',
                name: 'Recalling the Order of Creation',
                description: 'Memorize the divine sequence and reproduce it to unlock wisdom',
                type: 'sequence_memory',
                difficulty: 'hard',
                symbols: ['🌅', '🌊', '🌿', '⭐', '🔥'],
                sequence: [0, 1, 2, 3, 4],
                reward: { wisdom: 30, faith: 20 }
            },
            {
                id: 'verse_scramble',
                name: 'Verse Scramble',
                description: 'Unscramble the sacred scripture phrase to reveal divine truth',
                type: 'verse-scramble',
                difficulty: 'easy',
                phrase: 'For God so loved the world that He gave His one and only Son',
                scrambled: 'Son His only and one His gave He world the that loved so God For',
                solution: 'For God so loved the world that He gave His one and only Son',
                reward: { faith: 15, wisdom: 10 }
            },
            {
                id: 'theme_match',
                name: 'Theme Match',
                description: 'Match the sacred verse to its correct book and theme',
                type: 'theme-match',
                difficulty: 'medium',
                verse: 'In the beginning God created the heavens and the earth',
                options: [
                    { text: 'Genesis - The Beginning of Creation', correct: true },
                    { text: 'Exodus - The Escape from Egypt', correct: false },
                    { text: 'Psalms - Songs of Praise', correct: false },
                    { text: 'Matthew - The Gospel of the King', correct: false }
                ],
                hint: 'This verse opens the very first book of the sacred text...',
                reward: { wisdom: 20, faith: 15 }
            },
            {
                id: 'verse_order_creation',
                name: 'Order the Creation Account',
                description: 'Sequence these fragments from the Genesis creation account in their correct biblical order',
                type: 'verse-order',
                difficulty: 'easy',
                fragments: [
                    'In the beginning God created the heavens and the earth',
                    'And the earth was without form, and void',
                    'And God said, Let there be light',
                    'And God saw the light, that it was good'
                ],
                solution: [
                    'In the beginning God created the heavens and the earth',
                    'And the earth was without form, and void',
                    'And God said, Let there be light',
                    'And God saw the light, that it was good'
                ],
                hint: 'The first fragment mentions the very beginning of all things...',
                reward: { faith: 15, wisdom: 15 }
            },
            {
                id: 'verse_order_plagues',
                name: 'The Plagues of Egypt',
                description: 'Arrange these events from the Exodus in their chronological order',
                type: 'verse-order',
                difficulty: 'medium',
                fragments: [
                    'The death of the firstborn',
                    'Turning of the Nile to blood',
                    'The Passover lamb is sacrificed',
                    'Darkness covers the land for three days'
                ],
                solution: [
                    'Turning of the Nile to blood',
                    'Darkness covers the land for three days',
                    'The Passover lamb is sacrificed',
                    'The death of the firstborn'
                ],
                hint: 'The plagues progressed from water to darkness to the final judgment...',
                reward: { faith: 20, wisdom: 20 }
            },
            {
                id: 'verse_order_redemption',
                name: 'The Story of Redemption',
                description: 'Sequence these sacred events in the order they occurred in salvation history',
                type: 'verse-order',
                difficulty: 'hard',
                fragments: [
                    'Christ is crucified for our sins',
                    'The Holy Spirit descends at Pentecost',
                    'Jesus is baptized in the Jordan',
                    'Jesus ascends into heaven'
                ],
                solution: [
                    'Jesus is baptized in the Jordan',
                    'Christ is crucified for our sins',
                    'Jesus ascends into heaven',
                    'The Holy Spirit descends at Pentecost'
                ],
                hint: 'Consider the earthly ministry of Christ: His baptism, His death, His ascension, and the Spirit\'s coming...',
                reward: { faith: 25, wisdom: 25 }
            },
            {
                id: 'creed_match',
                name: 'Creed Match',
                description: 'Match the Scripture/creed fragment to its correct source',
                type: 'creed-match',
                difficulty: 'medium',
                verse: 'In the beginning God created the heavens and the earth.',
                options: [
                    { text: 'Genesis 1:1', correct: true },
                    { text: 'John 1:1', correct: false },
                    { text: 'Psalm 23:1', correct: false },
                    { text: 'Isaiah 40:8', correct: false }
                ],
                hint: 'This is the very first verse of the very first book of the sacred text...',
                reward: { wisdom: 20, faith: 15 }
            },
            {
                id: 'solas_match',
                name: 'Five Solas',
                description: 'Match each sola to its meaning — the rallying cries of the Reformation',
                type: 'choice',
                difficulty: 'medium',
                verse: 'Sola Fide: we are justified before God by...',
                options: [
                    { text: 'Faith alone in Christ alone, not by works', correct: true },
                    { text: 'Faith plus the sacraments administered by priests', correct: false },
                    { text: 'Scripture alone as final authority', correct: false },
                    { text: 'Grace earned through pilgrimage and penance', correct: false }
                ],
                hint: 'Luther called this the article by which the church stands or falls...',
                reward: { faith: 20, wisdom: 15 }
            }
        ];
    }
    
    getDifficultyRank(difficulty) {
        const ranks = { 'easy': 1, 'medium': 2, 'hard': 3 };
        return ranks[difficulty] || 0;
    }

    startRandomPuzzle() {
        if (this.currentPuzzle) return;
        
        const availablePuzzles = this.puzzles.filter(p => !this.solvedPuzzles.includes(p.id));
        if (availablePuzzles.length === 0) return;
        
        const puzzle = availablePuzzles[Math.floor(Math.random() * availablePuzzles.length)];
        
        // Difficulty scaling: at higher faith, upgrade verse-order puzzles to harder pool
        const faithLevel = this.game.playerStats.faith;
        if (puzzle.type === 'verse-order' && faithLevel >= 50) {
            const currentRank = this.getDifficultyRank(puzzle.difficulty);
            const allUnsolved = this.puzzles.filter(p => !this.solvedPuzzles.includes(p.id));
            const harderPuzzles = allUnsolved.filter(p => 
                p.type === 'verse-order' && 
                this.getDifficultyRank(p.difficulty) > currentRank
            );
            if (harderPuzzles.length > 0) {
                const harder = harderPuzzles[Math.floor(Math.random() * harderPuzzles.length)];
                this.currentPuzzle = harder;
                this.showPuzzle(harder);
                return;
            }
        }
        
        this.currentPuzzle = puzzle;
        this.showPuzzle(puzzle);
    }
    
    // The trial verse gate — a real question about a real verse.
    // Built from the WEB pack in window.__TDQ_CONTENT (the same public-
    // domain text the Study Guide ships), themed to the chapter's books.
    // Two question shapes: complete the passage, or name where it's from.
    // Returns false when the pack is missing (caller falls back to the
    // legacy pool). `witness` builds the Deeper Witness variant: one
    // attempt, no hint, bonus faith/wisdom — offered after a cleanse.
    buildVerseGate(fromChapter, witness) {
        const ch = fromChapter | 0;
        const packs = (window.__TDQ_CONTENT && window.__TDQ_CONTENT.packs) || {};
        const verses = (packs.verses && packs.verses.verses) || [];
        if (verses.length < 4) return false;

        let theme = '';
        let place = '';
        try {
            const c = ((packs.chapters && packs.chapters.chapters) || [])[ch];
            if (c) {
                theme = c.theme || '';
                place = c.location || c.title || '';
            }
        } catch (e) {}

        const THEME_BOOKS = {
            grace: ['Romans', 'Ephesians', 'Galatians', 'John', '1 John', 'Titus'],
            prayer: ['Matthew', 'Luke', 'Psalm', 'Philippians', 'James'],
            scripture: ['Psalm', 'Hebrews', '2 Timothy', 'Proverbs', 'Colossians'],
            evangelism: ['Matthew', 'Romans', 'Acts', 'Luke', 'John'],
            glory: ['Exodus', 'John', 'Psalm', 'Revelation', 'Hebrews'],
            sanctification: ['Romans', 'Galatians', 'Colossians', 'Hebrews', '1 Peter']
        };
        const want = THEME_BOOKS[theme] || [];
        let pool = want.length ? verses.filter((v) => want.indexOf(v.book) !== -1) : verses.slice();
        if (pool.length < 5) pool = verses.slice();

        const shuffle = (arr) => {
            const a = arr.slice();
            for (let i = a.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                const t = a[i]; a[i] = a[j]; a[j] = t;
            }
            return a;
        };

        const main = pool[Math.floor(Math.random() * pool.length)];
        const rest = shuffle(verses.filter((v) => v.ref !== main.ref)).slice(0, 3);
        if (rest.length < 3 || !main.text) return false;

        const text = String(main.text).trim();
        const quote = (s) => '\u201C' + s + '\u201D';
        const tailFrom = (s) => {
            let cut = Math.floor(s.length * 0.55);
            while (cut < s.length && s[cut] !== ' ') cut++;
            return s.slice(cut).trim().replace(/[.,;:!?\u201D]+$/, '');
        };

        let prompt;
        let scenario;
        let options;
        let hint;
        const tail = tailFrom(text);
        const canComplete = text.length >= 64 && tail.split(/\s+/).length >= 3;
        if (canComplete && Math.random() < 0.55) {
            prompt = 'Complete the passage \u2014 ' + main.ref;
            scenario = quote(text.slice(0, text.length - tail.length).trim().replace(/\s+$/, '') + ' \u2026____');
            options = shuffle([{ text: tail, correct: true }].concat(
                rest.map((v) => ({ text: tailFrom(String(v.text || '')), correct: false }))
            ));
            hint = 'The passage is ' + main.ref + ' \u2014 only one ending here is truly written.';
        } else {
            prompt = 'Where is this written?';
            scenario = quote(text);
            options = shuffle([{ text: main.ref, correct: true }].concat(
                rest.map((v) => ({ text: v.ref, correct: false }))
            ));
            hint = 'It comes from ' + main.book + ' \u2014 remember who the passage speaks to.';
        }

        // A distractor ending identical to the true one would be unfair.
        if (options.filter((o) => o.correct).length !== 1) return false;

        return {
            id: (witness ? 'witness-' : 'verse-gate-') + ch + '-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 10000),
            type: 'verse-gate',
            name: place || ((witness ? 'Deeper Witness ' : 'Verse Gate ') + (ch + 1)),
            description: witness
                ? 'One attempt only — the Word, without a net.'
                : 'Complete the passage to break the seal.',
            difficulty: witness ? 'Deeper Witness' : ('Trial ' + (ch + 1)),
            prompt: prompt,
            scenario: scenario,
            options: options,
            hint: hint,
            reward: witness ? { faith: 6, wisdom: 4 } : { faith: 4 },
            wrong: witness
                ? 'The witness falters \u2014 one attempt only. The Word still stands.'
                : 'The seal holds. Read the passage again \u2014 the Word never changes.',
            witness: !!witness,
            witnessFrom: witness ? ch : null
        };
    }

    startGatePuzzle(fromChapter) {
        const puzzle = this.buildVerseGate(fromChapter, false);
        if (!puzzle) return false;
        this.showPuzzle(puzzle);
        return true;
    }

    // Deeper Witness: the optional post-cleanse gate (one attempt, no hint).
    // Returns false when the pack is missing or the witness is already done.
    startWitnessGate(fromChapter) {
        const ch = fromChapter | 0;
        if (this.currentPuzzle) return false;
        const g = window.game;
        if (g && g.world && g.world.witness && g.world.witness[ch]) return false;
        const puzzle = this.buildVerseGate(ch, true);
        if (!puzzle) return false;
        this.showPuzzle(puzzle);
        return true;
    }
    
    showPuzzle(puzzle) {
        this.currentPuzzle = puzzle;
        const overlay = document.createElement('div');
        overlay.className = 'fixed inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center z-50';
        overlay.id = 'puzzle-overlay';
        
        let puzzleContent = '';
        
        switch(puzzle.type) {
            case 'verse-gate':
                puzzleContent = this.createChoicePuzzle(puzzle);
                break;
            case 'sequence':
                puzzleContent = this.createSequencePuzzle(puzzle);
                break;
            case 'choice':
                puzzleContent = this.createChoicePuzzle(puzzle);
                break;
            case 'cipher':
                puzzleContent = this.createCipherPuzzle(puzzle);
                break;
            case 'pattern':
                puzzleContent = this.createPatternPuzzle(puzzle);
                break;
            case 'math':
                puzzleContent = this.createMathPuzzle(puzzle);
                break;
            case 'riddle':
                puzzleContent = this.createRiddlePuzzle(puzzle);
                break;
            case 'sequence_memory':
                puzzleContent = this.createSequenceMemoryPuzzle(puzzle);
                break;
            case 'verse-scramble':
                puzzleContent = this.createVerseScramblePuzzle(puzzle);
                break;
            case 'theme-match':
                puzzleContent = this.createThemeMatchPuzzle(puzzle);
                break;
            case 'verse-order':
                puzzleContent = this.createVerseOrderPuzzle(puzzle);
                break;
            case 'creed-match':
                puzzleContent = this.createChoicePuzzle(puzzle);
                break;
            default:
                if (puzzle.options && puzzle.options.length > 0) {
                    puzzleContent = this.createChoicePuzzle(puzzle);
                } else {
                    puzzleContent = '<div class="text-center text-gray-400">This puzzle type is not available.</div>';
                }
                break;
        }
        
        const isVerseGate = puzzle.type === 'verse-gate';
        const isWitness = !!puzzle.witness;
        overlay.innerHTML = `
            <div class="bg-black bg-opacity-80 rounded-2xl p-8 max-w-3xl w-full mx-4 border-2 border-yellow-500 shadow-2xl">
                <div class="text-center mb-6">
                    <h2 class="text-3xl font-bold text-yellow-400 mb-2">${isWitness ? '✝ Deeper Witness' : (isVerseGate ? '📜 Verse Gate' : '🧩 Divine Puzzle')}</h2>
                    <h3 class="text-xl text-white mb-2">${puzzle.name}</h3>
                    <p class="text-gray-300">${puzzle.description}</p>
                    <div class="mt-2 text-sm text-yellow-300">Difficulty: ${puzzle.difficulty}</div>
                </div>
                
                ${puzzleContent}
                
                <div class="flex justify-center space-x-4 mt-6">
                    ${isWitness ? '' : `<button onclick="window.puzzles.getHint()" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg">
                        💡 Get Hint (-5 Wisdom)
                    </button>`}
                    <button onclick="window.puzzles.closePuzzle()" class="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg">
                        ❌ Close Puzzle
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(overlay);
        window.puzzles = this;
    }
    
    createSequencePuzzle(puzzle) {
        const shuffled = [...puzzle.runes].sort(() => Math.random() - 0.5);
        
        return `
            <div class="bg-gray-800 rounded-lg p-6">
                <div class="text-center mb-4">
                    <p class="text-gray-300 mb-4">Arrange the runes in the correct divine order:</p>
                    <div class="flex justify-center space-x-2 mb-6" id="rune-container">
                        ${shuffled.map((rune, index) => `
                            <div class="rune-tile bg-purple-600 hover:bg-purple-700 text-white p-4 rounded-lg cursor-pointer transform transition-all hover:scale-105" 
                                 data-rune="${rune}" onclick="window.puzzles.selectRune('${rune}')">
                                <div class="text-2xl mb-1">${this.getRuneEmoji(rune)}</div>
                                <div class="text-sm capitalize">${rune}</div>
                            </div>
                        `).join('')}
                    </div>
                    <div class="flex justify-center space-x-2" id="sequence-display">
                        ${puzzle.solution.map((_, index) => `
                            <div class="w-20 h-20 border-2 border-dashed border-gray-500 rounded-lg flex items-center justify-center" id="slot-${index}">
                                <div class="text-gray-500 text-3xl">?</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div class="text-center">
                    <button onclick="window.puzzles.checkSequence()" class="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-bold">
                        Submit Solution
                    </button>
                </div>
            </div>
        `;
    }
    
    createChoicePuzzle(puzzle) {
        const promptBlock = puzzle.prompt ? `<p class="text-base font-bold text-yellow-200 mb-4">${puzzle.prompt}</p>` : '';
        const already = typeof puzzle.scenario === 'string' && /^[“"'']/.test(puzzle.scenario);
        const scenarioBlock = puzzle.scenario
            ? `<p class="text-lg text-gray-200 mb-6 italic">${already ? puzzle.scenario : '"' + puzzle.scenario + '"'}</p>`
            : '';
        // The fragment to identify (creed_match/solas_match carry it as
        // `verse`). Without it the puzzle shows options with no question.
        const verseBlock = (!puzzle.scenario && puzzle.verse) ? `<p class="text-xl italic text-yellow-100 bg-black bg-opacity-40 rounded-lg p-4 mb-2">"${puzzle.verse}"</p><p class="text-sm text-gray-300 mb-6">Which source is this from?</p>` : '';
        return `
            <div class="bg-gray-800 rounded-lg p-6">
                <div class="text-center mb-6">
                    ${promptBlock}
                    ${scenarioBlock}
                    ${verseBlock}
                    <div class="space-y-3">
                        ${puzzle.options.map((option, index) => `
                            <button onclick="window.puzzles.submitAnswer(${index}, this)" class="w-full text-left bg-gray-700 hover:bg-gray-600 text-white p-4 rounded-lg transition-all">
                                <div class="font-bold">${String.fromCharCode(65 + index)}. ${option.text}</div>
                            </button>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }
    
    submitAnswer(choiceIndex, el) {
        const option = this.currentPuzzle.options[choiceIndex];
        if (!option) return;
        if (option.correct) {
            this.solvePuzzle();
        } else {
            this.markWrong(el, choiceIndex);
            // Count misses for the trial's Wise star (world-map reads this
            // during the synchronous puzzleSolved dispatch, before null-out).
            this.currentPuzzle.wrongCount = (this.currentPuzzle.wrongCount || 0) + 1;
            // Deeper Witness is one attempt — a miss ends it (the cleanse stays).
            if (this.currentPuzzle.witness) {
                this.failWitness();
                return;
            }
            this.showError((this.currentPuzzle && this.currentPuzzle.wrong) || 'Not the correct match. Try again!');
        }
    }

    markWrong(el, choiceIndex) {
        // Programmatic callers (qa-visual, probes) pass no element — find the
        // option button by its render order inside the open overlay.
        if (!el && typeof choiceIndex === 'number' && choiceIndex >= 0) {
            const btns = document.querySelectorAll(
                '#puzzle-overlay [onclick*="submitAnswer"], #puzzle-overlay [onclick*="checkRiddle"], #puzzle-overlay [onclick*="checkThemeMatch"]');
            el = btns[choiceIndex] || null;
        }
        if (!el) return;
        el.classList.add('tdq-opt-wrong');
        el.disabled = true;
    }
    
    createCipherPuzzle(puzzle) {
        return `
            <div class="bg-gray-800 rounded-lg p-6">
                <div class="text-center mb-6">
                    <p class="text-gray-300 mb-4">Decode this sacred message:</p>
                    <div class="bg-black p-4 rounded-lg mb-4">
                        <p class="text-xl font-mono text-yellow-400">${puzzle.cipher}</p>
                    </div>
                    <input type="text" id="cipher-answer" placeholder="Enter decoded message..." 
                           class="w-full bg-gray-700 text-white p-3 rounded-lg text-center">
                </div>
                <div class="text-center">
                    <button onclick="window.puzzles.checkCipher()" class="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-bold">
                        Submit Solution
                    </button>
                </div>
            </div>
        `;
    }
    
    createPatternPuzzle(puzzle) {
        return `
            <div class="bg-gray-800 rounded-lg p-6">
                <div class="text-center mb-6">
                    <p class="text-gray-300 mb-4">Recreate this divine light pattern:</p>
                    <div class="flex justify-center mb-6">
                        <div class="bg-black p-4 rounded-lg">
                            ${puzzle.pattern.map(row => `
                                <div class="flex">
                                    ${row.map(cell => `
                                        <div class="w-8 h-8 m-1 ${cell ? 'bg-yellow-400' : 'bg-gray-600'} rounded"></div>
                                    `).join('')}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    <div class="flex justify-center">
                        <div class="bg-black p-4 rounded-lg" id="pattern-grid">
                            ${[0, 1, 2].map(row => `
                                <div class="flex">
                                    ${[0, 1, 2].map(col => `
                                        <div class="w-8 h-8 m-1 bg-gray-600 rounded cursor-pointer hover:bg-gray-500" 
                                             data-row="${row}" data-col="${col}"
                                             onclick="window.puzzles.togglePattern(${row}, ${col})"></div>
                                    `).join('')}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
                <div class="text-center">
                    <button onclick="window.puzzles.checkPattern()" class="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-bold">
                        Submit Solution
                    </button>
                </div>
            </div>
        `;
    }
    
    createMathPuzzle(puzzle) {
        return `
            <div class="bg-gray-800 rounded-lg p-6">
                <div class="text-center mb-6">
                    <p class="text-lg text-gray-200 mb-6">${puzzle.question}</p>
                    <input type="number" id="math-answer" placeholder="Enter your answer..." 
                           class="w-full bg-gray-700 text-white p-3 rounded-lg text-center text-2xl">
                </div>
                <div class="text-center">
                    <button onclick="window.puzzles.checkMath()" class="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-bold">
                        Submit Solution
                    </button>
                </div>
            </div>
        `;
    }
    
    createRiddlePuzzle(puzzle) {
        return `
            <div class="bg-gray-800 rounded-lg p-6">
                <div class="text-center mb-6">
                    <div class="text-5xl mb-4">📜</div>
                    <p class="text-lg text-gray-200 mb-6 italic">"${puzzle.riddle}"</p>
                    <div class="space-y-3">
                        ${puzzle.options.map((option, index) => `
                            <button onclick="window.puzzles.checkRiddle(${index}, this)" class="w-full text-left bg-gray-700 hover:bg-gray-600 text-white p-4 rounded-lg transition-all">
                                <div class="font-bold">${String.fromCharCode(65 + index)}. ${option.text}</div>
                            </button>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }
    
    createSequenceMemoryPuzzle(puzzle) {
        return `
            <div class="bg-gray-800 rounded-lg p-6">
                <div class="text-center mb-6">
                    <p class="text-gray-300 mb-4">Memorize the divine sequence, then reproduce it in the correct order:</p>
                    <div id="memory-display" class="flex justify-center space-x-2 mb-6 min-h-[80px] items-center">
                        <div class="text-gray-500 text-2xl">Press "Show Sequence" to begin</div>
                    </div>
                    <button id="memory-play-btn" onclick="window.puzzles.playSequence()" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg mb-6">
                        Show Sequence
                    </button>
                    <div class="flex justify-center space-x-2 mb-6" id="memory-input">
                        ${puzzle.symbols.map((symbol, index) => `
                            <div class="symbol-tile bg-purple-600 hover:bg-purple-700 text-white w-16 h-16 flex items-center justify-center rounded-lg cursor-pointer text-3xl transform transition-all hover:scale-105"
                                 data-index="${index}" data-symbol="${symbol}" onclick="window.puzzles.selectSymbol(${index})">
                                ${symbol}
                            </div>
                        `).join('')}
                    </div>
                    <div class="flex justify-center space-x-2 mb-6" id="player-sequence-display">
                        ${puzzle.sequence.map((_, i) => `
                            <div class="w-16 h-16 border-2 border-dashed border-gray-500 rounded-lg flex items-center justify-center" id="memory-slot-${i}">
                                <div class="text-gray-500 text-3xl">?</div>
                            </div>
                        `).join('')}
                    </div>
                    <button onclick="window.puzzles.checkSequenceMemory()" class="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-bold">
                        Submit Sequence
                    </button>
                </div>
            </div>
        `;
    }

    createVerseScramblePuzzle(puzzle) {
        return `
            <div class="bg-gray-800 rounded-lg p-6">
                <div class="text-center mb-6">
                    <p class="text-gray-300 mb-4">Unscramble the sacred scripture phrase:</p>
                    <div class="bg-black p-4 rounded-lg mb-4">
                        <p class="text-xl font-mono text-yellow-400">${puzzle.scrambled}</p>
                    </div>
                    <input type="text" id="verse-answer" placeholder="Enter the unscrambled phrase..."
                           class="w-full bg-gray-700 text-white p-3 rounded-lg text-center">
                </div>
                <div class="text-center">
                    <button onclick="window.puzzles.checkVerseScramble()" class="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-bold">
                        Submit Solution
                    </button>
                </div>
            </div>
        `;
    }

    createThemeMatchPuzzle(puzzle) {
        return `
            <div class="bg-gray-800 rounded-lg p-6">
                <div class="text-center mb-6">
                    <p class="text-gray-300 mb-4">Identify the book and theme of this sacred verse:</p>
                    <div class="bg-black p-4 rounded-lg mb-4">
                        <p class="text-xl italic text-white">"${puzzle.verse}"</p>
                    </div>
                    <div class="space-y-3">
                        ${puzzle.options.map((option, index) => `
                            <button onclick="window.puzzles.checkThemeMatch(${index}, this)" class="w-full text-left bg-gray-700 hover:bg-gray-600 text-white p-4 rounded-lg transition-all">
                                <div class="font-bold">${String.fromCharCode(65 + index)}. ${option.text}</div>
                            </button>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    createVerseOrderPuzzle(puzzle) {
        puzzle._shuffledFragments = [...puzzle.fragments].sort(() => Math.random() - 0.5);
        this.playerSequence = [];

        return `
            <div class="bg-gray-800 rounded-lg p-6">
                <div class="text-center mb-4">
                    <p class="text-gray-300 mb-4">Sequence these sacred fragments in their correct biblical order:</p>
                    <div class="flex justify-center flex-wrap gap-2 mb-6" id="verse-fragments">
                        ${puzzle._shuffledFragments.map((fragment, index) => `
                            <button onclick="window.puzzles.selectVerseFragment(${index})" 
                                    class="verse-fragment-btn bg-purple-600 hover:bg-purple-700 text-white p-3 rounded-lg transition-all">
                                ${fragment}
                            </button>
                        `).join('')}
                    </div>
                    <div class="text-center mb-4">
                        <p class="text-sm text-gray-400 mb-2">Your sequence:</p>
                        <div class="flex justify-center flex-wrap gap-2" id="verse-order-display">
                            <span class="text-gray-500">Click fragments above to build the sequence</span>
                        </div>
                    </div>
                    <div class="text-center">
                        <button onclick="window.puzzles.clearVerseOrder()" class="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg mr-2">
                            Clear
                        </button>
                        <button onclick="window.puzzles.checkVerseOrder()" class="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-bold">
                            Submit Solution
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    selectVerseFragment(index) {
        if (!this.playerSequence) this.playerSequence = [];

        const fragment = this.currentPuzzle._shuffledFragments[index];
        this.playerSequence.push(fragment);

        // Disable the clicked button
        const buttons = document.querySelectorAll('#verse-fragments .verse-fragment-btn');
        if (buttons[index]) {
            buttons[index].disabled = true;
            buttons[index].classList.add('opacity-30', 'pointer-events-none');
        }

        this.updateVerseOrderDisplay();
    }

    updateVerseOrderDisplay() {
        const display = document.getElementById('verse-order-display');
        if (!display) return;

        if (!this.playerSequence || this.playerSequence.length === 0) {
            display.innerHTML = '<span class="text-gray-500">Click fragments above to build the sequence</span>';
            return;
        }

        display.innerHTML = this.playerSequence.map((frag, i) => `
            <div class="bg-yellow-600 text-white p-2 rounded-lg">
                <span class="text-sm text-gray-300">${i + 1}.</span> ${frag}
            </div>
        `).join('');
    }

    clearVerseOrder() {
        this.playerSequence = [];

        // Re-enable all fragment buttons
        document.querySelectorAll('#verse-fragments .verse-fragment-btn').forEach(btn => {
            btn.disabled = false;
            btn.classList.remove('opacity-30', 'pointer-events-none');
        });

        this.updateVerseOrderDisplay();
    }

    checkVerseOrder() {
        if (!this.playerSequence || this.playerSequence.length !== this.currentPuzzle.fragments.length) {
            this.showError(`You must sequence all ${this.currentPuzzle.fragments.length} fragments!`);
            return;
        }

        const correct = JSON.stringify(this.playerSequence) === JSON.stringify(this.currentPuzzle.fragments);
        if (correct) {
            this.solvePuzzle();
        } else {
            this.showError('Incorrect order. Consider the biblical timeline more carefully...');
            this.clearVerseOrder();
        }
    }
    
    getRuneEmoji(rune) {
        const emojis = {
            faith: '🙏',
            wisdom: '📚',
            compassion: '❤️',
            love: '💕',
            hope: '🌟',
            charity: '🤝'
        };
        return emojis[rune] || '✨';
    }
    
    selectRune(rune) {
        const slots = document.querySelectorAll('#sequence-display > div');
        const emptySlot = Array.from(slots).find(slot => slot.textContent === '?');
        
        if (emptySlot) {
            emptySlot.innerHTML = `<div class="text-2xl">${this.getRuneEmoji(rune)}</div>`;
            emptySlot.dataset.rune = rune;
            
            // Hide selected rune
            const runeTile = document.querySelector(`[data-rune="${rune}"]`);
            if (runeTile) {
                runeTile.style.opacity = '0.3';
                runeTile.style.pointerEvents = 'none';
            }
        }
    }
    
    checkSequence() {
        const slots = document.querySelectorAll('#sequence-display > div');
        const sequence = Array.from(slots).map(slot => slot.dataset.rune || '');
        
        if (sequence.join(',') === this.currentPuzzle.solution.join(',')) {
            this.solvePuzzle();
        } else {
            this.showError('Incorrect sequence. Try again!');
        }
    }
    
    makeChoice(choiceIndex) {
        const choice = this.currentPuzzle.options[choiceIndex];
        if (!choice) return;
        
        if (choice.correct !== undefined) {
            this.submitAnswer(choiceIndex);
            return;
        }
        
        if (!choice.effect) return;
        
        // Apply effects
        this.game.playerStats.faith += choice.effect.faith || 0;
        this.game.playerStats.wisdom += choice.effect.wisdom || 0;
        this.game.playerStats.compassion += choice.effect.compassion || 0;
        this.game.updateStats();
        
        // Best choice gives full reward
        if (this.currentPuzzle.options[2] && choice.effect.compassion === 15) { // The compassionate option
            this.solvePuzzle();
        } else {
            this.showPartialReward('You chose wisely, but there was a more compassionate path.');
        }
    }
    
    checkCipher() {
        const answer = document.getElementById('cipher-answer').value.toLowerCase().trim();
        if (answer === this.currentPuzzle.solution.toLowerCase()) {
            this.solvePuzzle();
        } else {
            this.showError('Incorrect decoding. Try again!');
        }
    }
    
    togglePattern(row, col) {
        const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        if (cell.classList.contains('bg-yellow-400')) {
            cell.classList.remove('bg-yellow-400');
            cell.classList.add('bg-gray-600');
        } else {
            cell.classList.remove('bg-gray-600');
            cell.classList.add('bg-yellow-400');
        }
    }
    
    checkPattern() {
        const cells = document.querySelectorAll('#pattern-grid > div > div');
        const pattern = [];
        
        for (let i = 0; i < 9; i++) {
            const row = Math.floor(i / 3);
            const col = i % 3;
            const cell = cells[i];
            pattern[row] = pattern[row] || [];
            pattern[row][col] = cell.classList.contains('bg-yellow-400') ? 1 : 0;
        }
        
        const correct = JSON.stringify(pattern) === JSON.stringify(this.currentPuzzle.pattern);
        if (correct) {
            this.solvePuzzle();
        } else {
            this.showError('Pattern does not match. Try again!');
        }
    }
    
    checkMath() {
        const answer = document.getElementById('math-answer').value;
        if (answer === this.currentPuzzle.solution) {
            this.solvePuzzle();
        } else {
            this.showError('Incorrect answer. Try again!');
        }
    }
    
    checkRiddle(index, el) {
        const option = this.currentPuzzle.options[index];
        if (option.correct) {
            this.solvePuzzle();
        } else {
            this.markWrong(el, index);
            this.showError('Incorrect riddle. Listen closely and try again...');
        }
    }

    checkVerseScramble() {
        const answer = document.getElementById('verse-answer').value.trim();
        if (answer === this.currentPuzzle.solution) {
            this.solvePuzzle();
        } else {
            this.showError('Incorrect verse. Try again!');
        }
    }

    checkThemeMatch(index, el) {
        const option = this.currentPuzzle.options[index];
        if (option.correct) {
            this.solvePuzzle();
        } else {
            this.markWrong(el, index);
            this.showError('Incorrect match. Consider the verse more carefully...');
        }
    }
    
    playSequence() {
        const puzzle = this.currentPuzzle;
        if (this.sequencePlaying) return;
        this.sequencePlaying = true;
        
        const display = document.getElementById('memory-display');
        const btn = document.getElementById('memory-play-btn');
        if (btn) btn.disabled = true;
        
        let i = 0;
        display.innerHTML = '';
        
        const showNext = () => {
            if (i < puzzle.sequence.length) {
                const symbolIndex = puzzle.sequence[i];
                display.innerHTML = `<div class="text-5xl animate-pulse">${puzzle.symbols[symbolIndex]}</div>`;
                i++;
                setTimeout(showNext, 800);
            } else {
                display.innerHTML = '<div class="text-gray-400 text-xl">Now reproduce the sequence!</div>';
                this.sequencePlaying = false;
                if (btn) btn.disabled = false;
            }
        };
        
        showNext();
    }
    
    selectSymbol(index) {
        const puzzle = this.currentPuzzle;
        if (!this.playerSequence) this.playerSequence = [];
        if (this.playerSequence.length >= puzzle.sequence.length) return;
        
        const tile = document.querySelector(`#memory-input [data-index="${index}"]`);
        const symbol = tile.dataset.symbol;
        this.playerSequence.push(index);
        
        const slot = document.getElementById(`memory-slot-${this.playerSequence.length - 1}`);
        slot.innerHTML = `<div class="text-3xl">${symbol}</div>`;
        
        tile.style.opacity = '0.3';
        tile.style.pointerEvents = 'none';
    }
    
    checkSequenceMemory() {
        const puzzle = this.currentPuzzle;
        const correct = JSON.stringify(this.playerSequence || []) === JSON.stringify(puzzle.sequence);
        if (correct) {
            this.solvePuzzle();
        } else {
            this.playerSequence = [];
            this.showError('Sequence does not match. Try again!');
            puzzle.sequence.forEach((_, i) => {
                const slot = document.getElementById(`memory-slot-${i}`);
                slot.innerHTML = '<div class="text-gray-500 text-3xl">?</div>';
            });
            document.querySelectorAll('#memory-input .symbol-tile').forEach(tile => {
                tile.style.opacity = '1';
                tile.style.pointerEvents = 'auto';
            });
        }
    }
    
    solvePuzzle() {
        const reward = this.currentPuzzle.reward;
        const wasWitness = !!this.currentPuzzle.witness;
        const witnessFrom = this.currentPuzzle.witnessFrom;
        const puzzleName = this.currentPuzzle.name;
        
        // Trigger visual effects
        if (window.visualEffects) {
            window.visualEffects.triggerPuzzleSolveEffect();
        }
        
        // Apply rewards
        Object.entries(reward).forEach(([stat, value]) => {
            this.game.playerStats[stat] += value;
        });
        this.game.updateStats();
        // Deeper Witness bonus grace (on top of the standard puzzle-solve +1).
        if (wasWitness) {
            try {
                if (window.progressionSystem) window.progressionSystem.gracePoints += 3;
            } catch (e) {}
        }
        
        // Mark as solved
        this.solvedPuzzles.push(this.currentPuzzle.id);
        
        // Show success
        const overlay = document.getElementById('puzzle-overlay');
        const content = overlay.querySelector('.bg-black');
        if (wasWitness) {
            content.innerHTML = `
            <div class="text-center">
                <div class="text-6xl mb-4">🕊️</div>
                <h2 class="text-3xl font-bold text-yellow-300 mb-4">Deeper Witness</h2>
                <div class="text-xl text-white mb-6">
                    ${Object.entries(reward).map(([stat, value]) => 
                        `<div>+${value} ${stat.charAt(0).toUpperCase() + stat.slice(1)}</div>`
                    ).join('')}
                    <div>+3 Grace</div>
                </div>
                <p class="text-gray-300 mb-6 italic">Answered without a net — the Word, known by heart.</p>
                <button onclick="window.puzzles.closePuzzle()" class="bg-yellow-600 hover:bg-yellow-700 text-white px-8 py-3 rounded-lg font-bold">
                    Return to the Map
                </button>
            </div>
        `;
        } else {
            content.innerHTML = `
            <div class="text-center">
                <div class="text-6xl mb-4">🎉</div>
                <h2 class="text-3xl font-bold text-green-400 mb-4">Puzzle Solved!</h2>
                <div class="text-xl text-white mb-6">
                    ${Object.entries(reward).map(([stat, value]) => 
                        `<div>+${value} ${stat.charAt(0).toUpperCase() + stat.slice(1)}</div>`
                    ).join('')}
                </div>
                <button onclick="window.puzzles.closePuzzle()" class="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-bold">
                    Continue Journey
                </button>
            </div>
        `;
        }
        
        // Unique title per location so the honors ledger records each witness.
        if (wasWitness) {
            this.game.showAchievement('Deeper Witness — ' + puzzleName, 'Answered without a net (+6 faith, +4 wisdom, +3 grace).');
        } else {
            this.game.showAchievement('Puzzle Master', `Solved ${this.currentPuzzle.name}!`);
        }
        
        // Trigger progression event
        document.dispatchEvent(new CustomEvent('puzzleSolved'));
        if (wasWitness) {
            document.dispatchEvent(new CustomEvent('witnessResolved', { detail: { ok: true, from: witnessFrom } }));
        }
        
        this.currentPuzzle = null;
    }
    
    // Deeper Witness failed — one attempt only. The cleanse is untouched.
    failWitness() {
        const from = this.currentPuzzle && typeof this.currentPuzzle.witnessFrom === 'number'
            ? this.currentPuzzle.witnessFrom : null;
        const overlay = document.getElementById('puzzle-overlay');
        const content = overlay && overlay.querySelector('.bg-black');
        if (content) {
            content.innerHTML = `
            <div class="text-center">
                <div class="text-5xl mb-4">🕯️</div>
                <h2 class="text-3xl font-bold text-yellow-400 mb-4">The Witness Falters</h2>
                <p class="text-lg text-gray-300 mb-6">One attempt only — and the Word still stands. The cleanse remains; come back wiser.</p>
                <button onclick="window.puzzles.closePuzzle()" class="bg-gray-600 hover:bg-gray-700 text-white px-8 py-3 rounded-lg font-bold">
                    Return to the Map
                </button>
            </div>
        `;
        }
        document.dispatchEvent(new CustomEvent('witnessResolved', { detail: { ok: false, from } }));
        this.currentPuzzle = null;
    }
    
    showPartialReward(message) {
        const overlay = document.getElementById('puzzle-overlay');
        const content = overlay.querySelector('.bg-black');
        content.innerHTML = `
            <div class="text-center">
                <div class="text-4xl mb-4">🤔</div>
                <h2 class="text-2xl font-bold text-yellow-400 mb-4">Partial Wisdom</h2>
                <p class="text-lg text-gray-300 mb-6">${message}</p>
                <button onclick="window.puzzles.closePuzzle()" class="bg-yellow-600 hover:bg-yellow-700 text-white px-8 py-3 rounded-lg font-bold">
                    Continue Journey
                </button>
            </div>
        `;
        
        this.currentPuzzle = null;
    }
    
    showError(message) {
        const error = document.createElement('div');
        error.className = 'fixed top-4 right-4 bg-red-600 text-white p-4 rounded-lg shadow-lg z-50';
        error.textContent = message;
        document.body.appendChild(error);
        
        setTimeout(() => error.remove(), 3000);
    }
    
    getHint() {
        if (this.game.playerStats.wisdom >= 5) {
            this.game.playerStats.wisdom -= 5;
            this.game.updateStats();
            
            let hint = '';
            switch(this.currentPuzzle.type) {
                case 'sequence':
                    hint = 'Think about the divine virtues in order of importance...';
                    break;
                case 'cipher':
                    hint = this.currentPuzzle.hint;
                    break;
                case 'pattern':
                    hint = 'The pattern forms a sacred cross shape...';
                    break;
                case 'math':
                    hint = 'Look for the pattern in the relationship between prayers and blessings...';
                    break;
                case 'riddle':
                    hint = this.currentPuzzle.hint;
                    break;
                case 'sequence_memory':
                    hint = 'Watch carefully: the sequence follows the rhythm of creation...';
                    break;
                case 'verse-scramble':
                    hint = this.currentPuzzle.hint || 'Read the scrambled words aloud and look for familiar phrases...';
                    break;
                case 'theme-match':
                    hint = this.currentPuzzle.hint || 'Think about the major themes and opening books of the sacred text...';
                    break;
                case 'verse-order':
                    hint = this.currentPuzzle.hint || 'Look for key words that indicate time or sequence in the sacred narrative...';
                    break;
                case 'creed-match':
                    hint = this.currentPuzzle.hint || 'Match the quoted fragment to its source in the sacred text...';
                    break;
                case 'choice':
                    hint = this.currentPuzzle.hint || 'Choose the answer that best reflects the mind of Christ...';
                    break;
                default:
                    hint = this.currentPuzzle.hint || 'Only one answer here is truly written in Scripture...';
                    break;
            }
            
            alert(`💡 Hint: ${hint}`);
        } else {
            alert('Not enough wisdom for a hint!');
        }
    }
    
    closePuzzle() {
        const overlay = document.getElementById('puzzle-overlay');
        if (overlay) {
            overlay.remove();
        }
        this.currentPuzzle = null;
        // World layer listens: closing an unsolved location gate retreats
        // to the map (the seal holds) instead of stranding the run.
        document.dispatchEvent(new CustomEvent('puzzleClosed'));
    }
}

// Initialize puzzle system. The 30-second random puzzle timer was removed
// with the world loop — puzzles are placed as location gates by
// window.trials (world-map.js).
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (window.game) {
            window.puzzleSystem = new DivinePuzzles(window.game);
        }
    }, 3000);
});
