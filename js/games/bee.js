/* Jingle Bee: make words from seven letters, always using the middle one. */
(function () {
  'use strict';
  const { el } = CM; let list = null;
  const levels = () => list || (list = CM_DATA.bee.map((b, i) => ({ id: b.id, n: i + 1, b: Object.assign(b, { note: CM.typo(b.note || '') }) })));
  const RANKS = [[0, 'Lump of Coal'], [.02, 'Stocking Filler'], [.05, 'Carol Singer'], [.08, 'Mince Pie'], [.15, 'Elf'], [.25, 'Head Elf'], [.4, 'Reindeer'], [.5, 'Rudolph'], [.7, 'Santa'], [1, 'Christmas Miracle']], SANTA = 8;
  CM.register({
    id: 'bee', day: 7, name: 'Jingle Bee', nyt: 'Spelling Bee', reason: 'letters to use', tag: 'How many words from seven letters?', color: '#9a6207', print: ['bell', 'bee'], unit: 'Hive', files: ['data/bee.js'], total: CM_DATA.counts.bee, levels,
    help: '<p>Make as many words as you can from the seven letters.</p><ul><li>Four letters or more.</li><li>Every word must use the <b>middle letter</b>.</li><li>Letters can be used more than once.</li></ul><p>Four-letter words score 1. Longer words score a point a letter. A <b>pangram</b> uses all seven letters and earns 7 extra; there’s at least one festive pangram in every hive.</p><p>You climb from Lump of Coal to <b>Santa</b> at 70% of the points, which finishes the hive. Finding everything is a Christmas Miracle. Rarer words that aren’t on the main list still count as bonus points.</p>',
    mount(ctx) {
      const B = ctx.level.b, A = new Set(B.a.split(' ')), X = new Set((B.b || '').split(' ').filter(Boolean)), letters = [B.c].concat([...B.o]);
      let S = ctx.saved && Array.isArray(ctx.saved.f) ? ctx.saved : { f: [], shown: false }, cur = '', outer = [...B.o], open = false, msgT;
      const pan = w => letters.every(c => w.includes(c)), pts = w => (w.length === 4 ? 1 : w.length) + (pan(w) ? 7 : 0), score = () => S.f.reduce((n, w) => n + pts(w), 0);
      const rankAt = s => { let r = 0; RANKS.forEach((x, i) => { if (s >= Math.ceil(x[0] * B.max)) r = i; }); return r; };
      const rankEl = el('button.be-rank', { onclick: ranks }), found = el('button.be-found', { 'aria-expanded': 'false', onclick: () => { open = !open; draw(); } }), listBox = el('div.be-list', { hidden: true }), input = el('div.be-in', { 'aria-live': 'polite' }), msg = el('div.be-msg', { role: 'status' }), hive = el('div.be-hive');
      ctx.root.append(rankEl, el('div.be-wrap', {}, found, listBox), el('div.stage', {}, msg, input, hive), el('div.row-btns.be-btns', {}, el('button.btn.ghost', { text: 'Delete', onclick: () => key('BACK') }), el('button.icon-btn.be-shuf', { 'aria-label': 'Shuffle letters', html: CMI.shuffle, onclick: mix }), el('button.btn', { text: 'Enter', onclick: () => key('ENTER') })));
      ctx.tools([{ icon: CMI.bulb, label: 'Hints', fn: hints }]);
      const HEX = [[1, 1], [1, 0], [1.87, .5], [1.87, 1.5], [1, 2], [.13, 1.5], [.13, .5]];
      function drawHive() { hive.innerHTML = ''; [B.c].concat(outer).forEach((c, i) => { const b = el('button.be-hex', { cls: i ? '' : 'mid', 'aria-label': c + (i ? '' : ', middle letter'), style: 'left:' + (HEX[i][0] / 2.87 * 100) + '%;top:' + (HEX[i][1] / 3 * 100) + '%', html: '<svg viewBox="0 0 100 87" aria-hidden="true"><path d="M27 3h46a5 5 0 0 1 4 2.500l21 36a4 4 0 0 1 0 4l-21 36a5 5 0 0 1-4 2.500H27a5 5 0 0 1-4-2.500l-21-36a4 4 0 0 1 0-4l21-36A5 5 0 0 1 27 3z"/></svg><b>' + c + '</b>' }); b.addEventListener('pointerdown', e => { if (e.button) return; b.classList.add('down'); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, () => b.classList.remove('down'))); b.addEventListener('click', () => { key(c); b.blur(); }); hive.append(b); }); }
      function draw() {
        const s = score(), r = rankAt(s), nxt = RANKS[r + 1], base = Math.ceil(RANKS[r][0] * B.max), top = nxt ? Math.ceil(nxt[0] * B.max) : s;
        rankEl.innerHTML = '<b>' + RANKS[r][1] + '</b><span class="be-track"><i style="width:' + Math.min(100, s / (B.max * RANKS[SANTA][0]) * 100) + '%"></i></span><em>' + s + '</em>'; rankEl.setAttribute('aria-label', RANKS[r][1] + ', ' + s + ' points' + (nxt ? ', ' + (top - s) + ' to ' + nxt[1] : '') + '. Show all ranks');
        const sorted = S.f.slice().sort(); found.innerHTML = ''; found.append(el('span', { text: S.f.length ? (open ? 'You’ve found ' + S.f.length + (S.f.length === 1 ? ' word' : ' words') : S.f.slice().reverse().join('  ').toLowerCase()) : 'Your words will collect here' }), el('i', { html: CMI.down })); found.setAttribute('aria-expanded', String(open)); found.classList.toggle('open', open);
        listBox.hidden = !open; if (open) { listBox.innerHTML = ''; (S.shown ? [...new Set([...A, ...S.f])].sort() : sorted).forEach(w => listBox.append(el('span', { cls: (pan(w) ? 'pan ' : '') + (S.f.includes(w) ? '' : 'missed'), text: w.toLowerCase() }))); if (!S.shown && S.f.length > 2) listBox.append(el('button.btn.ghost.small', { text: 'Show the answers', onclick: () => CM.confirm('Show every answer?', 'You can keep adding words afterwards, but the surprise will be gone.', 'Show them', () => { S.shown = true; ctx.save(S); draw(); }) })); }
        paint();
      }
      function paint() { input.innerHTML = cur ? [...cur].map(c => '<span class="' + (c === B.c ? 'mid' : letters.includes(c) ? '' : 'bad') + '">' + c + '</span>').join('') : ''; input.classList.toggle('long', cur.length > 11); }
      function say(t, good) { msg.textContent = t; msg.className = 'be-msg on' + (good ? ' good' : ''); clearTimeout(msgT); msgT = setTimeout(() => { msg.className = 'be-msg'; }, 1500); }
      function mix() { const was = outer.join(''); do { for (let i = 5; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [outer[i], outer[j]] = [outer[j], outer[i]]; } } while (outer.join('') === was); drawHive(); }
      function key(k) {
        if (k === ' ') return mix(); if (k === 'BACK') { cur = cur.slice(0, -1); return paint(); }
        if (/^[A-Z]$/.test(k)) { if (cur.length < 18) cur += k; return paint(); }
        if (k !== 'ENTER') return false; if (!cur) return; const w = cur; cur = '';
        const bad = m => { say(m); input.classList.remove('shake'); void input.offsetWidth; input.classList.add('shake'); setTimeout(paint, 350); };
        if (w.length < 4) return bad('Too short'); if ([...w].some(c => !letters.includes(c))) return bad('Letters not in the hive'); if (!w.includes(B.c)) return bad('Needs the middle letter'); if (S.f.includes(w)) return bad('Already found'); if (!A.has(w) && !X.has(w)) return bad('Not on the list');
        const before = rankAt(score()); S.f.push(w); ctx.save(S); const after = rankAt(score()), p = pts(w);
        say(pan(w) ? 'Pangram! +' + p : (A.has(w) ? ['Nice', 'Good one', 'Lovely', 'Jolly good'][Math.min(3, Math.max(0, w.length - 4))] : 'Rare word, bonus') + ' +' + p, true); draw();
        if (after > before) { if (before < SANTA && after >= SANTA && !CM.gameSave('bee').done[ctx.level.id]) win(); else CM.toast('You’re now ' + (/^[AEIOU]/.test(RANKS[after][1]) ? 'an ' : after === 7 || after === 8 ? '' : 'a ') + RANKS[after][1]); }
      }
      const share = () => 'Jingle Bee #' + ctx.level.n + '\n🎅 ' + RANKS[rankAt(score())][1] + ', ' + S.f.length + ' words, ' + score() + ' points' + (S.f.some(pan) ? '\n🔔 Pangram found' : '');
      function win() { ctx.finish({ title: 'You’re Santa', body: el('div', {}, el('p', { text: score() + ' points from ' + S.f.length + ' words. The hive counts as finished, but there are ' + [...A].filter(w => !S.f.includes(w)).length + ' words still to find if you fancy a Christmas Miracle.' }), S.f.includes(B.seed) && B.note ? el('p.muted', { text: B.seed + ': ' + B.note }) : null), share, next: 'Next hive' }); ctx.page.classList.remove('is-done'); }
      function ranks() { const s = score(), r = rankAt(s); CM.sheet('The ranks', [el('div.be-ranks', {}, RANKS.map((x, i) => el('div', { cls: i === r ? 'now' : i < r ? 'past' : '' }, el('span', { text: x[1] }), el('b', { text: Math.ceil(x[0] * B.max) }))).reverse()), el('div.row-btns', {}, el('button.btn.ghost', { text: 'Share', onclick: () => CM.share(share()) }))]); }
      function hints() {
        const left = [...A].filter(w => !S.f.includes(w)), by = {}, lens = [...new Set([...A].map(w => w.length))].sort((a, b) => a - b); left.forEach(w => { const k = w.slice(0, 2); by[k] = (by[k] || 0) + 1; });
        const rows = letters.slice().sort().map(c => [c, lens.map(n => left.filter(w => w[0] === c && w.length === n).length)]).filter(r => r[1].some(Boolean)), pl = left.filter(pan).length;
        CM.sheet('Hints', [el('p', { text: left.length ? left.length + ' words left on the main list, ' + (pl ? pl + (pl === 1 ? ' of them a pangram.' : ' of them pangrams.') : 'no pangrams among them.') : 'You’ve found the lot.' }), left.length ? el('div.prose', { html: '<h3>First letter by word length</h3><table class="be-table"><tr><th></th>' + lens.map(n => '<th>' + n + '</th>').join('') + '</tr>' + rows.map(r => '<tr><th>' + r[0] + '</th>' + r[1].map(n => '<td>' + (n || '·') + '</td>').join('') + '</tr>').join('') + '</table><h3>First two letters</h3><p>' + Object.keys(by).sort().map(k => k + ' ' + by[k]).join(', ') + '</p>' }) : null, pl && !S.f.some(pan) && B.note ? el('p.muted', { text: 'Clue for the festive pangram: ' + B.note }) : null]);
      }
      drawHive(); draw(); return { onKey: key, destroy() { clearTimeout(msgT); } };
    }
  });
})();
