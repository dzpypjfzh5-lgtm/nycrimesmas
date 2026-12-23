/* A pretend player for Snowed In, used to set the difficulty. Unlike the tidy bot in make-snood.js it misses some of the
   openings, shies away from bank shots, wobbles when aiming and only thinks one shot ahead. */
'use strict';
const G = require('../js/games/snowed-logic.js');
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gauss = q => Math.sqrt(-2 * Math.log(1 - q())) * Math.cos(6.283 * q()), clone = S => Object.assign({}, S, { rows: S.rows.slice() }), clamp = a => Math.max(-G.MAXA, Math.min(G.MAXA, a));
// wob: aiming error in radians. see: chance of noticing each opening. bank: the same again for shots off a wall. swap: chance of considering the next piece.
const STEADY = { wob: .018, see: .88, bank: .75, swap: .85 }, CASUAL = { wob: .035, see: .7, bank: .5, swap: .6 };
function play(L, seed, P, cap) {
  const q = rng(seed), S = G.begin(L, q);
  while (!S.over && S.shots < (cap || 250)) {
    const low = G.low(S), opts = [[S.now, 0]], seen = new Set(); let top = null;
    if (S.next !== S.now && q() < P.swap) opts.push([S.next, 1]); if (S.balls && (low >= 9 || (S.meter >= S.max - 1 && low >= 8))) opts.push(['*', 2]);
    for (let i = -24; i <= 24; i++) {
      const a = i / 24 * G.MAXA, t = G.trace(S, a); if (!t.cell) continue; const key = t.cell.r + ',' + t.cell.c; if (seen.has(key)) continue; seen.add(key); if (q() > P.see * (t.path.length > 2 ? P.bank : 1)) continue;
      for (const [k, how] of opts) {
        const Z = clone(S), o = G.land(Z, t.cell, k, () => .5); let v = o.hit.length * 2 + o.fall.length * 3 - (how === 2 ? 5 : 0);
        if (!o.hit.length) v = G.around(S, t.cell.r, t.cell.c).filter(p => G.get(S, p[0], p[1]) === k).length * 1.5 - t.cell.r * .35;
        if (o.over === 'won') v = 99; if (o.over === 'lost') v = -99; v += q() * 1.5; if (!top || v > top.v) top = { v, a, k, how };
      }
    }
    if (!top) top = { a: 0, k: S.now, how: 0 }; const t = G.trace(S, clamp(top.a + gauss(q) * P.wob)); if (!t.cell) { S.shots++; continue; }
    if (top.how === 2) S.balls--; else if (top.how === 1) S.next = S.now;
    G.land(S, t.cell, top.k, q); if (top.how !== 2) { S.now = S.next; S.next = G.draw(S, q); } G.refresh(S, q);
  }
  return S;
}
module.exports = { play, rng, STEADY, CASUAL };
