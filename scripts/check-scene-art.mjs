// Scene-art coverage check: every chapter theme must have a composition.
// An unmapped theme falls back to 'wilderness' silently, which is how 'glory'
// rendered as a landscape for a whole chapter without anything noticing.
//
//   node scripts/check-scene-art.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(ROOT, 'scene-art.js'), 'utf8');
const COMP = ['wilderness', 'garden', 'interior', 'city', 'temple', 'battle', 'water', 'night', 'light'];
// Scope the match to the THEMES table. Entries are several-per-line, so a
// per-line anchor silently misses all but the first of each row.
const themesBlock = src.slice(src.indexOf('var THEMES = {'), src.indexOf('};', src.indexOf('var THEMES = {')));
const pairs = [...themesBlock.matchAll(/'([a-z-]+)':\s*'([a-z]+)'/g)];
const mapped = new Map(pairs.map((m) => [m[1], m[2]]));
const usedComps = new Set(pairs.map((m) => m[2]));

const chapters = [...JSON.parse(readFileSync(join(ROOT, 'content/chapters.json'), 'utf8')).chapters];
for (const f of readdirSync(join(ROOT, 'content'))) {
  if (!f.endsWith('.json') || f === 'chapters.json') continue;
  let p;
  try { p = JSON.parse(readFileSync(join(ROOT, 'content', f), 'utf8')); } catch { continue; }
  if (p && p.mergeInto === 'chapters') chapters.push(...(p.chapters || []));
}
const used = [...new Set(chapters.map((c) => c.theme).filter(Boolean))];
const missing = used.filter((t) => !mapped.has(t));

console.log(`chapter themes: ${used.length}   scene themes mapped: ${mapped.size}`);
console.log(`compositions defined: ${COMP.filter((c) => usedComps.has(c)).join(', ')}`);if (missing.length) {
  console.log('UNMAPPED (silently render as wilderness): ' + missing.join(', '));
  process.exit(1);
}
console.log('every chapter theme has a scene composition');