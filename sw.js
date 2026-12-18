// Service worker mínimo: red primero; si no hay red, la última copia guardada.
const C = "mano-a-mano-13";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r, { cache: "no-cache" }).then((res) => { if (res.ok) { const c = res.clone(); caches.open(C).then((ch) => ch.put(r, c)); } return res; }).catch(() => caches.match(r, { ignoreSearch: r.mode === "navigate" })));
});
