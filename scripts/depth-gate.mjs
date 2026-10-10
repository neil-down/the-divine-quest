// Content depth gate — measures substance, not structure.
//
// Structural tests (does chapter N exist? does a chip render?) pass on an empty
// shell. This measures whether there is actually anything to play: scenes per
// chapter, words per scene, real branching (distinct destinations, not just
// stat variations), and whether choices change what happens later.
//
// Reports by default. Fails only when a threshold is passed explicitly:
//   node scripts/depth-gate.mjs            # report
//   node scripts/depth-gate.mjs --enforce  # exit 1 when below target
//
// Thresholds below are the floor for a "real chapter" (see content/DEPTH.md).

import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const enforce = process.argv.includes('--enforce');

const TARGET = {
  scenesPerChapter: 3,      // a chapter with 1 scene is a screen, not a chapter
  wordsPerScene: 150,       // ~150 words is a beat, not a paragraph
  distinctBranches: 2,      // choices must lead somewhere different
  chaptersWithDepth: 30     // how many chapters must clear the bar
};

function loadChapters() {
  const all = JSON.parse(readFileSync(join(ROOT, 'content', 'chapters.json'), 'utf8'));
  const chapters = [...(all.chapters || [])];
  for (const f of readdirSync(join(ROOT, 'content')).filter((x) => x.endsWith('.json')).sort()) {
    if (f === 'chapters.json') continue;
    const parsed = JSON.parse(readFileSync(join(ROOT, 'content', f), 'utf8'));
    if (parsed && parsed.mergeInto === 'chapters') chapters.push(...(parsed.chapters || []));
  }
  return chapters;
}

const words = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;

const chapters = loadChapters();
const rows = [];
let totals = { scenes: 0, words: 0, choices: 0, branchPoints: 0, consequenceFlags: 0 };

for (const ch of chapters) {
  const scenes = ch.scenes || [];
  let scWords = 0, chChoices = 0, branch = 0, flags = 0;
  for (const sc of scenes) {
    scWords += words(sc.text);
    for (const c of sc.choices || []) {
      chChoices++;
      if (c.setFlag) flags++;
      // A "branch" is a choice that changes destination, consequence or cost —
      // not just a stat delta.
      const dest = c.next !== undefined || c.nextScene !== undefined || c.special || c.variantIf || c.setFlag;
      if (dest) branch++;
      if (c.cost) {
        for (const a of ['faith', 'wisdom', 'compassion']) {
          if (typeof c.cost[a] === 'number') branch++;
        }
      }
    }
  }
  const scenesOk = scenes.length >= TARGET.scenesPerChapter;
  const wordsOk = scenes.length > 0 && (scWords / scenes.length) >= TARGET.wordsPerScene;
  const branchOk = branch >= TARGET.distinctBranches;
  const deep = scenesOk && wordsOk && branchOk;
  totals.scenes += scenes.length;
  totals.words += scWords;
  totals.choices += chChoices;
  totals.branchPoints += branch;
  totals.consequenceFlags += flags;
  rows.push({
    i: chapters.indexOf(ch), title: ch.title || '?', scenes: scenes.length,
    words: scWords, avg: scenes.length ? Math.round(scWords / scenes.length) : 0,
    choices: chChoices, branch, flags, deep
  });
}

const deepCount = rows.filter((r) => r.deep).length;
// NOTE: divide by chapters.length, not totals.chapters - that key does not
// exist, so wordsPerChapter silently read 0 and reddened the gate for the
// wrong reason.
const wordsPerChapter = chapters.length ? Math.round(totals.words / chapters.length) : 0;

console.log(`depth: ${chapters.length} chapters · ${totals.scenes} scenes · ${totals.words} narrative words`);
console.log(`words/chapter ${wordsPerChapter} · choices ${totals.choices} · branching choices ${totals.branchPoints} · consequences ${totals.consequenceFlags}`);
console.log(`chapters meeting depth bar: ${deepCount}/${chapters.length} (bar: ${TARGET.scenesPerChapter}+ scenes, ${TARGET.wordsPerScene}+ words/scene, ${TARGET.distinctBranches}+ branching choices)`);
console.log('');
console.log('idx scenes words avg choices branch flags  status  title');
for (const r of rows) {
  console.log(
    String(r.i).padStart(3),
    String(r.scenes).padStart(6),
    String(r.words).padStart(5),
    String(r.avg).padStart(3),
    String(r.choices).padStart(7),
    String(r.branch).padStart(6),
    String(r.flags).padStart(5),
    (r.deep ? '  DEEP ' : '  thin ').padEnd(8),
    (r.title || '').slice(0, 40)
  );
}

const gaps = [];
if (deepCount < TARGET.chaptersWithDepth) gaps.push(`only ${deepCount}/${TARGET.chaptersWithDepth} chapters meet the depth bar`);
if (wordsPerChapter < TARGET.wordsPerScene * TARGET.scenesPerChapter) gaps.push(`words/chapter ${wordsPerChapter} is below ${TARGET.wordsPerScene * TARGET.scenesPerChapter}`);
if (totals.branchPoints < chapters.length * TARGET.distinctBranches) gaps.push(`branching choices ${totals.branchPoints} is below ${chapters.length * TARGET.distinctBranches}`);

console.log('');
if (gaps.length) {
  console.log('BELOW TARGET:');
  for (const g of gaps) console.log('  - ' + g);
  if (enforce) {
    console.log('');
    console.log('depth gate FAILED (--enforce)');
    process.exit(1);
  }
} else {
  console.log('DEPTH TARGET MET' + (enforce ? ' (--enforce, exiting 0)' : ''));
}