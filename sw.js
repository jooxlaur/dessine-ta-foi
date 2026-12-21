/* Dessine ta foi — la copie hors ligne.
   À la première visite, on range les fichiers de l'outil sur l'appareil.
   Ensuite l'outil s'ouvre même sans Internet. Change le numéro de VERSION à chaque mise à jour. */
var VERSION = 'dtf-44';
var FILES = ['./', 'index.html', 'style.css', 'draw.js', 'cards.js', 'styles.js', 'app.js', 'manifest.webmanifest', 'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'fonts/nunito-latin.woff2', 'fonts/nunito-latin-ext.woff2', 'fonts/patrickhand-latin.woff2', 'fonts/patrickhand-latin-ext.woff2'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  /* On sert la copie tout de suite, et on la rafraîchit en arrière-plan quand il y a du réseau. */
  e.respondWith(caches.open(VERSION).then(function (cache) {
    return cache.match(e.request, { ignoreSearch: url.origin === location.origin }).then(function (hit) {
      var net = fetch(e.request).then(function (res) {
        if (res && (res.ok || res.type === 'opaque')) cache.put(e.request, res.clone());
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});
