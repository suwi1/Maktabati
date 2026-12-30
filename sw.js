// يحفظ ملفات التطبيق حتى يفتح بدون إنترنت. الشبكة أولاً ثم النسخة المحفوظة
const CACHE = "maktabati-v2";
const SHELL = [
  "./", "./index.html", "./manifest.json",
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"
];
const STATIC_HOSTS = ["cdnjs.cloudflare.com", "fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(SHELL.map((u) => c.add(u)))));
});

self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // طلبات Google Drive وتسجيل الدخول لا تُحفظ أبداً
  if (e.request.method !== "GET" || (url.origin !== location.origin && !STATIC_HOSTS.includes(url.hostname))) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok || res.type === "opaque") {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(async () => (await caches.match(e.request, { ignoreSearch: url.origin === location.origin })) || Response.error())
  );
});
