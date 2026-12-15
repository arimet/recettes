// Stale-while-revalidate: answer from the cache, refresh it in the background.
// New recipes therefore show on the second visit after a publish.
const CACHE = 'recettes-v1'

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  e.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(e.request)
    const network = fetch(e.request).then(res => {
      if (res.ok) cache.put(e.request, res.clone())
      return res
    }).catch(() => cached ?? Response.error())
    if (cached) {
      e.waitUntil(network)
      return cached
    }
    return network
  }))
})
