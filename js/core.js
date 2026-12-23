/* NY Crimesmas: shell shared by all twelve games. Classic scripts, no build step, no network calls. */
(function () {
  'use strict';
  const CM = window.CM = { games: [], byId: {} };
  const $ = (s, r) => (r || document).querySelector(s);

  // ---------- Small DOM helper ----------
  // el('button.big', {onclick, aria-label, html}, child, child...)
  function el(sel, props) {
    const parts = sel.split('.'), n = document.createElement(parts[0] || 'div');
    if (parts.length > 1) n.className = parts.slice(1).join(' ');
    if (n.tagName === 'BUTTON') n.type = 'button';
    for (const k in props || {}) {
      const v = props[k]; if (v == null || v === false) continue;
      if (k === 'html') n.innerHTML = v; else if (k === 'text') n.textContent = v;
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else if (k === 'style') n.style.cssText = v; else if (k === 'cls') { if (v) v.split(' ').filter(Boolean).forEach(c => n.classList.add(c)); }
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (let i = 2; i < arguments.length; i++) { const c = arguments[i]; if (c == null || c === false) continue; (Array.isArray(c) ? c : [c]).forEach(x => { if (x != null && x !== false) n.append(x); }); }
    return n;
  }
  const iconBtn = (icon, label, fn, cls) => el('button.icon-btn', { 'aria-label': label, title: label, html: icon, onclick: fn, cls: cls });
  // Curly quotes for puzzle text. Always one character for one, so positions in the text don't move.
  CM.typo = t => t.replace(/(^|[\s(])"/g, '$1“').replace(/"/g, '”').replace(/(^|[\s(“])'(?=[^']*[^\s']'(?:[\s.,!?)]|$))/g, '$1‘').replace(/'/g, '’');
  CM.el = el; CM.$ = $; CM.iconBtn = iconBtn;

  // ---------- Storage: degrades to memory if the browser refuses ----------
  const mem = {}; let full = false;
  const STORAGE_OK = (() => { try { localStorage.setItem('cm:probe', '1'); localStorage.removeItem('cm:probe'); return true; } catch (_) { return false; } })();
  const store = CM.store = {
    get(k, d) { try { const r = STORAGE_OK ? localStorage.getItem('cm:' + k) : mem[k]; return r == null ? d : JSON.parse(r); } catch (_) { return d; } },
    set(k, v) { const s = JSON.stringify(v); mem[k] = s; if (STORAGE_OK) try { localStorage.setItem('cm:' + k, s); } catch (_) { if (!full) { full = true; CM.toast('This browser’s storage is full, so progress has stopped saving', 5000); } } },
    del(k) { delete mem[k]; if (STORAGE_OK) try { localStorage.removeItem('cm:' + k); } catch (_) {} }
  };
  const isObj = o => o && typeof o === 'object' && !Array.isArray(o);
  // One record per game: done = finished levels, state = boards in progress, t = seconds, stats = game-specific.
  function gameSave(id) { const s = store.get('g:' + id, {}), o = isObj(s) ? s : {}; ['done', 'state', 't', 'stats'].forEach(k => { if (!isObj(o[k])) o[k] = {}; }); return o; }
  function putSave(id, fn) { const s = gameSave(id); fn(s); store.set('g:' + id, s); return s; }
  CM.gameSave = gameSave; CM.putSave = putSave;

  // ---------- Settings ----------
  const DEFAULTS = { look: 'auto', season: null, timers: false, snow: true, contrast: false, seen: {} };
  const settings = CM.settings = Object.assign({}, DEFAULTS, isObj(store.get('settings', {})) ? store.get('settings', {}) : {});
  if (!isObj(settings.seen)) settings.seen = {};
  // No season chosen yet: go by the time zone, which index.html has already looked up.
  const season = () => settings.season || window.CM_HOME || 'north';
  CM.season = season;
  function saveSettings() { store.set('settings', settings); applySettings(); }
  const darkQuery = matchMedia('(prefers-color-scheme: dark)');
  function applySettings() {
    const dark = settings.look === 'dark' || (settings.look === 'auto' && darkQuery.matches), r = document.documentElement;
    r.dataset.theme = dark ? 'dark' : 'light'; r.dataset.season = season(); r.dataset.contrast = settings.contrast ? 'high' : 'normal';
    dress();
    if (current && current.game && current.game.onTheme) current.game.onTheme();
    if (current && current.timer) current.timer.sync();
  }
  if (darkQuery.addEventListener) darkQuery.addEventListener('change', applySettings);

  // ---------- Wrapping paper: each game gets its own colour and its own print, one for winter and one for summer ----------
  const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), mix = (a, b, k) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v * k + y[i] * (1 - k)).toString(16).padStart(2, '0')).join(''); };
  const printed = {};
  function print(def) { const m = def.print[season() === 'south' ? 1 : 0]; return printed[m] || (printed[m] = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="66" height="52" viewBox="0 0 66 52"><g transform="translate(5 2) rotate(-12 11 11) scale(.34)">' + CMI.raw[m] + '</g><g transform="translate(38 28) rotate(12 11 11) scale(.34)">' + CMI.raw[m] + '</g></svg>') + '")'); }
  const LOOK = { light: { north: '#f3f7f8', south: '#f2f9f7', wash: '#e6eeee', key: '#e2e9e8', k: [.05, .1, .15] }, dark: { north: '#0f1b22', south: '#0d1e22', wash: '#1f323b', key: '#3b515b', k: [.12, .16, .2] } };
  function dress() {
    const r = document.documentElement, b = document.body.style, def = current && current.def, L = LOOK[r.dataset.theme];
    ['--accent', '--on-accent', '--print', '--paper', '--wash', '--key'].forEach(k => b.removeProperty(k));
    if (def) { const v = { accent: def.color, 'on-accent': '#fff', print: print(def), paper: mix(def.color, L[season()], L.k[0]), wash: mix(def.color, L.wash, L.k[1]), key: mix(def.color, L.key, L.k[2]) }; for (const k in v) b.setProperty('--' + k, v[k]); }
    if (def && current.page) { const lv = levelsOf(def).find(l => l.id === current.level.id) || current.level; current.page.querySelector('.bar h1').textContent = def.name; current.page.querySelector('.level-btn span').textContent = lvName(def, lv); document.title = def.name + ' · NY Crimesmas'; }
    const m = $('meta[name=theme-color]'); if (m) m.content = def ? def.color : getComputedStyle(r).getPropertyValue('--paper').trim();
  }
  const lvName = (def, l) => l.name || l.label || def.unit + ' ' + l.n, STAR = n => '<span class="stars" role="img" aria-label="' + n + (n === 1 ? ' star' : ' stars') + ' of 3">' + [0, 1, 2].map(i => '<svg viewBox="0 0 64 64" aria-hidden="true"' + (i < n ? ' class="on"' : '') + '>' + CMI.raw.star + '</svg>').join('') + '</span>';
  CM.stars = STAR;
  CM.reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { return false; } };

  // ---------- Toast ----------
  let toastT;
  CM.toast = (msg, ms) => { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms || 1700); };

  // ---------- Sheets (modals) ----------
  const stack = [];
  CM.sheet = function (title, body, opts) {
    opts = opts || {};
    const back = document.activeElement;
    const card = el('div.sheet-card', { role: 'dialog', 'aria-modal': 'true', 'aria-label': title, tabindex: '-1', cls: opts.cls });
    const wrap = el('div.sheet', {}, el('div.sheet-shade', { onclick: () => api.close() }), card);
    const api = { el: card, enter: opts.enter, close() { const i = stack.indexOf(api); if (i < 0) return; stack.splice(i, 1); wrap.classList.remove('on'); setTimeout(() => wrap.remove(), CM.reduced() ? 0 : 200); if (opts.onclose) opts.onclose(); if (back && back.isConnected) back.focus({ preventScroll: true }); if (current && current.timer) current.timer.sync(); } };
    card.append(el('div.sheet-head', {}, el('h2', { text: title }), iconBtn(CMI.close, 'Close', () => api.close())));
    card.append(el('div.sheet-body', {}, body));
    document.body.append(wrap); stack.push(api);
    requestAnimationFrame(() => { if (stack.includes(api)) wrap.classList.add('on'); }); card.focus({ preventScroll: true });
    if (current && current.timer) current.timer.sync();
    return api;
  };
  CM.closeSheets = () => { while (stack.length) stack[stack.length - 1].close(); };
  CM.confirm = (title, text, yes, fn) => { const s = CM.sheet(title, [el('p', { text: text }), el('div.row-btns', {}, el('button.btn.ghost', { text: 'Never mind', onclick: () => s.close() }), el('button.btn', { text: yes, onclick: () => { s.close(); fn(); } }))]); };

  // ---------- Timer: optional, hidden unless switched on, pauses when the page is hidden or a panel is open ----------
  // It counts quietly either way, so switching it on for the last square can't record a two-second best.
  function makeTimer(id, lv, out) {
    let secs = Math.max(0, Math.floor(+gameSave(id).t[lv] || 0)), h = null, stopped = false;
    const fmt = CM.fmt;
    const show = () => { out.hidden = !settings.timers; out.textContent = fmt(secs); };
    const tick = () => { secs++; if (secs % 5 === 0) persist(); show(); };
    const persist = () => putSave(id, s => { s.t[lv] = secs; });
    const api = {
      sync() { const run = !stopped && !document.hidden && !stack.length; if (run && !h) h = setInterval(tick, 1000); if (!run && h) { clearInterval(h); h = null; persist(); } show(); },
      stop() { stopped = true; api.sync(); }, get secs() { return secs; }, reset() { secs = 0; stopped = false; persist(); api.sync(); }
    };
    api.sync(); return api;
  }
  CM.syncTimer = () => { if (current && current.timer) current.timer.sync(); };
  CM.fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  document.addEventListener('visibilitychange', () => { if (current && current.timer) current.timer.sync(); });

  // ---------- Sharing ----------
  CM.share = async function (text) {
    const url = location.href; const full = text + (/^https?:/.test(url) ? '\n' + url : '');
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text: full }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(full); CM.toast('Copied to the clipboard'); return; } catch (_) {}
    const ta = el('textarea', { readonly: true, style: 'position:fixed;left:-999px' }); ta.value = full; document.body.append(ta); ta.select();
    try { document.execCommand('copy'); CM.toast('Copied to the clipboard'); } catch (_) { CM.toast('Couldn’t copy that'); } ta.remove();
  };

  // ---------- Celebration ----------
  CM.burst = function () {
    if (CM.reduced()) return;
    const own = current && current.def.print[season() === 'south' ? 1 : 0], set = season() === 'south' ? ['sun', 'mango', 'gum', 'prawn', 'star', 'wave'] : ['star', 'bauble', 'holly', 'flake', 'bell', 'gift']; if (own) set.push(own, own);
    const layer = el('div.burst', { 'aria-hidden': 'true' }); document.body.append(layer);
    for (let i = 0; i < 26; i++) { const p = el('i', { html: CMI.motif(set[i % set.length]) }); const a = Math.random() * 2 - 1; p.style.cssText = 'left:' + (50 + a * 46) + '%;--x:' + (a * 60 + (Math.random() * 40 - 20)) + 'px;--r:' + (Math.random() * 720 - 360) + 'deg;--s:' + (22 + Math.random() * 22) + 'px;animation-delay:' + Math.random() * .5 + 's;animation-duration:' + (1.8 + Math.random()) + 's'; layer.append(p); }
    setTimeout(() => layer.remove(), 3600);
  };

  // ---------- On-screen keyboard ----------
  CM.keyboard = function (onKey, opts) {
    opts = opts || {}; const map = {}, rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
    const node = el('div.kb', { role: 'group', 'aria-label': 'Keyboard' }, rows.map((r, i) => el('div.kb-row', {}, i === 2 && opts.enter !== false ? key('ENTER', opts.enter || 'Enter', 'wide') : null, [...r].map(c => key(c, c)), i === 2 ? key('BACK', '', 'wide', CMI.del, 'Delete') : null)));
    function key(k, label, cls, icon, aria) { const b = el('button.key', { cls: cls, 'aria-label': aria || null, 'data-k': k, html: icon || null, text: icon ? null : label }); b.addEventListener('click', () => { onKey(k); b.blur(); }); map[k] = b; return b; }
    return { el: node, key: k => map[k], mark(k, state) { const b = map[k]; if (b) b.dataset.s = state || ''; } };
  };

  // ---------- Loading puzzle files on demand (script tags work from file:// too) ----------
  const loaded = {};
  function load(src) { return loaded[src] || (loaded[src] = new Promise((ok, no) => { const s = el('script', { src: src }); s.onload = ok; s.onerror = () => { delete loaded[src]; s.remove(); no(new Error(src)); }; document.head.append(s); })); }

  // ---------- Registering and running games ----------
  CM.register = def => { CM.games.push(def); CM.byId[def.id] = def; };
  let current = null, routeToken = 0;
  const main = () => $('#app');
  function unmount() { CM.closeSheets(); document.querySelectorAll('.burst').forEach(b => b.remove()); if (current) { if (current.timer) current.timer.stop(); if (current.game && current.game.destroy) current.game.destroy(); } current = null; dress(); }
  const levelsOf = def => def.levels();
  function nextLevel(def, after) {
    if (def.next) return def.next(after);
    const L = levelsOf(def), s = gameSave(def.id); const from = after ? L.findIndex(l => l.id === after) + 1 : 0;
    for (let i = 0; i < L.length; i++) { const l = L[(from + i) % L.length]; if (!s.done[l.id] && l.id !== after) return l; }
    return L[from % L.length] || L[0];
  }
  function pickLevel(def, want) {
    const L = levelsOf(def), s = gameSave(def.id), find = id => L.find(l => l.id === id);
    const last = !s.done[s.last] && find(s.last);
    return (want && find(want)) || (last && !(def.skip && def.skip(last, s)) && last) || nextLevel(def, s.last);
  }

  async function openGame(def, want) {
    const token = ++routeToken; if (document.body.dataset.view === 'hub') hubY = scrollY; unmount();
    main().innerHTML = ''; document.title = def.name + ' · NY Crimesmas'; document.body.dataset.view = 'game'; stopSnow();
    try { await Promise.all((def.files || []).map(load)); } catch (e) {
      if (token !== routeToken) return;
      main().append(el('div.oops', {}, el('h1', { text: 'That didn’t arrive' }), el('p', { text: 'The puzzles for ' + def.name + ' wouldn’t load. Check your connection and try again.' }), el('button.btn', { text: 'Try again', onclick: () => route() }), el('a.btn.ghost', { href: '#/', text: 'All games' }))); return;
    }
    if (token !== routeToken) return;
    const level = pickLevel(def, want), sv = putSave(def.id, s => { s.last = level.id; });
    name('#/' + def.id + '/' + level.id);
    const page = el('div.game', { 'data-game': def.id });
    const time = el('span.timer', { hidden: true, 'aria-label': 'Time' }), tools = el('div.tools'), body = el('div.body');
    const levelBtn = el('button.level-btn', { onclick: () => openLevels(def, level) }, el('span', { text: lvName(def, level) }), el('i', { html: CMI.down }));
    page.append(
      el('header.bar', {}, el('a.icon-btn', { href: '#/', 'aria-label': 'All games', html: CMI.back }), el('h1', { text: def.name }), iconBtn(CMI.help, 'How to play', () => showHelp(def)), iconBtn(CMI.gear, 'Settings', () => showSettings())),
      el('div.subbar', {}, levelBtn, time, tools), body);
    main().append(page);
    const me = current = { def, level, page, game: null, timer: null }; dress();
    if (def.timed) me.timer = makeTimer(def.id, level.id, time);
    let bar = null; const allDone = () => { const d = gameSave(def.id).done; return levelsOf(def).every(l => d[l.id]); }, nextText = r => allDone() ? 'Pick another' : r.next || 'Next puzzle';
    const ctx = {
      def, level, root: body, page, saved: sv.state[level.id] || null, done: sv.done[level.id] || null, toast: CM.toast, levelBtn,
      save(state) { putSave(def.id, s => { if (state == null) delete s.state[level.id]; else s.state[level.id] = state; }); },
      stats(fn) { return putSave(def.id, s => fn(s.stats)).stats; },
      tools(list) { tools.innerHTML = ''; list.filter(Boolean).forEach(t => { const b = iconBtn(t.icon, t.label, t.fn, 'tool'); if (t.pressed !== undefined) b.setAttribute('aria-pressed', t.pressed); tools.append(b); t.el = b; }); return list; },
      restart() { if (me.timer) me.timer.reset(); putSave(def.id, s => { delete s.state[level.id]; delete s.t[level.id]; }); openGame(def, level.id); },
      next() { if (allDone()) return openLevels(def, level); go(def.id, nextLevel(def, level.id).id); },
      // Counts the puzzle as finished straight away, for games that pause before showing the result.
      credit(record) { putSave(def.id, s => { s.done[level.id] = Object.assign({ at: Date.now() }, s.done[level.id], record || {}); }); },
      // Called once when a puzzle ends. r = {won, title, body, share, record, stars, helped (the answer was partly given away, so no best time)}
      finish(r) {
        if (me.timer) me.timer.stop();
        const secs = me.timer && settings.timers ? me.timer.secs : null; let note = '';
        if (r.won !== false) putSave(def.id, s => { const p = s.done[level.id] || {}; const rec = Object.assign({}, p, r.record || {}); if (secs && r.helped) note = 'with help, so it doesn’t count as a best'; else if (secs) { note = p.t ? (secs < p.t ? 'New best time' : 'Best ' + CM.fmt(p.t)) : ''; rec.t = p.t ? Math.min(p.t, secs) : secs; } rec.at = rec.at || Date.now(); s.done[level.id] = rec; });
        const show = () => { const sheet = CM.sheet(r.title, [
          r.stars ? el('div.star-line', { html: STAR(r.stars) }) : null,
          allDone() ? el('p.time-line', { text: 'That’s all ' + levelsOf(def).length + ' finished.' }) : null,
          r.body || null, secs ? el('p.time-line', { text: 'Time ' + CM.fmt(secs) + (note ? ' · ' + note : '') }) : null,
          el('div.row-btns', {}, r.retry ? el('button.btn.ghost', { text: r.retry, onclick: () => { sheet.close(); ctx.restart(); } }) : null, r.share ? el('button.btn.ghost', { onclick: () => CM.share(typeof r.share === 'function' ? r.share(secs) : r.share), text: 'Share' }) : null, el('button.btn', { text: nextText(r), onclick: () => { sheet.close(); (r.onnext || ctx.next)(); } })),
          el('a.quiet', { href: '#/', text: 'All twelve games', onclick: () => sheet.close() })], { cls: 'result' }); sheet.el.prepend(el('div.wrap', { cls: r.won === false ? 'lost' : '', 'aria-hidden': 'true', html: '<i>' + CMI.motif(def.print[season() === 'south' ? 1 : 0]) + '</i>' })); };
        ctx.doneBar(show, r);
        if (r.won !== false) CM.burst();
        setTimeout(() => { if (current === me) show(); }, CM.reduced() ? 100 : r.delay == null ? 700 : r.delay);
      },
      doneBar(show, r) { if (me.timer) me.timer.stop(); if (bar) bar.remove(); r = r || {}; bar = el('div.done-bar', {}, show ? el('button.btn.ghost', { text: 'Result', onclick: show }) : el('button.btn.ghost', { text: 'Play again', onclick: () => ctx.restart() }), el('button.btn', { text: nextText(r), onclick: () => (r.onnext || ctx.next)() })); body.append(bar); page.classList.add('is-done'); }
    };
    try { me.game = def.mount(ctx) || {}; } catch (e) {
      if (!ctx.saved) throw e; // Not the save's fault.
      ctx.save(null); ctx.saved = null; body.innerHTML = tools.innerHTML = ''; body.className = 'body'; page.classList.remove('is-done'); bar = null; me.game = def.mount(ctx) || {};
    }
    if (!settings.seen[def.id]) { settings.seen[def.id] = 1; saveSettings(); showHelp(def, true); }
  }

  // ---------- Level picker ----------
  function openLevels(def, level) {
    if (def.openLevels) return def.openLevels(level);
    const L = levelsOf(def), s = gameSave(def.id), groups = []; L.forEach(l => { let g = groups.find(x => x.n === (l.group || '')); if (!g) groups.push(g = { n: l.group || '', l: [] }); g.l.push(l); });
    const doneN = L.filter(l => s.done[l.id]).length;
    const sheet = CM.sheet('Choose a puzzle', [el('p.muted', { text: doneN + ' of ' + L.length + ' finished' })].concat(groups.map(g => el('section', {}, g.n ? el('h3', { text: g.n }) : null, el('div', { cls: g.l[0].name ? 'level-list' : 'level-grid' }, g.l.map(l => {
      const d = s.done[l.id], n = d && def.stars ? def.stars(d, l) : 0, st = d ? 'done' : s.state[l.id] ? 'going' : '';
      return el('button.lv', { cls: st + (l.id === level.id ? ' here' : ''), 'aria-label': lvName(def, l) + (d ? ', finished' + (n ? ', ' + n + (n === 1 ? ' star' : ' stars') : '') : st ? ', in progress' : ''), onclick: () => { sheet.close(); go(def.id, l.id); } }, el('b', { text: l.name || l.n }), n ? el('em', { html: STAR(n) }) : d ? el('i', { html: CMI.tick }) : l.sub ? el('small', { text: l.sub }) : null);
    }))))));
    const here = $('.lv.here', sheet.el); if (here) here.scrollIntoView({ block: 'center' });
  }

  // ---------- Help, settings, scoreboard ----------
  function showHelp(def, first) { const s = CM.sheet('How to play', [el('p.kicker', { text: def.name + ' · in the manner of ' + def.nyt }), el('div.prose', { html: def.help }), el('div.row-btns', {}, el('button.btn', { text: first ? 'Play' : 'Got it', onclick: () => s.close() }))], { enter: () => s.close() }); }
  CM.showHelp = showHelp;
  function choice(label, note, key, opts) {
    const row = el('div.seg', { role: 'group', 'aria-label': label }, opts.map(o => el('button', { text: o[1], 'aria-pressed': String((key === 'season' ? season() : settings[key]) === o[0]), onclick: e => { settings[key] = o[0]; [...row.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); saveSettings(); if (document.body.dataset.view === 'hub') hub(true); } })));
    return el('div.setting', {}, el('div', {}, el('b', { text: label }), note ? el('small', { text: note }) : null), row);
  }
  function showSettings() {
    CM.sheet('Settings', [
      choice('Timers', 'For the crosswords, Sleighdoku and Pudding Pips. Off means no clock and no best times.', 'timers', [[false, 'Off'], [true, 'On']]),
      choice('Season', 'Snow, or a proper hot one.', 'season', [['north', 'Winter'], ['south', 'Summer']]),
      choice('Look', null, 'look', [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']]),
      choice('Falling snow', 'On the front page, in winter.', 'snow', [[false, 'Off'], [true, 'On']]),
      choice('High contrast', 'Orange and blue in place of green and gold in Yuledle.', 'contrast', [[false, 'Off'], [true, 'On']]),
      el('p.muted', { text: STORAGE_OK ? 'Progress is saved in this browser, on this device. Safari may clear it if you stay away for a week, unless you play from your home screen.' : 'This browser is refusing to save anything, so progress will be lost when the page closes.' }),
      el('button.btn.ghost.danger', { text: 'Erase all progress', onclick: () => CM.confirm('Erase everything?', 'Every finished puzzle and every board in progress will be cleared. This can’t be undone.', 'Erase it', () => { CM.games.forEach(g => store.del('g:' + g.id)); store.del('lastGame'); hubY = 0; CM.closeSheets(); if (location.hash === '#/' || !location.hash) hub(); else location.hash = '#/'; CM.toast('Fresh snow'); }) })
    ]);
  }

  // ---------- Front page ----------
  const totalOf = def => typeof def.total === 'function' ? def.total() : def.total;
  const doneOf = def => def.doneCount ? def.doneCount(gameSave(def.id)) : Object.keys(gameSave(def.id).done).length;
  function countdown() {
    const now = new Date(), y = now.getFullYear(), day = new Date(y, now.getMonth(), now.getDate()), m = now.getMonth(), d = now.getDate();
    if (m === 11 && d === 21) return 'Gravy Day: 4 sleeps to go'; if (m === 11 && d === 25) return 'Merry Crimesmas!'; if (m === 11 && d === 26) return 'Happy Boxing Day';
    if (m === 11 && d === 31) return 'New Year’s Eve edition'; if (m === 11 && d > 26) return 'The bit where nobody knows what day it is'; if (m === 0 && d <= 5) return 'Day ' + (d + 7) + ' of Christmas'; if (m === 0 && d === 6) return 'Time to take the tree down';
    const n = Math.round((new Date(y, 11, 25) - day) / 864e5); return n === 1 ? 'One more sleep' : n + ' sleeps to go';
  }
  const BAUBLES = [[200, 52], [186, 68], [212, 74], [194, 88], [176, 96], [220, 98], [206, 108], [164, 122], [186, 118], [230, 124], [212, 130], [194, 136]];
  function scene() {
    const south = season() === 'south', played = CM.games.map(g => doneOf(g) > 0), all = played.every(Boolean);
    const balls = BAUBLES.map((b, i) => '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="5.200" fill="' + (played[i] ? CM.games[i].color : 'var(--tree-off)') + '"' + (played[i] ? ' stroke="#fff" stroke-width="1.300"' : ' stroke="#fff" stroke-opacity=".5" stroke-width="1"') + '/>').join('');
    const star = '<path transform="translate(188 17) scale(.38)" d="m32 5 8 17.600 19.200 2.200-14.200 13.100 3.900 18.900L32 47.300 15.100 56.800 19 37.900 4.800 24.800 24 22.600z" fill="' + (all ? '#e0a526' : 'var(--tree-off)') + '"/>';
    const tree = '<path d="M200 34 220 66h-9l17 24h-11l25 34h-14l12 18h-80l12-18h-14l25-34h-11l17-24h-9z" fill="var(--tree)"/><path d="M193 142h14v14h-14z" fill="#6d452b"/>';
    const north = '<circle cx="330" cy="38" r="15" fill="var(--moon)"/><path d="M-400 120q70-50 200-20t200 28q60-44 130-14t140-18 130 22q90 30 180-10t220 10v52H-400z" fill="var(--hill-1)"/><path d="M-400 136q90-20 200 2t200 8q80-26 170-6t230-10q110-24 200 0t200 2v40H-400z" fill="var(--hill-2)"/><g fill="var(--tree)" opacity=".5"><path d="m52 98 14 26H38zM84 108l11 20H73zM318 100l14 26h-28zM350 110l10 18h-20zM-70 98l15 28h-30zM-120 104l11 20h-22zM466 94l15 28h-30zM520 100l11 20h-22z"/></g>';
    const surf = '<circle cx="330" cy="40" r="20" fill="var(--sun)"/><path d="M-400 96h1200v44H-400z" fill="var(--sea)"/><path d="M-400 112q20-7 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0" stroke="#fff" stroke-width="2.500" fill="none" opacity=".6"/><path d="M-400 132q100 12 200 4t200 2q100-16 200-4t200-6q100-8 200 4t200-2v42H-400z" fill="var(--sand)"/><g transform="translate(66 92) rotate(12)"><path d="M0-34C9-20 9 24 0 44-9 24-9-20 0-34z" fill="#c4213a"/><path d="M0-34V44" stroke="#fff" stroke-width="2"/></g><g transform="translate(300 128)"><path d="M0 12 22-14" stroke="#7a5a35" stroke-width="3"/><path d="M-6-4C2-24 28-28 42-12z" fill="#fff"/><path d="M8-17-6-4l16-4zM24-20l-4 10 22-2C38-17 32-20 24-20z" fill="#1f8fa6"/></g>';
    return '<svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMax meet" role="img" aria-label="' + (all ? 'A fully decorated tree' : 'A tree with ' + played.filter(Boolean).length + ' of 12 baubles lit') + '">' + (south ? surf : north) + tree + balls + star + '</svg>';
  }
  // One tap on the front page swaps snow for sand. Same setting as the one in Settings.
  function seasonSwitch() {
    return el('div.seg.season', { role: 'group', 'aria-label': 'Winter or summer Christmas' }, [['north', 'Winter'], ['south', 'Summer']].map(o => el('button', { text: o[1], 'aria-pressed': String(season() === o[0]), onclick: () => { settings.season = o[0]; saveSettings(); hub(true); const b = main().querySelector('.season [aria-pressed=true]'); if (b) b.focus({ preventScroll: true }); } })));
  }
  let hubY = 0, hubDay = '';
  const newDay = () => { if (!document.hidden && document.body.dataset.view === 'hub' && hubDay !== new Date().toDateString()) hub(true); };
  document.addEventListener('visibilitychange', newDay); addEventListener('pageshow', newDay); setInterval(newDay, 30000);
  function hub(quiet) {
    if (!quiet) { ++routeToken; unmount(); } document.title = 'The NY Crimesmas'; document.body.dataset.view = 'hub';
    hubDay = new Date().toDateString(); const y = quiet ? scrollY : hubY, done = CM.games.reduce((n, g) => n + doneOf(g), 0), total = CM.games.reduce((n, g) => n + totalOf(g), 0);
    const last = store.get('lastGame', null), lastDef = last && CM.byId[last];
    const lit = CM.games.filter(g => doneOf(g) > 0).length;
    const date = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    main().innerHTML = '';
    main().append(el('div.hub', {},
      el('header.mast', {}, el('div.ears', {}, el('span', { text: '“All the puns that fit to print”' }), iconBtn(CMI.gear, 'Settings', showSettings)), el('h1', { text: 'The NY Crimesmas' }), el('div.dateline', {}, el('span', { text: date }), el('b', { text: countdown() }))),
      el('div.scene', {}, el('div.view', { html: scene() }), seasonSwitch()),
      el('div.lede', {}, el('div', {}, el('h2', { text: 'The twelve games of Crimesmas' }), el('p', { text: lit === 12 ? 'Every bauble lit. ' + done + ' of ' + total + ' puzzles finished.' : lit ? 'Finish a puzzle in each game to light the tree: ' + lit + ' of 12 so far, ' + done + ' of ' + total + ' puzzles done.' : total + ' puzzles, no adverts, no clock unless you want one. Finish one in each game to light the tree.' })),
        el('div.row-btns', {}, lastDef ? el('a.btn', { href: '#/' + lastDef.id, text: 'Back to ' + lastDef.name }) : null, el('button.btn.ghost', { onclick: surprise, text: 'Surprise me' }))),
      el('nav.shelf', { 'aria-label': 'Games' }, CM.games.map(g => { const n = doneOf(g), t = totalOf(g); return el('a.card', { href: '#/' + g.id, style: '--accent:' + g.color + ';--print:' + print(g), 'aria-label': g.name + ', ' + g.tag + ', ' + n + ' of ' + t + ' finished' }, el('div.art', { html: CMI.game(g.id) }, el('span.day', {}, el('b', { text: String(g.day) }))), el('div.txt', {}, el('h3', { text: g.name }), el('p', { text: g.tag }), el('div.prog', {}, el('i', { style: 'width:' + (t ? Math.min(100, Math.round(n / t * 100)) : 0) + '%' })), el('small', { text: n ? n + ' of ' + t : t + ' to unwrap' }))); })),
      el('footer.foot', { html: 'A homemade Christmas present. Not connected with The New York Times, who are much more serious about this sort of thing.' })));
    scrollTo(0, y);
    startSnow();
  }
  function surprise() { const g = CM.games[Math.floor(Math.random() * CM.games.length)]; go(g.id); }

  // ---------- Snow ----------
  let snowRaf = 0, snowCv = null;
  function stopSnow() { cancelAnimationFrame(snowRaf); snowRaf = 0; if (snowCv) { snowCv.remove(); snowCv = null; } }
  function startSnow() {
    stopSnow(); if (!settings.snow || season() === 'south' || CM.reduced()) return;
    const cv = snowCv = el('canvas.snow', { 'aria-hidden': 'true' }); document.body.append(cv); const c = cv.getContext('2d'); if (!c) return;
    let W, H; const size = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; }; size(); cv._size = size;
    const fl = Array.from({ length: Math.min(60, Math.round(innerWidth / 9)) }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.2, v: .00025 + Math.random() * .0005, p: Math.random() * 6 }));
    let t0 = 0; const frame = t => { const dt = Math.min(50, t - t0); t0 = t; c.clearRect(0, 0, W, H); c.fillStyle = document.documentElement.dataset.theme === 'dark' ? 'rgba(255,255,255,.55)' : 'rgba(150,185,198,.6)'; fl.forEach(f => { f.y += f.v * dt / 10; if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); } c.beginPath(); c.arc(f.x * W + Math.sin(t / 1400 + f.p) * 12, f.y * H, f.r, 0, 7); c.fill(); }); snowRaf = requestAnimationFrame(frame); };
    snowRaf = requestAnimationFrame(frame);
  }
  addEventListener('resize', () => { if (snowCv) snowCv._size(); if (current && current.game && current.game.onResize) current.game.onResize(); });

  // ---------- Routing ----------
  // Each game is one step in the browser's history however many levels you play, so Back always leads out of it.
  let shown = '';
  const name = h => { try { if (location.hash !== h) history.replaceState(null, '', h); } catch (_) {} shown = location.hash; };
  function go(id, lv) { const h = '#/' + id + (lv ? '/' + lv : ''); if (lv && current && current.def.id === id) name(h); if (location.hash === h) route(); else location.hash = h; }
  CM.go = go; CM.nextLevel = nextLevel;
  function route() {
    shown = location.hash;
    const m = location.hash.match(/^#\/([a-z]+)(?:\/([\w-]+))?$/), def = m && CM.byId[m[1]];
    if (def) { store.set('lastGame', def.id); openGame(def, m[2]); } else hub();
  }
  addEventListener('hashchange', () => {
    // Back with a panel open closes the panel and stays put.
    if (stack.length && location.hash !== shown) try { history.pushState(null, '', shown || location.pathname + location.search); stack[stack.length - 1].close(); return; } catch (_) {}
    route();
  });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  // ---------- Physical keyboard ----------
  // Enter works a button only if you got to it with Tab. After a click or some typing, Enter belongs to the game.
  let tabbed = false; addEventListener('pointerdown', () => { tabbed = false; }, true);
  addEventListener('keydown', e => {
    if (e.key === 'Tab' || (e.key === 'Escape' && !stack.length)) tabbed = true; else if (e.key.length === 1 && e.key !== ' ') tabbed = false;
    if (stack.length) {
      const top = stack[stack.length - 1]; if (e.key === 'Enter' && top.enter && document.activeElement === top.el) { e.preventDefault(); top.enter(); return; } if (e.key === 'Escape') { e.preventDefault(); top.close(); }
      if (e.key === 'Tab') { const f = [...top.el.querySelectorAll('button:not([disabled]),a[href],input')]; if (!f.length) return; const a = document.activeElement; if (e.shiftKey && (a === f[0] || a === top.el)) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (!current || !current.game || !current.game.onKey) return;
    let k = e.key; if (/^[a-z]$/i.test(k)) k = k.toUpperCase(); else if (k === 'Backspace' || k === 'Delete') k = 'BACK'; else if (k === 'Enter') { if (tabbed && document.activeElement && /^(BUTTON|A)$/.test(document.activeElement.tagName)) return; k = 'ENTER'; }
    if (current.game.onKey(k, e) !== false && (k === ' ' || k.slice(0, 5) === 'Arrow' || k === 'BACK' || k === 'ENTER' || k === 'Tab')) e.preventDefault();
  });

  CM.start = function () {
    applySettings(); CM.games.sort((a, b) => a.day - b.day); route();
    if (!STORAGE_OK) setTimeout(() => CM.toast('Heads up: this browser won’t save your progress', 5000), 600);
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
  };
})();
