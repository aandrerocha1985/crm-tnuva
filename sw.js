// Guarda os arquivos do aplicativo para abrir sem internet. Os dados dos clientes não passam por aqui.
const NOME = 'crm-tnuva-1fc46db5', ARQ = ['./', 'index.html', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(NOME).then(c => c.addAll(ARQ.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('crm-tnuva-') && n !== NOME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(NOME), g = await c.match(r, { ignoreSearch: true });
    const busca = fetch(r.url, { cache: 'no-cache' }).then(x => { if (x.ok) c.put(r.url, x.clone()); return x; }); busca.catch(() => { });
    if (!g) return busca;
    return Promise.race([busca, new Promise((_, no) => setTimeout(no, 4000))]).then(x => x.ok ? x : g).catch(() => g); // rede primeiro; se falhar ou demorar, usa a cópia
  })());
});
