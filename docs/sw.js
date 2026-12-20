/* Service worker: aset statis cache-dulu + segarkan di latar. API GAS TIDAK PERNAH di-cache. */
const VERSI = 'apm-v1.0.0';
const ASET = ['./', './index.html', './css/app.css', './js/config.js', './js/ikon.js', './js/logika-harga.js', './js/core.js', './js/halaman-publik.js',
  './js/halaman-klien.js', './js/studio.js', './js/halaman-admin.js', './manifest.json', './assets/icon-192.png', './assets/icon-512.png',
  './assets/img/pos.webp', './assets/img/qr.webp', './assets/img/kurir.webp', './assets/img/booking.webp', './assets/img/toko.webp', './assets/img/devices.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSI).then(c => c.addAll(ASET)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSI).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname.includes('script.google') || u.hostname.includes('googleusercontent')) return;   // API: langsung jaringan
  if (e.request.mode === 'navigate') {   // navigasi: jaringan dulu, cadangan offline
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(VERSI).then(x => x.put('./index.html', c)); return r; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => {
    const jaringan = fetch(e.request).then(r => { if (r.ok && (u.origin === location.origin || u.hostname.includes('fonts.g'))) { const c = r.clone(); caches.open(VERSI).then(x => x.put(e.request, c)); } return r; }).catch(() => hit);
    return hit || jaringan;
  }));
});
