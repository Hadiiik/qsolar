// public/sw.js

const CACHE_NAME = "qsolar-v1";
const OFFLINE_URL = "/offline.html";

// ✅ تخزين الصفحات العامة فقط التي لا تتطلب مصادقة
const PRECACHE_URLS = [
  "/", // صفحة الدخول / التوجيه
  "/manifest.json",
  "/offline.html",
  // ⛔ تمت إزالة جميع مسارات /main/* لأنها محمية وستفشل التخزين المسبق
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_URLS);
    }),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => (key !== CACHE_NAME ? caches.delete(key) : null)),
        ),
      ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // ⛔ استثناءات الطلبات الخارجية والـ API والتطوير
  if (url.pathname.startsWith("/api/")) return;
  if (url.pathname.startsWith("/_next/webpack-hmr")) return;
  if (!url.origin.includes(self.location.hostname) && url.origin !== "null")
    return;

  event.respondWith(handleRequest(request));
});

async function handleRequest(request) {
  const cache = await caches.open(CACHE_NAME);

  try {
    // استراتيجية: الكاش أولاً للسرعة القصوى
    const cachedResponse = await cache.match(request);

    if (cachedResponse) {
      // تحديث خفي في الخلفية إذا كان هناك اتصال
      fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            cache.put(request, networkResponse.clone()).catch(() => {});
          }
        })
        .catch(() => {});

      return cachedResponse;
    }

    // جلب من الشبكة إذا لم يوجد في الكاش
    const networkResponse = await fetch(request);

    // تخزين الاستجابة الناجحة فقط
    if (networkResponse && networkResponse.status === 200) {
      if (new URL(request.url).origin === self.location.origin) {
        cache.put(request, networkResponse.clone());
      }
    }

    return networkResponse;
  } catch (error) {
    // عند الفشل التام (أوفلاين + لا كاش)
    if (
      request.mode === "navigate" ||
      request.headers.get("accept")?.includes("text/html")
    ) {
      const offlinePage = await cache.match(OFFLINE_URL);
      if (offlinePage) return offlinePage;
    }

    return new Response("Offline", { status: 503 });
  }
}

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});
