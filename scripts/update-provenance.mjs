// Refresh content/provenance.json checksums so silent canon corruption is
// detectable. Run after an intentional verse/asset update:
//   node scripts/update-provenance.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PATH = join(ROOT, 'content', 'provenance.json');

const meta = JSON.parse(readFileSync(PATH, 'utf8'));

let changed = 0;
for (const rel of Object.keys(meta.files)) {
  const abs = join(ROOT, rel);
  let buf;
  try {
    buf = readFileSync(abs);
  } catch (e) {
    console.error(`MISSING: ${rel}`);
    process.exit(1);
  }
  // Hash the LF-normalised text so checksums match on Windows and CI alike.
  const text = buf.toString('utf8').replace(/\r\n/g, '\n');
  const sha256 = createHash('sha256').update(text).digest('hex');
  const bytes = Buffer.byteLength(text, 'utf8');
  const entry = meta.files[rel];
  if (entry.sha256 !== sha256 || entry.bytes !== bytes) {
    console.log(`updated ${rel} (${entry.bytes || 0} -> ${bytes} bytes)`);
    entry.sha256 = sha256;
    entry.bytes = bytes;
    changed++;
  }
}

meta.updated = new Date().toISOString().slice(0, 10);
writeFileSync(PATH, JSON.stringify(meta, null, 2) + '\n');
console.log(changed ? `provenance: ${changed} file(s) rehashed` : 'provenance: all checksums current');