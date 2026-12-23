/* Offline support. Always prefers the network, so a new version shows up on the next visit; falls back to the saved copy
   when there's no signal or the network takes longer than three seconds. */
const CACHE = 'crimesmas-1';
const FILES = ['./', 'css/style.css', 'icon.svg', 'manifest.webmanifest', 'apple-touch-icon.png', 'icon-192.png', 'fonts/pirata-one.woff2', 'fonts/libre-franklin.woff2', 'fonts/zilla-slab-700.woff2',
  'js/icons.js', 'js/core.js', ...'yuledle jumper snowed-logic snowed birds crossword pips bee tinsel sudoku boxing'.split(' ').map(g => 'js/games/' + g + '.js'),
  ...'index yuledle snood birds mini pips bee tinsel sudoku cryptic filler boxing'.split(' ').map(d => 'data/' + d + '.js')];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('crimesmas-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), key = e.request.mode === 'navigate' && /\/(index\.html)?$/.test(u.pathname) ? './' : e.request, saved = await cache.match(key, { ignoreSearch: true });
    const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) cache.put(key, r.clone()); return r; });
    if (!saved) return net;
    net.catch(() => {}); return Promise.race([net.then(r => r.ok ? r : saved, () => saved), new Promise(ok => setTimeout(() => ok(saved), 3000))]);
  })());
});
