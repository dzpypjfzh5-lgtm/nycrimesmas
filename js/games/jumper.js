/* Jumper Match: strip an ugly jumper back to plain wool by pairing up its patterns. */
(function () {
  'use strict';
  // ---------- Dealing. Also used by tools/make-jumper.js, which sets the star targets ----------
  const SIZES = [
    { n: 'S', cols: 4, rows: 5, layers: [0, 2, 3], kinds: 5, note: 'Three layers' },
    { n: 'M', cols: 5, rows: 6, layers: [0, 1, 2, 3], kinds: 5, note: 'Four layers' },
    { n: 'L', cols: 5, rows: 6, layers: [0, 1, 2, 3], kinds: 7, note: 'More patterns' },
    { n: 'XL', cols: 6, rows: 7, layers: [0, 1, 2, 3], kinds: 7, note: 'More of everything' }];
  const IDS = ['fair', 'glass', 'bake', 'down', 'hallow', 'wrap', 'pole', 'lunch', 'hols', 'boil'];
  // Matches for three stars and for two, from tools/make-jumper.js.
  const TARGETS = { fair: [[25, 26], [41, 45], [48, 51], [61, 67]], glass: [[25, 26], [42, 46], [48, 51], [66, 70]], bake: [[23, 25], [42, 46], [48, 51], [64, 69]], down: [[25, 26], [41, 45], [47, 50], [61, 67]], hallow: [[25, 26], [43, 46], [47, 50], [64, 69]], wrap: [[24, 25], [42, 46], [46, 50], [63, 68]], pole: [[23, 25], [43, 47], [47, 50], [62, 67]], lunch: [[25, 26], [43, 46], [45, 48], [64, 69]], hols: [[26, 27], [43, 46], [47, 50], [60, 67]], boil: [[25, 27], [42, 46], [47, 50], [61, 66]] };
  function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // Every design turns up an even number of times in its layer, and no two squares start out wholly alike. -1 is an empty layer.
  function deal(size, seed) {
    const r = rng(seed), n = size.cols * size.rows, mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    for (;;) {
      const lay = [0, 1, 2, 3].map(l => size.layers.includes(l) ? mix(Array.from({ length: n / 2 }, (_, i) => i % size.kinds).flatMap(v => [v, v])) : Array(n).fill(-1));
      if (new Set(lay[0].map((_, i) => lay.map(l => l[i]).join())).size === n) return lay[0].map((_, i) => lay.map(l => l[i]));
    }
  }
  if (typeof CM === 'undefined') { module.exports = { SIZES, IDS, TARGETS, deal, rng }; return; }

  // ---------- Patterns: seven designs to a layer, each with its own shape as well as its own colour ----------
  const { el } = CM, R = (p, f, x) => '<path d="' + p + '" fill="' + f + '"' + (x || '') + '/>', C = (x, y, r, f) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"/>', L = (p, s, w) => '<path d="' + p + '" fill="none" stroke="' + s + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  const M = n => '<g transform="translate(26 26) scale(.75)">' + CMI.raw[n] + '</g>', ALL = 'M0 0h100v100H0z', at = (pts, f) => pts.map(p => f(p[0], p[1])).join('');
  const lighter = (h, k) => '#' + [1, 3, 5].map(i => { const v = parseInt(h.substr(i, 2), 16); return Math.round(v + (255 - v) * k).toString(16).padStart(2, '0'); }).join('');
  const four = [[8, 8], [92, 8], [8, 92], [92, 92]], sides = [[50, 6], [50, 94], [6, 50], [94, 50]];
  const GROUND = [
    [() => '', c => R('M0 0h50v50H0zM50 50h50v50H50z', c), c => R('M0 0h20v100H0zM40 0h20v100H40zM80 0h20v100H80z', c), c => R('M0 0h100L0 100z', c), c => R('M0 0h100v20H0zM0 40h100v20H0zM0 80h100v20H0z', c), c => at([[17, 17], [50, 17], [83, 17], [17, 50], [83, 50], [17, 83], [50, 83], [83, 83]], (x, y) => C(x, y, 9, c)), c => R('M0 30 30 0h28L0 58zM0 88 88 0h12v16L16 100H0zM44 100l56-56v28l-28 28z', c)],
    [c => R('M0 22 25 0l25 22L75 0l25 22v16L75 16 50 38 25 16 0 38zM0 72l25-22 25 22 25-22 25 22v16L75 66 50 88 25 66 0 88z', c), c => R('M0 0h34v34H0zM66 0h34v34H66zM0 66h34v34H0zM66 66h34v34H66z', c), c => R('M50 0l50 50-50 50L0 50z', c), () => '', c => R('M0 0h50v100H0z', c), c => R('M0 0h100L50 50zM0 100h100L50 50z', c), c => L('M0 14q12-12 25 0t25 0 25 0 25 0M0 38q12-12 25 0t25 0 25 0 25 0M0 62q12-12 25 0t25 0 25 0 25 0M0 86q12-12 25 0t25 0 25 0 25 0', c, 8)]];
  const EDGE = [
    [c => at(four, (x, y) => C(x, y, 15, c)), c => R('M0 0h28L0 28zM100 0v28L72 0zM0 100V72l28 28zM100 100H72l28-28z', c), c => at(four, (x, y) => R('M' + (x - 9) + ' ' + (y - 9) + 'h18v18h-18z', c)), c => L('M7 28V7h21M72 7h21v21M7 72v21h21M93 72v21H72', c, 8), c => R('M50 0l13 15H37zM50 100 37 85h26zM0 50l15-13v26zM100 50 85 63V37z', c), c => at(sides, (x, y) => C(x, y, 9, c)), c => at(four, (x, y) => L('M' + (x - 1 + (x < 50 ? 4 : -2)) + ' ' + (y - 9 + (y < 50 ? 6 : -4)) + 'v16M' + (x - 9 + (x < 50 ? 4 : -2)) + ' ' + (y - 1 + (y < 50 ? 6 : -4)) + 'h16', c, 6))],
    [c => at([[8, 8], [36, 8], [64, 8], [92, 8], [8, 92], [36, 92], [64, 92], [92, 92]], (x, y) => C(x, y, 5.500, c)), c => R('M0 0h11v100H0zM89 0h11v100H89z', c), c => R('M0 0h100v5L87 17 75 5 62 17 50 5 37 17 25 5 12 17 0 5zM0 100h100v-5L87 83 75 95 62 83 50 95 37 83 25 95 12 83 0 95z', c), c => L('M5 5h90v90H5z', c, 6), c => at(four, (x, y) => R('M' + x + ' ' + (y - 12) + 'l12 12-12 12-12-12z', c)), c => R('M36 0h28v12H36zM36 88h28v12H36zM0 36h12v28H0zM88 36h12v28H88z', c), c => at([[0, 0], [100, 0], [0, 100], [100, 100]], (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="24" fill="none" stroke="' + c + '" stroke-width="7"/>')]];
  const petals = (n, r, d, c) => Array.from({ length: n }, (_, i) => C((50 + d * Math.cos(6.2832 * i / n)).toFixed(1), (50 + d * Math.sin(6.2832 * i / n)).toFixed(1), r, c)).join('') + C(50, 50, d, c);
  const PATCH = [c => C(50, 50, 38, c), c => R('M50 8 92 50 50 92 8 50z', c), c => R('M15 15h70v70H15z', c, ' rx="4"'), c => R('M50 9 86 30v40L50 91 14 70V30z', c), c => R('m50 6 11 18 21-6-6 21 18 11-18 11 6 21-21-6-11 18-11-18-21 6 6-21L6 50l18-11-6-21 21 6z', c), c => petals(6, 16, 25, c), c => R('M33 10h34v23h23v34H67v23H33V67H10V33h23z', c)];
  const set = (id, name, note, style, ground, edge, patch, motifs, cls) => ({ id, name, note, cls, layers: [ground.split(' ').map((c, i) => R(ALL, c) + GROUND[style][i](lighter(c, .16))), edge.split(' ').map((c, i) => EDGE[style][i](c)), patch.split(' ').map((c, i) => PATCH[i](c)), motifs.split(' ').map(M)] });
  const SETS = [
    set('fair', 'Fair Isle', 'The classic. Itchy.', 0, '#c4213a #1d6b4a #24507a #cfc19d #7a2a4e #b9782a #3f8f9c', '#f3e2bd #e0a526 #ffffff #14231f #8fd0e4 #f29bb0 #9bd17a', '#fff8e6 #f7d98a #d4ebf2 #f6c9c4 #cfe5c6 #e2d3f0 #ffffff', 'tree star flake cane deer mitten heart'),
    set('glass', 'Stained Glass', 'Carols optional.', 1, '#1f3f7a #6b1f5c #0f6b66 #a8481c #8b1a2c #3d6b1f #4a3a8c', '#f0c456 #8fd3e8 #f29bb0 #c6e38f #f7f0d8 #ff9a4d #c9b3f5', '#fdf4cf #d8f0f7 #fbdde4 #e8f3cd #e6dcf5 #ffe0c2 #ffffff', 'candle bell heart bauble holly crown star'),
    set('bake', 'Gingerbread', 'Best before New Year.', 0, '#8a5530 #c98549 #5b3422 #d9ac74 #a8432f #6f7f4a #c46f86', '#ffffff #c4213a #f7d98a #8fc7a7 #3b2114 #f3a6b4 #7fc4dc', '#fff6e5 #f5d1c8 #d7ecdf #fbe7a8 #e2d3f0 #d5e6fa #ffffff', 'ginger pudding cane pie bell heart gravy'),
    set('down', 'Down Under', 'Wrong season for wool.', 1, '#1f8fa6 #e39a22 #2e7d5b #dcb978 #d9572f #24507a #a8456b', '#ffffff #0d4f5e #c4213a #f7e37a #184b33 #ffb38a #9fe0d2', '#e8f7f8 #ffe9b8 #d5efdc #fbd9c8 #ffffff #e6dcf5 #f7f3c8', 'sun wave gum prawn mango thong boom'),
    set('hallow', 'Halloween Town', 'What’s this? What’s this?', 0, '#251a35 #e2701c #3a3f55 #4e7a3a #6d2f7d #8c2436 #1f5a62', '#f3efe0 #0d0a14 #f4c13f #9bd17a #c9c3e6 #ff8f5a #7fd6d0', '#fdf1c9 #d5cdf0 #fbd2ab #d9efca #e9e6df #f6c4d2 #cfeaf0', 'pumpkin ghost bat spiral tree candle star'),
    set('wrap', 'Wrapping Paper', 'Mostly sticky tape.', 1, '#e8556b #5c8ac9 #c9cfca #3fa377 #e6b53f #9a6bc0 #ef8a4a', '#14231f #ffffff #c4213a #7b3f98 #1d6b4a #1f5a8c #fff2a8', '#ffffff #fdf0c4 #d5e6fa #fbd5db #d3efe2 #e8dcf7 #ffe2cc', 'gift cracker star heart sock bauble holly'),
    set('pole', 'North Pole Staff', 'Elves pay a deposit.', 0, '#2f6f9f #b3202f #1d6b4a #9db8c4 #4a3a7a #d28a2a #2a3f4a', '#ffffff #f4c13f #cfe4ea #1b2a33 #ff9aa8 #9fe0b8 #f7e3bd', '#ffffff #e3f2f8 #fdf0c4 #fbd9d4 #d9efdc #e2dcf5 #f3ead8', 'snowman penguin sleigh flake mitten deer tree'),
    set('lunch', 'Christmas Lunch', 'The gravy’s already on it.', 1, '#7a2233 #c07c10 #3f6b3a #b98a5a #8a4a24 #2f6b72 #a4506a', '#fff6e6 #f7d04a #f0a08a #d5ecb0 #2a1810 #9fdcd6 #ffffff', '#fff8e6 #fde3b0 #e3f0d5 #f9d6cc #e9dff2 #d4ecee #ffffff', 'gravy pudding pie prawn cracker crown candle'),
    set('hols', 'Summer Holiday', 'Sand in everything.', 0, '#1fa3a0 #ef6f53 #f0b13c #4a86c9 #d9b070 #4f9a5f #d8568a', '#ffffff #fff08a #0d4f5e #ffd0b0 #7a2a4e #c9f2ec #2a5fa0', '#fffbe8 #ffe6c4 #dff5f2 #ffdbe2 #e2ecfb #e6f5d8 #ffffff', 'palm icypole thong surf sun wave star'),
    set('boil', 'Boiled Wash', 'Somebody used the hot cycle. Go by the shapes.', 1, '#8f8a86 #9d9793 #847f7c #a39e99 #948f8a #8a8581 #9a958f', '#c3beb9 #bab5b0 #cbc6c1 #c0bbb6 #c7c2bd #bdb8b3 #c5c0bb', '#dedad5 #d8d4cf #e2deda #dad6d1 #e0dcd7 #d6d2cd #dcd8d3', 'tree bell sock crown gift snowman heart', 'boiled')];
  const LV = SETS.flatMap((s, k) => SIZES.map((z, i) => ({ id: s.id + '-' + (i + 1), n: z.n, name: null, label: s.name + ', ' + z.n, sub: z.cols + ' × ' + z.rows, group: s.name, set: s, size: z, seed: k * 97 + i * 1301 + 1, p: TARGETS[s.id][i] })));
  const starsFor = (l, n) => !n ? 0 : n <= l.p[0] ? 3 : n <= l.p[1] ? 2 : 1;

  CM.register({
    id: 'jumper', day: 2, name: 'Jumper Match', nyt: 'Tiles', reason: 'to a pair', tag: 'Unpick an ugly jumper, pair by pair', color: '#c4213a', print: ['mitten', 'thong'], unit: 'Jumper', files: [], total: LV.length, levels: () => LV, stars: (d, l) => starsFor(l, d.n),
    help: '<p>Every square is made of layers of pattern: background, edging, patch and picture. Tap two squares that share at least one layer and whatever they share is unpicked.</p><ul><li>The second square becomes your starting point for the next match, so you’re building a chain.</li><li>Tap a square that shares nothing and the chain breaks.</li><li>When a square is stripped bare, you can carry on from any square you like without breaking the chain.</li></ul><p>Clear every square to finish, which you always can: each pattern comes in even numbers. <b>Fewer matches earn more stars</b>, so look for squares that share two or three layers at once. A miss counts as a match.</p><p>There are ten jumpers in four sizes. S has three layers of pattern and the rest have four. L has more designs, so good matches are harder to spot, and XL is the size they had left. The last jumper has been through a boil wash, so go by shape and not colour.</p>',
    mount(ctx) {
      const T = ctx.level.set, Z = ctx.level.size, COLS = Z.cols, N = COLS * Z.rows, start = deal(Z, ctx.level.seed), fresh = () => ({ t: start.map(x => x.slice()), sel: -1, n: 0, chain: 0, best: 0, over: '' });
      const sound = s => s && s.n >= 0 && Array.isArray(s.t) && s.t.length === N && s.t.every(t => Array.isArray(t) && t.length === 4 && t.every(v => v >= -1 && v < 7)); let S = sound(ctx.saved) ? ctx.saved : fresh(), undo = [];
      const grid = el('div.jm-grid', { cls: T.cls || '', style: '--cols:' + COLS + ';--rows:' + Z.rows }), tiles = [], info = el('div.jm-info'), svgOf = t => '<svg viewBox="0 0 100 100" aria-hidden="true">' + t.map((v, l) => v < 0 ? '' : '<g class="l' + l + '">' + T.layers[l][v] + '</g>').join('') + '</svg>', empty = t => t.every(v => v < 0);
      for (let i = 0; i < N; i++) { const b = el('button.jm-t', { onclick: () => tap(i) }); tiles.push(b); grid.append(b); }
      ctx.root.append(info, el('div.stage', {}, el('div.jm-wool', {}, grid), el('p.jm-note.hide-done', { text: T.note })));
      ctx.tools([{ icon: CMI.bulb, label: 'Show a match', fn: hint }, { icon: CMI.undo, label: 'Undo', fn: () => { if (S.over || !undo.length) return; S = JSON.parse(undo.pop()); ctx.save(S); draw(); } }]);
      function one(i) { const t = S.t[i], b = tiles[i]; b.innerHTML = svgOf(t); b.disabled = empty(t); b.setAttribute('aria-pressed', String(S.sel === i)); b.setAttribute('aria-label', empty(t) ? 'Plain wool' : 'Square ' + (i + 1) + ', layers left: ' + t.map((v, l) => v < 0 ? '' : ['background', 'edging', 'patch', 'picture'][l] + ' ' + (v + 1)).filter(Boolean).join(', ')); }
      function head() { const k = Math.max(1, starsFor(ctx.level, S.n || 1)), cap = k > 1 ? ctx.level.p[3 - k] : 0; info.innerHTML = '<span aria-label="' + S.n + ' matches made. ' + (cap ? 'Finish within ' + cap + ' for ' + k + ' stars.' : 'One star for finishing.') + '"><b>' + S.n + '</b> ' + (cap ? 'of ' + cap + ' for' : S.n === 1 ? 'match' : 'matches') + CM.stars(k) + '</span><span><b>' + S.chain + '</b> chain</span><span><b>' + S.t.filter(empty).length + '</b> of ' + N + ' bare</span>'; }
      function draw() { for (let i = 0; i < N; i++) one(i); head(); }
      const common = (a, b) => S.t[a].map((v, l) => v >= 0 && v === S.t[b][l] ? l : -1).filter(l => l >= 0);
      function tap(i) {
        if (S.over || empty(S.t[i])) return; if (S.sel === i) { S.sel = -1; ctx.save(S); return one(i); }
        const a = S.sel; if (a < 0) { S.sel = i; ctx.save(S); return one(i); }
        const m = common(a, i); undo.push(JSON.stringify(S)); if (undo.length > 200) undo.shift();
        S.n++; if (!m.length) { CM.toast(S.chain > 1 ? 'Nothing in common. Chain broken at ' + S.chain : 'Nothing in common'); S.chain = 0; S.sel = i; ctx.save(S); one(a); one(i); head(); return; }
        m.forEach(l => { S.t[a][l] = S.t[i][l] = -1; }); S.chain++; S.best = Math.max(S.best, S.chain); S.sel = empty(S.t[i]) ? -1 : i; const over = S.t.every(empty); if (over) S.over = 'won'; ctx.save(S);
        [a, i].forEach(k => { m.forEach(l => tiles[k].querySelectorAll('.l' + l).forEach(g => g.classList.add('gone'))); }); tiles[a].setAttribute('aria-pressed', 'false'); tiles[i].setAttribute('aria-pressed', String(S.sel === i)); setTimeout(() => { one(a); one(i); }, CM.reduced() ? 0 : 190); head(); if (over) end();
      }
      function hint() { if (S.over) return; const from = S.sel >= 0 ? [S.sel] : [...Array(N).keys()].filter(i => !empty(S.t[i])); for (const a of from) for (let b = 0; b < N; b++) if (a !== b && common(a, b).length) { [a, b].forEach(k => { tiles[k].classList.remove('wink'); void tiles[k].offsetWidth; tiles[k].classList.add('wink'); }); return; } CM.toast('Nothing matches this one. Tap it to let go'); }
      function end() {
        const old = ctx.done || {}, k = starsFor(ctx.level, S.n), n = Math.min(old.n || 1e9, S.n), p = ctx.level.p;
        ctx.finish({ record: { n, b: Math.max(old.b || 0, S.best) }, stars: k, title: 'Down to plain wool', body: el('div', {}, el('p.big', { text: 'Unpicked in ' + S.n + ' matches' }), el('p.muted', { text: (k < 3 ? (k < 2 ? 'Two stars for ' + p[1] + ', three for ' : 'Three stars for ') + p[0] + '. ' : '') + 'Longest chain: ' + S.best + '.' })), share: 'Jumper Match: ' + ctx.level.label + '\n🧶 ' + '⭐'.repeat(k) + ' ' + S.n + ' matches', retry: k < 3 ? 'Try again' : null, next: 'Next jumper' });
      }
      draw(); if (S.over) ctx.doneBar(null, { next: 'Next jumper' });
      return { onKey(k) { if (k.slice(0, 5) !== 'Arrow') return false; const at = tiles.indexOf(document.activeElement); let j = at < 0 ? 0 : at; const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLS, ArrowDown: COLS }[k]; for (j += at < 0 ? 0 : d; j >= 0 && j < N; j += d) if (!tiles[j].disabled) { tiles[j].focus(); break; } } };
    }
  });
})();
