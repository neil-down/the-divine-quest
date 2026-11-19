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
// Poll an async predicate until truthy (or timeout). Fixed delays race the
// game's own timers (banner fades, travel tweens); polling makes shots land
// on real state instead of a guessed millisecond count.
const waitFor = async (fn, timeout = 8000, interval = 150) => {
  const t0 = Date.now();
  for (;;) {
    let v = null;
    try { v = await fn(); } catch (e) { v = null; }
    if (v) return v;
    if (Date.now() - t0 >= timeout) return v;
    await wait(interval);
  }
};
const port = 18735;
await mkdir(OUT, { recursive: true });
await new Promise((r) => server.listen(port, r));

const notes = [];
const say = (m) => { notes.push(m); console.log(m); };

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', (err) => say('PAGEERROR ' + err.message));
// Accept the post-reload save prompt so world state (cleansed nodes,
// stars, witness) is restored for the mobile map shot; dismiss everything
// else (puzzle hint alerts, etc.).
page.on('dialog', async (d) => {
  say('DIALOG ' + d.message());
  if (d.type() === 'confirm' && d.message().includes('saved game')) await d.accept();
  else await d.dismiss();
});

const shot = async (name, opts = {}) => {
  const file = path.join(OUT, name + '.png');
  await page.screenshot({ path: file, ...opts });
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

  // Fail-state stat-check badge: drop the checked stat below its DC and
  // re-render the same scene so the salmon .tdq-check-fail pill is captured.
  // Stats are restored right after so later probes see the originals.
  const failCheck = await page.evaluate(() => {
    const g = window.game;
    const ch = g && g.storyChapters && g.storyChapters[g.currentChapter];
    const scene = ch && ch.scenes[g.currentScene];
    const c = scene && (scene.choices || []).find((x) => x.statCheck && Number(x.statCheck.min) >= 1);
    if (!c) return { found: false };
    const sc = c.statCheck;
    g.__qaStatsBackup = Object.assign({}, g.playerStats);
    g.playerStats[sc.stat] = Math.max(0, (Number(sc.min) || 1) - 1);
    g.loadChapter(g.currentChapter, g.currentScene);
    const b = document.querySelector('.tdq-stat-check.tdq-check-fail');
    return { found: true, stat: sc.stat, dc: sc.min, val: g.playerStats[sc.stat], badge: !!b, text: b ? b.textContent.trim() : '' };
  });
  say('stat-fail-badge ' + JSON.stringify(failCheck));
  await wait(700);
  await shot('01b-stat-fail');
  await page.evaluate(() => {
    const g = window.game;
    if (g && g.__qaStatsBackup) {
      g.playerStats = g.__qaStatsBackup;
      delete g.__qaStatsBackup;
      g.loadChapter(g.currentChapter, g.currentScene);
    }
  });
  await wait(500);

  const DOCK_IDS = ['faction-panel', 'progression-hud', 'study-guide-btn', 'ritual-button',
    'tdq-i18n-switcher', 'journal-btn', 'settings-toggle', 'divine-audio-toggle',
    'divine-ambient-toggle', 'devotions-btn', 'satchel-btn'];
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
  // The enemy-name banner is created when startBattle runs (~1s after the
  // click, once travel resolves) and holds 2200ms before fading over 0.6s.
  // Anchoring a fixed delay to the click raced all of that. Instead: wait
  // for the battle to exist, then for the banner's own fade-out signal, then
  // for opacity to actually reach 0. Then charge the Prayer Surge bar so its
  // amber->orange gradient is visible (at 0% the bar is an empty track).
  await waitFor(async () => page.evaluate(() => !!document.getElementById('battle-overlay')), 9000, 150);
  await waitFor(async () => page.evaluate(() => {
    const b = document.querySelector('.tdq-battle-banner');
    return !b || b.classList.contains('tdq-battle-banner-out');
  }), 9000, 150);
  const bannerGone = await waitFor(async () => page.evaluate(() => {
    const b = document.querySelector('.tdq-battle-banner');
    if (!b) return true;
    return parseFloat(getComputedStyle(b).opacity || '1') < 0.05;
  }), 4000, 100);
  say('banner-gone ' + JSON.stringify(await page.evaluate(() => {
    const b = document.querySelector('.tdq-battle-banner');
    return b ? { op: getComputedStyle(b).opacity, out: b.classList.contains('tdq-battle-banner-out') } : 'absent';
  })) + ' poll=' + bannerGone);
  await page.evaluate(() => {
    try {
      const bs = window.battleEncounters && window.battleEncounters.battleSystem;
      if (bs) {
        bs.surge = 100;
        if (typeof bs.updateSurge === 'function') bs.updateSurge();
        // Capture the READY finisher at full opacity — animate-pulse
        // oscillates opacity, so a screenshot lands on an arbitrary phase
        // and makes the unlocked button look half-disabled.
        const f = document.getElementById('surge-finisher');
        if (f) f.classList.remove('animate-pulse');
      }
    } catch (e) {}
  });
  await wait(250);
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
  await page.evaluate(() => {
    // The victory XP can raise a LEVEL UP celebration — it must not sit on
    // top of the cleansed card screenshot.
    document.querySelectorAll('body > .fixed').forEach((n) => {
      if (/LEVEL UP/.test(n.textContent || '')) n.remove();
    });
  });
  await shot('07-cleansed');
  say('contrast-cleansed ' + JSON.stringify(await contrastAudit([
    '#puzzle-overlay h2', '#puzzle-overlay .tdq-cleansed-prose',
    '#puzzle-overlay .tdq-cleansed-go'
  ]).catch(() => [])));

  const cleansedState = await page.evaluate(() => {
    const c = document.querySelector('.tdq-cleansed');
    const p = window.puzzleSystem && window.puzzleSystem.currentPuzzle;
    return c ? { card: true, quiz: !!p, stars: (c.textContent.match(/\d\/3/) || [''])[0] } : { card: false };
  });
  say('cleansed ' + JSON.stringify(cleansedState));

  // Deeper Witness: a real duel against the Witness Shade (card button).
  await page.click('.tdq-cleansed-witness').catch(() => {});
  await waitFor(async () => page.evaluate(() => !!document.getElementById('battle-overlay')), 9000, 150);
  await waitFor(async () => page.evaluate(() => {
    const b = document.querySelector('.tdq-battle-banner');
    if (!b) return true;
    return parseFloat(getComputedStyle(b).opacity || '1') < 0.05 || b.classList.contains('tdq-battle-banner-out');
  }), 9000, 150);
  say('witness-foe ' + JSON.stringify(await page.evaluate(() => {
    const bs = window.battleEncounters && window.battleEncounters.battleSystem;
    return bs && bs.currentEnemy ? { type: bs.currentEnemy.type, name: bs.currentEnemy.name, hp: bs.currentEnemy.hp } : null;
  })));
  await shot('08-witness-battle');

  // Lose the duel once -> the falter card.
  await page.evaluate(() => {
    const bs = window.battleEncounters && window.battleEncounters.battleSystem;
    if (bs && bs.inBattle) bs.defeat();
  });
  await wait(3400); // defeat banner (3s) + settle
  await shot('09c-witness-fail');
  say('witness-fail ' + JSON.stringify(await page.evaluate(() => ({
    card: /Witness Falters/.test((document.getElementById('puzzle-overlay') || {}).textContent || ''),
    hp: window.game.playerHP,
    marked: !!(window.game.world.witness && window.game.world.witness[0]),
  }))));
  await page.evaluate(() => {
    const b = document.querySelector('#puzzle-overlay .tdq-cleansed-go');
    if (b) b.click();
  });
  await wait(600);
  await shot('09d-witness-retry-map');
  await page.evaluate(() => {
    const b = document.querySelector('.tdq-map-node.done .node-witness-btn');
    if (b) b.click();
  });
  await waitFor(async () => page.evaluate(() => !!document.getElementById('battle-overlay')), 9000, 150);
  // Win the retry -> the success card.
  await page.evaluate(() => {
    const bs = window.battleEncounters && window.battleEncounters.battleSystem;
    if (bs && bs.currentEnemy) { bs.currentEnemy.hp = 0; bs.victory(); }
  });
  await wait(3400);
  await page.evaluate(() => {
    document.querySelectorAll('body > .fixed').forEach((n) => {
      if (/LEVEL UP/.test(n.textContent || '')) n.remove();
    });
  });
  await shot('09e-witness-success');
  await page.evaluate(() => {
    const b = document.querySelector('#puzzle-overlay .tdq-cleansed-go');
    if (b) b.click();
  });
  await wait(600);
  await shot('09f-witness-done');
  say('state-09f ' + JSON.stringify(await page.evaluate(() => ({
    puzzle: !!document.getElementById('puzzle-overlay'),
    map: !!document.getElementById('world-map'),
    cleansed: !!document.querySelector('.tdq-cleansed-go'),
    levelup: Array.from(document.body.children).some((n) => /LEVEL UP/.test(n.textContent || '')),
    story: !!document.getElementById('story-panel') || !!document.querySelector('.story-text')
  }))));

  // Hidden reliquary: grow its key-gift, then open the cache from the map.
  await page.evaluate(() => {
    try { window.GiftSystem.gift('knowledge', 1); window.GiftSystem.refresh(); } catch (e) {}
    window.worldMap.render();
  });
  await wait(300);
  say('reliquary-prep ' + JSON.stringify(await page.evaluate(() => {
    const b = document.querySelector('#world-map .tdq-map-node.done .node-reliquary-btn:not(.locked)');
    const all = document.querySelectorAll('#world-map .tdq-map-node.done .node-reliquary-btn');
    return {
      openable: !!b,
      total: all.length,
      locked: Array.from(all).filter((x) => x.classList.contains('locked')).length,
      map: !!document.getElementById('world-map'),
      puzzle: !!document.getElementById('puzzle-overlay')
    };
  })));
  await page.evaluate(() => {
    const b = document.querySelector('#world-map .tdq-map-node.done .node-reliquary-btn:not(.locked)');
    if (b) b.click();
  });
  await wait(400);
  say('reliquary-post ' + JSON.stringify(await page.evaluate(() => ({
    overlay: !!document.getElementById('tdq-reliquary-overlay'),
    puzzle: !!document.getElementById('puzzle-overlay'),
    map: !!document.getElementById('world-map')
  }))));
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
  // A long-lived page's compositor stopped rasterizing the freshly-unhidden
  // position:fixed map (it was laid out, hit-testable, z:40 — yet the story
  // beneath painted instead, and even a solid-red background never appeared).
  // A fresh page composites it correctly, and the game persists world state
  // through saveGame/localStorage, so reload then reopen restores the map.
  await page.reload({ waitUntil: 'load' });
  await waitFor(async () => page.evaluate(() => !!(window.game && window.worldMap)), 10000, 200);
  // The save prompt fires 1s after load; loadGame() restores world state
  // synchronously once accepted. Poll for it rather than sleeping a guess.
  try {
    await waitFor(async () => page.evaluate(() => window.game.world && window.game.world.completed.size > 0), 6000, 150);
  } catch (e) { say('SAVE-NOT-LOADED'); }
  await page.evaluate(() => { try { window.worldMap.open(); } catch (e) {} });
  await waitFor(async () => page.evaluate(() => {
    const m = document.getElementById('world-map');
    return !!m && getComputedStyle(m).display !== 'none' && m.innerHTML.length > 500;
  }), 6000, 150);
  await wait(500);
  // loadGame() → goToChapter() fires the chapter cinematic (#tdq-cine, ~2.5s),
  // the stats/vocation announce (#tdq-gain, 2.2s), and the "Game Loaded"
  // achievement toast ([data-tdq-ach], 4.5s); all three paint over the map.
  // Poll until they're actually gone.
  try {
    await waitFor(async () => page.evaluate(() =>
      !document.getElementById('tdq-cine')
      && !document.getElementById('tdq-gain')
      && !document.querySelector('[data-tdq-ach]')), 10000, 150);
  } catch (e) { say('TRANSIENT-STILL-PRESENT'); }
  // The dock assembles on staggered retries (3s/5s/7s/9.5s/13s after load);
  // shooting mid-assembly leaves widgets floating over the map. Wait for it.
  try {
    const t0 = Date.now();
    await waitFor(async () => page.evaluate(() => {
      const d = window.storyFX && typeof window.storyFX.assembleDock === 'function'
        ? window.storyFX.assembleDock() : ['no-storyfx'];
      return Array.isArray(d) && d.length === 0;
    }), 14000, 250);
    say('dock-ready-ms ' + (Date.now() - t0));
  } catch (e) { say('DOCK-INCOMPLETE ' + JSON.stringify(await dockState())); }
  say('state-14 ' + JSON.stringify(await page.evaluate(() => ({
    completed: Array.from(window.game.world.completed),
    stars: Object.keys(window.game.world.stars || {}),
    witness: Object.keys(window.game.world.witness || {})
  }))));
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
