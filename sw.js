// Vento ao Vivo: página busca a versão nova (até 1,5 s) e cai para a cópia guardada; foto, ícones e fontes vêm da cópia guardada.
// Windguru e outros sites não passam por aqui; as fontes do Google ficam guardadas.
const CACHE = 'pontaverde-v19';
const FILES = ['./', 'index.html', 'manifest.json', 'hero.webp', 'hero.jpg', 'hero-blur.webp', 'icon-192x192.png', 'apple-touch-icon.png'];
const FONTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('pontaverde-') && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  const same = u.origin === location.origin, font = FONTS.includes(u.hostname);
  if (!same && !font) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: same });
    // página: busca a versão nova primeiro; se a internet demorar mais de 1,5 s ou faltar, usa a guardada
    if (e.request.mode === 'navigate') {
      const fresh = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => null);
      const quick = await Promise.race([fresh, new Promise(ok => setTimeout(() => ok(null), 1500))]);
      if (quick) return quick;
      if (hit) { e.waitUntil(fresh); return hit; }
      return (await fresh) || c.match('index.html');
    }
    const net = fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }).catch(() => null);
    if (hit) { if (same) e.waitUntil(net); return hit; }       // cópia guardada na hora; atualiza em segundo plano
    return (await net) || (same ? c.match('index.html') : Response.error());
  }));
});
