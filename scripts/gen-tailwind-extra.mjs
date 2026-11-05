// Generates Tailwind utility classes that are MISSING from the prebuilt
// vendor subset (assets/vendor/tailwind.min.css only ships a few color
// families). Matches the vendor's exact CSS-variable format so the
// supplements are indistinguishable from the real thing.
const PALETTE = {
  orange: { 50:'#fff7ed',100:'#ffedd5',200:'#fed7aa',300:'#fdba74',400:'#fb923c',500:'#f97316',600:'#ea580c',700:'#c2410c',800:'#9a3412',900:'#7c2d12',950:'#431407' },
  amber:  { 50:'#fffbeb',100:'#fef3c7',200:'#fde68a',300:'#fcd34d',400:'#fbbf24',500:'#f59e0b',600:'#d97706',700:'#b45309',800:'#92400e',900:'#78350f',950:'#451a03' },
  emerald:{ 50:'#ecfdf5',100:'#d1fae5',200:'#a7f3d0',300:'#6ee7b7',400:'#34d399',500:'#10b981',600:'#059669',700:'#047857',800:'#065f46',900:'#064e3b',950:'#022c22' },
  slate:  { 50:'#f8fafc',100:'#f1f5f9',200:'#e2e8f0',300:'#cbd5e1',400:'#94a3b8',500:'#64748b',600:'#475569',700:'#334155',800:'#1e293b',900:'#0f172a',950:'#020617' },
  cyan:   { 50:'#ecfeff',100:'#cffafe',200:'#a5f3fc',300:'#67e8f9',400:'#22d3ee',500:'#06b6d4',600:'#0891b2',700:'#0e7490',800:'#155e75',900:'#164e63',950:'#083344' },
};
const hex2rgb = (h) => [1,3,5].map(i => parseInt(h.slice(i,i+2),16));
const out = [];
for (const [fam, shades] of Object.entries(PALETTE)) {
  for (const [shade, hex] of Object.entries(shades)) {
    const [r,g,b] = hex2rgb(hex);
    const rgba = `rgba(${r},${g},${b}`;
    out.push(`.bg-${fam}-${shade}{--tw-bg-opacity:1;background-color:${rgba},var(--tw-bg-opacity))}`);
    out.push(`.text-${fam}-${shade}{--tw-text-opacity:1;color:${rgba},var(--tw-text-opacity))}`);
    out.push(`.border-${fam}-${shade}{--tw-border-opacity:1;border-color:${rgba},var(--tw-border-opacity))}`);
    out.push(`.from-${fam}-${shade}{--tw-gradient-from:${hex};--tw-gradient-stops:var(--tw-gradient-from),var(--tw-gradient-to, ${rgba}, 0))}`);
    out.push(`.to-${fam}-${shade}{--tw-gradient-to:${hex}}`);
    out.push(`.hover\\:bg-${fam}-${shade}:hover{--tw-bg-opacity:1;background-color:${rgba},var(--tw-bg-opacity))}`);
    out.push(`.hover\\:text-${fam}-${shade}:hover{--tw-text-opacity:1;color:${rgba},var(--tw-text-opacity))}`);
    out.push(`.hover\\:border-${fam}-${shade}:hover{--tw-border-opacity:1;border-color:${rgba},var(--tw-border-opacity))}`);
  }
}
console.log(out.join('\n'));
