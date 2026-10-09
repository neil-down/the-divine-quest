# Changelog — The Divine Quest

## v2.10.0 — Shareable journey card (Wordle + YouVersion lesson) (2026-10-06)
- **Journey card image**: one click in the ending overlay renders a 1080x1350 PNG (rank, stat bars, verse, X/30 ledger, date, URL) from procedural canvas — no external art, never taints, works offline. canShare(files)? OS sheet : PNG download. Text testimony button kept.
- **Share-ready head**: SVG favicon (no more default icon) + OG/Twitter meta (title/description/type). No og:image (needs absolute URL by spec) — the card PNG is the shareable image instead.
- **QA**: lint PASS; build clean; jsdom 0; browser 69/69 green.

## v2.9.0 — Layout contract + minigame question + dilemma routing proof (2026-10-06)
- **Minigame fix**: choice puzzles render the `verse` fragment (creed/solas matches showed options with no question — unsolvable).
- **Debug panel gated**: SYSTEM CONTROL cheat panel hidden unless `?debug=1` / `tdq_debug`.
- **Layout contract**: progression + faction panels collapsible (default collapsed); bottom-right single row [journal|gear|ambient|mute|devotions] with computed offsets (+ mobile row); toasts bottom-center; study backdrop; journey chips wrap 2 lines; scripture padding clears fixed rows; mobile faction strip + loops hidden.
- **Dilemma routing proof**: suite asserts chapter advances 0→1 after Measured resolve.
- **QA**: lint PASS; build clean; jsdom 0; browser 67/67 green.

## v2.8.0 — Data-driven balance (simulated all 17 foes x rotations) (2026-10-06)
- New `scripts/balance.mjs`: pure-math simulator (weakness/defense/pierce/combo/crit/overcharge/last-stand/MP+regen/heavy-intents/mercy; RNG specials excluded and documented). It proved: prayer-spam died to 9/17, combo never fired, smite's "holy" matched nothing, MP+2 starved 100+HP fights, random encounters could roll the 200HP boss, Blessed Guard did nothing in battle.
- Fixes: smite type holy→faith (burst answer, 70 vs faith-weak); random pool excludes bosses; MP regen 2→3; combo breaks only on 15+ hits; compassion 10/5→14/8; wisdom cost 10→8; Pharisee 150→120HP (now exactly killable by 6 wisdom hits); Archdemon 200→180HP, 25→22dmg (still boss-tier); Blessed Guard reduction wired into enemy turns. Crown kept as fleeable NG+ wall.
- Post-tune sim: every non-boss winnable by weakness-matching, Archdemon falls to sword play, prayer-only still rightly fails 8/17.
- **QA**: lint PASS; build clean; jsdom 0; browser 67/67 green.

## v2.7.0 — Source-grounded: verse fidelity, Filioque, enemy intents (2026-10-06)
- **Verse fidelity (verified against live getbible, not assumed)**: spot-checked 10 refs live — file matches getbible v2 byte-for-byte, so free.bible diffs are edition differences and were correctly NOT applied. One genuine upstream typo fixed at both layers: Matthew 28:19 "Go,and" → "Go, and" (cache + verses.json). Pipeline now documents the canonical-source policy (getbible v2; Yahweh rendering intentional).
- **Filioque restored**: Nicene text now reads "who proceedeth from the Father and the Son" with a source note (WCF 2.3; original 381 Greek noted).
- **Enemy intents (Spire-style perfect information)**: strike/strike/heavy cycle by turn count, telegraphed with damage in the enemy panel, executed verbatim; specials stay untelegraphed chaos (documented). Deterministic — no RNG added. First-battle log teaches reading them (once, localStorage flag).
- **QA**: lint PASS; build clean; jsdom 0; browser 67/67 green.

## v2.6.0 — Hermetic test mode + permanent dilemma coverage (2026-10-05)
- **Hermetic mode (documented test seam)**: `?hermetic=1` or `window.__TDQ_HERMETIC` disables ambient blessing rolls so automated runs are fully deterministic; default play untouched. Both suites opt in (browser URL, jsdom beforeParse). Root-caused three intermittent single-probe flakes to ambient RNG + loaded-renderer rAF stalls, not regressions.
- **Dilemma suite coverage**: 5 permanent browser probes (modal, Measured +6, Bold +12/-4, Escape-pill no-strand guarantee, reopen) with snapshot/restore; proves blessedCount slot math (preset 2 → 3rd slot).
- **Double-victory guard back to exact equality** under hermetic runs.
- **QA**: lint PASS; build clean; jsdom 0; browser 67/67 green.

## v2.5.0 — Reformed doctrinal audit: grace alone, Christ alone (2026-10-05)
- **Syncretism repaired (Acts 17; 1 Tim 2:5)**: README inspirations rewritten — Westminster Standards + five solas confessed; all truth God's truth, every tradition tested by Scripture, Christ alone mediates; no equal paths. Study 0 commentary drops "prevenient grace" for sovereign effectual grace and reframes three portals as three graces of the one life in Christ; Study 3 + village text drop "capacity for faith" for image-bearers addressed with faith itself God's gift (Eph 2:8).
- **Merit reframed (Eph 2:8-10)**: momentum/blessed toasts read "received, not earned"; shop/achievements display "Tokens of Thanks (received, never earned)"; "Enlightened Master" → "Established in Grace" (game.js + honors gallery); milestone 100 "Divine Incarnate / ultimate reality" → "Soli Deo Gloria / Kept by Grace"; skill "Enlightenment" → "Illumination by the Word". Mechanics untouched (effects, costs, gracePoints ledger, rank thresholds).
- **Fruit-not-root (Eph 2:10)**: Path of Service (README, JSON, fallback, index) now "bear the fruit of serving ... in Christ's love — created FOR good works, never BY them."
- **Prayer as parable (Eph 6:12)**: battle intro + log carry "As in a parable — prayer pictures trust in Christ's finished victory, never a spell"; prayer/compassion skill descriptions reframed. Damage/MP/cooldowns untouched.
- **Assurance kept unconditional**: debrief keeps Heb 11:1/Prov 9:10/Matt 22:39 refs, now "Grace in Christ restores ... (received, never earned)"; vocation now "cloud of witnesses cheers you in Christ (Communion, Heb 12:1)"; mercy keeps Jas 2:13. Dilemma README now documents the real Bold/Measured modal (no auto-pick).
- **Affliction under sovereignty (Job; 2 Cor 12:9)**: unmaking/nightmare lines reworded — the Lord reigns over affliction; darkness never an equal power. Overlay/bar/stage ids + mechanics untouched. Every ending now closes "all rest in Christ, kept by grace alone (Eph 2:8)" with glory-by-grace for all three keys.
- **QA**: lint PASS; build clean; jsdom 0; browser 62/62 green.
- **Test hardening (same release)**: stat-tween gains a setTimeout safety net so numbers settle exact even with throttled rAF (real UX fix too — tab-switching mid-tween froze numbers); count-up probe polls for the settle; double-victory guard tolerates ambient-blessing drift (≤3; real double-payouts re-grant ≥5); blessing notes moved from screen-center modal to top-right toast so they can never cover battle buttons (the click-eating flake), and the suite dismisses blessing notes before battle clicks (rewards apply on their own timer regardless).

## v2.4.0 — AAA cinematic depth (2026-10-05)
- **Choice-button 3D tilt** (`ascension.css`, `@media (pointer:fine)` only): transform-only hover `translateY(-2px) scale(1.01)` + `.99` press (no layout shift), neutralized in the reduced-motion kill-list.
- **Film grain** (`ascension.css` `body::after`): static fixed overlay, pointer-events none, 0.05 opacity, z-index 5 (below modals) — screenshots only, widget rects untouched, no reduced-motion rule needed.
- **Victory slow-zoom** (`battle-ascension.js` + `ascension.css`): victory path adds `tdq-victory-zoom` to the overlay (scale 1→1.04 over 2.6s ease-out, removed by the existing 3s cleanup); defeat untouched; reduced-motion kills it.
- **Epilogue watermark** (`game.js` `showEnding` + `ascension.css`): decorative `assets/vendor/art/star.png` (already precached — `sw.js` stays v6) absolutely positioned at 0.14 opacity, aria-hidden, `onerror` hides — ending text byte-identical.
- **QA**: lint PASS; build clean; jsdom 0; browser 62/62 green.

## v2.3.0 — LIVE battle cooldown pips (2026-10-04)
- **Cooldown display** (`battle-system.js`, `ascension.css`): skill buttons carry `data-skill` + `<span class="cd-pip">`; new `updateCooldownUI()` shows "CD n" + `.on-cooldown` dim when `cooldowns[name]>0` and `.no-mp` grayscale when MP short — visual-only, never `disabled`. Refreshed at end of `updatePlayerStats()` + after `createBattleUI`, guarded try/catch. Config untouched (prayer/wisdom/compassion 0; smite 1; sanctuary/sword 2; ultimate/intercession 3).
- **QA**: lint PASS; build clean; jsdom 0; browser 62/62 green.

## v2.2.0 — Battle fixes: cooldowns actually tick + smite VFX crash (2026-10-03)
- **Cooldowns tick** (`battle-system.js`): the check read the static skill config, so smite/sanctuary/intercession/ultimate/sword were locked forever and only prayer/wisdom/compassion ever worked. Now per-battle `cooldowns{}` set on use, ticked each enemy turn, reset on `startBattle`. Proven: smite 50→11 HP, immediate re-use blocked with log, available after one enemy turn.
- **Smite VFX crash** (`visual-effects.js`): instance flag `this.screenShake = false` shadowed the `screenShake()` method, so `triggerAttackEffect` (smite-only path — prayer never calls it, which is why no suite ever caught it) threw every time. Flag renamed `_shaking`. Found because the cooldown fix made smite reachable.
- **QA**: lint PASS; build clean; jsdom 0; browser 62/62 green.

## v2.1.0 — Outside the box: word studies + shareable testimony (2026-10-03)
- **Original-tongue lens** (`words-data.js`, bundled): 8 Hebrew/Greek words (or/yeshuah/hesed/logos/agape/charis/pistis/eirene) as study topics 104 (NT) + 105 (OT) with script/translit/gloss/ref/note + appendix buttons. PD glosses, offline.
- **Shareable testimony**: ending overlay "Share this testimony" button (Web Share API → clipboard → toast fallback). Click-only, guarded.
- **QA**: lint PASS; build clean; jsdom 0; browser 62/62 green.

## v2.0.0 — Real art: Kenney CC0 sprites + UI icons (2026-10-03)
- **Vendored art** (13 files, 209KB, CC0): `glow`/`slash`/`star` 512px sprites (particle-pack) + 10 white UI icons (game-icons: trophy/star/music/audio/gear/check/map/close). Sources: kenney.nl game-icons + particle-pack, CC0.
- **Clash canvas** draws glow sprites with arc fallback; **journey** current chip gets star icon; **honors** earned rows get trophy medals (text kept, probes untouched). Guarded for jsdom.
- **SW** v5→v6 (27→40 URLs); esbuild copies assets; version 1.9.0→2.0.0.

## v1.9.0 — Real assets: Kenney CC0 SFX, Edge-TTS voice, free.bible offline (2026-10-03)
- **Vendored SFX** (8 Kenney/OpenGameArt CC0 OGGs, 103KB): click/pickup(handleCoins)/codex(bookOpen)/swing(chop)/hit(knifeSlice)/quest(confirmation_001)/portal(doorOpen_1)/wrong(error_001). File-first `Audio().play()` with synth fallback, guarded, zero console errors.
- **Vendored voice**: `crossroads.mp3` (54KB, Edge TTS AriaNeural, build-time, offline) plays for ch0 when voice enabled; other chapters use speechSynthesis.
- **Vendored scripture**: 8 free.bible WEB chapters (genesis-1, exodus-14, psalms-23, john-1, john-3, romans-1, ephesians-2, hebrews-11, PD) precached; `sw.js` v4→v5 (10→27 URLs); esbuild copies `assets/`→`dist/assets/`.
- **QA**: lint 30 chapters/47 verses PASS; build clean; jsdom 0 errors; browser 62/62 green x3 (single cold-cache 61/62 flake on first SW-v5 run, then stable).

## v1.8.0 — Yea Next Wins: Glory Pad, Free-Bible Links, Lazy Neural Voice (2026-10-03)
- **Opt-in audio fetcher** (`scripts/fetch-free-audio.mjs`, new, `npm run assets:fetch` only): non-fatal template for Kenney OpenGameArt mirror + Pixabay loops (placeholder URLs commented, `PIXABAY_KEY` guarded), writes `assets/vendor/audio/`, appends a run line to `assets/ATTRIBUTION.md`, always exits 0 (offline-safe). Never called by build/lint/smoke. `sw.js` stays **v4** with zero new precache files.
- **Generative glory pad** (`audio.js` extend, WebAudio only, zero files): `ambientTracks()` gains 4th `glory` pad (523.25+659.25+783.99 sine, slow 0.06 LFO) + `toGlory()` (crossfade only on change, mute-aware, reduced-motion independent, syncs `cinematic._mood`). Triggered on `showEnding` (game.js + audio hook + `questEnded` listener) and blessed choice (`makeChoice` + `_funToast` wrapper with independent retry so the legacy hook early-clear never strands it). `cycleAmbient` now cycles 4 moods; smoke never asserts track names — safe.
- **free.bible chapter links** (`verses.js` + render-only, no fetch, offline-safe): `window.freeBibleChapterUrl(ref)` (`John 3:16→john/3`, `Psalm 23:1→psalms/23`, `1 Corinthians 12:12→1-corinthians/12`, `Jude 3→jude/1`) + `VerseSystem.chapterUrl`. `game.js` theme/legacy verse (`#scripture-read-more` sibling div, `#scripture-reference` textContent untouched), `study-guide.js renderContent` Key Scripture footer sibling, `devotions.js open` daily card sibling — all `<a href="https://free.bible/bible/web/<book>/<ch>" target=_blank rel=noopener>Read full chapter →</a>`.
- **Piper lazy neural voice** (`audio.js Voice.tryNeural()` + settings button only): dynamic `import()` of jsDelivr `piper-plus` on explicit `Try neural voice (online)` click, IndexedDB cache via lib, fallback built-in `speechSynthesis` + toast on fail. Never auto-loads, guarded, no `console.error`. jsdom (no network) → toast + `false`.
- **Polish**: version bump 1.7.0 → **1.8.0** (`package.json`, `window.APP_VERSION`, browser boot assert); README gains the v1.8.0 layer line + mechanics.
- **QA**: lint **PASS 30 chapters/47 verses**; esbuild clean; jsdom 0 errors; browser **62/62 green, 0 console errors**. Offline/PWA intact, reduced-motion aware.

## v1.7.0 — Free Voice + Theology Depth (2026-10-03)
- **Free voice narration** (`audio.js` extend, no new files): `window.Voice`/`window.divineVoice` `{enabled default false persisted tdq_voice, speak(text) guarded `if(!('speechSynthesis' in window))return` + try/catch, 280-char cap, cancel on chapter change}`. `game.js loadChapter` after render speaks story-text 200 chars if enabled (deferred so the `chapterChanged` cancel for the old scene runs first). `settings.js` adds Voice Narration toggle (persisted, reduced-motion independent) + `_syncVoiceUI`. `V` key toggles (ignores INPUT/TEXTAREA/SELECT/contentEditable + modifiers). Never `console.error/warn`. jsdom (no speechSynthesis) → no-op. Browser with no voices → safe no-op.
- **Vendored creeds (public domain, no API)**: `content/creeds.json` `{apostles, nicene (325/381 concise), chalcedon excerpt, westminsterQ1}` each with source/license (public domain) + scripture/questions/commentary. No `mergeInto: chapters`, so `lint-content` still **PASS 30 chapters/47 verses** and `gen-content` exposes `packs.creeds`.
- **Study Guide appendix** (`study-guide.js`, append-only): topics **100–103** (Apostles, Nicene, Chalcedon excerpt, Westminster Q1) with Key Scripture + creed-text section (from `packs.creeds` when present) + always-on **Appendix — Creeds & Confessions** jump buttons. Existing 16–25/26–33 keys untouched so smoke `studyGuideActII` probes `c17`/`c25` intact.
- **Attribution** (`assets/ATTRIBUTION.md`, new): CC0 art/audio (Kenney), music/SFX (Pixabay no-attrib, Sonniss royalty-free, Freesound CC0-filter, Incompetech CC-BY credit), voice (Web Speech API shipped; Piper WASM MIT rejected now heavy, opt-in later), theology (free.bible JSON PD + getBible 47 WEB verses, creeds/catechisms PD). Vendoring rule: never runtime CDN, add to `sw.js` precache if vendored later. `sw.js` stays **v4 precache count>=10** (no churn).
- **Polish**: version bump 1.6.0 → **1.7.0** (`package.json`, `window.APP_VERSION`, browser boot assert); README gains the v1.7.0 layer line + mechanics.
- **QA**: build clean; jsdom 0 errors; browser **62/62 green, 0 console errors**. Offline/PWA intact, reduced-motion aware.

## v1.6.0 — Formation: Debrief, Study Link, Vocation & Mercy (2026-10-03)
- **Dilemma debrief** (`game.js makeChoice`, deterministic auto-line via `_funToast` second call, no DOM id changes, ending-rank untouched): after the 1.5.0 auto-bold (+12 dominant / -4 lowest) appends pastoral `🕊️ Debrief (<ref>) — Grace restores what boldness costs.` Verse by dominant — faith→Heb 11:1, wisdom→Prov 9:10, compassion→Matt 22:39 (all exact WEB in `content/verses.json`). Pastoral tone, grace-alone (restoration is received, not earned); no moralism/prosperity. Smoke only asserts faith increase — safe.
- **Study link: play→catechesis** (`game.js _funStudyLink`, silent if missing): when blessed/dilemma/momentum fires, `VerseSystem.unlock` the related memory verse (faith→Hebrews 11:1, wisdom→Proverbs 9:10, compassion→John 14:6) with no UI changes. Links choices to the Study Guide shelf deterministically; smoke `memoryVerseUnlock` (John 3:16) still passes.
- **Vocation weight** (`game.js _funVocationCheck` from `updateStats` central gate, once via `flags.add('vocation')`): at stat-sum>=180 first time, toast `🕊️ Vocation stirs — the saints watch (Communion)`. Formation gate (faith/wisdom/compassion weight opens the long-arc Communion hook). Deterministic, no RNG.
- **Battle meaning: mercy** (`battle-system.js useSkill`, deterministic, no RNG, no JSON): weakness ×2 + SUPER EFFECTIVE badge untouched; compassion skill at enemy hp<=8 (hit start) spares — hp→0, `spared` flag, +5 compassion (clamped) + log/toast `🤲 Spared — mercy triumphs (Jas 2:13)`, resolved as victory. Smoke prayer-spams Shadow of Doubt — never fires.
- **Doctrine refs (WEB, in context)**: Heb 11:1 (assurance of things hoped for — bold witness), Prov 9:10 (fear of the LORD is wisdom's beginning — costly choices), Matt 22:39 (love of neighbor — compassion's cost), John 14:6 (Christ the way — study's object), Jas 2:13 (mercy triumphs over judgment — spare), Eph 2:8 (grace-alone ground, ch0 crossroads + study topic 0). Heresy repair already evidenced in content: ch14 Church Fathers — Athanasius vs Arianism (full deity of Christ, Nicaea), ch13 Reformation solas vs indulgences/tradition (Sola Fide/Sola Gratia), ch11 Communion vs saint-veneration/Mariolatry (Christ alone mediator, 1 Tim 2:5).
- **Polish**: version bump 1.5.0 → **1.6.0** (`package.json`, `window.APP_VERSION`, browser boot assert); README gains the v1.6.0 layer line + mechanics.
- **QA**: build clean; jsdom 0 errors; browser **62/62 green, 0 console errors**. No RNG, no content JSON edits, reduced-motion aware.

## v1.5.0 — Deeper Fun: Dilemmas, Stakes & Overcharge (2026-10-03)
- **Tradeoff dilemmas** (`game.js makeChoice`, deterministic auto-bold, no UI modal, no RNG, no content JSON edits): shared `blessedCount` counter, offset slot **`blessedCount%4==3` (n=3,7,11…)** so early game interleaves with blessed every-5th (rare 20-cycle overlap e.g. n=15 stacks both deterministically). Bold witness auto-applies **+12 dominant, -4 lowest (net +8, lowest floored at 0 gain)** with toast `⚖️ Dilemma: +12 Faith, -4 Wisdom (bold witness)` (or `+8 <Attr>` when dominant==lowest) + `scripture` SFX via `_funToast` (reduced-motion aware). Smoke makes ~2-3 choices — 4th may not trigger, and even when it does faith still rises (base effects stay positive).
- **Stakes: clamp 0-100** (`game.js _funClampStats` + `updateStats` central gate, `battle-system.js victory()` explicit clamp): victories/puzzles/blessings/dilemmas can no longer inflate stats beyond 100 — bars no longer drift past 100% (`Math.min(100)` belt-and-braces on bar widths) and HUD text always shows the clamped value. Smoke's 50→65 faith rise stays below cap, still passes.
- **Risk/reward overcharge** (`battle-system.js useSkill`, deterministic, no RNG, no modal): if `playerMP>=30` at hit start and the skill deals damage, **+4 damage, -8 MP extra** with log `⚡ Overcharge +4 (8 MP)` + `battle-hit` SFX. Applied after weakness ×2 + combo scaling alongside last-stand/crit (crits can multiply it — bigger clash bursts automatically, reduced-motion gated). Opt out by spending down via sanctuary/intercession. Smoke starts 50 MP and prayer-spams twice — overcharged hits still win in ≤12 guards.
- **Polish**: version bump 1.4.0 → **1.5.0** (`package.json`, `window.APP_VERSION`, browser boot assert); README gains the v1.5.0 layer line + mechanics.
- **QA**: build clean; jsdom 0 errors; browser **62/62 green, 0 console errors**. No RNG, no content JSON edits, reduced-motion aware.

## v1.4.0 — Make It Fun: Momentum, Blessings, Crits & Ranks (2026-10-02)
- **Choice momentum** (`game.js makeChoice`, deterministic, no RNG): tracks `window.game.momentum {streak,last}` by dominant attr (faith/wisdom/compassion max, faith-first tiebreak). Same dominant 2+ in a row → **+3** to that attr with toast `🔥 Momentum +3 Faith (xN)`; switching dominant → **+2** to the current lowest attr with toast `⚖️ Balance +2 <Attr>`. First choice never bonuses (streak 1). Only adds — smoke's single first-choice click + battle rewards still pass (faith only higher).
- **Blessed choice every 5th** (deterministic): `blessedCount` increments per `makeChoice`, persists per run, resets on `resetGame` (and syncs to `choices.length` on `loadGame`). Every 5th doubles all three effects, banner `✨ Blessed choice — doubled!` + `revelation` SFX. Smoke makes ~2-3 choices — may or may not hit 5th, only adds.
- **Battle crits deterministic** (`battle-system.js useSkill`): `_funHits` counts damaging skills per battle (reset on `startBattle`); every 3rd hit crits **1.5× rounded** after weakness ×2 + combo scaling (untouched), banner `💥 CRIT! Heaven strikes true!` in the battle log + `battle-hit` SFX. Existing clash/slash hooks burst bigger automatically for large hits (reduced-motion gated). Smoke prayer-spams Shadow of Doubt (50 HP, 30 dmg/hit) and wins in 2 hits — crit never fires, win + double-victory block intact.
- **MP tension + comeback**: `intercession`/`sanctuary` costs/effects unchanged; `victory()` restores **+10 MP** (capped 50) with log `✨ +10 MP restored` (visible during the 3 s victory pause before `endBattle` resets to full). **Last stand**: if `playerHP<=25` at hit start, next damaging hit gets **+5** with toast `⚔️ Last stand +5`. Smoke wins at full HP — unaffected.
- **Ending rank** (`game.js showEnding`, additive DOM `id="ending-rank"`): `score = statsSum(0-300) + achievements×10 + (gifts+fruits)×5`. **S ≥280 — Radiant Saint / A ≥220 — Illumined Pilgrim / B ≥160 — Faithful Wanderer / C <160 — Seeking Soul**. Renders `Rank S — Radiant Saint` line under the title; existing overlay/restart/factions/echoes probes untouched.
- **Polish**: version bump 1.3.0 → **1.4.0** (`package.json`, `window.APP_VERSION`, browser boot assert); README gains the fun layer line + mechanics section.
- **QA**: build clean; jsdom 0 errors; browser **62/62 green, 0 console errors**. No RNG, no content JSON edits (effects stay positive — momentum/blessing layer on top).

## Ascension XV — Storm Fury, Crown Mechanics & Presentation Polish (2026-10-02)
- **Browser suite grows 52 → 62 probes**: 10 additive Ascension XV probes (storm-lightning RNG gate forced in rain draw with `Math.random` stubbed + restored, Hollow Crown +8 enrage below half HP via direct API, 22% late-pilgrimage stalk matrix — cycle-0 clean / cycle-1 ch12 stalks / cycle-1 early safe, crownfall letterbox bars + heaven-flash in addition to the sky burst, generic NG+ 1.12× scaling on a regular foe vs exact 1.0× at cycle 0, puzzle wrong-shake + correct gold-flash, stat count-up settles exact 73/73, journey-bar widths 33.3%/50.0%, loader veil gone after boot, choice-entrance stagger on chapter render). Every new probe cleans up after itself (random/cycle/chapter/stats restored, battle overlays removed + flags reset, crown deregistered, puzzle re-solve rolled back + error toast removed, flash/bars cleared, `gameState` back to playing) so the prior 52 stay green and console/page errors stay zero.
- **Polish (no game-logic changes)**: version bump 1.2.0 → **1.3.0** (`package.json`, `window.APP_VERSION`, browser boot assert); README gains the Ascension XV layer line.
- **QA**: build clean; jsdom 0 errors; browser **62/62 green, 0 console errors**.

## Ascension XIV — Full Coverage for the Remaining Systems (2026-10-02)
- **Browser suite grows 40 → 52 probes**: 12 additive Ascension XIV probes (word-reveal spans preserve textContent + click-to-finish, chapter sigil outside `#story-text`, live weather crossfade + biome palette lerp with `draw` safety, meteor-streak render path, rumored-chip travel, revealed/visited travel back, duel epithet banner on boss start, Hollow Crown NG+ cycle-1 spawn math 291/34, Giantslayer honor + grace via API victory, crownfall flag/honor/grace + sky burst, Crownbreaker Rev 19:16 epilogue block, heartbeat SFX wiring). Every new probe cleans up after itself (modals closed, battle overlays removed + flags reset, hollow-crown deregistered + cycle restored, grace/achievements restored, ending overlay removed + `gameState` back to playing, back at chapter 0) so the prior 40 stay green and console/page errors stay zero.
- **Polish (no game-logic changes)**: version bump 1.1.0 → **1.2.0** (`package.json`, `window.APP_VERSION`, browser boot assert); README gains the Ascension XIV layer line.
- **QA**: build clean; jsdom 0 errors; browser **52/52 green, 0 console errors**.

## Ascension XIII — Smoke Harness Covers the Ascension (2026-09-28)
- **Browser suite grows 24 → 40 probes**: 16 additive Ascension probes (cosmos canvas + weather mapping + reduced-motion static no-op, journey 30 chips + fog veil with locked-travel refusal, 14-row honors gallery, J/H shortcuts with modal toggle-shut, first-visit discovery toast, +10 Faith reward toast, clash canvas, damage-ghost + turn pill, slash/float hit FX with clash particles, low-HP `tdq-lowhp` pulse, grace-shop gilding, NG+ button + carryover note after `showEnding`). Every new probe cleans up after itself (modals closed, battle overlay removed + flags reset, shop overlay removed + grace restored, ending overlay removed + `gameState` back to playing) so the original 24 stay green and console/page errors stay zero.
- **Polish (no game-logic changes)**: version bump 1.0.2 → **1.1.0** (`package.json`, `window.APP_VERSION`, browser boot assert); README gains the Ascension III–XII layer line.
- **QA**: build clean; jsdom 0 errors; browser **40/40 green, 0 console errors**.

## Ascension XII — Grace Gilding, Crownfall & Epilogue (2026-09-28)
- **Affordable pulse**: shop perks you can buy glow gold with a sweeping sheen (post-processed on every `showShop`).
- **Grace toasts**: milestone grace and every battle-won +1 grace announce via the shared announcer.
- **Crownfall cutscene**: felling the Crown fires letterbox + heaven-flash + a 70-mote sky-burst (`screenBurst`).
- **Crownbreaker epilogue**: endings render a Revelation 19:16 variant block when the flag is carried.
- **QA**: build clean; jsdom 0 errors; browser **24/24 green**; direct proof — 4 perks gilded, bars + epilogue live, 0 errors.

## Ascension XI — Giantslayer, Showers & Shortcuts (2026-09-28)
- **Giantslayer** honor (+grace) for felling any boss; gallery now 14.
- **Meteor showers**: rare 5-streak volleys cross the cosmos.
- **J/H shortcuts** open the journey map and honors (inputs exempt, open modal toggles shut).
- **QA**: build clean; jsdom 0 errors; browser **24/24 green**.

## Ascension X — Discovery Toasts (2026-09-28)
- Fog-of-war payoff: first visit to any chapter announces "📍 Discovered — <title>" via the shared announcer (persisted set — replays stay quiet on known lands).
- **QA**: build clean; jsdom 0 errors; browser **24/24 green**.

## Ascension IX — Reward Toasts (2026-09-28)
- Every stat change surfaces as floating +N/−N toast lines (gold gains, red losses), baselined at boot so the first reward already toasts; shared announcer element, self-clearing, pointer-events none.
- **QA**: direct proof — first choice toasted "+15 Faith+5 Wisdom+10 Compassion", 0 errors.

## Ascension VIII — Low-HP Warning (2026-09-28)
- Warrior's HP bar pulses red with a bleeding vignette at ≤30 HP, plus soft heartbeat thumps (new `heartbeat` WebAudio SFX, 2.6 s throttle). Auto-clears on heal. Verified set + clear in Chromium.
- **QA**: build clean; jsdom 0 errors; browser **24/24 green**.

## Ascension VII — Fog of War, Crownbreaker & Biome Skies (2026-09-28)
- **Fog of war**: journey map veils unwalked lands (🔒 ??? chips, travel refused); chapters reachable from current choices show as dashed rumored chips; visited/current fully revealed with live counts.
- **Crownbreaker**: felling the Hollow Crown grants the 👑 honor +1 grace + `crownbreaker` flag (gallery grew to 13).
- **Biome skies**: the canvas base color + dust tint now follow chapter families (cold slate doubt, blood-violet war, amber heights, teal gardens), smoothly lerped.
- **Real bug fixed** (`battle-system.js`): the Archdemon's enrage/heal script fired for *any* `isBoss` enemy — gated to `type === 'despair'`; the Crown got its own fury (+8 damage below half HP with a 👑 badge).
- **QA**: build clean; jsdom 0 errors; browser **24/24 green**; direct proof — 26 veiled chips, locked travel refused, rumored travel to ch2, valley palette, crown kill → flag/honor/grace, 0 errors.

## Ascension VI — Teleport, Duel Intros & The Hollow Crown (2026-09-28)
- **Boss duel intros**: all 13 archetypes announce dread epithets ("The Abyssal Avatar — Devourer of Hope", "We Are Many…", "The Whitewashed Wall…"); victories now itemize spoils (+Faith/Wisdom/Compassion) in the banner.
- **The Hollow Crown** (NG+ exclusive): cycle-1+ registers a 260 HP boss with full enrage-phase mechanics, 👑 aura and epithet; stalks late-pilgrimage (ch10+) random encounters at 22%. Cycle 0 pools byte-identical; fixed a double-scaling bug caught in verification (291/34 exact).
- **Storm lightning**: distant sky-flash flicker while it rains.
- **QA**: build clean; jsdom 0 errors; browser **24/24 green**; direct proof — teleport to ch6, Abyssal epithet, NG+ badge + 291 HP crown, 0 errors.
## Ascension V — Weather, Clash Physics & New Game+ (2026-09-28)
- **Living weather** (`divine-cosmos.js`): the sky follows the story — rain over valleys of doubt and night chapters, embers on battlefields, radiance with orbiting light-orbs at summits of glory. Crossfading levels, recycled pools (zero per-frame allocation), driven by `chapterChanged` + boot prime.
- **Clash canvas** (`battle-ascension.js`): a real-time particle layer inside the arena — gravity, drag, and floor-bounce physics on every hit (crits burst bigger). Per-battle canvas, removed with the overlay, off under reduced-motion or without canvas 2D.
- **New Game+** (`cinematic.js` + battle scaling): every ending now offers "Begin Cycle N — New Game+" next to the untouched restart button; gifts, memory verses and grace perks carry over while foes scale +12%/cycle (cycle 0 = exactly 1.0×, so all suites run unscaled). Cycle badge pinned bottom-center.
- **QA**: build clean; jsdom 0 errors; browser **24/24 green**; direct Chromium proof — rain engaged on ch9, clash canvas live with 26 particles mid-fight, NG+ button + note rendered beside restart, 0 errors.
## Ascension IV — Motion & Physics Everywhere (2026-09-28)
- **Cosmos click physics** (`divine-cosmos.js`): every tap/click erupts golden motes with velocity, gravity, drag and fade (capped, pointer-events-safe, reduced-motion off).
- **Puzzle feel** (`cinematic.js` + CSS): card pop-in entrances, tile glow-hover + press-down physics on every tile family, wrong-answer shake, correct-answer gold flash (hooked by retry-wrapping `submitAnswer`/`makeChoice`, solved-count diffed).
- **Everywhere else**: stat-bar pulse + endless shimmer sweep, scripture glow re-trigger, warrior idle-bob in battle, nightmare dread-flicker + unmaking breath, overlay entrances for skill-tree/journal/devotion/study-guide, gold sheen sweep on choice hover, glowing achievement toasts + wisdom orb, mobile auto-scroll to the new scene.
- **QA**: build clean; jsdom 0 errors; browser **24/24 green**; settled-screenshot verified (sigil, full narration, panel buttons, cosmos).
## Ascension III — Journey Map, Honors & Living Music (2026-09-28)
- **Journey map** (`cinematic.js` + 🗺️ panel button): all 30 chapters as a chip grid — walked / current / unvisited states, live "X of 30 walked" count from the real choice ledger. View-only, so routing and tests are untouched.
- **Honors gallery** (🏆 panel button): all 12 achievements with earned-vs-locked states and unlock hints, read live from `game.earnedAchievements`.
- **Living music**: the ambient soundscape now follows the story — `still-waters` for contemplative chapters, `heights` for glorious ones, `tabernacle` otherwise; crossfades only on change, primes at boot (the first `chapterChanged` fires before the engine subscribes), silent until the user-gesture audio unlock.
- **Battle slash arcs**: diagonal light streaks across the enemy on every hit (heavier crit variant).
- Both modals use bespoke `#tdq-modal` styling (never the `.fixed.inset-0.z-50` combo other systems query), with backdrop + ✕ + Escape close, reduced-motion safe.
- **QA**: direct Chromium verification of the new UI (30 chips, current highlight, 12 honor rows, slash/ghost/turn-pill live, 0 errors) plus full suites — jsdom 0 errors, browser **24/24 green**.
## Ascension II — Narration, Sigils & Arena Depth (2026-09-28)
Second presentation push, same rules: additive, event-driven, textContent-preserving, reduced-motion aware.
- **Word-reveal narration** (`cinematic.js`): story paragraphs split into staggered fade/blur word spans — `textContent` byte-identical, so smoke probes and screen readers are unaffected; click/tap the story to finish instantly; skips long scenes (>260 words) and reduced-motion.
- **Chapter sigils**: theme-keyed sacred emblem (✝️/📖/🤲/⛰️/…) with gold ring + chapter kicker, prepended to `#story-container` (decorative, outside `#story-text`).
- **Battle arena depth** (`battle-ascension.js`): white damage-ghost HP trails on enemy + player bars (slow 0.9 s drain behind the real bar), TURN pill, clash-spark bursts on hits (crits throw 14).
- **Choice SFX**: `divineAudio.play('select')` on choice clicks (guarded, mute-aware).
- **Flake killer** (`enhancements.js`): random divine-event blessings auto-dismiss after 15 s — they could previously sit over puzzle/battle buttons and eat clicks (this exact interception failed a browser run mid-pass).
- **QA**: build clean; jsdom smoke 0 errors; browser smoke **24/24 green, 0 console errors**.
## Ascension Layer — Cosmos, Cinematics & Battle Juice (2026-09-28)
Presentation overhaul: the game now renders like a modern cinematic web RPG. No game-logic changes — all additive, event-driven, reduced-motion aware.
- **Divine Cosmos** (`divine-cosmos.js`, new): single-canvas background engine replacing DOM-spam particles — 3-layer parallax starfield with twinkle, 4 drifting nebulae, rising golden dust with mouse parallax, shooting stars, god-rays, vignette. DPR-capped, pauses when tab hidden, static frame under reduced-motion, silent no-op when canvas 2D is unavailable (jsdom).
- **Cinematic Engine** (`cinematic.js`, new): chapter-title cinematics + letterbox bars on `chapterChanged`, staggered choice entrance and scene reveal (CSS-only — full story text stays in the DOM instantly for tests/screen readers), animated stat count-up that always settles exact, gold journey-progress bar (chapter/total), loading-veil fade (`#tdq-loader`).
- **Battle Ascension** (`battle-ascension.js`, new): hooks (never edits) `SpiritualBattle` — intro banner with enemy name/description, floating damage numbers, enemy hit-flash + arena shake, SUPER EFFECTIVE weakness badge, combo-pop celebrations, victory/defeat fullscreen banners parented to the overlay (existing 3 s cleanup removes them), per-archetype enemy aura/emoji.
- **Glassmorphism UI** (`ascension.css`, new): deep-space glass cards with gold borders, glowing scripture panel, choice-button gold glass, journey bar shimmer, full battle-juice keyframes, mobile + reduced-motion + print handling. Mobile de-collision: devotions pill lifted above the Settings gear at ≤480px.
- **Wiring fixes found along the way**: `styles.css` was copied to `dist/` but never `<link>`ed — the entire mobile/responsive pass was silently dead. Now linked in `index.html` (survives the dist derivation), copied by esbuild, and precached (`sw.js` v3 → v4). `bundle-entry.js` imports the three new modules; dist bundle 364 KB → ~413 KB.
- **QA**: build clean; jsdom smoke `{"errors": [], "total": 0}`; browser smoke **24/24 green, 0 console/page errors** (includes a new baseline check: clean-tree 24/24 to prove the one layout failure caught mid-pass was caused by activating the previously-dead mobile CSS, fixed at source).

## v1.0.2 — Robustness Audit: Battle, Puzzle & Co (2026-09-24)
Verifies the user's skepticism: several legacy mechanics were crash-prone or silently dead. Each defect was reproduced under real-execution jsdom, fixed at source, and driven to green by new smoke probes.
- **Battle hardening** (`battle-system.js`): on-screen skills/intercession stay clickable during the 3 s victory/defeat pause — late clicks hit a removed overlay (`null` read) and could double-pay rewards. Now `battleEnded`/`inBattle` guards in victory/defeat/flee + `endBattle`, null-safe log writes, and a mount guard in `enemyTurn` (missing `#battle-overlay` → return). **Battle-hit VFX re-wired**: enemyTurn now dispatches a `battleHit` CustomEvent (visual-effects/audio consume it) — the old `battleEncounters.useSkill/…` hooks targeted a wrong/wrong-object global and never fired.
- **Puzzle fixes** (`puzzle-system.js`): the `solas_match` puzzle's options carry only `correct` (no `effect`) → clicking it threw `TypeError` (`choice.effect.faith`); `creed_match` had no render *or* hint case → blank, unsolvable. New `submitAnswer(choiceIndex)` handles `correct`-flagged choices, `makeChoice` dispatches both option flavors (legacy `effect` unchanged), and `showPuzzle` gains the `creed-match` render case + a safe default fallback; hints cover both types.
- **VFX/SFX actually fire now**: `visual-effects.js` one-shot +1000 ms DOMContentLoaded hooks could never see battle/puzzle/progression (they init +2000/+3000/+4000 ms) — replaced by a 250 ms retry loop (≤8 s) wiring `puzzleSystem.solvePuzzle` + `progressionSystem.onLevelUp`, kept ripple/chapter hooks, and consumes `battleHit`. `audio.js` hook for the defeat SFX pointed at `battleEncounters.defeat` (never a thing) and `tryHook` stopped on its first success, stranding every later sound — defeat now listens on the `battleDefeat` CustomEvent.
- **Settings UI reachable** (`settings.js`): the gear button/panel were never injected. Bootstrap now runs `window.settings.injectUI()` on `DOMContentLoaded`; gear given `id="settings-toggle"`.
- **Nightmare scoping fixed** (`nightmare-system.js`): `endNightmare`'s blanket `querySelectorAll('.fixed.inset-0')` nuked every full-screen overlay (incl. the battle overlay + its own success screens); `drainSanity` read a `#sanity-bar` that was never created. All nightmare overlays are now tagged `data-tdq-nightmare="1"`; cleanup targets only that scope (+`#unmaking-overlay`); success flows reordered so `endNightmare` runs before overlays are appended; `endUnmaking` gains a re-entry guard; sanity bar rendered in the loop-break overlay; entities get a dedicated `nightmare-entity` class so cleanup can't remove the battle enemy.
- **Milestone/progression fix** (`progression-system.js`): the Act I "boss" track read `window.battleEncounters.currentEnemy` (never set) so `bossesDefeated` never advanced → now reads `window.battle.currentEnemy`.
- **Infinite-loop cleanup** (`infinite-loop.js`): `criticalRealityFailure` started a 0.1 s infinite CSS animation that never reset → now auto-cleared after 1.2 s.
- **Enhancements** (`enhancements.js`): `endMeditation` returned before guarding `#meditation-area` (throw) and leaked its interval when the modal was closed manually.
- **UI occlusion resolved**: bottom-right stack overlapped — audio mute (16px) covered Devotions; now mute at right 144px, ambient 208px, the settings gear 272px (all bottom 16px, z 9999). Bottom-left ritual (→ bottom-32) and study-guide (→ bottom-44) no longer cover faction/nightmare panels.
- **i18n/build hygiene**: 6 superseded duplicate translation keys removed (cosmetic esbuild warnings eliminated; no runtime change).
- **Smoke harness grew and hardened**: battle driver now actually runs a fight (`useSkill('prayer')` loop against Shadow of Doubt; `smite`'s 1-turn cooldown was doubling — the old probe could never win), asserts win + reward + double-victory block; puzzle probes render/solve both creed-match and solas-match and assert no-crash on a wrong answer; settings probe reaches gear and toggles the panel; nightmare probe proves foreign `.fixed.inset-0` overlays survive `endNightmare` while tagged ones die; corner-widget spacing asserted. Fixed a harness bug that double-fired `DOMContentLoaded` (jsdom fires it naturally; manual dispatch created duplicate Settings instances/buttons).
- **NEW browser-verification suite** (`browser-smoke.mjs`, Playwright + headless Chromium, `npm run browser:smoke`): serves `dist/` on a localhost static server and drives a real browser — boots the story, opens/closes Settings, solves creed-match and solas-match via real DOM clicks, watches the puzzle-solve VFX append live elements, wins a real battle with '🙏 Prayer' clicks, verifies the double-victory guard, and asserts no corner-widget overlaps at 390×844 and 1280×800. Screenshot written to a temp dir. **jsdom couldn't see the DOM-rendered bugs this suite caught**:
  - `PuzzleSystem.showPuzzle()` never set `this.currentPuzzle` (only `checkPuzzle()` did) — any direct `showPuzzle()` call left it null and a click crashed with `Cannot read properties of null (reading 'options')`. The jsdom smoke had masked it by pre-setting `currentPuzzle`.
  - `VisualEffectsEngine.getOverlayContainer()` matched the *first* `.fixed.inset-0.z-50` in DOM order — the hidden Settings panel — so puzzle-solve rings/orbs rendered inside an invisible overlay. Now prefers open `#puzzle-overlay`/`#battle-overlay`, then any visible `.fixed.inset-0.z-50`, else the persistent container.
- **QA**: build clean (0 warnings); jsdom smoke green `{"errors": [], "total": 0}` exit 0 ×2; **browser smoke green 21/21 probes, 0 console/page errors, exit 0**, screenshot capture verified. Version bumped 1.0.1 → **1.0.2** (`window.APP_VERSION`, package.json).

## v1.0.1 — Act III & Grace Shop Wiring (2026-09-24)
- **Deploy prep**: esbuild `minify: true` already active (bundle ≈ 364 KB); new `npm run deploy` = build + `gh-pages -d dist`. Note: the repo has **no git remote yet** — add one (`git remote add origin <url>`) before pushing pages; the dist layout is already root-relative for site-root hosting.
- **Grace Shop wiring** (`progression-system.js`, `game.js`): the six v1.0.0 milestone achievements now also pay out +1 grace point each via the new `ProgressionSystem.awardMilestone` (deduped against double-awards). Shop perks re-pointed to systems that actually exist: `+1`/`+2 Starting Faith` feed `window.questPerks.faithHeadStart`, consumed at new-game and reset; a new **Pathfinder's Sight** perk reveals every variant path without carrying the flag (`questPerks.pathfinder` honored in `loadChapter`). Dead reads of `game.maxHealth`/`game.health`/`game.faith` removed.
- **Act III — The Night Watch (chapters 26–29)**: optional arc entered from ch24's new gated choice ("Keep watch with the redeemed through the night of waiting", faith ≥ 55): The Sealing of the Spirit (Eph 1:13-14), The Coming King (Rev 22:20), The Strong Tower (Prov 18:10), The Firstfruits of Glory (Rom 8:23) — each with a memory verse and gift/fruit; all paths return to the Marriage Supper finale. **4 new exact WEB verses (47 total).**
- **Schema/docs evolution**: content linter choice-range widened 2–3 → 2–4 for the new branch (single `ch24` scene has 4 choices); study-guide doctrine library rekeyed 26–33 → **30–37** to free keys 26–29, with **4 new Act III study topics** (Sealing, Coming King, Strong Tower, Firstfruits).
- **QA**: `lint-content` PASS on 30 chapters / 47 verses (reachability across the new ch24→26 edge confirmed); smoke suite green `{"errors": [], "total": 0}` with `chapterCount30`, Act III refs in the theme-verse known-set, and new grace-shop probes (milestone GP award + dedup, faith-head-start on reset, Pathfinder's-Sight reveal/reset).

## v1.0.0 — Five-Wave Expansion: Act II & Meta-Systems (2026-09-24)
- **Wave 1 — Act II chapters 16–25** (`content/act2.json`, `mergeInto: "chapters"`): Cost of Discipleship (Luke 14:27), Faith of Abraham (Rom 4:3), City of Refuge (Heb 6:19), School of Grace (Titus 2:11), Shepherd's Rod (Ps 23:1), Great Commission (Matt 28:19), Communion of the Body (1 Cor 12:12), Testing of Faith (James 1:2), Renewal of the Mind (Rom 12:2), Marriage Supper of the Lamb (Rev 19:9). Ch15 route bridge → 16/17/18; dead-link fixes surfaced by the new reachability linter (ch1→8, ch2→13, ch3→14; ch3 fruit "wisdom"→"goodness"). `gen-content.mjs` supports multipart packs appended **after** the base pack (alphabetic-key overwrite bug fixed); `fetch-verses.mjs` scans merged files; **34 new WEB verses** (43 total).
- **Endings & flags** (`game.js`): `this.flags` Set records choice flags; `special: "ending"` choices resolve to `showEnding(endingKey)` — overlay with title, theme verse, stat bars, a Pilgrim's Ledger (faction standings + echoes + memory verses) and a restart that wipes `tdq_gifts`/`tdq_memory_verses` and reloads; `questEnded` event carries `{endingKey, dominant, flags, factions}`.
- **Wave 2 — Devotion Center** (`content/devotionals.json` — 14 entries; `devotions.js` = `window.DevotionCenter`): deterministic daily devotional (`verseOfDay` ordinal), check-in streak in `localStorage` (`tdq_devotion`), memory-verse review shelf, and a floating `#devotions-btn` with `#devotion-modal`.
- **Wave 3 — Flag-variant scenes & explicit factions**: `loadChapter` swaps `scene.variant.flag` text/setting; variants added to ch17 (`pathDiscipleship`), ch21 (`valleyWalk`), ch22 (`graceTrains`), ch24 (`baptizeTrinity`). `faction-system.js._choiceFactionEffect` now honors explicit `choice.faction` deltas (7 choices tagged), with faction standing rendered in the ending ledger.
- **Wave 4 — Study Guide Act II + milestones + Pilgrim's Journal**: 10 new per-chapter topics (keys 16–25, aligned to Act II themes, each with 3 questions + theological commentary + exact WEB key verse); the prior doctrinal topics renumbered to keys 26–33 (systematic-theology library). `journal.js` = `window.PilgrimJournal`: logs every chapter first visited (`tdq_journal`), progress bar, floating `#journal-btn` + `#journal-modal`. Fixed latent mismatch — `chapterChanged` detail is `{chapter, scene}`, but study-guide read it as a bare number. `checkAchievements()` gains six milestone achievements (6 gifts, 7 fruits, 5 memory verses, Act II, Face to Face, faction standing ≥10, Pathfinder for 2+ variant flags).
- **Wave 5 — Mobile/perf/offline QA + freeze**: `sw.js` v3 precache verified against new dist layout (`./bundle.js` already present); viewport confirmed on index + offline pages; `touch-action: manipulation` + `-webkit-tap-highlight-color: transparent` for mobile taps. Bundle ~364 KB (unminified dev). Docs: CHANGELOG + QA_REPORT updated. Version frozen at v1.0.0 (`window.APP_VERSION`).
- QA: lint-content gate (schema, verse presence, next-range, reachability) passes on 26 chapters/43 verses; smoke suite green `{"errors": [], "total": 0}` (50+ probes incl. flag variants, explicit faction effect, ending ledger blocks, devotion determinism, journal recording, milestone achievements).

## Phase 1 Stage 1 — Content-Pack Engine & WEB Scripture (2026-09-23)
- **Content pipeline**: narrative is now authored in real JSON (`content/chapters.json` — 16 chapters migrated verbatim under a new schema: `next` replaces dead `nextChapter`/`routeMap`, plus `theme`, `location`, `verse`, `setting`, `gift`, `fruit`, `memoryVerse`, and attribute `requirement` gates on ch13/ch14). `scripts/gen-content.mjs` emits `content/bundled-content.js` → `window.__TDQ_CONTENT`; game.js consumes the pack with the inline literal/routeMap retained only as an offline fallback.
- **Exact WEB scripture**: `scripts/fetch-verses.mjs` pulls verbatim World English Bible text from the getbible API v2 (`api.getbible.net`), cached under `scripts/.cache/web/`; 33 verses written to `content/verses.json` (John 3:16, Rom 3:23, Eph 2:8, Rev 21:4, …). `verses.js` (`window.VerseSystem`) resolves refs, double-digit/Psalm/John variants normalized, and persists unlocked memory verses to `localStorage` (`tdq_memory_verses`).
- **Gifts & Fruit**: `gifts.js` (`window.GiftSystem`) tracks 15 spiritual gifts + 9 Gal-5 fruits in `localStorage` (`tdq_gifts`); `advance/gift/fruit/summary/reset/refresh`; choice effects award gifts/fruit and drive the new "Spiritual Gifts & Fruit" sidebar. Missing `.beat-bar` / `.fruit-bar` CSS added to the inline stylesheet.
- **Engine upgrades** (`game.js`): content-pack override at construct; `goToChapter` invalid-index guard; `loadChapter` renders scene `setting` (italic) + theme verse from VerseSystem (legacy scriptures fallback); requirement-gated buttons (disabled + aria + title, wisdom≥55 / faith≥60); `makeChoice` routes via `choice.next` (routeMap fallback), locks buttons during transition, awards gifts/fruit, unlocks memory verses with a toast (`showMemoryVerse`).
- **Build de-divergence**: `dist/index.html` is now *derived* from the source `index.html` (strip module scripts → inject `bundle.js`) in esbuild.config.js, eliminating the separate ~300-line template that had silently drifted (it lacked the Gifts panel/CSS). `package.json` gains `content` and `verses` scripts; `build` regenerates the bridge first.
- **i18n fix surfaced by the refactor**: `[data-i18n]` applied `textContent`, wiping the inline `#faith/#wisdom/#compassion` value spans → stat labels are now leaf translatable spans.
- **QA harness expanded**: smoke test adds content-bridge, WEB-John-3:16, memory-verse unlock, gift advance, theme-verse render, and requirement-gate (disabled/eligible) probes. Green on fresh `dist/`.

## Layer 6 — Production Baseline / Phase 0 (2026-09-23)
- **Runtime-crash fixes** (all previously silent, only visible via real-execution smoke test):
  - `visual-effects.js`: 5 methods (`_reducedMotion`, `triggerGraceShimmer`, `triggerConvictionFlash`, `triggerChoiceRipple`, `triggerBattleImpact`) were trapped inside the CSS template literal — constructor threw `this._reducedMotion is not a function` ~1 s after load. Moved into the class body.
  - `nightmare-system.js`: registered `window.challenge/window.nightmare/window.nightmareMode` aliases, added `_getNightmareUI()` (falls back to `#challenge-ui`), and safe stubs for `checkRealityPuzzles`, `spawnChallengeEntities`, `drainFocus`.
  - `infinite-loop.js`: `self.loops` → `this.loopHistory`.
  - `enhancements.js`: `matchMedia` polyfill (jsdom + legacy-browser safety).
- **Offline-first / PWA**: CDN Tailwind (2.2.19), Font Awesome (6.4.0), and Google Fonts fully self-hosted under `assets/vendor/` (`tailwind.min.css`, `fontawesome/**`, 18 woff2 + local `fonts.css`); `sw.js` rewritten as v3 (tolerant per-file precache, network-first navigation, offline fallback); build now copies `pwa.js`, `sw.js`, `offline.html`, `manifest.webmanifest`, and `assets/` into `dist/`; `index.html` gains manifest link + theme-color/description metas.
- **QA harness fixed**: `smoke-test.mjs` was a false green under `runScripts:'outside-only'` (injected bundle never executed). Now `'dangerously'` + a globals probe (17 assertions: game/visualEffects/battle/audio/faction/i18n/loop/puzzle/progression/settings/study + nightmare-alias identity). Green on fresh `dist/`.
- **Deps**: jsdom installed (`npm ci`); esbuild 0.24 → 0.28 — `npm audit` clean (0 vulnerabilities).
- **Docs**: QA_REPORT refreshed with Phase 0 verification; AUDIT appended.<br>
Then upstream layers (5 → 1) unchanged from prior passes.

## Layer 5 — Parallel Deepening (2026-08-27)
- **Story II**: Two new chapters — "The Communion of Saints" (11) and "The New Heavens and New Earth" (12) — wired into the existing branch router. (Fixes a latent routing crash: routeMap already referenced 11/12 but the chapter objects were missing.)
- **Combat II**: Boss "Legion" (multi-attack + summon/enrage at <30% HP), enemy "The Pharisee" (legalism self-righteousness debuff reducing wisdom gain); balance pass on Layer-4 combat numbers.
- **Puzzles II**: New `verse-order` puzzle type (sequence verse fragments); difficulty scaling tied to player faith level.
- **Study II**: Five new Reformed topics — Covenant, Atonement, Justification, The Church (ecclesiology), Eschatology.
- **Visuals II**: `battle-impact` screen shake on player hit (reduced-motion gated) and `choice-ripple` tap feedback on choice buttons.
- **Audio II**: Three ambient pad tracks (tabernacle, still-waters, heights) the ambient toggle cycles through; `levelup` and `defeat` SFX wired to level-up and game-over.
- **Progression II**: Achievements system (~10) with grace-point meta-currency and a Grace Shop (perks: +10 Max HP, +1 Starting Faith, Keener Insight).
- **PWA/Docs**: `sw.js` hardened to precache built `dist/` assets with a `CACHE_VERSION` constant; README + this changelog updated.

## Layer 4 — Eight-Way Expansion (2026-08-27)
New chapters (8–10), combat depth (Deceiver/Accuser/Sorrower, Intercession/Sword skills, 2-phase Archdemon), puzzles (verse-scramble/theme-match), study-guide expansion (Sola Fide, Trinity, Sanctification, Lord's Supper, Perseverance, Providence), visuals/accessibility (grace shimmer, conviction flash, focus-visible, prefers-reduced-motion), settings/progression (auto-save, reduced-motion toggle, 3 skill-tree nodes), audio (prayer/revelation/scripture SFX + ambient toggle), docs.

## Layer 3 — i18n & Mobile (2026-08-27)
i18n completion (en/es/fr) via source-string-as-key design; mobile/touch optimization (`.touch` class, 768/480 breakpoints, 44–48px targets, overlay scroll).

## Layer 2 — Systems (prior)
Settings menu, enemy archetypes + boss enrage, i18n scaffold, nightmare meta-progression, deeper endings.

## Layer 1 — Foundation (prior)
Sound design, mobile optimization, study guide, skill-tree expansion, branching router + reachability.
