// 怪獸對決 BO3：離線快取。改版時把 CACHE_NAME 的版本號加 1，頁面會出現「立即更新」。
const CACHE_NAME = "kaiju-bo3-v12";
const MONSTERS = ["embraspine", "trihydra", "lumimoth", "ironwyrm", "crystalord", "galewing", "spikeshell", "abyssweb", "dustdemon", "islandape"];
const CORE_ASSETS = ["./", "./index.html", "./manifest.json", "./icons/icon-192.png", "./icons/icon-512.png",
  ...MONSTERS.flatMap((id) => [`./images/${id}.webp`, `./images/${id}-anim.webp`]),
  "./videos/clash-embraspine-trihydra.mp4", "./videos/clash-embraspine-trihydra.jpg"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() => self.clients.matchAll({ type: "window" }))
      .then((clients) => clients.forEach((c) => c.postMessage({ type: "CACHE_ACTIVATED", cacheName: CACHE_NAME })))
  );
});

self.addEventListener("message", (event) => {
  if (!event.data) return;
  if (event.data.type === "SKIP_WAITING") self.skipWaiting();
  if (event.data.type === "GET_CACHE_NAME" && event.ports && event.ports[0]) {
    event.ports[0].postMessage({ cacheName: CACHE_NAME });
  }
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          const url = new URL(event.request.url);
          if (url.origin === self.location.origin && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => (event.request.mode === "navigate" ? caches.match("./index.html") : Response.error()));
    })
  );
});
