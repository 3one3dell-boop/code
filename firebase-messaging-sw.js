/* ============================================================
   صدى — إشعارات Push في الخلفية (FCM)
   ملاحظة: انسخ نفس قيم firebaseConfig هنا يدوياً
   لأن Service Worker لا يستطيع قراءة firebase-config.js
   ============================================================ */

importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
});

const messaging = firebase.messaging();

// عرض الإشعار عندما يكون التطبيق مغلقاً
messaging.onBackgroundMessage((payload) => {
  const n = payload.notification || {};
  self.registration.showNotification(n.title || "صدى", {
    body: n.body || "رسالة جديدة",
    icon: "icons/icon-192.png",
    badge: "icons/icon-192.png",
    dir: "rtl",
    lang: "ar",
    vibrate: [80, 40, 80],
    data: payload.data || {},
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
