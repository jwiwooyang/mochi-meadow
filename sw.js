// Keeps a copy of the planner so it opens with no internet.
// The internet copy is always tried first, so an update shows up the next time the app is opened online.
const CACHE = 'mochi-meadow';
const FILES = [
  './', 'style.css', 'script.js', 'manifest.json', 'favicon.svg',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'fonts/baloo-2-600.woff2', 'fonts/baloo-2-700.woff2', 'fonts/baloo-2-800.woff2',
  'fonts/quicksand-500.woff2', 'fonts/quicksand-600.woff2', 'fonts/quicksand-700.woff2'
];
const WAIT = 4000; // on a very slow connection, use the saved copy after this long

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(answer(e));
});

async function answer(e) {
  const cache = await caches.open(CACHE);
  const page = e.request.mode === 'navigate';
  const key = page ? './' : e.request;
  const saved = await cache.match(key, { ignoreSearch: true });
  // no-cache: always check with the site, never trust the browser's own older copy
  const online = fetch(page ? e.request.url : e.request, { cache: 'no-cache' }).then(async (res) => {
    if (res.ok) await cache.put(page ? './' : e.request.url.split('?')[0], res.clone());
    return res;
  });
  if (!saved) return online;
  e.waitUntil(online.catch(() => {})); // a slow answer still updates the saved copy
  const slow = new Promise(done => setTimeout(done, WAIT, saved));
  return Promise.race([online.then(res => (res.ok ? res : saved)).catch(() => saved), slow]);
}
