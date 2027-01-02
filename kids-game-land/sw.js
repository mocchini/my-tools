importScripts('./stickers.js')
const prefix = 'kids-game-land-' + self.registration.scope + '-',
  version = prefix + '9'
const files = [
  './',
  './index.html',
  './stickers.js',
  './borders.js',
  './japan.svg',
  './plus.js',
  './plus.css',
  './fresh.js',
  './shapes.js',
  './planck.js',
  './tap.js',
  './more.js',
  './kit.js',
  './sport.js',
  './action.js',
  './puzzle.js',
  './stadium.js',
  './study.js',
  './parade.js',
  './fresh.css',
  ...decals,
  './styles.css',
  './art.js',
  './data.js',
  './games.js',
  './learn.js',
  './app.js',
  './pictures.js',
  './variety.js',
  './manifest.webmanifest',
  './favicon-16.png',
  './favicon-32.png',
  './favicon-48.png',
  './favicon.svg',
  './icon-maskable-512.png',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
]
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((cache) => cache.addAll(files.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  )
self.onactivate = (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k.startsWith(prefix) && k !== version).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  )
self.onfetch = (e) => {
  let u = new URL(e.request.url)
  if (
    e.request.method === 'GET' &&
    files.some((f) => new URL(f, self.registration.scope).pathname === u.pathname) &&
    u.origin === location.origin
  )
    e.respondWith(
      caches
        .open(version)
        .then((cache) => cache.match(e.request, { ignoreSearch: true }))
        .then((hit) => hit || fetch(e.request)),
    )
}
