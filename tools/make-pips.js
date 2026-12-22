// Pudding Pips: domino boards with region rules, each with exactly one solution.
'use strict';
const fs = require('fs'), path = require('path');
let seed = 25122026 + (process.argv[2] || '').length + 1000 * (+process.argv[3] || 0);
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = n => Math.floor(rnd() * n), pick = a => a[ri(a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nb = (c, W, H) => { const x = c % W, y = (c / W) | 0, r = []; if (x) r.push(c - 1); if (x < W - 1) r.push(c + 1); if (y) r.push(c - W); if (y < H - 1) r.push(c + W); return r; };

function shape(n, W, H) { // grow a compact, connected board out of whole dominoes
  const used = new Set(), doms = [];
  const start = (H >> 1) * W + (W >> 1); used.add(start); used.add(start - 1); doms.push([start - 1, start]);
  let guard = 0;
  while (doms.length < n && guard++ < 4000) {
    const edge = [...used].flatMap(c => nb(c, W, H)).filter(c => !used.has(c)); const a = pick(edge);
    const touch = nb(a, W, H).filter(c => used.has(c)).length; if (touch < 2 && rnd() < 0.55) continue;
    const opts = nb(a, W, H).filter(c => !used.has(c)); if (!opts.length) continue;
    const b = pick(opts); used.add(a); used.add(b); doms.push([a, b]);
  }
  return doms.length === n ? doms : null;
}
function regions(cells, W, H, max) {
  const left = new Set(cells), out = [];
  while (left.size) {
    const s = pick([...left]), r = [s]; left.delete(s); const target = 1 + ri(max);
    while (r.length < target) { const f = r.flatMap(c => nb(c, W, H)).filter(c => left.has(c)); if (!f.length) break; const c = pick(f); r.push(c); left.delete(c); }
    out.push(r);
  }
  return out;
}
const okRegion = (rule, vals, size) => { // vals = values so far, size = final size
  const k = vals.length, sum = vals.reduce((a, b) => a + b, 0), rest = size - k;
  if (rule.t === '=') return vals.every(v => v === vals[0]);
  if (rule.t === '!') return new Set(vals).size === k;
  if (rule.t === 's') return sum <= rule.n && sum + rest * 6 >= rule.n;
  if (rule.t === '<') return sum < rule.n;
  if (rule.t === '>') return sum + rest * 6 > rule.n;
  return true;
};
function solve(cells, W, H, regs, doms, limit, cap) {
  const at = {}; regs.forEach((r, i) => r.c.forEach(c => { at[c] = i; }));
  const val = {}, vals = regs.map(() => []), used = doms.map(() => false); let n = 0, steps = 0;
  const free = c => at[c] !== undefined && val[c] === undefined;
  (function rec() {
    if (++steps > cap) { n = 99; return true; }
    let best = -1, bn = null;
    for (const c of cells) if (val[c] === undefined) { const o = nb(c, W, H).filter(free); if (!o.length) return false; if (!bn || o.length < bn.length) { best = c; bn = o; } }
    if (best < 0) { n++; return n >= limit; }
    for (const o of bn) for (let i = 0; i < doms.length; i++) if (!used[i]) for (const [a, b] of doms[i][0] === doms[i][1] ? [doms[i]] : [doms[i], [doms[i][1], doms[i][0]]]) {
      const ra = at[best], rb = at[o]; vals[ra].push(a); vals[rb].push(b);
      if (okRegion(regs[ra], vals[ra], regs[ra].c.length) && okRegion(regs[rb], vals[rb], regs[rb].c.length)) {
        val[best] = a; val[o] = b; used[i] = true; if (rec()) return true; used[i] = false; delete val[best]; delete val[o];
      }
      vals[rb].pop(); vals[ra].pop();
    }
    return false;
  })();
  return n;
}
const ALL = []; for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) ALL.push([a, b]);
function make(cfg) {
  for (let t = 0; t < 20000; t++) {
    const [W, H] = pick(cfg.size), layout = shape(cfg.n, W, H); if (!layout) continue;
    const cells = layout.flat().sort((a, b) => a - b), regs = regions(cells, W, H, cfg.max);
    if (regs.filter(r => r.length === 1).length > cfg.n * 0.6) continue;
    // Decide which regions will be "all equal" first, then find a legal set of dominoes.
    const val = {}, plan = regs.map(r => { const eq = r.length > 1 && rnd() < 0.5; if (eq) { const v = ri(7); r.forEach(c => { val[c] = v; }); } return eq; });
    cells.forEach(c => { if (val[c] === undefined) val[c] = ri(7); });
    const keys = new Set(layout.map(([a, b]) => Math.min(val[a], val[b]) + '-' + Math.max(val[a], val[b])));
    if (keys.size !== cfg.n) continue;
    const free = ri(cfg.free + 1); let blanks = 0;
    const rules = regs.map((r, i) => {
      const v = r.map(c => val[c]), sum = v.reduce((a, b) => a + b, 0), all = new Set(v).size;
      if (plan[i] || (r.length > 1 && all === 1)) return { c: r, t: '=' };
      if (r.length >= 3 && all === r.length && rnd() < 0.6) return { c: r, t: '!' };
      if (blanks < free && r.length <= 2 && rnd() < 0.4) { blanks++; return { c: r, t: '' }; }
      const k = rnd();
      if (k < 0.18 && sum < r.length * 6 - 1) return { c: r, t: '<', n: sum + 1 + ri(2) };
      if (k < 0.36 && sum > 1) return { c: r, t: '>', n: sum - 1 - ri(2) };
      return { c: r, t: 's', n: sum };
    });
    if (rules.some(r => r.t === '>' && r.n < 0)) continue;
    if (new Set(rules.map(r => r.t)).size < 3) continue;
    const doms = layout.map(([a, b]) => [val[a], val[b]]);
    // Tighten the loosest rule until only one solution survives.
    let sols = 0;
    for (let k = 0; k < cfg.tighten; k++) {
      sols = solve(cells, W, H, rules, doms, 2, cfg.cap); if (sols === 1) break;
      const loose = rules.filter(r => r.t === '' || r.t === '<' || r.t === '>'), big = rules.filter(r => r.c.length >= 3 && r.t !== '=');
      const r = loose.length && (rnd() < 0.7 || !big.length) ? pick(loose) : big.length ? pick(big) : null; if (!r) break;
      if (r.c.length >= 3) { // split a region in two, keeping both halves connected
        const half = [r.c[0]]; const want = r.c.length >> 1; for (let g = 0; half.length < want && g < 20; g++) { const c = pick(half.flatMap(c => nb(c, W, H)).filter(c => r.c.includes(c) && !half.includes(c))); half.push(c); }
        const rest = r.c.filter(c => !half.includes(c)), seen = [rest[0]]; for (let i = 0; i < seen.length; i++) nb(seen[i], W, H).forEach(c => { if (rest.includes(c) && !seen.includes(c)) seen.push(c); });
        if (seen.length === rest.length) { const tot = a => a.reduce((x, c) => x + val[c], 0); r.c = half; r.t = 's'; r.n = tot(half); rules.push({ c: rest, t: 's', n: tot(rest) }); continue; }
      }
      r.t = 's'; r.n = r.c.reduce((x, c) => x + val[c], 0);
    }
    if (sols !== 1) continue;
    if (new Set(rules.map(r => r.t)).size < 2 || rules.filter(r => r.c.length === 1).length > cfg.n) continue;
    // Crop to the used rectangle.
    const xs = cells.map(c => c % W), ys = cells.map(c => (c / W) | 0), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 + 1, h = Math.max(...ys) - y0 + 1;
    const m = c => ((c / W | 0) - y0) * w + (c % W - x0);
    const order = shuffle(layout.map((_, i) => i));
    return { w, h, r: rules.map(r => { const o = { c: r.c.map(m).sort((a, b) => a - b), t: r.t }; if (r.n !== undefined) o.n = r.n; return o; }), d: order.map(i => shuffle(doms[i].slice())), s: order.map(i => layout[i].map(m)), v: order.map(i => doms[i]) };
  }
  throw new Error('no board');
}
const CFG = { easy: { n: 5, size: [[4, 4], [5, 4], [5, 5]], max: 3, free: 1, tighten: 4, cap: 20000 }, medium: { n: 8, size: [[5, 5], [6, 5], [6, 6]], max: 4, free: 2, tighten: 8, cap: 20000 }, hard: { n: 10, size: [[6, 6], [6, 7], [7, 6]], max: 4, free: 2, tighten: 18, cap: 12000 } };
const from = +process.argv[3] || 1, to = +process.argv[4] || 15;
const only = process.argv[2]; // easy | medium | hard: build one tier (they are merged by --merge)
const out = [];
if (only !== '--merge') for (const t of Object.keys(CFG)) for (let i = from; i <= to; i++) { if (only && t !== only) continue; const c = { ...CFG[t] }; c.n += t === 'easy' ? (i > 8 ? 1 : i > 3 ? 0 : -1) : t === 'medium' ? (i > 8 ? 1 : 0) : (i > 5 ? 1 : 0); out.push({ id: t[0] + i, l: t, ...make(c) }); }
const tmp = t => path.join(require('os').tmpdir(), 'pips-' + t + '.json');
const parts = t => fs.readdirSync(require('os').tmpdir()).filter(f => f.startsWith('pips-' + t)).map(f => path.join(require('os').tmpdir(), f));
if (only && only !== '--merge') { fs.writeFileSync(tmp(only + '-' + from), JSON.stringify(out)); console.log(only, out.length); process.exit(0); }
if (only === '--merge') Object.keys(CFG).forEach(t => out.push(...parts(t).flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8'))).sort((a, b) => a.id.slice(1) - b.id.slice(1))));
fs.writeFileSync(path.join(__dirname, '../data/pips.js'), '/* Generated by tools/make-pips.js. r = regions (rule "=" all equal, "!" all different, "s" sum n, "<" and ">" totals), d = dominoes,\n   s/v = the one solution: cells and values for each domino. */\nCM_DATA.pips = [\n' + out.map(o => '  ' + JSON.stringify(o)).join(',\n') + '\n];\n');
console.log(out.length, 'boards', out.map(o => o.d.length).join(','));
module.exports = { solve };
