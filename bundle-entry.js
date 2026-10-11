// Build-only entry: imports all game files in the exact load order
// so esbuild produces a single bundle while preserving global assignments.
import './content/bundled-content.js';
import './words-data.js';
import './game.js';
import './verses.js';
import './gifts.js';
import './devotions.js';
import './journal.js';
import './enhancements.js';
import './battle-system.js';
import './puzzle-system.js';
import './progression-system.js';
import './visual-effects.js';
import './nightmare-system.js';
import './infinite-loop.js';
import './i18n.js';
import './study-guide.js';
import './settings.js';
import './audio.js';
import './faction-system.js';
import './divine-cosmos.js';
import './cinematic.js';
import './cinematic-fx.js';
import './voice-manifest.js';
import './narration.js';
import './battle-ascension.js';
import './pwa.js';
