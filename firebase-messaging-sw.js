/* ============================================================
   أوروك — إشعارات Push في الخلفية (FCM)
   ملاحظة: انسخ نفس قيم firebaseConfig هنا يدوياً
   لأن Service Worker لا يستطيع قراءة firebase-config.js
   ============================================================ */

importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyA4JlrJoPv8k7FiTXTe0MBDCS_ye8yUI_g",
  authDomain: "sada-chat-iq.firebaseapp.com",
  projectId: "sada-chat-iq",
  storageBucket: "sada-chat-iq.firebasestorage.app",
  messagingSenderId: "581975507202",
  appId: "1:581975507202:web:6955dbbb0bd08af07c421b"
});

const messaging = firebase.messaging();

// عرض الإشعار عندما يكون التطبيق مغلقاً — نقرأ من data (بيانات خام) بدل
// notification الجاهز، عشان نتحكم بالمحتوى بدقة (نفس آلية تطبيق أندرويد بالضبط)
messaging.onBackgroundMessage((payload) => {
  const d = payload.data || {};
  if (d.type === "incoming_call") {
    self.registration.showNotification(d.fromName ? `مكالمة واردة من ${d.fromName}` : "مكالمة واردة", {
      body: d.isVideo === "1" ? "مكالمة فيديو" : "مكالمة صوتية",
      icon: "icons/icon-192.png",
      badge: "icons/icon-192.png",
      dir: "rtl", lang: "ar",
      vibrate: [200, 100, 200, 100, 200],
      requireInteraction: true,
      data: d,
    });
    return;
  }
  // رسالة جديدة (الحالة الافتراضية)
  self.registration.showNotification(d.fromName || "رسالة جديدة", {
    body: d.preview || "",
    icon: d.fromPhoto || "icons/icon-192.png",
    badge: "icons/icon-192.png",
    dir: "rtl",
    lang: "ar",
    vibrate: [80, 40, 80],
    tag: d.chatId || undefined, // نفس معرّف المحادثة = يحدّث نفس الإشعار بدل تكديسه
    data: d,
  });
});

// فتح التطبيق عند الضغط على الإشعار
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) if ("focus" in c) return c.focus();
      return clients.openWindow("./");
    })
  );
});
