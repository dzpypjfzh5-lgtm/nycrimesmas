/* Yuledle: guess the word, four to eight letters, twelve categories. */
(function () {
  'use strict';
  const { el } = CM, LENS = [4, 5, 6, 7, 8], tries = n => n <= 5 ? 6 : n <= 7 ? 7 : 8;
  const cats = () => CM_DATA.yuledle; let list = null;
  function levels() { if (!list) { list = []; cats().forEach(c => c.words.trim().split(/\s+/).forEach((w, i) => list.push({ id: c.id + '-' + i, cat: c, w, n: i + 1, name: c.name + ' · ' + w.length }))); } return list; }
  const len = () => { const v = +CM.store.get('yuledleLen', 5); return LENS.includes(v) ? v : 0; }; // five unless changed; 0 is any
  // A random word not yet found: the chosen length first, then the same category, avoiding words just missed.
  // Only a category picked by hand (catId) comes before the length.
  function next(after, catId) {
    const L = levels(), s = CM.gameSave('yuledle'), cur = L.find(l => l.id === after), cat = catId || (cur ? cur.cat.id : 'trad'), n = len();
    const open = L.filter(l => l.id !== after && !s.done[l.id]);
    const fits = l => !n || l.w.length === n, here = l => l.cat.id === cat, fresh = l => !s.state[l.id];
    const begun = l => s.state[l.id] && !s.state[l.id].over;
    const tiers = [l => catId && here(l) && fits(l) && begun(l), l => here(l) && fits(l) && fresh(l), l => here(l) && fits(l), l => n && !catId && fits(l) && fresh(l), l => n && !catId && fits(l), l => here(l) && fresh(l), here, () => true];
    let pool = []; for (const t of tiers) { pool = open.filter(t); if (pool.length) break; }
    if (!pool.length) pool = L.filter(l => l.id !== after && fits(l) && (!catId || l.cat.id === catId));
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (!fits(pick)) CM.toast('You’ve found every ' + n + '-letter word' + (catId ? ' in this category' : ''));
    if (s.state[pick.id] && s.state[pick.id].over) CM.putSave('yuledle', x => { delete x.state[pick.id]; });
    return pick;
  }
  function score(guess, target) {
    const out = Array(target.length).fill('miss'), left = {};
    for (let i = 0; i < target.length; i++) if (guess[i] === target[i]) out[i] = 'hit'; else left[target[i]] = (left[target[i]] || 0) + 1;
    for (let i = 0; i < target.length; i++) if (out[i] !== 'hit' && left[guess[i]] > 0) { out[i] = 'near'; left[guess[i]]--; }
    return out;
  }

  CM.register({
    id: 'yuledle', day: 1, name: 'Yuledle', nyt: 'Wordle', reason: 'word to guess', tag: 'One festive word, a handful of guesses', color: '#1d6b4a', print: ['holly', 'gum'], unit: 'Word', files: ['data/yuledle.js'], total: CM_DATA.counts.yuledle, levels, next,
    skip: (l, s) => !s.state[l.id] && !!len() && l.w.length !== len(), // an unstarted word of the wrong length isn't worth going back to
    get help() { const hc = CM.settings.contrast; return '<p>Guess the hidden word. After each guess the tiles change colour.</p><ul><li><b>' + (hc ? 'Orange' : 'Green') + '</b>: right letter, right place.</li><li><b>' + (hc ? 'Blue' : 'Gold') + '</b>: in the word, but somewhere else.</li><li><b>Grey</b>: not in the word.</li></ul><p>Words have five letters unless you choose another length, from four to eight. You get six guesses at four or five letters, seven at six or seven, and eight at eight.</p><p>Every word belongs to a category, shown at the top. Tap it to change the category or the word length. Any guess of the right length is accepted, so there’s no arguing with a dictionary. The bulb gives you one letter, once per word.</p>'; },
    openLevels(level) {
      const s = CM.gameSave('yuledle'), body = el('div'), was = len(), mine = s.state[level.id]; let going = false;
      const draw = () => {
        const n = len(); body.innerHTML = '';
        body.append(el('h3', { text: 'Word length' }), el('div.seg.wide', {}, [0].concat(LENS).map(v => el('button', { text: v || 'Any', 'aria-pressed': String(v === n), onclick: () => { CM.store.set('yuledleLen', v); draw(); } }))), el('h3', { text: 'Category' }),
          el('div.cat-list', {}, cats().map(c => { const W = levels().filter(l => l.cat === c && (!n || l.w.length === n)), d = W.filter(l => s.done[l.id]).length; return el('button.cat', { cls: c === level.cat ? 'here' : '', onclick: () => { going = true; sheet.close(); const cur = level.cat === c && !s.done[level.id] && !(mine && mine.over) && (!n || level.w.length === n) ? level : next(level.id, c.id); CM.go('yuledle', cur.id); } }, el('span.em', { text: c.icon, 'aria-hidden': 'true' }), el('span', {}, el('b', { text: c.name }), el('small', { text: c.hint })), el('em', { text: d + '/' + W.length })); })));
      };
      // Closing the panel after changing only the length: swap an untouched word, leave a started one alone.
      const sheet = CM.sheet('Choose a category', body, { onclose() {
        const n = len(); if (going || n === was || !n || level.w.length === n || location.hash !== '#/yuledle/' + level.id) return;
        if (mine) CM.toast('Your next word will have ' + n + ' letters'); else CM.go('yuledle', next(level.id, level.cat.id).id);
      } }); draw();
    },
    mount(ctx) {
      const { level } = ctx, target = level.w, N = target.length, MAX = tries(N);
      let S = ctx.saved && Array.isArray(ctx.saved.g) ? ctx.saved : { g: [], hint: -1, over: '' }, cur = '', busy = false, dead = false;
      const rows = [], board = el('div.yl-board', { style: '--n:' + N + ';--rows:' + MAX });
      for (let r = 0; r < MAX; r++) { const t = []; for (let i = 0; i < N; i++) t.push(el('span.yl-t')); rows.push({ el: el('div.yl-row', {}, t), t }); board.append(rows[r].el); }
      const kb = CM.keyboard(key);
      const answer = el('div.yl-answer', { hidden: true });
      ctx.root.append(el('p.clue-line', { text: level.cat.hint }), el('div.stage', {}, board, answer), el('div.kb-wrap.hide-done', {}, kb.el));
      const tools = ctx.tools([{ icon: CMI.bulb, label: 'Reveal one letter', fn: hint }, { icon: CMI.chart, label: 'Your statistics', fn: () => CM.sheet('Your Yuledle record', statsView()) }]);

      function paintRow(r, g, sc) { rows[r].t.forEach((t, i) => { t.textContent = g[i]; t.dataset.s = sc[i]; }); rows[r].el.setAttribute('aria-label', [...g].map((c, i) => c + ' ' + ({ hit: 'correct', near: 'elsewhere', miss: 'absent' })[sc[i]]).join(', ')); rows[r].el.setAttribute('role', 'img'); }
      function paintKeys() { const best = {}; S.g.forEach(g => score(g, target).forEach((s, i) => { const rank = { miss: 1, near: 2, hit: 3 }; if (!best[g[i]] || rank[s] > rank[best[g[i]]]) best[g[i]] = s; })); for (const k in best) kb.mark(k, best[k]); }
      function paintCur() { const r = S.g.length; if (r >= MAX || S.over) return; rows[r].t.forEach((t, i) => { const ghost = !cur[i] && S.hint === i; t.textContent = cur[i] || (ghost ? target[i] : ''); t.classList.toggle('full', !!cur[i]); t.classList.toggle('ghost', ghost); }); }
      S.g.forEach((g, r) => paintRow(r, g, score(g, target))); paintKeys(); paintCur();
      if (S.over === 'won' && !ctx.done) ctx.credit();
      if (S.over) { showAnswer(); ctx.doneBar(null, { next: 'Next word' }); }
      tools[0].el.disabled = S.hint >= 0 || !!S.over;

      function showAnswer() { const note = (level.cat.notes || {})[target]; answer.hidden = false; answer.innerHTML = ''; answer.append(el('b', { text: target }), note ? el('span', { text: note }) : ''); }
      function hint() {
        if (S.hint >= 0 || S.over || busy) return; const known = new Set(); S.g.forEach(g => score(g, target).forEach((s, i) => s === 'hit' && known.add(i)));
        const open = [...target].map((_, i) => i).filter(i => !known.has(i)); if (!open.length) return CM.toast('You have every letter already');
        S.hint = open[Math.floor(Math.random() * open.length)]; ctx.save(S); tools[0].el.disabled = true; paintCur(); CM.toast('Letter ' + (S.hint + 1) + ' is ' + target[S.hint]);
      }
      function key(k) {
        if (S.over || busy) return; const r = rows[S.g.length].el;
        if (k === 'BACK') cur = cur.slice(0, -1);
        else if (k === 'ENTER') {
          if (cur.length < N) { CM.toast(N + ' letters needed'); r.classList.remove('shake'); void r.offsetWidth; r.classList.add('shake'); return; }
          if (S.g.includes(cur)) return CM.toast('You’ve tried that one');
          return submit();
        } else if (/^[A-Z]$/.test(k) && cur.length < N) cur += k; else return false;
        paintCur();
      }
      function submit() {
        const g = cur, r = S.g.length, sc = score(g, target), won = g === target; cur = ''; busy = true; S.g.push(g);
        if (won || S.g.length >= MAX) { S.over = won ? 'won' : 'lost'; tally(won); }
        ctx.save(S); if (won) ctx.credit();
        const step = CM.reduced() ? 0 : N > 6 ? 170 : 210;
        rows[r].t.forEach((t, i) => { t.classList.remove('full', 'ghost'); t.textContent = g[i]; setTimeout(() => { if (dead) return; t.classList.add('flip'); setTimeout(() => { t.dataset.s = sc[i]; }, step ? 130 : 0); }, i * step); });
        setTimeout(() => { if (dead) return; paintRow(r, g, sc); paintKeys(); busy = false; if (S.over) end(); else paintCur(); }, N * step + 160);
      }
      function tally(won) { ctx.stats(s => { s.seen = s.seen || {}; if (s.seen[level.id]) return; s.seen[level.id] = 1; s.played = (s.played || 0) + 1; s.dist = s.dist || {}; if (won) { s.won = (s.won || 0) + 1; s.streak = (s.streak || 0) + 1; s.best = Math.max(s.best || 0, s.streak); s.dist[S.g.length] = (s.dist[S.g.length] || 0) + 1; } else s.streak = 0; }); }
      function statsView() {
        const s = CM.gameSave('yuledle').stats, d = s.dist || {}, top = Math.max(1, ...Object.values(d)), pc = s.played ? Math.round((s.won || 0) / s.played * 100) : 0;
        return [el('div.stat-row', {}, [[s.played || 0, 'Played'], [pc + '%', 'Solved'], [s.streak || 0, 'Streak'], [s.best || 0, 'Best streak']].map(x => el('div', {}, el('b', { text: x[0] }), el('small', { text: x[1] })))),
          el('div.dist', {}, [1, 2, 3, 4, 5, 6, 7, 8].map(i => el('div', {}, el('span', { text: i }), el('i', { cls: S.over === 'won' && S.g.length === i ? 'now' : '', style: 'width:' + Math.max(7, (d[i] || 0) / top * 100) + '%', text: d[i] || 0 }))))];
      }
      function share() { const hc = CM.settings.contrast, M = { hit: hc ? '🟧' : '🟩', near: hc ? '🟦' : '🟨', miss: '⬜' }; return 'Yuledle: ' + level.cat.name + ', ' + N + ' letters\n' + (S.over === 'won' ? S.g.length : 'X') + '/' + MAX + (S.hint >= 0 ? ' 💡' : '') + '\n' + S.g.map(g => score(g, target).map(s => M[s]).join('')).join('\n'); }
      function end() {
        const won = S.over === 'won', note = (level.cat.notes || {})[target]; showAnswer();
        const left = MAX - S.g.length;
        ctx.finish({ won, title: won ? (S.g.length === 1 ? 'A Christmas miracle' : S.g.length === 2 ? 'Suspiciously good' : left === 0 ? 'By a whisker' : 'Got it') : 'Not this time', body: el('div', {}, el('p.big', { text: target }), note ? el('p.muted', { text: note }) : null, statsView()), share, next: 'Next word', delay: won ? 700 : 500 });
      }
      return { onKey: key, destroy() { dead = true; } };
    }
  });
})();
