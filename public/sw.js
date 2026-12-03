// public/sw.js

const CACHE_NAME = "qsolar-v3";
const OFFLINE_URL = "/offline.html";

// ✅ تخزين الصفحات العامة فقط التي لا تتطلب مصادقة
const PRECACHE_URLS = ["/", "/manifest.json", "/offline.html"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)),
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

  // ⛔ استثناءات: API, HMR, والمصادر الخارجية
  if (url.pathname.startsWith("/api/")) return;
  if (url.pathname.startsWith("/_next/webpack-hmr")) return;
  if (!url.origin.includes(self.location.hostname) && url.origin !== "null")
    return;

  event.respondWith(handleRequest(request));
});

async function handleRequest(request) {
  const cache = await caches.open(CACHE_NAME);

  try {
    // 1️⃣ التحقق من الكاش أولاً للسرعة الفورية
    const cachedResponse = await cache.match(request);

    if (cachedResponse) {
      // إرجاع النسخة المخزنة فوراً للمتصفح
      // وفي الخلفية، نقوم بجلب النسخة الجديدة وتحديث الكاش بصمت
      fetch(request)
        .then(async (networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            // تحديث الكاش بالنسخة الحديثة دون انتظارها
            await cache.put(request, networkResponse.clone());
          }
        })
        .catch(() => {}); // تجاهل أخطاء الشبكة في الخلفية

      return cachedResponse;
    }

    // 2️⃣ إذا لم يوجد كاش، جلب من الشبكة وتخزينه للاستخدام المستقبلي
    const networkResponse = await fetch(request);

    if (networkResponse && networkResponse.status === 200) {
      if (new URL(request.url).origin === self.location.origin) {
        cache.put(request, networkResponse.clone());
      }
    }

    return networkResponse;
  } catch (error) {
    // 3️⃣ عند انقطاع الإنترنت وعدم وجود كاش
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
