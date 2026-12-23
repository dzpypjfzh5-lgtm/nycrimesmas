/* Snowed In: aim, fire, match three. Drawing and input; the rules live in snowed-logic.js. */
(function () {
  'use strict';
  const { el } = CM, G = window.SnowedLogic, HT = 12.75, GOAL = 3000, south = () => CM.season() === 'south';
  // Two seasons, one set of rules. In summer the pile is the tide, seen from above, and it's coming up the beach.
  const SAY = {
    north: { name: 'Snowed In', tag: 'Aim the cannon, match three, dig out', ch: ['Front Garden', 'Santa’s Grotto', 'Frozen Pond', 'Blizzard Peak'], end: 'Endless Blizzard', last: 'No end in sight', meter: 'Snowfall', drop: 'The ceiling’s come down', fresh: 'A fresh layer of snow', bomb: 'snowball', won: 'Dug out', lost: 'Snowed in', em: '⛄', bad: '❄️', back: 'hold the snowfall back', goal: 'blizzard survived' },
    south: { name: 'Beached As', tag: 'Aim the cannon, match three, beat the tide', ch: ['Back Beach', 'Surf Club', 'Rock Pools', 'King Tide'], end: 'Endless Summer', last: 'No end in sight', meter: 'Tide', drop: 'The tide’s come in', fresh: 'Another wave rolls in', bomb: 'water bomb', won: 'High and dry', lost: 'Washed out', em: '🏖️', bad: '🌊', back: 'hold the tide back', goal: 'summer survived' }
  };
  const BEACH = 'First Dip|Party Lights|Icy Poles|Between the Flags|Deckchairs|Norfolk Pine|Two Seagulls|Wet Socks|Sand Dune|Beach Ball|Daisy Chain|Full Car Park|Sausage Sizzle|Shark Alarm|Kangaroo Crossing|Esky Stack|Bathing Box|Lifeguard Shift Change|Pool Ring|Queue for Chips|Star Over the Shed|Burnt Snags|Iced Coffee|Christmas Eve Rush|Hot Sand|Penguin Parade|Under the Hotplate|Lap of the Lagoon|Sandman|Black Rocks|Leaky Hose|Beach Tent|Shiver Me Timbers|Skippy’s Shortcut|Hole in One|Deep End|Full Campsite|Octopus Pier|Dumper|Coal in Every Esky|Southern Lights|Yowie|Rip Current|Tinnie Wreck|Eight Arms Each|Sunscreen in the Eyes|High Tide|The Big One'.split('|');
  const say = () => SAY[south() ? 'south' : 'north'], lists = {};
  const levels = () => { const k = south() ? 'south' : 'north', t = SAY[k]; return lists[k] || (lists[k] = CM_DATA.snood.map((l, i) => ({ id: l.id, n: i + 1, name: south() ? BEACH[i] : l.name, sub: l.p[0] + ' shots for three stars', group: t.ch[l.ch], l })).concat({ id: 'blizzard', n: 49, name: t.end, sub: 'Aim for ' + GOAL.toLocaleString() + ' points', group: t.last, l: { m: 7, b: 1, endless: true } })); };
  const eyes = (x1, x2, y, r) => '<circle cx="' + x1 + '" cy="' + y + '" r="' + (r || 3) + '" fill="#1b1512"/><circle cx="' + x2 + '" cy="' + y + '" r="' + (r || 3) + '" fill="#1b1512"/>';
  const ART = {
    a: '<circle cx="32" cy="33" r="29" fill="#d62f45"/><path d="M11 34h42c1 17-9 28-21 28S10 51 11 34z" fill="#fff"/><path d="M15 29h34v7c0 6-5 9-8 7-4-2-14-2-18 0-3 2-8-1-8-7z" fill="#f6c9a0"/><rect x="8" y="20" width="48" height="10" rx="5" fill="#fff"/><circle cx="52" cy="8" r="7" fill="#fff"/><path d="M12 20C16 6 34 1 50 7L46 20z" fill="#b91f35"/><circle cx="32" cy="39" r="3.500" fill="#e2836b"/>' + eyes(24, 40, 35),
    b: '<path d="M2 26 18 32v14C8 45 3 37 2 26zM62 26 46 32v14c10-1 15-9 16-20z" fill="#eab688"/><circle cx="32" cy="38" r="22" fill="#f6c9a0"/><path d="M8 28C14 6 34-2 52 6l4 22z" fill="#2f9a5f"/><rect x="7" y="23" width="50" height="9" rx="4.500" fill="#f2c23f"/><circle cx="53" cy="8" r="6" fill="#d62f45"/><path d="M24 50q8 6 16 0" stroke="#1b1512" stroke-width="3" fill="none" stroke-linecap="round"/>' + eyes(24, 40, 41),
    c: '<circle cx="32" cy="32" r="30" fill="#2f7fd0"/><path d="M32 22c6-8 21-5 21 10 0 14-9 25-21 25S11 46 11 32c0-15 15-18 21-10z" fill="#fff"/><path d="M24 36h16l-8 10z" fill="#f59a1b"/>' + eyes(23, 41, 30, 3.600),
    d: '<path d="m32 1 9 18 20 3-14.500 14L50 57 32 47.500 14 57l3.500-21L3 22l20-3z" fill="#f7c62f" stroke="#f7c62f" stroke-width="5" stroke-linejoin="round"/><path d="M25 38q7 6 14 0" stroke="#7a4d00" stroke-width="3" fill="none" stroke-linecap="round"/>' + eyes(25, 39, 29),
    e: '<path d="M20 20C10 18 6 10 8 2M11 13 2 10M44 20c10-2 14-10 12-18M53 13l9-3" stroke="#e8c999" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M14 26 4 24c0 8 5 11 10 11zM50 26l10-2c0 8-5 11-10 11z" fill="#8a5429"/><ellipse cx="32" cy="38" rx="20" ry="24" fill="#a9683a"/><ellipse cx="32" cy="49" rx="13" ry="11" fill="#e3bb8c"/><circle cx="32" cy="45" r="6.500" fill="#e3263d"/>' + eyes(23, 41, 32),
    f: '<path d="M32 2C15 2 6 15 6 32v28l9-6 8 7 9-7 9 7 8-7 9 6V32C58 15 49 2 32 2z" fill="#a35fd0"/><ellipse cx="22" cy="28" rx="6" ry="8" fill="#23102f"/><ellipse cx="42" cy="28" rx="6" ry="8" fill="#23102f"/><ellipse cx="32" cy="44" rx="5" ry="6" fill="#23102f"/><circle cx="24" cy="26" r="2" fill="#fff"/><circle cx="44" cy="26" r="2" fill="#fff"/>',
    g: '<circle cx="32" cy="32" r="30" fill="#f3f8fa"/><path d="M5 44c14 8 40 8 54 0l-3 7c-12 8-36 8-48 0z" fill="#1fa3a0"/><path d="M30 30l24 5-23 5z" fill="#f0801f"/><g fill="#22303a">' + '<circle cx="21" cy="24" r="4"/><circle cx="41" cy="24" r="4"/></g>',
    k: '<path d="M14 9 32 4l17 7 11 17-5 22-19 11-22-6L4 36z" fill="#3a434c"/><path d="M14 9 32 4l4 17-20 8zM60 28 44 32l11 18zM4 36l12-7 6 26z" fill="#566570"/><path d="M18 28l10 5M46 28l-10 5" stroke="#f5b32a" stroke-width="4" stroke-linecap="round"/><path d="M23 48q9-7 18 0" stroke="#f5b32a" stroke-width="3" fill="none" stroke-linecap="round"/>',
    '*': '<circle cx="32" cy="32" r="29" fill="#e8f7fd"/><circle cx="32" cy="32" r="29" fill="none" stroke="#6cc5e8" stroke-width="5"/><path d="M32 14v36M16.500 23l31 18M47.500 23l-31 18" stroke="#6cc5e8" stroke-width="4" stroke-linecap="round"/>'
  };
  // The summer cast. Each keeps the colour of the winter character it stands in for.
  const SUMMER = {
    a: ART.a.replace(eyes(24, 40, 35), '<path d="M13 31h18v5c0 5-3 8-8 8s-9-3-9-8zM33 31h18l-1 5c0 5-4 8-9 8s-8-3-8-8z" fill="#14231f"/><path d="M30 33h4" stroke="#14231f" stroke-width="3"/><path d="M18 34l5 6M38 34l5 6" stroke="#fff" stroke-width="2" opacity=".6"/>'),
    b: '<circle cx="32" cy="29" r="28" fill="#1f7a48"/><path d="M32 3 45 11v13L32 32 19 24V11zM7 18l12 6v14L6 40M57 18l-12 6v14l13 2" fill="none" stroke="#7fd09a" stroke-width="3" stroke-linejoin="round"/><ellipse cx="32" cy="45" rx="18" ry="16" fill="#8fd67f"/><path d="M24 52q8 6 16 0" stroke="#14231f" stroke-width="3" fill="none" stroke-linecap="round"/>' + eyes(24, 40, 42, 3.600),
    c: '<circle cx="32" cy="32" r="30" fill="#2f63d6"/><path d="M32 24c6-8 21-5 21 9 0 14-9 25-21 25S11 47 11 33c0-14 15-17 21-9z" fill="#fff"/><path d="M24 42h16l-8 10z" fill="#f59a1b"/><rect x="9" y="19" width="46" height="20" rx="9" fill="#bfe9f5" stroke="#14231f" stroke-width="4"/>' + eyes(23, 41, 29, 3.600),
    d: '<path d="M32 3c5 0 6 14 10 17s17-1 19 4-10 11-11 16 7 16 3 19-14-6-21-6-17 9-21 6 4-14 3-19S1 29 3 24s15-1 19-4S27 3 32 3z" fill="#f7c62f" stroke="#d98f12" stroke-width="2.500"/><g fill="#d98f12"><circle cx="32" cy="12" r="2"/><circle cx="12" cy="26" r="2"/><circle cx="52" cy="26" r="2"/><circle cx="19" cy="52" r="2"/><circle cx="45" cy="52" r="2"/></g><path d="M26 41q6 5 12 0" stroke="#5a3a08" stroke-width="3" fill="none" stroke-linecap="round"/>' + eyes(25, 39, 33),
    e: '<path d="M20 26C10 20 8 8 14 2c8 3 12 12 12 22zM44 26c10-6 12-18 6-24-8 3-12 12-12 22z" fill="#a9683a"/><path d="M20 21c-4-4-5-9-4-13 4 3 6 8 6 13zM44 21c4-4 5-9 4-13-4 3-6 8-6 13z" fill="#f0c4a0"/><ellipse cx="32" cy="38" rx="21" ry="23" fill="#a9683a"/><ellipse cx="32" cy="50" rx="12" ry="11" fill="#e3bb8c"/><path d="M26 44h12l-6 6z" fill="#2a1810"/><path d="M27 55q5 3 10 0" stroke="#2a1810" stroke-width="2.500" fill="none" stroke-linecap="round"/>' + eyes(22, 42, 34),
    f: '<path d="M32 2C17 2 9 12 9 25c0 7 3 10 1 15-2 6-7 5-7 10 0 6 9 7 13 1 0 6 1 10 6 10s5-5 5-9c1 5 1 10 5 10s4-5 5-10c0 4 0 9 5 9s6-4 6-10c4 6 13 5 13-1 0-5-5-4-7-10-2-5 1-8 1-15C55 12 47 2 32 2z" fill="#a35fd0"/><g fill="#d9b5ee"><circle cx="18" cy="51" r="2"/><circle cx="46" cy="51" r="2"/><circle cx="32" cy="53" r="2"/></g><path d="M26 37q6 5 12 0" stroke="#23102f" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="23" cy="26" r="6.500" fill="#fff"/><circle cx="41" cy="26" r="6.500" fill="#fff"/>' + eyes(24, 40, 27, 3.400),
    g: '<path d="M30 20C16 14 14 6 17 1c5 1 8 3 10 6 0-4 2-6 5-7 2 3 3 5 3 8 3-3 6-4 10-4 0 7-4 13-11 17z" fill="#f2c21c"/><ellipse cx="32" cy="38" rx="26" ry="25" fill="#fbfcfd" stroke="#b7c6cf" stroke-width="2"/><path d="M23 36c3-5 15-5 18 0 1 9-4 17-9 17s-10-8-9-17z" fill="#4a5560"/><path d="M27 44q5 4 10 0" stroke="#fff" stroke-width="2" fill="none"/>' + eyes(16, 48, 34, 3.800),
    k: ART.k,
    '*': '<path d="M27 5h10l-2 7h-6z" fill="#b01f5e"/><path d="M32 10c17 0 25 11 25 24 0 15-11 27-25 27S7 49 7 34c0-13 8-24 25-24z" fill="#ee3f86"/><path d="M17 33c0-8 4-13 10-15" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/><path d="M32 47c-4 0-7-3-7-6 0-4 4-6 7-12 3 6 7 8 7 12 0 3-3 6-7 6z" fill="#fff" opacity=".9"/>'
  };
  const art = () => south() ? SUMMER : ART, icon = k => '<svg viewBox="0 0 64 64" width="30" height="30" style="flex:none" aria-hidden="true">' + art()[k] + '</svg>';
  const pics = {}, imgs = () => { const n = south() ? 's' : 'n'; if (!pics[n]) { pics[n] = {}; Object.keys(art()).forEach(k => { const im = new Image(); im.src = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 64 64">' + art()[k] + '</svg>'); pics[n][k] = im; }); } return pics[n]; };
  const starsFor = (l, n) => !l.p || !n ? 0 : n <= l.p[0] ? 3 : n <= l.p[1] ? 2 : 1;

  CM.register({
    id: 'snowed', day: 3, get name() { return say().name; }, nyt: 'Snood (the 1996 one, not The Times)', reason: 'of a kind', get tag() { return say().tag; }, stars: (d, l) => starsFor(l.l, d.n), color: '#24507a', print: ['flake', 'wave'], unit: 'Level', files: ['data/snood.js'], total: CM_DATA.counts.snood + 1, levels,
    get help() {
      const t = say(), s = south();
      return '<p>' + (s ? 'The tide’s coming in and everyone’s in it. Fire characters up into the pack.' : 'Fire characters up into the pile.') + ' Three or more alike, touching, disappear, and anything left hanging ' + (s ? 'washes away' : 'falls') + '. Clear the lot to ' + (s ? 'stay dry' : 'dig yourself out') + '.</p><ul><li>Drag to aim, let go to fire. Shots bounce off the sides. To cancel, drag back down below the cannon.</li><li>Tap the <b>next</b> character to swap it with the one in the cannon.</li><li>There’s no clock. Instead, every shot fills the <b>' + (s ? 'tide' : 'snowfall') + ' meter</b> by one notch, and every character left hanging empties one. When it’s full, everything comes down a layer. From half-way through the second chapter it brings a <b>fresh row</b> with it.</li><li>If the pile reaches the dotted line, you’re ' + (s ? 'washed out' : 'snowed in') + '.</li><li>Finish in fewer shots for up to three stars.</li></ul><p style="display:flex;gap:.6rem;align-items:center">' + icon('*') + '<span>A <b>' + t.bomb + '</b> knocks out everything it touches. You start with one to three, and dropping ten characters at once earns another.</span></p><p style="display:flex;gap:.6rem;align-items:center">' + icon('k') + '<span><b>Coal</b>' + (s ? ', fresh off the barbecue,' : '') + ' matches nothing. Drop it by clearing whatever’s holding it up, or hit it with a ' + t.bomb + '.</span></p><p>On a keyboard: left and right to aim, space to fire, S to swap, B for a ' + t.bomb + '.</p>';
    },
    mount(ctx) {
      const L = ctx.level.l, best = ctx.done || {}; const sound = s => s && Array.isArray(s.rows) && s.rows.every(r => /^[a-gk.]*$/.test(r)) && /^[a-g*]{2}$/.test('' + s.now + s.next) && /^[a-g]*$/.test(s.fresh || ''); let S = sound(ctx.saved) ? ctx.saved : G.begin(L), ang = 0, aiming = false, fly = null, bits = [], slide = 0, load = '', raf = 0, t0 = 0, dead = false, u = 30, dpr = 1, sprites = {}, waitingEnd = false;
      const hud = el('div.sn-hud'), cv = el('canvas.sn-cv', { role: 'img', 'aria-label': 'Playing field' }), box = el('div.stage.sn-stage', {}, cv), c = cv.getContext('2d');
      ctx.root.append(hud, box); ctx.tools([{ icon: CMI.restart, label: 'Start this level again', fn: () => { if (!S.shots) return; if (S.over) return ctx.restart(); CM.confirm('Start again?', 'The pile goes back to how it was.', 'Start again', ctx.restart); } }]);
      function size() { const r = box.getBoundingClientRect(); u = Math.max(18, Math.min((r.width - 4) / 9, r.height / HT, 52)); dpr = Math.min(3, window.devicePixelRatio || 1); cv.width = Math.round(u * 9 * dpr); cv.height = Math.round(u * HT * dpr); cv.style.width = u * 9 + 'px'; cv.style.height = u * HT + 'px'; sprites = {}; paint(); }
      function sprite(k) { if (sprites[k]) return sprites[k]; const im = imgs()[k]; if (!im.complete || !im.naturalWidth) { im.addEventListener('load', () => { if (!dead) paint(); }, { once: true }); return null; } const s = document.createElement('canvas'), n = Math.ceil(u * dpr * 1.02); s.width = s.height = n; s.getContext('2d').drawImage(im, 0, 0, n, n); return sprites[k] = s; }
      const FALL = { a: '#d62f45', b: '#2f9a5f', c: '#2f7fd0', d: '#f7c62f', e: '#a9683a', f: '#a35fd0', g: '#f3f8fa', k: '#3a434c', '*': '#e8f7fd' };
      function piece(k, x, y, s, a) { s = s || 1; const im = sprite(k), d = u * .97 * s; c.globalAlpha = a == null ? 1 : a; if (im) c.drawImage(im, x * u - d / 2, y * u - d / 2, d, d); else { c.fillStyle = FALL[k]; c.beginPath(); c.arc(x * u, y * u, d / 2, 0, 7); c.fill(); } c.globalAlpha = 1; }
      function paint() {
        c.setTransform(dpr, 0, 0, dpr, 0, 0); const w = 9 * u, h = HT * u, B = south(), ly = (G.LIMIT * G.RH + .3) * u, sky = c.createLinearGradient(0, 0, 0, h); (B ? [[0, '#0d5f7c'], [.45, '#1b8ea3'], [.8, '#56bfc4']] : [[0, '#17384a'], [1, '#0c1d27']]).forEach(p => sky.addColorStop(p[0], p[1])); c.fillStyle = sky; c.fillRect(0, 0, w, h);
        if (B) shore(w, h, ly); else { c.fillStyle = 'rgba(255,255,255,.05)'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * .82); c.quadraticCurveTo(w * .3, h * .7, w * .55, h * .83); c.quadraticCurveTo(w * .8, h * .92, w, h * .78); c.lineTo(w, h); c.fill(); }
        const dy = slide * G.RH; if (S.drop) { const y = (S.drop * G.RH - dy) * u; c.fillStyle = B ? '#f4fbfb' : '#e9f3f6'; c.fillRect(0, 0, w, Math.max(0, y - u * .12)); c.beginPath(); for (let i = 0; i < 9; i++) c.arc((i + .5) * u, y - u * .16, u * .3, 0, Math.PI); c.fill(); }
        G.each(S, (r, q, v) => { const p = G.pos(S, r, q); piece(v, p.x, p.y - dy); });
        c.strokeStyle = B ? '#b3202f' : 'rgba(232,85,107,.85)'; c.lineWidth = 2; c.setLineDash([3, 7]); c.beginPath(); c.moveTo(0, ly); c.lineTo(w, ly); c.stroke(); c.setLineDash([]);
        const M = G.SHOOT, kind = load || S.now;
        if (!S.over) {
          if (aiming || keyAim) { const t = G.trace(S, ang).path; let left = 13, off = .75; c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 1; i < Math.min(t.length, 4) && left > 0; i++) { const a = t[i - 1], b = t[i], len = Math.hypot(b.x - a.x, b.y - a.y); for (; off < len && left > 0; off += .42, left -= .42) { c.globalAlpha = Math.min(.85, left / 7); c.beginPath(); c.arc((a.x + (b.x - a.x) * off / len) * u, (a.y + (b.y - a.y) * off / len) * u, u * .06, 0, 7); c.fill(); } off -= len; } c.globalAlpha = 1; }
          c.save(); c.translate(M.x * u, M.y * u); c.rotate(ang); const q = (x, y) => [x * u, y * u], poly = (col, pts) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...q(...p)) : c.moveTo(...q(...p))); c.fill(); };
          // A Christmas cracker, loaded at the frilly end.
          poly('#8f1826', [[-.5, .72], [-.74, 1.2], [-.4, 1.08], [0, 1.24], [.4, 1.08], [.74, 1.2], [.5, .72]]); poly('#c4213a', [[-.6, .72], [-.6, -.3], [.6, -.3], [.6, .72]]); poly('#edbb4d', [[-.62, .72], [-.62, .54], [.62, .54], [.62, .72]]); poly('#edbb4d', [[-.62, .1], [-.62, -.08], [.62, -.08], [.62, .1]]); poly('#8f1826', [[-.58, -.3], [-.82, -.86], [-.55, -.7], [-.28, -.92], [0, -.72], [.28, -.92], [.55, -.7], [.82, -.86], [.58, -.3]]);
          c.restore();
          if (!fly) piece(kind, M.x + Math.sin(ang) * .12, M.y - Math.cos(ang) * .12);
          c.font = '600 ' + Math.max(10, u * .3) + 'px "Libre Franklin",sans-serif'; c.textAlign = 'center'; c.fillStyle = B ? '#4a3310' : 'rgba(255,255,255,.75)';
          piece(load ? S.now : S.next, 1.35, M.y - .12, .8); c.fillText('next', 1.35 * u, (M.y + .68) * u);
          piece(load ? S.next : '*', 7.65, M.y - .12, .8, S.balls || load ? 1 : .25); if (!load) c.fillText(S.balls ? '×' + S.balls : 'none', 7.65 * u, (M.y + .68) * u); else c.fillText('put back', 7.65 * u, (M.y + .68) * u);
        }
        bits.forEach(b => piece(b.k, b.x, b.y, b.s, b.a)); if (fly) piece(fly.kind, fly.x, fly.y);
      }
      function shore(w, h, ly) {
        c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = u * .07; for (let i = 0; i < 9; i++) { const y = (1 + i * 1.05) * u, x = ((i * 2.7) % 6 + .4) * u; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + u * .5, y - u * .28, x + u, y); c.quadraticCurveTo(x + u * 1.5, y + u * .28, x + u * 2, y); c.stroke(); }
        const edge = (dy, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); c.lineTo(0, ly + dy); for (let i = 0; i < 6; i++) c.quadraticCurveTo((i + .5) * w / 6, ly + dy + (i % 2 ? .3 : -.22) * u, (i + 1) * w / 6, ly + dy); c.lineTo(w, h); c.fill(); };
        edge(-.42 * u, 'rgba(255,255,255,.75)'); edge(-.22 * u, '#d9b978'); edge(.02 * u, '#f0d8a2');
      }
      // Shots so far against the number that still earns the stars shown.
      function goalLine() { const n = Math.max(1, starsFor(L, S.shots || 1)), cap = n > 1 ? L.p[3 - n] : 0; return '<span class="sn-goal" aria-label="' + S.shots + ' shots fired. ' + (cap ? 'Clear it within ' + cap + ' for ' + n + ' stars.' : 'One star for clearing it.') + '"><b>' + S.shots + '</b> ' + (cap ? 'of ' + cap + '<span class="sn-for"> for</span>' : S.shots === 1 ? 'shot' : 'shots') + CM.stars(n) + '</span>'; }
      function head() {
        const n = G.count(S), notches = Array.from({ length: S.max }, (_, i) => '<i class="' + (i < S.meter ? 'on' : '') + '"></i>').join('');
        hud.innerHTML = '<div class="sn-meter' + (S.meter >= S.max - 2 ? ' hot' : '') + '" role="img" aria-label="' + say().meter + ' meter ' + S.meter + ' of ' + S.max + '"><small>' + say().meter + '</small><span>' + notches + '</span></div><div class="sn-nums">' + (S.endless ? '<span><b>' + S.score.toLocaleString() + '</b> points</span>' : goalLine() + '<span><b>' + n + '</b> left</span>') + '</div>';
      }
      let keyAim = false;
      const kick = () => { if (!raf && !dead) { t0 = performance.now(); raf = requestAnimationFrame(frame); } };
      function frame(t) {
        raf = 0; if (dead) return; const dt = Math.min(.04, (t - t0) / 1000); t0 = t;
        if (fly) { let go = 27 * dt; while (go > 0 && fly) { const b = fly.path[fly.i], dx = b.x - fly.x, dy = b.y - fly.y, d = Math.hypot(dx, dy); if (d <= go) { fly.x = b.x; fly.y = b.y; go -= d; if (++fly.i >= fly.path.length) arrive(); } else { fly.x += dx / d * go; fly.y += dy / d * go; go = 0; } } }
        if (slide > 0) slide = Math.max(0, slide - dt * 5);
        bits.forEach(b => { b.t += dt; if (b.t < 0) return; if (b.fall) { b.vy += 34 * dt; b.y += b.vy * dt; b.x += b.vx * dt; } else { b.s = 1 + b.t * 2; b.a = Math.max(0, 1 - b.t * 5); } }); bits = bits.filter(b => b.fall ? b.y < HT + 1 : b.t < .2);
        paint(); if (fly || bits.length || slide > 0) raf = requestAnimationFrame(frame); else if (waitingEnd) { waitingEnd = false; end(); }
      }
      function fire() {
        if (fly || S.over || slide > 0) return; const kind = load || S.now, tr = G.trace(S, ang); if (!tr.cell) return; keyAim = false;
        fly = { path: tr.path, i: 1, x: tr.path[0].x, y: tr.path[0].y, kind, cell: tr.cell }; if (load) { S.balls--; load = ''; } else { S.now = S.next; S.next = G.draw(S); } kick();
      }
      function arrive() {
        const f = fly, before = S.score, gone = !!(ctx.done || CM.gameSave('snowed').done[ctx.level.id]); fly = null; const o = G.land(S, f.cell, f.kind); G.refresh(S);
        if (!CM.reduced()) { const o0 = G.pos({ par: S.par, drop: 0 }, 0, 0); o.hit.forEach((p, i) => bits.push({ k: p.k, x: p.at.x, y: p.at.y, s: 1, a: 1, t: -i * .025 })); o.fall.forEach(p => bits.push({ k: p.k, x: p.at.x, y: p.at.y, s: 1, a: 1, t: 0, fall: true, vx: (Math.random() - .5) * 3, vy: -3 - Math.random() * 3 })); void o0; }
        if (o.lowered) { slide = 1; if (o.over !== 'lost') CM.toast(S.endless || S.fresh ? say().fresh : say().drop); }
        if (o.fall.length >= 10) { S.balls++; CM.toast(o.fall.length + ' down in one go. Have a ' + say().bomb); }
        if (S.endless && before < GOAL && S.score >= GOAL && !gone) { CM.putSave('snowed', s => { s.done[ctx.level.id] = { s: S.score, at: Date.now() }; }); CM.toast(GOAL.toLocaleString() + ' points: ' + say().goal + '. Keep going', 2600); }
        ctx.save(S); head(); if (S.over) { waitingEnd = true; if (S.endless) ctx.stats(s => { s.best = Math.max(s.best || 0, S.score); }); else credit(); }
      }
      // Counted as soon as the last piece lands, in case the player leaves before the result appears.
      function credit() { if (S.over === 'won') ctx.credit({ n: Math.min(best.n || 1e9, S.shots) }); }
      function end() {
        const won = S.over === 'won', t = say();
        if (S.endless) { const st = ctx.stats(s => { s.best = Math.max(s.best || 0, S.score); }); return ctx.finish({ won: S.score >= GOAL, title: t.lost, record: { s: st.best }, body: el('div', {}, el('p.big', { text: S.score.toLocaleString() + ' points' }), el('p.muted', { text: 'Best: ' + st.best.toLocaleString() + '. ' + S.shots + ' shots fired.' })), share: t.name + ': ' + t.end + '\n' + t.bad + ' ' + S.score.toLocaleString() + ' points in ' + S.shots + ' shots', retry: 'Again', delay: 200 }); }
        const b = won ? Math.min(best.n || 1e9, S.shots) : best.n, n = won ? starsFor(L, S.shots) : 0, lv = levels().find(l => l.id === ctx.level.id);
        const note = !won ? 'Drop bigger clumps to ' + t.back + ', and save a ' + t.bomb + ' for the tight spots.' : (n < 3 ? (n < 2 ? 'Two stars for ' + L.p[1] + ', three for ' : 'Three stars for ') + L.p[0] + '. ' : '') + (b < S.shots ? 'Your best is ' + b + '.' : best.n && b < best.n ? 'A new best.' : '');
        ctx.finish({ won, stars: n, record: { n: b }, title: won ? t.won : t.lost, body: el('div', {}, el('p.big', { text: won ? 'Cleared in ' + S.shots + ' shots' : G.count(S) + ' still up there' }), note ? el('p.muted', { text: note }) : null), share: t.name + ': ' + lv.name + '\n' + (won ? t.em + ' ' + '⭐'.repeat(n) + ' ' + S.shots + ' shots' : t.bad + ' ' + t.lost), retry: won ? (n < 3 ? 'Try again' : null) : 'Try again', next: won ? 'Next level' : 'Skip it', delay: 250 });
      }
      const xy = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / u, y: (e.clientY - r.top) / u }; };
      const aim = p => { const dx = p.x - G.SHOOT.x, dy = G.SHOOT.y - p.y; ang = Math.max(-G.MAXA, Math.min(G.MAXA, Math.atan2(dx, Math.max(.05, dy)))); };
      function swap() { if (fly || S.over) return; if (load) { load = ''; } else { const n = S.now; S.now = S.next; S.next = n; ctx.save(S); } paint(); }
      function ball() { if (fly || S.over) return; if (load) load = ''; else if (S.balls) load = '*'; else CM.toast('No ' + say().bomb + 's left'); paint(); }
      cv.addEventListener('pointerdown', e => { if (S.over || e.button) return; e.preventDefault(); const p = xy(e); if (p.y > G.SHOOT.y - .85) { if (p.x < 2.7) return swap(); if (p.x > 6.3) return ball(); } if (fly) return; try { cv.setPointerCapture(e.pointerId); } catch (_) {} aiming = true; aim(p); paint(); });
      cv.addEventListener('pointermove', e => { if (!aiming) return; const p = xy(e); aim(p); cv._ok = p.y < G.SHOOT.y - .5; paint(); });
      cv.addEventListener('pointerup', e => { if (!aiming) return; aiming = false; const p = xy(e); if (p.y < G.SHOOT.y - .5) { aim(p); fire(); } paint(); });
      cv.addEventListener('pointercancel', () => { aiming = false; paint(); });
      const ro = window.ResizeObserver ? new ResizeObserver(() => size()) : null; if (ro) ro.observe(box); size(); head(); if (!S.endless && !ctx.done) credit(); if (S.over) ctx.doneBar(null, { next: 'Next level' });
      return { onResize: size, onTheme() { sprites = {}; paint(); head(); }, destroy() { dead = true; cancelAnimationFrame(raf); if (ro) ro.disconnect(); },
        onKey(k) { if (k === 'ArrowLeft' || k === 'ArrowRight') { ang = Math.max(-G.MAXA, Math.min(G.MAXA, ang + (k === 'ArrowLeft' ? -.045 : .045))); keyAim = true; paint(); } else if (k === ' ' || k === 'ArrowUp' || k === 'ENTER') fire(); else if (k === 'S') swap(); else if (k === 'B') ball(); else return false; } };
    }
  });
})();
