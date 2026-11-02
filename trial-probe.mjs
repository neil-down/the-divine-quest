import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// End-to-end probe of the world loop: story choice -> chapter transition ->
// trial intro beat -> placed battle -> verse gate -> cleansing card -> map.
// Permanent gate: npm run trial:smoke.

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const html = fs.readFileSync(path.join(__dirname, 'dist/index.html'), 'utf-8');
const bundleJs = fs.readFileSync(path.join(__dirname, 'dist/bundle.js'), 'utf-8');
const testHtml = html.replace('<script src="bundle.js"></script>', '');

const dom = new JSDOM(testHtml, {
  runScripts: 'dangerously',
  url: 'http://localhost',
  pretendToBeVisual: true,
  beforeParse(window) {
    window._probeErrors = [];
    window.__TDQ_HERMETIC = true;
  },
});
const win = dom.window;
const doc = win.document;
win.addEventListener('error', (e) => win._probeErrors.push('uncaught: ' + e.message));
win.confirm = () => false;
win.alert = () => {};

const scriptEl = doc.createElement('script');
scriptEl.textContent = bundleJs;
doc.body.appendChild(scriptEl);

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const results = {};
const check = (name, ok, detail) => {
  results[name] = !!ok;
  if (!ok) console.log('FAIL ' + name + (detail ? ' — ' + detail : ''));
};

await wait(4000); // battle init (2s) + puzzle init (3s)

// Baseline
check('worldWired', !!(win.worldMap && win.trials), 'world layer missing');
check('noAutoOpenUnderJsdom', !doc.getElementById('world-map'), 'map auto-opened under jsdom');

const g = win.game;
check('worldState', g && g.world && g.world.unlocked.has(0) && g.playerHP === 100, 'fresh world state');

// 0. BG3-style stat checks (deterministic stat vs DC — no roll). ch0 scene0
//    choice 0 carries a wisdom DC10 check. Pass/fail refine effects + set a
//    flag; the base choice keeps its forward routing so a fail still advances.
{
  g.blessedCount = 0; // isolate from the blessed/dilemma slot cadence
  g.goToChapter(0, 0);
  await wait(150);
  const badge = doc.querySelector('.tdq-stat-check');
  check('statCheckBadge', !!(badge && /DC 10/.test(badge.textContent)),
    'badge=' + (badge && badge.textContent));

  // PASS: wisdom above the DC.
  g.playerStats.wisdom = 50;
  g.blessedCount = 0;
  g.makeChoice(0);
  await wait(50);
  const passed = g.lastStatCheck;
  check('statCheckPass', passed && passed.passed === true && passed.dc === 10,
    JSON.stringify(passed));
  check('statCheckPassFlag', g.flags.has('chk_wis_ch0_pass'), 'pass flag missing');
  await wait(1200); // let effects + scene advance settle

  // FAIL: wisdom at 0 (below the DC), reload the scene first.
  g.goToChapter(0, 0);
  await wait(150);
  g.playerStats.wisdom = 0;
  g.blessedCount = 0;
  g.makeChoice(0);
  await wait(50);
  const failed = g.lastStatCheck;
  check('statCheckFail', failed && failed.passed === false, JSON.stringify(failed));
  check('statCheckFailFlag', g.flags.has('chk_wis_ch0_fail'), 'fail flag missing');
  await wait(1200); // effects + scene advance are async (~300ms + 500ms)
  // Fail-open: a failed check still advances the scene (never strands).
  check('statCheckFailAdvances', !(g.currentChapter === 0 && g.currentScene === 0),
    'stuck at ch' + g.currentChapter + ' s' + g.currentScene);

  g.blessedCount = 0; // hand a clean cadence to the chapter-transition test
  g.goToChapter(0, 4);
  await wait(150);
}

// 1. Play a story choice that transitions chapters (ch0 scene 4 -> ch1)
g.goToChapter(0, 4);
await wait(100);
g.makeChoice(0); // "Take the gold road" -> next: 1
await wait(1200); // 300ms effects + 500ms advance

// 2. Trial intro beat: narrative card first, battle on "Stand firm"
const bs = win.battleEncounters && win.battleEncounters.battleSystem;
check('trialPending', !!(g.world && g.world.pending && g.world.pending.to === 1), 'no pending trial');
const introEl = doc.getElementById('trial-intro');
check('trialIntroShown', !!introEl, 'trial intro card missing');
if (introEl) {
  const goBtn = introEl.querySelector('.tdq-trial-go');
  check('trialIntroButton', !!goBtn, 'intro button missing');
  if (goBtn) goBtn.click();
}
await wait(400);
check('battleOverlay', !!doc.getElementById('battle-overlay'), 'battle did not open');
check('placedEnemy', bs && bs.currentEnemy && bs.currentEnemy.type === 'doubt',
  'enemy=' + (bs && bs.currentEnemy && bs.currentEnemy.type));
check('trialFlag', !!(bs && bs._trialBattle), 'battle not marked as trial');
check('hpCarried', bs && bs.playerHP === 100, 'hp not carried into battle');

// 3. Win the fight
if (bs && doc.getElementById('battle-overlay')) {
  bs.currentEnemy.hp = 0;
  bs.victory();
}
await wait(3700); // endBattle (3s) + gate delay (500ms)

// 4. Verse gate must be open
const pOverlay = doc.getElementById('puzzle-overlay');
check('verseGateOpen', !!pOverlay, 'puzzle overlay missing');
check('gateFlag', win.trials._gate === true, '_gate not set');
check('battleGone', !doc.getElementById('battle-overlay'), 'battle overlay still present');

// 5. The gate must be a real Scripture question (verse-gate), and a wrong
// answer must NOT break the seal — only the true text does.
const ps = win.puzzleSystem;
const gp = ps && ps.currentPuzzle;
check('gateIsScripture', !!(gp && gp.type === 'verse-gate'), 'gate type=' + (gp && gp.type));
check('gateQuestion', !!(gp && gp.prompt && Array.isArray(gp.options) && gp.options.length === 4),
  'prompt=' + !!(gp && gp.prompt) + ' options=' + (gp && gp.options && gp.options.length));
if (gp && gp.options && gp.options.length === 4) {
  const wrongI = gp.options.findIndex((o) => !o.correct);
  const rightI = gp.options.findIndex((o) => o.correct);
  check('gateHasOneRight', wrongI !== -1 && rightI !== -1, 'wrong=' + wrongI + ' right=' + rightI);
  ps.submitAnswer(wrongI);
  await wait(150);
  check('wrongRejected', !!(ps.currentPuzzle && ps.currentPuzzle.id === gp.id), 'wrong answer solved the gate');
  ps.submitAnswer(rightI);
  await wait(300);
} else {
  check('puzzleResolved', false, 'no gate puzzle to answer');
}
const cleansedCard = doc.querySelector('.tdq-cleansed');
check('cleansingCard', !!cleansedCard, 'cleansing card missing');
if (cleansedCard) {
  const continueBtn = cleansedCard.querySelector('.tdq-cleansed-go');
  check('cleansingButton', !!continueBtn, 'cleansing button missing');
  // Stars: the probe missed the gate once (wrong-then-right), so the card
  // must show 2/3 with the Wise miss named.
  const starRow = cleansedCard.querySelector('.tdq-cleansed-stars');
  check('starRowShown', !!(starRow && starRow.textContent.includes('2/3')), 'star row=' + (starRow && starRow.textContent));
  check('starMissedWise', cleansedCard.textContent.includes('Wise'), 'missed-line missing');
  // Deeper Witness: the cleansed card offers the optional one-attempt gate.
  check('witnessBtnOnCard', !!cleansedCard.querySelector('.tdq-cleansed-witness'), 'witness button missing on card');
  if (continueBtn) continueBtn.click();
  await wait(300);
}

// 6. Cleansed state: unlock, heal, map open, save written
check('cleansed', g.world.completed.has(0) && g.world.unlocked.has(1), 'no cleanse/unlock');
check('starsEarned', g.world.stars && g.world.stars[0] === 2, 'stars=' + JSON.stringify(g.world.stars));
check('objectiveMoved', g.world.objective === 1, 'objective=' + g.world.objective);
check('restored', g.playerHP === 100 && g.playerMP === 50, 'hp=' + g.playerHP + ' mp=' + g.playerMP);
check('mapOpen', !!doc.getElementById('world-map') && !doc.getElementById('world-map').classList.contains('hidden'), 'map not open');
check('gateClosed', win.trials._gate === false, 'gate still open');
let saved = null;
try { saved = JSON.parse(win.localStorage.getItem('divineQuestSave')); } catch (e) {}
check('saved', !!(saved && saved.world && (saved.world.completed || []).includes(0) &&
  saved.world.stars && saved.world.stars[0] === 2), 'save missing world state/stars');

// 7. Map renders the node list with statuses
const mapEl = doc.getElementById('world-map');
if (mapEl) {
  const nodes = mapEl.querySelectorAll('.tdq-map-node');
  check('mapNodes', nodes.length >= 2, 'nodes=' + nodes.length);
  const done = mapEl.querySelector('.tdq-map-node.done');
  const open = mapEl.querySelector('.tdq-map-node.open');
  check('mapStatuses', !!done && !!open, 'done=' + !!done + ' open=' + !!open);
  const starSpan = mapEl.querySelector('.tdq-map-node.done .node-stars');
  check('nodeStarsShown', !!(starSpan && starSpan.textContent.includes('⭐⭐☆')),
    'node stars=' + (starSpan && starSpan.textContent));
  check('witnessBtnOnNode', !!mapEl.querySelector('.tdq-map-node.done .node-witness-btn'),
    'witness button missing on cleansed node');
}

// 7b. Deeper Witness: fail once (cleanse intact), then succeed from the map.
if (mapEl && ps) {
  const faithBefore = g.playerStats.faith;
  const wisdomBefore = g.playerStats.wisdom;
  const graceBefore = win.progressionSystem ? win.progressionSystem.gracePoints : null;

  const wBtn = mapEl.querySelector('.tdq-map-node.done .node-witness-btn');
  if (wBtn) wBtn.click();
  await wait(200);
  const wOv = doc.getElementById('puzzle-overlay');
  check('witnessGateOpen', !!wOv && /Deeper Witness/.test(wOv.textContent), 'witness gate did not open');
  const wPuzzle = ps.currentPuzzle;
  check('witnessFlag', !!(wPuzzle && wPuzzle.witness === true), 'witness flag missing');
  check('witnessNoHint', !(wOv && wOv.querySelector('button[onclick*="getHint"]')), 'hint button visible on witness');
  if (wPuzzle && wPuzzle.options && wPuzzle.options.length === 4) {
    const wWrong = wPuzzle.options.findIndex((o) => !o.correct);
    ps.submitAnswer(wWrong);
    await wait(200);
    const failCard = doc.getElementById('puzzle-overlay');
    check('witnessFailCard', !!(failCard && /Witness Falters/.test(failCard.textContent)), 'fail card missing');
    check('witnessCleanseIntact', g.world.completed.has(0), 'cleanse lost on witness fail');
    check('witnessNotMarked', !(g.world.witness && g.world.witness[0]), 'witness marked on fail');
    const ret = failCard && failCard.querySelector('button[onclick*="closePuzzle"]');
    if (ret) ret.click();
    await wait(200);
    const mapAgain = doc.getElementById('world-map');
    check('mapReopenedAfterFail', !!(mapAgain && !mapAgain.classList.contains('hidden')), 'map not reopened');
    check('witnessBtnStillOnNode', !!(mapAgain && mapAgain.querySelector('.tdq-map-node.done .node-witness-btn')),
      'witness button lost after fail');

    // Retry from the map and answer true.
    const wBtn2 = mapAgain && mapAgain.querySelector('.tdq-map-node.done .node-witness-btn');
    if (wBtn2) wBtn2.click();
    await wait(200);
    const wPuzzle2 = ps.currentPuzzle;
    check('witnessReopened', !!(wPuzzle2 && wPuzzle2.witness === true), 'witness did not reopen');
    if (wPuzzle2 && wPuzzle2.options) {
      const wRight = wPuzzle2.options.findIndex((o) => o.correct);
      ps.submitAnswer(wRight);
      await wait(200);
      const okCard = doc.getElementById('puzzle-overlay');
      check('witnessSuccessCard', !!(okCard && /Deeper Witness/.test(okCard.textContent)), 'success card missing');
      check('witnessRewards', g.playerStats.faith === faithBefore + 6 && g.playerStats.wisdom === wisdomBefore + 4,
        'faith=' + g.playerStats.faith + ' wisdom=' + g.playerStats.wisdom);
      if (graceBefore !== null && win.progressionSystem) {
        check('witnessGrace', win.progressionSystem.gracePoints >= graceBefore + 3,
          'grace=' + win.progressionSystem.gracePoints + ' before=' + graceBefore);
      }
      check('witnessMarked', !!(g.world.witness && g.world.witness[0]), 'witness not marked done');
      const ret2 = okCard && okCard.querySelector('button[onclick*="closePuzzle"]');
      if (ret2) ret2.click();
      await wait(200);
      const mapEnd = doc.getElementById('world-map');
      check('nodeWitnessGlyph', !!(mapEnd && mapEnd.querySelector('.tdq-map-node.done .node-witness')),
        'witness glyph missing on node');
      check('witnessBtnGone', !(mapEnd && mapEnd.querySelector('.tdq-map-node.done .node-witness-btn')),
        'witness button still present after done');
      let saved2 = null;
      try { saved2 = JSON.parse(win.localStorage.getItem('divineQuestSave')); } catch (e) {}
      check('savedWitness', !!(saved2 && saved2.world && saved2.world.witness && saved2.world.witness[0]),
        'save missing witness');
    }
  }
}

// 7c. Hidden reliquary: sealed until its key-gift is grown, then opens for grace.
{
  const mapNow = doc.getElementById('world-map');
  const relBtn = mapNow && mapNow.querySelector('.tdq-map-node.done .node-reliquary-btn');
  check('reliquaryBtnShown', !!relBtn, 'reliquary button missing on cleansed node');
  const graceR = win.progressionSystem ? win.progressionSystem.gracePoints : null;
  const wisdomBefore = g.playerStats.wisdom;
  // ch0's cache answers to Knowledge — sealed until it is grown.
  const lockedBefore = !!(relBtn && relBtn.classList.contains('locked'));
  if (relBtn && lockedBefore) {
    relBtn.click();
    await wait(150);
    check('reliquarySealed', !(g.world.reliquaries && g.world.reliquaries[0]), 'sealed reliquary opened');
  }
  try { win.GiftSystem.gift('knowledge', 1); win.GiftSystem.refresh(); } catch (e) {}
  win.worldMap.render();
  await wait(100);
  const relBtn2 = doc.querySelector('#world-map .tdq-map-node.done .node-reliquary-btn');
  check('reliquaryUnlocked', !!(relBtn2 && !relBtn2.classList.contains('locked')), 'reliquary still locked after gift');
  if (relBtn2) {
    relBtn2.click();
    await wait(200);
    const relOv = doc.getElementById('tdq-reliquary-overlay');
    check('reliquaryCard', !!relOv, 'reliquary card did not open');
    check('reliquaryMarked', !!(g.world.reliquaries && g.world.reliquaries[0]), 'reliquary not marked');
    check('reliquaryRewards', g.playerStats.wisdom === wisdomBefore + 2 &&
      (graceR === null || !win.progressionSystem || win.progressionSystem.gracePoints >= graceR + 8),
      'wisdom=' + g.playerStats.wisdom + ' grace=' + (win.progressionSystem && win.progressionSystem.gracePoints));
    const relGo = relOv && relOv.querySelector('.tdq-reliquary-go');
    if (relGo) relGo.click();
    await wait(200);
    const mapAfter = doc.getElementById('world-map');
    check('reliquaryGlyph', !!(mapAfter && mapAfter.querySelector('.tdq-map-node.done .node-reliquary')),
      'reliquary glyph missing after open');
    check('reliquaryBtnGone', !(mapAfter && mapAfter.querySelector('.tdq-map-node.done .node-reliquary-btn')),
      'reliquary button still present after open');
    let saved3 = null;
    try { saved3 = JSON.parse(win.localStorage.getItem('divineQuestSave')); } catch (e) {}
    check('savedReliquary', !!(saved3 && saved3.world && saved3.world.reliquaries && saved3.world.reliquaries[0]),
      'save missing reliquary');
  }
}

// 7d. Rest shrines + lookout towers.
{
  const mapR = doc.getElementById('world-map');
  // Rest: a cleansed place restores vitality and favor.
  g.playerHP = 40; g.playerMP = 10;
  win.worldMap.updateVitals();
  const restBtn = mapR && mapR.querySelector('.tdq-map-node.done .node-rest-btn');
  check('restBtnShown', !!restBtn, 'rest button missing on cleansed node');
  if (restBtn) {
    restBtn.click();
    await wait(120);
    check('restHeals', g.playerHP === 100 && g.playerMP === 50, 'hp=' + g.playerHP + ' mp=' + g.playerMP);
  }
  // Lookout: a revealed range shows the tower marker and the road ahead.
  const revealBefore = win.worldMap ? (g.world.reveal || 0) : 0;
  g.world.reveal = 12; // ch4's lookout range
  win.worldMap.render();
  await wait(120);
  const lookoutNode = doc.querySelector('#world-map .tdq-map-node[data-node-i="4"]');
  check('lookoutShown', !!lookoutNode, 'lookout chapter not revealed');
  check('lookoutMarker', !!(lookoutNode && lookoutNode.querySelector('.node-lookout')), 'lookout marker missing');
  check('lookoutBadge', !!(lookoutNode && /Lookout/.test(lookoutNode.textContent)), 'lookout badge missing');
  const farNode = doc.querySelector('#world-map .tdq-map-node[data-node-i="10"]');
  check('lookoutRevealsAhead', !!farNode, 'far chapter not revealed by lookout');
}

// 8. Enter next location from the map -> travel veil -> story at ch1 scene 0
if (mapEl) {
  const target = mapEl.querySelector('.tdq-map-node.open');
  if (target) target.click();
  await wait(2100); // travel veil (~1.6s) then story render
  check('enteredNext', g.currentChapter === 1 && g.currentScene === 0, 'at ch' + g.currentChapter + ' s' + g.currentScene);
  const storyH2 = doc.querySelector('#story-container h2');
  check('storyRendered', !!(storyH2 && storyH2.textContent.trim().length), 'story heading empty');
}

const errs = win._probeErrors || [];
check('noRuntimeErrors', errs.length === 0, errs.join('; '));

const failed = Object.entries(results).filter(([, ok]) => !ok);
console.log(JSON.stringify({ results, failed: failed.map(([k]) => k), total: Object.keys(results).length }, null, 2));
dom.window.close();
process.exit(failed.length ? 1 : 0);
