// audit-gift-gates.mjs — proves every GIFT_GATE in world-map.js is
// satisfiable on every playthrough path (no softlock by gift key).
//
// Model (mirrors game.js routing exactly):
//   - chapters come from content/bundled-content.js (the real pack).
//   - a chapter edge u->v exists when some choice in u has numeric `next`
//     and no numeric `nextScene` (game.js:1068-1082 checks nextScene first).
//   - R = chapters reachable from 0 WITHOUT entering any gated chapter
//     (conservative: other gates assumed shut while auditing one).
//   - levers for a gate gift: choice.gift on any chapter in R (choices are
//     replayable — re-entering a completed chapter re-renders them), or
//     THEME_GIFT of any chapter in R (completing the trial grants it).
//   - PASS requires (1) some predecessor u in R with edge u->gate, and
//     (2) at least one lever. Conservative on purpose: a false FAIL drops a
//     gate from the table; a false PASS would ship a softlock — the R
//     exclusion plus predecessor requirement keeps the error direction safe.
//
// Exit 1 if any gate fails. Run: node scripts/audit-gift-gates.mjs

import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// --- GIFT_GATE / THEME_GIFT straight from the shipped source (single truth)
const src = readFileSync(join(ROOT, 'world-map.js'), 'utf8');
function extractLiteral(name) {
  const m = src.match(new RegExp(`const ${name} = (\\{[\\s\\S]*?\\});`));
  if (!m) throw new Error(`Could not extract ${name} from world-map.js`);
  // eslint-disable-next-line no-new-func
  return new Function(`return (${m[1]})`)();
}
const GIFT_GATE = extractLiteral('GIFT_GATE');
const THEME_GIFT = extractLiteral('THEME_GIFT');

// --- the real chapter pack
const bundle = readFileSync(join(ROOT, 'content', 'bundled-content.js'), 'utf8');
const bm = bundle.match(/window\.__TDQ_CONTENT = ([\s\S]+);\s*$/);
if (!bm) throw new Error('content/bundled-content.js: payload not found');
const chapters = JSON.parse(bm[1]).packs.chapters.chapters;

// --- edges + gift levers from content
const edges = new Map(); // u -> Set(v)
const choiceGifts = new Map(); // u -> Set(gift)
const unmappedThemes = new Set();
for (let u = 0; u < chapters.length; u++) {
  const ch = chapters[u];
  if (!THEME_GIFT[ch.theme]) unmappedThemes.add(ch.theme || `(chapter ${u}: no theme)`);
  edges.set(u, new Set());
  choiceGifts.set(u, new Set());
  for (const scene of ch.scenes || []) {
    for (const c of scene.choices || []) {
      if (c.gift) choiceGifts.get(u).add(c.gift);
      if (c.special === 'ending') continue;
      if (typeof c.nextScene === 'number') continue; // scene-internal first
      if (typeof c.next === 'number') edges.get(u).add(c.next);
    }
  }
}

const gated = new Set(Object.keys(GIFT_GATE).map(Number));
if (gated.has(0)) {
  console.error('FAIL: chapter 0 must not be gift-gated (it is the only entry).');
  process.exit(1);
}

// Fixpoint: R starts with gated chapters shut. A gate whose road + lever are
// satisfied in the current R is proven enterable, joins R, and may unlock the
// next gate's road. Lever checks always EXCLUDE the gate's own chapter (no
// self-referential keys), so a proof never leans on the thing it proves.
function reachable(extra) {
  const R = new Set([0]);
  const queue = [0];
  while (queue.length) {
    const u = queue.shift();
    for (const v of edges.get(u) || []) {
      if (R.has(v)) continue;
      if (gated.has(v) && !extra.has(v)) continue;
      R.add(v);
      queue.push(v);
    }
  }
  return R;
}

const proven = new Set();
let changed = true;
while (changed) {
  changed = false;
  const R = reachable(proven);
  for (const i of gated) {
    if (proven.has(i)) continue;
    let hasPred = false;
    for (const u of R) if ((edges.get(u) || new Set()).has(i)) { hasPred = true; break; }
    if (!hasPred) continue;
    const gift = GIFT_GATE[i].gift;
    let lever = false;
    for (const u of R) {
      if (u === i) continue;
      if (choiceGifts.get(u).has(gift) || THEME_GIFT[chapters[u].theme] === gift) { lever = true; break; }
    }
    if (lever) { proven.add(i); changed = true; }
  }
}

const R = reachable(proven);

let failed = 0;
const rows = [];
for (const i of Object.keys(GIFT_GATE).map(Number).sort((a, b) => a - b)) {
  const { gift } = GIFT_GATE[i];
  const preds = [];
  for (const u of R) if ((edges.get(u) || new Set()).has(i)) preds.push(u);
  const levers = [];
  for (const u of R) {
    if (u === i) continue;
    if (choiceGifts.get(u).has(gift)) levers.push(`choice gift in ch${u}`);
    const t = THEME_GIFT[chapters[u].theme];
    if (t === gift) levers.push(`cleanse of ch${u} (${chapters[u].theme})`);
  }
  const ok = proven.has(i) && preds.length > 0 && levers.length > 0;
  if (!ok) failed++;
  rows.push({
    chapter: i,
    title: chapters[i] ? chapters[i].title : '?',
    gift,
    preds: preds.length ? preds.join(',') : '-',
    lever: levers.length ? levers[0] : '-',
    verdict: ok ? 'PASS' : 'FAIL'
  });
}

console.log('Gift-gate softlock audit — R covers ' + R.size + '/' + chapters.length + ' chapters');
for (const r of rows) {
  console.log(
    (r.verdict === 'PASS' ? '  PASS ' : '> FAIL ') +
    'ch' + String(r.chapter).padStart(2) + ' ' + String(r.title).slice(0, 36).padEnd(38) +
    'needs ' + r.gift.padEnd(10) +
    'road via ' + String(r.preds).padEnd(8) +
    'lever: ' + r.lever
  );
}
if (unmappedThemes.size) {
  console.log('note: themes with no THEME_GIFT mapping (no cleanse lever): ' + [...unmappedThemes].join(', '));
}
if (failed) {
  console.error(failed + ' gate(s) cannot be satisfied on every path — drop or re-key them.');
  process.exit(1);
}
console.log('All ' + rows.length + ' gates satisfiable on every path.');
