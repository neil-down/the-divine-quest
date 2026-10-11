import { build } from 'esbuild';
import { copyFileSync, cpSync, mkdirSync, existsSync, readFileSync, readdirSync, writeFileSync, rmSync } from 'fs';
import { dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const outDir = `${__dirname}/dist`;
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

// bundle-entry.js imports every game module + the content bridge in load order;
// esbuild concatenates them into a single IIFE bundle.
build({
  entryPoints: [`${__dirname}/bundle-entry.js`],
  bundle: true,
  format: 'iife',
  outfile: `${outDir}/bundle.js`,
  minify: true,
  write: true,
}).then(() => {
  console.log('Build complete: dist/bundle.js');

  // Copy styles.css
  copyFileSync(`${__dirname}/styles.css`, `${outDir}/styles.css`);
  console.log('Copied styles.css -> dist/');
  if (existsSync(`${__dirname}/ascension.css`)) {
    copyFileSync(`${__dirname}/ascension.css`, `${outDir}/ascension.css`);
    console.log('Copied ascension.css -> dist/');
  }

  // Copy PWA + static files (deployed to the site root).
  ['pwa.js', 'sw.js', 'offline.html', 'manifest.webmanifest', 'cinematic-fx.js'].forEach((file) => {
    if (existsSync(`${__dirname}/${file}`)) {
      copyFileSync(`${__dirname}/${file}`, `${outDir}/${file}`);
      console.log(`Copied ${file} -> dist/`);
    }
  });

  // Copy vendor assets (self-hosted, offline-first). Wipe dist/assets first
  // so stale/renamed vendor files can never linger across rebuilds.
  if (existsSync(`${__dirname}/assets`)) {
    // Copy into a temp dir first, then swap. Wiping dist/assets up front meant
    // an interrupted or failing build left the site with NO assets at all, which
    // shipped silently as 404s on every vendored image and sound.
    const staging = `${outDir}/.assets-staging`;
    try { rmSync(staging, { recursive: true, force: true }); } catch (e) {}
    try {
      cpSync(`${__dirname}/assets`, staging, { recursive: true });
      const srcCount = (function count(d) {
        let n = 0;
        for (const e of readdirSync(d, { withFileTypes: true })) {
          n += e.isDirectory() ? count(`${d}/${e.name}`) : 1;
        }
        return n;
      })(`${__dirname}/assets`);
      const stagedCount = (function count(d) {
        let n = 0;
        for (const e of readdirSync(d, { withFileTypes: true })) {
          n += e.isDirectory() ? count(`${d}/${e.name}`) : 1;
        }
        return n;
      })(staging);
      if (stagedCount !== srcCount) {
        throw new Error(`asset copy incomplete: ${stagedCount}/${srcCount} files staged`);
      }
      try { rmSync(`${outDir}/assets`, { recursive: true, force: true }); } catch (e) {}
      cpSync(staging, `${outDir}/assets`, { recursive: true });
      console.log(`Copied assets/ -> dist/ (${stagedCount} files)`);
    } finally {
      // Staging must never survive into a deployable tree. Wrapping it in
      // finally means a failed copy cannot leave a duplicate copy of every
      // vendored asset inside dist/, which is what happened once already.
      try { rmSync(staging, { recursive: true, force: true }); } catch (e) {}
    }
  }

  // dist/index.html is derived from the SOURCE index.html (single source of
  // truth for markup/styles) with the dev module scripts swapped for the
  // bundled script.
  const srcHtml = readFileSync(`${__dirname}/index.html`, 'utf8');
  const distHtml = srcHtml
      .replace(/<script\s+src="[^"]*\.js"\s*><\/script>\s*/g, '')
      .replace('</body>', '    <script src="bundle.js"></script>\n</body>');
  writeFileSync(`${outDir}/index.html`, distHtml);
  console.log('Wrote dist/index.html referencing bundle.js');
}).catch((err) => {
  console.error('Build failed:', err);
  process.exit(1);
});