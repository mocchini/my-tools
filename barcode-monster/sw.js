const CACHE = 'barcode-monster-v41';
const ASSETS = ['./', './index.html', './styles.css', './app.js', './monster-art.js', './monster-moves.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  const oldCaches = ['barcode-monster-v1', 'barcode-monster-v2', 'barcode-monster-v3', 'barcode-monster-v4', 'barcode-monster-v5', 'barcode-monster-v6', 'barcode-monster-v7', 'barcode-monster-v8', 'barcode-monster-v9', 'barcode-monster-v10', 'barcode-monster-v11', 'barcode-monster-v12', 'barcode-monster-v13', 'barcode-monster-v14', 'barcode-monster-v15', 'barcode-monster-v16', 'barcode-monster-v17', 'barcode-monster-v18', 'barcode-monster-v19', 'barcode-monster-v20', 'barcode-monster-v21', 'barcode-monster-v22', 'barcode-monster-v23', 'barcode-monster-v24', 'barcode-monster-v25', 'barcode-monster-v26', 'barcode-monster-v27', 'barcode-monster-v28', 'barcode-monster-v29', 'barcode-monster-v30', 'barcode-monster-v31', 'barcode-monster-v32', 'barcode-monster-v33', 'barcode-monster-v34', 'barcode-monster-v35', 'barcode-monster-v36', 'barcode-monster-v37', 'barcode-monster-v38', 'barcode-monster-v39', 'barcode-monster-v40'];
  e.waitUntil(Promise.all([...oldCaches.map(key => caches.delete(key)), self.clients.claim()]));
});
self.addEventListener('fetch', e => {
  e.respondWith(caches.open(CACHE).then(cache => cache.match(e.request)).then(r => r || fetch(e.request)));
});
