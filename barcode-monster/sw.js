importScripts('./monster-art.js');

const CACHE = 'barcode-monster-v93';
const ASSETS = ['./', './index.html', './styles.css', './app.js', './monster-art.js', './monster-sprites.js', './sprite-assets.js', './monster-moves.js', './monster-guide.js', './achievements.js', './tournament.js', './manifest.webmanifest', './icon-192.png?v=2', './icon-512.png?v=2', './apple-touch-icon.png?v=2'];
const SPRITES = monsterSpecies.map(species => new URL(monsterAssetPath(species), self.location.href).href);
const spriteURLs = new Set(SPRITES);
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll([...ASSETS, ...SPRITES].map(path => new Request(path, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  const oldCaches = ['barcode-monster-v1', 'barcode-monster-v2', 'barcode-monster-v3', 'barcode-monster-v4', 'barcode-monster-v5', 'barcode-monster-v6', 'barcode-monster-v7', 'barcode-monster-v8', 'barcode-monster-v9', 'barcode-monster-v10', 'barcode-monster-v11', 'barcode-monster-v12', 'barcode-monster-v13', 'barcode-monster-v14', 'barcode-monster-v15', 'barcode-monster-v16', 'barcode-monster-v17', 'barcode-monster-v18', 'barcode-monster-v19', 'barcode-monster-v20', 'barcode-monster-v21', 'barcode-monster-v22', 'barcode-monster-v23', 'barcode-monster-v24', 'barcode-monster-v25', 'barcode-monster-v26', 'barcode-monster-v27', 'barcode-monster-v28', 'barcode-monster-v29', 'barcode-monster-v30', 'barcode-monster-v31', 'barcode-monster-v32', 'barcode-monster-v33', 'barcode-monster-v34', 'barcode-monster-v35', 'barcode-monster-v36', 'barcode-monster-v37', 'barcode-monster-v38', 'barcode-monster-v39', 'barcode-monster-v40', 'barcode-monster-v41', 'barcode-monster-v42', 'barcode-monster-v43', 'barcode-monster-v44', 'barcode-monster-v45', 'barcode-monster-v46', 'barcode-monster-v47', 'barcode-monster-v48', 'barcode-monster-v49', 'barcode-monster-v50', 'barcode-monster-v51', 'barcode-monster-v52', 'barcode-monster-v53', 'barcode-monster-v54', 'barcode-monster-v55', 'barcode-monster-v56', 'barcode-monster-v57', 'barcode-monster-v58', 'barcode-monster-v59', 'barcode-monster-v60', 'barcode-monster-v61', 'barcode-monster-v62', 'barcode-monster-v63', 'barcode-monster-v64', 'barcode-monster-v65', 'barcode-monster-v66', 'barcode-monster-v67', 'barcode-monster-v68', 'barcode-monster-v69', 'barcode-monster-v70', 'barcode-monster-v71', 'barcode-monster-v72', 'barcode-monster-v73', 'barcode-monster-v74', 'barcode-monster-v75', 'barcode-monster-v76', 'barcode-monster-v77', 'barcode-monster-v78', 'barcode-monster-v79', 'barcode-monster-v80', 'barcode-monster-v81', 'barcode-monster-v82', 'barcode-monster-v83'];
  e.waitUntil(Promise.all([...oldCaches, 'barcode-monster-v84', 'barcode-monster-v85', 'barcode-monster-v86', 'barcode-monster-v87', 'barcode-monster-v88', 'barcode-monster-v89', 'barcode-monster-v90', 'barcode-monster-v91', 'barcode-monster-v92']
    .map(key => caches.delete(key)).concat(self.clients.claim())));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (spriteURLs.has(e.request.url)) {
    e.respondWith(refreshSprite(e.request));
    return;
  }
  e.respondWith(caches.open(CACHE).then(cache => cache.match(e.request)).then(r => r || fetch(e.request)));
});

async function refreshSprite(request) {
  const cache = await caches.open(CACHE);
  const response = await fetch(request, {cache: 'no-cache'}).catch(() => null);
  if (response?.ok) {
    await cache.put(request, response.clone()).catch(error => console.warn('Could not cache sprite', request.url, error));
    return response;
  }
  return await cache.match(request) || response || Response.error();
}
