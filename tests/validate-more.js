// Extra checks for crosswords, pips and Snowed In levels (loaded by validate-data.js).
'use strict';
const { D, err, warn, dupes } = require('./validate-data.js');
['mini', 'filler', 'cryptic'].forEach(k => {
  if (!D[k]) return;
  D[k].forEach(p => {
    const num = {}; let n = 0, slots = 0;
    for (let i = 0; i < p.w * p.h; i++) { if (p.g[i] === '#') continue; const x = i % p.w, y = (i / p.w) | 0, at = (a, b) => a >= 0 && b >= 0 && a < p.w && b < p.h && p.g[b * p.w + a] !== '#';
      const A = !at(x - 1, y) && at(x + 1, y), Dn = !at(x, y - 1) && at(x, y + 1); if (A || Dn) num[++n] = { A, D: Dn }; slots += A + Dn; }
    if (slots !== p.a.length + p.d.length) err(`${k} ${p.id}: ${slots} entries, ${p.a.length + p.d.length} clues`);
    p.a.forEach(c => { if (!num[c[0]] || !num[c[0]].A) err(`${k} ${p.id} ${c[0]}A`); }); p.d.forEach(c => { if (!num[c[0]] || !num[c[0]].D) err(`${k} ${p.id} ${c[0]}D`); });
    p.a.concat(p.d).forEach(c => { if (!c[1]) err(`${k} ${p.id}: empty clue`); if (/—/.test(c[1])) warn(`${k} ${p.id}: em dash`); });
  });
  if (dupes(D[k].map(p => p.id)).length) err(k + ' ids');
  console.log(k.padEnd(10), D[k].length, 'crosswords');
});
if (D.pips) {
  D.pips.forEach(p => {
    const val = {}; p.s.forEach(([a, b], i) => { val[a] = p.v[i][0]; val[b] = p.v[i][1]; const same = p.d[i].slice().sort().join() === p.v[i].slice().sort().join(); if (!same) err(`pips ${p.id}: domino ${i}`); const ax = a % p.w, bx = b % p.w, ay = (a / p.w) | 0, by = (b / p.w) | 0; if (Math.abs(ax - bx) + Math.abs(ay - by) !== 1) err(`pips ${p.id}: split domino`); });
    const cells = p.r.flatMap(r => r.c); if (new Set(cells).size !== cells.length || cells.length !== p.d.length * 2 || cells.some(c => val[c] === undefined)) err(`pips ${p.id}: cells`);
    p.r.forEach(r => { const v = r.c.map(c => val[c]), s = v.reduce((a, b) => a + b, 0); const ok = { '=': new Set(v).size === 1, '!': new Set(v).size === v.length, s: s === r.n, '<': s < r.n, '>': s > r.n, '': true }[r.t]; if (!ok) err(`pips ${p.id}: rule ${r.t}${r.n}`); });
    if (p.w > 7) warn(`pips ${p.id}: ${p.w} wide`);
  });
  if (dupes(D.pips.map(p => p.id)).length || D.pips.length !== 45) err('pips count ' + D.pips.length);
  console.log('pips      ', D.pips.length, 'boards');
}
if (D.snood) {
  D.snood.forEach(l => l.rows.forEach((r, y) => { if (r.length !== (y % 2 ? 8 : 9)) err(`snood ${l.id} row ${y}`); if (/[^.a-gk]/.test(r)) err(`snood ${l.id} chars`); }));
  D.snood.forEach(l => { if (!(l.m >= 4 && l.m <= 8)) err(`snood ${l.id} meter`); if (!Array.isArray(l.p) || !(l.p[0] > 2 && l.p[1] > l.p[0])) err(`snood ${l.id} star targets`); });
  if (dupes(D.snood.map(p => p.id)).length) err('snood ids');
  console.log('snood     ', D.snood.length, 'levels');
}
// Every jumper's three-star target is one the pretend player has actually managed.
const jumpers = require('../js/games/jumper.js'), short = require('../tools/make-jumper.js').reachable();
short.forEach(id => err('jumper ' + id + ': three-star target out of reach'));
console.log('jumper    ', jumpers.IDS.length * jumpers.SIZES.length, 'jumpers');
