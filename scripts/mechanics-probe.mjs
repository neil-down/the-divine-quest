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

  win.questPerks.maxHpBonus = 20;
  g.playerHP = 120;
  g.playerMP = 50;
  bs.startBattle('doubt');
  check('battleMax', bs.playerMaxHP === 120 && bs.playerHP === 120, [bs.playerMaxHP, bs.playerHP]);
  check('lockedSkill', bs._skillUnlocked('insight') === false);
  bs.endBattle();
  win.questPerks.maxHpBonus = 0;

  ps.skillPoints = 5;
  ps.showSkillTree();
  const treeOk = !!doc.querySelector('#skill-tree-overlay .tdq-ledger') &&
    doc.querySelectorAll('#skill-tree-overlay .tdq-skill').length > 0;
  ps.closeSkillTree();
  ps.showShop();
  const shopOk = !!doc.querySelector('#shop-overlay .tdq-ledger') &&
    doc.querySelectorAll('#shop-overlay .tdq-perk').length > 0;
  doc.getElementById('shop-overlay').remove();
  check('ledgerUI', treeOk && shopOk, [treeOk, shopOk]);
}

const failed = Object.keys(results).filter(k => !results[k] && !k.endsWith('_detail'));
console.log(JSON.stringify({ failed, results, errors: win._errors || [] }, null, 2));
process.exit(failed.length || (win._errors || []).length ? 1 : 0);
