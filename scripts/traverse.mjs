// traverse.mjs — visit all 30 chapters via goToChapter, assert each renders
// story text + at least one choice + a known verse ref. jsdom harness in the
// style of smoke-test.mjs. Does NOT touch smoke-test.mjs. Run: node scripts/traverse.mjs
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, '..', 'dist');
const html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
const bundleJs = fs.readFileSync(path.join(distDir, 'bundle.js'), 'utf-8');
const testHtml = html.replace('<script src="bundle.js"></script>', '');

const dom = new JSDOM(testHtml, {
  runScripts: 'dangerously',
  url: 'http://localhost/?hermetic=1',
  pretendToBeVisual: true,
  beforeParse(window) {
    window._smokeTestErrors = [];
    window.__TDQ_HERMETIC = true;
  },
});
const win = dom.window;
const doc = win.document;
win.confirm = () => false;
win.alert = () => {};
const scriptEl = doc.createElement('script');
scriptEl.textContent = bundleJs;
doc.body.appendChild(scriptEl);
await new Promise((r) => setTimeout(r, 3500));

const errors = [];
const chapters = win.game.storyChapters;
console.log(JSON.stringify({ chapters: chapters.length }));
for (let i = 0; i < chapters.length; i++) {
  try {
    win.game.goToChapter(i, 0);
    await new Promise((r) => setTimeout(r, 60));
    const story = (doc.getElementById('story-text') || {}).textContent || '';
    const choices = doc.querySelectorAll('#choices-container .choice-button').length;
    const ref = (doc.getElementById('scripture-reference') || {}).textContent || '';
    // close any dilemma modal without resolving (keeps blessedCount clean)
    const dm = doc.getElementById('tdq-dilemma');
    if (dm) dm.remove();
    win.game.pendingDilemma = null;
    const pill = doc.getElementById('tdq-dilemma-pending');
    if (pill) pill.remove();
    if (story.trim().length < 50) errors.push({ ch: i, why: `story-len=${story.trim().length}` });
    if (choices < 1) errors.push({ ch: i, why: `choices=${choices}` });
    if (!ref.trim()) errors.push({ ch: i, why: 'no-verse-ref' });
  } catch (e) {
    errors.push({ ch: i, why: 'throw:' + e.message });
  }
}
console.log(JSON.stringify({ errors, total: errors.length }, null, 1));
dom.window.close();
process.exit(errors.length ? 1 : 0);
