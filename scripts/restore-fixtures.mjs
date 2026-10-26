// Restore fixture fields dropped by the depth-gate deepening batches.
// The old bundle masked these losses: smoke probes ran against a bundle last
// built at chapter 5 (e9cf0be), so CI failed only after the bundle regen.
// Restores: requirement/faction on choices, scene.variant objects (Act II
// chains), flags[] path chains, echo-flag placements, and the ch25 finale
// (special:'ending' + endingKey glory/heritage/perseverance).
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const oldCh = JSON.parse(execSync('git show f40b59e~1:content/chapters.json', { encoding: 'utf8', maxBuffer: 1e8 }));
const oldA = JSON.parse(execSync('git show fc342bb~1:content/act2.json', { encoding: 'utf8', maxBuffer: 1e8 }));
const curCh = JSON.parse(readFileSync('content/chapters.json', 'utf8'));
const curA = JSON.parse(readFileSync('content/act2.json', 'utf8'));

// --- chapters.json: attribute gates on ch13/ch14 scene 0 choice 0 ---
for (const i of [13, 14]) {
  const src = oldCh.chapters[i].scenes[0].choices[0];
  const dst = curCh.chapters[i].scenes[0].choices[0];
  if (src.requirement && !dst.requirement) {
    dst.requirement = src.requirement;
    console.log(`ch${i} s0c0 requirement = ${JSON.stringify(src.requirement)}`);
  }
}

// --- act2: scene.variant objects (flag chains from prior chapters) ---
for (const i of [1, 5, 6, 8]) {
  const src = oldA.chapters[i].scenes[0];
  const dst = curA.chapters[i].scenes[0];
  if (src.variant && !dst.variant) {
    dst.variant = src.variant;
    console.log(`act2[${i}] (ch${i + 16}) s0 variant flag=${src.variant.flag}`);
  }
}

// --- act2: choice-level faction/requirement fixtures (index-aligned) ---
const choiceFixtures = [
  { ch: 0, s: 0, c: 0, keys: ['faction'] },
  { ch: 2, s: 0, c: 1, keys: ['requirement'] },
  { ch: 4, s: 0, c: 0, keys: ['faction'] },
  { ch: 5, s: 0, c: 0, keys: ['faction'] },
  { ch: 5, s: 0, c: 1, keys: ['requirement'] },
  { ch: 7, s: 0, c: 1, keys: ['requirement', 'faction'] },
  { ch: 8, s: 0, c: 1, keys: ['faction'] }
];
for (const f of choiceFixtures) {
  const src = oldA.chapters[f.ch].scenes[f.s].choices[f.c];
  const dst = curA.chapters[f.ch].scenes[f.s].choices[f.c];
  for (const k of f.keys) {
    if (src[k] !== undefined && dst[k] === undefined) {
      dst[k] = src[k];
      console.log(`act2[${f.ch}] s${f.s}c${f.c} ${k} = ${JSON.stringify(src[k])}`);
    }
  }
}

// --- act2: flags[] path chains on scene-0 choices (index-aligned) ---
for (let i = 0; i < 14; i++) {
  if (i === 9) continue; // ch25 handled by the finale block below
  const oldChoices = oldA.chapters[i].scenes[0].choices;
  const newChoices = curA.chapters[i].scenes[0].choices;
  oldChoices.slice(0, 2).forEach((oc, k) => {
    if (Array.isArray(oc.flags) && newChoices[k] && !newChoices[k].flags) {
      newChoices[k].flags = oc.flags;
      console.log(`act2[${i}] (ch${i + 16}) s0c${k} flags = ${JSON.stringify(oc.flags)}`);
    }
  });
}

// --- echo flags whose old choice index no longer exists (deepened s0 has 2 choices) ---
const echoPlacements = [
  { ch: 6, s: 3, c: 0, flag: 'oneInSpirit' },   // "Take your place in the body"
  { ch: 4, s: 3, c: 1, flag: 'shepherdCare' }    // "Go back and walk in with someone else's hand"
];
for (const p of echoPlacements) {
  const dst = curA.chapters[p.ch].scenes[p.s].choices[p.c];
  dst.flags = Array.isArray(dst.flags) ? dst.flags : [];
  if (!dst.flags.includes(p.flag)) {
    dst.flags.push(p.flag);
    console.log(`act2[${p.ch}] s${p.s}c${p.c} flags += ${p.flag}`);
  }
}

// --- act2[9] (ch25): restore the three endings on scene 3 ---
const ch25 = curA.chapters[9];
const old25 = oldA.chapters[9].scenes[0].choices;
const exit = ch25.scenes[3].choices;
if (exit.length >= 2 && !exit.some((c) => c.special === 'ending')) {
  // c0 "Take your seat" -> glory (old c0: feastOfTheLamb)
  exit[0].special = 'ending';
  exit[0].endingKey = 'glory';
  exit[0].flags = ['feastOfTheLamb'];
  // c1 "Carry the invitation" (the nations) -> perseverance (old c2: gatherNations)
  exit[1].special = 'ending';
  exit[1].endingKey = 'perseverance';
  exit[1].flags = ['gatherNations'];
  exit[1].faction = { 'The World': 4, 'The Faithful': 2 };
  // new c2 -> heritage (old c1: reignWithChrist)
  exit.push({
    text: 'Reign with the Lamb over everything He redeemed',
    description: 'The supper has a morning after it, and the morning has a throne, and the throne has a guest list you are on.',
    effects: { faith: 13, wisdom: 11, compassion: 11 },
    next: 25,
    setFlag: 'reigning_with_the_lamb',
    special: 'ending',
    endingKey: 'heritage',
    flags: ['reignWithChrist'],
    gift: 'leadership',
    fruit: 'joy',
    memoryVerse: 'Revelation 22:13'
  });
  console.log('act2[9] s3 endings restored: glory, perseverance (+faction), heritage (new c2)');
}

writeFileSync('content/chapters.json', JSON.stringify(curCh, null, 2) + '\n');
writeFileSync('content/act2.json', JSON.stringify(curA, null, 2) + '\n');
console.log('wrote content/chapters.json, content/act2.json');
