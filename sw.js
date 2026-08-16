/* ============================================================
   أوروك — Service Worker (عمل بدون إنترنت + كاش)
   ============================================================ */

const CACHE = "uruk-v44"; // ⚠️ ارفع هذا الرقم بكل تحديث حقيقي — يجبر كل الأجهزة تحدّث فوراً
// نخزّن فقط الملفات الثابتة نادرة التغيّر — لا نخزّن كود التطبيق (index.html/app.js/
// style.css/firebase-config.js) إطلاقاً، حتى لا يعلق أي جهاز على نسخة قديمة منها أبداً.
const ASSETS = ["./manifest.json"];

// التثبيت: تخزين الملفات الثابتة فقط
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});

// التفعيل: حذف كل الكاش القديم (من أي نسخة سابقة) فوراً
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// ملفات كود التطبيق — دايماً من الشبكة مباشرة، بدون أي تخزين مؤقت إطلاقاً
const NEVER_CACHE = /\.(html|js|css)(\?|$)/;

// الجلب: الشبكة أولاً دايماً، والكاش احتياطي فقط للملفات الثابتة عند انقطاع الإنترنت
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // لا نتدخل بطلبات Firebase
  if (e.request.method !== "GET") return;

  if (NEVER_CACHE.test(url.pathname)) {
    // كود التطبيق: شبكة مباشرة بدون أي تخزين — يضمن دايماً أحدث نسخة
    e.respondWith(fetch(e.request, { cache: "no-store" }));
    return;
  }

  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match("./manifest.json")))
  );
});
