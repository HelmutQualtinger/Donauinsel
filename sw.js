/* Service Worker: macht die App installierbar und offline-fähig.
   Alles Gleiche-Herkunft-GET wird beim Abruf gecacht (Cache zuerst, im Hintergrund aktualisiert). */
const CACHE = 'donauinsel-v28';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'scene.json?v=2', 'scene.bin?v=2', 'three.min.js', 'filemode.js', 'OrbitControls.js',
  'assets/icon-192.png', 'assets/icon-512.png', 'assets/stars6.json', 'assets/starmap_smooth.jpg',
  'i18n.js', 'vienna_models.js', 'kanal.js', 'night_sky.js', 'music.js', 'shows.js', 'ship.js', 'fuchs_figur.js', 'bikelights.js', 'aura.js', 'panels.js'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => { })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || r.headers.has('range')) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(r);
    const net = fetch(r).then((res) => { if (res && res.ok) c.put(r, res.clone()); return res }).catch(() => hit);
    return hit || net;
  }));
});
