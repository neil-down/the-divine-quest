import { createServer } from 'http';
import { readFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(__dirname, 'dist');
const OUT = process.env.QA_OUT || 'C:/Users/Dell/AppData/Local/Temp/opencode/tdq-qa';

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ico': 'image/x-icon'
};

const server = createServer(async (req, res) => {
  let urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (urlPath === '/') urlPath = '/index.html';
  const file = path.join(DIST, urlPath);
  if (!file.startsWith(DIST) || !existsSync(file)) {
    res.writeHead(404); res.end('not found'); return;
  }
  const data = await readFile(file);
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  res.end(data);
});

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 18735;
await mkdir(OUT, { recursive: true });
await new Promise((r) => server.listen(port, r));

const notes = [];
const say = (m) => { notes.push(m); console.log(m); };

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', (err) => say('PAGEERROR ' + err.message));
page.on('dialog', async (d) => { say('DIALOG ' + d.message()); await d.dismiss(); });

const shot = async (name) => {
  const file = path.join(OUT, name + '.png');
  await page.screenshot({ path: file });
  say('shot ' + name);
};

const contrastAudit = async (scopeSelectors) => page.evaluate((sels) => {
  const parse = (c) => {
    const m = (c || '').match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(',').map((x) => parseFloat(x));
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const lum = (c) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  };
  const over = (fg, bg) => ({
    r: fg.r * fg.a + bg.r * (1 - fg.a),
    g: fg.g * fg.a + bg.g * (1 - fg.a),
    b: fg.b * fg.a + bg.b * (1 - fg.a),
    a: 1
  });
  const ratio = (a, b) => {
    const l1 = lum(a), l2 = lum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };
  const effBg = (el) => {
    let cur = el;
    let stack = [];
    while (cur) {
      const c = parse(getComputedStyle(cur).backgroundColor);
      if (c && c.a > 0) {
        stack.push(c);
        if (c.a >= 0.92) break;
      }
      cur = cur.parentElement;
    }
    let bg = { r: 10, g: 12, b: 20, a: 1 };
    for (let i = stack.length - 1; i >= 0; i--) bg = over(stack[i], bg);
    return bg;
  };
  const out = [];
  for (const sel of sels) {
    const el = document.querySelector(sel);
    if (!el) { out.push({ sel, missing: true }); continue; }
    const cs = getComputedStyle(el);
    const fg = parse(cs.color);
    const bg = effBg(el);
    const flat = fg.a >= 1 ? fg : over(fg, bg);
    const r = ratio(flat, bg);
    const px = parseFloat(cs.fontSize);
    const bold = parseInt(cs.fontWeight, 10) >= 700;
    const large = px >= 24 || (bold && px >= 18.66);
    const need = large ? 3 : 4.5;
    out.push({ sel, ratio: Math.round(r * 100) / 100, need, ok: r >= need, px });
  }
  return out;
}, scopeSelectors);

try {
  await page.goto(`http://localhost:${port}/?hermetic=1`, { waitUntil: 'load' });
  await wait(7000);

  const boot = await page.evaluate(() => ({
    loader: !!document.getElementById('tdq-loader') && getComputedStyle(document.getElementById('tdq-loader')).opacity !== '0',
    story: ((document.getElementById('story-text') || {}).textContent || '').trim().length,
    choices: document.querySelectorAll('#choices-container button').length
  }));
  say('boot ' + JSON.stringify(boot));
  await shot('01-story');
  await page.hover('#choices-container button').catch(() => {});
  await wait(400);
  await shot('02-choice-hover');

  const DOCK_IDS = ['faction-panel', 'progression-hud', 'study-guide-btn', 'ritual-button',
    'tdq-i18n-switcher', 'journal-btn', 'settings-toggle', 'divine-audio-toggle',
    'divine-ambient-toggle', 'devotions-btn'];
  const dockState = async () => page.evaluate((ids) => {
    const d = document.getElementById('tdq-dock');
    if (!d) return { dock: false };
    const kids = Array.from(d.children).map((c) => c.id);
    const missing = ids.filter((id) => !kids.includes(id));
    const stray = Array.from(document.querySelectorAll('body > [position-check]')).length;
    return { dock: true, count: kids.length, missing };
  }, DOCK_IDS);
  say('dock-7s ' + JSON.stringify(await dockState()));
  say('contrast-main ' + JSON.stringify(await contrastAudit([
    '#story-container h2', '#story-text p', '.choice-button h4', '.choice-button p',
    'header h1', '.theology-card h2', '[data-vitals="hp-text"]', '[data-vitals="objective"]'
  ])));

  await page.evaluate(() => window.worldMap.open());
  await wait(700);
  await shot('03-map');
  say('overflow-map ' + await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2));

  await page.click('.tdq-map-node[data-node-i="0"]');
  await wait(700);
  await shot('04-travel');
  await wait(1600);

  await page.evaluate(() => { window.game.goToChapter(0, 4); });
  await wait(300);
  await page.evaluate(() => { window.game.makeChoice(0); });
  await wait(1500);
  await shot('05-trial-intro');

  const intro = await page.evaluate(() => {
    const el = document.getElementById('trial-intro');
    if (!el) return null;
    const c = el.querySelector('.tdq-trial-card');
    return {
      title: (el.querySelector('.tdq-trial-title') || {}).textContent || '',
      prose: ((el.querySelector('.tdq-trial-prose') || {}).textContent || '').slice(0, 80),
      inCard: !!(c && c.getBoundingClientRect().height > 40)
    };
  });
  say('intro ' + JSON.stringify(intro));

  await page.click('#trial-intro .tdq-trial-go');
  await wait(2600);
  const battleState = await page.evaluate(() => {
    const b = document.getElementById('battle-overlay');
    if (!b) return null;
    const cs = getComputedStyle(b);
    const r = b.getBoundingClientRect();
    return { op: cs.opacity, disp: cs.display, head: (b.querySelector('h2') || {}).textContent || '', top: Math.round(r.top), h: Math.round(r.height) };
  });
  say('battle ' + JSON.stringify(battleState));
  if (battleState && (battleState.top > 100 || battleState.h < 400)) {
    say('BATTLE-OFFSCREEN ' + JSON.stringify(battleState));
  }
  await shot('06-battle');
  say('contrast-battle ' + JSON.stringify(await contrastAudit([
    '#battle-overlay h2', '#battle-overlay .text-white', '#battle-overlay .text-yellow-400'
  ]).catch(() => [])));

  await page.evaluate(() => {
    const bs = window.battleEncounters && window.battleEncounters.battleSystem;
    if (bs && bs.currentEnemy) { bs.currentEnemy.hp = 0; bs.victory(); }
  });
  await wait(4200);
  await shot('07-gate');
  say('contrast-gate ' + JSON.stringify(await contrastAudit([
    '#puzzle-overlay h2', '#puzzle-overlay .text-yellow-200',
    '#puzzle-overlay .bg-gray-700 div', '#puzzle-overlay .text-lg'
  ])));

  const gate = await page.evaluate(() => {
    const p = window.puzzleSystem && window.puzzleSystem.currentPuzzle;
    return p ? { type: p.type, prompt: p.prompt, scenario: (p.scenario || '').slice(0, 90), opts: p.options.length } : null;
  });
  say('gate ' + JSON.stringify(gate));

  await page.evaluate(() => {
    const ps = window.puzzleSystem;
    const wi = ps.currentPuzzle.options.findIndex((o) => !o.correct);
    ps.submitAnswer(wi);
  });
  await wait(350);
  await shot('08-gate-wrong');

  await page.evaluate(() => {
    const ps = window.puzzleSystem;
    const ri = ps.currentPuzzle.options.findIndex((o) => o.correct);
    ps.submitAnswer(ri);
  });
  await wait(500);
  await shot('09-cleansed');

  // Deeper Witness: the optional one-attempt gate offered on the cleansed card.
  await page.click('.tdq-cleansed-witness').catch(() => {});
  await wait(500);
  await shot('09b-witness-gate');
  await page.evaluate(() => {
    const ps = window.puzzleSystem;
    if (ps && ps.currentPuzzle) {
      const wi = ps.currentPuzzle.options.findIndex((o) => !o.correct);
      ps.submitAnswer(wi);
    }
  });
  await wait(400);
  await shot('09c-witness-fail');
  await page.evaluate(() => {
    const b = document.querySelector('#puzzle-overlay button[onclick*="closePuzzle"]');
    if (b) b.click();
  });
  await wait(600);
  await shot('09d-witness-retry-map');
  await page.evaluate(() => {
    const b = document.querySelector('.tdq-map-node.done .node-witness-btn');
    if (b) b.click();
  });
  await wait(500);
  await page.evaluate(() => {
    const ps = window.puzzleSystem;
    if (ps && ps.currentPuzzle) {
      const ri = ps.currentPuzzle.options.findIndex((o) => o.correct);
      ps.submitAnswer(ri);
    }
  });
  await wait(400);
  await shot('09e-witness-success');
  await page.evaluate(() => {
    const b = document.querySelector('#puzzle-overlay button[onclick*="closePuzzle"]');
    if (b) b.click();
  });
  await wait(600);
  await shot('09f-witness-done');

  // Hidden reliquary: grow its key-gift, then open the cache from the map.
  await page.evaluate(() => {
    try { window.GiftSystem.gift('knowledge', 1); window.GiftSystem.refresh(); } catch (e) {}
    window.worldMap.render();
  });
  await wait(300);
  await page.evaluate(() => {
    const b = document.querySelector('#world-map .tdq-map-node.done .node-reliquary-btn:not(.locked)');
    if (b) b.click();
  });
  await wait(400);
  await shot('09g-reliquary');
  await page.evaluate(() => {
    const b = document.querySelector('#tdq-reliquary-overlay .tdq-reliquary-go');
    if (b) b.click();
  });
  await wait(500);

  // Rest shrine + lookout tower: the ⛺ rest button on the cleansed node, and
  // a revealed lookout region (ch4 tower, roads through ch12).
  await page.evaluate(() => {
    // Dismiss the level-up celebration (reliquary XP) so the map is visible.
    document.querySelectorAll('body > .fixed').forEach((n) => {
      if (/LEVEL UP/.test(n.textContent || '')) n.remove();
    });
    window.game.playerHP = 45;
    window.worldMap.updateVitals();
    window.game.world.reveal = 12;
    window.worldMap.render();
  });
  await wait(300);
  await shot('09h-rest-lookout');
  await page.evaluate(() => { window.game.world.reveal = 0; window.worldMap.render(); });
  await wait(200);

  await page.click('.tdq-cleansed-go').catch(() => {});
  await wait(800);
  await shot('10-map-after');

  await page.click('.tdq-map-node[data-node-i="1"]').catch(() => {});
  await wait(750);
  await shot('11-travel2');
  await wait(1500);
  await shot('12-chapter-banner');
  say('at-chapter ' + await page.evaluate(() => window.game.currentChapter));
  say('dock-end ' + JSON.stringify(await dockState()));

  // Gift-kept road visuals: sealed key badge → blocked click → door stirs.
  const giftSnap = await page.evaluate(() => window.GiftSystem.summary());
  await page.evaluate(() => {
    window.GiftSystem.reset();
    const g = window.game;
    g.world.unlocked.add(13);
    g.world.unlocked.add(14);
    if (document.getElementById('world-map')) document.getElementById('world-map').remove();
    window.worldMap.open();
  });
  await wait(700);
  await page.evaluate(() => {
    const li = document.querySelector('.tdq-map-node[data-node-i="13"]');
    if (li) li.scrollIntoView({ block: 'center' });
  });
  await wait(250);
  await shot('10b-map-gift-locked');
  say('gift-badge-locked ' + await page.evaluate(() => {
    const li = document.querySelector('.tdq-map-node[data-node-i="13"]');
    return li ? li.querySelector('.node-badge').textContent : null;
  }));
  const preGiftCh = await page.evaluate(() => window.game.currentChapter);
  await page.click('.tdq-map-node[data-node-i="13"]').catch(() => {});
  await wait(450);
  await shot('10c-gift-blocked');
  say('gift-blocked-ch ' + await page.evaluate(() => window.game.currentChapter) + '/' + preGiftCh);
  await page.evaluate(() => window.GiftSystem.gift('knowledge', 1));
  await wait(650);
  await page.evaluate(() => {
    const li = document.querySelector('.tdq-map-node[data-node-i="13"]');
    if (li) li.scrollIntoView({ block: 'center' });
  });
  await wait(300);
  await shot('10d-door-stirs');
  say('gift-badge-open ' + await page.evaluate(() => {
    const li = document.querySelector('.tdq-map-node[data-node-i="13"]');
    return li ? li.querySelector('.node-badge').textContent : null;
  }));
  await page.evaluate((snap) => {
    window.GiftSystem.reset();
    Object.keys(snap.gifts).forEach((k) => {
      if (snap.gifts[k] > 0) window.GiftSystem.gift(k, snap.gifts[k]);
    });
    Object.keys(snap.fruits).forEach((k) => {
      if (snap.fruits[k] > 0) window.GiftSystem.fruit(k, snap.fruits[k]);
    });
    window.worldMap.close();
    window.game.world.unlocked.delete(13);
    window.game.world.unlocked.delete(14);
    document.querySelectorAll('div').forEach((d) => {
      if (typeof d.className === 'string' && d.className.includes('top-20 right-4')) d.remove();
    });
  }, giftSnap);

  await page.setViewportSize({ width: 390, height: 844 });
  await wait(500);
  await shot('13-mobile-story');
  const storyTop = await page.evaluate(() => {
    const s = document.getElementById('story-container');
    return s ? Math.round(s.getBoundingClientRect().top) : -1;
  });
  say('mobile-story-top ' + storyTop);
  if (storyTop > 844) say('MOBILE-STORY-BURIED ' + storyTop);
  await page.evaluate(() => { if (document.getElementById('world-map')) document.getElementById('world-map').remove(); window.worldMap.open(); });
  await wait(700);
  await shot('14-mobile-map');
  say('overflow-mobile ' + await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2));
  say('dock-mobile ' + JSON.stringify(await dockState()));
} catch (e) {
  say('FATAL ' + ((e && e.stack) || e));
} finally {
  await browser.close();
  server.close();
  console.log('QA_SHOTS_DIR=' + OUT);
}
