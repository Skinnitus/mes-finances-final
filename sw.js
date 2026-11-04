// Relance du déploiement après rétablissement de l’accès GitHub
/* Correctif de navigation Cloudflare : ne jamais rejouer une réponse
   HTML ayant suivi une redirection pour une requête de navigation. */
const CACHE = 'mf-independent-v5-navigation-fix-20261104-2';
const BASE = self.registration.scope;
const SHELL = new URL('./', BASE).href;
const ASSETS = ['style.css', 'app.js', 'engine.js', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'mountain-banner.jpg'];

function cleanResponse(response) {
  if (!response || !response.ok || response.type === 'opaque' || response.type === 'opaqueredirect') {
    throw new Error('Réponse hors ligne inutilisable');
  }
  // Response.clone() conserve redirected=true. Une nouvelle réponse l'efface.
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: new Headers(response.headers)
  });
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const html = await fetch(SHELL, {cache: 'reload', redirect: 'follow'});
    await cache.put(SHELL, cleanResponse(html));
    await cache.addAll(ASSETS.map(file => new URL(file, BASE).href));
    // Correctif de récupération : remplacer le worker qui bloque la navigation.
    await self.skipWaiting();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'ACTIVATE') self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('mf-independent-') && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(BASE)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (request.mode === 'navigate') {
      const cached = await cache.match(SHELL);
      if (cached) return cleanResponse(cached);
      try {
        const response = await fetch(SHELL, {cache: 'no-cache', redirect: 'follow'});
        const clean = cleanResponse(response);
        await cache.put(SHELL, clean.clone());
        return clean;
      } catch {
        return new Response('<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mes Finances</title><h1>Connexion nécessaire</h1><p>Reconnecte-toi pour terminer le premier chargement, puis actualise cette page.</p></html>', {
          status: 503, headers: {'Content-Type': 'text/html; charset=utf-8'}
        });
      }
    }
    return await cache.match(request) || fetch(request);
  })());
});
