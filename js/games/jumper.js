/* Jumper Match: strip an ugly jumper back to plain wool by pairing up its patterns. */
(function () {
  'use strict';
  const { el } = CM, COLS = 5, ROWS = 6, N = 30;
  // Each set has four layers of five designs. Every design differs from its layer-mates in shape as well as colour.
  const R = (p, f, x) => '<path d="' + p + '" fill="' + f + '"' + (x || '') + '/>', C = (x, y, r, f) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"/>', L = (p, s, w) => '<path d="' + p + '" fill="none" stroke="' + s + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  const M = n => '<g transform="translate(26 26) scale(.75)">' + CMI.raw[n] + '</g>';
  // Layer builders take five colours and give five shapes. The motif in the middle carries the theme.
  const grounds = c => [R('M0 0h100v100H0z', c[0]), R('M0 0h100v100H0z', c[1]) + R('M0 0h50v50H0zM50 50h50v50H50z', c[5]), R('M0 0h100v100H0z', c[2]) + R('M0 0h20v100H0zM40 0h20v100H40zM80 0h20v100H80z', c[6]), R('M0 0h100v100H0z', c[3]) + R('M0 0h100L0 100z', c[7]), R('M0 0h100v100H0z', c[4]) + R('M0 0h100v20H0zM0 40h100v20H0zM0 80h100v20H0z', c[8])];
  const corners = c => [[6, 6], [94, 6], [6, 94], [94, 94]].map(p => C(p[0], p[1], 15, c[0])).join('').split('|').concat([R('M0 0h26L0 26zM100 0v26L74 0zM0 100V74l26 26zM100 100H74l26-26z', c[1]), R('M4 4h18v18H4zM78 4h18v18H78zM4 78h18v18H4zM78 78h18v18H78z', c[2]), L('M6 26V6h20M74 6h20v20M6 74v20h20M94 74v20H74', c[3], 8), R('M50 0l12 14H38zM50 100 38 86h24zM0 50l14-12v24zM100 50 86 62V38z', c[4])]);
  const rings = c => [C(50, 50, 38, c[0]), R('M50 8 92 50 50 92 8 50z', c[1]), R('M15 15h70v70H15z', c[2], ' rx="4"'), R('M50 9 86 30v40L50 91 14 70V30z', c[3]), R('m50 6 11 18 21-6-6 21 18 11-18 11 6 21-21-6-11 18-11-18-21 6 6-21L6 50l18-11-6-21 21 6z', c[4])];
  const set = (id, name, note, g, k, r, m) => ({ id, name, note, layers: [grounds(g), corners(k), rings(r), m.map(M)] });
  const SETS = [
    set('fair', 'Fair Isle', 'The classic. Itchy.', ['#c4213a', '#1d6b4a', '#24507a', '#e8e0cc', '#7a2a4e', '#2f8a62', '#33689b', '#d3c6a4', '#95406a'], ['#f3e2bd', '#e0a526', '#fff', '#14231f', '#5fa8bf'], ['#fff8e6', '#f7d98a', '#d4ebf2', '#f6c9c4', '#cfe5c6'], ['tree', 'star', 'flake', 'cane', 'deer']),
    set('glass', 'Stained Glass', 'Carols optional.', ['#1f3f7a', '#6b1f5c', '#0f6b66', '#a8481c', '#8b1a2c', '#83306f', '#17857f', '#c25e2b', '#a82d40'], ['#f0c456', '#8fd3e8', '#f29bb0', '#c6e38f', '#f7f0d8'], ['#fdf4cf', '#d8f0f7', '#fbdde4', '#e8f3cd', '#e6dcf5'], ['candle', 'bell', 'heart', 'bauble', 'holly']),
    set('bake', 'Gingerbread', 'Best before New Year.', ['#8a5530', '#c98549', '#5b3422', '#e6b980', '#a8432f', '#d99a61', '#6f4330', '#f0cda0', '#bf5a45'], ['#fff', '#c4213a', '#f7d98a', '#8fc7a7', '#3b2114'], ['#fff6e5', '#f5d1c8', '#d7ecdf', '#fbe7a8', '#e2d3f0'], ['ginger', 'pudding', 'cane', 'mango', 'sock']),
    set('down', 'Down Under', 'Wrong season for wool.', ['#1f8fa6', '#f0b13c', '#2e7d5b', '#e8c98f', '#d9572f', '#f7c766', '#3d946d', '#f3dcae', '#e87350'], ['#fff', '#0d4f5e', '#c4213a', '#f7e37a', '#184b33'], ['#e8f7f8', '#ffe9b8', '#d5efdc', '#fbd9c8', '#fff'], ['sun', 'wave', 'gum', 'prawn', 'mango']),
    set('hallow', 'Halloween Town', 'What’s this? What’s this?', ['#251a35', '#e2701c', '#3a3f55', '#4e7a3a', '#6d2f7d', '#f08a3a', '#4b516b', '#659350', '#86439a'], ['#f3efe0', '#0d0a14', '#f4c13f', '#9bd17a', '#c9c3e6'], ['#fdf1c9', '#d5cdf0', '#fbd2ab', '#d9efca', '#e9e6df'], ['pumpkin', 'ghost', 'bat', 'spiral', 'tree']),
    set('wrap', 'Wrapping Paper', 'Mostly sticky tape.', ['#e8556b', '#5c8ac9', '#f2f2ee', '#3fa377', '#f0c456', '#7ba3d8', '#dfe3e0', '#5cba8f', '#f7d987'], ['#14231f', '#fff', '#c4213a', '#7b3f98', '#1d6b4a'], ['#fff', '#fdf0c4', '#d5e6fa', '#fbd5db', '#d3efe2'], ['gift', 'boom', 'star', 'heart', 'sock'])
  ];
  const levels = () => SETS.flatMap((s, k) => [1, 2, 3, 4].map(n => ({ id: s.id + '-' + n, n, name: null, label: s.name + ' ' + n, group: s.name, set: s, seed: k * 97 + n * 7919 })));
  const LV = levels();
  function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // Thirty tiles, six of each design per layer, no two tiles wholly alike at the start.
  function deal(seed) {
    const r = rng(seed);
    for (;;) { const lay = [0, 1, 2, 3].map(() => { const a = Array.from({ length: N }, (_, i) => i % 5); for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }); const keys = new Set(lay[0].map((_, i) => lay.map(l => l[i]).join(''))); if (keys.size === N) return Array.from({ length: N }, (_, i) => lay.map(l => l[i])); }
  }
  CM.register({
    id: 'jumper', day: 2, name: 'Jumper Match', nyt: 'Tiles', reason: 'to a pair', tag: 'Unpick an ugly jumper, pair by pair', color: '#c4213a', unit: 'Jumper', files: [], total: LV.length, levels: () => LV,
    help: '<p>Every square has four layers of pattern: background, edging, shape and picture. Tap two squares that share at least one layer and whatever they share is unpicked.</p><ul><li>The second square becomes your starting point for the next match, so you’re building a chain.</li><li>Tap a square that shares nothing and the chain breaks.</li><li>When a square is stripped bare, you can carry on from any square you like without breaking the chain.</li></ul><p>Clear all thirty squares to finish. You can always finish: every pattern comes in even numbers. The target is a single unbroken chain.</p>',
    mount(ctx) {
      const T = ctx.level.set, start = deal(ctx.level.seed), fresh = () => ({ t: start.map(x => x.slice()), sel: -1, chain: 0, best: 0, breaks: 0, over: '' }); let S = ctx.saved && Array.isArray(ctx.saved.t) ? ctx.saved : fresh(), undo = [];
      const grid = el('div.jm-grid'), tiles = [], info = el('div.jm-info'), svgOf = t => '<svg viewBox="0 0 100 100" aria-hidden="true">' + t.map((v, l) => v < 0 ? '' : '<g class="l' + l + '">' + T.layers[l][v] + '</g>').join('') + '</svg>', empty = t => t.every(v => v < 0);
      for (let i = 0; i < N; i++) { const b = el('button.jm-t', { onclick: () => tap(i) }); tiles.push(b); grid.append(b); }
      ctx.root.append(info, el('div.stage', {}, el('div.jm-wool', {}, grid)));
      ctx.tools([{ icon: CMI.bulb, label: 'Show a match', fn: hint }, { icon: CMI.undo, label: 'Undo', fn: () => { if (S.over || !undo.length) return; S = JSON.parse(undo.pop()); ctx.save(S); draw(); } }]);
      function one(i) { const t = S.t[i], b = tiles[i]; b.innerHTML = svgOf(t); b.disabled = empty(t); b.setAttribute('aria-pressed', String(S.sel === i)); b.setAttribute('aria-label', empty(t) ? 'Plain wool' : 'Square ' + (i + 1) + ', layers left: ' + t.map((v, l) => v < 0 ? '' : ['background', 'edging', 'shape', 'picture'][l] + ' ' + (v + 1)).filter(Boolean).join(', ')); }
      function head() { info.innerHTML = '<span><b>' + S.chain + '</b> chain</span><span><b>' + S.best + '</b> longest</span><span><b>' + S.t.filter(empty).length + '</b> of 30 bare</span>'; }
      function draw() { for (let i = 0; i < N; i++) one(i); head(); }
      const common = (a, b) => S.t[a].map((v, l) => v >= 0 && v === S.t[b][l] ? l : -1).filter(l => l >= 0);
      function tap(i) {
        if (S.over || empty(S.t[i])) return; if (S.sel === i) { S.sel = -1; ctx.save(S); return one(i); }
        const a = S.sel; if (a < 0) { S.sel = i; ctx.save(S); return one(i); }
        const m = common(a, i); undo.push(JSON.stringify(S)); if (undo.length > 200) undo.shift();
        if (!m.length) { if (S.chain) { S.breaks++; CM.toast('Chain broken at ' + S.chain); } S.chain = 0; S.sel = i; ctx.save(S); one(a); one(i); head(); return; }
        m.forEach(l => { S.t[a][l] = S.t[i][l] = -1; }); S.chain++; S.best = Math.max(S.best, S.chain); S.sel = empty(S.t[i]) ? -1 : i; const over = S.t.every(empty); if (over) S.over = 'won'; ctx.save(S);
        [a, i].forEach(k => { m.forEach(l => tiles[k].querySelectorAll('.l' + l).forEach(g => g.classList.add('gone'))); }); tiles[a].setAttribute('aria-pressed', 'false'); tiles[i].setAttribute('aria-pressed', String(S.sel === i)); setTimeout(() => { one(a); one(i); }, CM.reduced() ? 0 : 190); head(); if (over) end();
      }
      function hint() { if (S.over) return; const from = S.sel >= 0 ? [S.sel] : [...Array(N).keys()].filter(i => !empty(S.t[i])); for (const a of from) for (let b = 0; b < N; b++) if (a !== b && common(a, b).length) { [a, b].forEach(k => { tiles[k].classList.remove('wink'); void tiles[k].offsetWidth; tiles[k].classList.add('wink'); }); return; } CM.toast('Nothing matches this one. Tap it to let go'); }
      function end() { const rec = (ctx.done || {}).b || 0; ctx.finish({ record: { b: Math.max(rec, S.best) }, title: S.breaks ? 'Down to plain wool' : 'One unbroken thread', body: el('div', {}, el('p.big', { text: 'Longest chain: ' + S.best }), el('p.muted', { text: S.breaks ? 'The chain broke ' + (S.breaks === 1 ? 'once.' : S.breaks + ' times.') : 'Not a single break.' })), share: 'Jumper Match: ' + ctx.level.label + '\n🧶 Longest chain ' + S.best + (S.breaks ? '' : ', unbroken'), retry: S.breaks ? 'Again' : null, next: 'Next jumper' }); }
      draw(); if (S.over) ctx.doneBar(null, { next: 'Next jumper' });
      return { onKey(k) { if (k.slice(0, 5) !== 'Arrow') return false; const at = tiles.indexOf(document.activeElement); let j = at < 0 ? 0 : at; const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLS, ArrowDown: COLS }[k]; for (j += at < 0 ? 0 : d; j >= 0 && j < N; j += d) if (!tiles[j].disabled) { tiles[j].focus(); break; } } };
    }
  });
})();
