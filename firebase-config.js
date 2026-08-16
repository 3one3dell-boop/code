const firebaseConfig = {
  apiKey: "AIzaSyA4JlrJoPv8k7FiTXTe0MBDCS_ye8yUI_g",
  authDomain: "sada-chat-iq.firebaseapp.com",
  projectId: "sada-chat-iq",
  storageBucket: "sada-chat-iq.firebasestorage.app",
  messagingSenderId: "581975507202",
  appId: "1:581975507202:web:6955dbbb0bd08af07c421b"
};

// مفتاح VAPID الخاص بإشعارات الويب (اختياري — من Cloud Messaging)
const VAPID_KEY = "";

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();

// عنوان خادم OTP الآمن (Vercel - OTPIQ)
const OTP_API_BASE = "https://uruk-otp-api.vercel.app";

// ============================================================
// إصلاح تجمّد الواجهات داخل تطبيق WebView (أندرويد)
// ------------------------------------------------------------
// داخل WebView، اتصال Firestore الحي (WebChannel/streaming) يفشل بصمت.
// نستخدم الكشف التلقائي لـ long-polling: يعمل بموثوقية داخل WebView
// ويشتغل عادي بالمتصفح. ملاحظة: لا يجوز دمجه مع experimentalForceLongPolling
// (الإصدارات الحديثة ترفض الاثنين معاً)، لذا نكتفي بالكشف التلقائي.
// ============================================================
db.settings({ experimentalAutoDetectLongPolling: true, merge: true });

const storage = firebase.storage();

// التخزين المؤقت للعمل دون اتصال (بدون synchronizeTabs — التطبيق تبويب واحد)
db.enablePersistence().catch(() => {});
