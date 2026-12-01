// Menyimpan berkas aplikasi agar bisa dibuka tanpa internet.
var CACHE = 'galeri-vertikal-v6';
var FILES = [
  './', './index.html', './manifest.webmanifest',
  './icon-180.png', './icon-192.png',
  './icon-512.png', './icon-maskable-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  // jaringan dulu supaya pembaruan langsung terpakai; cadangan dari cache saat offline
  e.respondWith(
    fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () {
      return caches.match(e.request).then(function (r) {
        if (r) return r;
        // halaman utama saja yang boleh dialihkan ke index.html; skrip/gambar yang gagal dibiarkan gagal
        if (e.request.mode === 'navigate') return caches.match('./index.html');
        return Response.error();
      });
    })
  );
});
