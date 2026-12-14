// The Divine Quest - Core Game Engine
const APP_VERSION = '2.10.0';
window.APP_VERSION = APP_VERSION;

// Purchased grace-shop perks that reshape the next journey (persisted).
// Doctrinal note (2.5.0): these "grace points" are tokens of thanks for growth
// already received, never wages paid toward eternity (Eph 2:8-10).
window.questPerks = (window.questPerks || {});
window.questPerks.faithHeadStart = Number(window.questPerks.faithHeadStart) || 0;
window.questPerks.pathfinder = !!window.questPerks.pathfinder;

class DivineQuest {
    constructor() {
        const headStart = window.questPerks ? (Number(window.questPerks.faithHeadStart) || 0) : 0;
        this.playerStats = {
            faith: 50 + headStart,
            wisdom: 50,
            compassion: 50
        };
        
        this.currentChapter = 0;
        this.currentScene = 0;
        this.gameState = 'playing';
        this.choices = [];
        this.flags = new Set();
        this.earnedAchievements = new Set();
        // Fun layer (1.4.0, deterministic, additive): choice momentum + blessed counter.
        this.momentum = { streak: 0, last: null };
        this.blessedCount = 0;
        // Dilemma (real A/B UI): a pending witness awaiting resolveDilemma.
        this.pendingDilemma = null;
        this._dilemmaKeyHandler = null;
        // RPG world loop (world-map.js): persistent vitals + hub state.
        // Battles carry HP/MP between locations; the map gates progression.
        this.playerHP = 100;
        this.playerMP = 50;
        this.world = {
            unlocked: new Set([0]),
            completed: new Set(),
            pending: null,
            resume: null,
            objective: 0,
            stars: {},
            witness: {},
            reliquaries: {},
            reveal: 0
        };
        
        this.routeMap = {
            "0-0-0": 1,
            "0-0-1": 2,
            "0-0-2": 3,
            "1-0-0": 2,
            "1-0-1": 3,
            "1-0-2": 8,
            "2-0-0": 13,
            "2-0-1": 4,
            "2-0-2": 4,
            "3-0-0": 14,
            "3-0-1": 4,
            "3-0-2": 4,
            "4-0-0": 5,
            "4-0-1": 5,
            "4-0-2": 15,
            "5-0-0": 6,
            "5-0-1": 11,
            "5-0-2": 6,
            "6-0-0": 7,
            "6-0-1": 9,
            "6-0-2": 7,
            "7-0-0": 10,
            "7-0-1": 0,
            "7-0-2": 0,
            "8-0-0": 5,
            "8-0-1": 4,
            "8-0-2": 12,
            "9-0-0": 4,
            "9-0-1": 5,
            "9-0-2": 7,
            "10-0-0": 0,
            "10-0-1": 1,
            "10-0-2": 11,
            "11-0-0": 0,
            "11-0-1": 2,
            "11-0-2": 3,
            "12-0-0": 1,
            "12-0-1": 4,
            "12-0-2": 6,
            "13-0-0": 14,
            "13-0-1": 15,
            "13-0-2": 13,
            "14-0-0": 15,
            "14-0-1": 13,
            "14-0-2": 13,
            "15-0-0": 11,
            "15-0-1": 12,
            "15-0-2": 13
        };
        
        this.wisdomQuotes = [
            "The fear of the LORD is the beginning of wisdom, and knowledge of the Holy One is understanding. (Proverbs 9:10)",
            "Trust in the LORD with all your heart and lean not on your own understanding. (Proverbs 3:5)",
            "Your word is a lamp for my feet, a light on my path. (Psalm 119:105)",
            "Faith is the assurance of things hoped for, the conviction of things not seen. (Hebrews 11:1)",
            "Love your neighbor as yourself. (Matthew 22:39)",
            "Be still, and know that I am God. (Psalm 46:10)",
            "The prayer of a righteous person is powerful and effective. (James 5:16)",
            "Do not be conformed to this world, but be transformed by the renewal of your mind. (Romans 12:2)",
            "For God gave us a spirit not of fear but of power and love and self-control. (2 Timothy 1:7)",
            "Christ died for our sins according to the Scriptures, was buried, and was raised on the third day. (1 Corinthians 15:3-4)",
            "Jesus answered, 'Everyone who drinks this water will be thirsty again, but whoever drinks the water I give them will never thirst. Indeed, the water I give them will become in them a spring of water welling up to eternal life.' (John 4:13-14)"
        ];
        
        this.scriptures = [
            {
                text: "For by grace you have been saved through faith. And this is not your own doing; it is the gift of God.",
                reference: "Ephesians 2:8"
            },
            {
                text: "All Scripture is breathed out by God and profitable for teaching, for reproof, for correction, and for training in righteousness.",
                reference: "2 Timothy 3:16"
            },
            {
                text: "Jesus Christ is the same yesterday and today and forever.",
                reference: "Hebrews 13:8"
            },
            {
                text: "For God so loved the world, that he gave his only Son, that whoever believes in him should not perish but have eternal life.",
                reference: "John 3:16"
            },
            {
                text: "I am the way, and the truth, and the life. No one comes to the Father except through me.",
                reference: "John 14:6"
            },
            {
                text: "For all have sinned and fall short of the glory of God.",
                reference: "Romans 3:23"
            },
            {
                text: "But God shows his love for us in that while we were still sinners, Christ died for us.",
                reference: "Romans 5:8"
            },
            {
                text: "If we confess our sins, he is faithful and just to forgive us our sins and to cleanse us from all unrighteousness.",
                reference: "1 John 1:9"
            },
            {
                text: "For the wages of sin is death, but the free gift of God is eternal life in Christ Jesus our Lord.",
                reference: "Romans 6:23"
            },
            {
                text: "Therefore, if anyone is in Christ, he is a new creation. The old has passed away; behold, the new has come.",
                reference: "2 Corinthians 5:17"
            }
        ];
        
        this.storyChapters = [
            {
                title: "The Crossroads of Grace",
                scenes: [
                    {
                        text: "You stand at the crossroads of God's grace, where His divine providence guides your path. The Holy Scriptures speak of a journey of faith—not of works, but of understanding God's sovereign grace. Before you lies a path that will test not just your beliefs, but your understanding of Christ's redemptive work. Suddenly, the ground trembles as three divine portals materialize before you, each radiating different colors of sacred light.",
                        choices: [
                            {
                                text: "The Path of Faith",
                                description: "Step through the golden portal of trusting in Christ's finished work on the cross.",
                                effects: { faith: 15, wisdom: 5, compassion: 10 },
                                nextChapter: 1,
                                special: "portal_gold"
                            },
                            {
                                text: "The Path of Scripture", 
                                description: "Enter the blue portal of studying God's Word and sound doctrine.",
                                effects: { faith: 5, wisdom: 15, compassion: 5 },
                                nextChapter: 2,
                                special: "portal_blue"
                            },
                            {
                                text: "The Path of Service",
                                description: "Walk through the green portal to bear the fruit of serving others in Christ's love (Eph 2:10 — created FOR good works, never BY them).",
                                effects: { faith: 10, wisdom: 5, compassion: 15 },
                                nextChapter: 3,
                                special: "portal_green"
                            }
                        ]
                    }
                ]
            },
            {
                title: "The Garden of Prayer",
                scenes: [
                    {
                        text: "You find yourself in a sacred garden where every leaf whispers God's truth. The air is thick with the presence of the Holy Spirit. A wise pastor sits beneath an ancient tree, their eyes holding the depth of years spent studying God's Word and shepherding His flock.",
                        choices: [
                            {
                                text: "Join in corporate prayer",
                                description: "Gather with the pastor in prayer, seeking God's will through intercession.",
                                effects: { faith: 10, wisdom: 10, compassion: 5 },
                                nextChapter: 2
                            },
                            {
                                text: "Study the Scriptures together",
                                description: "Open the Bible with the pastor to understand sound doctrine and God's revelation.",
                                effects: { faith: 5, wisdom: 15, compassion: 0 },
                                nextChapter: 3
                            },
                            {
                                text: "Practice biblical fellowship",
                                description: "Serve alongside the pastor in ministering to others through Christ's love.",
                                effects: { faith: 5, wisdom: 5, compassion: 15 },
                                nextChapter: 4
                            }
                        ]
                    }
                ]
            },
            {
                title: "The Library of God's Word",
                scenes: [
                    {
                        text: "Before you stands the sacred library, containing the complete canon of Scripture and the writings of the Reformers. The books glow with the light of divine inspiration, and you can hear the collective wisdom of God's people throughout the ages. A guardian appears, holding a key that can unlock any biblical truth you seek.",
                        choices: [
                            {
                                text: "Study the Old Testament",
                                description: "Delve into the Law and Prophets that point forward to Christ's coming.",
                                effects: { faith: 15, wisdom: 10, compassion: 0 },
                                nextChapter: 4
                            },
                            {
                                text: "Read the New Testament",
                                description: "Explore the Gospels and Epistles that reveal Christ's redemptive work.",
                                effects: { faith: 0, wisdom: 20, compassion: 5 },
                                nextChapter: 4
                            },
                            {
                                text: "Examine the Reformation writings",
                                description: "Learn from Luther, Calvin, and other Reformers who recovered biblical truth.",
                                effects: { faith: 10, wisdom: 5, compassion: 10 },
                                nextChapter: 4
                            }
                        ]
                    }
                ]
            },
            {
                title: "The Mission Field",
                scenes: [
                    {
                        text: "You arrive at a village where the need for the Gospel is great, yet so is the hope found in Christ. The people here face spiritual darkness, yet they bear God's image and can hear His call — and faith itself, when it comes, is His gift (Eph 2:8). Their cries rise toward the throne of grace, where Christ alone mediates (1 Tim 2:5).",
                        choices: [
                            {
                                text: "Preach the Gospel",
                                description: "Share the good news of Jesus Christ and His salvation.",
                                effects: { faith: 20, wisdom: 5, compassion: 5 },
                                nextChapter: 4
                            },
                            {
                                text: "Teach sound doctrine",
                                description: "Instruct the people in biblical truth and Reformed theology.",
                                effects: { faith: 5, wisdom: 10, compassion: 10 },
                                nextChapter: 4
                            },
                            {
                                text: "Demonstrate Christ's love",
                                description: "Serve the community through practical acts of Christian charity.",
                                effects: { faith: 5, wisdom: 5, compassion: 20 },
                                nextChapter: 4
                            }
                        ]
                    }
                ]
            },
            {
                title: "The Glory of God",
                scenes: [
                    {
                        text: "You have climbed the mountain of understanding and now stand at its summit. Here, the boundaries between earth and heaven dissolve in the light of God's glory. The divine presence is not something you seek anymore—it is someone you know in Christ Jesus. All your previous choices have led to this moment of worship and adoration.",
                        choices: [
                            {
                                text: "Worship in spirit and truth",
                                description: "Surrender completely to God, worshiping Him as revealed in Scripture.",
                                effects: { faith: 25, wisdom: 25, compassion: 25 },
                                nextChapter: 5
                            },
                            {
                                text: "Serve as Christ's ambassador",
                                description: "Return to the world as an ambassador for Christ, sharing the Gospel.",
                                effects: { faith: 15, wisdom: 15, compassion: 35 },
                                nextChapter: 5
                            },
                            {
                                text: "Glorify God in all things",
                                description: "Live your life to bring glory to God in every thought, word, and deed.",
                                effects: { faith: 20, wisdom: 20, compassion: 20 },
                                nextChapter: 5
                            }
                        ]
                    }
                ]
            },
            {
                title: "The Christian Life",
                scenes: [
                    {
                        text: "Your journey has transformed you through God's grace. You understand now that theology is not about having all the answers, but about living faithfully according to God's Word. Knowing Christ is not a destination to be reached, but a relationship to be nurtured daily. As you reflect on your path, you realize that every choice, every struggle, and every moment of doubt was part of God's sovereign plan to draw you closer to Himself.",
                        scripture: true,
                        choices: [
                            {
                                text: "Continue in grace",
                                description: "With renewed faith, continue walking in God's grace each day.",
                                effects: { faith: 10, wisdom: 10, compassion: 10 },
                                nextChapter: 0
                            },
                            {
                                text: "Share the Gospel",
                                description: "Tell others about Christ's love and the salvation found in Him.",
                                effects: { faith: 5, wisdom: 15, compassion: 10 },
                                nextChapter: 0
                            },
                            {
                                text: "Live for God's glory",
                                description: "Devote your life to bringing glory to God in all things.",
                                effects: { faith: 15, wisdom: 10, compassion: 5 },
                                nextChapter: 0
                            }
                        ]
                    }
                ]
            },
            {
                title: "The Well of Living Water",
                scenes: [
                    {
                        text: "You come to a well outside a bustling town, the same well where Jesus once sat weary from His journey. A woman arrives to draw water, and in the quiet of the moment you sense the invitation: to drink of the water that quenches all thirst. The sun hangs low, and the air hums with the promise of living water—the grace that flows from Christ to all who would receive it.",
                        choices: [
                            {
                                text: "Drink deeply of the living water",
                                description: "Receive the grace of Christ that satisfies the soul forever.",
                                effects: { faith: 10, wisdom: 5, compassion: 5 },
                                nextChapter: 0
                            },
                            {
                                text: "Listen to the stranger's teaching",
                                description: "Sit in humility and learn from the wisdom being shared.",
                                effects: { faith: 5, wisdom: 10, compassion: 5 },
                                nextChapter: 0
                            },
                            {
                                text: "Share your water with someone nearby",
                                description: "Demonstrate Christ's love through practical generosity.",
                                effects: { faith: 5, wisdom: 5, compassion: 10 },
                                nextChapter: 0
                            }
                        ]
                    }
                ]
            },
            {
                title: "The Upper Room",
                scenes: [
                    {
                        text: "You enter the upper room where the early disciples gathered after Christ's ascension. The atmosphere is thick with prayer and expectation. Suddenly, a sound like a rushing wind fills the place, and the Spirit descends upon everyone present. Tongues of flame rest on each head, and the community is transformed—afraid no longer, but bold in love. The body of Christ comes alive in a new way.",
                        choices: [
                            {
                                text: "Pray and wait for the Spirit",
                                description: "Join in persistent prayer, surrendering to the Spirit's timing.",
                                effects: { faith: 10, wisdom: 5, compassion: 10 },
                                nextChapter: 10
                            },
                            {
                                text: "Teach the gathered crowd",
                                description: "Boldly proclaim the truth of Christ to all who are listening.",
                                effects: { faith: 5, wisdom: 10, compassion: 5 },
                                nextChapter: 0
                            },
                            {
                                text: "Break bread in fellowship",
                                description: "Share a meal in unity, remembering Christ's sacrifice together.",
                                effects: { faith: 5, wisdom: 5, compassion: 10 },
                                nextChapter: 0
                            }
                        ]
                    }
                ]
            },
            {
                title: "The Valley of Doubt",
                scenes: [
                    {
                        text: "The path leads you into a shadowed valley where every step feels heavy with uncertainty. The air is cool and still, and for a moment it seems as though God has hidden His face. Yet even here, the Reformers taught, grace abounds. A narrow stream runs through the valley floor, and faint light breaks through the clouds above. You realize that doubt is not the opposite of faith—it is the terrain where faith learns to walk by trust, not by sight.",
                        choices: [
                            {
                                text: "Cry out to God in honesty",
                                description: "Pour out your doubt before the Lord, trusting that He hears even the faintest whisper.",
                                effects: { faith: 15, wisdom: 10, compassion: 5 },
                                nextChapter: 4
                            },
                            {
                                text: "Search for answers in Scripture",
                                description: "Open the Word to find the promises that hold firm when feelings fade.",
                                effects: { faith: 5, wisdom: 20, compassion: 0 },
                                nextChapter: 2
                            },
                            {
                                text: "Wait in silence before the Lord",
                                description: "Sit quietly and let God renew your strength as you rest in His presence.",
                                effects: { faith: 10, wisdom: 5, compassion: 10 },
                                nextChapter: 5
                            }
                        ]
                    }
                ]
            },
            {
                title: "The Warfare of Prayer",
                scenes: [
                    {
                        text: "A spiritual battle unfolds around you, visible now only to the eyes of faith. The enemy schemes, but the Lord Jesus has already won the victory. You are called not to retreat, but to stand in the authority of Christ and pray with perseverance. The air thrums with sacred energy, and the saints of old stand beside you, interceding without ceasing.",
                        choices: [
                            {
                                text: "Put on the full armor of God",
                                description: "Clothe yourself in truth, righteousness, faith, and the Word of God.",
                                effects: { faith: 20, wisdom: 5, compassion: 5 },
                                nextChapter: 4
                            },
                            {
                                text: "Intercede for others in prayer",
                                description: "Lift up the needs of the world, standing in the gap through persistent prayer.",
                                effects: { faith: 10, wisdom: 10, compassion: 20 },
                                nextChapter: 6
                            },
                            {
                                text: "Stand firm in the authority of Christ",
                                description: "Exercise the authority of Jesus' name over every scheme of darkness.",
                                effects: { faith: 15, wisdom: 15, compassion: 10 },
                                nextChapter: 7
                            }
                        ]
                    }
                ]
            },
            {
                title: "The Hope of Glory",
                scenes: [
                    {
                        text: "The veil between earth and heaven grows thin, and you glimpse the glory that awaits all who are in Christ. The scene exceeds every earthly joy, yet it is not a distant fantasy—it is the promised inheritance sealed by the blood of Jesus. Every trial of this present age is being woven into a crown of glory that will never fade. Your heart leaps with a hope that does not disappoint because the love of God has been poured out through the Holy Spirit.",
                        choices: [
                            {
                                text: "Worship the risen Christ",
                                description: "Fall before the Lord in adoration, for He is worthy of all praise.",
                                effects: { faith: 15, wisdom: 10, compassion: 15 },
                                nextChapter: 5
                            },
                            {
                                text: "Share the hope of glory with others",
                                description: "Tell the world about the living hope found in Christ's resurrection.",
                                effects: { faith: 10, wisdom: 5, compassion: 20 },
                                nextChapter: 3
                            },
                            {
                                text: "Live in light of eternity",
                                description: "Return to your journey with renewed purpose, keeping your eyes on the prize.",
                                effects: { faith: 10, wisdom: 15, compassion: 5 },
                                nextChapter: 0
                            }
                        ]
                    }
                ]
            },
            {
                title: "The Communion of Saints",
                scenes: [
                    {
                        text: "In the communion of saints you find you are not alone on the pilgrim way. The cloud of witnesses — patriarchs, prophets, apostles, and martyrs — surrounds you, cheering you onward. Yet the Roman church had blurred this fellowship with the idolatry of Mariolatry and saint-veneration, exalting creatures above the Creator. You recall the Reformed conviction that Christ alone is the mediator, and that we honor the saints by imitating their faith, not by praying to them. The unity of the body of Christ transcends time and tongue, bound by one Spirit and one hope.",
                        choices: [
                            {
                                text: "Honor the saints by imitating their faith",
                                description: "Their lives point beyond themselves to Christ, the alone mediator.",
                                effects: { faith: 15, wisdom: 15, compassion: 5 },
                                nextChapter: 0
                            },
                            {
                                text: "Rejoice in the unity of the body of Christ",
                                description: "Many members, one Spirit, one hope — the church catholic and reformed.",
                                effects: { faith: 10, wisdom: 10, compassion: 20 },
                                nextChapter: 2
                            },
                            {
                                text: "Press on toward the prize in Christ",
                                description: "Forgetting what lies behind, straining forward to what lies ahead.",
                                effects: { faith: 12, wisdom: 12, compassion: 8 },
                                nextChapter: 3
                            }
                        ]
                    }
                ]
            },
            {
                title: "The New Heavens and New Earth",
                scenes: [
                    {
                        text: "The vision swells to its culmination: behold, the dwelling place of God is with man, and He will dwell with them. The new heavens and the new earth, where righteousness dwells, replace the old that passed away with its groaning. The Reformed hope is not escape from creation but its renewal — the creation liberated from bondage to corruption into the freedom of the glory of the children of God. You see that the quest was never mere moral striving but union with Christ, from whom all grace flows and to whom all glory returns. With joy you surrender the journey into His hands, knowing the Author and Finisher of faith completes what He began.",
                        choices: [
                            {
                                text: "Rest in the finished work of Christ",
                                description: "It is by grace you have been saved, through faith — not of yourselves.",
                                effects: { faith: 20, wisdom: 10, compassion: 10 },
                                nextChapter: 1
                            },
                            {
                                text: "Feed His sheep in the renewed world",
                                description: "Love one another as He has loved you, bearing the image of the city to come.",
                                effects: { faith: 10, wisdom: 10, compassion: 25 },
                                nextChapter: 4
                            },
                            {
                                text: "Begin the quest anew in gratitude",
                                description: "The old has passed away; behold, all things are made new.",
                                effects: { faith: 15, wisdom: 15, compassion: 15 },
                                nextChapter: 6
                            }
                        ]
                    }
                ]
            },
            {
                title: "The Reformation",
                scenes: [
                    {
                        text: "The cry of the Reformation echoes through the centuries: Sola Fide, Sola Scriptura, Solus Christus, Sola Gratia, Soli Deo Gloria. You stand in Wittenberg as the truth of God's Word is recovered from centuries of human tradition. The five solae shine like beacons — justification by faith alone, Scripture alone as the final authority, Christ alone as the mediator, grace alone as the means of salvation, and glory to God alone as the ultimate end. The air crackles with the power of the Gospel restored, and you realize that the Reformers did not invent new doctrine but unearthed the ancient faith buried beneath layers of ecclesiastical corruption.",
                        choices: [
                            {
                                text: "Stand upon Sola Scriptura",
                                description: "Receive the Word of God alone as your supreme authority, rejecting all human traditions that contradict Scripture.",
                                effects: { faith: 15, wisdom: 20, compassion: 5 },
                                nextChapter: 14
                            },
                            {
                                text: "Embrace Sola Fide",
                                description: "Rest in the blessed truth that you are justified by faith alone in Christ alone, not by any work of your own.",
                                effects: { faith: 25, wisdom: 5, compassion: 10 },
                                nextChapter: 15
                            },
                            {
                                text: "Live for Soli Deo Gloria",
                                description: "Dedicate every thought, word, and deed to the glory of God alone, the ultimate end of all things.",
                                effects: { faith: 10, wisdom: 10, compassion: 20 },
                                nextChapter: 0
                            }
                        ]
                    }
                ]
            },
            {
                title: "The Church Fathers",
                scenes: [
                    {
                        text: "The ancient witnesses surround you: Athanasius, who championed the full deity of Christ against Arianism; Augustine, who confessed the grace of God in his own heart and formulated the doctrines of original sin and irresistible grace; Irenaeus, who defended the faith once for all delivered to the saints against Gnostic heresy; and the Council of Chalcedon, which declared Christ to be one person in two natures, without confusion, without change, without division, without separation. Their writings are not equal to Scripture, yet they shine as faithful lamps that illuminate the biblical text. You see that the Reformed faith is not a novelty but the ancient catholic faith recovered and purified.",
                        choices: [
                            {
                                text: "Defend the deity of Christ with Athanasius",
                                description: "Stand firm for the full divinity of the Son against every reduction of His glory.",
                                effects: { faith: 20, wisdom: 10, compassion: 5 },
                                nextChapter: 13
                            },
                            {
                                text: "Confess grace with Augustine",
                                description: "Admit your dependence on God's sovereign grace, as Augustine did in his Confessions.",
                                effects: { faith: 15, wisdom: 15, compassion: 10 },
                                nextChapter: 15
                            },
                            {
                                text: "Contend for the faith once delivered",
                                description: "Follow Irenaeus in guarding the apostolic teaching against every false philosophy.",
                                effects: { faith: 10, wisdom: 20, compassion: 5 },
                                nextChapter: 11
                            }
                        ]
                    }
                ]
            },
            {
                title: "Perseverance & Glory",
                scenes: [
                    {
                        text: "The final chapter of the pilgrimage unfolds: the saints persevere not by their own grip but by the power of God who keeps them. The New Heavens and New Earth descend as the final dwelling place of God with man, where every tear is wiped away and death is no more. The consummation of all things arrives — not as an escape from creation but as its redemption, when the whole groaning world is liberated into the freedom of the glory of the children of God. You understand now that the Reformed hope is not pie in the sky but the renewal of all things in Christ, who is the Alpha and the Omega, the Beginning and the End.",
                        choices: [
                            {
                                text: "Persevere in the power of the Spirit",
                                description: "Trust that He who began a good work in you will carry it on to completion until the day of Christ Jesus.",
                                effects: { faith: 25, wisdom: 5, compassion: 10 },
                                nextChapter: 12
                            },
                            {
                                text: "Anticipate the New Heavens & New Earth",
                                description: "Set your hope fully on the grace to be revealed when the heavens are renewed and all things are made new.",
                                effects: { faith: 10, wisdom: 20, compassion: 10 },
                                nextChapter: 0
                            },
                            {
                                text: "Surrender to the consummation",
                                description: "Yield the final chapter of your story into the hands of the Author and Finisher of faith.",
                                effects: { faith: 10, wisdom: 10, compassion: 25 },
                                nextChapter: 5
                            }
                        ]
                    }
                ]
            }
        ];
        
        // Phase 1: data-driven content packs. When the bundled content bridge
        // (window.__TDQ_CONTENT) is present, its chapters are canonical; the
        // literal above stays only as a safe offline fallback for old builds.
        const __packs = (window.__TDQ_CONTENT && window.__TDQ_CONTENT.packs) || null;
        if (__packs && __packs.chapters && Array.isArray(__packs.chapters.chapters)) {
            this.storyChapters = __packs.chapters.chapters;
            this.contentMeta = __packs.chapters.version || 1;
        }
        
        this.init();
    }
    
    init() {
        this.updateStats();
        this.updateWisdomQuote();
        this.goToChapter(0, 0);
        this.startWisdomRotation();
    }
    
    updateStats() {
        // Stakes (1.5.0): hard clamp 0-100 so victories/puzzles/blessings can
        // never inflate bars past 100%. Central gate — all reward paths flow
        // through here, so HUD text always shows the clamped value.
        this._funClampStats();
        // Update stat displays
        document.getElementById('faith').textContent = this.playerStats.faith;
        document.getElementById('wisdom').textContent = this.playerStats.wisdom;
        document.getElementById('compassion').textContent = this.playerStats.compassion;
        
        document.getElementById('faith-text').textContent = `${this.playerStats.faith}/100`;
        document.getElementById('wisdom-text').textContent = `${this.playerStats.wisdom}/100`;
        document.getElementById('compassion-text').textContent = `${this.playerStats.compassion}/100`;
        
        // Update progress bars (min(100) belt-and-braces — data is clamped above)
        document.querySelector('.faith-bar').style.width = `${Math.min(100, this.playerStats.faith)}%`;
        document.querySelector('.wisdom-bar').style.width = `${Math.min(100, this.playerStats.wisdom)}%`;
        document.querySelector('.compassion-bar').style.width = `${Math.min(100, this.playerStats.compassion)}%`;
        
        // Check for achievements
        this.checkAchievements();
        // Formation (1.6.0, deterministic, additive): vocation stirs once the
        // pilgrim's weight sums >=180. Long-arc hook, no UI ids touched.
        try { this._funVocationCheck(); } catch (e) {}
        document.dispatchEvent(new CustomEvent('statsChanged'));
    }
    
    updateWisdomQuote() {
        const randomQuote = this.wisdomQuotes[Math.floor(Math.random() * this.wisdomQuotes.length)];
        document.getElementById('wisdom-quote').textContent = `"${randomQuote}"`;
    }
    
    startWisdomRotation() {
        setInterval(() => {
            this.updateWisdomQuote();
        }, 10000);
    }
    
    goToChapter(index, scene = 0) {
        if (typeof index !== 'number' || !isFinite(index) || index < 0 || index >= this.storyChapters.length) {
            index = 0;
        }

        this.currentChapter = index;
        this.currentScene = scene;

        this.loadChapter(index, scene);

        document.dispatchEvent(new CustomEvent('chapterChanged', {
            detail: { chapter: index, scene: scene }
        }));
    }

    // Hub-and-spoke: chapter transitions pass the world map. Leaving an
    // uncleansed location triggers its trial first (battle — winning the
    // fight cleanses the place);
    // a cleansed location routes straight to the map with the target
    // unlocked. Direct goToChapter calls (load, reset, probes) bypass this
    // by design.
    _advanceChapter(nextChapter) {
        if (typeof nextChapter !== 'number' || !isFinite(nextChapter) || nextChapter < 0) {
            nextChapter = 0;
        }
        if (nextChapter === this.currentChapter || !this.world) {
            this.goToChapter(nextChapter, 0);
            return;
        }
        if (this.world.completed.has(this.currentChapter)) {
            this.world.unlocked.add(nextChapter);
            this.world.objective = nextChapter;
            if (window.worldMap) {
                window.worldMap.open();
                return;
            }
            this.goToChapter(nextChapter, 0);
            return;
        }
        if (window.trials) {
            window.trials.begin(this.currentChapter, nextChapter);
            return;
        }
        this.goToChapter(nextChapter, 0);
    }

    loadChapter(chapterIndex, sceneIndex = 0) {
        if (chapterIndex >= this.storyChapters.length) {
            chapterIndex = 0;
        }
        
        this.currentChapter = chapterIndex;
        this.currentScene = sceneIndex;
        
        const chapter = this.storyChapters[chapterIndex];
        const baseScene = chapter.scenes[sceneIndex];

        // Act II consequences: a scene may carry a variant that unlocks once a
        // prior chapter planted the matching narrative flag. The Pathfinder's
        // Sight grace-shop perk walks variant paths even without the flag.
        // `variantIf` (content/DEPTH.md) takes priority over legacy `variant`.
        const vObj = baseScene.variantIf || baseScene.variant;
        const variantActive = vObj && (this.flags.has(vObj.flag)
            || !!(window.questPerks && window.questPerks.pathfinder));
        const variant = variantActive ? vObj : null;
        const scene = variant
            ? Object.assign({}, baseScene, {
                text: variant.text || baseScene.text,
                setting: variant.setting || baseScene.setting
              })
            : baseScene;
        
        // Update story
        document.querySelector('#story-container h2').textContent = window.I18N ? window.I18N.t(chapter.title) : chapter.title;
        // Paragraph breaks are authored into scene text (blank-line separated).
        // Rendering it as one <p> made long chapters an unreadable grey block
        // AND let the cinematic title overlay sit on top of the prose.
        const paras = String(window.I18N ? window.I18N.t(scene.text) : scene.text)
            .split(/\n\s*\n/)
            .map((t) => t.trim())
            .filter(Boolean);
        let storyHtml = paras.map((p) => `<p class="mb-4">${p}</p>`).join('');
        // Illuminated initial: wrap the scene's first letter. JS rather than
        // ::first-letter because wordReveal's word spans win over the block
        // pseudo in practice; wordReveal skips element children, so the cap
        // survives the narration reveal. Fail-open if the scene starts oddly.
        storyHtml = storyHtml.replace(
            /^<p class="mb-4">([^\s<])/,
            '<p class="mb-4"><span class="tdq-dropcap">$1</span>'
        );
        if (scene.setting) {
            storyHtml += `<p class="mb-4 italic text-sm text-gray-300 border-l-2 border-yellow-500 pl-3">${window.I18N ? window.I18N.t(scene.setting) : scene.setting}</p>`;
        }
        // Consequence echoes (content/DEPTH.md `echoes`): short memory lines
        // appended when an earlier choice planted their flag. Unlike
        // variantIf (which replaces the scene), echoes are additive, so a
        // flag can pay off without rewriting the whole scene.
        try {
            const echoes = Array.isArray(scene.echoes) ? scene.echoes : [];
            for (const echo of echoes) {
                if (!echo || !echo.flag || !echo.text) continue;
                if (this.flags && this.flags.has(echo.flag)) {
                    storyHtml += `<p class="tdq-echo mb-3">${window.I18N ? window.I18N.t(echo.text) : echo.text}</p>`;
                }
            }
        } catch (e) {}
        document.getElementById('story-text').innerHTML = storyHtml;
        
        // Update choices
        const choicesContainer = document.getElementById('choices-container');
        choicesContainer.innerHTML = '';
        
        scene.choices.forEach((choice, index) => {
            // Consequence gate (content/DEPTH.md `requiresFlag`): a choice only
            // exists for a traveller who planted the matching flag earlier.
            // Once taken (its own setFlag is planted) it stays gone, so a
            // revisited scene can never farm the same consequence twice.
            // Pathfinder's Sight sees variant prose, not decisions taken.
            if (choice.requiresFlag && (!this.flags.has(choice.requiresFlag)
                || (choice.setFlag && this.flags.has(choice.setFlag)))) return;
            const button = document.createElement('button');
            button.className = 'choice-button w-full text-left p-4 rounded-lg border border-yellow-500 border-opacity-30 hover:border-opacity-60';
            button.onclick = () => this.makeChoice(index);
            
            // Phase 1: attribute-gated choices (deep-theology requirements).
            const req = choice.requirement;
            const met = !(req && req.attribute) || this.playerStats[req.attribute] >= (req.min || 0);
            if (!met) {
                button.disabled = true;
                button.classList.add('opacity-40', 'cursor-not-allowed');
                button.setAttribute('aria-disabled', 'true');
                button.setAttribute('title', window.I18N ? window.I18N.t(`Requires ${req.attribute} ${req.min}`) : `Requires ${req.attribute} ${req.min}`);
            }
            
            const icon = this.getChoiceIcon(choice.text);
            
            const choiceText = window.I18N ? window.I18N.t(choice.text) : choice.text;
            const choiceDesc = window.I18N ? window.I18N.t(choice.description) : choice.description;
            // BG3-style stat-check badge: live preview of your odds on this roll.
            let checkBadge = '';
            if (choice.statCheck) {
                const sc = choice.statCheck;
                const cval = Number(this.playerStats[sc.stat]) || 0;
                const cdc = Number(sc.min) || 0;
                const cok = cval >= cdc;
                const sIcon = ({ faith: '<i class="fas fa-pray"></i>', wisdom: '<i class="fas fa-book"></i>', compassion: '<i class="fas fa-heart"></i>' })[sc.stat] || '<i class="fas fa-star"></i>';
                const sName = String(sc.stat || '').charAt(0).toUpperCase() + String(sc.stat || '').slice(1);
                checkBadge = `<span class="tdq-stat-check ${cok ? 'tdq-check-pass' : 'tdq-check-fail'}" title="${sName} check: you ${cval} vs DC ${cdc}">${sIcon} ${sName} DC ${cdc} · you ${cval}</span>`;
            }
            button.innerHTML = `
                <div class="flex items-center">
                    <i class="fas ${icon} text-yellow-500 mr-3"></i>
                    <div>
                        <h4 class="font-semibold text-white">${choiceText}</h4>
                        <p class="text-sm text-gray-300">${choiceDesc}</p>
                        ${checkBadge}
                    </div>
                </div>
            `;
            
            choicesContainer.appendChild(button);
        });
        
        // Show scripture: prefer the chapter's theme verse from the WEB
        // registry, then a per-scene verse, then legacy random fallback.
        const scriptureContainer = document.getElementById('scripture-container');
        let verseShown = false;
        let shownRef = null;
        const themeRef = chapter.verse || scene.verse;
        if (themeRef && window.VerseSystem && window.VerseSystem.has(themeRef)) {
            const verse = window.VerseSystem.lookup(themeRef);
            document.getElementById('scripture-text').textContent = verse.text;
            document.getElementById('scripture-reference').textContent = verse.ref;
            shownRef = verse.ref;
            scriptureContainer.classList.remove('hidden');
            verseShown = true;
        }
        if (!verseShown) {
            if (scene.scripture && this.scriptures.length) {
                const randomScripture = this.scriptures[Math.floor(Math.random() * this.scriptures.length)];
                document.getElementById('scripture-text').textContent = window.I18N ? window.I18N.t(randomScripture.text) : randomScripture.text;
                document.getElementById('scripture-reference').textContent = window.I18N ? window.I18N.t(randomScripture.reference) : randomScripture.reference;
                shownRef = randomScripture.reference;
                scriptureContainer.classList.remove('hidden');
            } else {
                scriptureContainer.classList.add('hidden');
            }
        }
        // free.bible chapter link (1.8.0, render-only, no fetch, offline-safe):
        // sibling div so #scripture-reference textContent stays exact for probes.
        try { this._renderFreeBibleLink(shownRef); } catch (e) {}

        // Cinematic layer: letterbox on scene entry, parallax starfield behind
        // the prose, and a subtitle cue for the scene's setting. Motion-reduced
        // and fully guarded so jsdom/probes see no change.
        try {
          if (window.tdqFX && typeof window.tdqFX.enter === 'function') {
            window.tdqFX.enter(scene);
          }
        } catch (e) {}

        // Animated scene art: the chapter's composition behind the prose.
        try {
          if (window.tdqScene && typeof window.tdqScene.mount === 'function') {
            window.tdqScene.mount(chapter.theme, scene.text);
          }
        } catch (e) {}

        // Narration: play this scene's vendored Edge-TTS clip. Registered as a
        // listener rather than called directly so a reloaded page (which
        // reloads this script but keeps the listener intact) still narrates.
        try {
          document.dispatchEvent(new CustomEvent('tdq:narrate', {
            detail: { chapter: this.currentChapter, scene: this.currentScene }
          }));
        } catch (e) {}

        // Score: theme the music from the chapter, seeded by the scene so the
        // same scene always plays the same phrase.
        try {
          if (window.tdqMusic && typeof window.tdqMusic.setTheme === 'function') {
            window.tdqMusic.setTheme(chapter.theme, scene.text);
          }
        } catch (e) {}

        // Free voice (1.7.0 opt-in, 1.9.0 vendored MP3): narrate the opening.
        // Chapter 0 uses vendored neural MP3 (Edge TTS, offline precached);
        // other chapters use speechSynthesis. Deferred so chapterChanged
        // cancel (old scene) runs first. Guarded — jsdom/no-speech no-op.
        try {
            var voiceOn = !!(window.divineVoice && window.divineVoice.enabled);
            if (voiceOn && scene && typeof scene.text === 'string') {
                var snippet = String(scene.text).slice(0, 200);
                var self = this;
                var mp3 = (self.currentChapter === 0) ? 'assets/vendor/voice/crossroads.mp3' : null;
                setTimeout(function () {
                    try {
                        if (window.divineVoice && window.divineVoice.enabled) window.divineVoice.speak(snippet, mp3);
                    } catch (e) {}
                }, 0);
            }
        } catch (e) {}
    }
    
    getChoiceIcon(choiceText) {
        if (choiceText.toLowerCase().includes('devotion') || choiceText.toLowerCase().includes('prayer') || choiceText.toLowerCase().includes('faith')) {
            return 'fa-pray';
        } else if (choiceText.toLowerCase().includes('wisdom') || choiceText.toLowerCase().includes('study') || choiceText.toLowerCase().includes('book')) {
            return 'fa-brain';
        } else if (choiceText.toLowerCase().includes('compassion') || choiceText.toLowerCase().includes('service') || choiceText.toLowerCase().includes('care')) {
            return 'fa-heart';
        } else if (choiceText.toLowerCase().includes('meditation') || choiceText.toLowerCase().includes('contemplation')) {
            return 'fa-spa';
        } else if (choiceText.toLowerCase().includes('debate') || choiceText.toLowerCase().includes('question')) {
            return 'fa-comments';
        } else {
            return 'fa-star';
        }
    }
    
    makeChoice(choiceIndex) {
        // Dilemma gate: while a witness awaits its answer, further choices
        // wait — resolveDilemma('bold'|'measured') completes the pending one.
        if (this.pendingDilemma) return;
        const chapter = this.storyChapters[this.currentChapter];
        const scene = chapter.scenes[this.currentScene];
        let choice = scene.choices[choiceIndex];
        if (!choice) return;
        
        // Lock all choice buttons to prevent double-clicks double-applying.
        const buttons = document.querySelectorAll('.choice-button');
        buttons.forEach((b) => {
            b.disabled = true;
            b.classList.add('opacity-40', 'cursor-not-allowed');
        });

        // BG3-style stat check (deterministic — your stat vs a DC, no roll).
        // Resolve the pass/fail branch BEFORE effects/momentum so the merged
        // outcome flows through the normal choice pipeline. Fail-open: the
        // branch only refines effects/flags (and optionally nextScene); the
        // base choice keeps its forward routing, so a failed check never
        // strands the map.
        if (choice.statCheck) {
            const sc = choice.statCheck;
            const bonus = window.inventory && sc.stat === 'wisdom' ? (window.inventory.mods().wisdomBonus || 0) : 0;
            const val = (Number(this.playerStats[sc.stat]) || 0) + bonus;
            const dc = Number(sc.min) || 0;
            const passed = val >= dc;
            const branch = passed ? sc.pass : sc.fail;
            const statName = String(sc.stat || '').charAt(0).toUpperCase() + String(sc.stat || '').slice(1);
            // Shallow copy so authored content is never mutated across plays.
            choice = Object.assign({}, choice);
            if (branch) {
                if (branch.effects) {
                    const base = choice.effects || { faith: 0, wisdom: 0, compassion: 0 };
                    choice.effects = {
                        faith: (base.faith || 0) + (branch.effects.faith || 0),
                        wisdom: (base.wisdom || 0) + (branch.effects.wisdom || 0),
                        compassion: (base.compassion || 0) + (branch.effects.compassion || 0)
                    };
                }
                if (typeof branch.nextScene === 'number') choice.nextScene = branch.nextScene;
                if (branch.gift && !choice.gift) choice.gift = branch.gift;
                if (typeof branch.setFlag === 'string' && branch.setFlag) {
                    try { this.flags.add(branch.setFlag); } catch (e) {}
                }
            }
            this.lastStatCheck = { stat: sc.stat, dc: dc, val: val, passed: passed };
            try {
                this._funToast(
                    passed
                        ? `✅ ${statName} check passed — ${val} vs DC ${dc}`
                        : `❌ ${statName} check failed — ${val} vs DC ${dc} (growth still received)`,
                    null
                );
            } catch (e) {}
        }
        
        // Add special effects for portal choices
        if (choice.special) {
            this.triggerSpecialEffect(choice.special);
        }
        
        // Phase 1: spiritual gifts + fruit of the Spirit advance.
        if (choice.gift && window.GiftSystem) {
            window.GiftSystem.gift(choice.gift, 1);
            if (choice.fruit) window.GiftSystem.fruit(choice.fruit, 1);
            if (typeof window.GiftSystem.refresh === 'function') window.GiftSystem.refresh();
        }

        // Act II: record narrative flags (drives variant scenes + endings).
        if (Array.isArray(choice.flags)) {
            choice.flags.forEach((f) => this.flags.add(f));
        }
        // Singular `setFlag` (content/DEPTH.md): the consequence channel new
        // chapters author against. Kept separate from legacy `flags[]`.
        if (typeof choice.setFlag === 'string' && choice.setFlag) {
            this.flags.add(choice.setFlag);
        }

        // Fun layer (1.4.0-1.5.0, deterministic, additive): momentum + blessed + dilemma.
        // No RNG, no content edits — pure layer on top of positive effects.
        // Thresholds (shared blessedCount, offset so early game interleaves):
        //   blessed every 5th (blessedCount%5==0, doubled), dilemma every 4th
        //   offset slot (blessedCount%4==3 → n=3,7,11…; rare 20-cycle overlap
        //   e.g. n=15 stacks both deterministically). Momentum: same dominant
        //   2+ in a row +3 dominant, switch +2 lowest.
        const baseFx = choice.effects || { faith: 0, wisdom: 0, compassion: 0 };
        if (!this.momentum) this.momentum = { streak: 0, last: null };
        if (typeof this.blessedCount !== 'number' || !isFinite(this.blessedCount)) this.blessedCount = 0;
        this.blessedCount += 1;
        const isBlessed = (this.blessedCount % 5 === 0);
        const isDilemma = (this.blessedCount % 4 === 3);
        const effective = {
            faith: baseFx.faith || 0,
            wisdom: baseFx.wisdom || 0,
            compassion: baseFx.compassion || 0
        };
        if (isBlessed) {
            effective.faith *= 2;
            effective.wisdom *= 2;
            effective.compassion *= 2;
        }
        const domAttr = this._funDominant(baseFx);
        const prevLast = this.momentum.last;
        const prevStreak = this.momentum.streak || 0;
        let bonusMsg = null;
        if (domAttr === prevLast) {
            this.momentum.streak = prevStreak + 1;
            this.momentum.last = domAttr;
            if (this.momentum.streak >= 2) {
                effective[domAttr] = (effective[domAttr] || 0) + 3;
                const label = domAttr.charAt(0).toUpperCase() + domAttr.slice(1);
                bonusMsg = `🔥 Momentum +3 ${label} (x${this.momentum.streak}) — growth received with thanks, not earned`;
            }
        } else {
            this.momentum.streak = 1;
            this.momentum.last = domAttr;
            if (prevLast !== null && prevLast !== undefined) {
                const lowAttr = this._funLowest();
                effective[lowAttr] = (effective[lowAttr] || 0) + 2;
                const lowLabel = lowAttr.charAt(0).toUpperCase() + lowAttr.slice(1);
                bonusMsg = `⚖️ Balance +2 ${lowLabel} — the Shepherd steadies the low place (received, not earned)`;
            }
        }
        // Dilemma (real A/B UI, replaces auto-apply): on the offset slot
        // (blessedCount%4==3) store the pending witness and render a blocking
        // modal instead of auto-bold. resolveDilemma('bold'|'measured')
        // applies the answer and completes the choice. Deterministic — no
        // timeout auto-pick. Suites only ever make a single story choice
        // (slot 1 of 5/4), so they can never reach this slot.
        if (isDilemma) {
            const lowAttr = this._funLowest();
            this.pendingDilemma = {
                effects: { faith: effective.faith || 0, wisdom: effective.wisdom || 0, compassion: effective.compassion || 0 },
                dominant: domAttr,
                lowest: lowAttr,
                bonusMsg: bonusMsg,
                isBlessed: isBlessed,
                choice: choice,
                choiceIndex: choiceIndex
            };
            this._renderDilemmaModal();
            return;
        }
        if (isBlessed) {
            this._funToast('✨ Blessed choice — doubled, as unmerited kindness (received, not earned)!', 'revelation');
            // Sacred mood (1.8.0): blessed choice crossfades the generative
            // ambient to the 'glory' pad (WebAudio only, mute-aware).
            try { if (window.divineAudio && typeof window.divineAudio.toGlory === 'function') window.divineAudio.toGlory(); } catch (e) {}
        }
        if (bonusMsg) {
            this._funToast(bonusMsg, null);
        }
        // Formation (1.6.0, deterministic, additive): play→study link. When
        // blessed/momentum fires, unlock the related memory verse
        // (faith Heb 11:1, wisdom Prov 9:10, compassion John 14:6). Silent if
        // VerseSystem/verse missing — no UI changes, no showMemoryVerse toast.
        // (Dilemma links inside resolveDilemma — this path returns early there.)
        try {
            if (isBlessed || bonusMsg) this._funStudyLink(domAttr);
        } catch (e) {}
        
        // The witness stands decided (or no dilemma arose) — finish the choice.
        this._completeChoice(choice, choiceIndex, effective);
    }

    _completeChoice(choice, choiceIndex, effective) {
        // Apply effects with visual feedback
        this.animateStatChange(effective);
        
        setTimeout(() => {
            this.playerStats.faith = Math.min(100, Math.max(0, this.playerStats.faith + effective.faith));
            this.playerStats.wisdom = Math.min(100, Math.max(0, this.playerStats.wisdom + effective.wisdom));
            this.playerStats.compassion = Math.min(100, Math.max(0, this.playerStats.compassion + effective.compassion));
            
            // Store choice
            this.choices.push({
                chapter: this.currentChapter,
                scene: this.currentScene,
                choice: choiceIndex,
                text: choice.text
            });

            // Consequences (content/DEPTH.md): a choice can plant a flag that a
            // later scene tests via `variant`/`variantIf`. Without this, every
            // decision was stat-only and nothing the player chose came back.
            try {
                const flag = choice.setFlag;
                if (flag) {
                    if (typeof this.flags === 'string' || !this.flags || typeof this.flags.add !== 'function') {
                        this.flags = new Set(this.flags || []);
                    }
                    this.flags.add(flag);
                    try { if (window.inventory) window.inventory.fromFlag(flag); } catch (e) {}
                }
                // `cost` is authored as a positive magnitude and subtracted.
                if (choice.cost && typeof choice.cost === 'object') {
                    for (const a of ['faith', 'wisdom', 'compassion']) {
                        const v = choice.cost[a];
                        if (typeof v === 'number') {
                            this.playerStats[a] = Math.min(100, Math.max(0, this.playerStats[a] - v));
                        }
                    }
                    this.updateStats();
                }
            } catch (e) {}
            
            // Phase 1: unlock a memory verse when the choice teaches one.
            if (choice.memoryVerse && window.VerseSystem) {
                const verse = window.VerseSystem.unlock(choice.memoryVerse);
                if (verse) this.showMemoryVerse(verse);
            }
            
            // Update display
            this.updateStats();

            // Finale: resolve the ending instead of routing onward.
            if (choice.special === 'ending') {
                setTimeout(() => this.showEnding(choice.endingKey || 'glory'), 600);
                return;
            }

            // Advance. `nextScene` stays inside the current chapter (multi-scene
            // chapters, see content/DEPTH.md); otherwise `next` is canonical
            // and the routeMap literal remains a legacy fallback.
            setTimeout(() => {
                if (typeof choice.nextScene === 'number') {
                    const chapter = this.storyChapters[this.currentChapter];
                    const target = Math.max(0, Math.min(choice.nextScene, (chapter.scenes || []).length - 1));
                    this.currentScene = target;
                    this.loadChapter(this.currentChapter, target);
                    document.dispatchEvent(new CustomEvent('chapterChanged', {
                        detail: { chapter: this.currentChapter, scene: target }
                    }));
                    return;
                }
                const routeKey = `${this.currentChapter}-${this.currentScene}-${choiceIndex}`;
                const nextChapter = (typeof choice.next === 'number')
                    ? choice.next
                    : this.routeMap[routeKey];
                this._advanceChapter(nextChapter);
            }, 500);
        }, 300);
    }

    resolveDilemma(path) {
        // Answer the pending witness: 'bold' (+12 dominant, -4 lowest, lowest
        // floored at 0 gain) or 'measured' (+6 dominant, no cost). Applies the
        // effects, fires the deferred toasts + study link, closes the modal,
        // and completes the stored choice. No timeout auto-pick — only an
        // explicit call (button, key 1/2) resolves. Exposed for probes via
        // window.game.resolveDilemma. Blessed/momentum/rank logic untouched.
        const p = this.pendingDilemma;
        if (!p) return false;
        const domAttr = p.dominant;
        const lowAttr = p.lowest;
        const domLabel = domAttr.charAt(0).toUpperCase() + domAttr.slice(1);
        const lowLabel = lowAttr.charAt(0).toUpperCase() + lowAttr.slice(1);
        const effective = {
            faith: (p.effects && p.effects.faith) || 0,
            wisdom: (p.effects && p.effects.wisdom) || 0,
            compassion: (p.effects && p.effects.compassion) || 0
        };
        let dilemmaMsg = null;
        if (path === 'measured') {
            effective[domAttr] = (effective[domAttr] || 0) + 6;
            dilemmaMsg = `⚖️ Dilemma: +6 ${domLabel} (measured pace)`;
        } else {
            effective[domAttr] = (effective[domAttr] || 0) + 12;
            if (lowAttr === domAttr) {
                effective[lowAttr] = Math.max(0, (effective[lowAttr] || 0) - 4);
                dilemmaMsg = `⚖️ Dilemma: +8 ${domLabel} (bold witness)`;
            } else {
                effective[lowAttr] = Math.max(0, (effective[lowAttr] || 0) - 4);
                dilemmaMsg = `⚖️ Dilemma: +12 ${domLabel}, -4 ${lowLabel} (bold witness)`;
            }
        }
        this.pendingDilemma = null;
        this._clearDilemmaDom();
        if (p.isBlessed) {
            this._funToast('✨ Blessed choice — doubled, as unmerited kindness (received, not earned)!', 'revelation');
            try { if (window.divineAudio && typeof window.divineAudio.toGlory === 'function') window.divineAudio.toGlory(); } catch (e) {}
        }
        if (p.bonusMsg) {
            this._funToast(p.bonusMsg, null);
        }
        if (dilemmaMsg) {
            this._funToast(dilemmaMsg, 'scripture');
            // Formation debrief (verse by dominant + grace-alone close).
            // Refs kept: faith Heb 11:1, wisdom Prov 9:10, compassion Matt 22:39.
            try {
                const debriefRef = this._funDebriefRef(domAttr);
                this._funToast(`🕊️ Debrief (${debriefRef}) — Grace in Christ restores what boldness costs (received, never earned).`, null);
            } catch (e) {}
        }
        try { this._funStudyLink(domAttr); } catch (e) {}
        this._completeChoice(p.choice, p.choiceIndex, effective);
        return true;
    }

    _renderDilemmaModal() {
        // Blocking witness modal (#tdq-dilemma, bespoke styling like
        // #tdq-modal): debrief verse up front, two answers, keys 1/2.
        // Backdrop/Escape dismiss only the chrome — the witness stays pending
        // behind a small reopen pill, so the run can never strand and nothing
        // auto-picks. Reduced-motion safe (no timers, CSS-gated animation).
        try {
            const p = this.pendingDilemma;
            if (!p) return;
            this._clearDilemmaDom();
            const domAttr = p.dominant;
            const lowAttr = p.lowest;
            const domLabel = domAttr.charAt(0).toUpperCase() + domAttr.slice(1);
            const lowLabel = lowAttr.charAt(0).toUpperCase() + lowAttr.slice(1);
            const debriefRef = this._funDebriefRef(domAttr);
            let debriefText = '';
            try {
                const fullMap = { faith: 'Hebrews 11:1', wisdom: 'Proverbs 9:10', compassion: 'Matthew 22:39' };
                const v = window.VerseSystem ? window.VerseSystem.lookup(fullMap[domAttr] || fullMap.faith) : null;
                if (v && v.text) debriefText = String(v.text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            } catch (e) {}
            const ov = document.createElement('div');
            ov.id = 'tdq-dilemma';
            ov.setAttribute('role', 'dialog');
            ov.setAttribute('aria-modal', 'true');
            ov.setAttribute('aria-label', 'A dilemma of witness');
            ov.innerHTML =
                '<div class="tdq-dilemma-card">' +
                '<div class="tdq-dilemma-head"><span class="cinzel">A Dilemma of Witness</span></div>' +
                '<p class="tdq-dilemma-verse">🕊️ Debrief (' + debriefRef + ') — Grace in Christ restores what boldness costs (received, never earned).' +
                (debriefText ? '<span class="tdq-dilemma-text">' + debriefText + '</span>' : '') + '</p>' +
                '<p class="tdq-dilemma-ask">How will you answer?</p>' +
                '<div class="tdq-dilemma-btns">' +
                '<button id="tdq-dilemma-bold" type="button">Bold witness <span>(+12 ' + domLabel + ', -4 ' + lowLabel + ')</span><em>Press 1</em></button>' +
                '<button id="tdq-dilemma-measured" type="button">Measured pace <span>(+6 ' + domLabel + ', no cost)</span><em>Press 2</em></button>' +
                '</div></div>';
            document.body.appendChild(ov);
            const self = this;
            const bold = ov.querySelector('#tdq-dilemma-bold');
            const measured = ov.querySelector('#tdq-dilemma-measured');
            if (bold) bold.addEventListener('click', () => self.resolveDilemma('bold'));
            if (measured) measured.addEventListener('click', () => self.resolveDilemma('measured'));
            ov.addEventListener('click', (e) => {
                if (e.target === ov) self._dismissDilemmaModal();
            });
            if (!this._dilemmaKeyHandler) {
                this._dilemmaKeyHandler = (e) => {
                    try {
                        if (!self.pendingDilemma) return;
                        if (e.key === '1') { self.resolveDilemma('bold'); return; }
                        if (e.key === '2') { self.resolveDilemma('measured'); return; }
                        if (e.key === 'Escape' && document.getElementById('tdq-dilemma')) self._dismissDilemmaModal();
                    } catch (err) {}
                };
                document.addEventListener('keydown', this._dilemmaKeyHandler);
            }
        } catch (e) {}
    }

    _dismissDilemmaModal() {
        // Dismiss the chrome only (backdrop/Escape): the witness stays
        // pending and a small pill reopens it. Never auto-picks.
        try {
            const m = document.getElementById('tdq-dilemma');
            if (m) m.remove();
            if (this.pendingDilemma && !document.getElementById('tdq-dilemma-pending')) {
                const pill = document.createElement('button');
                pill.id = 'tdq-dilemma-pending';
                pill.type = 'button';
                pill.textContent = '⚖️ Weigh the dilemma (1/2)';
                const self = this;
                pill.addEventListener('click', () => self._renderDilemmaModal());
                document.body.appendChild(pill);
            }
        } catch (e) {}
    }

    _clearDilemmaDom() {
        // Remove dilemma chrome (modal + reopen pill). Keeps pendingDilemma.
        try {
            const m = document.getElementById('tdq-dilemma');
            if (m) m.remove();
            const pill = document.getElementById('tdq-dilemma-pending');
            if (pill) pill.remove();
        } catch (e) {}
    }

    _clearDilemma() {
        // Full reset (load/reset): drop pending + chrome + key handler.
        try { this.pendingDilemma = null; } catch (e) {}
        this._clearDilemmaDom();
        try {
            if (this._dilemmaKeyHandler) {
                document.removeEventListener('keydown', this._dilemmaKeyHandler);
                this._dilemmaKeyHandler = null;
            }
        } catch (e) {}
    }
    
    showMemoryVerse(verse) {
        if (!verse) return;
        const toast = document.createElement('div');
        // Bottom-center above the button row (was bottom-right over Settings).
        toast.className = 'fixed bottom-24 left-1/2 bg-gradient-to-br from-indigo-800 to-purple-900 text-white p-4 rounded-xl shadow-2xl z-50 max-w-sm';
        toast.style.transform = 'translateX(-50%)';
        toast.innerHTML = `
            <div class="flex items-start space-x-3">
                <div class="text-2xl pt-1">🗝️</div>
                <div>
                    <h4 class="font-bold text-sm text-yellow-400">Memory Verse Unlocked</h4>
                    <p class="text-sm italic mt-1">${verse.text}</p>
                    <p class="text-xs text-indigo-300 mt-2 font-semibold">${verse.ref}</p>
                </div>
            </div>
        `;
        document.body.appendChild(toast);
        setTimeout(() => { toast.classList.remove('translate-x-full'); toast.classList.add('translate-x-0'); }, 100);
        setTimeout(() => {
            toast.classList.add('translate-x-full');
            setTimeout(() => toast.remove(), 500);
        }, 5000);
    }

    _funReducedMotion() {
        try {
            if (document.body && document.body.classList.contains('reduced-motion')) return true;
            return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        } catch (e) { return false; }
    }

    _funDominant(fx) {
        const f = Number((fx && fx.faith) || 0);
        const w = Number((fx && fx.wisdom) || 0);
        const c = Number((fx && fx.compassion) || 0);
        if (f >= w && f >= c) return 'faith';
        if (w >= c) return 'wisdom';
        return 'compassion';
    }

    _funLowest() {
        try {
            const s = this.playerStats || { faith: 50, wisdom: 50, compassion: 50 };
            if (s.faith <= s.wisdom && s.faith <= s.compassion) return 'faith';
            if (s.wisdom <= s.compassion) return 'wisdom';
            return 'compassion';
        } catch (e) { return 'faith'; }
    }

    _funDebriefRef(domAttr) {
        // Pastoral debrief verse by dominant track (short display refs; the
        // full WEB texts live in content/verses.json: Hebrews 11:1, Proverbs
        // 9:10, Matthew 22:39). Deterministic, no RNG.
        if (domAttr === 'wisdom') return 'Prov 9:10';
        if (domAttr === 'compassion') return 'Matt 22:39';
        return 'Heb 11:1';
    }

    _funStudyLink(domAttr) {
        // Catechesis tied to play: unlock the related memory verse so the
        // Study Guide shelf grows with the journey. Silent if missing.
        try {
            if (!window.VerseSystem || typeof window.VerseSystem.unlock !== 'function') return;
            const map = { faith: 'Hebrews 11:1', wisdom: 'Proverbs 9:10', compassion: 'John 14:6' };
            const ref = map[domAttr] || map.faith;
            try { window.VerseSystem.unlock(ref); } catch (e) {}
        } catch (e) {}
    }

    _funVocationCheck() {
        // Formation gate: at stat-weight sum>=180 first time, toast + flag
        // once. Deterministic, no RNG. Early smoke sums (~150-180) may or may
        // not trip it — either way probes only assert faith increase, safe.
        try {
            if (!this.flags || typeof this.flags.has !== 'function') return;
            if (this.flags.has('vocation')) return;
            const s = this.playerStats || { faith: 0, wisdom: 0, compassion: 0 };
            const sum = (Number(s.faith) || 0) + (Number(s.wisdom) || 0) + (Number(s.compassion) || 0);
            if (sum >= 180) {
                this.flags.add('vocation');
                this._funToast('🕊️ Vocation stirs — the cloud of witnesses cheers you in Christ (Communion, Heb 12:1)', null);
            }
        } catch (e) {}
    }

    _funClampStats() {
        // Stakes (1.5.0): hard clamp 0-100. Called at the top of updateStats
        // (central gate for victories/puzzles/blessings/dilemmas) and after
        // makeChoice's delayed apply. Deterministic, no RNG.
        try {
            const s = this.playerStats;
            if (!s) return;
            s.faith = Math.min(100, Math.max(0, Math.round(Number(s.faith) || 0)));
            s.wisdom = Math.min(100, Math.max(0, Math.round(Number(s.wisdom) || 0)));
            s.compassion = Math.min(100, Math.max(0, Math.round(Number(s.compassion) || 0)));
        } catch (e) {}
    }

    _funToast(msg, sfx) {
        try {
            if (sfx && window.divineAudio && typeof window.divineAudio.play === 'function') {
                try { window.divineAudio.play(sfx); } catch (e) {}
            }
        } catch (e) {}
        try {
            if (window.cinematic && typeof window.cinematic.announce === 'function' && !this._funReducedMotion()) {
                try { window.cinematic.announce(`<span class="tdq-gain-up">${msg}</span>`); return; } catch (e) {}
            }
        } catch (e) {}
        try {
            const toast = document.createElement('div');
            toast.setAttribute('data-tdq-fun', '1');
            toast.setAttribute('aria-hidden', 'true');
            toast.textContent = msg;
            toast.style.cssText = 'position:fixed;top:16px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.8);color:#fde68a;border:1px solid rgba(251,191,36,0.5);border-radius:10px;padding:8px 14px;z-index:9998;font-size:14px;pointer-events:none;';
            document.body.appendChild(toast);
            setTimeout(() => { try { toast.remove(); } catch (e) {} }, 2200);
        } catch (e) {}
    }

    _funRank() {
        // Pilgrimage-depth reflection (2.5.0): this rank pictures how far the
        // outward walk has ripened — never standing before God, which rests
        // wholly in Christ (Eph 2:8). Thresholds/mechanics untouched.
        try {
            const s = this.playerStats || { faith: 50, wisdom: 50, compassion: 50 };
            const sum = (Number(s.faith) || 0) + (Number(s.wisdom) || 0) + (Number(s.compassion) || 0);
            const ach = (this.earnedAchievements && typeof this.earnedAchievements.size === 'number') ? this.earnedAchievements.size : 0;
            let gifts = 0;
            try {
                if (window.GiftSystem && typeof window.GiftSystem.summary === 'function') {
                    const g = window.GiftSystem.summary();
                    gifts = Object.keys(g.gifts || {}).filter((k) => g.gifts[k] > 0).length
                        + Object.keys(g.fruits || {}).filter((k) => g.fruits[k] > 0).length;
                }
            } catch (e) {}
            const score = sum + (ach * 10) + (gifts * 5);
            if (score >= 280) return { rank: 'S', title: 'Radiant Saint', score };
            if (score >= 220) return { rank: 'A', title: 'Illumined Pilgrim', score };
            if (score >= 160) return { rank: 'B', title: 'Faithful Wanderer', score };
            return { rank: 'C', title: 'Seeking Soul', score };
        } catch (e) { return { rank: 'C', title: 'Seeking Soul', score: 0 }; }
    }

    // Shared PNG-file delivery: OS share sheet when files are shareable,
    // clipboard/direct download otherwise. Click-only and fully guarded.
    _sharePng(dataUrl, filename, title) {
        try {
            if (!dataUrl) return false;
            const deliver = (blob) => {
                try {
                    if (!blob) throw new Error('empty');
                    const file = new File([blob], filename, { type: 'image/png' });
                    const data = { files: [file], title: title };
                    if (navigator.canShare && navigator.canShare(data)) {
                        navigator.share(data).catch(() => {});
                        return;
                    }
                    throw new Error('no-file-share');
                } catch (e) {
                    try {
                        const a = document.createElement('a');
                        a.href = dataUrl;
                        a.download = filename;
                        document.body.appendChild(a);
                        a.click();
                        setTimeout(() => { try { a.remove(); } catch (err) {} }, 1000);
                        if (typeof this._funToast === 'function') this._funToast('\u{1F5BC}\uFE0F Image downloaded — share it anywhere.');
                    } catch (err) {}
                }
            };
            const bin = atob(dataUrl.split(',')[1]);
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            deliver(new Blob([bytes], { type: 'image/png' }));
            return true;
        } catch (e) { return false; }
    }

    // Daily verse image (YouVersion verse-image pattern): the same day always
    // yields the same verse (DevotionCenter.verseOfDay is date-seeded), so every
    // player shares an identical image. 1080x1350, procedural, offline-safe.
    buildDailyVerseCard(daily) {
        try {
            const doc = (typeof document !== 'undefined') ? document : null;
            if (!doc || typeof doc.createElement !== 'function') return null;
            if (!daily || !daily.ref) return null;
            const cv = doc.createElement('canvas');
            cv.width = 1080; cv.height = 1350;
            const g = cv.getContext ? cv.getContext('2d') : null;
            if (!g) return null;
            const W = 1080, H = 1350;
            const bg = g.createLinearGradient(0, 0, 0, H);
            bg.addColorStop(0, '#1b1440');
            bg.addColorStop(0.6, '#2b1a4e');
            bg.addColorStop(1, '#0b0714');
            g.fillStyle = bg;
            g.fillRect(0, 0, W, H);
            for (let i = 0; i < 120; i++) {
                const x = (i * 173) % W, y = (i * 311) % H;
                g.globalAlpha = 0.15 + ((i * 7) % 10) / 28;
                g.fillStyle = '#ffe9b0';
                g.beginPath();
                g.arc(x, y, 1 + (i % 3) * 0.7, 0, 6.2832);
                g.fill();
            }
            g.globalAlpha = 1;
            g.strokeStyle = '#c9a227'; g.lineWidth = 6;
            g.strokeRect(28, 28, W - 56, H - 56);
            g.lineWidth = 2;
            g.strokeRect(48, 48, W - 96, H - 96);
            const cx = W / 2;
            g.textAlign = 'center';
            try { g.letterSpacing = '10px'; } catch (e) {}
            g.fillStyle = '#c9a227';
            g.font = '700 58px Georgia, "Times New Roman", serif';
            g.fillText('THE DIVINE QUEST', cx, 190);
            try { g.letterSpacing = '0px'; } catch (e) {}
            g.fillStyle = '#f3e7cd';
            g.font = 'italic 38px Georgia, serif';
            g.fillText("Today's verse", cx, 268);
            // verse, wrapped and vertically centred
            let streak = 0;
            try { streak = (this.currentStreak || 0); } catch (e) {}
            const quote = String(daily.text || '').trim();
            g.fillStyle = '#ede3c8';
            g.font = 'italic 40px Georgia, serif';
            const words = quote.split(/\s+/);
            const lines = [];
            let line = '';
            words.forEach((w) => {
                const t = line ? line + ' ' + w : w;
                if (g.measureText(t).width > 800 && line) { lines.push(line); line = w; }
                else line = t;
            });
            if (line) lines.push(line);
            const lh = 60;
            let ty = H / 2 - ((lines.length - 1) * lh) / 2 - 30;
            lines.forEach((l) => { g.fillText(l, cx, ty); ty += lh; });
            g.fillStyle = '#fbbf24';
            g.font = '700 44px Georgia, serif';
            g.fillText(String(daily.ref || ''), cx, ty + 62);
            let date = '';
            try { date = new Date().toISOString().slice(0, 10); } catch (e) {}
            g.fillStyle = '#8f8468';
            g.font = '700 30px Georgia, serif';
            const ledger = streak > 0
                ? streak + '-day reading streak · ' + date
                : date;
            g.fillText(ledger, cx, H - 150);
            let url = '';
            try { url = String(location.href).split('?')[0].split('#')[0]; } catch (e) {}
            g.fillStyle = '#5b5470';
            g.font = '24px Georgia, serif';
            g.fillText(url.length > 52 ? url.slice(0, 49) + '…' : url, cx, H - 108);
            g.fillStyle = '#c9a227';
            g.font = 'italic 28px Georgia, serif';
            g.fillText('Soli Deo Gloria', cx, H - 64);
            return cv.toDataURL('image/png');
        } catch (e) { return null; }
    }

    buildJourneyCard(endingKey) {
        // Renders a 1080x1350 shareable PNG data URL (see share-card research:
        // Wordle grids + YouVersion verse images). All procedural: gradient,
        // deterministic starfield (no RNG), bars, wrapped verse. System fonts
        // only (Georgia/serif render in headless too). Returns null when
        // canvas 2d is unavailable (jsdom) — never throws, no console output.
        try {
            const doc = (typeof document !== 'undefined') ? document : null;
            if (!doc || typeof doc.createElement !== 'function') return null;
            const cv = doc.createElement('canvas');
            cv.width = 1080; cv.height = 1350;
            const g = cv.getContext ? cv.getContext('2d') : null;
            if (!g) return null;
            const W = 1080, H = 1350;
            const bg = g.createLinearGradient(0, 0, 0, H);
            bg.addColorStop(0, '#241645');
            bg.addColorStop(0.55, '#2b1a4e');
            bg.addColorStop(1, '#0b0714');
            g.fillStyle = bg;
            g.fillRect(0, 0, W, H);
            // deterministic starfield
            for (let i = 0; i < 110; i++) {
                const x = (i * 173) % W, y = (i * 311) % H;
                const r = 1 + (i % 3) * 0.7, a = 0.15 + ((i * 7) % 10) / 28;
                g.globalAlpha = a;
                g.fillStyle = '#ffe9b0';
                g.beginPath();
                g.arc(x, y, r, 0, 6.2832);
                g.fill();
            }
            g.globalAlpha = 1;
            // gold double rule
            g.strokeStyle = '#c9a227'; g.lineWidth = 6;
            g.strokeRect(28, 28, W - 56, H - 56);
            g.lineWidth = 2;
            g.strokeRect(48, 48, W - 96, H - 96);
            const cx = W / 2;
            let y = 170;
            g.textAlign = 'center';
            try { g.letterSpacing = '10px'; } catch (e) {}
            g.fillStyle = '#c9a227';
            g.font = '700 62px Georgia, "Times New Roman", serif';
            g.fillText('THE DIVINE QUEST', cx, y);
            try { g.letterSpacing = '0px'; } catch (e) {}
            const titles = { glory: 'The Glory of God', heritage: 'The Heritage of the Saints', perseverance: 'The Perseverance of the Saints' };
            y += 78;
            g.fillStyle = '#f3e7cd';
            g.font = 'italic 44px Georgia, serif';
            g.fillText(titles[endingKey] || titles.glory, cx, y);
            let rank = { rank: 'C', title: 'Seeking Soul' };
            try { rank = this._funRank() || rank; } catch (e) {}
            y += 76;
            g.fillStyle = '#fbbf24';
            g.font = '700 42px Georgia, serif';
            g.fillText('RANK ' + rank.rank + ' · ' + String(rank.title).toUpperCase(), cx, y);
            // stat bars
            const s = this.playerStats || { faith: 50, wisdom: 50, compassion: 50 };
            const rows = [
                ['FAITH', Math.max(0, Math.min(100, Number(s.faith) || 0)), '#60a5fa'],
                ['WISDOM', Math.max(0, Math.min(100, Number(s.wisdom) || 0)), '#fbbf24'],
                ['COMPASSION', Math.max(0, Math.min(100, Number(s.compassion) || 0)), '#34d399']
            ];
            y += 60;
            rows.forEach((row) => {
                y += 80;
                g.textAlign = 'left';
                g.fillStyle = '#cfc4a8';
                g.font = '700 28px Georgia, serif';
                g.fillText(row[0], 150, y);
                g.fillStyle = 'rgba(255,255,255,0.14)';
                g.fillRect(150, y + 20, 640, 20);
                const fg = g.createLinearGradient(150, 0, 790, 0);
                fg.addColorStop(0, row[2]);
                fg.addColorStop(1, '#fde68a');
                g.fillStyle = fg;
                g.fillRect(150, y + 20, Math.round(640 * row[1] / 100), 20);
                g.textAlign = 'right';
                g.fillStyle = '#f3e7cd';
                g.fillText(String(row[1]), 930, y);
            });
            g.textAlign = 'center';
            // verse (trimmed like a verse-image caption)
            const verses = {
                glory: 'He will wipe away every tear from their eyes — Revelation 21:4',
                heritage: 'So you are no longer a slave, but a son — Galatians 4:7',
                perseverance: 'He who began a good work will carry it to completion — Philippians 1:6'
            };
            y += 130;
            g.fillStyle = '#8f8468';
            g.font = '700 26px Georgia, serif';
            g.fillText('— · —', cx, y);
            y += 56;
            g.fillStyle = '#ede3c8';
            g.font = 'italic 32px Georgia, serif';
            const words = String(verses[endingKey] || verses.glory).split(' ');
            let line = '', ly = y;
            words.forEach((w) => {
                const t = line ? line + ' ' + w : w;
                if (g.measureText(t).width > 780 && line) {
                    g.fillText(line, cx, ly);
                    ly += 46;
                    line = w;
                } else { line = t; }
            });
            if (line) { g.fillText(line, cx, ly); ly += 46; }
            // honors ledger (fills the mid-card void with earned proof)
            let honors = 0, gifts = 0;
            try {
                if (window.game && window.game.earnedAchievements) honors = window.game.earnedAchievements.size || 0;
                if (window.GiftSystem && typeof window.GiftSystem.summary === 'function') {
                    const gg = window.GiftSystem.summary();
                    gifts = Object.keys(gg.gifts || {}).filter((k) => gg.gifts[k] > 0).length
                        + Object.keys(gg.fruits || {}).filter((k) => gg.fruits[k] > 0).length;
                }
            } catch (e) {}
            ly += 40;
            g.fillStyle = '#c9a227';
            g.font = '700 30px Georgia, serif';
            g.fillText(honors + (honors === 1 ? ' honor earned · ' : ' honors earned · ') + gifts + ' gifts & fruits', cx, ly);
            // footer: progress + date + url (Wordle-style compact ledger)
            let walked = 0, total = 30;
            try {
                if (window.cinematic && typeof window.cinematic.visitedChapters === 'function') walked = window.cinematic.visitedChapters().size;
                if (window.game && window.game.storyChapters) total = window.game.storyChapters.length;
            } catch (e) {}
            let date = '', url = '';
            try { date = new Date().toISOString().slice(0, 10); } catch (e) {}
            // Clean share URL: never leak query (?hermetic=1) or hash.
            try { url = String(location.href).split('?')[0].split('#')[0]; } catch (e) {}
            g.fillStyle = '#8f8468';
            g.font = '700 30px Georgia, serif';
            g.fillText(walked + ' of ' + total + ' chapters walked · ' + date, cx, H - 150);
            g.fillStyle = '#5b5470';
            g.font = '24px Georgia, serif';
            const u = url.length > 52 ? url.slice(0, 49) + '…' : url;
            g.fillText(u, cx, H - 108);
            g.fillStyle = '#c9a227';
            g.font = 'italic 28px Georgia, serif';
            g.fillText('Soli Deo Gloria', cx, H - 64);
            try {
                if (typeof window !== 'undefined') window.__TDQCardOK = true;
            } catch (e) {}
            return cv.toDataURL('image/png');
        } catch (e) { return null; }
    }

    dominantTrack(attribute) {
        if (attribute === 'faith') {
            return 'Your journey was a walk of trust: the anchor set behind the veil within the cross of Christ, the empty hand that receives His righteousness, the heart that kept believing when the night was longest. You stand now not on your own footing but on the finished work of the Lamb.';
        }
        if (attribute === 'wisdom') {
            return 'Your journey was a school of the Word: the library of Scripture, the sound doctrine of the Reformers, the mind renewed to discern the will of God. You leave the quest with eyes accustomed to the light, able to teach and anchor a generation.';
        }
        return 'Your journey was a life poured out: living water shared at the well, the lost sheep carried home, the members of the body honored and lifted. You leave the quest bearing the image of the One who served, washed feet, and gave Himself.';
    }

    _renderFreeBibleLink(ref) {
        // free.bible chapter link (1.8.0, render-only, no fetch, offline-safe).
        // Sibling div — never inside #scripture-reference so its textContent
        // stays exact for smoke probes.
        try {
            const container = document.getElementById('scripture-container');
            if (!container) return;
            const old = document.getElementById('scripture-read-more');
            if (old) old.remove();
            if (!ref || typeof ref !== 'string') return;
            let url = null;
            try {
                if (typeof window.freeBibleChapterUrl === 'function') url = window.freeBibleChapterUrl(ref);
                else if (window.VerseSystem && typeof window.VerseSystem.chapterUrl === 'function') url = window.VerseSystem.chapterUrl(ref);
            } catch (e) {}
            if (!url) return;
            const div = document.createElement('div');
            div.id = 'scripture-read-more';
            div.className = 'mt-2 text-sm';
            const a = document.createElement('a');
            a.href = url;
            a.target = '_blank';
            a.rel = 'noopener';
            a.textContent = 'Read full chapter →';
            div.appendChild(a);
            container.appendChild(div);
        } catch (e) {}
    }

    showEnding(endingKey) {
        // Sacred mood (1.8.0): endings crossfade the generative ambient to
        // the 'glory' pad (WebAudio only, mute-aware, reduced-motion free).
        try { if (window.divineAudio && typeof window.divineAudio.toGlory === 'function') window.divineAudio.toGlory(); } catch (e) {}
        this.gameState = 'completed';
        const s = this.playerStats;
        const dominant = (s.faith >= s.wisdom && s.faith >= s.compassion) ? 'faith'
            : (s.wisdom >= s.compassion) ? 'wisdom' : 'compassion';

        const titles = {
            glory: 'The Glory of God',
            heritage: 'The Heritage of the Saints',
            perseverance: 'The Perseverance of the Saints'
        };
        const keyVerses = {
            glory: 'Revelation 21:4 — "He will wipe away every tear from their eyes, and death shall be no more, neither shall there be mourning nor crying nor pain anymore, for the former things have passed away."',
            heritage: 'Galatians 4:7 — "So you are no longer a slave, but a son; and if a son, then an heir through God."',
            perseverance: 'Philippians 1:6 — "being confident of this very thing, that he who began a good work in you will complete it until the day of Jesus Christ."'
        };

        const gifts = window.GiftSystem ? window.GiftSystem.summary() : null;
        const unlockedGifts = gifts ? Object.keys(gifts.gifts).filter((g) => gifts.gifts[g] > 0).length : 0;
        const unlockedFruits = gifts ? Object.keys(gifts.fruits).filter((f) => gifts.fruits[f] > 0).length : 0;
        const memoryVerses = window.VerseSystem ? window.VerseSystem.memoryVerses() : [];
        const chaptersTrod = new Set(this.choices.map((c) => c.chapter)).size;
        const narrativeFlags = this.flags.size;

        // Act II/III: faction influence + echoes of narrative flags.
        const factionNames = ['The Faithful', 'The Doubting', 'The World'];
        const factions = window.factionSystem
            ? factionNames.map((n) => ({ name: n, standing: (window.factionSystem.get(n) || {}).standing }))
            : [];
        const echoMap = {
            justifiedByFaith: 'a righteousness received by faith alone',
            pathDiscipleship: 'a cross taken up and carried to Glory',
            valleyWalk: 'a valley walked with the Shepherd at your side',
            goMakeDisciples: 'the nations embraced on the mountain of Galilee',
            graceTrains: 'the school of grace where you learned to say no',
            oneInSpirit: 'the suffering and rejoicing of the one body',
            livingSacrifice: 'a life offered back like incense on the altar',
            renewedMind: 'a mind renewed to discern the will of God',
            joyInTrials: 'joy counted in the refining fire',
            shepherdCare: 'a wandering sheep carried home',
            feastOfTheLamb: 'a place taken at the wedding supper'
        };
        const echoes = Array.from(this.flags)
            .map((f) => echoMap[f])
            .filter(Boolean)
            .slice(0, 5);

        const overlay = document.createElement('div');
        overlay.id = 'ending-overlay';
        overlay.className = 'fixed inset-0 z-[60] overflow-y-auto bg-gradient-to-b from-indigo-950 via-purple-950 to-pink-950 text-white';
        // Fun layer (1.4.0): deterministic pilgrim rank from stats + honors + gifts.
        // Doctrinal framing (2.5.0): rank pictures pilgrimage depth, never merit;
        // every ending closes in glory-by-grace — all rest in Christ.
        const funRank = this._funRank();
        overlay.innerHTML = `
            <div class="container mx-auto max-w-3xl px-6 py-16">
                <div class="text-center mb-10">
                    <div class="text-5xl mb-4">🏰</div>
                    <h1 class="cinzel text-4xl font-bold scripture-text mb-2">${titles[endingKey] || titles.glory}</h1>
                    <p class="cinzel text-sm italic text-indigo-300">The Divine Quest</p>
                    <p id="ending-rank" class="cinzel text-lg font-bold text-yellow-300 mt-3">Rank ${funRank.rank} — ${funRank.title}</p>
                    <p id="ending-grace" class="text-sm italic text-indigo-200 mt-1">Pilgrimage depth, not wages — all rest in Christ, kept by grace alone (Eph 2:8).</p>
                </div>

                <div class="bg-black bg-opacity-40 border border-yellow-500 border-opacity-30 rounded-2xl p-8 mb-8">
                    <p class="italic text-indigo-100 text-lg leading-relaxed mb-4">"The quest was never about reaching the summit alone. It was about the Shepherd who carried you, the Word that lit your path, and the Spirit who kept you to the end — and every ending here ends in the same glory-by-grace, through Christ alone."</p>
                    <p class="text-sm text-yellow-300 font-semibold">${keyVerses[endingKey] || keyVerses.glory}</p>
                </div>

                <div class="grid md:grid-cols-2 gap-6 mb-8">
                    <div class="bg-black bg-opacity-40 border border-indigo-500 border-opacity-20 rounded-2xl p-6">
                        <h2 class="cinzel font-bold text-amber-300 mb-3">Your Character</h2>
                        ${['faith', 'wisdom', 'compassion'].map((a) => {
                            const label = a.charAt(0).toUpperCase() + a.slice(1);
                            const pct = s[a];
                            const color = a === 'faith' ? 'bg-amber-500' : a === 'wisdom' ? 'bg-indigo-500' : 'bg-emerald-500';
                            return `<div class="mb-3">
                                <div class="flex justify-between text-xs text-gray-300 mb-1"><span>${label}</span><span>${pct}</span></div>
                                <div class="w-full bg-gray-800 rounded-full h-2"><div class="${color} h-2 rounded-full" style="width:${Math.min(100, pct)}%"></div></div>
                            </div>`;
                        }).join('')}
                        <p class="text-xs text-gray-400 mt-4 italic">${this.dominantTrack(dominant)}</p>
                    </div>
                    <div class="bg-black bg-opacity-40 border border-indigo-500 border-opacity-20 rounded-2xl p-6">
                        <h2 class="cinzel font-bold text-amber-300 mb-3">Pilgrim's Ledger</h2>
                        <div class="grid grid-cols-2 gap-3 text-sm">
                            <div class="text-gray-300">Chapters pondered</div><div class="text-right font-semibold">${chaptersTrod}</div>
                            <div class="text-gray-300">Spiritual gifts</div><div class="text-right font-semibold">${unlockedGifts}</div>
                            <div class="text-gray-300">Fruit of the Spirit</div><div class="text-right font-semibold">${unlockedFruits}</div>
                            <div class="text-gray-300">Memory verses</div><div class="text-right font-semibold">${memoryVerses.length}</div>
                            <div class="text-gray-300">Narrative threads</div><div class="text-right font-semibold">${narrativeFlags}</div>
                        </div>
                        ${factions.length ? `<div class="mt-3 pt-3 border-t border-gray-800">
                            <h4 class="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Faction Standing</h4>
                            <div class="space-y-2">
                                ${factions.map((f) => `<div>
                                    <div class="flex justify-between text-xs mb-1"><span class="text-gray-300">${f.name}</span><span>${f.standing != null ? f.standing : '—'}</span></div>
                                    <div class="w-full bg-gray-800 rounded-full h-1.5"><div class="${f.standing != null && f.standing >= 70 ? 'bg-emerald-500' : f.standing != null && f.standing <= 30 ? 'bg-red-500' : 'bg-amber-500'} h-1.5 rounded-full" style="width:${Math.min(100, f.standing != null ? f.standing : 0)}%"></div></div>
                                </div>`).join('')}
                            </div>
                        </div>` : ''}
                        ${echoes.length ? `<div class="mt-3 pt-3 border-t border-gray-800">
                            <h4 class="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Echoes of Your Walk</h4>
                            <ul class="text-xs text-indigo-200 list-disc list-inside space-y-1">
                                ${echoes.map((e) => `<li>${e}</li>`).join('')}
                            </ul>
                        </div>` : ''}
                        ${memoryVerses.length ? `<div class="mt-4 text-xs text-indigo-300 max-h-24 overflow-y-auto">${memoryVerses.map((v) => `<div class="mb-1">🗝️ ${v.ref}</div>`).join('')}</div>` : ''}
                    </div>
                </div>

                <div class="text-center">
                    <button id="ending-restart" class="choice-button inline-block px-8 py-4 rounded-xl border border-yellow-500 border-opacity-40 hover:border-opacity-80 hover:bg-white hover:bg-opacity-10 font-bold text-yellow-300 cinzel">
                        Begin the Quest Again
                    </button>
                    <div class="mt-3">
                        <button id="ending-share" class="text-xs text-indigo-300 underline hover:text-indigo-100">
                            Share this testimony
                        </button>
                        <span class="text-gray-600 mx-2">·</span>
                        <button id="ending-share-card" class="text-xs text-indigo-300 underline hover:text-indigo-100">
                            Share journey card (image)
                        </button>
                    </div>
                    <p class="text-xs text-gray-500 mt-4 italic">Soli Deo Gloria</p>
                </div>
            </div>
        `;
        // AAA cinematic depth (2.4.0): decorative epilogue watermark.
        // Reuses the already-precached star sprite (no SW churn); aria-hidden
        // + pointer-events none + onerror-hide so jsdom/probes stay silent,
        // and every ending text block stays byte-identical.
        try {
            var wmStar = document.createElement('img');
            wmStar.className = 'tdq-epilogue-star';
            wmStar.src = 'assets/vendor/art/star.png';
            wmStar.alt = '';
            wmStar.setAttribute('aria-hidden', 'true');
            wmStar.setAttribute('onerror', "this.style.display='none'");
            overlay.insertBefore(wmStar, overlay.firstChild);
        } catch (e) {}
        document.body.appendChild(overlay);
        const restart = overlay.querySelector('#ending-restart');
        if (restart) restart.addEventListener('click', () => {
            try { localStorage.removeItem('tdq_gifts'); } catch (e) { /* ignore */ }
            try { localStorage.removeItem('tdq_memory_verses'); } catch (e) { /* ignore */ }
            location.reload();
        });
        // Shareable journey card (Wordle-grid + YouVersion-verse-image lesson:
        // one click → an instantly-recognizable image: rank, stats, verse,
        // progress. Procedural canvas only (no external art → never taints,
        // works offline). canShare(files)? OS sheet : PNG download fallback.
        // Click-only, guarded, never auto-runs. jsdom has no canvas 2d →
        // buildJourneyCard returns null there (browser probes cover it).
        const shareCardBtn = overlay.querySelector('#ending-share-card');
        if (shareCardBtn) shareCardBtn.addEventListener('click', () => {
            let dataUrl = null;
            try { dataUrl = this.buildJourneyCard(endingKey); } catch (e) { dataUrl = null; }
            if (!dataUrl) { try { this._funToast('📜 Card unavailable here — tell what grace has done.'); } catch (e) {} return; }
            this._sharePng(dataUrl, 'divine-quest-journey.png', 'My Divine Quest journey');
        });
        const shareBtn = overlay.querySelector('#ending-share');
        if (shareBtn) shareBtn.addEventListener('click', () => {
            try {
                const rank = (overlay.querySelector('#ending-rank') || {}).textContent || '';
                const text = `The Divine Quest — ${rank.trim()} (Faith ${this.playerStats.faith}, Wisdom ${this.playerStats.wisdom}, Compassion ${this.playerStats.compassion}). Soli Deo Gloria.`;
                try {
                    if (navigator.share) { navigator.share({ title: 'My Divine Quest testimony', text }).catch(() => {}); return; }
                } catch (e) {}
                try {
                    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).catch(() => {}); }
                } catch (e) {}
                try { this._funToast('📜 Testimony copied — tell what grace has done.'); } catch (e) {}
            } catch (e) {}
        });
        document.dispatchEvent(new CustomEvent('questEnded', {
            detail: { endingKey, dominant, flags: Array.from(this.flags), factions }
        }));
        const nav = window.navigator || {};
        if (typeof window.scrollTo === 'function' && !/jsdom/i.test(nav.userAgent || '')) {
            try { window.scrollTo(0, 0); } catch (e) { /* legacy/no-impl */ }
        }
    }

    // Registry of earned journey milestones. Fans out to the progression
    // system so milestone achievements also grant the grace-point currency.
    milestoneEarned(title) {
        if (window.progressionSystem && typeof window.progressionSystem.awardMilestone === 'function') {
            window.progressionSystem.awardMilestone(title);
        }
    }

    checkAchievements() {
        // Check for balanced stats
        if (this.playerStats.faith >= 80 && this.playerStats.wisdom >= 80 && this.playerStats.compassion >= 80) {
            this.showAchievement(
                window.I18N ? window.I18N.t('Established in Grace') : 'Established in Grace',
                window.I18N ? window.I18N.t('By grace received, faith, wisdom, and compassion have grown together — fruit, not wages (Eph 2:10).') : 'By grace received, faith, wisdom, and compassion have grown together — fruit, not wages (Eph 2:10).'
            );
        }
        
        // Check for faith-focused
        if (this.playerStats.faith >= 90) {
            this.showAchievement(
                window.I18N ? window.I18N.t('True Believer') : 'True Believer',
                window.I18N ? window.I18N.t('Faith received has grown strong — a gift to steward, not wages earned.') : 'Faith received has grown strong — a gift to steward, not wages earned.'
            );
        }
        
        // Check for wisdom-focused
        if (this.playerStats.wisdom >= 90) {
            this.showAchievement(
                window.I18N ? window.I18N.t('Divine Scholar') : 'Divine Scholar',
                window.I18N ? window.I18N.t('The Word has lit your path richly — understanding received with thanks.') : 'The Word has lit your path richly — understanding received with thanks.'
            );
        }
        
        // Check for compassion-focused
        if (this.playerStats.compassion >= 90) {
            this.showAchievement(
                window.I18N ? window.I18N.t('Compassionate Heart') : 'Compassionate Heart',
                window.I18N ? window.I18N.t("Christ's love overflows through you — fruit of grace, not its root.") : "Christ's love overflows through you — fruit of grace, not its root."
            );
        }

        // Journey milestones
        if (window.GiftSystem) {
            const s = window.GiftSystem.summary();
            const giftsUnlocked = Object.keys(s.gifts || {}).filter((g) => s.gifts[g] > 0).length;
            const fruitsGrown = Object.keys(s.fruits || {}).filter((f) => s.fruits[f] > 0).length;
            if (giftsUnlocked >= 6) {
                this.showAchievement(
                    window.I18N ? window.I18N.t('Gifts Abound') : 'Gifts Abound',
                    window.I18N ? window.I18N.t('Six spiritual gifts now flourish in your walk.') : 'Six spiritual gifts now flourish in your walk.'
                );
                this.milestoneEarned('Gifts Abound');
            }
            if (fruitsGrown >= 7) {
                this.showAchievement(
                    window.I18N ? window.I18N.t('Abounding in Fruit') : 'Abounding in Fruit',
                    window.I18N ? window.I18N.t('Seven fruits of the Spirit are ripening in your life.') : 'Seven fruits of the Spirit are ripening in your life.'
                );
                this.milestoneEarned('Abounding in Fruit');
            }
        }
        if (window.VerseSystem && typeof window.VerseSystem.memoryVerses === 'function') {
            if (window.VerseSystem.memoryVerses().length >= 5) {
                this.showAchievement(
                    window.I18N ? window.I18N.t('Pilgrim of the Word') : 'Pilgrim of the Word',
                    window.I18N ? window.I18N.t('Five memory verses now light your path.') : 'Five memory verses now light your path.'
                );
                this.milestoneEarned('Pilgrim of the Word');
            }
        }
        if (this.currentChapter >= 15) {
            this.showAchievement(
                window.I18N ? window.I18N.t('Act II: The Deeper Walk') : 'Act II: The Deeper Walk',
                window.I18N ? window.I18N.t('You have entered the second movement of the quest.') : 'You have entered the second movement of the quest.'
            );
            this.milestoneEarned('Act II: The Deeper Walk');
        }
        if (this.currentChapter >= 25) {
            this.showAchievement(
                window.I18N ? window.I18N.t('Face to Face') : 'Face to Face',
                window.I18N ? window.I18N.t('The marriage supper of the Lamb is within sight.') : 'The marriage supper of the Lamb is within sight.'
            );
            this.milestoneEarned('Face to Face');
        }
        if (window.factionSystem && typeof window.factionSystem.get === 'function') {
            const standings = window.factionSystem.get();
            const peak = Math.max(...Object.keys(standings || {}).map((k) => standings[k]));
            if (peak >= 10) {
                this.showAchievement(
                    window.I18N ? window.I18N.t('A Name Among the Faithful') : 'A Name Among the Faithful',
                    window.I18N ? window.I18N.t('Your reputation among the factions has grown to 10 or more.') : 'Your reputation among the factions has grown to 10 or more.'
                );
                this.milestoneEarned('A Name Among the Faithful');
            }
        }
        if (this.flags && this.flags.size >= 2) {
            this.showAchievement(
                window.I18N ? window.I18N.t('Pathfinder') : 'Pathfinder',
                window.I18N ? window.I18N.t('You have walked more than one hidden variant path.') : 'You have walked more than one hidden variant path.'
            );
            this.milestoneEarned('Pathfinder');
        }
    }
    
    showAchievement(title, description) {
        // Deduplicate: only show each achievement once per playthrough
        if (this.earnedAchievements.has(title)) return;
        this.earnedAchievements.add(title);
        // Create enhanced achievement notification with animation
        const achievement = document.createElement('div');
        achievement.className = 'fixed top-20 right-4 bg-gradient-to-r from-yellow-400 to-amber-500 text-white p-6 rounded-xl shadow-2xl z-50 max-w-sm transform translate-x-full transition-transform duration-500';
        achievement.setAttribute('data-tdq-ach', '1');
        achievement.innerHTML = `
            <div class="flex items-center space-x-4">
                <div class="text-4xl animate-pulse"><i class="fas fa-trophy"></i></div>
                <div>
                    <h4 class="font-bold text-lg">${title}</h4>
                    <p class="text-sm opacity-90">${description}</p>
                </div>
            </div>
        `;
        
        document.body.appendChild(achievement);
        
        // Slide in animation
        setTimeout(() => {
            achievement.classList.remove('translate-x-full');
            achievement.classList.add('translate-x-0');
        }, 100);
        
        // Remove after 4 seconds
        setTimeout(() => {
            achievement.classList.add('translate-x-full');
            setTimeout(() => {
                achievement.remove();
            }, 500);
        }, 4000);
    }
    
    triggerSpecialEffect(effectType) {
        const body = document.body;
        
        switch(effectType) {
            case 'portal_gold':
                body.style.background = 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%)';
                this.createPortalEffect('gold');
                break;
            case 'portal_blue':
                body.style.background = 'linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%)';
                this.createPortalEffect('blue');
                break;
            case 'portal_green':
                body.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%)';
                this.createPortalEffect('green');
                break;
        }
        
        // Reset background after 2 seconds
        setTimeout(() => {
            body.style.background = 'linear-gradient(135deg, #1e3c72 0%, #2a5298 50%, #7e22ce 100%)';
        }, 2000);
    }
    
    createPortalEffect(color) {
        const portal = document.createElement('div');
        portal.className = 'fixed inset-0 pointer-events-none z-40';
        portal.innerHTML = `
            <div class="absolute inset-0 flex items-center justify-center">
                <div class="w-96 h-96 rounded-full animate-ping" style="background: radial-gradient(circle, ${color === 'gold' ? 'rgba(251, 191, 36, 0.3)' : color === 'blue' ? 'rgba(59, 130, 246, 0.3)' : 'rgba(16, 185, 129, 0.3)'}, transparent);"></div>
                <div class="absolute w-64 h-64 rounded-full animate-pulse" style="background: radial-gradient(circle, ${color === 'gold' ? 'rgba(251, 191, 36, 0.5)' : color === 'blue' ? 'rgba(59, 130, 246, 0.5)' : 'rgba(16, 185, 129, 0.5)'}, transparent);"></div>
            </div>
        `;
        
        document.body.appendChild(portal);
        
        setTimeout(() => {
            portal.remove();
        }, 2000);
    }
    
    animateStatChange(effects) {
        // Stat deltas surface through cinematic.announce (#tdq-gain) — a
        // single top-center strip. The old bottom-right bounce indicators
        // stacked on top of each other and duplicated that toast.
    }
    
    // Vitals ceilings: base 100/50 plus permanent grace-shop and skill-tree
    // bonuses. Battle, items, rest and the world map all read these so a
    // purchased Vital Grace actually widens the bar.
    maxHP() {
        let bonus = 0;
        try { bonus += Number(window.questPerks && window.questPerks.maxHpBonus) || 0; } catch (e) {}
        try {
            if (window.progressionSystem && typeof window.progressionSystem.getPassiveBonus === 'function') {
                bonus += Number(window.progressionSystem.getPassiveBonus('max_hp')) || 0;
            }
        } catch (e) {}
        return 100 + Math.max(0, bonus);
    }

    maxMP() {
        let bonus = 0;
        try { bonus += Number(window.questPerks && window.questPerks.maxMpBonus) || 0; } catch (e) {}
        return 50 + Math.max(0, bonus);
    }

    saveGame() {
        const saveData = {
            saveVersion: 2,
            playerStats: this.playerStats,
            playerHP: this.playerHP,
            playerMP: this.playerMP,
            world: this.world ? {
                unlocked: Array.from(this.world.unlocked),
                completed: Array.from(this.world.completed),
                resume: this.world.resume,
                objective: this.world.objective,
                stars: this.world.stars || {},
                witness: this.world.witness || {},
                reliquaries: this.world.reliquaries || {},
                reveal: typeof this.world.reveal === 'number' ? this.world.reveal : 0
            } : null,
            currentChapter: this.currentChapter,
            currentScene: this.currentScene,
            choices: this.choices,
            timestamp: new Date().toISOString(),
            inventory: window.inventory ? window.inventory.serialize() : null,
            meta: window.progressionSystem ? {
                playerLevel: window.progressionSystem.playerLevel,
                experience: window.progressionSystem.experience,
                gracePoints: window.progressionSystem.gracePoints,
                skillPoints: window.progressionSystem.skillPoints,
                spentPoints: window.progressionSystem.spentPoints,
                achievements: Array.from(window.progressionSystem.achievementsUnlocked || []),
                purchasedPerks: Array.from(window.progressionSystem.purchasedPerks || []),
                skills: window.progressionSystem.unlocks.skills,
                questPerks: Object.assign({}, window.questPerks || {})
            } : null
        };

        localStorage.setItem('divineQuestSave', JSON.stringify(saveData));
        this.showAchievement(
            window.I18N ? window.I18N.t('Game Saved') : 'Game Saved',
            window.I18N ? window.I18N.t('Your spiritual journey has been preserved!') : 'Your spiritual journey has been preserved!'
        );
    }

    loadGame() {
        const saveData = localStorage.getItem('divineQuestSave');
        if (saveData) {
            const data = JSON.parse(saveData);
            try { if (window.inventory) window.inventory.restore(data.inventory); } catch (e) {}
            this.playerStats = data.playerStats;
            this.currentChapter = data.currentChapter;
            this.currentScene = data.currentScene;
            this.choices = data.choices || [];
            // World loop: vitals + hub state (older saves fall back to defaults).
            this.playerHP = typeof data.playerHP === 'number' ? data.playerHP : 100;
            this.playerMP = typeof data.playerMP === 'number' ? data.playerMP : 50;
            if (data.world && this.world) {
                this.world.unlocked = new Set(
                    Array.isArray(data.world.unlocked) && data.world.unlocked.length ? data.world.unlocked : [0]
                );
                this.world.completed = new Set(Array.isArray(data.world.completed) ? data.world.completed : []);
                this.world.objective = typeof data.world.objective === 'number' ? data.world.objective : 0;
                this.world.stars = (data.world.stars && typeof data.world.stars === 'object') ? data.world.stars : {};
                this.world.witness = (data.world.witness && typeof data.world.witness === 'object') ? data.world.witness : {};
                this.world.reliquaries = (data.world.reliquaries && typeof data.world.reliquaries === 'object') ? data.world.reliquaries : {};
                this.world.reveal = typeof data.world.reveal === 'number' ? data.world.reveal : 0;
                this.world.resume = { ch: this.currentChapter, sc: this.currentScene };
            }
            // Fun layer: keep the blessed counter in step with the restored ledger.
            this.blessedCount = Array.isArray(this.choices) ? this.choices.length : 0;
            this._clearDilemma();
            if (!this.momentum) this.momentum = { streak: 0, last: null };

            // Restore meta-progression so achievements/grace-points persist
            if (data.meta && window.progressionSystem) {
                const ps = window.progressionSystem;
                ps.playerLevel = data.meta.playerLevel || 1;
                ps.experience = data.meta.experience || 0;
                ps.gracePoints = data.meta.gracePoints || 0;
                if (data.meta.skillPoints === undefined) {
                    // Legacy save (pre point-economy): reconstruct points from
                    // level and the tree nodes already bought, never claw back.
                    const spent = (data.meta.skills || []).reduce((sum, id) => {
                        for (const path of Object.values(ps.skillTree)) {
                            const node = path.skills.find((s) => s.id === id);
                            if (node && typeof node.cost === 'number') return sum + node.cost;
                        }
                        return sum;
                    }, 0);
                    ps.spentPoints = spent;
                    ps.skillPoints = Math.max(0, (ps.playerLevel || 1) - 1 - spent);
                } else {
                    ps.skillPoints = Number(data.meta.skillPoints) || 0;
                    ps.spentPoints = Number(data.meta.spentPoints) || 0;
                }
                ps.achievementsUnlocked = new Set(data.meta.achievements || []);
                ps.purchasedPerks = new Set(data.meta.purchasedPerks || []);
                // Restore the purchased tree nodes onto the tree itself — the
                // old save kept the ids but never set skill.unlocked, so every
                // passive silently vanished on reload.
                if (Array.isArray(data.meta.skills)) ps.restoreUnlockedSkills(data.meta.skills);
                // Grace-shop perks write into questPerks; restore the values
                // so max vitals and pathfinder survive a reload.
                if (data.meta.questPerks && typeof data.meta.questPerks === 'object') {
                    window.questPerks = Object.assign({}, window.questPerks || {}, data.meta.questPerks);
                } else if (Array.isArray(data.meta.purchasedPerks)) {
                    // Legacy save: the perks were owned but their effects were
                    // never persisted, so re-run each one once.
                    for (const id of data.meta.purchasedPerks) {
                        const perk = (ps.shopPerks || []).find((p) => p.id === id);
                        if (perk) { try { perk.effect(); } catch (e) {} }
                    }
                }
                ps.updateLevelDisplay();
            }

            // Clamp carried vitals to the (possibly expanded) ceilings.
            this.playerHP = Math.max(0, Math.min(this.playerHP, this.maxHP()));
            this.playerMP = Math.max(0, Math.min(this.playerMP, this.maxMP()));

            // Re-run milestone awards now that meta is restored — the boot-time
            // check is skipped when a save exists, so without this a restored
            // player would never get milestone titles (and with the old boot
            // check the "Title Unlocked!" toast re-fired on every page load,
            // since achievements[] is memory-only and rebuilt empty).
            if (window.progressionSystem) window.progressionSystem.checkMilestones();

            this.updateStats();
            this.goToChapter(this.currentChapter, this.currentScene);

            this.showAchievement(
                window.I18N ? window.I18N.t('Game Loaded') : 'Game Loaded',
                window.I18N ? window.I18N.t('Your spiritual journey continues!') : 'Your spiritual journey continues!'
            );
        }
    }
    
    resetGame() {
        const headStart = window.questPerks ? (Number(window.questPerks.faithHeadStart) || 0) : 0;
        this.playerStats = { faith: 50 + headStart, wisdom: 50, compassion: 50 };
        this.playerHP = this.maxHP();
        this.playerMP = this.maxMP();
        this.world = {
            unlocked: new Set([0]),
            completed: new Set(),
            pending: null,
            resume: null,
            objective: 0,
            stars: {},
            witness: {},
            reliquaries: {},
            reveal: 0
        };
        this.currentChapter = 0;
        this.currentScene = 0;
        this.choices = [];
        // Fun layer: fresh run resets momentum + blessed counter.
        this.momentum = { streak: 0, last: null };
        this.blessedCount = 0;
        this._clearDilemma();
        try { if (window.inventory) { window.inventory.reset(); window.inventory.grant('bread', 2); } } catch (e) {}
        
        this.updateStats();
        this.goToChapter(0, 0);
        
        localStorage.removeItem('divineQuestSave');
        this.showAchievement(
            window.I18N ? window.I18N.t('New Journey') : 'New Journey',
            window.I18N ? window.I18N.t('Your spiritual quest begins anew!') : 'Your spiritual quest begins anew!'
        );
    }
}

// Global game instance
let game;

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    game = new DivineQuest();
    window.game = game;
    // Test seam (deterministic, side-effect free): renders the journey card
    // off-screen and returns the PNG data URL (null without canvas 2d).
    try {
        window.__TDQCard = function (key) {
            try { return game.buildJourneyCard(key || 'glory'); } catch (e) { return null; }
        };
        // Same seam for the daily verse image. Falls back to the date-seeded
        // devotional when DevotionCenter is not mounted (e.g. jsdom).
        window.__TDQDailyCard = function () {
            try {
                let daily = null;
                try {
                    if (window.DevotionCenter && typeof window.DevotionCenter.verseOfDay === 'function') {
                        daily = window.DevotionCenter.verseOfDay();
                    }
                } catch (e) { daily = null; }
                if (!daily || !daily.ref) return null;
                return game.buildDailyVerseCard(daily);
            } catch (e) { return null; }
        };
    } catch (e) {}
    // Re-render on-screen narrative when language changes
    document.addEventListener('languageChanged', () => {
        if (game && typeof game.loadChapter === 'function') {
            game.loadChapter(game.currentChapter, game.currentScene);
        }
    });
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            game.saveGame();
        } else if (e.ctrlKey && e.key === 'l') {
            e.preventDefault();
            game.loadGame();
        } else if (e.ctrlKey && e.key === 'r') {
            e.preventDefault();
            game.resetGame();
        }
    });
    
    // Check for saved game
    const saveData = localStorage.getItem('divineQuestSave');
    if (saveData) {
        setTimeout(() => {
            if (confirm('A saved game was found. Would you like to continue your spiritual journey?')) {
                game.loadGame();
            } else {
                try { if (window.inventory) { window.inventory.reset(); window.inventory.grant('bread', 2); } } catch (e) {}
                if (window.progressionSystem) {
                    // Declined: fresh state - boot skipped the milestone check for
                    // this session, so award here (first-run behavior preserved).
                    window.progressionSystem.checkMilestones();
                }
            }
        }, 1000);
    }
});

// Global function for button clicks
function makeChoice(choiceIndex) {
    game.makeChoice(choiceIndex);
}
