/* Makes MyPlans open without a network, and shows reminders. */
// Change the number whenever icons or other pictures change, so phones drop the old copies.
const CACHE = "myplans-v2";
const PAGES = ["/", "/today", "/year", "/week", "/posts", "/vision", "/project", "/review", "/guide", "/settings", "/start"];

/** Keep a page together with every script, style and font it needs. */
async function keep(path) {
  const cache = await caches.open(CACHE), res = await fetch(path, { cache: "no-store" });
  if (!res.ok) return;
  await cache.put(path, res.clone());
  const files = [...new Set((await res.text()).match(/\/_next\/static\/[^"'\\\s)<>]+/g) || [])];
  await Promise.all(files.map(async (f) => { if (!(await cache.match(f))) { const r = await fetch(f).catch(() => null); if (r && r.ok) { await cache.put(f, r.clone()); if (f.includes(".css")) await fonts(cache, f, await r.text()); } } }));
}
async function fonts(cache, from, css) {
  const urls = [...css.matchAll(/url\(["']?([^"')]+latin-wght[^"')]+)["']?\)/g)].map((m) => new URL(m[1], new URL(from, location.origin)).pathname);
  await Promise.all([...new Set(urls)].map(async (u) => { const r = await fetch(u).catch(() => null); if (r && r.ok) await cache.put(u, r); }));
}
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil((async () => { for (const p of PAGES) await keep(p).catch(() => {}); })()); });
self.addEventListener("activate", (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k); await clients.claim(); })()));

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
  if (url.pathname.startsWith("/_next/static/") || /\.(png|woff2)$/.test(url.pathname)) {
    e.respondWith((async () => { const c = await caches.open(CACHE), hit = await c.match(e.request); if (hit) return hit; const r = await fetch(e.request); if (r.ok) await c.put(e.request, r.clone()); return r; })());
  } else if (e.request.mode === "navigate") {
    e.respondWith((async () => {
      const c = await caches.open(CACHE), known = PAGES.includes(url.pathname), saved = known ? await c.match(url.pathname) : null;
      try {
        const net = fetch(e.request);
        net.catch(() => {});
        // On a very slow network, open the saved page after three seconds.
        const res = await (saved ? Promise.race([net, new Promise((_, no) => setTimeout(() => no(new Error("slow")), 3000))]) : net);
        if (known && res.ok) e.waitUntil(keep(url.pathname).catch(() => {}));
        return res;
      } catch { return saved || (await c.match("/today")) || Response.error(); }
    })());
  }
});

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data.json(); } catch { /* use the words below */ }
  e.waitUntil(self.registration.showNotification(d.title || "How was today?", { body: d.body || "Tap to check in and tick your habits.", icon: "/icon-192.png", badge: "/badge.png", tag: "daily", data: { url: d.url || "/today" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || "/today", location.origin);
  if (url.origin !== location.origin) return;
  e.waitUntil((async () => {
    for (const w of await clients.matchAll({ type: "window", includeUncontrolled: true })) if ("focus" in w) { await w.focus(); return w.navigate(url.href); }
    return clients.openWindow(url.href);
  })());
});
