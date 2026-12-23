/* Sleighdoku: nine by nine, one solution each, optional festive pictures instead of digits. */
(function () {
  'use strict';
  const { el } = CM, TIER = { easy: 'Gentle slope', medium: 'Proper hill', hard: 'Black run' }, SYM = ['tree', 'star', 'bauble', 'flake', 'pudding', 'ginger', 'cane', 'sun', 'gift']; let list = null;
  const levels = () => list || (list = CM_DATA.sudoku.map((p, i) => ({ id: p.id, n: i % 20 + 1, p, group: TIER[p.t], name: null })).map(l => Object.assign(l, { label: l.group + ' ' + l.n })));
  const peers = Array.from({ length: 81 }, (_, i) => { const r = i / 9 | 0, c = i % 9, o = new Set(); for (let k = 0; k < 9; k++) { o.add(r * 9 + k); o.add(k * 9 + c); o.add(((r / 3 | 0) * 3 + (k / 3 | 0)) * 9 + (c / 3 | 0) * 3 + k % 3); } o.delete(i); return [...o]; });
  CM.register({
    id: 'sudoku', day: 9, name: 'Sleighdoku', nyt: 'Sudoku', reason: 'by nine by nine', tag: 'Sudoku, with or without pictures', color: '#17768a', print: ['sleigh', 'surf'], unit: 'Grid', files: ['data/sudoku.js'], total: CM_DATA.counts.sudoku, timed: true, levels,
    help: '<p>Fill the grid so that every row, every column and every three by three box contains each of 1 to 9 once.</p><ul><li>Tap a square, then a number. With a keyboard, use the arrows and digits.</li><li><b>Notes</b> pencils in small candidates instead.</li><li>Clashes turn red as you make them. <b>Check</b> marks anything that’s wrong.</li><li><b>Hint</b> fills the selected square, or an easy one if nothing’s selected.</li></ul><p>The star button swaps digits for festive pictures. The clock button turns a timer on or off. Every grid has exactly one solution, and none needs guessing.</p>',
    mount(ctx) {
      const P = ctx.level.p, given = i => P.g[i] !== '0'; let S = ctx.saved && ctx.saved.v && ctx.saved.v.length === 81 ? ctx.saved : { v: P.g, n: {}, bad: [], help: 0, over: '' }, sel = -1, notes = false, undo = [], pics = !!CM.store.get('sudokuPics', false);
      ctx.levelBtn.firstChild.textContent = ctx.level.label;
      const grid = el('div.sd-grid', { role: 'group', 'aria-label': 'Sudoku grid' }), cells = []; for (let i = 0; i < 81; i++) { const b = el('button.sd-c', { tabindex: '-1', onclick: () => { sel = i; draw(); } }); cells.push(b); grid.append(b); }
      const pad = el('div.sd-pad'), keys = []; for (let d = 1; d <= 9; d++) { const b = el('button.sd-k', { 'aria-label': 'Enter ' + d, onclick: () => enter(d) }); keys.push(b); pad.append(b); }
      const act = (icon, label, fn) => el('button.sd-a', { onclick: fn, html: icon + '<span>' + label + '</span>' }); const bNotes = act(CMI.pencil, 'Notes', () => { notes = !notes; draw(); });
      ctx.root.append(el('div.stage', {}, grid), el('div.sd-acts.hide-done', {}, act(CMI.undo, 'Undo', back), act(CMI.erase, 'Erase', () => enter(0)), bNotes, act(CMI.tick, 'Check', check), act(CMI.bulb, 'Hint', hint)), el('div.hide-done', { style: 'width:100%;display:flex;justify-content:center' }, pad));
      ctx.tools([{ icon: CMI.pics || CMI.motif('star'), label: 'Pictures instead of digits', pressed: String(pics), fn: e => { pics = !pics; CM.store.set('sudokuPics', pics); e.currentTarget.setAttribute('aria-pressed', String(pics)); draw(); } }, { icon: CMI.clock, label: 'Timer', pressed: String(CM.settings.timers), fn: e => { CM.settings.timers = !CM.settings.timers; CM.store.set('settings', CM.settings); e.currentTarget.setAttribute('aria-pressed', String(CM.settings.timers)); CM.syncTimer(); } }]);
      const face = d => pics ? CMI.motif(SYM[d - 1]) : String(d);
      function draw() {
        const v = S.v, sd = sel >= 0 ? v[sel] : '0', near = new Set(sel >= 0 ? peers[sel] : []);
        for (let i = 0; i < 81; i++) {
          const b = cells[i], d = +v[i], clash = d && peers[i].some(j => v[j] === v[i]); b.className = 'sd-c' + (given(i) ? ' given' : '') + (S.over ? '' : i === sel ? ' sel' : d && v[i] === sd ? ' same' : near.has(i) ? ' near' : '') + (clash ? ' clash' : '') + (S.bad.includes(i) ? ' bad' : '') + (pics ? ' pics' : '');
          b.innerHTML = d ? face(d) : S.n[i] ? '<span class="sd-n">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => '<i>' + (S.n[i] >> k & 1 ? (pics ? CMI.motif(SYM[k - 1]) : k) : '') + '</i>').join('') + '</span>' : '';
          b.setAttribute('aria-label', 'Row ' + ((i / 9 | 0) + 1) + ' column ' + (i % 9 + 1) + ', ' + (d ? d + (given(i) ? ', given' : '') : 'empty'));
        }
        keys.forEach((b, k) => { const left = 9 - [...v].filter(c => c === String(k + 1)).length; b.innerHTML = '<b>' + face(k + 1) + '</b><small>' + Math.max(0, left) + '</small>'; b.disabled = left <= 0 && !notes; });
        bNotes.setAttribute('aria-pressed', String(notes));
      }
      const snap = () => { undo.push(JSON.stringify([S.v, S.n, S.bad])); if (undo.length > 300) undo.shift(); };
      function set(i, d) { S.v = S.v.slice(0, i) + d + S.v.slice(i + 1); S.bad = S.bad.filter(x => x !== i); if (d) { delete S.n[i]; peers[i].forEach(j => { if (S.n[j]) { S.n[j] &= ~(1 << d); if (!S.n[j]) delete S.n[j]; } }); } }
      function enter(d) {
        if (S.over) return; if (sel < 0) return CM.toast('Tap a square first'); if (given(sel)) return;
        if (notes && d) { if (S.v[sel] !== '0') return; snap(); S.n[sel] = (S.n[sel] || 0) ^ (1 << d); if (!S.n[sel]) delete S.n[sel]; } else { if (!d && S.v[sel] === '0' && !S.n[sel]) return; snap(); if (!d) { delete S.n[sel]; set(sel, 0); } else set(sel, +S.v[sel] === d ? 0 : d); }
        done();
      }
      function back() { if (S.over || !undo.length) return; [S.v, S.n, S.bad] = JSON.parse(undo.pop()); ctx.save(S); draw(); }
      function check() { if (S.over) return; S.bad = [...S.v].map((c, i) => c !== '0' && c !== P.s[i] ? i : -1).filter(i => i >= 0); S.help++; ctx.save(S); draw(); CM.toast(S.bad.length ? S.bad.length + (S.bad.length === 1 ? ' square is' : ' squares are') + ' wrong' : 'All correct so far'); }
      function hint() {
        if (S.over) return; let i = sel >= 0 && S.v[sel] !== P.s[sel] ? sel : -1;
        if (i < 0) { let best = 10; for (let k = 0; k < 81; k++) if (S.v[k] === '0') { const n = 9 - new Set(peers[k].map(j => S.v[j]).filter(c => c !== '0')).size; if (n < best) { best = n; i = k; } } } if (i < 0) i = [...S.v].findIndex((c, k) => c !== P.s[k]); if (i < 0) return;
        snap(); set(i, +P.s[i]); sel = i; S.help++; S.h = (S.h || 0) + 1; done();
      }
      function done() { if (S.v === P.s) S.over = 'won'; ctx.save(S); draw(); if (S.over) { sel = -1; draw(); ctx.finish({ helped: S.h > 0, title: S.h ? 'Grid complete' : 'A clean run', body: el('p.muted', { text: ctx.level.label + (S.h ? '. ' + S.h + (S.h === 1 ? ' hint' : ' hints') + ' used.' : '. No hints used.') }), share: secs => 'Sleighdoku: ' + ctx.level.label + '\n' + (S.h ? '✅ ' + S.h + (S.h === 1 ? ' hint' : ' hints') : '⭐ No hints') + (secs ? '\n⏱ ' + CM.fmt(secs) : ''), next: 'Next grid' }); } else if (!S.v.includes('0') && ![...S.v].some((c, i) => peers[i].some(j => S.v[j] === c))) CM.toast('Not quite'); }
      function key(k) {
        if (/^[0-9]$/.test(k)) enter(+k); else if (k === 'BACK') enter(0); else if (k === 'N') { notes = !notes; draw(); } else if (k === 'U') back();
        else if (k.slice(0, 5) === 'Arrow') { if (sel < 0) sel = 40; else { const r = sel / 9 | 0, c = sel % 9; sel = k === 'ArrowUp' ? (r + 8) % 9 * 9 + c : k === 'ArrowDown' ? (r + 1) % 9 * 9 + c : k === 'ArrowLeft' ? r * 9 + (c + 8) % 9 : r * 9 + (c + 1) % 9; } draw(); } else return false;
      }
      draw(); if (S.over) ctx.doneBar(null, { next: 'Next grid' }); return { onKey: key };
    }
  });
})();
