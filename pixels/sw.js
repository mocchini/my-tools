const PREFIX = 'pixels-pwa-', CACHE = PREFIX + 'v1'
const FILES = ['./', './index.html', './styles.css', './app.js', './audio.js', './camera.js', './clock.js', './config.js', './economy.js', './game.js', './parts.js', './renderer.js', './rng.js', './sim.js', './storage.js', './terrain.js', './tree.js', './worker.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png']
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())))
// 同じ配信元のほかのアプリのキャッシュには触れない
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith(PREFIX) && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())))
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true })).then((hit) => hit || fetch(e.request)))
})
