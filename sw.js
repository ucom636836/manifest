// 怪獸對決 BO3：已取消離線快取。
// 這個檔案只用來清除舊版裝置上留下的 Service Worker 與快取：清完後自我解除註冊並重新整理頁面。
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: "window" });
    clients.forEach((c) => c.navigate(c.url));
  })());
});
