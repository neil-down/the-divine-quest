import { createServer } from 'http';
import { readFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(__dirname, '..', 'dist');
const OUT = process.env.QA_OUT || 'C:/Users/Dell/AppData/Local/Temp/opencode/tdq-qa';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff': 'font/woff', '.woff2': 'font/woff2' };

const server = createServer(async (req, res) => {
  let urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (urlPath === '/') urlPath = '/index.html';
  const file = path.join(DIST, urlPath);
  if (!file.startsWith(DIST) || !existsSync(file)) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  res.end(await readFile(file));
});

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 18742;
await mkdir(OUT, { recursive: true });
await new Promise((r) => server.listen(port, r));
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
page.on('dialog', (d) => d.dismiss());

await page.goto('http://localhost:' + port, { waitUntil: 'load' });
await page.waitForFunction(() => window.game && window.inventory, null, { timeout: 20000 });
await wait(1200);

const checks = [];
const check = (name, value) => { checks.push({ name, value }); console.log(name + ': ' + JSON.stringify(value)); };

check('catalog', await page.evaluate(() => Object.keys(window.inventory.catalog).length));
check('initial', await page.evaluate(() => ({ owned: window.inventory.serialize().owned, equipped: window.inventory.serialize().equipped })));

check('grant-equip-mods', await page.evaluate(() => {
  const inv = window.inventory;
  inv.reset();
  inv.grant('scroll'); inv.grant('book'); inv.grant('crown');
  const before = inv.mods();
  const third = inv.equip('crown');
  return { mods: before, equipped: inv.serialize().equipped, thirdRejected: third === false };
}));

check('choice-flag-drop', await page.evaluate(() => {
  const inv = window.inventory;
  inv.reset();
  inv.fromFlag('carried_the_book');
  inv.fromFlag('touched_the_helmet');
  return inv.serialize().owned;
}));

check('consumable-outside-battle', await page.evaluate(() => {
  const inv = window.inventory;
  inv.reset(); inv.grant('bread', 2);
  window.game.playerHP = 55;
  const used = inv.use('bread');
  return { used, hp: window.game.playerHP, left: inv.count('bread') };
}));

check('save-load', await page.evaluate(() => {
  const inv = window.inventory;
  inv.reset(); inv.grant('lamp'); inv.grant('balm', 3);
  window.game.saveGame();
  const saved = JSON.parse(localStorage.getItem('divineQuestSave')).inventory;
  inv.reset();
  inv.restore(saved);
  return { saved, restored: inv.serialize() };
}));

check('battle-integration', await page.evaluate(() => {
  const inv = window.inventory;
  inv.reset(); inv.grant('crown'); inv.grant('stone'); inv.grant('bread', 2);
  const b = window.battleEncounters.battleSystem;
  const inBattleBefore = b.inBattle;
  if (inBattleBefore) b.endBattle();
  b.startBattle('doubt');
  const initial = {
    equipped: inv.serialize().equipped, bonus: b._relicDamageBonus,
    surgeStart: b.surge, mpStart: b.playerMP,
    items: document.querySelectorAll('.tdq-battle-item').length
  };
  b.playerHP = 40;
  inv.useInBattle('bread');
  return { initial, hpAfterItem: b.playerHP, breadLeft: inv.count('bread') };
}));

await wait(300);
await page.screenshot({ path: path.join(OUT, '15-battle-items.png') });

check('satchel-panel', await page.evaluate(() => {
  window.inventory.open();
  return {
    visible: getComputedStyle(document.getElementById('tdq-satchel-overlay')).display,
    cards: document.querySelectorAll('.tdq-item-card').length,
    slots: document.getElementById('tdq-satchel-slots').textContent
  };
}));
await wait(200);
await page.screenshot({ path: path.join(OUT, '16-satchel.png') });

check('errors', errors);
const failed = checks.filter((c) => c.value === false || (Array.isArray(c.value) && c.value.length));
console.log('ITEM_PROBE ' + (failed.length ? 'FAILED' : 'OK'));
await browser.close();
server.close();
process.exit(failed.length ? 1 : 0);
