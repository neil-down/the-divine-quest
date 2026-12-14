import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(repo, 'dist/index.html'), 'utf-8');
const bundleJs = fs.readFileSync(path.join(repo, 'dist/bundle.js'), 'utf-8');
const testHtml = html.replace('<script src="bundle.js"></script>', '');

const dom = new JSDOM(testHtml, {
  runScripts: 'dangerously',
  url: 'http://localhost',
  pretendToBeVisual: true,
  beforeParse(window) {
    window.__TDQ_HERMETIC = true;
    window.console = new Proxy(window.console, {
      get(target, prop) {
        const orig = target[prop];
        if (typeof orig === 'function') {
          return (...args) => {
            try { orig.apply(target, args); } catch (e) {}
            const msg = args.map(a => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ');
            if (prop === 'error' || prop === 'warn') (window._errors = window._errors || []).push(msg);
          };
        }
        return orig;
      },
    });
  },
});

const win = dom.window;
const doc = win.document;
win.confirm = () => false;
win.alert = () => {};
const scriptEl = doc.createElement('script');
scriptEl.textContent = bundleJs;
doc.body.appendChild(scriptEl);

const wait = (ms) => new Promise(r => setTimeout(r, ms));
const results = {};
const check = (name, cond, extra) => {
  results[name] = !!cond;
  if (!cond) results[name + '_detail'] = extra;
};

for (let i = 0; i < 40 && !(win.game && win.progressionSystem && win.battleEncounters); i++) {
  await wait(200);
}
await wait(200);
const g = win.game;
const ps = win.progressionSystem;
const bs = win.battleEncounters && win.battleEncounters.battleSystem;

check('boot', g && ps && bs);
if (g && ps && bs) {
  check('defaultMax', g.maxHP() === 100 && g.maxMP() === 50, [g.maxHP(), g.maxMP()]);

  win.questPerks.maxHpBonus = 20;
  win.questPerks.maxMpBonus = 15;
  check('perkMax', g.maxHP() === 120 && g.maxMP() === 65, [g.maxHP(), g.maxMP()]);
  win.questPerks.maxHpBonus = 0;
  win.questPerks.maxMpBonus = 0;

  ps.skillPoints = 10;
  ps.spentPoints = 0;
  ps.unlocks.skills = [];
  ps.skillTree.faith.skills.forEach(s => { s.unlocked = false; });
  ps.purchaseSkill('faith', 'prayer');
  check('prayerBought', ps.skillPoints === 9 && ps.skillTree.faith.skills.find(s => s.id === 'prayer').unlocked,
    [ps.skillPoints]);
  ps.purchaseSkill('faith', 'word_of_rebuke');
  check('rebukeBought', ps.skillPoints === 6 && ps.hasBattleSkill('rebuke'), [ps.skillPoints, ps.unlocks.skills]);
  check('rebukeCost', ps.spentPoints === 4, ps.spentPoints);

  g.saveGame();
  ps.skillPoints = 0;
  ps.spentPoints = 0;
  ps.unlocks.skills = [];
  ps.skillTree.faith.skills.forEach(s => { s.unlocked = false; });
  check('skillsCleared', !ps.hasBattleSkill('rebuke'));
  g.loadGame();
  check('skillsRestored', ps.skillPoints === 6 && ps.hasBattleSkill('rebuke') && ps.spentPoints === 4,
    [ps.skillPoints, ps.spentPoints, ps.unlocks.skills]);

  const legacy = JSON.parse(win.localStorage.getItem('divineQuestSave'));
  delete legacy.meta.skillPoints;
  delete legacy.meta.spentPoints;
  delete legacy.meta.questPerks;
  legacy.meta.playerLevel = 6;
  win.localStorage.setItem('divineQuestSave', JSON.stringify(legacy));
  ps.skillPoints = 0;
  ps.spentPoints = 0;
  g.loadGame();
  check('legacySaveMigrates', ps.spentPoints === 4 && ps.skillPoints === 1,
    [ps.skillPoints, ps.spentPoints]);

  ps.respecSkills();
  if (doc.getElementById('skill-tree-overlay')) ps.closeSkillTree();
  check('respecRefunds', ps.skillPoints === 5 && ps.spentPoints === 0 && !ps.hasBattleSkill('rebuke'),
    [ps.skillPoints, ps.spentPoints]);

  g.flags.delete('took_up_the_spear');
  g.loadChapter(2, 0);
  const noFlag = doc.querySelectorAll('#choices-container button').length;
  g.flags.add('took_up_the_spear');
  g.loadChapter(2, 0);
  const withFlag = doc.querySelectorAll('#choices-container button').length;
  check('requiresFlag', noFlag === 3 && withFlag === 4, [noFlag, withFlag]);
  g.flags.add('spear_on_the_table');
  g.loadChapter(2, 0);
  const afterTaken = doc.querySelectorAll('#choices-container button').length;
  g.flags.delete('spear_on_the_table');
  check('gatedGoneAfterTaken', afterTaken === 3, afterTaken);

  g.flags.delete('named_from_ledger');
  g.loadChapter(4, 0);
  const plainText = doc.getElementById('story-text').textContent.includes('cut into the lintel');
  g.flags.add('named_from_ledger');
  g.loadChapter(4, 0);
  const variedText = doc.getElementById('story-text').textContent.includes('cut into the lintel');
  check('variantIf', !plainText && variedText, [plainText, variedText]);

  g.flags.delete('carried_the_ledger');
  g.loadChapter(21, 0);
  const noEcho = doc.querySelectorAll('#story-text .tdq-echo').length;
  g.flags.add('carried_the_ledger');
  g.loadChapter(21, 0);
  const withEcho = doc.querySelectorAll('#story-text .tdq-echo').length;
  g.flags.delete('carried_the_ledger');
  check('echoes', noEcho === 0 && withEcho === 1, [noEcho, withEcho]);

  win.questPerks.maxHpBonus = 20;
  g.playerHP = 120;
  g.playerMP = 50;
  bs.startBattle('doubt');
  check('battleMax', bs.playerMaxHP === 120 && bs.playerHP === 120, [bs.playerMaxHP, bs.playerHP]);
  check('lockedSkill', bs._skillUnlocked('insight') === false);
  bs.enemyAtkDownTurns = 2;
  bs._insightTurns = 1;
  bs.updatePlayerStats();
  const buffText = (doc.getElementById('tdq-buff-line') || {}).textContent || '';
  check('buffLine', buffText.includes('Rebuke 2') && buffText.includes('Insight 1'), buffText);
  bs.endBattle();
  win.questPerks.maxHpBonus = 0;

  ps.skillPoints = 5;
  ps.showSkillTree();
  const treeEl = doc.getElementById('skill-tree-overlay');
  const treeOk = !!doc.querySelector('#skill-tree-overlay .tdq-ledger') &&
    doc.querySelectorAll('#skill-tree-overlay .tdq-skill').length > 0;
  const dialogOk = !!treeEl && treeEl.getAttribute('role') === 'dialog';
  doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape' }));
  const escOk = !doc.getElementById('skill-tree-overlay');
  if (doc.getElementById('skill-tree-overlay')) ps.closeSkillTree();
  ps.showShop();
  const shopOk = !!doc.querySelector('#shop-overlay .tdq-ledger') &&
    doc.querySelectorAll('#shop-overlay .tdq-perk').length > 0;
  const shopEl = doc.getElementById('shop-overlay');
  if (shopEl) shopEl.remove();
  check('ledgerUI', treeOk && shopOk && dialogOk && escOk, [treeOk, shopOk, dialogOk, escOk]);
}

const failed = Object.keys(results).filter(k => !results[k] && !k.endsWith('_detail'));
console.log(JSON.stringify({ failed, results, errors: win._errors || [] }, null, 2));
process.exit(failed.length || (win._errors || []).length ? 1 : 0);
