// balance.mjs — pure-math battle simulator (no DOM). Models the exact
// deterministic parts of battle-system.js useSkill/enemyTurn:
// weakness x2, defense max(1, dmg-floor(def/2)), pierce, combo (resets on any
// damage taken), deterministic crit every 3rd damaging hit, overcharge +4 at
// MP>=30, last-stand +5 at HP<=25, MP costs +2 regen/turn, heavy intent every
// 3rd enemy turn x1.5, mercy snipe (compassion at enemy HP<=8 wins).
// EXCLUDED (RNG): deceiver evasion, despair specials, debuffs/drains, boss
// enrage stat changes. Run: node scripts/balance.mjs
import { readFileSync } from 'node:fs';

const SKILLS = {
  prayer: { damage: 15, mpCost: 5, type: 'faith' },
  wisdom: { damage: 20, mpCost: 8, type: 'wisdom' },
  compassion: { damage: 14, mpCost: 3, type: 'compassion', heal: 8 },
  ultimate: { damage: 50, mpCost: 25, type: 'ultimate' },
  smite: { damage: 35, mpCost: 15, type: 'faith' },
  sword: { damage: 30, mpCost: 14, type: 'ultimate', pierce: true },
  sanctuary: { damage: 0, mpCost: 12, type: 'holy', heal: 25 },
};
const ENEMIES = [
  { name: 'Shadow of Doubt', hp: 50, damage: 8, weakness: 'faith' },
  { name: 'Beast of Ignorance', hp: 80, damage: 12, weakness: 'wisdom' },
  { name: 'Demon of Apathy', hp: 100, damage: 15, weakness: 'compassion' },
  { name: 'Archdemon of Despair', hp: 180, damage: 22, defense: 12, weakness: 'ultimate', boss: true },
  { name: 'Doubter', hp: 120, damage: 18, weakness: 'faith' },
  { name: 'Tempter', hp: 140, damage: 20, weakness: 'wisdom' },
  { name: 'Accuser', hp: 160, damage: 22, weakness: 'compassion' },
  { name: 'Pharisee', hp: 120, damage: 10, defense: 25, weakness: 'wisdom' },
  { name: 'Legion', hp: 170, damage: 18, defense: 10, weakness: 'faith' },
  { name: 'False Prophet', hp: 130, damage: 14, defense: 8, weakness: 'ultimate' },
  { name: 'The Deceiver', hp: 130, damage: 16, weakness: 'wisdom' },
  { name: 'The Accuser', hp: 150, damage: 18, weakness: 'compassion' },
  { name: 'The Sorrower', hp: 120, damage: 14, weakness: 'faith' },
  { name: 'The Rationalist', hp: 110, damage: 16, weakness: 'faith' },
  { name: 'The Scoffer', hp: 100, damage: 14, weakness: 'compassion' },
  { name: 'The Indoctrinator', hp: 130, damage: 12, defense: 8, weakness: 'wisdom' },
  { name: 'Hollow Crown (NG+1)', hp: 291, damage: 34, weakness: 'ultimate', boss: true },
];
const MATCH = { faith: 'prayer', wisdom: 'wisdom', compassion: 'compassion', ultimate: 'ultimate' };

function playerHit(skillName, st, enemy) {
  const sk = SKILLS[skillName];
  if (st.mp < sk.mpCost) return { ok: false, reason: 'mp' };
  st.mp -= sk.mpCost;
  let over = false;
  if (st.mp + sk.mpCost >= 30 && sk.damage > 0) { st.mp = Math.max(0, st.mp - 8); over = true; }
  if (st.php <= 25 && sk.damage > 0) st.dmgBonus = 5; else st.dmgBonus = 0;
  let dmg = sk.damage;
  if (!sk.pierce) dmg = Math.max(1, dmg - Math.floor((enemy.defense || 0) / 2));
  if (sk.type === enemy.weakness) dmg *= 2;
  if (st.combo > 0) dmg = Math.floor(dmg * (1 + st.combo * 0.1));
  dmg += st.dmgBonus;
  st.hits += sk.damage > 0 ? 1 : 0;
  if (sk.damage > 0 && st.hits % 3 === 0) dmg = Math.round(dmg * 1.5);
  if (over) dmg += 4;
  st.combo++;
  if (sk.heal) st.php = Math.min(100, st.php + sk.heal);
  return { ok: true, dmg };
}

const CDS = { prayer: 0, wisdom: 0, compassion: 0, ultimate: 3, smite: 1, sword: 2, sanctuary: 2 };

// rotation: array of skill names, repeats; 'M' = mercy snipe if enemy<=8HP else first skill
function simulate(enemy, rotation) {
  const st = { php: 100, mp: 50, hits: 0, combo: 0, dmgBonus: 0, turns: 0, taken: 0, mercy: false, oom: false };
  const cds = {};
  let ehp = enemy.hp;
  let eTurn = 0;
  const seq = rotation.length ? rotation : ['prayer'];
  let ri = 0;
  while (ehp > 0 && st.turns < 60) {
    let sk = seq[ri % seq.length]; ri++;
    if (ehp <= 8 && st.mp >= 3) { // mercy snipe
      st.mp -= 3; st.mercy = true; ehp = 0; st.turns++; break;
    }
    if (((cds[sk] || 0) > 0 || st.mp < SKILLS[sk].mpCost) && sk !== 'prayer') sk = 'prayer'; // fallback
    if (((cds[sk] || 0) > 0 || st.mp < SKILLS[sk].mpCost)) { st.oom = true; break; }
    const r = playerHit(sk, st, enemy);
    if (!r.ok) { st.oom = true; break; }
    if (CDS[sk] > 0) cds[sk] = CDS[sk];
    ehp -= r.dmg;
    st.turns++;
    if (ehp <= 0) break;
    for (const k of Object.keys(cds)) if (cds[k] > 0) cds[k]--;
    eTurn++;
    const heavy = eTurn % 3 === 0;
    let ed = heavy ? Math.round(enemy.damage * 1.5) : enemy.damage;
    st.php -= ed; st.taken += ed;
    if (ed >= 15) st.combo = 0;
    st.mp = Math.min(50, st.mp + 3);
    if (st.php <= 0) break;
  }
  return { ...st, win: ehp <= 0 && st.php > 0, ehpLeft: Math.max(0, ehp) };
}

const ROTS = {
  prayer: ['prayer'],
  match: null, // per-enemy weakness skill
  smiteWeave: ['smite', 'prayer'],
  swordWeave: ['sword', 'prayer'],
  swordSanct: ['sword', 'prayer', 'sanctuary'],
  bossRun: ['ultimate', 'sword', 'sanctuary', 'prayer'],
  ultOpen: ['ultimate', 'MATCH'],
};
const rows = [];
for (const e of ENEMIES) {
  const r = { enemy: `${e.name} (${e.hp}HP/${e.damage})` };
  for (const [rn, seq] of Object.entries(ROTS)) {
    const s = seq === null ? [MATCH[e.weakness]] : seq.map((x) => (x === 'MATCH' ? MATCH[e.weakness] : x));
    const o = simulate(e, s);
    r[rn] = `${o.win ? 'WIN' : o.oom ? 'OOM' : 'DIE'} t=${o.turns} taken=${o.taken} mp=${o.mp}${o.mercy ? ' mercy' : ''}`;
  }
  rows.push(r);
}
console.log(JSON.stringify(rows, null, 1));
