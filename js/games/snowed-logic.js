/* Snowed In: the rules, with no drawing. Runs in the browser and in Node, where tools/make-snood.js plays every level.
   Rows alternate nine and eight pieces wide. One unit is the width of a piece. */
(function (root) {
  'use strict';
  const RH = Math.sqrt(3) / 2, WIDE = 9, LIMIT = 12, SHOOT = { x: WIDE / 2, y: LIMIT * RH + 1.15 }, MAXA = 1.38, KINDS = 'abcdefg', STEP = 1000;
  const width = (S, r) => (r + S.par) % 2 ? 8 : 9;
  const pos = (S, r, c) => ({ x: c + ((r + S.par) % 2 ? 1 : .5), y: (r + S.drop) * RH + .5 });
  const get = (S, r, c) => r < 0 || c < 0 || r >= S.rows.length || c >= width(S, r) ? '.' : S.rows[r][c] || '.';
  function put(S, r, c, v) { while (S.rows.length <= r) S.rows.push('.'.repeat(width(S, S.rows.length))); S.rows[r] = S.rows[r].slice(0, c) + v + S.rows[r].slice(c + 1); }
  function around(S, r, c) { const o = (r + S.par) % 2 ? 0 : -1; return [[r, c - 1], [r, c + 1], [r - 1, c + o], [r - 1, c + o + 1], [r + 1, c + o], [r + 1, c + o + 1]].filter(p => p[0] >= 0 && p[1] >= 0 && p[1] < width(S, p[0])); }
  function each(S, fn) { S.rows.forEach((row, r) => { for (let c = 0; c < row.length; c++) if (row[c] !== '.') fn(r, c, row[c]); }); }
  const count = S => { let n = 0; each(S, () => n++); return n; };
  const kinds = S => { const k = new Set(); each(S, (r, c, v) => { if (v !== 'k') k.add(v); }); return [...k].sort(); };
  const low = S => { let m = -1; each(S, r => { m = Math.max(m, r); }); return m + S.drop; };
  function flood(S, r, c, ok) { const seen = new Set([r + ',' + c]), out = [[r, c]]; for (let i = 0; i < out.length; i++) around(S, out[i][0], out[i][1]).forEach(p => { const k = p.join(); if (!seen.has(k) && ok(get(S, p[0], p[1]))) { seen.add(k); out.push(p); } }); return out; }
  function loose(S) { const held = new Set(); for (let c = 0; c < width(S, 0); c++) if (get(S, 0, c) !== '.' && !held.has('0,' + c)) flood(S, 0, c, v => v !== '.').forEach(p => held.add(p.join())); const out = []; each(S, (r, c) => { if (!held.has(r + ',' + c)) out.push([r, c]); }); return out; }

  // Follow a shot from the launcher. a is the angle from straight up, in radians.
  function trace(S, a) {
    let x = SHOOT.x, y = SHOOT.y, dx = Math.sin(a), dy = -Math.cos(a); const path = [{ x, y }], step = .06, top = S.drop * RH + .5; const all = []; each(S, (r, c) => all.push(pos(S, r, c)));
    for (let i = 0; i < 4000; i++) {
      x += dx * step; y += dy * step;
      if (x < .5) { x = 1 - x; dx = -dx; path.push({ x: .5, y }); } else if (x > WIDE - .5) { x = 2 * (WIDE - .5) - x; dx = -dx; path.push({ x: WIDE - .5, y }); }
      if (y <= top || all.some(p => (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y) < .74)) break;
    }
    // Settle in the nearest empty spot that touches the ceiling or another piece.
    let best = null, bd = 1e9; const r0 = Math.round((y - .5) / RH) - S.drop;
    for (let r = Math.max(0, r0 - 2); r <= r0 + 2; r++) for (let c = 0; c < width(S, r); c++) { if (get(S, r, c) !== '.') continue; if (r > 0 && !around(S, r, c).some(p => get(S, p[0], p[1]) !== '.')) continue; const p = pos(S, r, c), d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y); if (d < bd) { bd = d; best = { r, c }; } }
    path.push(best ? pos(S, best.r, best.c) : { x, y }); return { path, cell: best };
  }
  // Land a piece and work out what goes. Changes S. '*' is the snowball, which knocks out whatever it touches.
  function land(S, cell, kind, rnd) {
    const out = { hit: [], fall: [], lowered: 0, over: '' }, was = p => ({ r: p[0], c: p[1], k: get(S, p[0], p[1]), at: pos(S, p[0], p[1]) });
    S.shots++;
    if (kind === '*') { out.hit = around(S, cell.r, cell.c).filter(p => get(S, p[0], p[1]) !== '.').map(was); }
    else { put(S, cell.r, cell.c, kind); const g = flood(S, cell.r, cell.c, v => v === kind); if (g.length >= 3) out.hit = g.map(was); }
    out.hit.forEach(p => put(S, p.r, p.c, '.')); if (out.hit.length) { out.fall = loose(S).map(was); out.fall.forEach(p => put(S, p.r, p.c, '.')); }
    S.score += out.hit.length * 10 + out.fall.length * 20;
    // Endless mode tightens as you go: a notch off the meter every so often, then more characters and more coal in each row.
    if (S.endless) S.max = Math.max(3, 7 - Math.floor(S.score / STEP));
    S.meter = Math.max(0, S.meter + 1 - out.fall.length);
    if (!count(S) && !S.endless) { S.over = out.over = 'won'; S.rows = []; return out; }
    if (S.meter >= S.max) { S.meter = 0; out.lowered = 1; if (S.endless || S.fresh) addRow(S, rnd); else S.drop++; }
    if (S.endless) while (count(S) < 14) { addRow(S, rnd); out.lowered = 1; }
    while (S.rows.length && /^\.*$/.test(S.rows[S.rows.length - 1])) S.rows.pop();
    if (low(S) >= LIMIT) S.over = out.over = 'lost'; return out;
  }
  function addRow(S, rnd) { rnd = rnd || Math.random; const pool = S.fresh || KINDS.slice(0, Math.min(7, 4 + Math.floor(S.score / 900))), n = pool.length, pick = () => pool[Math.floor(rnd() * n)]; S.par = S.par ? 0 : 1; let row = '', w = S.par ? 8 : 9; for (let c = 0; c < w; c++) row += c && rnd() < .42 ? row[c - 1] === 'k' ? pick() : row[c - 1] : S.endless && rnd() < Math.min(.09, (S.score - 1000) / 40000) ? 'k' : pick(); S.rows.unshift(row); }
  function draw(S, rnd) { const k = kinds(S), pool = k.length ? k : S.endless ? [...'abcd'] : ['a']; return pool[Math.floor((rnd || Math.random)() * pool.length)]; }
  // Pieces nobody can match any more are pointless in the launcher, so swap them for something useful.
  function refresh(S, rnd) { const k = kinds(S); if (!k.length) return; ['now', 'next'].forEach(q => { if (S[q] !== '*' && !k.includes(S[q])) S[q] = draw(S, rnd); }); }
  function begin(L, rnd) { const S = { rows: L.rows ? L.rows.slice() : [], par: 0, drop: 0, meter: 0, max: L.m, balls: L.b == null ? 1 : L.b, score: 0, shots: 0, over: '', endless: !!L.endless, fresh: L.f ? [...new Set(L.rows.join('').replace(/[.k]/g, ''))].sort().join('') : '' }; if (L.endless) for (let i = 0; i < 5; i++) addRow(S, rnd); S.now = draw(S, rnd); S.next = draw(S, rnd); return S; }
  const api = { RH, WIDE, LIMIT, SHOOT, MAXA, KINDS, width, pos, get, around, each, count, kinds, low, loose, trace, land, draw, refresh, begin };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SnowedLogic = api;
})(typeof window !== 'undefined' ? window : this);
