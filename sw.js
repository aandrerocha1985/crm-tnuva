// Guarda os arquivos do aplicativo para abrir sem internet. Os dados dos clientes não passam por aqui.
const NOME = 'crm-tnuva-0b57e857-3', ARQ = ['./', 'index.html', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(NOME).then(c => c.addAll(ARQ.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('crm-tnuva-') && n !== NOME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(NOME), g = await c.match(r, { ignoreSearch: true });
    // Baixa a resposta inteira antes de entregar: se a internet falhar ou parar no meio, entra a cópia guardada.
    const inteira = fetch(r.url, { cache: 'no-cache' }).then(async x => {
      if (!x.ok) { if (g) throw Error('sem resposta boa'); return x; }
      const b = await x.blob(), h = { 'content-type': x.headers.get('content-type') || 'text/html; charset=utf-8' };
      c.put(r.url, new Response(b, { headers: h })).catch(() => { });
      return new Response(b, { headers: h });
    });
    inteira.catch(() => { });
    if (!g) return inteira;
    return Promise.race([inteira, new Promise((_, no) => setTimeout(no, 6000))]).catch(() => g);
  })());
});
