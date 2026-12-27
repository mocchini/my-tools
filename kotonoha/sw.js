const PREFIX = 'kotonoha-pwa-', CACHE = PREFIX + 'v2'
const FILES = ['./', './index.html', './styles.css', './app.js', './audio.js', './battle.js', './data-cards.js', './data-enemies.js', './data-events.js', './data-relics.js', './data-story.js', './glyph.js', './heroes.js', './meta.js', './rng.js', './run.js', './scene.js', './sprites.js', './text.js', './mincho.woff2', './dot.woff2', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png']
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())))
// 同じ配信元のほかのアプリのキャッシュには触れない
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith(PREFIX) && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())))
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true })).then((hit) => hit || fetch(e.request)))
})
