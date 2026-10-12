// Score regression test: proves the generative music is real, themed and
// deterministic. A source-only check cannot do this - it runs the module, but
// only a browser can tell you whether a WebAudio oscillator ever fired.
//
//   node scripts/music-smoke.mjs
import { chromium } from 'playwright';
import { createServer } from 'http';
import { readFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg' };

// All roots from the source that the game can actually reach.
const AEOLIAN = [0, 2, 3, 5, 7, 8, 10];

const results = [];
const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${d ? '  ' + d : ''}`); };

const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/') p = '/index.html';
  const f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !existsSync(f)) { res.writeHead(404); res.end('x'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  res.end(await readFile(f));
});

const PORT = Number(process.env.MUSIC_SMOKE_PORT || 18988);
const browser = await chromium.launch({ headless: true });

try {
  await new Promise((r) => server.listen(PORT, r));
  const page = await browser.newPage({ viewport: { width: 1100, height: 1000 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto(`http://localhost:${PORT}/index.html?hermetic=1`, { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  // divineAudio starts on a REAL click/keydown (audio.js wires once-listeners
  // for both). A forced click skips that path, so use a real one, then click
  // the game's start button to be safe.
  await page.mouse.click(400, 400);
  await page.waitForTimeout(400);
  await page.keyboard.press('e');
  await page.waitForTimeout(600);
  await page.locator('#btn-start').click().catch(() => {});
  await page.waitForTimeout(1200);
  const hasCtx = await page.evaluate(() => !!(window.divineAudio && window.divineAudio.ctx));
  if (!hasCtx) await page.mouse.click(400, 400);
  await page.waitForTimeout(500);

  check('score module loads', await page.evaluate(() => !!window.tdqMusic));

  const probe = await page.evaluate(async () => {
    const log = [];
    const A = window.divineAudio;
    if (!A || !A.ctx) return { noAudio: true };
    const real = A.ctx.createOscillator.bind(A.ctx);
    A.ctx.createOscillator = function () {
      const o = real();
      const s = o.start.bind(o);
      o.start = function (t) { try { log.push(o.frequency.value); } catch (e) {} return s(t); };
      return o;
    };
    window.tdqMusic.setIntensity(0);
    window.tdqMusic.setTheme('grace', 'A seed for the score.');
    window.tdqMusic.start();
    await new Promise((r2) => setTimeout(r2, 8000));
    window.tdqMusic.stop();
    return { freqs: log, n: log.length };
  });

  check('score actually schedules oscillators', probe.n > 0, `${probe.n} notes`);
  const off = (probe.freqs || []).filter((f) => {
    if (f < 60) return false;
    const semi = Math.round(12 * Math.log2(f / 261.63));
    return !AEOLIAN.includes(((semi % 12) + 12) % 12);
  });
  check('every note is in the theme scale', off.length === 0, off.length ? off.join(',') : '');

  const det = await page.evaluate(async () => {
    window.tdqMusic.setTheme('prayer', 'exact same scene text');
    const a = JSON.stringify(window.tdqMusic._state());
    window.tdqMusic.setTheme('worship', 'different');
    window.tdqMusic.setTheme('prayer', 'exact same scene text');
    return { same: a === JSON.stringify(window.tdqMusic._state()), theme: window.tdqMusic.themeName() };
  });
  check('same scene text reproduces the score', det.same, det.theme);

  const themed = await page.evaluate(async () => {
    window.game.goToChapter(9, 0);
    await new Promise((r2) => setTimeout(r2, 400));
    const st = window.tdqMusic._state();
    return { theme: window.tdqMusic.themeName(), scale: st.scale };
  });
  check('chapter theme drives the mode', themed.theme === 'Watch' && themed.scale === 'phrygian', JSON.stringify(themed));

  const gated = await page.evaluate(() => {
    window.tdqMusic.start();
    const on = window.tdqMusic.isPlaying();
    window.settings.setVoice(false);
    const offState = window.tdqMusic.isPlaying();
    window.settings.setVoice(true);
    const onAgain = window.tdqMusic.isPlaying();
    window.tdqMusic.stop();
    return { on, offState, onAgain };
  });
  check('voice toggle gates the score', gated.on && !gated.offState && gated.onAgain, JSON.stringify(gated));

  check('no page errors', errors.length === 0, errors.slice(0, 1).join(' | '));
} catch (e) {
  check('suite did not crash', false, String((e && e.message) || e).slice(0, 140));
} finally {
  await browser.close();
  server.close();
}

const failed = results.filter((x) => !x).length;
console.log('');
console.log(`score: ${results.length - failed}/${results.length}`);
process.exit(failed ? 1 : 0);