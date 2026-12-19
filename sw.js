// Vento ao Vivo: guarda só os arquivos do próprio app.
// Página: rede primeiro (sempre a versão nova), cache se estiver sem internet.
// Windguru e Open-Meteo não passam por aqui.
const CACHE = 'pontaverde-v12';
const FILES = ['./', 'index.html', 'manifest.json', 'icon-192x192.png', 'apple-touch-icon.png', 'hero.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('pontaverde-') && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
