// Add every narration clip to the service worker precache list.
// Regenerate with: python scripts/build-narration.py && node scripts/gen-voice-manifest.mjs && node scripts/gen-sw-voice.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const m = JSON.parse(readFileSync(join(ROOT, 'assets', 'vendor', 'voice', 'manifest.json'), 'utf8'));
const swPath = join(ROOT, 'sw.js');
const src = readFileSync(swPath, 'utf8');

const lines = Object.keys(m.clips || {}).sort().map((k) => `  './${m.clips[k].file}',`);
if (!lines.length) {
  console.error('no clips in manifest');
  process.exit(1);
}
const block = lines.join('\n');

const marker = '__VOICE__';
if (!src.includes(marker)) {
  console.error('sw.js is missing the __VOICE__ placeholder');
  process.exit(1);
}
const next = src.replace(marker, block).replace(
  /const CACHE_VERSION = 'v(\d+)';/,
  (_, v) => `const CACHE_VERSION = 'v${Number(v) + 1}';`
);
writeFileSync(swPath, next);
console.log(`added ${lines.length} clips to sw.js precache`);
