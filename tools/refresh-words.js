// Rebuilds the lists of accepted words in data/boxing.js and data/tinsel.js after a change to words.js,
// leaving every puzzle exactly as it is. Jingle Bee's full-score words stay put too (a player's rank depends on them);
// only its bonus words are updated. Usage: node tools/refresh-words.js [--write]
'use strict';
const fs = require('fs'), path = require('path'), { upTo, clean } = require('./words');
global.window = {}; global.CM_DATA = {};
const write = process.argv.includes('--write'), up = n => [...upTo(n)].map(w => w.toUpperCase()), fine = w => clean(w.toLowerCase());
const at = f => path.join(__dirname, '../data', f + '.js'), added = {}, gone = {};
const note = (was, now, where) => { const a = new Set(was), b = new Set(now); now.forEach(w => { if (!a.has(w)) (added[w] = added[w] || []).push(where); }); was.forEach(w => { if (!b.has(w)) (gone[w] = gone[w] || []).push(where); }); };
function save(f, list) { const s = fs.readFileSync(at(f), 'utf8'), head = s.slice(0, s.indexOf('= [') + 3); if (write) fs.writeFileSync(at(f), head + '\n' + list.map(o => '  ' + JSON.stringify(o)).join(',\n') + '\n];\n'); }

require(at('boxing')); const wide = up(60).filter(w => w.length >= 3);
CM_DATA.boxing.forEach(b => {
  const side = {}; b.sides.forEach((s, i) => [...s].forEach(c => { side[c] = i; })); const was = b.words.split(' ');
  const now = [...new Set(wide.filter(w => [...w].every((c, i) => side[c] !== undefined && (!i || side[c] !== side[w[i - 1]]))).concat(b.sol))].sort(); note(was, now, 'boxing ' + b.id); b.words = now.join(' ');
}); save('boxing', CM_DATA.boxing);

require(at('tinsel')); const W = 6, H = 8, trie = {}; up(50).filter(w => w.length >= 4 && w.length <= 9).forEach(w => { let n = trie; for (const c of w) n = n[c] = n[c] || {}; n.$ = 1; });
const near = i => { const r = []; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const X = i % W + x, Y = (i / W | 0) + y; if ((x || y) && X >= 0 && Y >= 0 && X < W && Y < H) r.push(Y * W + X); } return r; };
CM_DATA.tinsel.forEach(p => {
  const out = new Set(), theme = p.w.map(e => e.w).concat(p.s.w);
  (function go(cells, i, node, s) { cells.forEach(c => { const n = node[p.grid[c]]; if (i.has(c) || !n) return; if (n.$) out.add(s + p.grid[c]); go(near(c), new Set(i).add(c), n, s + p.grid[c]); }); })([...Array(W * H).keys()], new Set(), trie, '');
  const now = [...out].filter(w => !theme.includes(w)).sort(); note(p.hints.split(' '), now, 'tinsel ' + p.id); p.hints = now.join(' ');
}); save('tinsel', CM_DATA.tinsel);

require(at('bee')); const all = up(70);
CM_DATA.bee.forEach(h => {
  const L = h.c + h.o, A = h.a.split(' '), was = h.b ? h.b.split(' ') : []; A.filter(w => !fine(w)).forEach(w => console.log('full-score word now blocked, change by hand:', h.id, w));
  const now = [...new Set(was.filter(fine).concat(all.filter(w => w.length >= 4 && w.includes(h.c) && [...w].every(c => L.includes(c)) && !A.includes(w) && ['NIGGL', 'TITTE', 'TITTL', 'WHORL', 'MISHI', 'SWANK', 'PEDOM', 'RETAR', 'SAWN'].some(s => w.startsWith(s)))))].sort(); note(was, now, 'bee ' + h.id); h.b = now.join(' ');
}); save('bee', CM_DATA.bee);
const show = o => Object.keys(o).sort().map(w => w + (o[w].length > 1 ? ' ×' + o[w].length : '')).join(' ') || 'none';
console.log('added:', show(added)); console.log('removed:', show(gone)); if (!write) console.log('(dry run: add --write to save)');
