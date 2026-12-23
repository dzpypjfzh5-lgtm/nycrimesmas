/* Boxing Day: join twelve letters around a box, never using the same side twice running. */
(function () {
  'use strict';
  const { el } = CM; let list = null;
  const levels = () => list || (list = CM_DATA.boxing.map((b, i) => ({ id: b.id, n: i + 1, b })));
  CM.register({
    id: 'boxing', day: 12, name: 'Boxing Day', nyt: 'Letter Boxed', reason: 'letters on the box', tag: 'Tie up all twelve letters with ribbon', color: '#b3202f', print: ['gift', 'cricket'], unit: 'Box', files: ['data/boxing.js'], total: CM_DATA.counts.boxing, levels,
    help: '<p>Join the letters around the box to make words, until all twelve have been used.</p><ul><li>Words are three letters or longer.</li><li>Consecutive letters must come from <b>different sides</b>.</li><li>Each new word starts with the <b>last letter</b> of the one before.</li><li>Letters can be used more than once.</li></ul><p>Tap letters or drag between them, then press Enter. Every box can be tied up in two words, but use as many as you like.</p>',
    mount(ctx) {
      const B = ctx.level.b, dict = new Set(B.words.split(' ')), side = {}, pos = {}, C = [];
      B.sides.forEach((s, k) => [...s].forEach((c, i) => { side[c] = k; const t = 90 + i * 90; pos[c] = [[t, 40], [320, t], [t, 320], [40, t]][k]; C.push(c); }));
      let S = ctx.saved && Array.isArray(ctx.saved.w) ? ctx.saved : { w: [], over: '' }, cur = S.w.length ? S.w[S.w.length - 1].slice(-1) : '', drag = false, dragged = false, dead = false;
      const chain = el('div.bx-chain'), word = el('div.bx-word', { 'aria-live': 'polite' }), box = el('div.bx-box');
      const NS = 'http://www.w3.org/2000/svg', art = document.createElementNS(NS, 'svg'); art.setAttribute('viewBox', '0 0 360 360'); art.setAttribute('class', 'bx-art'); art.setAttribute('aria-hidden', 'true'); box.append(art);
      const btn = {}; C.forEach(c => { const b = el('button.bx-l', { 'data-c': c, 'aria-label': c, style: 'left:' + pos[c][0] / 3.6 + '%;top:' + pos[c][1] / 3.6 + '%' }, el('span', { text: c })); btn[c] = b; box.append(b); });
      ctx.root.append(word, chain, el('div.stage', {}, box), el('div.row-btns.hide-done.be-btns', {}, el('button.btn.ghost', { text: 'Delete', onclick: () => key('BACK') }), el('button.btn.ghost', { text: 'Start over', onclick: over }), el('button.btn', { text: 'Enter', onclick: () => key('ENTER') })));
      const tools = ctx.tools([{ icon: CMI.bulb, label: 'Hint', fn: hint }]);
      const seg = (w, cls) => { const p = [...w].map(c => pos[c].join(' ')); return p.length > 1 ? '<path class="' + cls + '" d="M' + p.join('L') + '"/>' : ''; };
      function draw() {
        const used = new Set((S.w.join('') + cur).split(''));
        art.innerHTML = '<rect x="58" y="58" width="244" height="244" rx="10" class="bx-paper"/>' + S.w.map(w => seg(w, 'tied')).join('') + seg(cur, 'live');
        C.forEach(c => { const b = btn[c]; b.classList.toggle('used', used.has(c)); b.classList.toggle('last', cur.slice(-1) === c && !S.over); b.classList.toggle('off', !!cur && !S.over && side[cur.slice(-1)] === side[c] && cur.slice(-1) !== c); });
        word.textContent = S.over ? '' : cur || ' '; chain.textContent = S.w.length ? S.w.join(' – ') : S.over ? '' : 'Use all twelve letters. Two words will do it.';
      }
      function add(c) { const last = cur.slice(-1); if (last && side[last] === side[c]) { if (last !== c) CM.toast('Same side'); return false; } if (cur.length > 20) return false; cur += c; draw(); return true; }
      function enter() {
        const w = cur; if (w.length < 3) return CM.toast('Three letters or more'); const no = m => { CM.toast(m); word.classList.remove('shake'); void word.offsetWidth; word.classList.add('shake'); };
        if (S.w.includes(w)) return no('Already used'); if (!dict.has(w)) return no('Not in the word list');
        S.w.push(w); cur = w.slice(-1); if (new Set(S.w.join('')).size === 12) S.over = 'won'; ctx.save(S); draw(); if (S.over) end();
      }
      function key(k) {
        if (S.over) return false; if (k === 'ENTER') return enter();
        if (k === 'BACK') { if (cur.length > 1 || (cur && !S.w.length)) cur = cur.slice(0, -1); else if (S.w.length) { cur = S.w.pop(); ctx.save(S); } return draw(); }
        if (/^[A-Z]$/.test(k)) { if (btn[k]) add(k); return; } return false;
      }
      function over() { if (S.over) return; const go = () => { S.w = []; cur = ''; ctx.save(S); draw(); }; S.w.length > 1 ? CM.confirm('Untie it all?', 'This removes every word you’ve placed.', 'Start over', go) : go(); }
      function hint() { if (S.over) return; const [a, b] = B.sol, h = S.h || 0, L = ['One two-word answer starts with ' + a[0] + ' and is ' + a.length + ' letters, then ' + b.length + '.', 'The first word begins ' + a.slice(0, Math.ceil(a.length / 2)) + '…', 'The words are ' + a + ' and ' + b + '.']; const body = el('div'), show = () => { body.innerHTML = ''; L.slice(0, S.h).forEach(t => body.append(el('p', { text: t, style: 'margin:.4rem 0' }))); if (S.h < 3) body.append(el('div.row-btns', {}, el('button.btn.ghost', { text: S.h === 2 ? 'Give me the answer' : 'A bit more', onclick: () => { S.h++; ctx.save(S); show(); } }))); }; S.h = Math.max(1, h); ctx.save(S); show(); CM.sheet('Hint', body); }
      const near = e => { const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 360, y = (e.clientY - r.top) / r.height * 360; let best = null, d = drag && dragged ? 27 : 34; C.forEach(c => { const q = Math.hypot(pos[c][0] - x, pos[c][1] - y); if (q < d) { d = q; best = c; } }); return best; };
      box.addEventListener('pointerdown', e => { if (S.over || e.button) return; const c = near(e); if (!c) return; e.preventDefault(); try { box.setPointerCapture(e.pointerId); } catch (_) {} drag = true; dragged = false; if (cur.slice(-1) !== c) add(c); });
      box.addEventListener('pointermove', e => { if (!drag) return; dragged = true; const c = near(e); if (!c || c === cur.slice(-1)) return; if (side[c] !== side[cur.slice(-1)]) add(c); });
      ['pointerup', 'pointercancel'].forEach(t => box.addEventListener(t, () => { drag = false; }));
      box.addEventListener('click', e => { if (e.detail === 0) { const b = e.target.closest('.bx-l'); if (b && !S.over) add(b.dataset.c); } });
      function end() { tools[0].el.disabled = true; const n = S.w.length, sol = B.sol.join(' – '), same = S.w.join(' – ') === sol; const best = (ctx.done || {}).n; ctx.finish({ record: { n: best ? Math.min(best, n) : n }, title: n === 1 ? 'One word. Outrageous.' : n === 2 ? 'Tied up in two' : 'All wrapped up', body: el('div', {}, el('p.big', { text: S.w.join(' – ') }), el('p.muted', { text: n + (n === 1 ? ' word' : ' words') + '. ' + (same ? 'Exactly what the elves had in mind.' : 'The elves had in mind ' + sol + '.') })), share: 'Boxing Day #' + ctx.level.n + '\n🎁 Tied up in ' + n + (n === 1 ? ' word' : ' words'), retry: n > 2 ? 'Try for fewer' : null, next: 'Next box' }); }
      draw(); if (S.over) { tools[0].el.disabled = true; ctx.doneBar(null, { next: 'Next box' }); }
      return { onKey: key };
    }
  });
})();
