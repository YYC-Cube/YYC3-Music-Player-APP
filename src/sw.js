/** Versioned application-shell service worker. Personal data stays in IndexedDB. */
const manifest = self.__WB_MANIFEST
const version = manifest
  .map((entry) => `${entry.url}:${entry.revision || ""}`)
  .join("|")
  .split("")
  .reduce(
    (hash, character) => Math.imul(hash ^ character.charCodeAt(0), 16777619),
    0,
  )
  .toString(36)
const CACHE_NAME = `moyu-shell-${version}`
const assetUrls = [
  ...new Set(
    manifest.map((entry) => new URL(entry.url, self.registration.scope).href),
  ),
]
const indexUrl = new URL("index.html", self.registration.scope).href
const offlineUrl = new URL("offline.html", self.registration.scope).href
// 静态服务器（如 Vite preview / 部分 CDN）会返回 Vary: Origin；忽略 Vary 防止离线时
// 同源模块/样式请求因请求头差异无法命中预缓存。
const cacheMatchOptions = { ignoreSearch: true, ignoreVary: true }

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(assetUrls)),
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter(
              // 同时清理旧品牌时代的遗留缓存（aura-shell-*）。
              (name) =>
                (name.startsWith("moyu-shell-") && name !== CACHE_NAME) ||
                name.startsWith("aura-shell-"),
            )
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") void self.skipWaiting()
})

self.addEventListener("fetch", (event) => {
  const request = event.request
  if (request.method !== "GET") return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(CACHE_NAME)
        return (
          (await cache.match(indexUrl, { ignoreVary: true })) ||
          (await cache.match(offlineUrl, { ignoreVary: true })) ||
          Response.error()
        )
      }),
    )
    return
  }
  event.respondWith(
    caches.match(request, cacheMatchOptions).then((cached) => {
      return cached || fetch(request)
    }),
  )
})
