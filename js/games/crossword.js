/* One crossword engine, three games: The Mini, Cryptmas and Stocking Filler. */
(function () {
  'use strict';
  const { el } = CM;

  function mount(ctx, kind) {
    const P = ctx.level.p, W = P.w, H = P.h, N = W * H, g = P.g, cryptic = kind === 'cryptic';
    const block = i => g[i] === '#', at = (x, y) => x < 0 || y < 0 || x >= W || y >= H || block(y * W + x) ? -1 : y * W + x;
    // Slots, numbered the same way as the data files.
    const slots = { a: [], d: [] }, inA = Array(N).fill(null), inD = Array(N).fill(null), num = {}; let n = 0;
    for (let i = 0; i < N; i++) {
      if (block(i)) continue; const x = i % W, y = i / W | 0, sa = at(x - 1, y) < 0 && at(x + 1, y) >= 0, sd = at(x, y - 1) < 0 && at(x, y + 1) >= 0;
      if (sa || sd) num[i] = ++n;
      if (sa) { const c = []; for (let k = x; at(k, y) >= 0; k++) c.push(y * W + k); add('a', c, inA); } if (sd) { const c = []; for (let k = y; at(x, k) >= 0; k++) c.push(k * W + x); add('d', c, inD); }
    }
    function add(dir, c, map) { const cl = P[dir].find(q => q[0] === n) || [n, '', String(c.length)], s = { dir, n, c, clue: cl[1], len: cl[2], def: cl[3], why: cl[4], word: c.map(i => g[i]).join('') }; slots[dir].push(s); c.forEach(i => { map[i] = s; }); }
    const all = slots.a.concat(slots.d);
    const blank = () => ({ v: [...g].map(c => c === '#' ? '#' : '.').join(''), rev: [], bad: [], defs: [], help: 0, over: '' });
    let S = ctx.saved && ctx.saved.v && ctx.saved.v.length === N ? Object.assign(blank(), ctx.saved) : blank(), cell = 0, dir = 'a', warned = false, away = false; // away: the keyboard has left the grid for the buttons
    const val = i => S.v[i] === '.' ? '' : S.v[i], put = (i, c) => { S.v = S.v.slice(0, i) + (c || '.') + S.v.slice(i + 1); S.bad = S.bad.filter(x => x !== i); };
    const slotAt = (i, d) => (d === 'a' ? inA : inD)[i], cur = () => slotAt(cell, dir) || slotAt(cell, dir === 'a' ? 'd' : 'a'), full = s => s.c.every(i => val(i));

    const cells = [], grid = el('div.cw-grid', { style: '--w:' + W + ';--h:' + H, role: 'group', 'aria-label': 'Crossword grid' });
    for (let i = 0; i < N; i++) { if (block(i)) { grid.append(el('i.cw-b')); cells.push(null); continue; } const b = el('button.cw-c', { tabindex: '-1', onclick: () => { if (S.over) return pick(i); if (i === cell) flip(); else pick(i); } }, num[i] ? el('small', { text: num[i] }) : null, el('b')); cells.push(b); grid.append(b); }
    const clueText = el('button.cw-clue', { onclick: flip, 'aria-live': 'polite' }), bar = el('div.cw-bar', {}, CM.iconBtn(CMI.left, 'Previous clue', () => step(-1)), clueText, CM.iconBtn(CMI.right, 'Next clue', () => step(1)));
    const kb = CM.keyboard(key, { enter: 'Next' }), lists = el('div.cw-lists');
    ctx.root.classList.add('cw'); ctx.root.append(el('div.cw-main', {}, el('div.stage', {}, grid), bar, el('div.kb-wrap.hide-done', {}, kb.el)), lists);
    ctx.tools([{ icon: CMI.bulb, label: 'Check and reveal', fn: helpMenu }, { icon: CMI.list, label: 'All clues', fn: clueSheet }, { icon: CMI.clock, label: 'Timer', pressed: String(CM.settings.timers), fn: e => toggleTimer(e) }]);
    function toggleTimer(e) { CM.settings.timers = !CM.settings.timers; CM.store.set('settings', CM.settings); e.currentTarget.setAttribute('aria-pressed', String(CM.settings.timers)); CM.syncTimer(); CM.toast(CM.settings.timers ? 'Timer on' : 'Timer off'); }

    const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    function clueHTML(s) {
      let t = esc(CM.typo(s.clue)); if (cryptic && s.def && (S.defs.includes(s.dir + s.n) || S.over)) { const at = s.def === 'all of it' ? 0 : s.clue.indexOf(s.def), end = s.def === 'all of it' ? s.clue.length : at + s.def.length, all = CM.typo(s.clue); if (at >= 0) t = esc(all.slice(0, at)) + '<u>' + esc(all.slice(at, end)) + '</u>' + esc(all.slice(end)); } return t + ' <span class="cw-len">(' + s.len + ')</span>'; }
    // PLUMPUDDING (4,7) reads better as PLUM PUDDING.
    function pretty(s) { let i = 0; return s.len.split(/([,-])/).map(p => p === ',' ? ' ' : p === '-' ? '-' : s.word.slice(i, i += +p)).join(''); }
    function item(s, done) { return el('button.cw-item', { cls: (full(s) ? 'full ' : '') + (s === cur() ? 'here' : ''), 'data-s': s.dir + s.n, onclick: () => { choose(s); if (done) done(); }, html: '<b>' + s.n + '</b><span>' + clueHTML(s) + '</span>' }); }
    function fillLists(box, done) { box.innerHTML = ''; box.append(el('section', {}, el('h3', { text: 'Across' }), slots.a.map(s => item(s, done))), el('section', {}, el('h3', { text: 'Down' }), slots.d.map(s => item(s, done)))); }
    function clueSheet() { const b = el('div.cw-sheet'), sh = CM.sheet('Clues', b); fillLists(b, () => sh.close()); }
    const wide = matchMedia('(min-width: 900px)');

    function draw() {
      const s = cur(), on = new Set(s ? s.c : []);
      for (let i = 0; i < N; i++) { const b = cells[i]; if (!b) continue; const v = val(i); b.lastChild.textContent = v; b.className = 'cw-c' + (i === cell && !S.over ? ' sel' : on.has(i) ? ' on' : '') + (S.bad.includes(i) ? ' bad' : '') + (S.rev.includes(i) ? ' rev' : ''); b.setAttribute('aria-label', (v || 'blank') + ', row ' + ((i / W | 0) + 1) + ' column ' + (i % W + 1)); }
      if (s) { clueText.innerHTML = '<b>' + s.n + (s.dir === 'a' ? ' across' : ' down') + '</b><span>' + clueHTML(s) + '</span>'; }
      if (wide.matches) { fillLists(lists); const h = lists.querySelector('.here'); if (h) { const sec = h.parentElement, t = h.offsetTop - sec.offsetTop; if (t < sec.scrollTop + 30 || t > sec.scrollTop + sec.clientHeight - 60) sec.scrollTop = t - 60; } }
    }
    function pick(i) { cell = i; if (!slotAt(i, dir)) dir = dir === 'a' ? 'd' : 'a'; draw(); }
    function flip() { const o = dir === 'a' ? 'd' : 'a'; if (slotAt(cell, o)) dir = o; draw(); }
    function choose(s) { dir = s.dir; cell = s.c.find(i => !val(i)); if (cell === undefined) cell = s.c[0]; draw(); }
    function step(by, open) { let i = all.indexOf(cur()); for (let k = 0; k < all.length; k++) { i = (i + by + all.length) % all.length; if (!open || !full(all[i])) break; } choose(all[i]); }
    function key(k, e) {
      const arrow = k.slice(0, 5) === 'Arrow';
      if (S.over) return arrow ? move(k) : false;
      if (away && /^([A-Z]|BACK|Arrow.*)$/.test(k)) { away = false; if (document.activeElement) document.activeElement.blur(); }
      if (away) return false;
      const i = all.indexOf(cur()); if (k === 'Escape' || (k === 'Tab' && i === (e && e.shiftKey ? 0 : all.length - 1))) { away = true; ctx.page.querySelector('.bar a').focus(); if (e) e.preventDefault(); return; }
      if (/^[A-Z]$/.test(k)) {
        const s = cur(), had = val(cell), p = s.c.indexOf(cell); put(cell, k); ctx.save(S);
        if (had) { if (p < s.c.length - 1) cell = s.c[p + 1]; } else { const nx = s.c.slice(p + 1).find(i => !val(i)); if (nx !== undefined) cell = nx; else if (full(s)) { if (!test()) { if (S.v.includes('.')) step(1, true); } return; } else { const any = s.c.find(i => !val(i)); if (any !== undefined) cell = any; } }
        if (!test()) draw();
      } else if (k === 'BACK') { if (val(cell)) put(cell, ''); else { const s = cur(), p = s.c.indexOf(cell); if (p > 0) { cell = s.c[p - 1]; put(cell, ''); } } warned = false; ctx.save(S); draw(); }
      else if (k === 'ENTER' || k === 'Tab') step(e && e.shiftKey ? -1 : 1, false); else if (k === ' ') flip(); else if (k.slice(0, 5) === 'Arrow') move(k); else return false;
    }
    function move(k) {
      const dx = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0, dy = k === 'ArrowUp' ? -1 : k === 'ArrowDown' ? 1 : 0, want = dx ? 'a' : 'd';
      if (dir !== want && slotAt(cell, want) && !S.over) { dir = want; return draw(); }
      let x = cell % W + dx, y = (cell / W | 0) + dy; while (x >= 0 && y >= 0 && x < W && y < H) { if (!block(y * W + x)) { cell = y * W + x; if (!slotAt(cell, dir)) dir = dir === 'a' ? 'd' : 'a'; return draw(); } x += dx; y += dy; }
    }
    function test() {
      if (S.over) return true; if (S.v === g) { S.over = 'won'; S.bad = []; ctx.save(S); draw(); end(); return true; }
      if (!S.v.includes('.')) { draw(); if (!warned) { warned = true; CM.toast('Full, but something’s not right', 2400); } return true; }
      return false;
    }
    function check(list) { const f = list.filter(i => val(i)), bad = f.filter(i => val(i) !== g[i]); S.bad = [...new Set(S.bad.filter(i => !list.includes(i)).concat(bad))]; if (f.length) S.help++; ctx.save(S); draw(); CM.toast(!f.length ? (list.length === 1 ? 'That square is empty' : list.length < cells.filter(Boolean).length ? 'No letters in ' + cur().n + (cur().dir === 'a' ? ' across' : ' down') + ' yet' : 'Nothing to check yet') : bad.length ? bad.length + (bad.length === 1 ? ' letter is' : ' letters are') + ' wrong' : 'All correct so far'); }
    function reveal(list) { list.filter(i => val(i) !== g[i]).forEach(i => { put(i, g[i]); S.rev.push(i); }); S.help++; ctx.save(S); if (!test()) draw(); }
    function helpMenu() {
      const s = cur(), id = s.dir + s.n, whole = [...g].map((c, i) => i).filter(i => !block(i)), nm = s.n + (s.dir === 'a' ? ' across' : ' down');
      const b = (t, fn, cls) => el('button.btn.ghost', { text: t, cls: cls, onclick: () => { sh.close(); fn(); } });
      const parts = [el('p.cw-now', { html: '<b>' + nm + '</b> ' + clueHTML(s) })];
      if (cryptic) parts.push(el('h3', { text: 'Untangle this clue' }), el('div.help-grid', {}, b('Underline the definition', () => { if (!S.defs.includes(id)) { S.defs.push(id); ctx.save(S); } draw(); }), b('Explain the answer', () => explain(s))));
      if (!S.over) parts.push(el('h3', { text: 'Check' }), el('div.help-grid.three', {}, b('Letter', () => check([cell])), b('Word', () => check(s.c)), b('Grid', () => check(whole))), el('h3', { text: 'Reveal' }), el('div.help-grid.three', {}, b('Letter', () => reveal([cell])), b('Word', () => reveal(s.c)), b('Grid', () => CM.confirm('Reveal everything?', 'The whole grid will be filled in for you.', 'Reveal it', () => reveal(whole)))), el('div.row-btns', {}, b('Clear the grid', () => CM.confirm('Clear the grid?', 'Every letter you’ve entered will go.', 'Clear it', ctx.restart))));
      const sh = CM.sheet(cryptic ? 'A little help' : 'Check and reveal', parts);
    }
    function explain(s) { S.help++; if (!S.defs.includes(s.dir + s.n)) S.defs.push(s.dir + s.n); ctx.save(S); draw(); CM.sheet('How it works', [el('p.cw-now', { html: clueHTML(s) }), el('p.big', { text: pretty(s), style: 'font:700 1.7rem var(--slab);margin:.8rem 0 .3rem' }), el('p', { text: CM.typo(s.why || '') })]); }
    function end() {
      const all = S.rev.length >= [...g].filter(c => c !== '#').length * .6, body = [el('p.muted', { text: S.help ? (S.rev.length ? S.rev.length + (S.rev.length === 1 ? ' letter' : ' letters') + ' revealed.' : 'Checked along the way, nothing revealed.') : 'No help at all.' })];
      if (cryptic) body.push(el('div.row-btns', {}, el('button.btn.ghost', { text: 'Every clue explained', onclick: explainAll })));
      ctx.finish({ helped: S.rev.length > 0, title: all ? 'Filled in' : S.help ? 'Finished' : 'Finished, unaided', body: el('div', {}, body), share: secs => ctx.def.name + ': ' + (ctx.level.title || '#' + ctx.level.n) + '\n' + (S.help ? '✅ Finished' + (S.rev.length ? ', ' + S.rev.length + ' letters revealed' : '') : '⭐ Finished without help') + (secs ? '\n⏱ ' + CM.fmt(secs) : ''), next: kind === 'mini' ? 'Next mini' : 'Next crossword' });
    }
    function explainAll() { CM.sheet('Every clue explained', el('div.cw-why', {}, all.map(s => el('div', {}, el('p', { html: '<b>' + s.n + (s.dir === 'a' ? 'a' : 'd') + '</b> ' + clueHTML(s) }), el('p.muted', { html: '<b>' + pretty(s) + '</b>: ' + esc(CM.typo(s.why || '')) }))))); }
    ctx.root.addEventListener('pointerdown', () => { away = false; });
    choose(slots.a[0] || slots.d[0]);
    if (S.over) { ctx.doneBar(cryptic ? explainAll : null, { next: kind === 'mini' ? 'Next mini' : 'Next crossword' }); if (cryptic) ctx.root.querySelector('.done-bar .ghost').textContent = 'Explanations'; }
    return { onKey: key, onResize: draw };
  }

  const reg = (kind, props) => { let list = null; CM.register(Object.assign({ id: kind, files: ['data/' + kind + '.js'], total: CM_DATA.counts[kind], timed: true, levels: () => list || (list = CM_DATA[kind].map((p, i) => { const warm = /^Warm-up: /.test(p.t || ''), title = CM.typo((p.t || '').replace(/^Warm-up: /, '')); return { id: p.id, n: i + 1, p, title, name: title || null, sub: p.w + ' × ' + p.h, group: kind === 'cryptic' ? (warm ? 'Warm-ups' : p.w < 9 ? 'One for the road' : 'Full size') : '' }; })), mount: ctx => mount(ctx, kind) }, props)); };
  const basics = '<ul><li>Tap a square to start. Tap it again to switch between across and down.</li><li>The arrows either side of the clue step through the rest.</li><li>The bulb checks or reveals a letter, a word or the whole grid.</li><li>On a keyboard, Tab moves to the next clue and Escape moves to the buttons.</li></ul><p>There’s no clock unless you want one: the clock button turns it on and off.</p>';
  reg('mini', { day: 5, name: 'Mince Pie Mini', nyt: 'The Mini', reason: 'by five', tag: 'A bite-sized crossword', color: '#b4570f', print: ['pie', 'mango'], unit: 'Mini', help: '<p>A small crossword, five squares by five, best taken with something warm.</p>' + basics });
  reg('filler', { day: 11, name: 'Stocking Filler', nyt: 'The Crossword', reason: 'by eleven', tag: 'A proper crossword with plain clues', color: '#3a4f8a', print: ['sock', 'icypole'], unit: 'Crossword', help: '<p>An 11 by 11 crossword with straightforward clues. The numbers in brackets give the length of the answer, so (6,5) is a six-letter word and a five-letter word, entered without a gap.</p><p>Spelling is British and Australian: it’s <b>colour</b> and <b>jewellery</b> here.</p>' + basics });
  reg('cryptic', { day: 10, name: 'Cryptmas', nyt: 'the cryptic crossword', reason: 'out of ten for difficulty', tag: 'Cryptic clues, with explanations', color: '#4a2a5e', print: ['candle', 'palm'], unit: 'Cryptic', help:
    '<p>A cryptic clue is two clues stuck together. One part is a plain <b>definition</b>, always at the very start or the very end. The rest is <b>wordplay</b> that builds the same answer another way. Ignore what the sentence seems to be about and look for the join.</p>'
    + '<h3>The tricks</h3><table><tr><td><b>Anagram</b></td><td>“Danger! Wild goose (6)”<br>DANGER, gone wild: <b>GANDER</b></td></tr><tr><td><b>Hidden</b></td><td>“Part of Graham’s Christmas lunch (3)”<br>gra<b>HAM</b></td></tr><tr><td><b>Charade</b></td><td>“Vehicle decay makes snowman’s nose (6)”<br>CAR + ROT: <b>CARROT</b></td></tr><tr><td><b>Container</b></td><td>“Cal grabs nothing, a naughty child’s gift (4)”<br>CAL around O: <b>COAL</b></td></tr><tr><td><b>Reversal</b></td><td>“Drawer pushed back for a prize (6)”<br>DRAWER backwards: <b>REWARD</b></td></tr><tr><td><b>Sounds like</b></td><td>“Expensive-sounding sleigh puller (4)”<br>“dear”: <b>DEER</b></td></tr><tr><td><b>Deletion</b></td><td>“Twine, start snipped, reveals a drink (4)”<br>tWINE: <b>WINE</b></td></tr><tr><td><b>Two meanings</b></td><td>“Here, wrapped under the tree (7)”<br><b>PRESENT</b>, twice over</td></tr><tr><td><b>Just a joke</b></td><td>“It’s best not to be caught under it with your boss (9)”<br><b>MISTLETOE</b></td></tr></table>'
    + '<h3>Spotting them</h3><ul><li>Words such as <i>broken, drunk, scrambled, off</i> suggest an anagram.</li><li><i>Some, part of, held by</i> suggest a hidden word.</li><li><i>Reportedly, we hear, on the radio</i> suggest a sound-alike.</li><li><i>Back, returning, up</i> suggest a reversal.</li></ul><h3>Useful shorthand</h3><p>love, nothing, ring = O; one = I or A; quiet = P or SH; loud = F; father = PA; sailor = TAR or AB; doctor = DR or MO; worker = ANT or BEE; about = RE or C; church = CE or CH; saint = S or ST; the French = LE or LA; points = N, E, S, W; learner = L; right = R; left = L.</p>'
    + '<h3>If you’re stuck</h3><p>The bulb will underline the definition, which is often enough. It can also explain any answer in full. Start with the 7 by 7 warm-ups.</p>' + basics });
})();
