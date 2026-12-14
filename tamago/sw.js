const prefix = "my-tools-tamago-";
const version = prefix + "v11";
const files = ["./", "./index.html", "./styles.css", "./games.css", "./app.js", "./games.js", "./activities.js", "./growth.js", "./shop.js", "./daily.js", "./style-studio.js", "./manifest.webmanifest", "./icon.svg"];
self.addEventListener("install", e => e.waitUntil(
  caches.open(version).then(cache => cache.addAll(files)).then(() => self.skipWaiting())
));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(prefix) && k !== version)
    .map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(version).then(async cache => {
    const hit = await cache.match(e.request, {ignoreSearch:true});
    return hit || fetch(e.request);
  }));
});
