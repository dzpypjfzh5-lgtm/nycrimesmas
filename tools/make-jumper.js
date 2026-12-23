/* Sets the star targets for Jumper Match by playing every jumper with a careful pretend player and a careless one.
   node tools/make-jumper.js           work out the targets and print the TARGETS line for js/games/jumper.js
   node tools/make-jumper.js --check   prove that every three-star target in use can be reached */
'use strict';
const J = require('../js/games/jumper.js');
// Pair up the squares that share the most layers. see = chance of noticing each possible pair. Returns the number of matches it took.
function strip(start, r, see) {
  const T = start.map(t => t.slice()), n = T.length, bare = t => t.every(v => v < 0); let cur = -1, moves = 0;
  for (;;) {
    const left = [...Array(n).keys()].filter(i => !bare(T[i])); if (!left.length) return moves; let best = null;
    for (const a of cur < 0 || bare(T[cur]) ? left : [cur]) for (const b of left) { if (a === b) continue; const m = T[a].filter((v, l) => v >= 0 && v === T[b][l]).length; if (!m || (best && r() > see)) continue; const v = m + r() * .5; if (!best || v > best.v) best = { v, a, b }; }
    T[best.a].forEach((v, l) => { if (v >= 0 && v === T[best.b][l]) T[best.a][l] = T[best.b][l] = -1; }); cur = best.b; moves++;
  }
}
const games = (lv, see, n) => { const start = J.deal(lv.size, lv.seed), out = []; for (let i = 0; i < n; i++) out.push(strip(start, J.rng(i * 7 + lv.seed), see)); return out.sort((a, b) => a - b); };
const each = fn => J.IDS.forEach((id, k) => J.SIZES.forEach((size, i) => fn({ id, i, size, seed: k * 97 + i * 1301 + 1, target: J.TARGETS[id] && J.TARGETS[id][i] })));
// Anything the pretend player manages is possible, so its best game proves a target can be met.
module.exports = { reachable() { const bad = []; each(lv => { if (!lv.target || games(lv, 1, 40)[0] > lv.target[0]) bad.push(lv.id + '-' + (lv.i + 1)); }); return bad; } };
if (require.main === module) {
  if (process.argv[2] === '--check') { const bad = module.exports.reachable(); console.log(bad.length ? 'Out of reach: ' + bad.join(', ') : 'Every target can be reached'); if (bad.length) process.exitCode = 1; }
  else { const out = {}; each(lv => { const sharp = games(lv, 1, 60), loose = games(lv, .08, 60), three = sharp[30], two = Math.max(three + 1, Math.round((three + loose[30]) / 2)); (out[lv.id] = out[lv.id] || []).push([three, two]); console.log(lv.id.padEnd(7), lv.size.n.padEnd(3), 'careful', sharp[0] + ' to ' + sharp[59], '| careless', loose[0] + ' to ' + loose[59], '| three stars', three, 'two', two); });
    console.log('  const TARGETS = { ' + Object.entries(out).map(([k, v]) => k + ': ' + JSON.stringify(v).replace(/,/g, ', ')).join(', ') + ' };'); }
}
