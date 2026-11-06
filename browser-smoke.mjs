import { createServer } from 'http';
import { readFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(__dirname, 'dist');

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

async function rectanglesFor(page, selectors) {
  return page.evaluate((sels) => {
    const out = {};
    for (const s of sels) {
      const el = document.querySelector(s);
      if (!el) { out[s] = null; continue; }
      const r = el.getBoundingClientRect();
      out[s] = { left: r.left, top: r.top, right: r.right, bottom: r.bottom, w: r.width, h: r.height, visible: el.offsetWidth > 0 || el.offsetHeight > 0 };
    }
    return out;
  }, selectors);
}

function overlaps(a, b) {
  if (!a || !b) return false;
  return a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
}

const errors = [];
const results = {};
const step = (name, ok, detail = '') => {
  results[name] = ok;
  if (!ok) errors.push({ type: 'failed-probe', message: `${name}${detail ? ` (${detail})` : ''}` });
};

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Poll an async predicate until truthy (or timeout). Ending overlays inject
// buttons via setTimeout(400) inside offerNgPlus — a fixed wait races it under
// load; polling makes the probe deterministic.
const waitFor = async (fn, timeout = 4000, interval = 150) => {
  const t0 = Date.now();
  for (;;) {
    let v = null;
    try { v = await fn(); } catch (e) { v = null; }
    if (v) return v;
    if (Date.now() - t0 >= timeout) return v;
    await wait(interval);
  }
};

const port = 18734;
await new Promise((r) => server.listen(port, r));

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

const consoleErrors = [];
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('pageerror', (err) => consoleErrors.push(`pageerror: ${err.message}`));
page.on('requestfailed', (req) => {
  if (req.url().startsWith(`http://localhost:${port}`)) {
    consoleErrors.push(`requestfailed: ${req.url()} ${req.failure() && req.failure().errorText}`);
  }
});

try {
  // Hermetic mode (?hermetic=1): ambient blessings stay off so the run is
  // fully deterministic. reload() preserves the query throughout.
  await page.goto(`http://localhost:${port}/?hermetic=1`, { waitUntil: 'load' });
  await wait(7000); // let all module init timers (max +6000ms) settle

  const title = await page.title();
  step('browserTitle', title.includes('The Divine Quest'), title);

  const meta = await page.evaluate(() => ({
    version: window.APP_VERSION,
    game: !!window.game,
    story: (document.getElementById('story-text') || {}).textContent || '',
    faith: document.getElementById('faith') && document.getElementById('faith').textContent,
    wisdom: document.getElementById('wisdom') && document.getElementById('wisdom').textContent,
    compassion: document.getElementById('compassion') && document.getElementById('compassion').textContent
  }));
  step('browserBoot', meta.game && meta.version === '2.10.0', `v=${meta.version}`);
  step('browserStoryRendered', meta.story.trim().length > 50, `len=${meta.story.trim().length}`);
  step('browserStatsRender', meta.faith === '50' && meta.wisdom === '50' && meta.compassion === '50',
    `faith=${meta.faith} wisdom=${meta.wisdom} compassion=${meta.compassion}`);

  // --- Settings: single gear, opens + closes
  const gearCount = await page.locator('#settings-toggle').count();
  step('browserSettingsSingleton', gearCount === 1, `count=${gearCount}`);
  await page.locator('#settings-toggle').click();
  const panelVisible = await page.evaluate(() => {
    const p = window.settings && window.settings.panel;
    if (!p) return false;
    const r = p.getBoundingClientRect();
    return p.classList.contains('hidden') === false && r.width > 0 && r.height > 0;
  });
  step('browserSettingsOpens', panelVisible);
  await page.mouse.click(6, 6);
  const panelClosed = await page.evaluate(() =>
    !!(window.settings && window.settings.panel && window.settings.panel.classList.contains('hidden')));
  step('browserSettingsCloses', panelClosed);

  // --- Puzzle: creed_match renders in DOM, solves on real click, VFX fires
  const creed = await page.evaluate(() =>
    window.puzzleSystem && window.puzzleSystem.puzzles.find((p) => p.id === 'creed_match'));
  step('browserCreedData', !!creed);
  if (creed) {
    await page.evaluate(() => {
      const p = window.puzzleSystem.puzzles.find((x) => x.id === 'creed_match');
      window.puzzleSystem.currentPuzzle = null;
      window.puzzleSystem.showPuzzle(p);
    });
    await wait(50);
    const creedRendered = await page.evaluate(() => {
      const overlay = document.getElementById('puzzle-overlay');
      return !!overlay && overlay.querySelectorAll('[onclick^="window.puzzles.submitAnswer"]').length > 0;
    });
    step('browserCreedRenders', creedRendered);
    const vfxBefore = await page.evaluate(() =>
      (document.getElementById('puzzle-overlay') || { childElementCount: 0 }).childElementCount);
    const creedCorrect = creed.options.findIndex((o) => o.correct);
    await page.locator(`[onclick^="window.puzzles.submitAnswer(${creedCorrect},"]`).click();
    await wait(300); // let mystic rings (t+200ms) append
    const creedSolved = await page.evaluate(() => window.puzzleSystem.solvedPuzzles.includes('creed_match'));
    step('browserCreedSolved', creedSolved);
    const vfxAfter = await page.evaluate(() => {
      const count = (document.getElementById('puzzle-overlay') || { childElementCount: 0 }).childElementCount;
      const orbLive = !!document.querySelector('#puzzle-overlay *[style*="orbFloat"]') ||
        Array.from(document.querySelectorAll('#puzzle-overlay *')).some((el) => (el.style && el.style.animation || '').includes('orbFloat'));
      return { count, orbLive };
    });
    step('browserVfxFired', vfxAfter.count > vfxBefore || vfxAfter.orbLive, `before=${vfxBefore} ${JSON.stringify(vfxAfter)}`);
    await page.evaluate(() => window.puzzles.closePuzzle());
  }

  // --- solas_match: wrong click safe, correct click solves
  const solas = await page.evaluate(() =>
    window.puzzleSystem && window.puzzleSystem.puzzles.find((p) => p.id === 'solas_match'));
  step('browserSolasData', !!solas);
  if (solas) {
    const correctIdx = solas.options.findIndex((o) => o.correct);
    const wrongIdx = solas.options.findIndex((o, i) => i !== correctIdx);
    await page.evaluate(() => {
      const p = window.puzzleSystem.puzzles.find((x) => x.id === 'solas_match');
      window.puzzleSystem.currentPuzzle = null;
      window.puzzleSystem.showPuzzle(p);
    });
    await wait(50);
    await page.locator(`[onclick^="window.puzzles.submitAnswer(${wrongIdx},"]`).click();
    await wait(50);
    const solasStillOpen = await page.evaluate(() => {
      const o = document.getElementById('puzzle-overlay');
      return !!o && !o.classList.contains('hidden');
    });
    step('browserSolasWrongSafe', solasStillOpen);
    await page.locator(`[onclick^="window.puzzles.submitAnswer(${correctIdx},"]`).click();
    await wait(100);
    const solasSolved = await page.evaluate(() => window.puzzleSystem.solvedPuzzles.includes('solas_match'));
    step('browserSolasSolved', solasSolved);
    await page.evaluate(() => window.puzzles.closePuzzle());
  }

  // --- Battle: real fight via clicks, single victory, overlay cleaned up
  const battleStarted = await page.evaluate(() => {
    window.battleEncounters.battleSystem.startBattle();
    return true;
  });
  step('browserBattleStart', battleStarted);
  await wait(100);
  const battleOverlay = await page.evaluate(() => {
    const o = document.getElementById('battle-overlay');
    if (!o) return { exists: false };
    const r = o.getBoundingClientRect();
    return { exists: true, w: Math.round(r.width), h: Math.round(r.height) };
  });
  step('browserBattleOverlayVisible', battleOverlay.exists && battleOverlay.w > 200, JSON.stringify(battleOverlay));

  const faithBefore = await page.evaluate(() => window.game.playerStats.faith);
  // Ambient blessings (10%/10s timer) render a toast that can cover the arena
  // buttons; dismissing the note never removes the reward (own timer). Do it
  // before every battle click so hits always land.
  const dismissBlessings = () => page.evaluate(() => {
    try {
      [...document.querySelectorAll('button')]
        .filter((b) => (b.textContent || '').includes('Accept the blessing'))
        .forEach((b) => { try { b.closest('.fixed').remove(); } catch (e) {} });
    } catch (e) {}
  });
  await dismissBlessings();
  const prayerBtn = page.locator('#battle-overlay button', { hasText: 'Prayer' }).first();
  await prayerBtn.click().catch(() => {});
  await wait(800);
  await dismissBlessings();
  await page.locator('#battle-overlay button', { hasText: 'Prayer' }).first().click().catch(() => {});
  await wait(4000); // victory pause (3s) + cleanup
  // Victory closes the overlay on a timer. A single check raced it and failed
  // intermittently (the stat had already risen, the overlay had not yet gone).
  // Poll for the overlay to actually clear, exactly as a player would wait.
  let battleOver = null;
  for (let i = 0; i < 40; i++) {
    battleOver = await page.evaluate(() => ({
      overlayGone: !document.getElementById('battle-overlay') ||
        document.getElementById('battle-overlay').classList.contains('hidden'),
      faith: window.game.playerStats.faith,
      battleEnded: !!window.battle && window.battle.battleEnded,
      inBattle: !!(window.battle && window.battle.inBattle)
    }));
    if (battleOver.overlayGone) break;
    await wait(100);
  }
  step('browserBattleWon', battleOver.overlayGone && battleOver.faith > faithBefore,
    `faith ${faithBefore}->${battleOver.faith}`);
  // attempted double victory must be a no-op (guarded)
  await page.evaluate(() => { if (window.battle) window.battle.victory(); });
  await wait(200);
  const battleGuard = await page.evaluate(() => ({
    faith: window.game.playerStats.faith, inBattle: !!(window.battle && window.battle.inBattle)
  }));
  // Hermetic run: blessings are off, so the guard is exact again.
  step('browserDoubleVictoryBlocked', battleGuard.faith === battleOver.faith && !battleGuard.inBattle,
    `faith ${battleOver.faith}->${battleGuard.faith}`);

  // --- Ascension III-XII: deterministic headless probes (additive, side-effect cleaned) ---
  const cosmos = await page.evaluate(() => {
    try {
      const cv = document.getElementById('divine-cosmos');
      const dc = window.divineCosmos;
      const wf = (dc && typeof dc.weatherFor === 'function') ? {
        rain: dc.weatherFor('The Valley of Doubt'),
        embers: dc.weatherFor('Battlefield of Faith'),
        radiance: dc.weatherFor('Glory of Heaven'),
        calm: dc.weatherFor('The Quiet Garden')
      } : null;
      return {
        canvas: !!cv,
        api: !!(dc && typeof dc.screenBurst === 'function' && typeof dc.weatherFor === 'function'),
        wf
      };
    } catch (e) { return { canvas: false, api: false, wf: null }; }
  });
  step('ascCosmosCanvas', cosmos.canvas);
  step('ascCosmosWeather', !!(cosmos.api && cosmos.wf && cosmos.wf.rain === 'rain' && cosmos.wf.embers === 'embers' && cosmos.wf.radiance === 'radiance' && cosmos.wf.calm === 'calm'), JSON.stringify(cosmos.wf));
  const cosmosStatic = await page.evaluate(() => {
    try {
      const dc = window.divineCosmos;
      if (!dc || typeof dc.screenBurst !== 'function' || !Array.isArray(dc.bursts)) return false;
      document.body.classList.add('reduced-motion');
      const before = dc.bursts.length;
      dc.screenBurst();
      const after = dc.bursts.length;
      document.body.classList.remove('reduced-motion');
      return before === after;
    } catch (e) { try { document.body.classList.remove('reduced-motion'); } catch (_) {} return false; }
  });
  step('ascCosmosStatic', cosmosStatic);

  const journey = await page.evaluate(() => {
    try {
      if (window.cinematic) window.cinematic.openJourney();
      const chips = document.querySelectorAll('#tdq-modal .tdq-chip');
      const sub = (document.querySelector('#tdq-modal .tdq-modal-sub') || {}).textContent || '';
      return {
        count: chips.length,
        cur: !!document.querySelector('#tdq-modal .tdq-chip-cur'),
        sub,
        veiled: document.querySelectorAll('#tdq-modal .tdq-chip-veiled').length,
        locked: !!document.querySelector('#tdq-modal [data-locked]')
      };
    } catch (e) { return { count: -1, cur: false, sub: '', veiled: 0, locked: false }; }
  });
  step('ascJourneyChips', journey.count === 30 && journey.cur && /of 30/.test(journey.sub),
    `chips=${journey.count} sub=${(journey.sub || '').slice(0, 70)}`);
  const fogTravel = await page.evaluate(() => {
    try {
      const before = window.game.currentChapter;
      const locked = document.querySelector('#tdq-modal [data-locked]');
      if (!locked) return { ok: false, reason: 'no-locked' };
      locked.click();
      return { ok: true, before, after: window.game.currentChapter, modalOpen: !!document.getElementById('tdq-modal') };
    } catch (e) { return { ok: false, reason: String((e && e.message) || e).slice(0, 80) }; }
  });
  await wait(250);
  const fogAfter = await page.evaluate(() => { try { return window.game.currentChapter; } catch (e) { return -1; } });
  step('ascJourneyFog', journey.veiled > 0 && journey.locked && fogTravel.ok &&
    fogTravel.before === fogTravel.after && fogAfter === fogTravel.before && fogTravel.modalOpen,
    `veiled=${journey.veiled} ${JSON.stringify(fogTravel)}`);
  await page.evaluate(() => { try { if (window.cinematic) window.cinematic.closeModal(); } catch (e) {} });

  const honors = await page.evaluate(() => {
    try {
      if (window.cinematic) window.cinematic.openAchievements();
      return {
        rows: document.querySelectorAll('#tdq-modal .tdq-ach').length,
        sub: (document.querySelector('#tdq-modal .tdq-modal-sub') || {}).textContent || ''
      };
    } catch (e) { return { rows: -1, sub: '' }; }
  });
  step('ascHonors', honors.rows === 14 && /of 14/.test(honors.sub),
    `rows=${honors.rows} sub=${(honors.sub || '').slice(0, 60)}`);
  await page.evaluate(() => { try { if (window.cinematic) window.cinematic.closeModal(); } catch (e) {} });

  await page.evaluate(() => {
    try {
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      if (window.cinematic) window.cinematic.closeModal();
    } catch (e) {}
  });
  await page.keyboard.press('j');
  await wait(250);
  const jOpen = await page.evaluate(() => {
    try { const m = document.getElementById('tdq-modal'); return !!(m && m.textContent.includes('Journey Map')); }
    catch (e) { return false; }
  });
  await page.keyboard.press('j');
  await wait(250);
  const jShut = await page.evaluate(() => { try { return !document.getElementById('tdq-modal'); } catch (e) { return false; } });
  step('ascShortcutJ', jOpen && jShut, `open=${jOpen} shut=${jShut}`);
  await page.keyboard.press('h');
  await wait(250);
  const hOpen = await page.evaluate(() => {
    try { const m = document.getElementById('tdq-modal'); return !!(m && m.textContent.includes('Honors')); }
    catch (e) { return false; }
  });
  step('ascShortcutH', hOpen);
  await page.evaluate(() => { try { if (window.cinematic) window.cinematic.closeModal(); } catch (e) {} });

  // Toast probes spy on cinematic.announce (which renders #tdq-gain): fully
  // deterministic even if a random blessing overwrites the live toast element.
  await page.evaluate(() => {
    try {
      window.__seenAnnounces = [];
      const c = window.cinematic;
      if (c && typeof c.announce === 'function' && !c.announce.__tdqSpy) {
        const orig = c.announce.bind(c);
        const wrapped = function (html) {
          try { window.__seenAnnounces.push(String(html)); } catch (e) {}
          return orig.apply(null, arguments);
        };
        wrapped.__tdqSpy = true;
        c.announce = wrapped;
      }
      localStorage.removeItem('tdq_discovered');
      window.game.goToChapter(5, 0);
    } catch (e) {}
  });
  await wait(400);
  const disc = await page.evaluate(() => {
    try { return (window.__seenAnnounces || []).join(' | '); }
    catch (e) { return ''; }
  });
  step('ascDiscoveryToast', /Discovered/.test(disc), disc.slice(0, 120));
  await page.evaluate(() => { try { window.game.goToChapter(0, 0); } catch (e) {} });
  await wait(250);
  // Normalize to a known baseline first: earlier puzzle/battle rewards and
  // random blessings make the absolute value nondeterministic (and +10 could
  // clip at the 100 cap), so sync at 60 via public updateStats, then +10.
  await page.evaluate(() => {
    try {
      window.__seenAnnounces = [];
      window.game.playerStats.faith = 60;
      window.game.updateStats();
    } catch (e) {}
  });
  await wait(300);
  await page.evaluate(() => {
    try {
      window.__seenAnnounces = [];
      window.game.playerStats.faith = 70;
      window.game.updateStats();
    } catch (e) {}
  });
  await wait(250);
  let rew = '';
  for (let i = 0; i < 6; i++) {
    rew = await page.evaluate(() => {
      try { return (window.__seenAnnounces || []).join(' | '); }
      catch (e) { return ''; }
    });
    if (/\+10 Faith/.test(rew)) break;
    await wait(150);
  }
  step('ascRewardToast', /\+10 Faith/.test(rew), `toast=${rew.slice(0, 120)}`);

  await page.evaluate(() => { try { window.battleEncounters.battleSystem.startBattle(); } catch (e) {} });
  await wait(400);
  const clash = await page.evaluate(() => {
    try {
      return {
        canvas: !!document.querySelector('#battle-overlay .tdq-clash'),
        parts: (window.battleEncounters.battleSystem.__clashParts || []).length
      };
    } catch (e) { return { canvas: false, parts: 0 }; }
  });
  step('ascClashCanvas', clash.canvas, `parts=${clash.parts}`);
  const ghostTurn = await page.evaluate(() => {
    try {
      const ghost = !!document.querySelector('#battle-overlay .tdq-ghost');
      const pill = document.querySelector('#battle-overlay .tdq-turn-pill');
      return { ghost, pill: (pill && pill.textContent) || '' };
    } catch (e) { return { ghost: false, pill: '' }; }
  });
  step('ascGhostTurn', ghostTurn.ghost && /^TURN \d+/.test(ghostTurn.pill), `pill=${ghostTurn.pill}`);
  const slash = await page.evaluate(() => {
    try {
      const bs = window.battleEncounters.battleSystem;
      bs.useSkill('prayer');
      return {
        slash: !!document.querySelector('#battle-overlay .tdq-slash'),
        float: !!document.querySelector('#battle-overlay .tdq-dmg-float'),
        parts: (bs.__clashParts || []).length
      };
    } catch (e) { return { slash: false, float: false, parts: 0 }; }
  });
  step('ascSlashHit', (slash.slash || slash.float) && slash.parts > 0, JSON.stringify(slash));
  await wait(200);
  const lowhp = await page.evaluate(() => {
    try {
      const bs = window.battleEncounters.battleSystem;
      bs.playerHP = 20;
      bs.enemyTurn();
      const ov = document.getElementById('battle-overlay');
      return { cls: !!(ov && ov.classList.contains('tdq-lowhp')), hp: bs.playerHP };
    } catch (e) { return { cls: false, hp: -1 }; }
  });
  step('ascLowHp', lowhp.cls && lowhp.hp > 0 && lowhp.hp <= 30, JSON.stringify(lowhp));
  await page.evaluate(() => {
    try {
      const bs = window.battleEncounters.battleSystem;
      const ov = document.getElementById('battle-overlay');
      if (ov) ov.remove();
      bs.inBattle = false; bs.battleEnded = false; bs.playerHP = 100; bs.playerMP = 50;
    } catch (e) {}
  });

  // Prayer Surge finisher (combo tech): charge the meter, unleash, verify the
  // button unlocks, the hit lands, the heal applies, and the meter empties.
  await page.evaluate(() => { try { window.battleEncounters.battleSystem.startBattle(); } catch (e) {} });
  await wait(400);
  const surge = await page.evaluate(() => {
    try {
      const bs = window.battleEncounters.battleSystem;
      if (!document.getElementById('battle-overlay') || !bs.inBattle) return { ok: false, stage: 'nobattle' };
      bs.surge = 100; bs.updateSurge();
      const btn = document.getElementById('surge-finisher');
      const unlocked = !!(btn && !btn.disabled);
      bs.playerHP = 40; // so the +20 heal is visible
      const ehp = bs.currentEnemy.hp, php = bs.playerHP;
      bs.useSurge();
      return {
        ok: true, unlocked,
        fired: bs.currentEnemy.hp < ehp,
        healed: bs.playerHP > php && bs.playerHP <= 100,
        emptied: bs.surge === 0
      };
    } catch (e) { return { ok: false, err: String(e) }; }
  });
  step('ascSurgeUnlocked', surge.ok && surge.unlocked, JSON.stringify(surge));
  step('ascSurgeFires', surge.ok && surge.fired && surge.healed && surge.emptied, JSON.stringify(surge));
  await page.evaluate(() => {
    try {
      const bs = window.battleEncounters.battleSystem;
      const ov = document.getElementById('battle-overlay');
      if (ov) ov.remove();
      bs.inBattle = false; bs.battleEnded = false; bs.playerHP = 100; bs.playerMP = 50; bs.surge = 0;
    } catch (e) {}
  });

  // Combo tech: reaching a combo milestone banks a surge burst + logs the tech.
  const comboTech = await page.evaluate(() => {
    try {
      const bs = window.battleEncounters.battleSystem;
      bs.surge = 0; bs.combo = 3; bs._comboTechs = new Set();
      const fakeLog = { innerHTML: '', scrollTop: 0 };
      bs._checkComboTech(fakeLog);
      return { fired: bs._comboTechs.has(3), surged: bs.surge >= 18, logged: /Combo Tech/.test(fakeLog.innerHTML) };
    } catch (e) { return { fired: false, surged: false, logged: false, err: String(e) }; }
  });
  step('ascComboTech', comboTech.fired && comboTech.surged && comboTech.logged, JSON.stringify(comboTech));

  const gild = await page.evaluate(() => {
    try {
      const ps = window.progressionSystem || window.progression;
      if (!ps || typeof ps.showShop !== 'function') return { ok: false, n: -1 };
      const prev = ps.gracePoints;
      ps.gracePoints = 10;
      ps.showShop();
      const n = document.querySelectorAll('#shop-overlay .tdq-affordable').length;
      const ov = document.getElementById('shop-overlay');
      if (ov) ov.remove();
      ps.gracePoints = prev;
      return { ok: true, n };
    } catch (e) { return { ok: false, n: -1 }; }
  });
  step('ascGraceGild', gild.ok && gild.n > 0, `gilded=${gild.n}`);

  await page.evaluate(() => { try { window.game.showEnding('glory'); } catch (e) {} });
  const ng = await waitFor(() => page.evaluate(() => {
    try {
      const btn = document.getElementById('tdq-ngplus-btn');
      const note = document.querySelector('.tdq-ngplus-note');
      if (btn && /New Game\+/.test(btn.textContent) && note) return { btn: true, note: true };
      return null;
    } catch (e) { return null; }
  }));
  step('ascNgPlus', !!(ng && ng.btn && ng.note), JSON.stringify(ng || { btn: false, note: false }));
  await page.evaluate(() => {
    try {
      const ov = document.getElementById('ending-overlay');
      if (ov) ov.remove();
      if (window.game) window.game.gameState = 'playing';
    } catch (e) {}
  });

  // Journey card (shareable image: Wordle-grid + verse-image lesson). Opens a
  // fresh ending, checks the card button, renders off-screen, validates the
  // PNG data URL structurally. Never touches the OS share sheet.
  await page.evaluate(() => { try { window.game.showEnding('glory'); } catch (e) {} });
  await wait(900);
  const cardBtn = await page.evaluate(() => {
    try { return { btn: !!document.getElementById('ending-share-card') }; }
    catch (e) { return { btn: false }; }
  });
  step('ascShareCardBtn', cardBtn.btn === true, JSON.stringify(cardBtn));
  const card = await page.evaluate(() => {
    try {
      if (typeof window.__TDQCard !== 'function') return { ok: false, reason: 'no-seam' };
      const url = window.__TDQCard('glory');
      if (typeof url !== 'string') return { ok: false, reason: 'null' };
      return { ok: url.startsWith('data:image/png;base64,iVBOR'), len: url.length };
    } catch (e) { return { ok: false, reason: String((e && e.message) || e).slice(0, 60) }; }
  });
  step('ascShareCardPng', card.ok === true && card.len > 20000, `png=${card.len}`);
  const dailyCard = await page.evaluate(() => {
    try {
      if (typeof window.__TDQDailyCard !== 'function') return { ok: false, reason: 'no-seam' };
      const url = window.__TDQDailyCard();
      if (typeof url !== 'string') return { ok: false, reason: 'null' };
      return { ok: url.startsWith('data:image/png;base64,iVBOR'), len: url.length };
    } catch (e) { return { ok: false, reason: String((e && e.message) || e).slice(0, 60) }; }
  });
  step('ascDailyVerseCardPng', dailyCard.ok === true && dailyCard.len > 20000, `png=${dailyCard.len}`);
  // Determinism: same date must yield the identical image for every player,
  // otherwise a shared daily image would not match across users.
  const dailyRepeat = await page.evaluate(() => {
    try {
      const a = window.__TDQDailyCard();
      const b = window.__TDQDailyCard();
      return { same: typeof a === 'string' && a === b, len: (a || '').length };
    } catch (e) { return { same: false, len: 0 }; }
  });
  step('ascDailyVerseCardDeterministic', dailyRepeat.same === true, `same=${dailyRepeat.same}`);
  await page.evaluate(() => {
    try {
      const ov = document.getElementById('ending-overlay');
      if (ov) ov.remove();
      if (window.game) window.game.gameState = 'playing';
    } catch (e) {}
  });

  // --- Ascension XIV: cover the remaining unprobed systems (additive, all cleaned) ---
  // 1) Word-reveal spans preserve textContent + click skips to done
  await page.evaluate(() => { try { window.game.goToChapter(0, 0); } catch (e) {} });
  await wait(400);
  const wordRev = await page.evaluate(() => {
    try {
      const text = document.getElementById('story-text');
      if (!text) return { ok: false, reason: 'no-story-text' };
      const spans = text.querySelectorAll('.tdq-w').length;
      const body = text.textContent || '';
      // Assert the reveal works and that the chapter's own theme word appears
      // SOMEWHERE in the rendered chapter (title or body). Hardcoding /grace/
      // broke the moment chapter 0 was rewritten, which is content coupling,
      // not a real signal.
      const ch = window.game.storyChapters[window.game.currentChapter] || {};
      const theme = String(ch.theme || '');
      const hay = ((document.getElementById('story-container') || {}).textContent || '') + ' ' + body;
      const hasTheme = theme ? new RegExp(theme.replace(/[^a-z]/gi, ''), 'i').test(hay) : true;
      const c = document.getElementById('story-container');
      if (c) { try { c.click(); } catch (e) {} }
      const done = text.classList.contains('tdq-words-done');
      return { ok: spans > 0 && body.trim().length > 50 && hasTheme, spans, len: body.trim().length, done, theme };
    } catch (e) { return { ok: false, reason: String((e && e.message) || e).slice(0, 80) }; }
  });
  step('ascWordReveal', wordRev.ok && wordRev.done, `spans=${wordRev.spans} len=${wordRev.len} done=${wordRev.done} theme=${wordRev.theme}`);

  // 2) Chapter sigil lives outside #story-text
  const sigil = await page.evaluate(() => {
    try {
      const s = document.getElementById('tdq-sigil');
      const cont = document.getElementById('story-container');
      const txt = document.getElementById('story-text');
      if (!s || !cont) return { ok: false };
      const ring = (s.querySelector('.tdq-sigil-ring') || {}).textContent || '';
      const cap = (s.querySelector('.tdq-sigil-cap') || {}).textContent || '';
      const viaApi = !!(window.cinematic && typeof window.cinematic.sigilFor === 'function' && window.cinematic.sigilFor(0));
      return {
        ok: cont.contains(s) && !(txt && txt.contains(s)) && ring.trim().length > 0 && /Chapter 1/.test(cap) && viaApi,
        ring, cap
      };
    } catch (e) { return { ok: false }; }
  });
  step('ascSigil', sigil.ok, `ring=${sigil.ring} cap=${sigil.cap}`);

  // 3) Live weather rendering + biome palette lerp (mapping + crossfade + draw safe)
  const weatherLive = await page.evaluate(() => {
    try {
      const dc = window.divineCosmos;
      if (!dc || typeof dc.setWeather !== 'function' || typeof dc.draw !== 'function' || !dc.ctx) return { ok: false, reason: 'no-ctx' };
      const pV = dc.paletteFor('The Valley of Doubt');
      const pB = dc.paletteFor('Battlefield of Faith');
      const pG = dc.paletteFor('Glory of Heaven');
      const pGa = dc.paletteFor('The Quiet Garden');
      const key = (p) => (p && p.base || []).join(',') + '|' + (p && p.dust);
      const distinct = new Set([key(pV), key(pB), key(pG), key(pGa)]).size === 4;
      const valleyOk = pV && pV.base[0] === 10 && pV.base[1] === 14 && pV.base[2] === 36;
      const lvlBefore = dc.weather.level;
      dc.setWeather('embers');
      const modeOk = dc.weather.mode === 'embers' && dc.weather.target === 1;
      const curBefore = (dc.pal.cur || []).slice();
      dc.setPalette(pV);
      const dist = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
      const dBefore = dist(dc.pal.cur, dc.pal.tgt);
      for (let i = 0; i < 5; i++) { try { dc.draw(0.016); } catch (e) { return { ok: false, reason: 'draw-throw' }; } }
      const lvlAfter = dc.weather.level;
      const dAfter = dist(dc.pal.cur, dc.pal.tgt);
      const lerpOk = lvlAfter > lvlBefore && dAfter < dBefore;
      // restore to the story's atmosphere
      try { dc.syncWeatherToChapter(window.game ? window.game.currentChapter : 0); } catch (e) {}
      try { for (let i = 0; i < 3; i++) dc.draw(0.016); } catch (e) {}
      return { ok: distinct && valleyOk && modeOk && lerpOk, distinct, valleyOk, modeOk, lerpOk, lvlBefore, lvlAfter };
    } catch (e) { return { ok: false, reason: String((e && e.message) || e).slice(0, 80) }; }
  });
  step('ascWeatherLive', weatherLive.ok, JSON.stringify({ d: weatherLive.distinct, v: weatherLive.valleyOk, m: weatherLive.modeOk, l: weatherLive.lerpOk }));

  // 4) Meteor shower rendering path safe (manual streak, no RNG)
  const meteor = await page.evaluate(() => {
    try {
      const dc = window.divineCosmos;
      if (!dc || !Array.isArray(dc.shooters) || !dc.ctx) return { ok: false };
      const before = dc.shooters.length;
      // freeze the natural spawn timer so draw cannot add its own shooter mid-probe
      dc.nextShooter = performance.now() + 60000;
      dc.shooters.push({ x: 200, y: 100, vx: -400, vy: 180, life: 1 });
      try { dc.draw(0.016); } catch (e) { try { dc.shooters.pop(); } catch (_) {} return { ok: false }; }
      const after = dc.shooters.length;
      const ok = after === before + 1 && isFinite(dc.nextShooter);
      try { dc.shooters.pop(); } catch (e) {}
      try { dc.draw(0.016); } catch (e) {}
      return { ok, before, after };
    } catch (e) { return { ok: false }; }
  });
  step('ascMeteor', meteor.ok, `before=${meteor.before} after=${meteor.after}`);

  // 5) Rumored-chip travel allowed (0 -> rumored R)
  const rumor = await page.evaluate(() => {
    try {
      if (window.cinematic) window.cinematic.openJourney();
      const chip = document.querySelector('#tdq-modal .tdq-chip-rumor[data-chapter]:not([data-locked])');
      if (!chip) return { ok: false, reason: 'no-rumored' };
      const idx = parseInt(chip.getAttribute('data-chapter'), 10);
      chip.click();
      return { ok: true, idx };
    } catch (e) { return { ok: false, reason: String((e && e.message) || e).slice(0, 80) }; }
  });
  await wait(500);
  const rumorAfter = await page.evaluate(() => {
    try { return { ch: window.game.currentChapter, modal: !!document.getElementById('tdq-modal') }; }
    catch (e) { return { ch: -1, modal: true }; }
  });
  step('ascTeleportRumored', !!(rumor.ok && rumorAfter.ch === rumor.idx && !rumorAfter.modal),
    `idx=${rumor.idx} ch=${rumorAfter.ch} modal=${rumorAfter.modal}`);

  // 6) Revealed (visited) travel allowed (R -> 0 via seeded ledger, then clean)
  await page.evaluate(() => {
    try { if (window.game && Array.isArray(window.game.choices)) window.game.choices.push({ chapter: 0, fake: 1 }); } catch (e) {}
    try { if (window.cinematic) window.cinematic.openJourney(); } catch (e) {}
  });
  await wait(150);
  const revealed = await page.evaluate(() => {
    try {
      const chip = document.querySelector('#tdq-modal [data-chapter="0"]:not([data-locked])');
      if (!chip) return { ok: false, reason: 'no-chip-0' };
      const cls = chip.className || '';
      chip.click();
      return { ok: true, cls };
    } catch (e) { return { ok: false, reason: String((e && e.message) || e).slice(0, 80) }; }
  });
  await wait(500);
  const revealedAfter = await page.evaluate(() => {
    try {
      if (window.game && Array.isArray(window.game.choices)) {
        for (let i = window.game.choices.length - 1; i >= 0; i--) {
          if (window.game.choices[i] && window.game.choices[i].fake) window.game.choices.splice(i, 1);
        }
      }
      try { localStorage.removeItem('tdq_discovered'); } catch (e) {}
      return { ch: window.game.currentChapter, modal: !!document.getElementById('tdq-modal') };
    } catch (e) { return { ch: -1, modal: true }; }
  });
  step('ascTeleportRevealed', !!(revealed.ok && revealedAfter.ch === 0 && !revealedAfter.modal),
    `cls=${(revealed.cls || '').slice(0, 60)} ch=${revealedAfter.ch}`);
  await page.evaluate(() => {
    try { if (window.cinematic) window.cinematic.closeModal(); } catch (e) {}
    try { window.game.goToChapter(0, 0); } catch (e) {}
  });
  await wait(300);

  // 7) Duel epithet banner on boss start (despair)
  await page.evaluate(() => {
    try {
      const ov = document.getElementById('battle-overlay');
      if (ov) ov.remove();
      const bs = window.battleEncounters.battleSystem;
      bs.inBattle = false; bs.battleEnded = false;
      bs.startBattle('despair');
    } catch (e) {}
  });
  await wait(500);
  const epithet = await page.evaluate(() => {
    try {
      const sub = (document.querySelector('#battle-overlay .tdq-battle-banner-sub') || {}).textContent || '';
      const title = (document.querySelector('#battle-overlay .tdq-battle-banner-title') || {}).textContent || '';
      return { ok: /Abyssal|Devourer/i.test(sub) && /ARCHDEMON|DESPAIR/i.test(title), sub: sub.slice(0, 90), title: title.slice(0, 60) };
    } catch (e) { return { ok: false, sub: '', title: '' }; }
  });
  step('ascDuelEpithet', epithet.ok, `${epithet.title} / ${epithet.sub}`);
  await page.evaluate(() => {
    try {
      const ov = document.getElementById('battle-overlay');
      if (ov) ov.remove();
      const bs = window.battleEncounters.battleSystem;
      bs.inBattle = false; bs.battleEnded = false; bs.playerHP = 100; bs.playerMP = 50;
    } catch (e) {}
  });

  // 8) Hollow Crown NG+ cycle-1 spawn math 291/34 (no RNG: direct register)
  const crownSpawn = await page.evaluate(() => {
    try {
      const prev = localStorage.getItem('tdq_ngplus');
      localStorage.setItem('tdq_ngplus', '1');
      const ov = document.getElementById('battle-overlay');
      if (ov) ov.remove();
      const bs = window.battleEncounters.battleSystem;
      bs.inBattle = false; bs.battleEnded = false;
      bs.startBattle('hollow-crown');
      const e = bs.currentEnemy || {};
      const sub = (document.querySelector('#battle-overlay .tdq-battle-banner-sub') || {}).textContent || '';
      return {
        ok: e.maxHp === 291 && e.hp === 291 && e.damage === 34 && /Hollow Crown/i.test(e.name || '') && /Hollow Crown|What Remains/i.test(sub),
        maxHp: e.maxHp, hp: e.hp, dmg: e.damage, name: e.name, sub: sub.slice(0, 80), prev
      };
    } catch (e) { return { ok: false, reason: String((e && e.message) || e).slice(0, 80) }; }
  });
  step('ascHollowCrown', crownSpawn.ok, `hp=${crownSpawn.maxHp}/${crownSpawn.hp} dmg=${crownSpawn.dmg} ${crownSpawn.name}`);
  await page.evaluate((prev) => {
    try {
      const ov = document.getElementById('battle-overlay');
      if (ov) ov.remove();
      const bs = window.battleEncounters.battleSystem;
      bs.inBattle = false; bs.battleEnded = false; bs.playerHP = 100; bs.playerMP = 50;
      try { bs.enemies = bs.enemies.filter((e) => e && e.type !== 'hollow-crown'); } catch (e) {}
      if (prev === null || prev === undefined) { try { localStorage.removeItem('tdq_ngplus'); } catch (e) {} }
      else { try { localStorage.setItem('tdq_ngplus', String(prev)); } catch (e) {} }
    } catch (e) {}
  }, crownSpawn.prev === undefined ? null : crownSpawn.prev);

  // 9) Giantslayer earning path (boss kill via API, not RNG)
  const giant = await page.evaluate(() => {
    try {
      try { localStorage.removeItem('tdq_ngplus'); } catch (e) {}
      const ov = document.getElementById('battle-overlay');
      if (ov) ov.remove();
      const bs = window.battleEncounters.battleSystem;
      const pr = window.progressionSystem || window.progression;
      bs.inBattle = false; bs.battleEnded = false; bs.playerHP = 100; bs.playerMP = 50;
      const hadGiant = !!(window.game.earnedAchievements && window.game.earnedAchievements.has('Giantslayer'));
      const hadWarrior = !!(window.game.earnedAchievements && window.game.earnedAchievements.has('Spiritual Warrior'));
      const g0 = pr ? pr.gracePoints : 0;
      bs.startBattle('despair');
      bs.victory();
      const hasGiant = !!(window.game.earnedAchievements && window.game.earnedAchievements.has('Giantslayer'));
      const g1 = pr ? pr.gracePoints : 0;
      // Victories pay grace from several ledgers (battle_win +1, boss_slayer
      // + other achievement unlocks + the Giantslayer milestone), so assert
      // the honor plus a strictly-increased purse, not an exact delta.
      return { ok: hasGiant && g1 > g0, hadGiant, hadWarrior, g0, g1, hasGiant };
    } catch (e) { return { ok: false, reason: String((e && e.message) || e).slice(0, 80) }; }
  });
  step('ascGiantslayer', giant.ok, `grace ${giant.g0}->${giant.g1} giant=${giant.hasGiant}`);
  await wait(3400); // let the victory endBattle timer + grace toast flush before the next battle
  await page.evaluate((had) => {
    try {
      const ov = document.getElementById('battle-overlay');
      if (ov) ov.remove();
      const bs = window.battleEncounters.battleSystem;
      bs.inBattle = false; bs.battleEnded = false; bs.playerHP = 100; bs.playerMP = 50;
      const pr = window.progressionSystem || window.progression;
      if (pr && typeof had.g0 === 'number') pr.gracePoints = had.g0;
      if (window.game && window.game.earnedAchievements) {
        if (!had.hadGiant) window.game.earnedAchievements.delete('Giantslayer');
        if (!had.hadWarrior) window.game.earnedAchievements.delete('Spiritual Warrior');
      }
      const t = document.getElementById('tdq-gain');
      if (t) t.remove();
    } catch (e) {}
  }, { g0: giant.g0, hadGiant: giant.hadGiant, hadWarrior: giant.hadWarrior });

  // 10) Crownfall: crown kill sets flag/honor/grace + sky burst (via API)
  const crownfall = await page.evaluate(() => {
    try {
      localStorage.setItem('tdq_ngplus', '1');
      const ov = document.getElementById('battle-overlay');
      if (ov) ov.remove();
      const bs = window.battleEncounters.battleSystem;
      const pr = window.progressionSystem || window.progression;
      const dc = window.divineCosmos;
      bs.inBattle = false; bs.battleEnded = false; bs.playerHP = 100; bs.playerMP = 50;
      const g0 = pr ? pr.gracePoints : 0;
      const b0 = (dc && Array.isArray(dc.bursts)) ? dc.bursts.length : 0;
      const hadCrown = !!(window.game.earnedAchievements && window.game.earnedAchievements.has('Crownbreaker'));
      const hadWarrior = !!(window.game.earnedAchievements && window.game.earnedAchievements.has('Spiritual Warrior'));
      bs.startBattle('hollow-crown');
      bs.victory();
      const flag = !!(window.game.flags && window.game.flags.has('crownbreaker'));
      const honor = !!(window.game.earnedAchievements && window.game.earnedAchievements.has('Crownbreaker'));
      const g1 = pr ? pr.gracePoints : 0;
      const b1 = (dc && Array.isArray(dc.bursts)) ? dc.bursts.length : 0;
      // As above, grace has several payers on a boss kill — assert increase.
      return { ok: flag && honor && g1 > g0 && b1 === b0 + 1, flag, honor, g0, g1, b0, b1, hadCrown, hadWarrior };
    } catch (e) { return { ok: false, reason: String((e && e.message) || e).slice(0, 80) }; }
  });
  step('ascCrownfall', crownfall.ok, `flag=${crownfall.flag} honor=${crownfall.honor} grace=${crownfall.g0}->${crownfall.g1} burst=${crownfall.b0}->${crownfall.b1}`);

  // 11) Crownbreaker epilogue block (Rev 19:16) — flag carried into the ending
  await page.evaluate(() => { try { window.game.showEnding('glory'); } catch (e) {} });
  const epilogue = await waitFor(() => page.evaluate(() => {
    try {
      const epi = document.getElementById('tdq-crown-epilogue');
      const txt = (epi && epi.textContent) || '';
      if (epi && /Revelation 19:16/.test(txt) && /King of kings/.test(txt)) return { ok: true, txt: txt.slice(0, 140) };
      return null;
    } catch (e) { return null; }
  }));
  step('ascCrownEpilogue', !!(epilogue && epilogue.ok), (epilogue && epilogue.txt || '').slice(0, 100));
  await page.evaluate((prev) => {
    try {
      const ov = document.getElementById('ending-overlay');
      if (ov) ov.remove();
      const bov = document.getElementById('battle-overlay');
      if (bov) bov.remove();
      const bs = window.battleEncounters ? window.battleEncounters.battleSystem : null;
      if (bs) { bs.inBattle = false; bs.battleEnded = false; bs.playerHP = 100; bs.playerMP = 50; try { bs.enemies = bs.enemies.filter((e) => e && e.type !== 'hollow-crown'); } catch (e) {} }
      if (window.game) {
        try { window.game.flags.delete('crownbreaker'); } catch (e) {}
        try { if (!prev.hadCrown) window.game.earnedAchievements.delete('Crownbreaker'); } catch (e) {}
        try { if (!prev.hadWarrior) window.game.earnedAchievements.delete('Spiritual Warrior'); } catch (e) {}
        window.game.gameState = 'playing';
      }
      const pr = window.progressionSystem || window.progression;
      if (pr && typeof prev.g0 === 'number') pr.gracePoints = prev.g0;
      try {
        if (prev.cycle === null || prev.cycle === undefined) localStorage.removeItem('tdq_ngplus');
        else localStorage.setItem('tdq_ngplus', String(prev.cycle));
      } catch (e) {}
      const t = document.getElementById('tdq-gain');
      if (t) t.remove();
      try { localStorage.removeItem('tdq_discovered'); } catch (e) {}
      try { window.game.goToChapter(0, 0); } catch (e) {}
    } catch (e) {}
  }, { g0: crownfall.g0, cycle: null, hadCrown: crownfall.hadCrown, hadWarrior: crownfall.hadWarrior });
  await wait(3400); // flush crown victory endBattle + battleVictory grace toast before layout/PWA

  // 12) Heartbeat SFX wiring (low-HP class already covered; prove the thump exists + safe)
  const heartbeat = await page.evaluate(() => {
    try {
      const da = window.divineAudio;
      if (!da || typeof da.play !== 'function') return { ok: false, reason: 'no-audio' };
      const src = String(da.play);
      const hasCase = /heartbeat/.test(src);
      const m0 = da.muted;
      let noThrow = false;
      try { da.muted = true; da.play('heartbeat'); noThrow = true; } catch (e) { noThrow = false; }
      try { da.muted = m0; } catch (e) {}
      return { ok: hasCase && noThrow, hasCase, noThrow };
    } catch (e) { return { ok: false }; }
  });
  step('ascHeartbeat', heartbeat.ok, `case=${heartbeat.hasCase} safe=${heartbeat.noThrow}`);

  // --- Ascension XV: storm fury, crown mechanics, NG+ math, presentation polish (all cleaned) ---
  // 13) Storm lightning: RNG-gated sky flash inside the rain draw (canvas state; random stubbed + restored)
  const storm = await page.evaluate(() => {
    let origRandom = null;
    try {
      const dc = window.divineCosmos;
      if (!dc || typeof dc.draw !== 'function' || !dc.ctx) return { ok: false, reason: 'no-ctx' };
      origRandom = Math.random;
      let flashSeen = false;
      try {
        dc.setWeather('rain');
        dc.weather.level = 1; // full storm so the rain path renders immediately
        Math.random = () => 0; // force the dt*0.35 gate to fire
        for (let i = 0; i < 8; i++) {
          try { dc.draw(0.016); } catch (e) {}
          if (dc.lightning > 0.01) { flashSeen = true; break; }
        }
      } finally {
        try { Math.random = origRandom; } catch (e) {}
        try { dc.lightning = 0; } catch (e) {}
        try { dc.syncWeatherToChapter(window.game ? window.game.currentChapter : 0); } catch (e) {}
        try { for (let i = 0; i < 2; i++) dc.draw(0.016); } catch (e) {}
      }
      return { ok: flashSeen };
    } catch (e) {
      try { if (origRandom) Math.random = origRandom; } catch (_) {}
      return { ok: false };
    }
  });
  step('ascStormLightning', storm.ok, storm.reason || 'lightning charged in rain');

  // 14) Hollow Crown enrage: +8 damage below half HP via direct API (no RNG)
  const enrage = await page.evaluate(() => {
    try {
      const prev = localStorage.getItem('tdq_ngplus');
      localStorage.setItem('tdq_ngplus', '1');
      const ov = document.getElementById('battle-overlay');
      if (ov) ov.remove();
      const bs = window.battleEncounters.battleSystem;
      bs.inBattle = false; bs.battleEnded = false; bs.playerHP = 100; bs.playerMP = 50;
      try { bs.enemies = bs.enemies.filter((e) => e && e.type !== 'hollow-crown'); } catch (e) {}
      bs.startBattle('hollow-crown');
      const dmgBefore = bs.currentEnemy.damage; // 34 after cycle-1 scaling
      bs.currentEnemy.hp = Math.floor(bs.currentEnemy.maxHp * 0.4);
      bs.updateEnemyStats();
      const dmgAfter = bs.currentEnemy.damage;
      const flagged = bs.__crownEnraged === true;
      return { ok: dmgAfter === dmgBefore + 8 && flagged, dmgBefore, dmgAfter, prev };
    } catch (e) { return { ok: false, reason: String((e && e.message) || e).slice(0, 80) }; }
  });
  step('ascCrownEnrage', enrage.ok, `dmg ${enrage.dmgBefore}->${enrage.dmgAfter}`);
  await page.evaluate((prev) => {
    try {
      const ov = document.getElementById('battle-overlay');
      if (ov) ov.remove();
      const bs = window.battleEncounters.battleSystem;
      bs.inBattle = false; bs.battleEnded = false; bs.playerHP = 100; bs.playerMP = 50;
      try { bs.enemies = bs.enemies.filter((e) => e && e.type !== 'hollow-crown'); } catch (e) {}
      if (prev === null || prev === undefined) { try { localStorage.removeItem('tdq_ngplus'); } catch (e) {} }
      else { try { localStorage.setItem('tdq_ngplus', String(prev)); } catch (e) {} }
    } catch (e) {}
  }, enrage.prev === undefined ? null : enrage.prev);

  // 15) Stalk logic: the Crown hunts late-pilgrimage random encounters at cycle 1+ only (random stubbed)
  const stalk = await page.evaluate(() => {
    let origRandom = null;
    let prevCycle = null;
    try {
      const bs = window.battleEncounters.battleSystem;
      origRandom = Math.random;
      prevCycle = localStorage.getItem('tdq_ngplus');
      const clean = () => {
        try { const ov = document.getElementById('battle-overlay'); if (ov) ov.remove(); } catch (e) {}
        try { bs.inBattle = false; bs.battleEnded = false; bs.playerHP = 100; bs.playerMP = 50; } catch (e) {}
      };
      const scrubCrown = () => { try { bs.enemies = bs.enemies.filter((e) => e && e.type !== 'hollow-crown'); } catch (e) {} };
      // cycle 0, late pilgrimage, luckiest roll: pool stays crown-free, no stalk
      try { localStorage.removeItem('tdq_ngplus'); } catch (e) {}
      scrubCrown();
      window.game.currentChapter = 12;
      Math.random = () => 0;
      clean();
      bs.startBattle('random');
      const cycle0Type = bs.currentEnemy ? bs.currentEnemy.type : null;
      const pool0 = bs.enemies.some((e) => e && e.type === 'hollow-crown');
      clean();
      // cycle 1, late pilgrimage, luckiest roll: the Crown stalks
      localStorage.setItem('tdq_ngplus', '1');
      bs.startBattle('random');
      const stalkType = bs.currentEnemy ? bs.currentEnemy.type : null;
      const pool1 = bs.enemies.some((e) => e && e.type === 'hollow-crown');
      clean();
      // cycle 1, early pilgrimage, luckiest roll: no stalk (suites fight low chapters)
      window.game.currentChapter = 2;
      scrubCrown();
      bs.startBattle('random');
      const earlyType = bs.currentEnemy ? bs.currentEnemy.type : null;
      clean();
      return {
        ok: cycle0Type !== 'hollow-crown' && !pool0 && stalkType === 'hollow-crown' && pool1 && earlyType !== 'hollow-crown',
        cycle0Type, stalkType, earlyType, pool1, prevCycle
      };
    } catch (e) {
      return { ok: false, reason: String((e && e.message) || e).slice(0, 80), prevCycle };
    } finally {
      try { if (origRandom) Math.random = origRandom; } catch (e) {}
    }
  });
  step('ascStalkPool', stalk.ok, `c0=${stalk.cycle0Type} stalk=${stalk.stalkType} early=${stalk.earlyType}`);
  await page.evaluate((prev) => {
    try {
      const bs = window.battleEncounters.battleSystem;
      const ov = document.getElementById('battle-overlay');
      if (ov) ov.remove();
      bs.inBattle = false; bs.battleEnded = false; bs.playerHP = 100; bs.playerMP = 50;
      try { bs.enemies = bs.enemies.filter((e) => e && e.type !== 'hollow-crown'); } catch (e) {}
      if (!prev || prev.cycle === null || prev.cycle === undefined) { try { localStorage.removeItem('tdq_ngplus'); } catch (e) {} }
      else { try { localStorage.setItem('tdq_ngplus', String(prev.cycle)); } catch (e) {} }
      try { window.game.goToChapter(0, 0); } catch (e) {}
      if (window.game) window.game.gameState = 'playing';
    } catch (e) {}
  }, { cycle: stalk.prevCycle === undefined ? null : stalk.prevCycle });
  await wait(300);

  // 16) Crownfall visuals: the `crownfall` event raises letterbox bars + heaven flash + sky burst
  const crownVis = await page.evaluate(() => {
    try {
      const dc = window.divineCosmos;
      const b0 = (dc && Array.isArray(dc.bursts)) ? dc.bursts.length : 0;
      document.dispatchEvent(new CustomEvent('crownfall'));
      const top = document.getElementById('tdq-bar-top');
      const bot = document.getElementById('tdq-bar-bot');
      const bars = !!(top && bot && top.classList.contains('tdq-bar-show') && bot.classList.contains('tdq-bar-show'));
      const flashes = Array.from(document.querySelectorAll('div.fixed.inset-0')).filter((d) =>
        d.classList.contains('bg-yellow-400') || ((d.style && d.style.animation) || '').includes('screenFlash'));
      const b1 = (dc && Array.isArray(dc.bursts)) ? dc.bursts.length : 0;
      return { ok: bars && flashes.length > 0 && b1 === b0 + 1, bars, flashes: flashes.length, b0, b1 };
    } catch (e) { return { ok: false, reason: String((e && e.message) || e).slice(0, 80) }; }
  });
  step('ascCrownfallVisual', crownVis.ok, `bars=${crownVis.bars} flash=${crownVis.flashes} burst=${crownVis.b0}->${crownVis.b1}`);
  await page.evaluate(() => {
    try {
      document.querySelectorAll('div.fixed.inset-0.bg-yellow-400').forEach((d) => { try { d.remove(); } catch (e) {} });
      const top = document.getElementById('tdq-bar-top');
      const bot = document.getElementById('tdq-bar-bot');
      if (top) top.classList.remove('tdq-bar-show');
      if (bot) bot.classList.remove('tdq-bar-show');
    } catch (e) {}
  });

  // 17) NG+ scaling: regular foes scale +12%/cycle (cycle 0 is exactly 1.0x)
  const ngScale = await page.evaluate(() => {
    try {
      const prev = localStorage.getItem('tdq_ngplus');
      const bs = window.battleEncounters.battleSystem;
      const clean = () => {
        try { const ov = document.getElementById('battle-overlay'); if (ov) ov.remove(); } catch (e) {}
        try { bs.inBattle = false; bs.battleEnded = false; bs.playerHP = 100; bs.playerMP = 50; } catch (e) {}
      };
      const scrubCrown = () => { try { bs.enemies = bs.enemies.filter((e) => e && e.type !== 'hollow-crown'); } catch (e) {} };
      try { localStorage.removeItem('tdq_ngplus'); } catch (e) {}
      scrubCrown();
      clean();
      bs.startBattle('doubt'); // Shadow of Doubt: 50 HP / 8 DMG base
      const hp0 = bs.currentEnemy.hp, dmg0 = bs.currentEnemy.damage;
      clean();
      localStorage.setItem('tdq_ngplus', '1');
      scrubCrown();
      bs.startBattle('doubt');
      const hp1 = bs.currentEnemy.hp, dmg1 = bs.currentEnemy.damage;
      return {
        ok: hp0 === 50 && dmg0 === 8 && hp1 === Math.round(50 * 1.12) && dmg1 === Math.round(8 * 1.12),
        hp0, dmg0, hp1, dmg1, prev
      };
    } catch (e) { return { ok: false, reason: String((e && e.message) || e).slice(0, 80) }; }
  });
  step('ascNgScaling', ngScale.ok, `c0=${ngScale.hp0}/${ngScale.dmg0} c1=${ngScale.hp1}/${ngScale.dmg1}`);
  await page.evaluate((prev) => {
    try {
      const ov = document.getElementById('battle-overlay');
      if (ov) ov.remove();
      const bs = window.battleEncounters.battleSystem;
      bs.inBattle = false; bs.battleEnded = false; bs.playerHP = 100; bs.playerMP = 50;
      try { bs.enemies = bs.enemies.filter((e) => e && e.type !== 'hollow-crown'); } catch (e) {}
      if (prev === null || prev === undefined) { try { localStorage.removeItem('tdq_ngplus'); } catch (e) {} }
      else { try { localStorage.setItem('tdq_ngplus', String(prev)); } catch (e) {} }
      if (window.game) window.game.gameState = 'playing';
    } catch (e) {}
  }, ngScale.prev === undefined ? null : ngScale.prev);

  // 18) Puzzle feel: wrong answers shake the overlay, correct answers flash gold
  const feel = await page.evaluate(() => {
    try {
      const ps = window.puzzleSystem;
      if (!ps || typeof ps.submitAnswer !== 'function') return { ok: false, reason: 'no-ps' };
      const old = document.getElementById('puzzle-overlay');
      if (old) { try { old.remove(); } catch (e) {} }
      const hooked = !!(ps.submitAnswer.__tdqCine || ps.makeChoice.__tdqCine);
      const savedLen = ps.solvedPuzzles.length;
      const savedStats = { faith: window.game.playerStats.faith, wisdom: window.game.playerStats.wisdom, compassion: window.game.playerStats.compassion };
      const p = ps.puzzles.find((x) => x.id === 'solas_match');
      ps.currentPuzzle = null;
      ps.showPuzzle(p);
      const ov = document.getElementById('puzzle-overlay');
      if (!ov) return { ok: false, reason: 'no-overlay' };
      const correctIdx = p.options.findIndex((o) => o.correct);
      let wrongIdx = p.options.findIndex((o, i) => i !== correctIdx);
      if (wrongIdx < 0) wrongIdx = (correctIdx + 1) % p.options.length;
      ps.submitAnswer(wrongIdx);
      const shake = ov.classList.contains('tdq-wrong-shake');
      const stillOpen = !!document.getElementById('puzzle-overlay');
      ps.submitAnswer(correctIdx);
      const flash = ov.classList.contains('tdq-right-flash');
      // restore: drop the re-solve, silently resync stats (no toast), so later probes are unaffected
      try { ps.solvedPuzzles.length = savedLen; } catch (e) {}
      try {
        window.game.playerStats.faith = savedStats.faith;
        window.game.playerStats.wisdom = savedStats.wisdom;
        window.game.playerStats.compassion = savedStats.compassion;
        if (window.cinematic) window.cinematic._lastStats = { ...savedStats };
        window.game.updateStats();
      } catch (e) {}
      return { ok: hooked && shake && stillOpen && flash, hooked, shake, stillOpen, flash };
    } catch (e) { return { ok: false, reason: String((e && e.message) || e).slice(0, 80) }; }
  });
  step('ascPuzzleFeel', feel.ok, `hooked=${feel.hooked} shake=${feel.shake} flash=${feel.flash}`);
  await page.evaluate(() => {
    try { if (window.puzzles) window.puzzles.closePuzzle(); } catch (e) {}
    try { const ov = document.getElementById('puzzle-overlay'); if (ov) ov.remove(); } catch (e) {}
    try {
      document.querySelectorAll('div.fixed.top-4.right-4.bg-red-600').forEach((d) => { try { d.remove(); } catch (e) {} });
    } catch (e) {}
    if (window.game) window.game.gameState = 'playing';
  });

  // 19) Stat count-up: the tween always settles on the exact value
  const countStart = await page.evaluate(() => {
    try {
      const c = window.cinematic;
      if (!c || typeof c.tweenStat !== 'function') return { ok: false, reason: 'no-cine' };
      const faithEl = document.getElementById('faith');
      const faithTxt = document.getElementById('faith-text');
      if (!faithEl || !faithTxt) return { ok: false, reason: 'no-dom' };
      faithEl.textContent = '60';
      faithTxt.textContent = '60/100';
      c.tweenStat('faith', 73);
      return { ok: true };
    } catch (e) { return { ok: false, reason: String((e && e.message) || e).slice(0, 80) }; }
  });
  await wait(900); // 550ms tween + rAF slack (+250ms setTimeout safety net)
  // Poll for the settle (loaded renderers can starve rAF briefly).
  for (let i = 0; i < 12; i++) {
    const done = await page.evaluate(() => {
      try { return document.getElementById('faith').textContent === '73'; } catch (e) { return false; }
    });
    if (done) break;
    await wait(100);
  }
  const countEnd = await page.evaluate(() => {
    try {
      const faith = (document.getElementById('faith') || {}).textContent;
      const txt = (document.getElementById('faith-text') || {}).textContent;
      try { window.game.updateStats(); } catch (e) {} // resync DOM to live state
      return { faith, txt };
    } catch (e) { return { faith: null, txt: null }; }
  });
  step('ascCountUp', countStart.ok && countEnd.faith === '73' && countEnd.txt === '73/100',
    `faith=${countEnd.faith} txt=${countEnd.txt}`);

  // 20) Journey bar: width tracks (chapter+1)/total
  const jbar = await page.evaluate(() => {
    try {
      const c = window.cinematic;
      if (!c || typeof c.updateJourney !== 'function' || typeof c.chapterTotal !== 'function') return { ok: false };
      const fill = document.getElementById('tdq-journey-fill');
      if (!fill) return { ok: false, reason: 'no-bar' };
      c.updateJourney(9, 30);
      const w1 = fill.style.width;
      c.updateJourney(14, 30);
      const w2 = fill.style.width;
      try { c.updateJourney(window.game.currentChapter, c.chapterTotal()); } catch (e) {}
      // NB: CSS serializes "50.0%" back as "50%" — compare numerically.
      const n1 = parseFloat(w1), n2 = parseFloat(w2);
      return { ok: n1 === 33.3 && n2 === 50, w1, w2 };
    } catch (e) { return { ok: false }; }
  });
  step('ascJourneyBar', jbar.ok, `ch9=${jbar.w1} ch14=${jbar.w2}`);

  // 21) Loader veil: the boot veil is gone (dismissLoader removes it)
  const veil = await page.evaluate(() => {
    try { return { gone: !document.getElementById('tdq-loader') }; }
    catch (e) { return { gone: false }; }
  });
  step('ascLoaderVeil', veil.gone);

  // 22) Choice entrances: every choice button staggers in on chapter render
  await page.evaluate(() => { try { window.game.goToChapter(0, 0); } catch (e) {} });
  await wait(300);
  const entr = await page.evaluate(() => {
    try {
      const btns = document.querySelectorAll('#choices-container .choice-button');
      if (!btns.length) return { ok: false, n: 0, total: 0 };
      const n = Array.from(btns).filter((b) => b.classList.contains('tdq-choice-enter')).length;
      return { ok: n === btns.length && n > 0, n, total: btns.length };
    } catch (e) { return { ok: false }; }
  });
  step('ascChoiceEnter', entr.ok, `entered=${entr.n}/${entr.total}`);
  await page.evaluate(() => { try { if (window.game) window.game.gameState = 'playing'; } catch (e) {} });

  // 23) Dilemma A/B UI (permanent coverage): force the dilemma slot directly
  // (preset blessedCount=2; makeChoice increments to 3, and 3 % 4 === 3 while
  // 3 % 5 !== 0 so no doubling), resolve Measured by real click, then Bold,
  // then Escape-pill, then restore. Hermetic run: exact numbers.
  const dilSnap = await page.evaluate(() => {
    try {
      const g = window.game;
      return { stats: { ...g.playerStats }, ch: g.currentChapter, sc: g.currentScene || 0, blessed: g.blessedCount, momentum: { ...g.momentum } };
    } catch (e) { return null; }
  });
  const dilM = await page.evaluate(() => {
    try {
      const g = window.game;
      g.goToChapter(0, 0);
      g.playerStats.faith = 50; g.playerStats.wisdom = 50; g.playerStats.compassion = 50;
      g.blessedCount = 2; g.momentum = { streak: 0, last: null };
      g.makeChoice(0);
      return {
        modal: !!document.getElementById('tdq-dilemma'),
        bold: !!document.getElementById('tdq-dilemma-bold'),
        measured: !!document.getElementById('tdq-dilemma-measured'),
        pending: !!g.pendingDilemma
      };
    } catch (e) { return { err: String((e && e.message) || e).slice(0, 80) }; }
  });
  step('ascDilemmaModal', dilM.modal && dilM.bold && dilM.measured && dilM.pending, JSON.stringify(dilM));
  // The dilemma modal animates continuously, so Playwright's "stable element"
  // check can wait forever. The buttons are present and enabled; force it.
  await page.locator('#tdq-dilemma-measured').click({ force: true });
  await wait(800); // _completeChoice applies stats at 300ms, routes at 300+500ms
  // Poll for the routed position (navigation lands right at the wait boundary).
  const dilWant = await page.evaluate(() => {
    try {
      const c = window.game.storyChapters[0].scenes[0].choices[0];
      return typeof c.nextScene === 'number' ? '0:' + c.nextScene : String(c.next) + ':0';
    } catch (e) { return '1:0'; }
  });
  for (let i = 0; i < 15; i++) {
    const now = await page.evaluate(() => {
      try { return window.game.currentChapter + ':' + window.game.currentScene; } catch (e) { return '-1'; }
    });
    if (now === dilWant) break;
    await wait(100);
  }
  // Compute the expectation from the authored chapter instead of hardcoding
  // numbers. Chapter 0 is multi-scene now, so literal stats rot every time
  // the content is edited — which is how a "green" suite can hide a broken game.
  const dilMExp = await page.evaluate(() => {
    try {
      const g = window.game;
      const c = g.storyChapters[0].scenes[0].choices[0];
      const ATTRS = ['faith', 'wisdom', 'compassion'];
      // Include a statCheck branch: the probe pre-sets all stats to 50, and
      // makeChoice records which branch it took, so mirror that branch's
      // effects here (makeChoice merges them into choice.effects before the
      // dilemma math runs).
      let branchFx = { faith: 0, wisdom: 0, compassion: 0 };
      if (c.statCheck) {
        const lsc = g.lastStatCheck;
        const passed = lsc ? !!lsc.passed : (50 >= (c.statCheck.min || 0));
        const br = passed ? c.statCheck.pass : c.statCheck.fail;
        if (br && br.effects) for (const a of ATTRS) branchFx[a] = br.effects[a] || 0;
      }
      const attrs = ATTRS.map((a) => ({ a, v: (c.effects[a] || 0) + branchFx[a] }));
      const dom = attrs.slice().sort((x, y) => y.v - x.v)[0].a;
      // Start from 50s + the choice's own effects, then apply the dilemma rule
      // to those EFFECTS (resolveDilemma floors the effect at 0, not the stat).
      const out = { faith: 50, wisdom: 50, compassion: 50 };
      for (const x of attrs) out[x.a] += x.v;
      out[dom] += 6;                      // measured
      for (const a of ATTRS) out[a] -= (c.cost || {})[a] || 0;
      const dest = typeof c.nextScene === 'number' ? { ch: 0, sc: c.nextScene } : { ch: c.next };
      return { ...out, dom, dest };
    } catch (e) { return {}; }
  });
  const dilMEnd = await page.evaluate(() => {
    try {
      const s = window.game.playerStats;
      return { faith: s.faith, wisdom: s.wisdom, compassion: s.compassion, modalGone: !document.getElementById('tdq-dilemma'), pending: !!window.game.pendingDilemma, ch: window.game.currentChapter, sc: window.game.currentScene };
    } catch (e) { return {}; }
  });
  step('ascDilemmaMeasured',
    dilMEnd.faith === dilMExp.faith && dilMEnd.wisdom === dilMExp.wisdom
    && dilMEnd.compassion === dilMExp.compassion && dilMEnd.modalGone && !dilMEnd.pending
    && dilMEnd.ch === dilMExp.dest.ch && dilMEnd.sc === dilMExp.dest.sc,
    `got ${JSON.stringify(dilMEnd)} want faith=${dilMExp.faith} wis=${dilMExp.wisdom} comp=${dilMExp.compassion} at ${dilMExp.dest.ch}:${dilMExp.dest.sc} (dom=${dilMExp.dom})`);
  // Bold path: +12 dominant, -4 lowest (same attr here) = net +8.
  await page.evaluate(() => {
    try {
      const g = window.game;
      g.goToChapter(0, 0);
      g.playerStats.faith = 50; g.playerStats.wisdom = 50; g.playerStats.compassion = 50;
      g.blessedCount = 2; g.momentum = { streak: 0, last: null };
      g.makeChoice(0);
    } catch (e) {}
  });
  await wait(150);
  await page.locator('#tdq-dilemma-bold').click({ force: true });
  await wait(800);
  // Bold = +12 dominant, -4 lowest (floored at 0 gain when it is the same attr).
  const dilBExp = await page.evaluate(() => {
    try {
      const g = window.game;
      const c = g.storyChapters[0].scenes[0].choices[0];
      const ATTRS = ['faith', 'wisdom', 'compassion'];
      // Mirror the statCheck branch's effects (see dilMExp above).
      let branchFx = { faith: 0, wisdom: 0, compassion: 0 };
      if (c.statCheck) {
        const lsc = g.lastStatCheck;
        const passed = lsc ? !!lsc.passed : (50 >= (c.statCheck.min || 0));
        const br = passed ? c.statCheck.pass : c.statCheck.fail;
        if (br && br.effects) for (const a of ATTRS) branchFx[a] = br.effects[a] || 0;
      }
      const attrs = ATTRS.map((a) => ({ a, v: (c.effects[a] || 0) + branchFx[a] }));
      const dom = attrs.slice().sort((x, y) => y.v - x.v)[0].a;
      const low = attrs.slice().sort((x, y) => x.v - y.v)[0].a;
      const out = { faith: 50, wisdom: 50, compassion: 50 };
      for (const x of attrs) out[x.a] += x.v;
      // bold: +12 dominant; the lowest EFFECT drops by 4 but is floored at 0
      // (so a +2 effect becomes 0, not -2).
      const lowEffect = attrs.filter((x) => x.a === low)[0].v;
      out[dom] += 12;
      out[low] = 50 + Math.max(0, lowEffect - 4);
      for (const a of ATTRS) out[a] -= (c.cost || {})[a] || 0;
      return out;
    } catch (e) { return {}; }
  });
  const dilBEnd = await page.evaluate(() => {
    try {
      const s = window.game.playerStats;
      return { faith: s.faith, wisdom: s.wisdom, compassion: s.compassion, modalGone: !document.getElementById('tdq-dilemma') };
    } catch (e) { return {}; }
  });
  step('ascDilemmaBold',
    dilBEnd.faith === dilBExp.faith && dilBEnd.wisdom === dilBExp.wisdom
    && dilBEnd.compassion === dilBExp.compassion && dilBEnd.modalGone,
    `got ${JSON.stringify(dilBEnd)} want ${JSON.stringify(dilBExp)}`);
  // Escape parks the chrome as a reopen pill (never strands, never auto-picks).
  await page.evaluate(() => {
    try {
      const g = window.game;
      g.goToChapter(0, 0);
      g.blessedCount = 2; g.momentum = { streak: 0, last: null };
      g.makeChoice(0);
    } catch (e) {}
  });
  await wait(150);
  await page.keyboard.press('Escape');
  await wait(200);
  const dilPill = await page.evaluate(() => {
    try {
      return { modalGone: !document.getElementById('tdq-dilemma'), pill: !!document.getElementById('tdq-dilemma-pending'), pending: !!window.game.pendingDilemma };
    } catch (e) { return {}; }
  });
  step('ascDilemmaPill', dilPill.modalGone && dilPill.pill && dilPill.pending, JSON.stringify(dilPill));
  // Force-click: the pill is proven actionable (visible 207x43, topmost at
  // center) but loaded renderers can starve Playwright's stability checks;
  // force skips the frame-pair wait, the handler path stays real.
  await page.locator('#tdq-dilemma-pending').click({ force: true });
  // Poll: loaded renderers can take a beat to run the handler + paint.
  for (let i = 0; i < 25; i++) {
    const back = await page.evaluate(() => {
      try { return !!document.getElementById('tdq-dilemma'); } catch (e) { return false; }
    });
    if (back) break;
    await wait(100);
  }
  const dilReopen = await page.evaluate(() => {
    try { return { modal: !!document.getElementById('tdq-dilemma') }; } catch (e) { return {}; }
  });
  step('ascDilemmaReopen', dilReopen.modal === true, JSON.stringify(dilReopen));
  // Restore pre-dilemma world (stats, chapter, counters, chrome).
  await page.evaluate((snap) => {
    try {
      const g = window.game;
      if (snap) {
        g.playerStats.faith = snap.stats.faith;
        g.playerStats.wisdom = snap.stats.wisdom;
        g.playerStats.compassion = snap.stats.compassion;
        g.blessedCount = snap.blessed;
        g.momentum = snap.momentum;
      }
      g.pendingDilemma = null;
      ['tdq-dilemma', 'tdq-dilemma-pending', 'ending-overlay'].forEach((id) => {
        try { const el = document.getElementById(id); if (el) el.remove(); } catch (e) {}
      });
      try { g.goToChapter(snap ? snap.ch : 0, snap ? snap.sc : 0); } catch (e) {}
      try { g.updateStats(); } catch (e) {}
      g.gameState = 'playing';
    } catch (e) {}
  }, dilSnap);
  await wait(300);

  // --- Layout collision check: bottom-right row at mobile + desktop
  for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
    await page.setViewportSize(vp);
    await wait(200);
    const rects = await rectanglesFor(page, [
      '#devotions-btn', '#audio-toggle', '#ambient-toggle', '#settings-toggle',
      '#ritual-button', '#study-guide-btn'
    ]);
    const cornerRight = ['#devotions-btn', '#audio-toggle', '#ambient-toggle', '#settings-toggle'];
    const cornerLeft = ['#ritual-button', '#study-guide-btn'];
    let collide = false;
    for (let i = 0; i < cornerRight.length; i++) {
      for (let z = i + 1; z < cornerRight.length; z++) {
        if (overlaps(rects[cornerRight[i]], rects[cornerRight[z]])) { collide = true; break; }
      }
      if (collide) break;
    }
    for (let i = 0; i < cornerLeft.length; i++) {
      for (let z = i + 1; z < cornerLeft.length; z++) {
        if (overlaps(rects[cornerLeft[i]], rects[cornerLeft[z]])) { collide = true; break; }
      }
      if (collide) break;
    }
    step(`browserLayoutNoOverlap_${vp.width}`, !collide,
      JSON.stringify(Object.fromEntries(Object.entries(rects).map(([k, v]) => [k, v && { l: Math.round(v.left), t: Math.round(v.top), r: Math.round(v.right), b: Math.round(v.bottom) }]))));
  }

  // --- PWA offline: SW registers, precaches, and serves the app with no network
  const swReady = await page.evaluate(() =>
    navigator.serviceWorker && navigator.serviceWorker.ready ? navigator.serviceWorker.ready.then(() => true).catch(() => false) : false);
  step('browserSwRegisters', swReady);
  if (swReady) {
    await page.reload({ waitUntil: 'load' }); // let the SW control the page
    await wait(1500);
    const cached = await page.evaluate(async () => {
      const keys = await caches.keys();
      const name = keys.find((k) => k.startsWith('divine-quest-'));
      if (!name) return { keys, count: -1 };
      const cache = await caches.open(name);
      return { keys, name, count: (await cache.keys()).length };
    });
    step('browserSwPrecaches', cached.count >= 10, JSON.stringify(cached));
    await page.context().setOffline(true);
    await page.reload({ waitUntil: 'load' }).catch(() => {});
    await wait(600);
    const offline = await page.evaluate(() => ({
      title: document.title,
      story: (document.getElementById('story-text') || {}).textContent || '',
      game: !!window.game
    }));
    step('browserOfflineReload', offline.title.includes('The Divine Quest') && offline.story.trim().length > 50 && offline.game,
      JSON.stringify(offline));
    await page.context().setOffline(false);
    await page.reload({ waitUntil: 'load' });
  }

  // --- Gift-kept roads (Zelda/Metroid keys): sealed badge → click blocked →
  // gift grows → door stirs → road opens. Reset gives a deterministic zero
  // knowledge regardless of earlier play; chapter is restored after.
  await wait(1500);
  try {
    const prevCh = await page.evaluate(() => {
      window.GiftSystem.reset();
      const g = window.game;
      g.world.unlocked.add(13); // road open, gift key absent
      g.world.unlocked.add(14);
      if (document.getElementById('world-map')) document.getElementById('world-map').remove();
      window.worldMap.open();
      return g.currentChapter;
    });
    await wait(600);
    const s1 = await page.evaluate(() => {
      const li = document.querySelector('.tdq-map-node[data-node-i="13"]');
      return {
        badge: li ? li.querySelector('.node-badge').textContent : null,
        kept: li ? li.classList.contains('gift-locked') : false
      };
    });
    step('giftGateSeal', !!s1.kept && !!(s1.badge && s1.badge.includes('Knowledge')), JSON.stringify(s1));

    await page.click('.tdq-map-node[data-node-i="13"]').catch(() => {});
    await wait(500);
    const blocked = await page.evaluate((before) => ({
      ch: window.game.currentChapter,
      toast: document.body.textContent.includes('Gift Required'),
      mapOpen: !document.getElementById('world-map').classList.contains('hidden')
    }), prevCh);
    step('giftGateBlocks', blocked.ch === prevCh && blocked.toast && blocked.mapOpen, JSON.stringify(blocked));

    await page.evaluate(() => window.GiftSystem.gift('knowledge', 1));
    await wait(700);
    const s2 = await page.evaluate(() => {
      const li = document.querySelector('.tdq-map-node[data-node-i="13"]');
      return {
        badge: li ? li.querySelector('.node-badge').textContent : null,
        stir: document.body.textContent.includes('A Door Stirs'),
        burst: li ? li.classList.contains('tdq-stir') : false
      };
    });
    step('giftDoorStirs', !!(s2.badge && s2.badge.includes('Open')) && s2.stir && s2.burst, JSON.stringify(s2));

    await page.click('.tdq-map-node[data-node-i="13"]').catch(() => {});
    await wait(3200); // travel veil + arrival cinematic
    const arrived = await page.evaluate(() => window.game.currentChapter);
    step('giftGateEnter', arrived === 13, 'chapter=' + arrived);

    await page.evaluate((c) => { window.game.goToChapter(c, 0); }, prevCh);
    await wait(800);
  } catch (e) {
    step('giftGateProbe', false, e.message);
  }

  await page.setViewportSize({ width: 1280, height: 800 });
  const shotDir = path.join(os.tmpdir(), 'opencode', 'divine-quest-shots');
  const { mkdirSync } = await import('fs');
  mkdirSync(shotDir, { recursive: true });
  const shotPath = path.join(shotDir, 'browser-smoke.png');
  await page.screenshot({ path: shotPath, fullPage: true });
} catch (e) {
  errors.push({ type: 'browser-crash', message: e.message, stack: e.stack });
} finally {
  step('browserZeroConsoleErrors', consoleErrors.length === 0, consoleErrors.join(' | ').slice(0, 400));
  await browser.close();
  server.close();
}

const result = {
  errors,
  total: errors.length,
  probes: Object.keys(results).filter((k) => results[k]).length
};
console.log(JSON.stringify(result, null, 2));
process.exit(errors.length === 0 ? 0 : 1);