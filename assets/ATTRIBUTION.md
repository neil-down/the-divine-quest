# Attribution - Free Assets, Voice and Theology (v1.9 real-assets)

All vendored third-party material is free for commercial use without runtime API keys. Offline-first / PWA-safe. New payload: ~103KB SFX + ~54KB voice + ~36KB scripture (~193KB).

## Vendored audio (CC0 - Kenney via OpenGameArt + kenney.nl)

- assets/vendor/audio/*.ogg (8 files): click, pickup (handleCoins), codex (bookOpen), swing (chop), hit (knifeSlice), quest (confirmation_001), portal (doorOpen_1), wrong (error_001).
- Sources: https://opengameart.org/content/50-rpg-sound-effects (RPGsounds_Kenney.zip CC0) + https://kenney.nl/assets/interface-sounds (CC0 1.0). Credit Kenney.nl (not mandatory, given gladly).
- Playback: file-first Audio().play() with synth fallback (guarded).

## Vendored voice (free Edge TTS, no key, build-time MP3)

- assets/vendor/voice/crossroads.mp3 (54KB, en-US-AriaNeural): python -m edge_tts synthesis at build time, MP3 vendored, runtime fully offline. Chapter 0 plays MP3 when voice enabled.

## Vendored scripture (public domain - free.bible, no key)

- assets/bible/*.json (8 chapters WEB PD): genesis-1, exodus-14, psalms-23, john-1, john-3, romans-1, ephesians-2, hebrews-11. Source: https://free.bible/bible/web/<book>/<chapter>.json. Precached in sw.js v5.

---
# Attribution — Free Assets, Voice & Theology

All vendored or referenced third-party material is free for commercial use
without runtime API keys. The game stays offline-first / PWA-safe.

## Vendoring rule (must-read)

- **Never load runtime CDN assets** (no `<script src="https://…">`, no fetch to
  third-party APIs at play time). Everything ships in `dist/` via esbuild copy.
- If a free asset is vendored later (audio file, font, JSON), **add it to
  `sw.js` precache** (`PRECACHE_URLS`) so offline + PWA probes cover it.
- **Do NOT churn `sw.js` precache now**: browser SW probes assert
  `count >= 10` on cache `divine-quest-v4`. This release (1.7.0) adds no binary
  assets, so `sw.js` stays at `CACHE_VERSION v4` with the same 10 URLs.

## Art (CC0)

| Source | License | Attribution required | Status |
| ------ | ------- | -------------------- | ------ |
| Kenney (kenney.nl) — CC0 game art/audio | CC0 1.0 Universal | No (appreciated) | Not vendored yet; future sprites/SFX may vendor under `assets/kenney/` + precache |
| In-house canvas/WebAudio (Divine Cosmos, ambient pads) | Own work (MIT project) | — | Shipped, no attribution needed |

## Music / SFX (free, no key)

| Source | License | Attribution required | Status |
| ------ | ------- | -------------------- | ------ |
| Pixabay Music — no-attribution tracks | Pixabay Content License (free, no attribution) | No | Not vendored yet; if added: `assets/music/` + precache |
| Sonniss GDC Audio Bundle — royalty-free SFX | Royalty-free (see Sonniss license) | No | Not vendored yet; future SFX under `assets/sfx/` + precache |
| Freesound (CC0-filtered only) | CC0 1.0 (filtered) | No | Not vendored yet; only use CC0 filter, record file IDs here when vendored |
| Incompetech (Kevin MacLeod) | CC-BY 4.0 | **Yes — credit required** | Not vendored yet; if used, credit in README + this file + in-game credits |
| Current WebAudio synth SFX (`audio.js`: select/achievement/battle-hit/victory/puzzle-solve/chapter/prayer/revelation/scripture/levelup/heartbeat/defeat) | Own work | — | Shipped, offline, no files |

## Voice (free, no key, offline/graceful)

| Source | License | Notes |
| ------ | ------- | ----- |
| Web Speech API (`speechSynthesis`, `SpeechSynthesisUtterance`) | Browser built-in, no key | **Shipped 1.7.0** (`audio.js` `window.Voice`/`window.divineVoice`): default off, persisted `tdq_voice`, `speak(text)` guarded `if(!('speechSynthesis' in window))return` + try/catch, 280-char cap, cancel on chapter change, story snippet 200 chars from `game.js loadChapter`, settings toggle + `V` key (ignores INPUT/TEXTAREA/SELECT). jsdom (no speechSynthesis) → no-op. Browser with no voices → safe no-op. Never `console.error`. Reduced-motion independent. |
| Piper TTS (WASM, MIT) | MIT | **Rejected for now (heavy)**: opt-in later only; would vendor WASM + voice model + precache if adopted. No runtime CDN. |

## Theology (public domain, no API)

| Source | License | Status |
| ------ | ------- | ------ |
| World English Bible via `free.bible` JSON + getBible API (build-time only, already used for 47 WEB verses in `content/verses.json`) | Public Domain | Shipped; `scripts/fetch-verses.mjs` build-time fetch, `verses.js` runtime registry, no runtime CDN |
| Apostles' Creed (ancient baptismal, traditional English) | Public domain | **Vendored 1.7.0** in `content/creeds.json` (`apostles`) + study topics 100 |
| Nicene Creed (Nicaea 325 / Constantinople 381, concise traditional English) | Public domain | **Vendored 1.7.0** in `content/creeds.json` (`nicene`) + study topic 101 |
| Chalcedonian Definition, excerpt (451) | Public domain | **Vendored 1.7.0** in `content/creeds.json` (`chalcedon`) + study topic 102 |
| Westminster Shorter Catechism Q1 (1647) | Public domain | **Vendored 1.7.0** in `content/creeds.json` (`westminsterQ1`) + study topic 103 |

Study Guide wiring: `study-guide.js` topics **100–103 (append-only)** + appendix section. Existing keys 16–25/26–33 untouched so `studyGuideActII` probes (`c17`/`c25`) stay intact. `content/creeds.json` has no `mergeInto: chapters`, so `lint-content` still reports **30 chapters / 47 verses PASS**.

## Fetch log (opt-in, never precached)

- Fetch 2026-10-03T02:54:41.376Z: 0 fetched, 0 skipped (opt-in `npm run assets:fetch`; offline-safe; no SW precache change).

## Vendored art (CC0 - Kenney game-icons + particle-pack, v2.0.0)

- Same 13 files as Atlas (209KB, CC0). Clash canvas glow-first, journey star + honors trophy icons (text kept). sw.js v5->v6.
