// بيخلي التطبيق يفتح من غير نت.
// بيفتح من النسخة المحفوظة على طول، ولو فيه نت بيجيب الجديد في الخلفية ويظهر في الفتحة اللي بعدها.
const CACHE = "plan2027-v1";
const FILES = [
  "./",
  "manifest.json",
  "fonts/cairo-arabic.woff2",
  "fonts/cairo-latin.woff2",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png"
];

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("plan2027-") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope)) return;
  const url = req.mode === "navigate" ? self.registration.scope : req.url; // أي فتحة للتطبيق = الصفحة الرئيسية

  const work = (async () => {
    const cache = await caches.open(CACHE), saved = await cache.match(url, { ignoreSearch: true });
    if (!saved) return { answer: await fetch(req) };
    const update = fetch(url, { cache: "no-cache" })
      .then(r => { if (r.ok && !r.redirected) return cache.put(url, r); })
      .catch(() => {}); // مفيش نت: النسخة المحفوظة كفاية
    return { answer: saved, update };
  })();

  e.respondWith(work.then(w => w.answer));
  e.waitUntil(work.then(w => w.update).catch(() => {}));
});
