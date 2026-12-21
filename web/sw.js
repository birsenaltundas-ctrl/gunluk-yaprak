const CACHE = 'yaprak-1';
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', 'app.js', 'manifest.webmanifest', 'icon-192.png'])));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
// Önce internet, bağlantı yoksa son kaydedilen sürüm.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then((x) => x.put(e.request, c))); }
    return r;
  }).catch(async () => (await caches.match(e.request)) || Response.error()));
});
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data.json(); } catch { /* boş bildirim */ }
  e.waitUntil(self.registration.showNotification(d.title || 'Günün kelimesi hazır', { body: d.body || '', icon: 'icon-192.png', tag: 'gunun-kelimesi' }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((w) => (w[0] ? w[0].focus() : self.clients.openWindow('./'))));
});
