/* Four Calling Birds: sixteen words, four hidden groups of four. */
(function () {
  'use strict';
  const { el } = CM, EMO = ['🟨', '🟩', '🟦', '🟪'];
  let list = null;
  const levels = () => list || (list = CM_DATA.birds.map((b, i) => ({ id: b.id, n: i + 1, b })));
  const bird = '<svg viewBox="0 0 32 28" aria-hidden="true"><path d="M12 23v4M17 23v4" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/><path d="M4 14c0-7 5-12 12-12 5 0 8 3 9 6l5 2-5 2c-1 8-6 12-13 12H1l6-4c-2-2-3-4-3-6z" fill="currentColor"/><path d="M9 13c4 0 7 2 7 6-5 1-8-2-7-6z" fill="var(--paper)" opacity=".55"/><circle cx="19.500" cy="8" r="1.700" fill="var(--paper)"/></svg>';
  CM.register({
    id: 'birds', day: 4, name: 'Four Calling Birds', nyt: 'Connections', reason: 'groups of four', tag: 'Sort sixteen words into four groups', color: '#a83a6b', print: ['bird', 'bird'], unit: 'Board', files: ['data/birds.js'], total: CM_DATA.counts.birds, levels,
    help: '<p>Find four groups of four words that share something.</p><ul><li>Tap four words, then <b>Submit</b>.</li><li>Each wrong answer frightens off one of your four birds. When they’ve all flown, that’s the round.</li><li>Every word belongs to exactly one group, though plenty of them will look at home in two.</li></ul><p>Groups are coloured by difficulty: gold is the gentlest, then green, then blue, then plum, which is usually wordplay.</p>',
    mount(ctx) {
      const G = ctx.level.b.g, word = i => G[i >> 2].w[i & 3], all = [...Array(16).keys()];
      const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
      let S = ctx.saved && Array.isArray(ctx.saved.order) ? ctx.saved : { order: shuffle(all.slice()), solved: [], tries: [], over: '' }, sel = [], busy = false, dead = false;
      const wrongs = () => S.tries.filter(t => new Set(t.map(i => i >> 2)).size > 1).length;
      const solvedBox = el('div.bd-solved'), grid = el('div.bd-grid'), birds = el('div.bd-lives', { role: 'img' });
      const bShuffle = el('button.btn.ghost.small', { text: 'Shuffle', onclick: () => { shuffle(S.order); ctx.save(S); draw(); } }), bClear = el('button.btn.ghost.small', { text: 'Clear', onclick: () => { sel = []; draw(); } }), bGo = el('button.btn.small', { text: 'Submit', onclick: submit });
      ctx.root.append(el('p.clue-line', { text: 'Find four groups of four' }), el('div.stage.bd-stage', {}, solvedBox, grid), birds, el('div.row-btns.hide-done.bd-btns', {}, bShuffle, bClear, bGo));
      const size = w => { const longest = Math.max(...w.split(/[\s-]/).map(x => x.length)); return longest > 11 ? .62 : longest > 9 ? .7 : longest > 7 ? .8 : longest > 5 ? .93 : 1.06; };
      function draw() {
        solvedBox.innerHTML = ''; S.solved.forEach(g => solvedBox.append(el('div.bd-group', { 'data-g': g }, el('b', { text: G[g].n }), el('span', { text: G[g].w.join(', ') }))));
        grid.innerHTML = ''; S.order.filter(i => !S.solved.includes(i >> 2)).forEach(i => grid.append(el('button.bd-t', { 'data-i': i, 'aria-pressed': String(sel.includes(i)), style: '--fs:' + size(word(i)), text: word(i), onclick: () => tap(i) })));
        grid.hidden = S.solved.length === 4; paint();
      }
      function paint() { [...grid.children].forEach(b => b.setAttribute('aria-pressed', String(sel.includes(+b.dataset.i)))); bGo.disabled = sel.length !== 4 || busy; bClear.disabled = !sel.length; const left = 4 - wrongs(); birds.innerHTML = [0, 1, 2, 3].map(i => '<i class="' + (i < left ? '' : 'gone') + '">' + bird + '</i>').join(''); birds.setAttribute('aria-label', left + (left === 1 ? ' bird' : ' birds') + ' left'); }
      function tap(i) { if (S.over || busy) return; if (sel.includes(i)) sel = sel.filter(x => x !== i); else if (sel.length < 4) sel.push(i); else return CM.toast('Four at a time'); paint(); }
      function submit() {
        if (sel.length !== 4 || busy || S.over) return; const t = sel.slice().sort((a, b) => a - b), counts = [0, 0, 0, 0]; t.forEach(i => counts[i >> 2]++); const best = Math.max(...counts);
        if (S.tries.some(x => x.join() === t.join())) return CM.toast('Already tried that four');
        S.tries.push(t);
        if (best === 4) {
          const g = t[0] >> 2; busy = true; [...grid.children].forEach(b => sel.includes(+b.dataset.i) && b.classList.add('hop')); ctx.save(S);
          setTimeout(() => { if (dead) return; busy = false; sel = []; S.solved.push(g); if (S.solved.length === 4) S.over = 'won'; ctx.save(S); draw(); if (S.over) end(); }, CM.reduced() ? 0 : 420);
        } else {
          CM.toast(best === 3 ? 'One away' : 'Not a group'); [...grid.children].forEach(b => { if (sel.includes(+b.dataset.i)) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); } });
          if (wrongs() >= 4) { S.over = 'lost'; sel = []; ctx.save(S); paint(); reveal(); } else { ctx.save(S); paint(); }
        }
      }
      function reveal() { const rest = [0, 1, 2, 3].filter(g => !S.solved.includes(g)); S.found = S.solved.length; busy = true; rest.forEach((g, k) => setTimeout(() => { if (dead) return; S.solved.push(g); ctx.save(S); draw(); if (k === rest.length - 1) { busy = false; end(); } }, CM.reduced() ? 0 : 700 + k * 550)); }
      function share() { return 'Four Calling Birds #' + ctx.level.n + '\n' + S.tries.map(t => t.map(i => EMO[i >> 2]).join('')).join('\n'); }
      function end() { const w = wrongs(), won = S.over === 'won'; ctx.finish({ won, record: { m: w }, title: won ? (w ? (w === 3 ? 'By a feather' : 'All four found') : 'Not a feather ruffled') : 'The birds have flown', body: el('div', {}, el('p.emoji', { text: S.tries.map(t => t.map(i => EMO[i >> 2]).join('')).join('\n') }), el('p.muted', { text: won ? (w ? w + (w === 1 ? ' mistake' : ' mistakes') : 'No mistakes') : 'You found ' + (S.found || 0) + ' of 4. Close this to see all the groups on the board.' })), share, retry: won ? null : 'Try again', next: 'Next board' }); }
      if (S.over === 'lost') S.solved = S.solved.concat([0, 1, 2, 3].filter(g => !S.solved.includes(g)));
      // A page closed mid-animation can leave a completed group uncredited; settle it from the record of guesses.
      S.tries.forEach(t => { const g = t[0] >> 2; if (t.every(i => i >> 2 === g) && !S.solved.includes(g)) S.solved.push(g); }); if (S.solved.length === 4 && !S.over) { S.over = 'won'; CM.putSave('birds', s => { s.done[ctx.level.id] = s.done[ctx.level.id] || { m: wrongs(), at: Date.now() }; }); }
      draw(); if (S.over) ctx.doneBar(null, { next: 'Next board' });
      return { onKey(k) { if (k === 'ENTER') submit(); else if (k === 'BACK') { sel.pop(); paint(); } else return false; }, destroy() { dead = true; } };
    }
  });
})();
