/* ============================================================
   صدى — Service Worker (عمل بدون إنترنت + كاش)
   ============================================================ */

const CACHE = "uruk-v7";
const ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./firebase-config.js",
  "./manifest.json",
];

// التثبيت: تخزين ملفات التطبيق الأساسية
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});

// التفعيل: حذف الكاش القديم
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// الجلب: الشبكة أولاً لملفات التطبيق، والكاش عند انقطاع الإنترنت
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);

  // لا نتدخل بطلبات Firebase (Firestore يدير الأوفلاين بنفسه)
  if (url.origin !== location.origin) return;
  if (e.request.method !== "GET") return;

  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match("./index.html")))
  );
});
