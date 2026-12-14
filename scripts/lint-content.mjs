// lint-content.mjs — validate the authored content packs before they ship.
// Checks schema, verse availability (vs content/verses.json), routing sanity,
// gift/fruit names, requirement gates, and full reachability from chapter 0.
//
// Run: node scripts/lint-content.mjs

import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const GIFTS = ['faith', 'wisdom', 'knowledge', 'discernment', 'prophecy', 'teaching',
  'exhortation', 'service', 'mercy', 'giving', 'leadership', 'healing',
  'evangelism', 'worship', 'hope'];
const FRUITS = ['love', 'joy', 'peace', 'patience', 'kindness', 'goodness',
  'faithfulness', 'gentleness', 'self-control'];
const ATTRS = ['faith', 'wisdom', 'compassion'];
const SPECIALS = ['portal_gold', 'portal_blue', 'portal_green', 'ending'];

const errors = [];
const warnings = [];
const push = (msg) => errors.push(msg);
const warn = (msg) => warnings.push(msg);

function loadChapters() {
  const all = JSON.parse(readFileSync(join(ROOT, 'content', 'chapters.json'), 'utf8'));
  const chapters = [...(all.chapters || [])];
  const files = readdirSync(join(ROOT, 'content')).filter((f) => f.endsWith('.json')).sort();
  for (const f of files) {
    if (f === 'chapters.json') continue;
    const parsed = JSON.parse(readFileSync(join(ROOT, 'content', f), 'utf8'));
    if (parsed && parsed.mergeInto === 'chapters') chapters.push(...(parsed.chapters || []));
  }
  return chapters;
}

function loadVerses() {
  try {
    const v = JSON.parse(readFileSync(join(ROOT, 'content', 'verses.json'), 'utf8'));
    return new Set((v.verses || []).map((x) => x.ref));
  } catch (e) {
    return new Set();
  }
}

function normalizeRef(ref) {
  return String(ref || '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/^Psalms /, 'Psalm ');
}

const chapters = loadChapters();
const verses = loadVerses();
const effectiveVerse = new Set();
const seenTitles = new Set();
const setFlags = new Set();
const requiredFlags = [];

if (chapters.length === 0) push('No chapters found.');
else {
  chapters.forEach((ch, ci) => {
    if (!ch.title) push(`ch ${ci}: missing title`);
    if (seenTitles.has(ch.title)) warn(`ch ${ci}: duplicate title "${ch.title}"`);
    seenTitles.add(ch.title);
    if (!ch.theme) warn(`ch ${ci}: missing theme`);
    if (!Array.isArray(ch.scenes) || ch.scenes.length === 0) {
      push(`ch ${ci} ("${ch.title}"): no scenes`);
      return;
    }
    if (ch.verse) effectiveVerse.add(normalizeRef(ch.verse));

    ch.scenes.forEach((scene, si) => {
      const at = `ch ${ci}/${si} ("${ch.title}")`;
      const sceneCount = ch.scenes.length;
      if (!scene.text || typeof scene.text !== 'string') push(`${at}: scene text missing`);
      if (!Array.isArray(scene.choices) || scene.choices.length < 2 || scene.choices.length > 4) {
        push(`${at}: expected 2-4 choices, got ${scene.choices && scene.choices.length}`);
      }
      if (scene.verse && !verses.has(normalizeRef(scene.verse))) {
        push(`${at}: scene verse "${scene.verse}" not in content/verses.json (run npm run verses)`);
        effectiveVerse.add(normalizeRef(scene.verse));
      }
      const variantFlag = (scene.variantIf && scene.variantIf.flag) || (scene.variant && scene.variant.flag);
      if (variantFlag) requiredFlags.push({ flag: variantFlag, at: `${at} variant` });
      if (scene.echoes !== undefined) {
        if (!Array.isArray(scene.echoes)) push(`${at}: echoes must be an array`);
        else {
          for (const echo of scene.echoes) {
            if (!echo || typeof echo.flag !== 'string' || !echo.flag || typeof echo.text !== 'string' || !echo.text) {
              push(`${at}: each echo needs a non-empty flag and text`);
            } else {
              requiredFlags.push({ flag: echo.flag, at: `${at} echo` });
            }
          }
        }
      }
      (scene.choices || []).forEach((c, k) => {
        const cAt = `ch ${ci}/${si} choice ${k} ("${c.text}")`;
        if (!c.text) push(`${cAt}: choice text missing`);
        if (!c.description) warn(`${cAt}: no description`);
        if (!c.effects || typeof c.effects !== 'object') push(`${cAt}: missing effects`);
        else {
          for (const a of ATTRS) {
            const v2 = c.effects[a];
            if (typeof v2 !== 'number' || v2 < 0 || v2 > 50) push(`${cAt}: effects.${a} = ${v2} (allow 0-50)`);
          }
        }
        // A choice either advances a chapter (`next`) or stays inside the
        // current one (`nextScene`, see content/DEPTH.md). Requiring `next`
        // made multi-scene chapters impossible to author.
        const hasNext = typeof c.next === 'number' && c.next >= 0 && c.next < chapters.length;
        const hasNextScene = typeof c.nextScene === 'number'
          && c.nextScene >= 0 && c.nextScene < sceneCount;
        if (!hasNext && !hasNextScene) {
          push(`${cAt}: neither next (0..${chapters.length - 1}) nor a valid nextScene (0..${sceneCount - 1})`);
        }
        // `cost` is authored as a positive magnitude ("this choice costs 4 wisdom")
        // and SUBTRACTED at apply time. Negative values would be a double minus.
        if (c.cost) {
          for (const a of ATTRS) {
            const v2 = c.cost[a];
            if (v2 !== undefined && (typeof v2 !== 'number' || v2 <= 0 || v2 > 50)) {
              push(`${cAt}: cost.${a} = ${v2} (author as a positive magnitude 1-50)`);
            }
          }
        }
        if (c.gift && !GIFTS.includes(c.gift)) push(`${cAt}: unknown gift "${c.gift}"`);
        if (c.fruit && !FRUITS.includes(c.fruit)) push(`${cAt}: unknown fruit "${c.fruit}"`);
        if (c.gift && !c.fruit) warn(`${cAt}: has gift but no fruit`);
        if (c.memoryVerse) {
          if (!verses.has(normalizeRef(c.memoryVerse))) {
            push(`${cAt}: memoryVerse "${c.memoryVerse}" not in content/verses.json (run npm run verses)`);
          }
        }
        if (c.requirement) {
          if (!ATTRS.includes(c.requirement.attribute)) push(`${cAt}: bad requirement attribute`);
          if (!Number.isFinite(c.requirement.min) || c.requirement.min < 1 || c.requirement.min > 100) {
            push(`${cAt}: bad requirement min`);
          }
        }
        // BG3-style stat check: your stat vs a DC; pass/fail refine effects.
        // The base choice must still route forward on its own (fail-open).
        if (c.statCheck) {
          const sc = c.statCheck;
          if (!ATTRS.includes(sc.stat)) push(`${cAt}: statCheck.stat "${sc.stat}" not one of ${ATTRS.join('/')}`);
          if (!Number.isFinite(sc.min) || sc.min < 1 || sc.min > 100) {
            push(`${cAt}: statCheck.min = ${sc.min} (allow 1-100)`);
          }
          for (const brName of ['pass', 'fail']) {
            const br = sc[brName];
            if (br === undefined) continue;
            if (typeof br !== 'object' || br === null) { push(`${cAt}: statCheck.${brName} must be an object`); continue; }
            if (br.effects) {
              for (const a of ATTRS) {
                const v3 = br.effects[a];
                if (v3 !== undefined && (typeof v3 !== 'number' || v3 < 0 || v3 > 50)) {
                  push(`${cAt}: statCheck.${brName}.effects.${a} = ${v3} (allow 0-50)`);
                }
              }
            }
            if (br.setFlag !== undefined && (typeof br.setFlag !== 'string' || !br.setFlag)) {
              push(`${cAt}: statCheck.${brName}.setFlag must be a non-empty string`);
            }
            if (typeof br.setFlag === 'string' && br.setFlag) setFlags.add(br.setFlag);
            if (br.nextScene !== undefined) {
              if (!Number.isFinite(br.nextScene) || br.nextScene < 0 || br.nextScene >= sceneCount) {
                push(`${cAt}: statCheck.${brName}.nextScene = ${br.nextScene} (allow 0..${sceneCount - 1})`);
              }
            }
          }
        }
        if (c.special && !SPECIALS.includes(c.special)) push(`${cAt}: unknown special "${c.special}"`);
        if (c.flags !== undefined && !Array.isArray(c.flags)) push(`${cAt}: flags must be an array`);
        // Consequence bookkeeping: a flag a scene tests (requiresFlag) or a
        // variant swaps on (variantIf.flag) must be planted somewhere.
        if (c.setFlag) setFlags.add(c.setFlag);
        if (Array.isArray(c.flags)) {
          for (const f of c.flags) {
            if (typeof f !== 'string' || !f) push(`${cAt}: flags[] entries must be non-empty strings`);
            else setFlags.add(f);
          }
        }
        if (c.requiresFlag) requiredFlags.push({ flag: c.requiresFlag, at: cAt });
      });
    });
  });

  for (const r of requiredFlags) {
    if (!setFlags.has(r.flag)) push(`${r.at}: requires flag "${r.flag}" which is never set`);
  }

  // Routing: every chapter target resolves and is reachable from chapter 0.
  const seen = new Set();
  const stack = [0];
  seen.add(0);
  while (stack.length) {
    const ci = stack.pop();
    const ch = chapters[ci];
    if (!ch) continue;
    for (const scene of ch.scenes || []) {
      for (const c of scene.choices || []) {
        if (typeof c.next === 'number' && !seen.has(c.next)) {
          if (c.next >= 0 && c.next < chapters.length) { seen.add(c.next); stack.push(c.next); }
        }
      }
    }
  }
  const unreachable = chapters.map((_, i) => i).filter((i) => !seen.has(i));
  if (unreachable.length) {
    push(`Unreachable chapters from 0: ${unreachable.join(', ')}`);
  }
}

// Verse integrity: base verse set exists in the WEB registry output.
const missingBase = [];
for (const r of effectiveVerse) if (!verses.has(r)) missingBase.push(r);
if (missingBase.length) {
  push(`Chapter theme verses not in verses.json: ${[...new Set(missingBase)].join(', ')}`);
}

// Canon provenance: verify vendored scripture against recorded checksums so a
// bad bulk refetch or hand edit cannot silently alter God's word. Regenerate
// deliberately with `node scripts/update-provenance.mjs`.
{
  const { createHash } = await import('node:crypto');
  try {
    const meta = JSON.parse(readFileSync(join(ROOT, 'content', 'provenance.json'), 'utf8'));
    if (meta.canonical && meta.canonical.translation !== 'WEB') {
      push(`provenance: canonical translation must be WEB, found '${meta.canonical.translation}'`);
    }
    for (const [rel, expect] of Object.entries(meta.files || {})) {
      // Normalise line endings before hashing: git checks out LF on CI and CRLF
      // on Windows, so a raw byte hash would differ per platform for identical
      // content.
      const raw = readFileSync(join(ROOT, rel)).toString('utf8').replace(/\r\n/g, '\n');
      const got = createHash('sha256').update(raw).digest('hex');
      if (got !== expect.sha256) {
        push(`provenance: ${rel} checksum mismatch (expected ${String(expect.sha256).slice(0, 12)}…, got ${got.slice(0, 12)}…). Run scripts/update-provenance.mjs if intentional.`);
      }
      if (typeof expect.bytes === 'number') {
        const bytes = Buffer.byteLength(raw, 'utf8');
        if (bytes !== expect.bytes) {
          push(`provenance: ${rel} size mismatch (expected ${expect.bytes}, got ${bytes})`);
        }
      }
    }
  } catch (e) {
    warn(`provenance check skipped (${(e && e.message) || e})`);
  }
}

console.log(`lint: ${chapters.length} chapters, ${verses.size} verses loaded`);
if (warnings.length) console.log(`  warnings (${warnings.length}):\n  - ${warnings.join('\n  - ')}`);
if (errors.length) {
  console.log(`  FAIL (${errors.length}):\n  - ${errors.join('\n  - ')}`);
  process.exit(1);
}
console.log('  PASS');