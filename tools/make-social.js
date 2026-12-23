/* Draws social.png, the picture that comes up when the link is sent in a message. Needs Playwright. Run: node tools/make-social.js */
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const COLORS = ['#c4213a', '#e0a526', '#2f6f9f', '#a83a6b', '#f3f7f8', '#e8902a', '#c4213a', '#17768a', '#e0a526', '#a83a6b', '#f3f7f8', '#2f6f9f'];
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(path.join(root, 'fonts', f)).toString('base64');
const page = `<!DOCTYPE html><meta charset="utf-8"><style>
@font-face{font-family:P;src:url(${font('pirata-one.woff2')})}@font-face{font-family:Z;font-weight:700;src:url(${font('zilla-slab-700.woff2')})}
body{margin:0;width:1200px;height:630px;background:#f3f7f8;color:#14231f;position:relative;overflow:hidden}
h1{font:400 172px/1 P;margin:0;text-align:center;padding-top:20px}p{font:700 34px/1 Z;margin:0 56px;text-align:center;border-top:2px solid;border-bottom:6px double;padding:13px 0 11px}
svg{position:absolute;left:0;bottom:0;display:block}</style>
<h1>The NY Crimesmas</h1><p>Twelve festive games to unwrap</p><svg id="s" width="1200" height="348" viewBox="0 0 1200 348"></svg>`;
const art = M => {
  const at = (n, x, y, k, r) => `<g transform="translate(${x} ${y}) rotate(${r || 0} ${32 * k} ${32 * k}) scale(${k})">${M[n]}</g>`, pine = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-60 26-22H15L36 10H-36L-15-22H-26z" fill="#1d6b4a" opacity=".55"/>`;
  const flakes = Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 97 + 31) % 560}" cy="${(i * 61 + 17) % 230}" r="${2.5 + i % 3 * 1.4}" fill="#fff"/>`).join('');
  const balls = [[600, 92], [570, 128], [626, 138], [592, 166], [552, 190], [646, 194], [610, 214], [528, 246], [580, 240], [668, 250], [628, 262], [594, 284]].map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="11.500" fill="${COLORS[i]}" stroke="#fff" stroke-width="3"/>`).join('');
  return `<path d="M0 0h600v348H0z" fill="#bcd9e6"/><path d="M600 0h600v348H600z" fill="#8edbe0"/>
  <circle cx="110" cy="70" r="36" fill="#f6e7bd"/><path d="M0 214q160-90 320-30t280 10v154H0z" fill="#dcebee"/>${pine(180, 226, 1)}${pine(250, 236, .75)}${pine(420, 220, .9)}${flakes}<path d="M0 278q160-44 330-14t270-10v94H0z" fill="#fff"/>
  <circle cx="1060" cy="74" r="44" fill="#f4b731"/><path d="M600 166h600v182H600z" fill="#2fa3b2"/><path d="M600 200q25-12 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0" stroke="#fff" stroke-width="5" fill="none" opacity=".6"/><path d="M600 262q160 26 310 4t290-4v86H600z" fill="#f3e2bd"/>
  ${at('snowman', 250, 170, 2.1)}${at('gift', 392, 236, 1.2, -6)}${at('surf', 786, 150, 2.3, -14)}${at('palm', 1004, 112, 2.8)}${at('prawn', 930, 250, 1.1, 8)}
  <path d="M584 296h32v36h-32z" fill="#6d452b"/><path d="M600 40 652 122h-24l44 64h-29l64 90h-36l32 32H497l32-32h-36l64-90h-29l44-64h-24z" fill="#1d6b4a"/>${balls}
  <g transform="translate(570 2) scale(.94)">${M.star}</g>`;
};
(async () => {
  global.window = {}; require(path.join(root, 'js/icons.js')); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(page); await p.evaluate(h => { document.getElementById('s').innerHTML = h; return document.fonts.ready; }, art(window.CMI.raw)); await p.screenshot({ path: path.join(root, 'social.png') }); await b.close(); console.log('social.png', Math.round(fs.statSync(path.join(root, 'social.png')).size / 1024) + ' KB');
})();
