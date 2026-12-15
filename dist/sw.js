const VERSION="2b9d09f34b06";
const scopeURL = self.registration.scope;
const cacheName = "ultimate-chess-" + scopeURL + VERSION;
const assets = [
  "./index.html",
  "./game.js?v=" + VERSION,
  "./engine.js?v=" + VERSION,
  "./192.png",
  "./512.png",
  "./manifest.webmanifest",
];
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      await cache.addAll(
        assets.map(
          (path) => new Request(new URL(path, scopeURL), { cache: "reload" }),
        ),
      );
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      await self.clients.claim();
      for (const name of await caches.keys()) {
        if (name === cacheName) continue;
        if (name.startsWith("ultimate-chess-" + scopeURL))
          await caches.delete(name);
        else if (/^uc-[a-f0-9]{12}$/.test(name)) {
          const old = await caches.open(name);
          if (await old.match(scopeURL)) await caches.delete(name);
        }
      }
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || !req.url.startsWith(scopeURL)) return;
  const path = req.url.slice(scopeURL.length).split("?")[0];
  if (req.mode === "navigate" && (path === "" || path === "index.html")) {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(req, { cache: "no-store" });
          if (response.ok) return response;
        } catch {}
        return (
          (await (
            await caches.open(cacheName)
          ).match(new URL("./index.html", scopeURL))) || Response.error()
        );
      })(),
    );
  } else if (assets.some((path) => new URL(path, scopeURL).href === req.url)) {
    event.respondWith(
      caches
        .open(cacheName)
        .then((cache) => cache.match(req))
        .then((found) => found || fetch(req)),
    );
  }
});
