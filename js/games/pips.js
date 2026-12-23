/* Pudding Pips: place every domino so each coloured region obeys its rule. */
(function () {
  'use strict';
  const { el } = CM, TIER = { easy: 'Mince pie', medium: 'Trifle', hard: 'Flaming pudding' }, STEP = [[1, 0], [0, 1], [-1, 0], [0, -1]]; let list = null;
  const levels = () => list || (list = CM_DATA.pips.map((p, i) => ({ id: p.id, n: i % 15 + 1, p, group: TIER[p.l], label: TIER[p.l] + ' ' + (i % 15 + 1), sub: p.d.length + ' tiles' })));
  const DOTS = [[], [4], [2, 6], [2, 4, 6], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  const half = n => '<svg viewBox="0 0 30 30" aria-hidden="true">' + DOTS[n].map(k => '<circle cx="' + (7 + k % 3 * 8) + '" cy="' + (7 + (k / 3 | 0) * 8) + '" r="3"/>').join('') + '</svg>';
  const rule = r => r.t === '=' ? '=' : r.t === '!' ? '≠' : r.t === 's' ? String(r.n) : r.t ? r.t + r.n : '';
  CM.register({
    id: 'pips', day: 6, name: 'Pudding Pips', nyt: 'Pips', reason: 'the most pips on a half', tag: 'Dominoes with strict instructions', color: '#6b4026', print: ['pudding', 'prawn'], unit: 'Board', files: ['data/pips.js'], total: CM_DATA.counts.pips, timed: true, levels,
    help: '<p>Cover the whole board with the dominoes. Each coloured region has a rule about the pips inside it:</p><ul><li><b>A number</b>: the pips in the region add up to exactly that.</li><li><b>=</b>: every half in the region is the same.</li><li><b>≠</b>: every half in the region is different.</li><li><b>&lt;5</b> or <b>&gt;5</b>: the total is less than, or more than, the number.</li><li><b>No badge</b>: anything goes.</li></ul><p>Drag a domino onto the board, or tap it and then tap an empty square. Tap it again to turn it. Drag it off to put it back. A domino may straddle two regions, and matching ends don’t need to touch. A region’s badge gets a tick when its rule is met and turns red when it’s full but wrong.</p>',
    mount(ctx) {
      const P = ctx.level.p, W = P.w, H = P.h, reg = {}, cellsIn = P.r.flatMap(r => r.c); P.r.forEach((r, k) => r.c.forEach(c => { reg[c] = k; }));
      // Greedy colouring so neighbouring regions never share a colour.
      const colour = []; P.r.forEach((r, k) => { const used = new Set(); r.c.forEach(c => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([x, y]) => { const X = c % W + x, Y = (c / W | 0) + y; if (X >= 0 && Y >= 0 && X < W && Y < H) { const o = reg[Y * W + X]; if (o !== undefined && o !== k && colour[o] !== undefined) used.add(colour[o]); } })); let q = k % 7; if (!r.t) q = 7; else while (used.has(q)) q = (q + 1) % 7; colour[k] = q; });
      const D = P.d.length, fresh = () => ({ at: Array(D).fill(null), rot: Array(D).fill(0), hinted: [], help: 0, over: '' });
      let S = ctx.saved && Array.isArray(ctx.saved.at) && ctx.saved.at.length === D ? ctx.saved : fresh(), armed = -1, drag = null;
      const board = el('div.pp-board', { style: '--w:' + W + ';--h:' + H }), tray = el('div.pp-tray.hide-done');
      [['--tray4', 4], ['--tray3', 3]].forEach(([k, across]) => ctx.root.style.setProperty(k, (Math.max(2, Math.ceil(D / across)) * 50 + 4) + 'px')); // room for the dominoes, four or three to a row
      ctx.root.append(el('div.stage', {}, board), tray);
      ctx.tools([{ icon: CMI.bulb, label: 'Hint', fn: hint }, { icon: CMI.restart, label: 'Take everything off', fn: () => { if (S.over || !S.at.some(Boolean)) return; CM.confirm('Clear the board?', 'Every domino goes back to the tray.', 'Clear it', () => { const h = S.help; S = fresh(); S.help = h; ctx.save(S); draw(); }); } }, { icon: CMI.clock, label: 'Timer', pressed: String(CM.settings.timers), fn: e => { CM.settings.timers = !CM.settings.timers; CM.store.set('settings', CM.settings); e.currentTarget.setAttribute('aria-pressed', String(CM.settings.timers)); CM.syncTimer(); } }]);

      const second = (c, r) => { const x = c % W + STEP[r][0], y = (c / W | 0) + STEP[r][1]; return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x; };
      const cover = d => { const o = {}; S.at.forEach((p, i) => { if (p && i !== d) { o[p[0]] = i; o[p[1]] = i; } }); return o; };
      const fits = (d, a, r) => { const b = second(a, r), o = cover(d); return reg[a] !== undefined && b >= 0 && reg[b] !== undefined && o[a] === undefined && o[b] === undefined ? [a, b] : null; };
      const values = () => { const v = {}; S.at.forEach((p, i) => { if (p) { v[p[0]] = P.d[i][0]; v[p[1]] = P.d[i][1]; } }); return v; };
      function status(r, v) { const x = r.c.map(c => v[c]); if (x.includes(undefined)) return ''; const sum = x.reduce((a, b) => a + b, 0); const ok = r.t === '=' ? x.every(n => n === x[0]) : r.t === '!' ? new Set(x).size === x.length : r.t === 's' ? sum === r.n : r.t === '<' ? sum < r.n : r.t === '>' ? sum > r.n : true; return ok ? 'ok' : 'no'; }

      function domino(d) {
        const [a, b] = P.d[d], n = el('button.pp-d', { 'data-d': d, 'aria-label': 'Domino ' + a + ' and ' + b + (S.at[d] ? ', on the board' : ', in the tray'), html: '<span>' + half(a) + '</span><span>' + half(b) + '</span>' }); n.style.setProperty('--r', S.rot[d]);
        n.addEventListener('pointerdown', e => start(e, d, n)); n.addEventListener('click', e => { if (e.detail === 0) turn(d); }); return n;
      }
      function draw() {
        const v = values(), had = document.activeElement, on = had && (board.contains(had) || tray.contains(had)) ? had.dataset : null, full = cover(-1); board.innerHTML = ''; tray.innerHTML = '';
        for (let i = 0; i < W * H; i++) {
          if (reg[i] === undefined) continue; const k = reg[i], x = i % W, y = i / W | 0, same = (X, Y) => X >= 0 && Y >= 0 && X < W && Y < H && reg[Y * W + X] === k;
          board.append(el('button.pp-c', { tabindex: armed >= 0 && full[i] === undefined ? '0' : '-1', 'aria-label': (full[i] === undefined ? 'Empty square' : 'Covered square') + ', row ' + (y + 1) + ' column ' + (x + 1) + (P.r[k].t ? ', region ' + rule(P.r[k]) : ''), style: 'grid-area:' + (y + 1) + '/' + (x + 1), 'data-i': i, 'data-k': colour[k], cls: (same(x, y - 1) ? 'jt ' : '') + (same(x + 1, y) ? 'jr ' : '') + (same(x, y + 1) ? 'jb ' : '') + (same(x - 1, y) ? 'jl ' : ''), onclick: () => tapCell(i) }));
        }
        S.at.forEach((p, d) => { if (!p) return; const n = domino(d), ax = p[0] % W, ay = p[0] / W | 0, bx = p[1] % W, by = p[1] / W | 0; n.classList.add('on'); if (S.hinted.includes(d)) n.classList.add('fixed'); n.style.gridArea = Math.min(ay, by) + 1 + '/' + (Math.min(ax, bx) + 1) + '/span ' + (ay === by ? 1 : 2) + '/span ' + (ax === bx ? 1 : 2); board.append(n); });
        P.r.forEach(r => { if (!r.t) return; const c = r.c.reduce((m, q) => (q / W | 0) > (m / W | 0) || ((q / W | 0) === (m / W | 0) && q % W > m % W) ? q : m), s = status(r, v), b = el('b.pp-r', { cls: s, text: rule(r), style: 'grid-area:' + ((c / W | 0) + 1) + '/' + (c % W + 1) }); b.dataset.k = colour[P.r.indexOf(r)]; board.append(b); });
        S.at.forEach((p, d) => { if (p) return; const n = domino(d); n.classList.toggle('armed', armed === d); tray.append(el('div.pp-slot', {}, n)); });
        if (!tray.children.length && !S.over) tray.append(el('p.muted', { text: 'All placed. Check the badges.' }));
        // Everything was redrawn, so put a keyboard player back where they were.
        if (on) { const back = on.d !== undefined ? '.pp-d[data-d="' + on.d + '"]' : '.pp-c[data-i="' + on.i + '"]', n = ctx.root.querySelector(back); if (n && (on.d !== undefined || armed >= 0)) n.focus({ preventScroll: true }); else { const t = tray.querySelector('.pp-d') || board.querySelector('.pp-d'); if (t) t.focus({ preventScroll: true }); } }
      }
      function onKey(k) {
        const at = document.activeElement, d = at && at.dataset.d, i = at && at.dataset.i; if (S.over) return false;
        if (k === 'BACK' && d !== undefined && S.at[d] && !S.hinted.includes(+d)) { S.at[d] = null; return commit(); }
        if (k === 'Escape' && armed >= 0) { const was = armed; armed = -1; draw(); const n = tray.querySelector('.pp-d[data-d="' + was + '"]'); if (n) n.focus(); return; }
        if (k.slice(0, 5) !== 'Arrow' || armed < 0) return false; const open = [...board.querySelectorAll('.pp-c[tabindex="0"]')]; if (!open.length) return;
        if (i === undefined) return open[0].focus(); const [dx, dy] = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[k], x = i % W, y = i / W | 0;
        const to = open.map(c => { const X = c.dataset.i % W - x, Y = (c.dataset.i / W | 0) - y, ahead = X * dx + Y * dy, off = Math.abs(X * dy) + Math.abs(Y * dx); return { c, ahead, far: ahead + off * 3 }; }).filter(q => q.ahead > 0).sort((a, b) => a.far - b.far)[0]; if (to) to.c.focus();
      }
      function commit() { armed = -1; const all = S.at.every(Boolean), v = values(); if (all && P.r.every(r => status(r, v) === 'ok')) S.over = 'won'; ctx.save(S); draw(); if (S.over) end(); else if (all) CM.toast('Not quite. Look for red badges'); }
      function turn(d) {
        if (S.over || S.hinted.includes(d)) return; const p = S.at[d];
        if (!p) { if (armed === d) S.rot[d] = (S.rot[d] + 1) % 4; armed = d; ctx.save(S); return draw(); }
        for (let k = 1; k < 4; k++) { const r = (S.rot[d] + k) % 4, f = fits(d, p[0], r); if (f) { S.rot[d] = r; S.at[d] = f; return commit(); } }
        S.at[d] = [p[1], p[0]]; S.rot[d] = (S.rot[d] + 2) % 4; commit();
      }
      function tapCell(i) { if (S.over || armed < 0) return; for (let k = 0; k < 4; k++) { const r = (S.rot[armed] + k) % 4, f = fits(armed, i, r); if (f) { S.at[armed] = f; S.rot[armed] = r; return commit(); } } CM.toast('No room there'); }

      const cellSize = () => board.getBoundingClientRect().width / W;
      function start(e, d, n) {
        if (S.over || e.button || drag) return; if (S.hinted.includes(d)) return CM.toast('That one’s placed by a hint'); e.preventDefault();
        drag = { d, n, id: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse', ghost: null, hit: null };
        try { n.setPointerCapture(e.pointerId); } catch (_) {} n.addEventListener('pointermove', move); n.addEventListener('pointerup', stop); n.addEventListener('pointercancel', cancel);
      }
      function move(e) {
        if (!drag || e.pointerId !== drag.id) return; const q = drag; if (!q.ghost) { if (Math.hypot(e.clientX - q.x, e.clientY - q.y) < 7) return; const g = q.n.cloneNode(true); g.className = 'pp-d ghost'; g.style.gridArea = ''; g.style.setProperty('--c', cellSize() + 'px'); document.body.append(g); q.ghost = g; q.n.style.opacity = '.25'; }
        const c = cellSize(), r = S.rot[q.d], y = e.clientY - (q.touch ? c * .9 : 0), x = e.clientX, horiz = r % 2 === 0; q.ghost.style.transform = 'translate(' + (x - c * (horiz ? 1 : .5)) + 'px,' + (y - c * (horiz ? .5 : 1)) + 'px)';
        const b = board.getBoundingClientRect(), ax = x - STEP[r][0] * c / 2 - b.left, ay = y - STEP[r][1] * c / 2 - b.top, X = Math.floor(ax / c), Y = Math.floor(ay / c); q.hit = X >= 0 && Y >= 0 && X < W && Y < H ? fits(q.d, Y * W + X, r) : null;
        board.querySelectorAll('.pp-c').forEach(k => k.classList.toggle('drop', !!q.hit && q.hit.includes(+k.dataset.i)));
      }
      function clean() { const q = drag; if (!q) return; drag = null; if (q.ghost) q.ghost.remove(); q.n.style.opacity = ''; }
      function stop() { const q = drag; if (!q) return; clean(); if (!q.ghost) return turn(q.d); S.at[q.d] = q.hit; commit(); }
      function cancel() { clean(); draw(); }
      function hint() {
        if (S.over) return; const right = d => { const p = S.at[d], v = values(); return p && p.every(c => { const k = P.s.findIndex(q => q.includes(c)); return P.v[k][P.s[k].indexOf(c)] === v[c]; }) && P.s.some(q => q.includes(p[0]) && q.includes(p[1])); };
        const left = P.d.map((_, d) => d).filter(d => !right(d)); if (!left.length) return;
        // Work out which solution slot is still unfilled, then find a domino with those pips.
        const slot = P.s.map((s, k) => k).find(k => !S.at.some((p, d) => p && right(d) && P.s[k].includes(p[0]))), need = P.v[slot], d = left.find(d => (P.d[d][0] === need[0] && P.d[d][1] === need[1]) || (P.d[d][0] === need[1] && P.d[d][1] === need[0]));
        const cells = P.d[d][0] === need[0] ? P.s[slot] : P.s[slot].slice().reverse(); S.at.forEach((p, i) => { if (p && i !== d && p.some(c => cells.includes(c))) S.at[i] = null; });
        S.at[d] = cells.slice(); S.rot[d] = [0, 1, 2, 3].find(r => second(cells[0], r) === cells[1]); S.hinted.push(d); S.help++; commit();
      }
      function end() { ctx.finish({ helped: S.help > 0, title: 'Pudding is served', body: el('p.muted', { text: ctx.level.label + (S.help ? '. ' + S.help + (S.help === 1 ? ' hint' : ' hints') + ' used.' : '. No hints used.') }), share: secs => 'Pudding Pips: ' + ctx.level.label + '\n' + (S.help ? '✅ ' + S.help + (S.help === 1 ? ' hint' : ' hints') : '⭐ No hints') + (secs ? '\n⏱ ' + CM.fmt(secs) : ''), next: 'Next board' }); }
      draw(); if (S.over) ctx.doneBar(null, { next: 'Next board' });
      return { destroy: clean, onKey };
    }
  });
})();
