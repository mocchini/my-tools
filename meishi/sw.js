const PREFIX = "meishi-pwa-" + self.registration.scope + "-";
const CACHE = PREFIX + "v11";
const FILES = ["./index.html","./styles.css","./app.js","./manifest.webmanifest","./icon-192.png","./icon-512.png","./apple-touch-icon.png"];
const urls = new Set(FILES.map(path => new URL(path, self.registration.scope).href));
self.addEventListener("install", event => event.waitUntil(
  caches.open(CACHE).then(cache => cache.addAll(FILES.map(path => new Request(path, {cache:"reload"})))).then(() => self.skipWaiting())
));
self.addEventListener("activate", event => event.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(key => (key.startsWith(PREFIX) || key === "meishi-pwa-v1") && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())
));
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const root = new URL(self.registration.scope);
  const entry = req.mode === "navigate" && (url.pathname === root.pathname || url.pathname === root.pathname + "index.html");
  if (!entry && !urls.has(req.url)) return;
  event.respondWith(caches.open(CACHE).then(async cache => await cache.match(entry ? "./index.html" : req) || fetch(req)));
});
