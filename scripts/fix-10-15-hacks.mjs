// One-shot cleanup of deepen-10-15.mjs: replace authoring hacks with valid
// direct values (memoryVerse must exist in content/verses.json; fruit must
// be one of the nine fruits; gift must be one of the listed gifts).
import { readFileSync, writeFileSync } from 'node:fs';

let s = readFileSync('scripts/deepen-10-15.mjs', 'utf8');

const fixes = [
  ["memoryVerse: '2 Corinthians 12:9'.replace('12:9', '15:8')", "memoryVerse: '2 Timothy 1:7'"],
  ["memoryVerse: 'Revelation 1:9'.replace('1:9', '22:13')", "memoryVerse: 'Revelation 22:13'"],
  ["memoryVerse: 'John 1:14'.replace('1:14', '14:6')", "memoryVerse: 'John 14:6'"],
  ["memoryVerse: 'Psalm 90:14'.replace('90:14', '86:5')", "memoryVerse: 'Psalm 86:5'"],
  ["memoryVerse: 'Matthew 11:28'.replace('11:28', '46:10')", "memoryVerse: 'Psalm 46:10'"],
  ["memoryVerse: 'Romans 13:14'.replace('13:14', '8:1')", "memoryVerse: 'Romans 8:1'"],
  ["memoryVerse: 'Romans 8:28'.replace('8:28', '8:23')", "memoryVerse: 'Romans 8:23'"],
  ["memoryVerse: '2 Corinthians 12:7'.replace('12:7', '15:8')", "memoryVerse: 'Ephesians 6:12'"],
  ["memoryVerse: 'Romans 1:17'.replace('1:17', '8:1')", "memoryVerse: 'Romans 8:1'"],
  ["memoryVerse: 'Hebrews 12:2'", "memoryVerse: 'Hebrews 12:1'"],
  ["fruit: 'healing'.replace('healing', 'goodness')", "fruit: 'goodness'"]
];

let applied = 0;
for (const [a, b] of fixes) {
  if (s.includes(a)) { s = s.split(a).join(b); applied++; }
  else console.log('NOT FOUND:', a.slice(0, 70));
}

// fruits must be one of: love joy peace patience kindness goodness faithfulness
// gentleness self-control — 'hope' is a gift, not a fruit. Fix remaining two.
s = s.split("gift: 'evangelism',\n          fruit: 'hope',\n          memoryVerse: 'Revelation 22:20'")
     .join("gift: 'evangelism',\n          fruit: 'joy',\n          memoryVerse: 'Revelation 22:20'");
s = s.split("gift: 'evangelism',\n          fruit: 'hope',\n          memoryVerse: 'Hebrews 12:1'")
     .join("gift: 'evangelism',\n          fruit: 'peace',\n          memoryVerse: 'Hebrews 12:1'");

writeFileSync('scripts/deepen-10-15.mjs', s);
const leftover = (s.match(/\.replace\(/g) || []).length;
const hopeFruit = (s.match(/fruit: 'hope'/g) || []).length;
console.log(`applied ${applied} fixes; leftover replace-hacks: ${leftover}; hope-as-fruit: ${hopeFruit}`);
