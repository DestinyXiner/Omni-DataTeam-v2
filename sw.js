/* Offline support: keeps every app file on the phone so Omni Data opens without signal.
   Change VERSION whenever any file changes, so phones pick up the new files. */
const VERSION = 'omni-v2.0.0';
const FILES = [
  './', 'index.html', 'app.css', 'app.js', 'xlsx.js', 'cloud.js', 'config.js', 'manifest.webmanifest', 'vendor/firebase.js',
  'vendor/barcode-detector.js', 'vendor/zxing_reader.wasm', 'vendor/zxing-js.min.js', 'vendor/quagga.min.js',
  'vendor/fonts/hg-400.woff2', 'vendor/fonts/hg-600.woff2', 'vendor/fonts/hg-700.woff2',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/favicon-32.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // config.js: always try the network first, so a newly pasted Firebase config is picked up at once.
  if (new URL(req.url).pathname.endsWith('/config.js')) {
    e.respondWith(fetch(req, { cache: 'no-store' }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true })));
    return;
  }
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => req.mode === 'navigate' ? caches.match('index.html') : Response.error());
    })
  );
});
