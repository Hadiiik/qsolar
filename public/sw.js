// public/sw.js

const CACHE_NAME = "qsolar-v1";
const OFFLINE_URL = "/offline.html"; // تأكد من وجود هذه الصفحة أو احذف السطر إذا لم تكن موجودة

// المسارات التي نريد تخزينها للعمل أوفلاين (نفس قائمة OfflineWarmer)
const PRECACHE_URLS = [
  "/",
  "/manifest.json",
  "/main",
  "/main/verify",
  "/main/verify/trina",
  "/main/verify/aiko",
  "/main/verify/longi",
  "/main/verify/jinko",
  "/main/calculator",
  "/main/calculator/designer",
  "/main/calculator/cable-sizer",
  "/main/calculator/battery-charger",
  "/main/guide",
  "/main/account",
  "/main/history",
  "/offline.html",
];

// 1. تثبيت الـ Service Worker وتخزين المسارات الأساسية
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_URLS);
    }),
  );
  self.skipWaiting(); // تفعيل النسخة الجديدة فوراً
});

// 2. تنظيف الكاش القديم عند التحديث
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        }),
      );
    }),
  );
  self.clients.claim(); // السيطرة على الصفحات المفتوحة فوراً
});

// 3. اعتراض الطلبات (Fetch Strategy)
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // ⛔ استثناء 1: تجاهل طلبات API تماماً (Network Only)
  if (url.pathname.startsWith("/api/")) {
    return;
  }

  // ⛔ استثناء 2: تجاهل طلبات التطوير مثل Hot Module Replacement
  if (url.pathname.startsWith("/_next/webpack-hmr")) {
    return;
  }
  if (!url.origin.includes(self.location.hostname) && url.origin !== "null") {
    return;
  }

  event.respondWith(handleRequest(request));
});

async function handleRequest(request) {
  const cache = await caches.open(CACHE_NAME);

  try {
    // ✅ استراتيجية: الكاش أولاً (Cache First)
    // نحاول جلب الملف من الكاش أولاً لأقصى سرعة
    const cachedResponse = await cache.match(request);

    if (cachedResponse) {
      // إذا وجدنا نسخة في الكاش، نرجعها فوراً
      // وفي الخلفية نقوم بتحديث الكاش إذا كان هناك اتصال (Stale While Revalidate مبسط)
      fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            cache.put(request, networkResponse.clone());
          }
        })
        .catch(() => {}); // تجاهل أخطاء الشبكة في الخلفية

      return cachedResponse;
    }

    // إذا لم يكن موجوداً في الكاش، نجلبه من الشبكة
    const networkResponse = await fetch(request);

    // تخزين الاستجابة الجديدة إذا كانت ناجحة
    if (networkResponse && networkResponse.status === 200) {
      // لا نخزن صفحات الخطأ أو الاستجابات الغريبة
      cache.put(request, networkResponse.clone());
    }

    return networkResponse;
  } catch (error) {
    // ❌ فشل الاتصال ولا يوجد كاش

    // إذا كان الطلب عبارة عن تصفح صفحة (Navigation)، نعرض صفحة أوفلاين
    if (
      request.mode === "navigate" ||
      request.headers.get("accept")?.includes("text/html")
    ) {
      const offlinePage = await cache.match(OFFLINE_URL);
      if (offlinePage) return offlinePage;
    }

    // في الحالات الأخرى، نعيد خطأ بسيط
    return new Response("Offline", {
      status: 503,
      statusText: "Service Unavailable",
    });
  }
}

// التعامل مع رسائل القفز من الانتظار (من كود التسجيل في Next.js)
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});
