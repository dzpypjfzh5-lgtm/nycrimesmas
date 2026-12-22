// Static checks on every puzzle file. Run: node tests/validate-data.js
'use strict';
const fs = require('fs'), path = require('path');
global.CM_DATA = {};
const dir = path.join(__dirname, '../data');
fs.readdirSync(dir).filter(f => f.endsWith('.js') && f !== 'index.js').forEach(f => require(path.join(dir, f)));
const D = CM_DATA; let errors = 0, warns = 0;
const err = m => { errors++; console.log('ERROR ' + m); }, warn = m => { warns++; console.log('warn  ' + m); };
const dupes = a => a.filter((x, i) => a.indexOf(x) !== i);

if (D.yuledle) {
  const all = {};
  D.yuledle.forEach(c => {
    const w = c.words.trim().split(/\s+/);
    if (w.length !== 30) err(`yuledle ${c.id}: ${w.length} words`);
    [4, 5, 6, 7, 8].forEach(n => { const k = w.filter(x => x.length === n); if (k.length !== 6) err(`yuledle ${c.id}: ${k.length} words of length ${n}: ${k}`); });
    w.forEach(x => { if (!/^[A-Z]{4,8}$/.test(x)) err(`yuledle ${x}`); if (all[x]) err(`yuledle ${x} in ${all[x]} and ${c.id}`); all[x] = c.id; });
    Object.keys(c.notes || {}).forEach(n => { if (!w.includes(n)) err(`yuledle note for missing word ${n}`); });
  });
  console.log('yuledle   ', Object.keys(all).length, 'words');
}
if (D.birds) {
  const names = {};
  D.birds.forEach(p => {
    const w = p.g.flatMap(g => g.w);
    if (p.g.length !== 4 || p.g.some(g => g.w.length !== 4)) err(`birds ${p.id}: shape`);
    if (dupes(w).length) err(`birds ${p.id}: repeated ${dupes(w)}`);
    w.forEach(x => { if (x !== x.toUpperCase()) err(`birds ${p.id}: case ${x}`); if (Math.max(...x.split(/[ -]/).map(s => s.length)) > 14) warn(`birds ${p.id}: long ${x}`); });
    p.g.forEach(g => { if (names[g.n]) warn(`birds group "${g.n}" in ${names[g.n]} and ${p.id}`); names[g.n] = p.id; });
  });
  if (dupes(D.birds.map(p => p.id)).length) err('birds ids');
  console.log('birds     ', D.birds.length, 'boards');
}
if (D.tinsel) {
  D.tinsel.forEach(p => {
    const seen = new Set();
    p.w.concat([p.s]).forEach(e => {
      const cells = e.p; if (cells.map(i => p.grid[i]).join('') !== e.w) err(`tinsel ${p.id}: ${e.w} does not trace`);
      cells.forEach((c, i) => { if (seen.has(c)) err(`tinsel ${p.id}: cell reused`); seen.add(c); if (i) { const a = cells[i - 1]; if (Math.max(Math.abs(a % 6 - c % 6), Math.abs((a / 6 | 0) - (c / 6 | 0))) !== 1) err(`tinsel ${p.id}: ${e.w} jumps`); } });
    });
    if (seen.size !== 48 || p.grid.length !== 48) err(`tinsel ${p.id}: covers ${seen.size}`);
    const c = p.s.p, rows = c.map(i => i / 6 | 0), cols = c.map(i => i % 6);
    if (!((rows.includes(0) && rows.includes(7)) || (cols.includes(0) && cols.includes(5)))) err(`tinsel ${p.id}: garland does not span`);
    if (p.hints.split(' ').length < 40) warn(`tinsel ${p.id}: few hint words`);
  });
  if (dupes(D.tinsel.map(p => p.id)).length) err('tinsel ids');
  console.log('tinsel    ', D.tinsel.length, 'grids');
}
if (D.bee) {
  D.bee.forEach(h => { const L = h.c + h.o; if (new Set(L).size !== 7) err('bee letters ' + h.id);
    (h.a + ' ' + h.b).split(' ').forEach(w => { if (w.length < 4 || !w.includes(h.c) || [...w].some(c => !L.includes(c))) err(`bee ${h.id}: ${w}`); });
    if (!h.a.split(' ').includes(h.seed)) err('bee seed ' + h.id); });
  console.log('bee       ', D.bee.length, 'hives');
}
if (D.boxing) {
  D.boxing.forEach(b => { const at = {}; b.sides.forEach((s, i) => [...s].forEach(c => { at[c] = i; }));
    if (Object.keys(at).length !== 12) err('boxing letters ' + b.id);
    const ws = new Set(b.words.split(' '));
    ws.forEach(w => { for (let i = 0; i < w.length; i++) if (at[w[i]] === undefined || (i && at[w[i]] === at[w[i - 1]])) { err(`boxing ${b.id}: ${w}`); break; } });
    if (!b.sol.every(w => ws.has(w)) || b.sol[0].slice(-1) !== b.sol[1][0] || new Set(b.sol.join('')).size !== 12) err('boxing solution ' + b.id); });
  console.log('boxing    ', D.boxing.length, 'boxes');
}
if (D.sudoku) {
  D.sudoku.forEach(p => { if ([...p.g].some((c, i) => c !== '0' && c !== p.s[i])) err('sudoku ' + p.id);
    for (let i = 0; i < 9; i++) for (const f of [j => i * 9 + j, j => j * 9 + i, j => ((i / 3 | 0) * 3 + (j / 3 | 0)) * 9 + (i % 3) * 3 + j % 3]) if (new Set([...Array(9).keys()].map(j => p.s[f(j)])).size !== 9) err('sudoku rows ' + p.id); });
  console.log('sudoku    ', D.sudoku.length, 'grids');
}
module.exports = { D, err, warn, dupes, done() { console.log(errors ? `\n${errors} errors, ${warns} warnings` : `\nAll data valid (${warns} warnings)`); process.exitCode = errors ? 1 : 0; } };
if (fs.existsSync(path.join(__dirname, 'validate-more.js'))) require('./validate-more.js');
if (require.main === module) module.exports.done();
