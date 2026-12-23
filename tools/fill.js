// Crossword filler. Modes: mini (5x5), quick / cryptic (11x11 lattice), taster (7x7 lattice).
// usage: node tools/fill.js <mode> <count> <seed> [comma-separated words to avoid file]
'use strict';
const fs = require('fs'), path = require('path');
const { upTo, americanOnly } = require('./words');
const THEME = require('./lexicon');
let seed = 1;
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = n => Math.floor(rnd() * n);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const PLAIN = upTo(20);
const themeSet = new Map(); THEME.forEach(t => themeSet.set(t.replace(/[^A-Z]/g, ''), t));
function lists(level, badFile) {
  const bad = new Set(badFile && fs.existsSync(badFile) ? fs.readFileSync(badFile, 'utf8').split(/\s+/).filter(Boolean) : []);
  const by = {}; const add = (w, s) => { if (bad.has(w)) return; const l = by[w.length] || (by[w.length] = new Map()); if (!l.has(w) || l.get(w) < s) l.set(w, s); };
  const us = americanOnly(), plain = upTo(20);
  upTo(level).forEach(w => { if (!us.has(w) && w.length >= 3 && w.length <= 11) { let s = 1; if (/s$/.test(w) && !/ss$/.test(w)) s = 0.3; if (/(ed|ing|ly|er|est)$/.test(w) && w.length > 4) s = 0.6; if (!plain.has(w)) s *= 0.35; add(w.toUpperCase(), s); } });
  themeSet.forEach((t, w) => { if (w.length <= 11) add(w, 6); });
  return by;
}
class Index { constructor(by) { this.by = {}; for (const n in by) { const words = [...by[n].entries()]; const pos = Array.from({ length: n }, () => ({})); words.forEach(([w], i) => { for (let p = 0; p < n; p++) (pos[p][w[p]] || (pos[p][w[p]] = new Set())).add(i); }); this.by[n] = { words, pos }; } }
  match(pat) { const L = this.by[pat.length]; if (!L) return []; let sets = []; for (let i = 0; i < pat.length; i++) if (pat[i] !== '.') { const s = L.pos[i][pat[i]]; if (!s) return []; sets.push(s); } if (!sets.length) return L.words; sets.sort((a, b) => a.size - b.size); const out = []; for (const i of sets[0]) if (sets.every(s => s.has(i))) out.push(L.words[i]); return out; } }

function slots(mask, w, h) {
  const out = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (mask[y * w + x]) continue;
    if ((x === 0 || mask[y * w + x - 1]) && x + 1 < w && !mask[y * w + x + 1]) { const c = []; for (let i = x; i < w && !mask[y * w + i]; i++) c.push(y * w + i); out.push({ d: 'A', c }); }
    if ((y === 0 || mask[(y - 1) * w + x]) && y + 1 < h && !mask[(y + 1) * w + x]) { const c = []; for (let i = y; i < h && !mask[i * w + x]; i++) c.push(i * w + x); out.push({ d: 'D', c }); } }
  return out;
}
function connected(mask, w, h) { const s = mask.findIndex(v => !v), seen = new Set([s]), q = [s]; while (q.length) { const c = q.pop(), x = c % w, y = (c / w) | 0; for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) if (a >= 0 && b >= 0 && a < w && b < h) { const k = b * w + a; if (!mask[k] && !seen.has(k)) { seen.add(k); q.push(k); } } } return seen.size === mask.filter(v => !v).length; }

const MINI = ['.....|.....|.....|.....|.....', '#....|.....|.....|.....|....#', '#...#|.....|.....|.....|#...#', '##...|#....|.....|....#|...##', '#....|#....|.....|....#|....#', '....#|.....|.....|.....|#....', '...##|....#|.....|#....|##...', '##...|.....|.....|.....|...##'];
function maskFor(mode) {
  if (mode === 'mini') { const m = MINI[1 + ri(MINI.length - 1)].split('|').join(''); return [...m].map(c => c === '#' ? 1 : 0); }
  const n = mode === 'taster' ? 7 : 11;
  for (;;) {
    const m = Array(n * n).fill(0), off = mode === 'taster' ? 0 : ri(2);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (y % 2 !== off && x % 2 !== off) m[y * n + x] = 1;
    if (off === 1) { /* lattice shifted: outer rows have every other cell */ }
    const extra = mode === 'taster' ? ri(3) : 3 + ri(4);
    for (let k = 0; k < extra; k++) { const c = ri(n * n); m[c] = 1; m[n * n - 1 - c] = 1; }
    const sl = slots(m, n, n);
    if (!connected(m, n, n)) continue;
    const lens = sl.map(s => s.c.length);
    if (Math.min(...lens) < 3) continue;
    const cover = new Map(); sl.forEach(s => s.c.forEach(c => cover.set(c, (cover.get(c) || 0) + 1)));
    if (cover.size !== m.filter(v => !v).length) continue;
    if (sl.some(s => { const k = s.c.filter(c => cover.get(c) === 2).length; return k < Math.floor(s.c.length / 2); })) continue;
    if (mode !== 'taster') { if (sl.length < 18 || sl.length > 24) continue; if (lens.filter(l => l === 3).length > 2) continue; if (Math.max(...lens) < 8) continue; }
    else if (sl.length < 6 || sl.length > 10 || lens.filter(l => l === 3).length > 2) continue;
    return m;
  }
}
function fill(mask, n, idx, used, budget, force) {
  const sl = slots(mask, n, n), cellSlots = {}; sl.forEach((s, i) => s.c.forEach(c => (cellSlots[c] || (cellSlots[c] = [])).push(i)));
  const grid = Array(n * n).fill('.'), val = Array(sl.length).fill(null); let steps = 0;
  const pat = s => s.c.map(c => grid[c]).join('');
  // Words the setter insists on go in first, each in a random slot that suits it.
  for (const w of force || []) { const i = shuffle([...sl.keys()]).find(i => !val[i] && sl[i].c.length === w.length && sl[i].c.every((c, k) => grid[c] === '.' || grid[c] === w[k])); if (i === undefined) return null; sl[i].c.forEach((c, k) => { grid[c] = w[k]; }); val[i] = w; }
  function rec(left) {
    if (!left) return true; if (++steps > budget) return false;
    let bi = -1, bm = null;
    for (let i = 0; i < sl.length; i++) if (!val[i]) { const m = idx.match(pat(sl[i])); if (!m.length) return false; const sc = m.length; if (!bm || sc < bm.length || (sc === bm.length && sl[i].c.length > sl[bi].c.length)) { bi = i; bm = m; } }
    const inUse = new Set(val.filter(Boolean));
    const cands = bm.filter(([w]) => !used.has(w) && !inUse.has(w)).map(([w, s]) => [w, s * (0.4 + rnd())]).sort((a, b) => b[1] - a[1]).slice(0, 14);
    for (const [w] of cands) {
      const old = sl[bi].c.map(c => grid[c]); sl[bi].c.forEach((c, k) => { grid[c] = w[k]; }); val[bi] = w;
      let ok = true; for (const c of sl[bi].c) for (const j of cellSlots[c]) if (j !== bi && !val[j] && !idx.match(pat(sl[j])).length) { ok = false; break; }
      if (ok && rec(left - 1)) return true;
      sl[bi].c.forEach((c, k) => { grid[c] = old[k]; }); val[bi] = null; if (steps > budget) return false;
    }
    return false;
  }
  return rec(sl.length - (force || []).length) ? { grid, words: val, sl } : null;
}
function run(mode, count, s, opts = {}) {
  seed = s; const n = mode === 'mini' ? 5 : mode === 'taster' ? 7 : 11;
  const by = lists(35, opts.bad); (opts.like || []).concat(opts.force || []).forEach(w => (by[w.length] || (by[w.length] = new Map())).set(w, 30)); const idx = new Index(by); const used = new Set(opts.used || []), out = [];
  const end = Date.now() + (opts.ms || 40000);
  while (out.length < count && Date.now() < end) {
    let best = null; const t0 = Date.now(), slice = (opts.ms || 40000) / count;
    while (Date.now() - t0 < slice * 0.95) {
      const m = maskFor(mode); const f = fill(m, n, idx, used, mode === 'mini' ? 300 : 500, opts.force); if (!f) continue;
      const liked = f.words.filter(w => (opts.like || []).includes(w)).length, th = f.words.filter(w => themeSet.has(w)), score = th.length / f.words.length + liked * .2 + (mode === 'mini' ? th.length * 0.05 : 0) - f.words.filter(w => /S$/.test(w) && !themeSet.has(w)).length * 0.04 - f.words.filter(w => !themeSet.has(w) && !PLAIN.has(w.toLowerCase())).length * 0.06;
      if (!best || score > best.score) best = { ...f, m, score, th: th.length };
    }
    if (!best) continue;
    best.words.forEach(w => used.add(w)); out.push(best);
  }
  return out.map(f => { const rows = []; for (let y = 0; y < n; y++) rows.push(f.grid.slice(y * n, y * n + n).map((c, i) => f.m[y * n + i] ? '#' : c).join('')); return { rows, words: f.words, dirs: f.sl.map(x => x.d), theme: f.th }; });
}
module.exports = { run, slots, themeSet };
if (require.main === module) {
  const [mode, count, s, bad, usedFile, ms] = process.argv.slice(2);
  const used = usedFile && fs.existsSync(usedFile) ? fs.readFileSync(usedFile, 'utf8').split(/\s+/).filter(Boolean) : [];
  run(mode, +count, +s, { bad, used, ms: ms ? +ms : undefined }).forEach((g, i) => { console.log(`@${mode}${i + 1} theme ${g.theme}/${g.words.length}`); console.log(g.rows.join('\n')); console.log('A: ' + g.words.filter((_, k) => g.dirs[k] === 'A').join(' ')); console.log('D: ' + g.words.filter((_, k) => g.dirs[k] === 'D').join(' ')); });
}
