// Guarda la página y los panoramas para que el recorrido funcione sin internet.
const CACHE = "hab05-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const isPano = req.url.includes("/360/");
  e.respondWith(caches.open(CACHE).then(async c => {
    if (isPano) { // las imágenes no cambian: primero lo guardado
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) c.put(req, res.clone());
      return res;
    }
    try { // la página: primero internet (siempre la versión más nueva, sin copia vieja del navegador), y si no hay, lo guardado
      const res = await fetch(req, { cache: "no-cache" });
      if (res.ok) c.put(req, res.clone());
      return res;
    } catch (err) {
      return (await c.match(req, { ignoreSearch: true })) || Response.error();
    }
  }));
});
