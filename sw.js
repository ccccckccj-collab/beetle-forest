// 離線快取：有網路時拿最新版，沒網路時用存好的版本
const CACHE = 'beetle-forest-v63';
const FILES = ['./', 'index.html', 'engine.js', 'beetles.js', 'beetles2.js', 'beetles3.js', 'beetles4.js', 'beetles5.js', 'beetles6.js', 'beetles7.js', 'beetles8.js', 'beetles9.js', 'beetles10.js', 'beetles11.js', 'beetles12.js', 'specimen-data.js', 'specimen.js', 'world.js', 'data.js', 'music.js', 'sfx.js', 'i18n.js', 'lang-ui.js', 'lang-sp.js', 'net.js', 'game.js', 'pwa.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'favicon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n != CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method != 'GET') return;
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname); if (u.origin != location.origin && !font) return;
  const save = q => { if (q.ok || q.type == 'opaque') { const c = q.clone(); caches.open(CACHE).then(k => k.put(r, c)); } return q; };
  if (font) { e.respondWith(caches.match(r).then(m => m || fetch(r).then(save))); return; }
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(save).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('index.html'))));
});
