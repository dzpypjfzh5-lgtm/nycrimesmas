/* Builds data/snood.js and plays every level with a simple bot to check it can be cleared.
   node tools/make-snood.js 20 0 12      tune levels 0 to 11 and try each one 20 times (slices can run side by side)
   node tools/make-snood.js --merge      join the slices into data/snood.js
   node tools/make-snood.js --press 0 12 then set the pressure and the star targets on levels 0 to 11 of data/snood.js, and --merge again */
const G = require('../js/games/snowed-logic.js'), fs = require('fs'), path = require('path');
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const W = r => r % 2 ? 8 : 9, X = (r, c) => c + (r % 2 ? 1 : .5);
// Pattern: colour every cell in n rows by a function of (row, column, x position).
const pat = (n, f) => Array.from({ length: n }, (_, r) => Array.from({ length: W(r) }, (_, c) => f(r, c, X(r, c)) || '.').join(''));
// Clumps: random patches of two to four matching pieces.
const clumps = (n, k, seed, coal) => { const q = rng(seed), rows = []; for (let r = 0; r < n; r++) { let s = ''; for (let c = 0; c < W(r); c++) { const up = r ? [rows[r - 1][r % 2 ? c : c - 1], rows[r - 1][r % 2 ? c + 1 : c]].filter(v => v && v !== 'k') : [], z = q(); s += coal && r > 0 && q() < coal ? 'k' : c && z < .3 && s[c - 1] !== 'k' ? s[c - 1] : up.length && z < .52 ? up[Math.floor(q() * up.length)] : k[Math.floor(q() * k.length)]; } rows.push(s); } return rows; };
const over = (rows, f) => rows.map((s, r) => [...s].map((v, c) => { const z = f(r, c, X(r, c), v); return z === undefined ? v : z; }).join(''));
const CH = ['Front Garden', 'Santa’s Grotto', 'Frozen Pond', 'Blizzard Peak'];
const L = [
  // Front Garden: three and four characters, a slow meter
  [0, 'First Flakes', 9, pat(4, (r, c, x) => 'abd'[Math.floor(x / 3)])],
  [0, 'Fairy Lights', 9, ['adbadbadb', 'adbadbad', 'a..b..d..', 'a..b..d.', '...b.....']],
  [0, 'Icicles', 9, pat(6, (r, c, x) => { const k = Math.floor(x / 1.5); return r <= [5, 2, 4, 3, 5, 1][k] ? 'abdabd'[k] : ''; })],
  [0, 'Bunting', 9, pat(5, (r, c, x) => { const m = x % 3; return r < 1 || Math.abs(m - 1.5) < 1.6 - r * .42 ? 'bda'[Math.floor(x / 3)] : ''; })],
  [0, 'Candy Stripes', 9, pat(5, (r, c, x) => 'aagg'[Math.floor(x + r * .5) % 4])],
  [0, 'Oh Christmas Tree', 9, ['....d....', '...bb...', '...bab...', '..bbbb..', '..bdbab..', '.bbbbbb.', '.babdbab.', 'bbbbbbbb', '....e....']],
  [0, 'Two Turtle Doves', 9, ['ggg...ggg', 'gdg..gdg', '.gg...gg.', '.aa..aa.', '.a.....a.']],
  [0, 'Stockings', 9, ['.gg...gg.', '.aa..bb.', '.aa...bb.', '.aa..bb.', '.aaa..bbb', '..aa..bb']],
  [0, 'Snowdrift', 9, pat(6, (r, c, x) => r <= 2 + 2.6 * Math.sin(x * .62) ? 'gbda'[(r + Math.floor(x / 2.3)) % 4] : '')],
  [0, 'Bauble', 9, pat(8, (r, c, x) => { const y = r * G.RH, d = Math.hypot(x - 4.5, y - 3.9); return r === 0 ? (Math.abs(x - 4.5) < 1.1 ? 'd' : '') : d < 3.25 ? (r % 3 === 1 ? 'g' : r % 3 === 2 ? 'a' : 'b') : ''; })],
  [0, 'Paper Chain', 8, pat(5, (r, c, x) => 'abdg'[Math.floor((x + r * 1.5) / 2) % 4])],
  [0, 'Whole Street', 8, clumps(6, 'abdg', 11)],
  // Santa's Grotto: five characters
  [1, 'Workbench', 8, clumps(6, 'abdeg', 21)],
  [1, 'Bell Tower', 8, ['....b....', '...bb...', '...ddd...', '..dddd..', '..dedde..', '..eddd..', '.dddeddd.', 'aaaaaaaa', '...eee...']],
  [1, 'Reindeer Stalls', 8, pat(6, (r, c, x) => { const k = Math.floor(x / 1.8); return k % 2 ? 'e' : r % 2 ? 'abd'[k / 2 % 3] : 'dab'[k / 2 % 3]; })],
  [1, 'Gift Pile', 8, ['aabb.ddee', 'aabbddee', 'gg.aabbdd', 'ggaabbdd', '..ee.gg..', '..eegg..']],
  [1, 'Gingerbread House', 8, pat(8, (r, c, x) => { const y = r; if (y < 4) return Math.abs(x - 4.5) <= y * 1.05 + .6 ? (y % 2 ? 'g' : 'a') : ''; return x > 1 && x < 8 ? (Math.abs(x - 4.5) < .9 && y > 5 ? 'd' : 'e') : ''; })],
  [1, 'Elf Shift Change', 8, pat(6, (r, c, x) => (r + c) % 3 === 0 ? 'b' : 'gade'[(r >> 1) + (c >> 2) & 3])],
  [1, 'Wreath', 8, pat(9, (r, c, x) => { const d = Math.hypot(x - 4.5, r * G.RH - 3.45); return d < 4 && d > 1.7 ? ((Math.floor(x * 1.3) + r) % 4 === 0 ? 'a' : (r + c) % 7 === 0 ? 'd' : 'b') : ''; })],
  [1, 'Conveyor Belt', 8, pat(6, (r, c, x) => 'abdeg'[(Math.floor(x / 1.8) + (r >> 1) * 2) % 5])],
  [1, 'Star Over the Shed', 8, ['..d...d..', '...ddd..'.slice(0, 8), '.ddddddd.', '..dddd..', '...dgd...', '..d..d..', 'aaeebbgga', 'aeebbgga'].map((s, r) => s.slice(0, W(r)))],
  [1, 'Naughty List', 7, over(clumps(6, 'abdeg', 34), (r, c) => r === 3 && c % 3 === 1 ? 'k' : undefined)],
  [1, 'Hot Chocolate', 7, pat(8, (r, c, x) => r === 0 ? 'g' : r === 1 ? 'eg'[c % 2] : r < 7 ? (x > .9 && x < 6.8 ? (r === 4 ? 'a' : r % 2 ? 'e' : 'd') : r > 1 && r < 6 && (r === 2 || r === 5 || x > 7.8) && x > 6.8 ? 'b' : '') : '')],
  [1, 'Christmas Eve Rush', 7, clumps(7, 'abdeg', 47)],
  // Frozen Pond: six characters and coal
  [2, 'Thin Ice', 7, over(clumps(6, 'abcdeg', 51), (r, c) => r === 5 ? (c % 2 ? undefined : '.') : undefined)],
  [2, 'Penguin Parade', 7, pat(6, (r, c, x) => (r % 2 ? 'cg' : 'gc')[Math.floor(x / 1.5) % 2 ? 0 : 1] === 'c' ? 'c' : 'gabd'[r >> 1 & 3])],
  [2, 'Coal Seam', 7, over(clumps(7, 'abcde', 53), (r, c) => r === 2 && (c === 1 || c === 7) ? 'k' : undefined)],
  [2, 'Skating Loop', 7, pat(8, (r, c, x) => { const d = Math.hypot((x - 4.5) / 1.15, r * G.RH - 3); return d > 3.7 ? '' : d > 2.6 ? 'c' : d > 1.5 ? 'd' : 'ga'[c % 2]; })],
  [2, 'Snowman', 7, ['..ccccc..', '...ccc..', '..ggggg..', '..gkgkg.', '..ggegg..', '.aaaaaa.', 'ggggggggg', 'gggkgggg', 'ggggggggg'].map((s, r) => s.slice(0, W(r)))],
  [2, 'Black Ice', 7, clumps(7, 'abcdeg', 57, .07)],
  [2, 'Frozen Pipes', 7, pat(8, (r, c, x) => { const k = Math.floor(x / 1.29); return r <= [7, 4, 6, 3, 6, 4, 7][Math.min(6, k)] ? 'cagbdce'[Math.min(6, k)] : ''; })],
  [2, 'Igloo', 7, pat(7, (r, c, x) => r === 0 ? 'c' : x < .4 + r * .12 ? '' : r > 3 && Math.abs(x - 4.5) < 1.3 ? 'k' : 'gcg'[(r + (Math.floor(x / 1.5))) % 3] === 'g' ? 'g' : 'ad'[r % 2])],
  [2, 'Shiver Me Timbers', 7, over(clumps(7, 'abcdef', 60), (r, c) => (r === 4 && c % 4 === 2) ? 'k' : undefined)],
  [2, 'Prancer’s Shortcut', 7, pat(7, (r, c, x) => 'eacebd'[(Math.floor((x + r) / 1.6)) % 6])],
  [2, 'Hole in One', 7, over(clumps(7, 'abcdeg', 62), (r, c, x) => Math.hypot(x - 4.5, r * G.RH - 4) < 1.6 ? '.' : undefined)],
  [2, 'Deep Freeze', 6, clumps(8, 'abcdeg', 64, .05)],
  // Blizzard Peak: all seven, more coal, a quick meter
  [3, 'Base Camp', 7, clumps(7, 'abcdefg', 71, .03)],
  [3, 'Haunted Chairlift', 7, pat(8, (r, c, x) => { const k = Math.floor(x / 1.5); return r < 2 ? 'f' : k % 2 === 0 && r < 8 ? 'fcd'[(r >> 1) % 3] : r === 2 ? 'a' : ''; })],
  [3, 'Avalanche', 7, pat(8, (r, c, x) => r <= x * .85 + .5 ? 'gcfdabe'[(Math.floor((x - r * .5 + 9) / 1.4)) % 7] : '')],
  [3, 'Coal in Every Stocking', 7, over(clumps(8, 'abcdeg', 74), (r, c) => r > 1 && r < 7 && (r * 5 + c * 3) % 13 === 0 ? 'k' : undefined)],
  [3, 'Northern Lights', 7, pat(8, (r, c, x) => 'bcfgdb'[Math.floor((r + 1.3 * Math.sin(x * .9) + 1.4) / 1.6) % 6])],
  [3, 'Yeti', 7, ['.ggggggg.', 'gggggggg', 'ggkgggkgg', 'gggccggg', 'ggaaaaagg', 'ggakkagg', 'gggaaaggg', '.ff..ff.']],
  [3, 'Crevasse', 6, over(clumps(8, 'abcdefg', 77), (r, c, x) => Math.abs(x - 4.5 + Math.sin(r) * .8) < .9 && r > 0 ? '.' : undefined)],
  [3, 'Sleigh Wreck', 6, clumps(8, 'abcdefg', 78, .07)],
  [3, 'Ghouls Aloud', 6, pat(8, (r, c, x) => (Math.floor(x / 1.5) + (r >> 1)) % 2 ? 'f' : 'agdbce'[(r + Math.floor(x / 3)) % 6])],
  [3, 'Zero Visibility', 6, over(clumps(8, 'abcdefg', 80), (r, c) => r === 5 && c % 3 === 0 ? 'k' : undefined)],
  [3, 'The Summit', 6, clumps(9, 'abcdefg', 81, .04)],
  [3, 'Merry Whiteout', 6, clumps(9, 'abcdefg', 95, .06)]
];
const raw = L.map((l, i) => { const S = { rows: l[3].slice(), par: 0, drop: 0 }; let cut = G.loose(S); cut.forEach(p => { S.rows[p[0]] = S.rows[p[0]].slice(0, p[1]) + '.' + S.rows[p[0]].slice(p[1] + 1); }); while (/^\.*$/.test(S.rows[S.rows.length - 1])) S.rows.pop(); if (cut.length) console.log('  trimmed ' + cut.length + ' unattached from ' + l[1]); S.rows.forEach((s, r) => { if (s.length !== W(r)) throw Error(l[1] + ' row ' + r + ' is ' + s.length); }); return { id: 's' + String(i + 1).padStart(2, '0'), ch: l[0], name: l[1], m: l[2], b: Math.max(1, l[0]), rows: S.rows }; });
// The patterns above are tidy, and tidy means easy. Swap in stray pieces until the bot needs a decent number of shots,
// then shorten the meter until it starts to feel pressed. Everything is seeded, so the output never changes by accident.
const AIM = [{ shots: 8, win: 1, m: [9, 7] }, { shots: 14, win: .9, m: [8, 6] }, { shots: 19, win: .75, m: [8, 7] }, { shots: 24, win: .6, m: [7, 6] }];
function stray(l, share, seed) { const q = rng(seed * 733 + 5), ks = [...new Set(l.rows.join('').replace(/[.k]/g, ''))]; return l.rows.map(s => [...s].map(v => v === '.' || v === 'k' || q() > share ? v : ks[Math.floor(q() * ks.length)]).join('')); }
function trial(l, n) { let w = 0, sh = 0; for (let i = 0; i < n; i++) { const S = play(l, i * 131 + 7); if (S.over === 'won') { w++; sh += S.shots; } } return { rate: w / n, shots: w ? sh / w : 99 }; }
function tune(l, i) {
  const A = AIM[l.ch], ease = l.ch === 0 ? (i % 12) / 11 * 5 - 2 : (i % 12) / 11 * 6 - 3; let out = l;
  for (let share = 0; share <= .8; share += .08) { out = Object.assign({}, l, { m: A.m[0], rows: stray(l, share, i + 1) }); if (trial(out, 6).shots >= A.shots + ease) break; }
  for (let m = A.m[0]; m >= A.m[1]; m--) { const t = Object.assign({}, out, { m }); if (trial(t, 10).rate >= A.win) out = t; else break; } return out;
}

const clone = S => Object.assign({}, S, { rows: S.rows.slice() });
function best(S) { let top = null; const opts = [[S.now, 0]]; if (S.next !== S.now) opts.push([S.next, 1]); if (S.balls && (S.low > 8 || S.meter >= S.max - 1)) opts.push(['*', 2]);
  const seen = new Set(); for (let i = -34; i <= 34; i++) { const a = i / 34 * G.MAXA, t = G.trace(S, a); if (!t.cell) continue; const key = t.cell.r + ',' + t.cell.c; if (seen.has(key)) continue; seen.add(key);
    for (const [k, how] of opts) { const Z = clone(S), o = G.land(Z, t.cell, k); let v = o.hit.length * 2 + o.fall.length * 5 - (how === 2 ? 9 : 0); if (!o.hit.length) { const same = G.around(S, t.cell.r, t.cell.c).filter(p => G.get(S, p[0], p[1]) === k).length; v = same * 1.5 - t.cell.r * .35; } if (o.over === 'won') v = 999; if (o.over === 'lost') v = -999; if (!top || v > top.v) top = { v, a, k, how, cell: t.cell }; } } return top; }
function play(l, seed) { const q = rng(seed), S = G.begin(l, q); while (!S.over && S.shots < 250) { S.low = G.low(S); const b = best(S); if (!b) break; if (b.how === 2) S.balls--; else if (b.how === 1) S.next = S.now; G.land(S, b.cell, b.k); if (b.how !== 2) { S.now = S.next; S.next = G.draw(S, q); } G.refresh(S, q); } return S; }
// How hard each level should be, as the share of games a steady player wins. From half-way through Santa's Grotto a full meter
// brings a fresh row (f) instead of a lower ceiling. p = shots for three stars and for two.
function press(l, i) {
  const { play: sim, STEADY } = require('./snood-player'), n = i % 12, f = i >= 18 ? 1 : undefined, want = [1, n < 6 ? 1 : .92, .9 - n * .02, .72 - n * .025][l.ch]; let pick = null;
  for (const m of f ? [8, 7, 6, 5, 4] : l.ch ? [5] : [n < 6 ? 6 : 5]) {
    const t = Object.assign({}, l, { m, f }), shots = []; for (let k = 0; k < 24; k++) { const S = sim(t, k * 37 + 5 + i, STEADY); if (S.over === 'won') shots.push(S.shots); } shots.sort((a, b) => a - b);
    const at = q => shots[Math.floor((shots.length - 1) * q)], off = Math.abs(shots.length / 24 - want); if (shots.length > 5 && (!pick || off <= pick.off)) pick = { off, rate: shots.length / 24, l: { id: l.id, ch: l.ch, name: l.name, m, f, b: l.b, p: [at(.3), Math.max(at(.3) + 2, Math.min(Math.ceil(at(.3) * 1.7), Math.ceil(at(.65) * 1.1)))], rows: l.rows } };
  }
  console.log(l.id, l.name.padEnd(24), f ? 'fresh rows' : 'ceiling   ', 'm' + pick.l.m, 'steady player wins', Math.round(pick.rate * 100) + '%, wanted', Math.round(want * 100) + '%, stars at', pick.l.p.join(' and ')); return pick.l;
}
if (process.argv[2] === '--press') {
  global.CM_DATA = {}; require('../data/snood.js'); const from = +process.argv[3] || 0, to = +process.argv[4] || raw.length;
  fs.writeFileSync(path.join(__dirname, 'snood-' + from + '.part.json'), JSON.stringify(CM_DATA.snood.slice(from, to).map((l, k) => press(l, from + k))));
} else if (process.argv[2] === '--merge') {
  const parts = fs.readdirSync(__dirname).filter(f => /^snood-\d+\.part\.json$/.test(f)), data = parts.flatMap(f => JSON.parse(fs.readFileSync(path.join(__dirname, f)))).sort((a, b) => a.id < b.id ? -1 : 1);
  if (data.length !== raw.length) throw Error('Only ' + data.length + ' of ' + raw.length + ' levels are ready');
  fs.writeFileSync(path.join(__dirname, '../data/snood.js'), '/* Generated by tools/make-snood.js. Rows alternate nine and eight wide; a to g are characters, k is coal; m = shots before the ceiling drops; b = snowballs; f = a full meter adds a fresh row instead; p = shots for three stars and two. */\nCM_DATA.snood = [\n' + data.map(l => '  ' + JSON.stringify(l)).join(',\n') + '\n];\n');
  parts.forEach(f => fs.unlinkSync(path.join(__dirname, f))); console.log('Wrote ' + data.length + ' levels');
} else if (require.main === module) {
  const games = +process.argv[2] || 12, from = +process.argv[3] || 0, to = +process.argv[4] || raw.length;
  const pick = raw.map((l, i) => i >= from && i < to ? tune(l, i) : null).filter(Boolean); pick.forEach(l => { let w = 0, sh = 0; for (let i = 0; i < games; i++) { const S = play(l, i * 131 + 7); if (S.over === 'won') { w++; sh += S.shots; } } const n = l.rows.join('').replace(/\./g, '').length; console.log(l.id, CH[l.ch].slice(0, 9).padEnd(9), l.name.padEnd(24), 'm' + l.m, 'pieces', String(n).padStart(2), 'cleared', w + '/' + games, 'shots', w ? Math.round(sh / w) : '-', w / games < .25 ? '  <-- HARD' : ''); });
  fs.writeFileSync(path.join(__dirname, 'snood-' + from + '.part.json'), JSON.stringify(pick));
}
