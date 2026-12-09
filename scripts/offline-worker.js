const prefix = 'gemsearch-static:' + self.registration.scope + ':'
const version = '__VERSION__'
const cacheName = prefix + version
const assets = '__ASSETS__'
const root = self.registration.scope

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(assets.map(asset => new URL(asset, root))).then(() => self.skipWaiting())))
})

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(prefix) && key !== cacheName)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()))
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(root)) return
  const pathname = new URL(request.url).pathname
  const relativePath = pathname.slice(new URL(root).pathname.length)
  if (request.mode === 'navigate' && !relativePath) {
    event.respondWith(caches.open(cacheName).then(async cache => {
      try {
        const response = await fetch(request)
        if (response.ok) return response
        return (await cache.match(root, { ignoreVary: true })) ?? response
      } catch {
        return (await cache.match(root, { ignoreVary: true })) ?? Response.error()
      }
    }))
    return
  }
  if (!/^(assets|models)\//.test(relativePath)) return
  event.respondWith(caches.open(cacheName).then(async cache => {
    const cached = await cache.match(request, { ignoreVary: true })
    if (cached) return cached
    const response = await fetch(request)
    if (response.ok && response.status === 200 && !response.headers.get('content-type')?.includes('text/html')) {
      await cache.put(request, response.clone()).catch(() => {})
    }
    return response
  }))
})
