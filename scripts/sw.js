// Keep one complete, versioned set of static files. Failed updates leave the current set intact.
const prefix = "roundkit-" + self.registration.scope + "-";
const key = prefix + version;
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(key);
      await cache.addAll(
        files.map(
          (f) =>
            new Request(new URL(f, self.registration.scope), {
              cache: "reload",
            }),
        ),
      );
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith(prefix) && k !== key) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("message", (e) => {
  if (e.data === "check")
    e.waitUntil(
      (async () => {
        const c = await caches.open(key);
        e.ports[0].postMessage((await c.keys()).length === files.length);
      })(),
    );
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(key);
      const hit = await cache.match(
        r.mode === "navigate" ? self.registration.scope : r,
        { ignoreSearch: true, ignoreVary: true },
      );
      return hit || fetch(r);
    })(),
  );
});
