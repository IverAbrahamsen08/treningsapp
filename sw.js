// Offline support. All files of a release are downloaded together, then open pages reload into it.
// VERSION is a hash of FILES: the test suite fails and prints the new value when a file has changed.
const VERSION = '656a66b312';
const CACHE = `treningsapp-${VERSION}`;
const FILES = [
  'index.html', 'core/base.css', 'fonts/fonts.css', 'icons/icon-192.png',
  ...['actions', 'chart', 'exercises', 'fmt', 'icons', 'logic', 'plan', 'progress-view', 'session-view', 'store', 'ui'].map((f) => `core/${f}.js`),
  ...['v2-daily', 'v4-tavle'].flatMap((v) => ['index.html', 'app.js', 'style.css', 'manifest.webmanifest'].map((f) => `${v}/${f}`)),
  ...['Archivo-400-900-normal', 'MrsSaintDelafield-400-normal', 'RobotoCondensed-400-normal', 'RobotoCondensed-700-italic', 'RobotoCondensed-700-normal', 'RobotoMono-400-normal'].map((f) => `fonts/${f}.woff2`),
];

self.addEventListener('install', (e) => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })));
  await self.skipWaiting();
})()));

self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const old = (await caches.keys()).filter((k) => k.startsWith('treningsapp-') && k !== CACHE);
  await Promise.all(old.map((k) => caches.delete(k)));
  await self.clients.claim();
  if (!old.length) return; // first install: the page is already current
  for (const w of await self.clients.matchAll({ type: 'window' })) w.navigate(w.url).catch(() => {});
})()));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return;
  const key = url.origin + url.pathname.replace(/\/$/, '/index.html');
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(key);
    if (hit) return hit;
    const r = await fetch(e.request);
    if (r.ok) e.waitUntil(c.put(key, r.clone()));
    return r;
  })());
});
