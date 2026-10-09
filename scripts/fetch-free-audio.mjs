// fetch-free-audio.mjs — opt-in free-audio fetcher template (1.8.0).
//
// NEVER called by build/lint/smoke. Run explicitly:
//   npm run assets:fetch
//
// Purpose: vendor CC0 / no-attribution loops + one-shots for later use,
// without hard-downloading binaries in build (Kenney sits behind JS,
// Pixabay needs a key — both fragile in CI). All URLs below are
// PLACEHOLDERS (commented). Uncomment + fill a key to actually fetch.
//
// Behaviour:
// - Creates assets/vendor/audio/ (git-ignored binaries live there).
// - Attempts each configured URL with a short timeout; any failure is
//   logged, never thrown.
// - Appends a run line to assets/ATTRIBUTION.md (fetch log section).
// - ALWAYS exits 0 (offline-safe). Never writes to sw.js precache;
//   SW stays v4 with zero new precache files this release.
//
// Run: node scripts/fetch-free-audio.mjs

import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DEST = join(ROOT, 'assets', 'vendor', 'audio');
const ATTRIB = join(ROOT, 'assets', 'ATTRIBUTION.md');

function log(msg) {
  try { console.log(`[assets:fetch] ${msg}`); } catch (e) {}
}

// ---------------------------------------------------------------------------
// PLACEHOLDER sources (commented — uncomment to enable).
// Kenney: CC0; upstream sits behind JS, so prefer the OpenGameArt mirror.
// Pixabay: needs a PIXABAY_KEY env var; no-attribution loops only.
// ---------------------------------------------------------------------------
// const KENNEY_MIRROR_FILES = [
//   // 'https://opengameart.org/sites/default/files/kenney_ui-audio.ogg',
// ];
// const PIXABAY_LOOPS = [
//   // { id: 'ambient-choir-loop', url: 'https://cdn.pixabay.com/download/audio/XXXX.mp3' },
// ];

const KENNEY_MIRROR_FILES = [];
const PIXABAY_LOOPS = [];

async function fetchWithTimeout(url, ms) {
  const ctrl = new AbortController();
  const t = setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, ms);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { 'User-Agent': 'the-divine-quest-asset-fetcher' }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    return buf;
  } finally {
    clearTimeout(t);
  }
}

async function main() {
  try { mkdirSync(DEST, { recursive: true }); } catch (e) {}
  const stamp = new Date().toISOString();
  let fetched = 0;
  let skipped = 0;

  const jobs = [];
  try {
    for (const u of KENNEY_MIRROR_FILES) jobs.push({ kind: 'kenney', url: u, name: String(u).split('/').pop() });
    for (const l of PIXABAY_LOOPS) jobs.push({ kind: 'pixabay', url: l.url, name: `${l.id || 'loop'}.mp3` });
  } catch (e) {}

  if (!jobs.length) {
    log('no sources configured (placeholders commented) — nothing to download. Offline-safe, exit 0.');
  }

  for (const j of jobs) {
    try {
      if (!j.url) { skipped++; continue; }
      // Pixabay guard: needs key, never hard-fail.
      if (j.kind === 'pixabay' && !process.env.PIXABAY_KEY) {
        log(`skip pixabay ${j.name} (no PIXABAY_KEY)`);
        skipped++;
        continue;
      }
      const data = await fetchWithTimeout(j.url, 15000);
      const out = join(DEST, j.name || 'loop.mp3');
      try { writeFileSync(out, data); fetched++; log(`wrote ${out} (${data.length} bytes)`); }
      catch (e) { log(`write failed ${j.name}: ${String((e && e.message) || e)}`); skipped++; }
    } catch (e) {
      log(`fetch failed ${j.name || j.url}: ${String((e && e.message) || e)} (non-fatal)`);
      skipped++;
    }
  }

  // Append a run line to ATTRIBUTION.md (fetch log, never breaks the file).
  try {
    if (existsSync(ATTRIB)) {
      const line = `\n- Fetch ${stamp}: ${fetched} fetched, ${skipped} skipped (opt-in \`npm run assets:fetch\`; offline-safe; no SW precache change).\n`;
      try {
        const cur = readFileSync(ATTRIB, 'utf8');
        if (!cur.includes('## Fetch log')) {
          appendFileSync(ATTRIB, `\n## Fetch log (opt-in, never precached)\n${line}`, 'utf8');
        } else {
          appendFileSync(ATTRIB, line, 'utf8');
        }
      } catch (e) {}
    }
  } catch (e) {}

  log(`done: ${fetched} fetched, ${skipped} skipped. Exit 0.`);
  process.exit(0);
}

main().catch((e) => {
  try { console.log(`[assets:fetch] non-fatal: ${String((e && e.message) || e)}`); } catch (_) {}
  process.exit(0);
});
