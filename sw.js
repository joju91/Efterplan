/* Efterplan — Service Worker */
const CACHE = 'efterplan-v24';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=14',
  './style-tokens.css?v=7',
  './app.js',
  './supabase-client.js?v=4',
  './manifest.json',
  './icon.svg',
  './og.png',
  './favicon.png',
  './icon-192.png',
  './icon-512.png',
  './robots.txt',
  './sitemap.xml',
  './checklista-dodsbo.html',
  './bouppteckning-guide.html',
  './vad-gora-nar-nagon-dor.html',
  './vad-kostar-en-begravning.html',
  './arvskifte-guide.html',
  './efterlevandepension.html',
  './testamente-guide.html',
  './dodsbo-bostadsratt.html',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Cache-first: serve from cache, fall back to network
// Google Fonts: cacha vid första hämtning (annars funkar inte appen offline)
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = e.request.url;
  if (url.includes('fonts.googleapis.com') || url.includes('fonts.gstatic.com') || url.includes('cdn.jsdelivr.net')) {
    e.respondWith(
      caches.open(CACHE).then(cache =>
        cache.match(e.request).then(cached => {
          if (cached) return cached;
          return fetch(e.request).then(resp => {
            cache.put(e.request, resp.clone());
            return resp;
          }).catch(() => cached);
        })
      )
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request))
  );
});

// T060: påminnelser dag 7/30/90 — skickas från sidan, visas här.
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.type !== 'CHECKPOINT_NOTIFY') return;
  self.registration.showNotification(d.title || 'Efterplan', {
    body: d.body || '',
    tag: 'checkpoint-' + d.day,
    icon: './icon-192.png',
    badge: './favicon.png',
    data: { url: './' }
  });
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if ('focus' in c) return c.focus(); }
    return clients.openWindow ? clients.openWindow('./') : undefined;
  }));
});
