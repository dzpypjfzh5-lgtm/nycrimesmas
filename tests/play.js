/* Plays every game to the end in a real browser, using the same taps, drags and keys a person would.
   Needs Playwright. Usage: node tests/play.js [game ...] with the site served at SITE (default http://localhost:8123/).
   MOTION=1 plays with animations on. */
const { chromium } = require('playwright'), SITE = process.env.SITE || 'http://localhost:8123/';
const IDS = 'yuledle jumper snowed birds mini pips bee tinsel sudoku cryptic filler boxing'.split(' ');
let page, fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('  FAIL ' + m); } };
const SLOW = process.env.MOTION ? 6 : 1, wait = ms => page.waitForTimeout(ms * (ms > 70 && ms < 350 ? SLOW : 1)), save = id => page.evaluate(i => CM.gameSave(i), id), data = k => page.evaluate(k => CM_DATA[k], k), txt = s => page.locator(s).first().innerText();
async function open(id, lv) { await page.evaluate(() => { CM.closeSheets(); }); await page.goto(SITE + '#/' + id + (lv ? '/' + lv : '')); await page.waitForSelector('.game[data-game=' + id + '] .stage'); await wait(60); }
const type = async w => { for (const c of w) await page.keyboard.press(c.toLowerCase()); };
const result = async (what, re) => { try { await page.waitForSelector('.sheet.on .result', { timeout: 6000 }); } catch (_) { return ok(false, what + ': no result panel'); } const t = await txt('.result h2'); if (re) ok(re.test(t), what + ': result said "' + t + '"'); };
const nextUp = async () => { const h = await page.evaluate(() => location.hash); await page.locator('.result .btn:not(.ghost)').click(); await wait(150); ok(await page.evaluate(() => location.hash) !== h, 'Next moves to a new puzzle'); };
const centre = async l => { const b = await l.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
const drag = async pts => { await page.mouse.move(...pts[0]); await page.mouse.down(); for (const p of pts.slice(1)) await page.mouse.move(p[0], p[1], { steps: 5 }); await page.mouse.up(); };

const T = {
  async yuledle() {
    await open('yuledle', 'trad-0'); const W = (await data('yuledle')).flatMap(c => c.words.trim().split(/\s+/).map((w, i) => ({ id: c.id + '-' + i, w })));
    for (const n of [4, 5, 6, 7, 8]) {
      const L = W.filter(x => x.w.length === n)[n]; await open('yuledle', L.id); const wrong = 'ZQXJKVWZ'.slice(0, n); await type(wrong); await page.keyboard.press('Enter'); await wait(300);
      await type('AB'); await page.reload(); await page.waitForSelector('.yl-t'); ok((await page.locator('.yl-t[data-s]').count()) === n, n + ' letters: guess survives a reload');
      await page.locator('button[aria-label="Reveal one letter"]').click(); for (const c of L.w) await page.locator('.key[data-k=' + c + ']').click(); await page.locator('.key[data-k=ENTER]').click(); await result('Yuledle ' + n, /./); ok((await save('yuledle')).done[L.id], 'recorded ' + L.id);
    }
    await nextUp(); await open('yuledle', 'oz-3'); for (let i = 0; i < 6; i++) { await type('ZQXJ' .slice(0, 3) + 'ABCDEF'[i]); await page.keyboard.press('Enter'); await wait(250); } await result('Yuledle loss', /Not this time/); const s = await save('yuledle'); ok(!s.done['oz-3'], 'a loss is not counted as done'); ok(s.stats.played === 6 && s.stats.won === 5, 'statistics add up: ' + JSON.stringify(s.stats));
  },
  async birds() {
    await open('birds', 'b01'); const B = await data('birds'); const tap = async ws => { for (const w of ws) await page.locator('.bd-t', { hasText: new RegExp('^' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }).first().click(); await page.locator('.btn', { hasText: 'Submit' }).click(); };
    for (const b of [B[0], B[13], B[44]]) { await open('birds', b.id); await tap([...b.g[0].w.slice(0, 3), b.g[1].w[0]]); ok(/One away/.test(await txt('#toast')), 'one away'); await page.locator('.btn', { hasText: 'Clear' }).click(); for (const g of b.g) { await tap(g.w); await wait(75); } await result('Birds ' + b.id, /four|feather/); ok((await save('birds')).done[b.id].m === 1, 'one mistake recorded'); }
    await nextUp(); const c = B[4]; await open('birds', c.id); for (let i = 0; i < 4; i++) { await tap([c.g[0].w[i], c.g[1].w[i], c.g[2].w[i], c.g[3].w[i]]); await wait(40); await page.locator('.btn', { hasText: 'Clear' }).click({ timeout: 400 }).catch(() => {}); } await result('Birds loss', /flown/); ok(!(await save('birds')).done[c.id], 'loss not done'); await page.locator('.btn', { hasText: 'Try again' }).click(); await wait(200); ok((await page.locator('.bd-t').count()) === 16, 'retry deals a fresh board');
  },
  async tinsel() {
    await open('tinsel', 't01'); const D = await data('tinsel');
    for (const [k, t] of [D[0], D[20], D[40]].entries()) {
      await open('tinsel', t.id); const C = []; for (let i = 0; i < 48; i++) C.push(await centre(page.locator('.tn-c').nth(i)));
      const all = t.w.concat(t.s); for (const [j, w] of all.entries()) { if (j % 2 === k % 2) await drag(w.p.map(i => C[i])); else { for (const i of w.p) await page.mouse.click(...C[i]); await page.mouse.click(...C[w.p[w.p.length - 1]]); } await wait(20); ok((await save('tinsel')).state[t.id].f.length === j + 1, t.id + ': ' + w.w + ' accepted by ' + (j % 2 === k % 2 ? 'drag' : 'taps')); if (j === 1) { await page.reload(); await page.waitForSelector('.tn-c[data-o=blue]'); } }
      await result('Tinsel ' + t.id, /ntangled/);
    }
    await nextUp();
    const t = D[2]; await open('tinsel', t.id); await page.evaluate(id => CM.putSave('tinsel', s => { s.state[id] = { f: [], x: ['AAAA', 'BBBB', 'CCCC', 'DDDD', 'EEEE', 'FFFF'], used: 0, h: -1, hs: 0, log: [], over: '' }; }), t.id); await page.reload(); await page.waitForSelector('.tn-hint'); await page.locator('.tn-hint').click(); ok((await page.locator('.tn-c.hinted').count()) > 3, 'hint circles a word'); await page.locator('.tn-hint').click(); ok((await page.locator('.tn-c[data-k="1"]').count()) === 1, 'second hint numbers it'); ok(await page.locator('.tn-hint').isDisabled(), 'hints run out');
  },
  async bee() {
    await open('bee'); const D = await data('bee');
    for (const b of [D[0], D[43]]) { await open('bee', b.id); await type(b.seed.slice(0, 3)); await page.keyboard.press('Enter'); ok(/Too short/.test(await txt('.be-msg')), 'too short'); await wait(400); const ws = b.a.split(' ').sort((x, y) => y.length - x.length); for (const w of ws) { await type(w); await page.keyboard.press('Enter'); if ((await page.locator('.sheet.on').count()) || (await save('bee')).done[b.id]) break; } await result('Bee ' + b.id, /Santa/); ok((await save('bee')).done[b.id], 'hive recorded'); await page.keyboard.press('Escape'); await wait(80); const f = (await save('bee')).state[b.id].f.length; for (const w of ws.slice(f, f + 2)) { await type(w); await page.keyboard.press('Enter'); } ok((await save('bee')).state[b.id].f.length === Math.min(ws.length, f + 2), 'can keep playing after Santa'); }
    await page.locator('button[aria-label=Hints]').click(); ok((await page.locator('.be-table tr').count()) > 1, 'hint table'); await page.keyboard.press('Escape'); await page.locator('.done-bar .btn:not(.ghost)').click(); await wait(200); await page.locator('.be-hex').first().click(); ok((await txt('.be-in')).length === 1, 'tapping a hexagon types it');
  },
  async boxing() {
    await open('boxing'); const D = await data('boxing');
    for (const [k, b] of [D[0], D[24], D[48]].entries()) { await open('boxing', b.id); if (k === 1) { for (const [j, w] of b.sol.entries()) { for (const c of j ? w.slice(1) : w) await page.mouse.click(...await centre(page.locator('.bx-l[data-c=' + c + ']'))); await page.locator('.btn', { hasText: 'Enter' }).click(); } } else if (k === 2) { for (const [j, w] of b.sol.entries()) { const pts = []; for (const c of w) pts.push(await centre(page.locator('.bx-l[data-c=' + c + ']')), await centre(page.locator('.bx-box'))); await drag(pts); await page.locator('.btn', { hasText: 'Enter' }).click(); } } else { await type(b.sol[0]); await page.keyboard.press('Enter'); await page.reload(); await page.waitForSelector('.bx-l.used'); await type(b.sol[1].slice(1)); await page.keyboard.press('Enter'); } await result('Boxing ' + b.id + ' by ' + ['keys', 'taps', 'drag'][k], /two/); ok((await save('boxing')).done[b.id].n === 2, 'two words recorded'); }
    await nextUp();
  },
  async crossword(kind, picks) {
    await open(kind); const D = await data(kind);
    for (const i of picks) { const p = D[i]; await open(kind, p.id); const cells = [...p.g].map((c, k) => [c, k]).filter(x => x[0] !== '#'); // every across answer by keyboard, then whatever is left by tapping
      for (const [n] of p.a) { await page.evaluate(n => { const it = [...document.querySelectorAll('.cw-c')].find(c => c.querySelector('small') && c.querySelector('small').textContent === String(n)); it.click(); }, n); if (/down/.test(await txt('.cw-clue b'))) await page.keyboard.press(' '); const clue = await txt('.cw-clue b'); ok(clue === n + ' across', kind + ' ' + p.id + ': clue bar shows ' + n + ' across, got ' + clue); const w = answer(p, n); await type(w); if (await page.locator('.sheet.on').count()) break; }
      for (let r = 0; r < 60; r++) { const v = ((await save(kind)).state[p.id] || {}).v || ''; const k = v.indexOf('.'); if (k < 0 || v === p.g) break; const at = cells.findIndex(x => x[1] === k); if (!(await page.locator('.cw-c').nth(at).getAttribute('class')).includes('sel')) await page.locator('.cw-c').nth(at).click(); await page.locator('.key[data-k=' + p.g[k] + ']').click(); }
      const s = (await save(kind)).state[p.id]; ok(s.v === p.g, kind + ' ' + p.id + ' filled correctly'); await result(kind + ' ' + p.id, /unaided/); }
    await nextUp(); const p = D[picks[0] + 1]; await open(kind, p.id); await type('ZZ'); await page.locator('button[aria-label="Check and reveal"]').click(); await page.locator('.help-grid .btn', { hasText: 'Grid' }).first().click(); ok((await page.locator('.cw-c.bad').count()) > 0, 'check marks wrong letters'); await page.locator('button[aria-label="Check and reveal"]').click(); await page.locator('.help-grid .btn', { hasText: 'Grid' }).last().click(); await page.locator('.btn', { hasText: 'Reveal it' }).click(); await result(kind + ' reveal', /Filled in/); await page.keyboard.press('Escape'); await wait(60); await page.reload(); await page.waitForSelector('.done-bar'); ok((await page.locator('.cw-c b').first().innerText()).length === 1, 'finished grid is still there after a reload');
  },
  mini: () => T.crossword('mini', [0, 17, 31, 35]), filler: () => T.crossword('filler', [0, 16]), 
  async cryptic() { await T.crossword('cryptic', [0, 15]); await open('cryptic', 'c03'); await page.locator('button[aria-label="Check and reveal"]').click(); await page.locator('.btn', { hasText: 'Underline' }).click(); ok((await page.locator('.cw-clue u').count()) === 1, 'definition underlined'); await page.locator('button[aria-label="Check and reveal"]').click(); await page.locator('.sheet.on .btn', { hasText: 'Explain the answer' }).click(); await wait(50); ok((await txt('.sheet.on:last-child .sheet-body')).length > 30, 'explanation shown'); },
  async sudoku() {
    await open('sudoku'); const D = await data('sudoku');
    for (const p of [D[0], D[59]]) { await open('sudoku', p.id); const empty = [...p.g].map((c, i) => c === '0' ? i : -1).filter(i => i >= 0); const c = i => page.locator('.sd-c').nth(i); const wrong = [1, 2, 3, 4, 5, 6, 7, 8, 9].find(d => d !== +p.s[empty[0]]); await c(empty[0]).click(); await page.keyboard.press(String(wrong)); await page.locator('.sd-a', { hasText: 'Check' }).click(); ok((await page.locator('.sd-c.bad').count()) === 1, 'check finds the wrong digit'); await page.locator('.sd-a', { hasText: 'Undo' }).click(); await page.locator('.sd-a', { hasText: 'Notes' }).click(); await page.locator('.sd-k').nth(3).click(); ok((await page.locator('.sd-n').count()) === 1, 'note pencilled in'); await page.locator('.sd-a', { hasText: 'Notes' }).click(); await page.reload(); await page.waitForSelector('.sd-n'); for (const i of empty) { await c(i).click(); await page.locator('.sd-k').nth(p.s[i] - 1).click(); } await result('Sudoku ' + p.id, /clean/); }
    await nextUp(); await page.locator('.sd-a', { hasText: 'Hint' }).click(); await page.locator('button[aria-label="Pictures instead of digits"]').click(); ok((await page.locator('.sd-c.pics svg').count()) > 15, 'pictures shown');
  },
  async pips() {
    await open('pips'); const D = await data('pips');
    for (const p of [D[0], D[20], D[44]]) {
      await open('pips', p.id); const used = new Set();
      for (const [k, cells] of p.s.entries()) {
        const v = p.v[k], d = p.d.findIndex((q, i) => !used.has(i) && ((q[0] === v[0] && q[1] === v[1]) || (q[0] === v[1] && q[1] === v[0]))); used.add(d); const a = p.d[d][0] === v[0] ? cells : cells.slice().reverse(), dx = a[1] % p.w - a[0] % p.w, dy = (a[1] / p.w | 0) - (a[0] / p.w | 0), rot = dx === 1 ? 0 : dy === 1 ? 1 : dx === -1 ? 2 : 3;
        const dom = page.locator('.pp-d[data-d="' + d + '"]'); for (let r = 0; rot && r <= rot; r++) { await page.mouse.click(...await centre(dom)); } /* the first tap picks it up */ const A = await centre(page.locator('.pp-c[data-i="' + a[0] + '"]')), B = await centre(page.locator('.pp-c[data-i="' + a[1] + '"]')); await drag([await centre(dom), [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]]); const at = (await save('pips')).state[p.id].at[d]; ok(at && at[0] === a[0] && at[1] === a[1], p.id + ': domino ' + p.d[d] + ' landed at ' + at + ', wanted ' + a);
        if (k === 1) { await page.reload(); await page.waitForSelector('.pp-d.on'); }
      }
      await result('Pips ' + p.id, /served/);
    }
    await nextUp(); const p = D[40]; await open('pips', p.id); await page.locator('.pp-tray .pp-d').first().click(); await page.locator('.pp-c').first().click(); for (let i = 0; i < p.d.length; i++) { if ((await save('pips')).done[p.id]) break; await page.locator('button[aria-label=Hint]').click(); await wait(30); } await result('Pips by hints alone', /served/);
  },
  async jumper() {
    for (const id of ['fair-1', 'hallow-3', 'boil-4']) { await open('jumper', id); let S = null, guard = 0; await page.locator('.jm-t').first().click(); while (guard++ < 200) { S = (await save('jumper')).state[id]; if (S.over) break; const live = S.t.map((t, i) => i).filter(i => S.t[i].some(v => v >= 0)), m = a => live.find(b => b !== a && S.t[a].some((v, l) => v >= 0 && v === S.t[b][l])); let a = S.sel, b; if (a >= 0) { b = m(a); if (b === undefined) { await page.locator('.jm-t').nth(a).click(); continue; } } else b = live.find(i => m(i) !== undefined); if (b === undefined) { ok(false, id + ' reached a dead end'); break; } await page.locator('.jm-t').nth(b).click(); if (guard === 20) { await page.reload(); await page.waitForSelector('.jm-t'); } } ok(S.over === 'won', id + ' cleared'); await result('Jumper ' + id); const n = (await save('jumper')).done[id].n; ok(n === S.n && await page.locator('.star-line .on').count() >= 1, id + ' records ' + n + ' matches and shows its stars'); } await nextUp();
  },
  async snowed() {
    // s20 is the first with fresh rows, played in summer. Firing straight up ends it quickly.
    for (const id of ['s01', 's09', 's20']) {
      if (id === 's20') await page.evaluate(() => { CM.closeSheets(); CM.settings.season = 'south'; CM.store.set('settings', CM.settings); }), await page.reload();
      await open('snowed', id); let n = 0; const fire = async a => { const r = await page.locator('.sn-cv').boundingBox(), u = r.width / 9; await drag([[r.x + 4.5 * u, r.y + 9 * u], [r.x + 4.5 * u + Math.sin(a) * 4 * u, r.y + (12 * Math.sqrt(3) / 2 + 1.15) * u - Math.cos(a) * 4 * u]]); };
      await fire(0); await wait(900); let S;
      while (n++ < 60) { S = (await save('snowed')).state[id]; if (!S || S.over) break; const a = id === 's20' ? 0 : await page.evaluate(S => { const G = SnowedLogic; let top = null; for (let i = -30; i <= 30; i++) { const a = i / 30 * 1.2, t = G.trace(S, a); if (!t.cell) continue; const Z = Object.assign({}, S, { rows: S.rows.slice() }), o = G.land(Z, t.cell, S.now); let v = o.hit.length * 2 + o.fall.length * 4; if (!o.hit.length) v = G.around(S, t.cell.r, t.cell.c).filter(p => G.get(S, p[0], p[1]) === S.now).length * 1.5 - t.cell.r * .3; if (!top || v > top.v) top = { v, a }; } return top.a; }, S); const was = S.shots; await fire(a); for (let k = 0; k < 30; k++) { await wait(60); const q = (await save('snowed')).state[id]; if (q.shots > was) break; } if (n === 3) { await page.reload(); await page.waitForSelector('.sn-cv'); await wait(100); } }
      if (id === 's20') { ok(S && S.over, id + ' ends'); ok(S.fresh === 'abdeg' && S.drop === 0, 'a full meter brings fresh rows'); await result('Beached ' + id, /High and dry|Washed out/); await page.evaluate(() => { CM.closeSheets(); CM.settings.season = 'north'; CM.store.set('settings', CM.settings); }); await page.reload(); continue; } ok(S && S.over === 'won', id + ' cleared, ended ' + (S && S.over) + ' after ' + (S && S.shots)); await result('Snowed ' + id, /Dug out/); ok((await save('snowed')).done[id].n === S.shots && await page.locator('.star-line .on').count() >= 1, id + ' shows its stars');
    }
    await open('snowed', 'blizzard'); for (let i = 0; i < 80; i++) { await page.keyboard.press(' '); await wait(60); const q = (await save('snowed')).state.blizzard; if (q && q.over) break; await wait(140); } await result('Blizzard', /Snowed in/); ok((await save('snowed')).stats.best >= 0, 'best score kept');
  }
};
const answer = (p, n) => { let k = 0; for (let i = 0; i < p.g.length; i++) { if (p.g[i] === '#') continue; const x = i % p.w, open = j => j >= 0 && j < p.g.length && p.g[j] !== '#', L = x > 0 && open(i - 1), R = x < p.w - 1 && open(i + 1), U = open(i - p.w), D = open(i + p.w), sa = !L && R, sd = !U && D; if (sa || sd) k++; if (k === n && sa) { let w = ''; for (let j = i; j % p.w >= x && open(j); j++) { w += p.g[j]; if (j % p.w === p.w - 1) break; } return w; } } };

(async () => {
  const which = process.argv.slice(2).length ? process.argv.slice(2) : IDS, b = await chromium.launch();
  for (const id of which) {
    const c = await b.newContext({ viewport: { width: 390, height: 780 }, reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce', serviceWorkers: 'block' }); page = await c.newPage(); page.setDefaultTimeout(8000); const before = fails; page.on('pageerror', e => ok(false, 'script error: ' + e.message)); page.on('dialog', d => d.dismiss());
    await page.goto(SITE); await page.evaluate(ids => { CM.settings.seen = Object.fromEntries(ids.map(i => [i, 1])); CM.store.set('settings', CM.settings); }, IDS);
    const t = Date.now(); try { await T[id](); } catch (e) { ok(false, id + ' stopped: ' + e.message.split('\n').slice(0, 3).join(' | ')); await page.screenshot({ path: '/tmp/fail-' + id + '.png' }); } console.log((fails === before ? 'PASS ' : 'FAIL ') + id + ' (' + ((Date.now() - t) / 1000).toFixed(1) + 's)'); await c.close();
  }
  await b.close(); process.exit(fails ? 1 : 0);
})();
