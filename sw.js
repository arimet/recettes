// The whole app is cached on the first visit, so the kitchen never needs the network.
// Later visits answer from the cache and refresh it in the background.
const CACHE = 'recettes-v5'
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'css/print.css',
  'data/recipes.json', 'data/aisles.json', 'fonts/abril-fatface.woff2', 'fonts/atkinson-400.woff2', 'fonts/atkinson-700.woff2', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png',
  'js/app.js', 'js/timers.js', 'js/icons.js', 'js/illus/index.js', 'js/illus/base.js', 'js/illus/originals.js',
  'js/illus/mains.js', 'js/illus/desserts-a.js', 'js/illus/desserts-b.js', 'js/illus/others.js', 'js/lib/html.js', 'js/lib/quantity.js', 'js/lib/route.js', 'js/lib/search.js',
  'js/lib/shopping.js', 'js/lib/steps.js', 'js/lib/glossary.js', 'js/lib/store.js', 'js/lib/time.js', 'js/lib/validate.js',
  'js/lib/vocabulary.js', 'js/views/home.js', 'js/views/print.js', 'js/views/recipe.js', 'js/views/shopping.js']

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()))
})

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()))
})

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  e.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(e.request, { ignoreSearch: true })
    const network = fetch(e.request, { cache: 'no-cache' }).then(res => {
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
