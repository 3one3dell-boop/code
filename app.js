/* ============================================================
   أوروك — منطق التطبيق الكامل
   ============================================================ */

"use strict";

/* ===================== مؤشر الاتصال بالإنترنت (يعمل بكل شاشات التطبيق) ===================== */
function updateOnlineStatus() {
  const banner = document.getElementById("offline-banner") || document.getElementById("offline-bar");
  if (!banner) return;
  const offline = !navigator.onLine;
  banner.classList.toggle("show", offline);
  banner.classList.toggle("hidden", !offline);
  banner.setAttribute("role", "status");
  banner.setAttribute("aria-live", "polite");
  banner.textContent = offline ? "لا يوجد اتصال — ستتم إعادة المحاولة عند عودة الإنترنت" : "";
}
window.addEventListener("online", updateOnlineStatus);
window.addEventListener("offline", updateOnlineStatus);
document.addEventListener("DOMContentLoaded", updateOnlineStatus);

/* ===================== مكتبة الأيقونات (SVG موحّد بدل الإيموجي) =====================
   كل الأيقونات بنمط واحد 24×24، تُحقن في أي عنصر يحمل data-icon.
   هذا يوحّد شكل التطبيق عبر كل الأجهزة (الإيموجي يختلف شكله حسب النظام). */
const ICONS = {
  shield: "<path d='M12 2l8 3v6c0 5-3.4 8.7-8 10-4.6-1.3-8-5-8-10V5l8-3z'/>",
  bell: "<path d='M12 2a6 6 0 00-6 6v4l-2 3v1h16v-1l-2-3V8a6 6 0 00-6-6zm0 20a2.5 2.5 0 002.45-2h-4.9A2.5 2.5 0 0012 22z'/>",
  sound: "<path d='M4 9v6h4l5 5V4L8 9H4zm12.5 3a4.5 4.5 0 00-2.5-4v8a4.5 4.5 0 002.5-4zm-2.5-8v2.1a7 7 0 010 11.8V21a9 9 0 000-17z'/>",
  vibrate: "<path d='M8 4h8a2 2 0 012 2v12a2 2 0 01-2 2H8a2 2 0 01-2-2V6a2 2 0 012-2zm-6 5v6h1.5V9H2zm18.5 0v6H22V9h-1.5z'/>",
  eye: "<path d='M12 5C5 5 2 12 2 12s3 7 10 7 10-7 10-7-3-7-10-7zm0 11a4 4 0 110-8 4 4 0 010 8z'/>",
  moon: "<path d='M12 3a9 9 0 108.5 12A7 7 0 0112 5.5 8.9 8.9 0 0112 3z'/>",
  font: "<path d='M5 4v3h5.5v12h3V7H19V4H5z'/>",
  clock: "<path d='M12 2a10 10 0 100 20 10 10 0 000-20zm1 10V6h-2v7l5.2 3.1 1-1.7L13 12z'/>",
  checks: "<path d='M1.5 12.5l1.4-1.4L7 15.2l-1.4 1.4-4.1-4.1zm6 0l1.4-1.4 3.6 3.6 8-8L22 8.2l-9.5 9.5-5-5.2zM17.4 6.7L16 5.3l-5.6 5.6 1.4 1.4 5.6-5.6z'/>",
  block: "<path d='M12 2a10 10 0 100 20 10 10 0 000-20zm0 3a7 7 0 015.7 11L7 6.3A7 7 0 0112 5zM6.3 8L17 18.7A7 7 0 016.3 8z'/>",
  doc: "<path d='M6 2h8l4 4v14a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2zm7 1.5V7h3.5L13 3.5zM8 12h8v1.6H8V12zm0 3.5h8v1.6H8v-1.6z'/>",
  badge: "<path d='M4 5h16a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V7a2 2 0 012-2zm4 3a2 2 0 100 4 2 2 0 000-4zm-2.5 8h5c0-1.4-1.1-2.5-2.5-2.5S5.5 14.6 5.5 16zM14 9h5v1.6h-5V9zm0 3.5h5v1.6h-5v-1.6z'/>",
  trash: "<path d='M6 7h12l-1 14a2 2 0 01-2 2H9a2 2 0 01-2-2L6 7zm3-3h6l1 2h4v2H4V6h4l1-2z'/>",
  logout: "<path d='M10 3H5a2 2 0 00-2 2v14a2 2 0 002 2h5v-2H5V5h5V3zm6 4l-1.4 1.4L16.2 10H9v2h7.2l-1.6 1.6L16 17l4-4-4-4z'/>",
  check: "<path d='M9 16.2l-3.5-3.5L4 14.2l5 5 11-11-1.4-1.4z'/>",
  user: "<path d='M12 12a5 5 0 100-10 5 5 0 000 10zm0 2c-4 0-8 2-8 5v3h16v-3c0-3-4-5-8-5z'/>",
  lock: "<path d='M12 2a5 5 0 00-5 5v3H6a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2v-8a2 2 0 00-2-2h-1V7a5 5 0 00-5-5zm-3 8V7a3 3 0 016 0v3H9z'/>",
  link: "<path d='M3.9 12a3.1 3.1 0 013.1-3.1h4V7H7a5 5 0 000 10h4v-1.9H7A3.1 3.1 0 013.9 12zM13 7v1.9h4A3.1 3.1 0 0117 15h-4V17h4a5 5 0 000-10h-4zM8 11h8v2H8z'/>",
  flag: "<path d='M5 3v18h2v-7h9l-1.5-3L16 8H7V3H5z'/>",
  plus: "<path d='M11 5v6H5v2h6v6h2v-6h6v-2h-6V5z'/>",
  ban: "<path d='M12 2a10 10 0 100 20 10 10 0 000-20zm0 3a7 7 0 015.7 11L7 6.3A7 7 0 0112 5zM6.3 8L17 18.7A7 7 0 016.3 8z'/>",
  users: "<path d='M8 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zm8 0a3 3 0 100-6 3 3 0 000 6zm0 2c-2.3 0-4 1.2-4 3v3h8v-3c0-1.8-1.7-3-4-3zM8 13c-3 0-6 1.5-6 4v3h9v-3c0-1.4.5-2.6 1.3-3.5A9 9 0 008 13z'/>",
  megaphone: "<path d='M3 10v4a1 1 0 001 1h1l2 5h2l-1.5-5H12l7 4V6l-7 4H4a1 1 0 00-1 1zm18-3.5v11l1.5-1V7.5L21 6.5z'/>",
  chat: "<path d='M4 4h16a1 1 0 011 1v11a1 1 0 01-1 1H8l-4 4V5a1 1 0 011-1z'/>",
  broadcast: "<path d='M12 8a4 4 0 00-4 4 4 4 0 002 3.4V22h4v-6.6A4 4 0 0016 12a4 4 0 00-4-4zM5.6 5.6l-1.4-1.4a10 10 0 000 15.6l1.4-1.4a8 8 0 010-12.8zm12.8 0a8 8 0 010 12.8l1.4 1.4a10 10 0 000-15.6l-1.4 1.4z'/>",
  gear: "<path d='M12 8a4 4 0 100 8 4 4 0 000-8zm9 4l-2-1.5c.1-.5.1-1 0-1.5L21 7.5l-2-3.5-2.3 1a7 7 0 00-1.3-.8L15 2H9l-.4 2.2c-.5.2-.9.5-1.3.8L5 4l-2 3.5L5 9c-.1.5-.1 1 0 1.5L3 12l2 3.5 2.3-1c.4.3.8.6 1.3.8L9 22h6l.4-2.2c.5-.2.9-.5 1.3-.8l2.3 1 2-3.5L21 12z'/>",
  maintenance: "<path d='M21.7 18.3l-7-7a5 5 0 00-6.4-6.4l3.2 3.2-2.1 2.1L6.2 7A5 5 0 0011.6 13.4l7 7a1 1 0 001.4 0l1.7-1.7a1 1 0 000-1.4z'/>",
  timer: "<path d='M12 4a8 8 0 108 8 8 8 0 00-8-8zm0-2h4V0h-4v2zm1 5h-2v6h5v-2h-3V7z'/>",
  reply: "<path d='M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z'/>",
  edit: "<path d='M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zM20.7 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z'/>",
  copy: "<path d='M16 1H4a2 2 0 00-2 2v14h2V3h12V1zm3 4H8a2 2 0 00-2 2v14a2 2 0 002 2h11a2 2 0 002-2V7a2 2 0 00-2-2zm0 16H8V7h11v14z'/>",
  forward: "<path d='M14 9V5l7 7-7 7v-4.1C9 15.8 5.5 17.4 3 21c1-5 4-10 11-11z'/>",
  image: "<path d='M21 19V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2zM8.5 13.5l2.5 3 3.5-4.5 4.5 6H5l3.5-4.5z'/>",
  camera: "<path d='M9 2L7.2 4H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V6a2 2 0 00-2-2h-3.2L15 2H9zm3 15a5 5 0 110-10 5 5 0 010 10z'/>",
  close: "<path d='M19 6.4L17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z'/>",
  mail: "<path d='M20 4H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V6a2 2 0 00-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z'/>",
  channel: "<path d='M3 10v4a1 1 0 001 1h1l2 5h2l-1.5-5H12l7 4V6l-7 4H4a1 1 0 00-1 1zm18-3.5v11l1.5-1V7.5L21 6.5z'/>",
  call: "<path d='M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C11.4 21 3 12.6 3 3c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.4 0 .8-.2 1L6.6 10.8z'/>",
  globe: "<path d='M12 2a10 10 0 100 20 10 10 0 000-20zm6.9 6h-2.9a15.7 15.7 0 00-1.4-3.6A8 8 0 0118.9 8zM12 4c.8 1.1 1.4 2.5 1.8 4h-3.6c.4-1.5 1-2.9 1.8-4zM4.3 14a8 8 0 010-4h3.3a16.5 16.5 0 000 4H4.3zm.8 2h2.9a15.7 15.7 0 001.4 3.6A8 8 0 015.1 16zM8 8H5.1a8 8 0 014.3-3.6A15.7 15.7 0 008 8zm4 12c-.8-1.1-1.4-2.5-1.8-4h3.6c-.4 1.5-1 2.9-1.8 4zm2.2-6H9.8a14.5 14.5 0 010-4h4.4a14.5 14.5 0 010 4zm.6 5.6a15.7 15.7 0 001.4-3.6h2.9a8 8 0 01-4.3 3.6zM16.4 14a16.5 16.5 0 000-4h3.3a8 8 0 010 4h-3.3z'/>",
  star: "<path d='M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1L12 2z'/>",
  door: "<path d='M10 2v2h8v16h-8v2h10V2H10zm-1 5l-1.4 1.4L10.2 11H2v2h8.2l-2.6 2.6L9 17l5-5-5-5z'/>",
  pin: "<path d='M16 3l-1.4 1.4 1 1L11 11H6l3 3-4 5 5-4 3 3v-5l5.6-4.6 1 1L21 8l-5-5z'/>",
  archive: "<path d='M3 4h18v4H3V4zm1 6h16v10H4V10zm5 3v2h6v-2H9z'/>",
  spam: "<path d='M12 2a10 10 0 100 20 10 10 0 000-20zm0 3a7 7 0 015.7 11L7 6.3A7 7 0 0112 5zM6.3 8L17 18.7A7 7 0 016.3 8z'/>",
  adult: "<path d='M12 2a10 10 0 100 20 10 10 0 000-20zm-2 6h1.2v3.2L13 8h1.4l-2 3 2 3H13l-1.8-2.9V14H10V8z'/>",
  angry: "<path d='M12 2a10 10 0 100 20 10 10 0 000-20zM8.3 9.2l3.2 1.3-3.2 1.3V9.2zm7.4 0v2.6L12.5 10.5l3.2-1.3zM8 16c.7-1.5 2.2-2.5 4-2.5s3.3 1 4 2.5H8z'/>",
  mask: "<path d='M12 3C7 3 3 5 3 9c0 5 4 9 9 9s9-4 9-9c0-4-4-6-9-6zM8.5 12A1.5 1.5 0 1110 10.5 1.5 1.5 0 018.5 12zm7 0A1.5 1.5 0 1117 10.5 1.5 1.5 0 0115.5 12z'/>",
  scale: "<path d='M12 2a1.5 1.5 0 00-1.5 1.5c0 .3.1.6.2.8L4 6v2l3-1-3 6a3 3 0 006 0L7 7l4-1.3V19H7v2h10v-2h-4V5.7L17 7l-3 6a3 3 0 006 0l-3-6 3 1V6l-6.7-1.7c.1-.2.2-.5.2-.8A1.5 1.5 0 0012 2z'/>",
  wrench: "<path d='M21.7 18.3l-7-7a5 5 0 00-6.4-6.4l3.2 3.2-2.1 2.1L6.2 7A5 5 0 0011.6 13.4l7 7a1 1 0 001.4 0l1.7-1.7a1 1 0 000-1.4z'/>",
  hourglass: "<path d='M6 2v6l4 4-4 4v6h12v-6l-4-4 4-4V2H6zm10 15.5V20H8v-2.5l4-4 4 4zM12 10.5l-4-4V4h8v2.5l-4 4z'/>",
  wave: "<path d='M12 2a10 10 0 100 20 10 10 0 000-20zM8 13a4 4 0 008 0H8zm1-4a1.2 1.2 0 100 2.4A1.2 1.2 0 009 9zm6 0a1.2 1.2 0 100 2.4A1.2 1.2 0 0015 9z'/>",
};
function injectIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach((el) => {
    const name = el.dataset.icon;
    if (ICONS[name] && !el.dataset.iconDone) {
      el.innerHTML = `<svg viewBox="0 0 24 24">${ICONS[name]}</svg>`;
      el.dataset.iconDone = "1";
    }
  });
}
document.addEventListener("DOMContentLoaded", () => injectIcons());

/* ===================== الحالة العامة ===================== */
const S = {
  me: null,            // بيانات المستخدم الحالي من Firestore
  uid: null,
  shadowSet: new Set(), // uids المحظورين صامتاً (تُقرأ من siteConfig/shadowBanned)
  chats: [],           // قائمة المحادثات
  usersCache: {},      // كاش بيانات المستخدمين {uid: userDoc}
  userPromises: {},     // يمنع تكرار قراءة نفس المستخدم أثناء رسم القائمة
  currentChat: null,   // {chatId, peer}
  unsubs: { chats: null, messages: null, peer: null, typing: null, status: null },
  replyTo: null,       // الرسالة الجاري الرد عليها
  editingMsg: null,    // الرسالة الجاري تعديلها
  selectedMsg: null,   // الرسالة المحددة بالضغط المطول
  oldestDoc: null,     // للـ pagination
  statuses: {},        // {uid: [items]}
  forwardMsg: null,
  typingTimer: null,
  recorder: null,
  recChunks: [],
  recTimer: null,
  recStart: 0,
  recCancelled: false,
  statusColor: 0,
  statusImgFile: null,
  viewerQueue: [],
  viewerIndex: 0,
  viewerTimer: null,
};

const STATUS_COLORS = [
  "linear-gradient(145deg, #5EA9FF 0%, #2E6BFF 50%, #1B4FD6 100%)",
  "linear-gradient(145deg, #9D50FF 0%, #6A11CB 100%)",
  "linear-gradient(145deg, #11998E 0%, #38EF7D 100%)",
  "linear-gradient(145deg, #FF6FB5 0%, #E64980 55%, #B5179E 100%)",
  "linear-gradient(145deg, #FFB347 0%, #FF7E5F 100%)",
  "linear-gradient(145deg, #F5576C 0%, #F093FB 100%)",
  "linear-gradient(145deg, #232526 0%, #414345 100%)",
  "linear-gradient(145deg, #0F2027 0%, #203A43 50%, #2C5364 100%)",
  "linear-gradient(145deg, #FDC830 0%, #F37335 100%)",
  "linear-gradient(145deg, #4E54C8 0%, #8F94FB 100%)",
];
const $ = (id) => document.getElementById(id);
const qs = (sel, el = document) => el.querySelector(sel);
const qsa = (sel, el = document) => [...el.querySelectorAll(sel)];

/* ===================== أدوات مساعدة ===================== */

// صورة افتراضية بالحرف الأول من الاسم
function defaultAvatar(name) {
  const ch = (name || "؟").trim()[0] || "؟";
  const colors = ["#00A884", "#7c4dff", "#e91e63", "#ff9800", "#03a9f4", "#8bc34a"];
  const c = colors[(ch.charCodeAt(0) || 0) % colors.length];
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='${c}'/><text x='50' y='50' font-size='44' fill='#fff' text-anchor='middle' dominant-baseline='central' font-family='sans-serif'>${ch}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
function avatarOf(u) {
  if (u && u.deleted) {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='#5A6270'/><text x='50' y='54' font-size='40' text-anchor='middle' dominant-baseline='central'>🚫</text></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  return (u && u.photo) ? u.photo : defaultAvatar(u && u.name);
}
// اسم جهة الاتصال المخصص (يخصّني أنا بس، ما يأثر على أي حد ثاني) —
// يتفحّص S.me.contacts أولاً، وإلا يرجع الاسم الحقيقي
function displayNameOf(u) {
  if (!u) return "";
  const custom = S.me && S.me.contacts && u.uid && S.me.contacts[u.uid];
  return custom || u.name || "";
}

// تفضيلات الإشعارات (صوت/اهتزاز/معاينة) — قراءة آمنة حتى لا تتعطل الصفحة
// إذا تلفت قيمة localStorage أو كانت قديمة، نرجع إلى الإعدادات الافتراضية.
let savedPrefs = {};
try {
  const rawPrefs = localStorage.getItem("uruk-prefs");
  savedPrefs = rawPrefs ? (JSON.parse(rawPrefs) || {}) : {};
} catch (e) {
  console.warn("prefs-reset:", e);
}
const PREFS = Object.assign({sound:true,vibrate:true,preview:true,ringtone:"classic"}, savedPrefs);
if (!PREFS.ringtone) PREFS.ringtone = "classic";
function savePrefs() { localStorage.setItem("uruk-prefs", JSON.stringify(PREFS)); }

// اهتزاز خفيف (حسب التفضيلات)
function vibrate(ms = 20) { if (PREFS.vibrate && navigator.vibrate) navigator.vibrate(ms); }

// Toast
let toastTimer;
function toast(msg, type, persist) {
  const t = $("toast");
  t.textContent = msg; t.classList.remove("hidden");
  clearTimeout(toastTimer);
  if (!persist) toastTimer = setTimeout(() => t.classList.add("hidden"), 2400);
  return t;
}
function updateToast(handle, msg, autoHide = true) {
  if (!handle) return;
  handle.textContent = msg;
  clearTimeout(toastTimer);
  if (autoHide) toastTimer = setTimeout(() => handle.classList.add("hidden"), 2000);
}

/* ============================================================
   نافذة تأكيد مخصّصة بتصميم أوروك — بديل مطابق الوظيفة لـ confirm()
   الافتراضي بالمتصفح (نفس النمط: await customConfirm(msg) → true/false)
   لكن بمظهر يحترم الثيم الداكن/الفاتح وهوية التطبيق بدل نافذة النظام.
   ============================================================ */
function customConfirm(message, opts = {}) {
  const { title = "تأكيد", danger = false, confirmText = "تأكيد", cancelText = "إلغاء" } = opts;
  return new Promise((resolve) => {
    const backdrop = document.createElement("div");
    backdrop.className = "confirm-modal-backdrop";
    backdrop.innerHTML = `
      <div class="confirm-modal-card${danger ? " danger" : ""}">
        <div class="confirm-modal-title">${escapeHtml(title)}</div>
        <div class="confirm-modal-msg">${escapeHtml(message)}</div>
        <div class="confirm-modal-actions">
          <button type="button" class="confirm-modal-cancel">${escapeHtml(cancelText)}</button>
          <button type="button" class="confirm-modal-confirm">${escapeHtml(confirmText)}</button>
        </div>
      </div>`;
    document.body.appendChild(backdrop);
    const finish = (result) => { backdrop.remove(); resolve(result); };
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) finish(false); });
    backdrop.querySelector(".confirm-modal-cancel").addEventListener("click", () => finish(false));
    backdrop.querySelector(".confirm-modal-confirm").addEventListener("click", () => finish(true));
  });
}

/* ============================================================
   علامة إشعار مميزة لغير المقروء — عنوان التبويب + أيقونته + شارة PWA
   تشتغل حتى لو التبويب مو مفتوح قدامك، وتنعكس فوراً مع كل تحديث لحظي
   ============================================================ */
const APP_TITLE = "أوروك";
const FAVICON_PLAIN = document.getElementById("app-favicon") ? document.getElementById("app-favicon").href : "";
// نفس الأيقونة + نقطة حمراء بالزاوية (مثل واتساب ويب) — نبنيها كـ SVG بدون أي ملفات خارجية
const FAVICON_BADGE = "data:image/svg+xml," + encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'>
     <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#2E6BFF'/><stop offset='1' stop-color='#1B4FD6'/></linearGradient></defs>
     <rect width='100' height='100' rx='24' fill='url(#g)'/>
     <rect x='18' y='64' width='64' height='9' rx='2' fill='white'/>
     <rect x='26' y='53' width='48' height='9' rx='2' fill='white'/>
     <rect x='35' y='42' width='30' height='9' rx='2' fill='white'/>
     <rect x='43' y='33' width='14' height='8' rx='1.5' fill='white'/>
     <path d='M50 73 v-7 a5 5 0 0 1 10 0 v7 z' fill='url(#g)'/>
     <circle cx='50' cy='79' r='3' fill='white'/>
     <circle cx='80' cy='20' r='19' fill='#EC4B3D' stroke='#fff' stroke-width='4'/>
   </svg>`
);

function updateFavicon(hasUnread) {
  const link = $("app-favicon");
  if (link) link.href = hasUnread ? FAVICON_BADGE : FAVICON_PLAIN;
}

// يُحسب من S.chats الحالية (تُستدعى بعد كل تحديث لحظي بقائمة المحادثات)
function updateUnreadIndicators() {
  const muted = (S.me && S.me.muted) || [];
  let total = 0;
  for (const c of (S.chats || [])) {
    if (muted.includes(c.id)) continue; // المكتوم ما يدخل بالعدّاد الظاهر
    total += (c.unread && c.unread[S.uid]) || 0;
  }
  document.title = total > 0 ? `(${total}) ${APP_TITLE}` : APP_TITLE;
  updateFavicon(total > 0);
  // شارة على أيقونة التطبيق نفسها لو مثبّت كـ PWA (يدعمها كروم/إيدج على الكمبيوتر والأندرويد)
  if ("setAppBadge" in navigator) {
    if (total > 0) navigator.setAppBadge(total).catch(() => {});
    else navigator.clearAppBadge().catch(() => {});
  }
}

// أصوات إرسال/استلام (WebAudio — بدون ملفات خارجية)
let audioCtx;
function playTone(type) {
  if (!PREFS.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.connect(g); g.connect(audioCtx.destination);
    o.type = "sine";
    if (type === "send") { o.frequency.setValueAtTime(880, audioCtx.currentTime); o.frequency.exponentialRampToValueAtTime(1320, audioCtx.currentTime + .08); }
    else { o.frequency.setValueAtTime(660, audioCtx.currentTime); o.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + .12); }
    g.gain.setValueAtTime(.12, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, audioCtx.currentTime + .18);
    o.start(); o.stop(audioCtx.currentTime + .2);
  } catch (e) { }
}

// تنسيق الوقت والتاريخ
function fmtTime(ts) {
  if (!ts) return "";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleTimeString("ar-IQ", { hour: "numeric", minute: "2-digit" });
}
function dayKey(ts) {
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toDateString();
}
function fmtDay(ts) {
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  const today = new Date(), yest = new Date(Date.now() - 864e5);
  if (d.toDateString() === today.toDateString()) return "اليوم";
  if (d.toDateString() === yest.toDateString()) return "أمس";
  return d.toLocaleDateString("ar-IQ", { day: "numeric", month: "long", year: "numeric" });
}
function fmtLastSeen(ts) {
  if (!ts) return "";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  const today = new Date(), yest = new Date(Date.now() - 864e5);
  const t = d.toLocaleTimeString("ar-IQ", { hour: "numeric", minute: "2-digit" });
  if (d.toDateString() === today.toDateString()) return `آخر ظهور اليوم في ${t}`;
  if (d.toDateString() === yest.toDateString()) return `آخر ظهور أمس في ${t}`;
  return `آخر ظهور ${d.toLocaleDateString("ar-IQ")} في ${t}`;
}
function fmtChatTime(ts) {
  if (!ts) return "";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  const today = new Date(), yest = new Date(Date.now() - 864e5);
  if (d.toDateString() === today.toDateString()) return fmtTime(ts);
  if (d.toDateString() === yest.toDateString()) return "أمس";
  return d.toLocaleDateString("ar-IQ");
}

// معرّف المحادثة بين طرفين (ثابت مهما كان الترتيب)
function chatIdOf(a, b) { return [a, b].sort().join("_"); }

// وصف آخر رسالة في قائمة المحادثات
function lastMsgLabel(m) {
  if (!m) return "";
  if (m.type === "deleted") return "🚫 تم حذف هذه الرسالة";
  if (m.type === "image") return "📷 صورة";
  if (m.type === "video") return "🎥 فيديو";
  if (m.type === "audio") return "🎤 رسالة صوتية";
  if (m.type === "file") return "📄 ملف";
  return m.text || "";
}

// ضغط الصور قبل الرفع (canvas)
function compressImage(file, maxW = 1280, quality = .8) {
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxW / img.width);
      const cv = document.createElement("canvas");
      cv.width = img.width * scale; cv.height = img.height * scale;
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      cv.toBlob((b) => res(b || file), "image/jpeg", quality);
    };
    img.onerror = () => res(file);
    img.src = URL.createObjectURL(file);
  });
}

// رفع حقيقي إلى Firebase Storage (كانت الملفات تُحوَّل base64 وتُخزَّن في Firestore
// بحد 650KB بسبب اعتقاد قديم بعدم توفر Storage — وهذا كان سبب فشل رفع الملفات/الصور
// من الجوال. الآن نستخدم Storage فعليًا، وقواعده (storage.rules) جاهزة أصلاً بنفس المسارات).
const MAX_MEDIA_BYTES = 1.5 * 1024 * 1024; // هدف ضغط الصور (جودة أفضل، ليس حدًا صارمًا)
function blobToDataUrl(blob) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = () => rej(new Error("read failed"));
    r.readAsDataURL(blob);
  });
}
// تنزيل ملف (صورة/صوت/مستند) لمجلد التنزيلات بالجهاز.
// نجيب المحتوى كـ blob محلي أول (بدل رابط مباشر) عشان يشتغل التنزيل
// الفعلي بالمتصفح حتى لو الملف من نطاق مختلف (Firebase Storage)
async function downloadFile(url, filename) {
  const t = toast("جارٍ تجهيز الملف للتنزيل...", "", true);
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("fetch failed: " + res.status);
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = blobUrl; a.download = filename || "uruk-file";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
    updateToast(t, "تم الحفظ بمجلد التنزيلات ✓");
  } catch (e) {
    console.error("download:", e);
    // فشل جلب الـ blob (مثلاً CORS) — نفتح الرابط مباشرة كخيار احتياطي
    updateToast(t, "تعذّر التنزيل المباشر — بيُفتح بتبويب جديد");
    window.open(url, "_blank");
  }
}
// رفع مباشر من المتصفح إلى Vercel Blob (بدل Firebase Storage).
// الآلية: خادمنا (api/blob-upload.js) يتحقق من هوية المستخدم (Firebase ID
// Token) وصلاحية المسار المطلوب، ثم يصدر توكن رفع مؤقت — والملف نفسه
// يروح مباشرة من المتصفح لخوادم Vercel Blob (ما يمر عبر خادمنا).
async function uploadTo(path, blob, onProgress) {
  if (!window.vercelBlobUpload) {
    throw Object.assign(new Error("blob client not loaded"), { code: "upload/client-missing" });
  }
  const idToken = await auth.currentUser.getIdToken();
  let lastProgressAt = Date.now();

  const uploadPromise = window.vercelBlobUpload(path, blob, {
    access: "public",
    handleUploadUrl: `${OTP_API_BASE}/api/blob-upload`,
    clientPayload: JSON.stringify({ idToken }),
    contentType: blob.type || "application/octet-stream",
    onUploadProgress: (ev) => {
      lastProgressAt = Date.now();
      if (onProgress) onProgress(ev.percentage / 100);
    },
  }).then((result) => result.url);

  // نفس حماية المهلة الزمنية السابقة: ١٥ ثانية بدون أي تقدّم = علق فعلاً،
  // ٩٠ ثانية سقف كلي حتى لو التقدّم متقطّع
  const watchdog = new Promise((_, reject) => {
    const start = Date.now();
    const interval = setInterval(() => {
      const now = Date.now();
      if (now - lastProgressAt > 15000) {
        clearInterval(interval);
        reject(Object.assign(new Error("stalled"), { code: "upload/stalled" }));
      } else if (now - start > 90000) {
        clearInterval(interval);
        reject(Object.assign(new Error("too long"), { code: "upload/too-long" }));
      }
    }, 1000);
    uploadPromise.finally(() => clearInterval(interval));
  });

  return Promise.race([uploadPromise, watchdog]);
}
// ضغط تكراري حتى ينزل الحجم لحد معقول (جودة/سرعة) — ليس شرطًا للرفع بعد الآن
async function compressToFit(file, startW = 900, startQ = .65) {
  let w = startW, q = startQ, blob = await compressImage(file, w, q);
  while (blob.size > MAX_MEDIA_BYTES && q > .25) {
    q -= .12; w = Math.max(480, w - 150);
    blob = await compressImage(file, w, q);
  }
  return blob;
}

// جلب بيانات مستخدم مع كاش وطلب واحد مشترك — يقلل قراءات Firestore أثناء رسم القائمة
async function getUser(uid) {
  if (!uid) return { name: "مستخدم", photo: "", deleted: true, online: false };
  if (S.usersCache[uid]) return S.usersCache[uid];
  if (S.userPromises[uid]) return S.userPromises[uid];
  S.userPromises[uid] = db.collection("users").doc(uid).get()
    .then((doc) => {
      const u = doc.exists ? { uid, ...doc.data() } : { uid, name: "حساب محذوف", photo: "", deleted: true, online: false };
      S.usersCache[uid] = u;
      return u;
    })
    .catch((err) => {
      console.warn("user-load:", uid, err);
      return { uid, name: "مستخدم", photo: "", deleted: false, online: false };
    })
    .finally(() => { delete S.userPromises[uid]; });
  return S.userPromises[uid];
}

function escapeHtml(s) {
  return (s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
// روابط قابلة للضغط داخل نص الرسالة. نشتغل على النص بعد ما يتهرّب (escapeHtml)
// حتى نضمن ما فيه أي فرصة حقن HTML عبر رابط مزيّف بنص الرسالة.
// على تطبيق الأندرويد: shouldOverrideUrlLoading بـMainActivity.kt يفتح أي
// رابط خارجي بـIntent.ACTION_VIEW تلقائياً — يوتيوب/فيسبوك/إنستغرام بيفتحوا
// بتطبيقهم الأصلي لو مثبتين، بدون أي تعديل إضافي على كود الأندرويد.
const URL_RE = /(https?:\/\/[^\s<]+[^\s<.,:;!?'")\]}])/gi;
function linkifyHtml(escapedText) {
  return escapedText.replace(URL_RE, (url) => `<a href="${url}" target="_blank" rel="noopener noreferrer" class="msg-link">${url}</a>`);
}

/* ============================================================
   تفاعلات الرسائل/المنشورات — بنية موحّدة: reactions: { "👍": [uid,...] }
   ============================================================ */
function buildReactionsHtml(reactions, containerClass) {
  const entries = Object.entries(reactions || {}).filter(([, arr]) => arr && arr.length);
  if (!entries.length) return "";
  return `<div class="${containerClass}">` + entries.map(([emoji, arr]) => {
    const mine = arr.includes(S.uid);
    return `<span class="reaction-pill ${mine ? "mine" : ""}" data-emoji="${emoji}">${emoji} ${arr.length}</span>`;
  }).join("") + `</div>`;
}
async function toggleReaction(ref, currentReactions, emoji) {
  const arr = (currentReactions && currentReactions[emoji]) || [];
  const mine = arr.includes(S.uid);
  const FV = firebase.firestore.FieldValue;
  try {
    await ref.update({ [`reactions.${emoji}`]: mine ? FV.arrayRemove(S.uid) : FV.arrayUnion(S.uid) });
  } catch (e) { toast("تعذّر إضافة التفاعل"); console.error(e); }
}
// ضغط على شرائح التفاعل المعروضة تحت الفقاعة يبدّل تفاعلك مباشرة (بدون فتح القائمة)
function wireReactionPills(el, ref, reactions) {
  qsa(".reaction-pill", el).forEach((pill) => {
    pill.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleReaction(ref, reactions, pill.dataset.emoji);
    });
  });
}

/* ===================== التنقل بين الشاشات ===================== */
// شاشات "قسم الإعدادات" على الكمبيوتر تحتل نفس عمود الشريط الجانبي — لازم
// تُقفل من بعضها تلقائياً حتى ما تتكدّس فوق بعض (السبب اللي كان يخلي القائمة
// الكاملة تبقى ظاهرة خلف أي شاشة فرعية جديدة).
const SETTINGS_LANE_SCREENS = [
  "settings-screen", "newchat-screen", "profile-screen", "forward-screen", "channel-create-screen",
  "account-security-screen", "sessions-screen", "twofa-screen", "pin-create-screen", "pin-verify-screen",
  "security-log-screen", "trusted-devices-screen",
  "email-screen", "phone-screen", "password-screen", "totp-setup-screen", "recovery-codes-screen",
  "ringtone-screen",
];
function openScreen(id) {
  // أي شاشة بنفس "ممر" الإعدادات تقفل بقية الممر فوراً بدون أنيميشن (تبديل سلس بلا وميض)
  if (SETTINGS_LANE_SCREENS.includes(id)) {
    SETTINGS_LANE_SCREENS.forEach((laneId) => {
      if (laneId === id) return;
      const el = $(laneId);
      if (el && el.classList.contains("open")) { el.classList.remove("open"); el.classList.add("hidden"); }
    });
  }
  const el = $(id);
  el.classList.remove("hidden");
  requestAnimationFrame(() => el.classList.add("open"));
  history.pushState({ screen: id }, "");
}
function closeScreen(id) {
  const el = $(id);
  el.classList.remove("open");
  setTimeout(() => el.classList.add("hidden"), 280);
}
// زر الرجوع في النظام يغلق الشاشة المفتوحة
window.addEventListener("popstate", () => {
  const open = qs(".screen.slide.open");
  if (open) {
    open.classList.remove("open");
    setTimeout(() => open.classList.add("hidden"), 280);
    if (open.id === "chat-screen") leaveChat();
  }
  closeAllSheets();
});
qsa("[data-back]").forEach((b) => b.addEventListener("click", () => history.back()));

function closeAllSheets() {
  qsa(".sheet, .dropdown").forEach((s) => s.classList.add("hidden"));
  $("sheet-backdrop").classList.add("hidden");
}
function openSheet(id) {
  injectIcons($(id)); // نضمن ظهور أيقونات SVG لأي أزرار داخل الورقة
  $(id).classList.remove("hidden");
  $("sheet-backdrop").classList.remove("hidden");
}
$("sheet-backdrop").addEventListener("click", closeAllSheets);

/* ===================== منع طابع الويب ===================== */
document.addEventListener("contextmenu", (e) => {
  if (!e.target.closest("input, textarea")) e.preventDefault();
});
document.addEventListener("gesturestart", (e) => e.preventDefault());
document.addEventListener("dblclick", (e) => e.preventDefault());

/* ===================== حالة الاتصال بالإنترنت ===================== */
window.addEventListener("online", () => $("offline-bar").classList.add("hidden"));
window.addEventListener("offline", () => $("offline-bar").classList.remove("hidden"));
if (!navigator.onLine) $("offline-bar").classList.remove("hidden");

/* ===================== الثيم وحجم الخط ===================== */
// أوضاع الثيم المتاحة: auto / light / dark (الأصلية) + amoled / sepia (جديدة).
// amoled = داكن + أسود عميق فوقه (يرث كل تنسيقات body.dark الحالية).
// sepia = وضع فاتح دافئ مستقل، بدون class دارك.
const THEME_SUB_TEXT = {
  auto: "تلقائي حسب النظام", light: "فاتح", dark: "داكن",
  amoled: "أسود عميق — يوفّر بطارية شاشات AMOLED", sepia: "سيبيا دافئ — مريح للعين بالقراءة الطويلة",
};
function applyTheme() {
  const mode = localStorage.getItem("sada-theme") || "auto";
  const sysDark = matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = mode === "dark" || mode === "amoled" || (mode === "auto" && sysDark);
  document.body.classList.toggle("dark", dark);
  document.body.classList.toggle("amoled", mode === "amoled");
  document.body.classList.toggle("sepia", mode === "sepia");
  const metaColor = mode === "amoled" ? "#000000" : mode === "sepia" ? "#F4ECD8" : dark ? "#17212B" : "#FFFFFF";
  $("theme-color-meta").content = metaColor;
  $("dark-mode-select").value = mode;
  const sub = $("dark-mode-sub"); if (sub) sub.textContent = THEME_SUB_TEXT[mode] || THEME_SUB_TEXT.auto;
}
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);
$("dark-mode-select").addEventListener("change", (e) => {
  localStorage.setItem("sada-theme", e.target.value); applyTheme();
});
const VALID_FONT_SIZES = ["14", "16", "18"];
function applyFontSize() {
  let fs = localStorage.getItem("sada-font") || "16";
  if (!VALID_FONT_SIZES.includes(fs)) fs = "16"; // حماية من أي قيمة تالفة بـlocalStorage (كانت أكبر مخاطرة معروفة لحجم خط ضخم غير مقصود)
  document.documentElement.style.setProperty("--msg-font", fs + "px");
  $("font-size-select").value = fs;
}
$("font-size-select").addEventListener("change", (e) => {
  localStorage.setItem("sada-font", e.target.value); applyFontSize();
});

/* ===================== لون التطبيق (Accent Picker) ===================== */
const ACCENT_CHOICES = ["default", "cyan", "purple", "coral", "green", "gold"];
function applyAccent() {
  const accent = localStorage.getItem("sada-accent") || "default";
  if (accent === "default") document.body.removeAttribute("data-accent");
  else document.body.setAttribute("data-accent", accent);
  qsa(".accent-swatch", $("accent-swatches")).forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.accent === accent);
  });
}
const accentWrap = $("accent-swatches");
if (accentWrap) {
  accentWrap.addEventListener("click", (e) => {
    const btn = e.target.closest(".accent-swatch"); if (!btn) return;
    localStorage.setItem("sada-accent", btn.dataset.accent); applyAccent(); vibrate(15);
  });
}

applyTheme(); applyFontSize(); applyAccent();

/* ===================== المصادقة (بريد إلكتروني + كلمة مرور) ===================== */

/* تبديل تبويبي دخول/حساب جديد */
// التنقّل بين شاشات الدخول (ترحيب → دخول/تسجيل/هاتف، ورجوع)
// حركة ارتفاع سلسة للبطاقة عند تبديل محتوى مختلف الطول (تمنع "القفزة" المفاجئة)
function morphFormHeight(mutateFn) {
  const form = document.querySelector(".login-form");
  const fromHeight = form ? form.offsetHeight : 0;
  mutateFn();
  if (!form) return;
  const toHeight = form.scrollHeight;
  form.style.transition = "none";
  form.style.height = fromHeight + "px";
  form.style.overflow = "hidden";
  void form.offsetHeight; // نجبر إعادة الرسم قبل الحركة (وإلا المتصفح يدمج القيمتين)
  form.style.transition = "height .28s cubic-bezier(.32,.72,.35,1)";
  form.style.height = toHeight + "px";
  clearTimeout(form._heightResetT);
  form._heightResetT = setTimeout(() => {
    form.style.height = "auto"; form.style.overflow = ""; form.style.transition = "";
  }, 300);
}

function showAuthPane(which) {
  morphFormHeight(() => {
    ["welcome", "signin", "signup", "phone", "phone-signup"].forEach((p) => {
      const el = $("auth-" + p);
      if (el) el.classList.toggle("hidden", p !== which);
    });
    // نصفّر رسائل الأخطاء عند التنقل
    ["signin-msg", "signup-msg", "phone-msg", "phone-code-msg", "signup-phone-msg", "recover-msg"].forEach((id) => {
      const el = $(id); if (el) el.classList.add("hidden");
    });
    // نضمن ظهور نموذج التسجيل (لا خطوة الكود) عند دخول شاشة التسجيل من جديد
    if (which === "phone-signup" && typeof showSignupStep === "function") showSignupStep("form");
  });
}
qsa("[data-go]").forEach((btn) => {
  btn.addEventListener("click", () => showAuthPane(btn.dataset.go));
});

/* ===================== قائمة خيارات شاشة الترحيب (دعم) ===================== */
$("welcome-menu-btn").addEventListener("click", () => openSheet("welcome-menu-sheet"));
let supportTicketCategory = null;
$("open-support-btn").addEventListener("click", () => {
  closeAllSheets();
  supportTicketCategory = null;
  $("support-message").value = "";
  $("support-msg").classList.add("hidden");
  openSheet("support-sheet");
});
$("totp-login-support-btn").addEventListener("click", () => {
  ["rq-name", "rq-username", "rq-phone", "rq-joindate", "rq-device", "rq-details"].forEach((id) => { $(id).value = ""; });
  $("rq-name").value = (S.me && S.me.name) || "";
  $("rq-username").value = (S.me && S.me.username) || "";
  $("rq-phone").value = (S.me && S.me.phone) || "";
  $("totp-recovery-form").classList.remove("hidden");
  $("totp-recovery-done").classList.add("hidden");
  $("totp-recovery-msg").classList.add("hidden");
  openSheet("totp-recovery-sheet");
});
async function submitTotpRecoveryRequest() {
  const answers = {
    name: $("rq-name").value.trim(),
    username: $("rq-username").value.trim(),
    phone: $("rq-phone").value.trim(),
    approxJoinDate: $("rq-joindate").value.trim(),
    device: $("rq-device").value.trim(),
    details: $("rq-details").value.trim(),
  };
  if (!answers.name || !answers.username) return showMsg("totp-recovery-msg", "اكتب اسمك ومعرّفك على الأقل", false);
  const btn = $("totp-recovery-send-btn"); btn.disabled = true; btn.textContent = "جارٍ الإرسال...";
  const message = `🔐 طلب استرداد التحقق بخطوتين\n— الاسم: ${answers.name}\n— المعرّف: @${answers.username}\n— الهاتف: ${answers.phone || "—"}\n— تاريخ الانضمام تقريباً: ${answers.approxJoinDate || "—"}\n— الجهاز المعتاد: ${answers.device || "—"}\n— تفاصيل إضافية: ${answers.details || "—"}`;
  const ok = await sendSupportTicket(message, "totp", answers);
  if (ok) {
    $("totp-recovery-form").classList.add("hidden");
    $("totp-recovery-done").classList.remove("hidden");
  } else {
    showMsg("totp-recovery-msg", "تعذّر الإرسال، حاول لاحقاً", false);
  }
  btn.disabled = false; btn.textContent = "إرسال الطلب للدعم";
}
$("totp-recovery-send-btn").addEventListener("click", submitTotpRecoveryRequest);
qsa("#totp-recovery-sheet [data-close-sheet]").forEach((b) => b.addEventListener("click", () => closeAllSheets()));
$("support-send-btn").addEventListener("click", async () => {
  const msg = $("support-message").value.trim();
  if (!msg) return showMsg("support-msg", "اكتب رسالتك أولاً", false);
  const btn = $("support-send-btn"); btn.disabled = true; btn.textContent = "جارٍ الإرسال...";
  const ok = await sendSupportTicket(msg, supportTicketCategory);
  if (ok) {
    showMsg("support-msg", "تم إرسال رسالتك ✓ بيتواصل معك الدعم قريباً", true);
    setTimeout(() => closeAllSheets(), 1400);
  } else {
    showMsg("support-msg", "تعذّر الإرسال، حاول لاحقاً", false);
  }
  btn.disabled = false; btn.textContent = "إرسال";
});
// إرسال تذكرة دعم — يعمل حتى قبل تسجيل الدخول (دخول مؤقت مجهول، يُنهى فور الإرسال)
async function sendSupportTicket(message, category, structuredAnswers) {
  S.suppressAuthRouting = true; // يمنع أي توجيه تلقائي أثناء الدخول المؤقت
  let createdAnon = false;
  try {
    let user = auth.currentUser;
    if (!user) { const cred = await auth.signInAnonymously(); user = cred.user; createdAnon = true; }
    const cfgSnap = await db.collection("siteConfig").doc("main").get();
    const adminUid = cfgSnap.exists ? cfgSnap.data().adminUid : null;
    if (!adminUid) return false;
    const chatId = chatIdOf(user.uid, adminUid);
    const FV = firebase.firestore.FieldValue;
    const chatPatch = {
      members: [user.uid, adminUid],
      lastMessage: { text: message, senderId: user.uid },
      lastTime: FV.serverTimestamp(),
      unread: { [adminUid]: 1 },
      isSupportTicket: true,
    };
    // علامة دائمة (ما تُلغى لاحقاً) — تساعد الإدارة تفرز طلبات التحقق
    // بخطوتين عن باقي الدعم العام بضغطة وحدة، حتى لو المحادثة استمرت لمواضيع ثانية
    if (category === "totp") {
      chatPatch.totpSupportRequested = true;
      chatPatch.totpRequestStatus = "pending"; // pending | approved | rejected
      chatPatch.totpRequestAt = FV.serverTimestamp();
      if (structuredAnswers) chatPatch.totpRequestAnswers = structuredAnswers;
    }
    await db.collection("chats").doc(chatId).set(chatPatch, { merge: true });
    await db.collection("chats").doc(chatId).collection("messages").add({
      text: message, senderId: user.uid, type: "text",
      time: FV.serverTimestamp(), status: "sent",
    });
    return true;
  } catch (e) {
    console.error("support ticket:", e);
    return false;
  } finally {
    if (createdAnon) { try { await auth.signOut(); } catch (e) {} }
    S.suppressAuthRouting = false;
  }
}

/* ===================== الدخول بحساب Google ===================== */
$("google-signin-btn").addEventListener("click", async () => {
  const btn = $("google-signin-btn"); btn.disabled = true;
  // داخل تطبيق أندرويد (WebView): Google يمنع تسجيل الدخول العادي داخل WebView
  // لأسباب أمنية، فنستخدم الجسر الأصلي بدلاً منه (يفتح قائمة حسابات الجهاز فعلياً)
  if (typeof AndroidBridge !== "undefined" && AndroidBridge.signInWithGoogle) {
    AndroidBridge.signInWithGoogle();
    // onNativeGoogleSignIn / onNativeGoogleSignInError يكمّلون العملية أدناه
    return; // نترك btn.disabled=true لحين استلام النتيجة، يمنع نقرات مكررة
  }
  try {
    const provider = new firebase.auth.GoogleAuthProvider();
    await auth.signInWithPopup(provider);
    // onAuthStateChanged يكمّل التوجيه تلقائياً (حساب جديد → شاشة الإعداد، حساب موجود → دخول مباشر)
  } catch (e) {
    if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") {
      toast("تعذّر الدخول عبر Google" + (e.code ? ": " + e.code : ""));
    }
  } finally { btn.disabled = false; }
});

// يستدعيها تطبيق أندرويد الأصلي بعد نجاح اختيار الحساب من القائمة الأصلية
window.onNativeGoogleSignIn = async (idToken) => {
  const btn = $("google-signin-btn");
  try {
    const cred = firebase.auth.GoogleAuthProvider.credential(idToken);
    await auth.signInWithCredential(cred);
    // onAuthStateChanged يكمّل التوجيه تلقائياً من هنا
  } catch (e) {
    console.error("native google sign-in:", e.code || e.message);
    toast("تعذّر إكمال الدخول عبر Google" + (e.code ? ": " + e.code : ""));
  } finally { if (btn) btn.disabled = false; }
};
window.onNativeGoogleSignInError = () => {
  const btn = $("google-signin-btn"); if (btn) btn.disabled = false;
};

// دخول الإدارة يبقى مخفياً عن كل المستخدمين إلا عبر رابط /admin تحديداً
// (نتحقق من المسار مباشرة هنا لأن S.isAdminRoute لم يُضبط بعد بهذه المرحلة من التحميل)
if (location.pathname.replace(/\/$/, "") === "/admin") { const a = $("admin-email-login-open"); if (a) a.classList.remove("hidden"); }

function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
function showMsg(id, text, ok) {
  const el = $(id);
  el.textContent = text;
  el.className = "email-login-msg " + (ok ? "ok" : "err");
}
// إبراز الحقل المسؤول عن الخطأ مباشرة (حدود حمراء + اهتزاز) — تجربة أوضح من رسالة عامة بس
function markFieldError(id) {
  const el = $(id);
  if (!el) return;
  el.classList.add("field-error");
  el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake");
  el.addEventListener("input", function clearErr() { el.classList.remove("field-error"); el.removeEventListener("input", clearErr); }, { once: true });
}

/* ============================================================
   الدخول برقم الهاتف عبر Twilio Verify (عبر خادم آمن)
   الواجهة لا تلمس أي مفتاح Twilio — فقط تنادي خادمنا الذي يخفيها.
   ============================================================ */
const PhoneAuth = { phone: null, resendInt: null, sending: false, verifying: false, pendingPassword: null, pendingRecoveryEmail: null, authEmail: null, resetMode: false };
const PHONE_EMAIL_DOMAIN = "uruk.local"; // نطاق داخلي غير حقيقي — بريد اصطناعي حين لا يوجد بريد استرداد
let signupFormShownAt = 0; // لفحص "أسرع من إنسان" البسيط ضد البوتات

function fullPhoneE164From(countryId, numberId) {
  const cc = $(countryId).value;
  let n = $(numberId).value.replace(/[^\d]/g, "");
  n = n.replace(/^0+/, ""); // نحذف الصفر المحلي إن وُجد
  return cc + n;
}

/* ============================================================
   تسجيل الدخول برقم الهاتف — شاشة واحدة (رقم + كلمة سر معاً)
   ============================================================ */
$("phone-login-btn").addEventListener("click", async () => {
  if (PhoneAuth.sending) return;
  const phone = fullPhoneE164From("phone-country", "phone-number");
  const pass = $("phone-login-password").value;
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) { markFieldError("phone-number"); return showMsg("phone-msg", "أدخل رقماً صحيحاً", false); }
  if (!pass) { markFieldError("phone-login-password"); return showMsg("phone-msg", "أدخل كلمة السر", false); }

  PhoneAuth.sending = true; PhoneAuth.phone = phone;
  const btn = $("phone-login-btn"); btn.disabled = true; btn.textContent = "جارٍ الدخول...";
  try {
    // نحدّد بريد الدخول الفعلي المرتبط بهذا الرقم (اصطناعي أو بريد استرداد حقيقي)
    const st = await fetch(`${OTP_API_BASE}/api/phone-status`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    }).then((r) => r.json()).catch(() => null);

    if (!st || !st.exists) {
      markFieldError("phone-number");
      showMsg("phone-msg", "لا يوجد حساب بهذا الرقم — أنشئ حساباً جديداً", false);
      return;
    }
    if (!st.hasPassword) {
      showMsg("phone-msg", "هذا الحساب غير مكتمل الإعداد، تواصل مع الدعم", false);
      return;
    }
    PhoneAuth.authEmail = st.authEmail;
    await auth.signInWithEmailAndPassword(st.authEmail, pass);
    // onAuthStateChanged يكمّل التوجيه تلقائياً
  } catch (e) {
    markFieldError("phone-login-password");
    const msg = e.code === "auth/wrong-password" || e.code === "auth/invalid-credential" ? "كلمة السر غير صحيحة"
      : e.code === "auth/too-many-requests" ? "محاولات كثيرة، حاول لاحقاً"
      : "تعذّر الدخول: " + (e.code || e.message || "");
    showMsg("phone-msg", msg, false);
  } finally {
    PhoneAuth.sending = false; btn.disabled = false; btn.textContent = "تسجيل الدخول";
  }
});
$("phone-login-password").addEventListener("keydown", (e) => { if (e.key === "Enter") $("phone-login-btn").click(); });
$("goto-phone-signup").addEventListener("click", () => showAuthPane("phone-signup"));

/* ============================================================
   إنشاء حساب جديد برقم الهاتف — رقم + كلمة سر + تأكيد
   + تحقق "لست روبوت" (خانة + حقل مصيدة مخفي + فحص توقيت)
   + توثيق SMS اختياري لمن يريد تأكيداً إضافياً
   ============================================================ */
function showSignupStep(step) { // "form" | "code"
  morphFormHeight(() => {
    $("signup-step-form").classList.toggle("hidden", step !== "form");
    $("phone-step-code").classList.toggle("hidden", step !== "code");
  });
}
$("signup-phone-btn").addEventListener("click", async () => {
  if (PhoneAuth.sending) return;
  const phone = fullPhoneE164From("signup-country", "signup-phone-number");
  const pass = $("signup-phone-password").value;
  const conf = $("signup-phone-confirm").value;
  const wantsSms = $("sms-verify-toggle").checked;

  if (!/^\+[1-9]\d{7,14}$/.test(phone)) { markFieldError("signup-phone-number"); return showMsg("signup-phone-msg", "أدخل رقماً صحيحاً", false); }
  if (pass.length < 6) { markFieldError("signup-phone-password"); return showMsg("signup-phone-msg", "كلمة السر قصيرة (٦ أحرف فأكثر)", false); }
  if (pass !== conf) { markFieldError("signup-phone-confirm"); return showMsg("signup-phone-msg", "تأكيد كلمة السر غير مطابق", false); }
  // حماية بسيطة ضد البوتات: حقل مصيدة يجب أن يبقى فارغاً + خانة "لست روبوت" مفعّلة
  if ($("hp-field").value.trim() !== "") { showMsg("signup-phone-msg", "تعذّر إتمام الطلب", false); return; } // بوت على الأغلب — رسالة عامة بدون تفاصيل
  if (!$("robot-checkbox").checked) { return showMsg("signup-phone-msg", "أكّد أنك لست روبوتاً أولاً", false); }

  PhoneAuth.sending = true; PhoneAuth.phone = phone;
  const btn = $("signup-phone-btn"); btn.disabled = true; btn.textContent = "جارٍ التحقق...";
  try {
    // منع الأرقام المكرّرة
    const st = await fetch(`${OTP_API_BASE}/api/phone-status`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    }).then((r) => r.json()).catch(() => null);
    if (st && st.exists) {
      markFieldError("signup-phone-number");
      showMsg("signup-phone-msg", "هذا الرقم مستخدم بالفعل", false);
      return;
    }

    if (!wantsSms) {
      // المسار السريع: إنشاء الحساب مباشرة بدون كود (بعد تحقق "لست روبوت")
      const syntheticEmail = phone.replace(/[^\d]/g, "") + "@" + PHONE_EMAIL_DOMAIN;
      await auth.createUserWithEmailAndPassword(syntheticEmail, pass);
      await db.collection("users").doc(auth.currentUser.uid).set({ phone }, { merge: true }).catch(() => {});
      // onAuthStateChanged يوجّه تلقائياً لشاشة إعداد الملف الشخصي
    } else {
      // المسار الموثّق: نرسل كود تحقق واحد، ثم نُنشئ الحساب ونربط كلمة السر بعد تأكيده
      const r = await fetch(`${OTP_API_BASE}/api/send-otp`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        console.error("send-otp rejected:", "http=" + r.status, JSON.stringify(d));
        showMsg("signup-phone-msg", d.message || "تعذّر إرسال الكود", false);
        return;
      }
      PhoneAuth.pendingPassword = pass;
      PhoneAuth.pendingRecoveryEmail = "";
      $("phone-code-target").textContent = phone;
      if (typeof resetOtpBoxes === "function") resetOtpBoxes(); else $("phone-code").value = "";
      showSignupStep("code");
      startResendTimer();
    }
  } catch (e) {
    console.error("signup-phone:", e.name || "", e.code || "", e.message || e);
    const msg = e.code === "auth/email-already-in-use" ? "هذا الرقم مستخدم بالفعل" : "تعذّر إنشاء الحساب: " + (e.code || e.message || "");
    showMsg("signup-phone-msg", msg, false);
  } finally {
    PhoneAuth.sending = false; btn.disabled = false; btn.textContent = "إنشاء الحساب";
  }
});

// مربع حوار التحقق (يظهر فقط لمن اختار توثيق SMS بالتسجيل)
$("phone-verify-btn").addEventListener("click", async () => {
  if (PhoneAuth.verifying) return;
  const code = $("phone-code").value.replace(/[^\d]/g, "");
  if (!/^\d{4,8}$/.test(code)) return showMsg("phone-code-msg", "أدخل الكود المكوّن من 6 أرقام", false);
  PhoneAuth.verifying = true;
  const btn = $("phone-verify-btn"); btn.disabled = true; btn.textContent = "جارٍ التحقق...";
  S.suppressAuthRouting = true; // نمنع التوجيه التلقائي حتى نربط كلمة السر بالحساب
  try {
    const r = await fetch(`${OTP_API_BASE}/api/verify-otp`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: PhoneAuth.phone, code }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.customToken) {
      showMsg("phone-code-msg", d.message || "الكود غير صحيح", false);
      S.suppressAuthRouting = false;
      return;
    }
    // تشخيص مباشر: أي مشروع Firebase استخدمه الخادم فعلياً لإصدار هذا التوكن
    const clientProjectId = (firebase.app().options && firebase.app().options.projectId) || "؟";
    console.error("project-check:", "server-used=" + (d.usedProjectId || "؟"), "client-uses=" + clientProjectId, d.usedProjectId === clientProjectId ? "MATCH ✓" : "MISMATCH ✗");
    clearInterval(PhoneAuth.resendInt);
    await auth.signInWithCustomToken(d.customToken);
    if (PhoneAuth.resetMode) {
      await auth.currentUser.updatePassword(PhoneAuth.pendingPassword);
      PhoneAuth.resetMode = false;
      toast("تم تعيين كلمة سر جديدة ✓");
    } else {
      const emailForAuth = PhoneAuth.pendingRecoveryEmail || (PhoneAuth.phone.replace(/[^\d]/g, "") + "@" + PHONE_EMAIL_DOMAIN);
      const cred = firebase.auth.EmailAuthProvider.credential(emailForAuth, PhoneAuth.pendingPassword);
      await auth.currentUser.linkWithCredential(cred);
      await db.collection("users").doc(auth.currentUser.uid).set({ phone: PhoneAuth.phone, phoneVerified: true }, { merge: true }).catch(() => {});
    }
    PhoneAuth.pendingPassword = null; PhoneAuth.pendingRecoveryEmail = null;
    S.suppressAuthRouting = false;
    await routeAfterAuth(auth.currentUser); // نكمل التوجيه يدوياً الآن
  } catch (e) {
    console.error("phone-verify:", e.code || "", e.message || e);
    S.suppressAuthRouting = false;
    showMsg("phone-code-msg", "تعذّر إتمام الدخول: " + (e.code || e.message || ""), false);
  } finally {
    PhoneAuth.verifying = false; btn.disabled = false; btn.textContent = "تأكيد";
  }
});

$("phone-resend-btn").addEventListener("click", async () => {
  if ($("phone-resend-btn").disabled) return;
  const rbtn = $("phone-resend-btn"); rbtn.disabled = true;
  try {
    const r = await fetch(`${OTP_API_BASE}/api/send-otp`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: PhoneAuth.phone }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { showMsg("phone-code-msg", d.message || "تعذّر إعادة الإرسال", false); rbtn.disabled = false; return; }
    toast("تم إرسال كود جديد");
    startResendTimer();
  } catch (e) { showMsg("phone-code-msg", "تعذّر الاتصال بالخادم", false); rbtn.disabled = false; }
});
$("phone-change-btn").addEventListener("click", () => {
  clearInterval(PhoneAuth.resendInt);
  PhoneAuth.pendingPassword = null; PhoneAuth.pendingRecoveryEmail = null;
  showSignupStep("form");
  $("signup-phone-msg").classList.add("hidden");
});

/* ---- استرداد كلمة السر: يكتب رقمه هنا مباشرة، ثم "بدء" يتحقق تلقائياً ويرسل الكود ---- */
$("phone-forgot-btn").addEventListener("click", () => {
  $("recover-msg").classList.add("hidden");
  $("recover-email-btn").classList.add("hidden");
  $("recover-new-pass").value = ""; $("recover-new-pass-confirm").value = ""; $("recover-phone-number").value = "";
  morphFormHeight(() => {
    $("phone-login-form").classList.add("hidden");
    $("phone-step-recover").classList.remove("hidden");
  });
});
$("recover-back-btn").addEventListener("click", () => {
  morphFormHeight(() => {
    $("phone-step-recover").classList.add("hidden");
    $("phone-login-form").classList.remove("hidden");
  });
});
$("recover-send-btn").addEventListener("click", async () => {
  const phone = fullPhoneE164From("recover-country", "recover-phone-number");
  const pass = $("recover-new-pass").value;
  const confirm = $("recover-new-pass-confirm").value;
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) { markFieldError("recover-phone-number"); return showMsg("recover-msg", "أدخل رقماً صحيحاً", false); }
  if (pass.length < 6) { markFieldError("recover-new-pass"); return showMsg("recover-msg", "كلمة السر الجديدة يجب أن تكون ٦ أحرف فأكثر", false); }
  if (pass !== confirm) { markFieldError("recover-new-pass-confirm"); return showMsg("recover-msg", "تأكيد كلمة السر غير مطابق", false); }

  const btn = $("recover-send-btn"); btn.disabled = true; btn.textContent = "جارٍ التحقق...";
  try {
    // تحقق تلقائي: هل الحساب موجود؟ وهل عنده بريد استرداد حقيقي؟
    const st = await fetch(`${OTP_API_BASE}/api/phone-status`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    }).then((r) => r.json()).catch(() => null);

    if (!st || !st.exists) {
      markFieldError("recover-phone-number");
      showMsg("recover-msg", "لا يوجد حساب بهذا الرقم", false);
      return;
    }

    PhoneAuth.phone = phone;
    PhoneAuth.authEmail = st.authEmail;
    PhoneAuth.pendingPassword = pass;
    PhoneAuth.resetMode = true;

    const hasRealEmail = !!(st.authEmail && !st.authEmail.endsWith("@" + PHONE_EMAIL_DOMAIN));
    $("recover-email-btn").classList.toggle("hidden", !hasRealEmail);

    // ماكو بريد احتياط حقيقي (الحالة الشائعة) → نرسل الكود مباشرة لرقمه ونفتح مربع الإدخال
    btn.textContent = "جارٍ الإرسال...";
    const r = await fetch(`${OTP_API_BASE}/api/send-otp`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      console.error("send-otp (recover) rejected:", "http=" + r.status, JSON.stringify(d));
      showMsg("recover-msg", d.message || "تعذّر إرسال الكود", false);
      return;
    }
    showAuthPane("phone-signup");
    $("phone-code-target").textContent = phone;
    if (typeof resetOtpBoxes === "function") resetOtpBoxes(); else $("phone-code").value = "";
    showSignupStep("code");
    startResendTimer();
    toast("أدخل الكود لتعيين كلمة سر جديدة");
  } catch (e) {
    showMsg("recover-msg", "تعذّر الاتصال بالخادم", false);
  } finally { btn.disabled = false; btn.textContent = "بدء"; }
});
// بديل — فقط لو الحساب فعلاً مرتبط ببريد استرداد حقيقي (نادر)
$("recover-email-btn").addEventListener("click", async () => {
  const btn = $("recover-email-btn"); btn.disabled = true;
  try {
    const authEmail = PhoneAuth.authEmail;
    if (!authEmail || authEmail.endsWith("@" + PHONE_EMAIL_DOMAIN)) {
      showMsg("recover-msg", "لا يوجد بريد استرداد مرتبط بهذا الحساب", false);
      return;
    }
    await auth.sendPasswordResetEmail(authEmail);
    showMsg("recover-msg", "تم إرسال رابط الاسترداد إلى بريدك ✓ تحقق من صندوق الوارد", true);
  } catch (e) {
    showMsg("recover-msg", "تعذّر الإرسال: " + (e.code || ""), false);
  } finally { btn.disabled = false; }
});

function startResendTimer() {
  clearInterval(PhoneAuth.resendInt);
  let left = 60;
  const btn = $("phone-resend-btn"); const t = $("phone-resend-timer");
  btn.disabled = true; t.textContent = left;
  PhoneAuth.resendInt = setInterval(() => {
    left--; t.textContent = left;
    if (left <= 0) {
      clearInterval(PhoneAuth.resendInt);
      btn.disabled = false;
      btn.innerHTML = "إعادة إرسال الكود";
    }
  }, 1000);
}

// السماح بالتأكيد بالضغط على Enter داخل حقل الكود
$("phone-code").addEventListener("keydown", (e) => { if (e.key === "Enter") $("phone-verify-btn").click(); });

/* ===================== صناديق كود التحقق (٦ خانات) + شريط التقدّم ===================== */
(function setupOtpBoxes() {
  const boxes = qsa("#otp-boxes .otp-box");
  const hidden = $("phone-code");
  const fill = $("otp-progress-fill");
  if (!boxes.length || !hidden) return;

  function syncHiddenAndProgress() {
    const value = boxes.map((b) => b.value).join("");
    hidden.value = value;
    const filled = boxes.filter((b) => b.value !== "").length;
    if (fill) fill.style.width = ((filled / boxes.length) * 100) + "%";
    boxes.forEach((b) => b.classList.toggle("filled", b.value !== ""));
    return value;
  }

  window.resetOtpBoxes = function resetOtpBoxes() {
    boxes.forEach((b) => { b.value = ""; b.classList.remove("filled"); });
    syncHiddenAndProgress();
    if (boxes[0]) boxes[0].focus();
  };

  boxes.forEach((box, i) => {
    box.addEventListener("input", () => {
      box.value = box.value.replace(/[^0-9]/g, "").slice(0, 1);
      syncHiddenAndProgress();
      if (box.value && boxes[i + 1]) boxes[i + 1].focus();
    });
    box.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !box.value && boxes[i - 1]) {
        boxes[i - 1].focus();
      } else if (e.key === "Enter") {
        $("phone-verify-btn").click();
      } else if (e.key === "ArrowLeft" && boxes[i - 1]) {
        boxes[i - 1].focus();
      } else if (e.key === "ArrowRight" && boxes[i + 1]) {
        boxes[i + 1].focus();
      }
    });
    box.addEventListener("paste", (e) => {
      e.preventDefault();
      const digits = (e.clipboardData.getData("text") || "").replace(/[^0-9]/g, "").split("");
      boxes.forEach((b, j) => { b.value = digits[j] || ""; });
      syncHiddenAndProgress();
      const next = boxes[Math.min(digits.length, boxes.length - 1)];
      if (next) next.focus();
    });
  });
})();

/* ---- إنشاء حساب جديد ---- */
$("signup-btn").addEventListener("click", async () => {
  const email = $("signup-email").value.trim().toLowerCase();
  const pass = $("signup-password").value;
  if (!validEmail(email)) { markFieldError("signup-email"); return showMsg("signup-msg", "اكتب بريداً إلكترونياً صحيحاً", false); }
  if (pass.length < 6) { markFieldError("signup-password"); return showMsg("signup-msg", "كلمة المرور يجب أن تكون ٦ أحرف على الأقل", false); }

  const btn = $("signup-btn");
  btn.disabled = true; btn.textContent = "جارٍ الإنشاء...";
  try {
    const cred = await auth.createUserWithEmailAndPassword(email, pass);
    await cred.user.sendEmailVerification();
    showMsg("signup-msg", "تم إنشاء الحساب ✓ تحقق من بريدك لإكمال التفعيل", true);
    // onAuthStateChanged سيتكفّل بعرض شاشة تأكيد البريد تلقائياً
  } catch (e) {
    if (e.code === "auth/email-already-in-use") markFieldError("signup-email");
    showMsg("signup-msg", authErrorAr(e), false);
  }
  btn.disabled = false; btn.textContent = "إنشاء الحساب";
});

/* ---- تسجيل الدخول ---- */
$("signin-btn").addEventListener("click", async () => {
  const email = $("signin-email").value.trim().toLowerCase();
  const pass = $("signin-password").value;
  if (!validEmail(email)) { markFieldError("signin-email"); return showMsg("signin-msg", "اكتب بريداً إلكترونياً صحيحاً", false); }
  if (!pass) { markFieldError("signin-password"); return showMsg("signin-msg", "اكتب كلمة المرور", false); }

  const btn = $("signin-btn");
  btn.disabled = true; btn.textContent = "جارٍ الدخول...";
  try {
    await auth.signInWithEmailAndPassword(email, pass);
  } catch (e) {
    if (e.code === "auth/wrong-password" || e.code === "auth/invalid-credential") markFieldError("signin-password");
    else if (e.code === "auth/user-not-found") markFieldError("signin-email");
    showMsg("signin-msg", authErrorAr(e), false);
  }
  btn.disabled = false; btn.textContent = "تسجيل الدخول";
});

/* ---- نسيت كلمة المرور ---- */
$("forgot-password-btn").addEventListener("click", async () => {
  const email = ($("signin-email").value || "").trim().toLowerCase();
  if (!validEmail(email)) return showMsg("signin-msg", "اكتب بريدك بحقل البريد أولاً ثم اضغط الزر", false);
  try {
    await auth.sendPasswordResetEmail(email);
    showMsg("signin-msg", "أرسلنا رابط استعادة كلمة المرور إلى بريدك 📧", true);
  } catch (e) {
    showMsg("signin-msg", authErrorAr(e), false);
  }
});

/* ---- شاشة تأكيد البريد ---- */
$("verify-continue-btn").addEventListener("click", async () => {
  const btn = $("verify-continue-btn");
  btn.disabled = true; btn.textContent = "جارٍ التحقق...";
  try {
    await auth.currentUser.reload();
    if (auth.currentUser.emailVerified) {
      location.reload(); // نعيد تشغيل onAuthStateChanged لإكمال الدخول للتطبيق
    } else {
      const el = $("verify-msg");
      el.textContent = "لسّا ما تحقق البريد. تأكد أنك ضغطت الرابط، حاول مرة ثانية.";
      el.className = "email-login-msg err";
    }
  } catch (e) {
    const el = $("verify-msg");
    el.textContent = "خطأ: " + (e.message || e.code || "");
    el.className = "email-login-msg err";
  }
  btn.disabled = false; btn.textContent = "تحققت، تابع ✓";
});
$("verify-resend-btn").addEventListener("click", async () => {
  try {
    await auth.currentUser.sendEmailVerification();
    const el = $("verify-msg");
    el.textContent = "أُعيد إرسال رابط التأكيد ✓";
    el.className = "email-login-msg ok";
  } catch (e) {
    const el = $("verify-msg");
    el.textContent = "تعذّر الإرسال حالياً، حاول لاحقاً: " + (e.code || "");
    el.className = "email-login-msg err";
  }
});
$("verify-logout-btn").addEventListener("click", () => auth.signOut());

/* رسائل أخطاء Firebase Auth بالعربية */
function authErrorAr(e) {
  const map = {
    "auth/email-already-in-use": "هذا البريد مسجّل من قبل، جرّب تسجيل الدخول",
    "auth/invalid-email": "صيغة البريد غير صحيحة",
    "auth/weak-password": "كلمة المرور ضعيفة، اختر ٦ أحرف فأكثر",
    "auth/user-not-found": "لا يوجد حساب بهذا البريد",
    "auth/wrong-password": "كلمة المرور غير صحيحة",
    "auth/invalid-credential": "البريد أو كلمة المرور غير صحيحة",
    "auth/too-many-requests": "محاولات كثيرة، انتظر قليلاً وأعد المحاولة",
    "auth/network-request-failed": "تحقق من اتصال الإنترنت",
  };
  return map[e.code] || ("حدث خطأ: " + (e.message || e.code || ""));
}

const ADMIN_EMAIL = "honor.padx9.313@gmail.com";
// مسار لوحة الإدارة المباشر — أي حساب غير حساب الإدارة يُرفض فوراً
S.isAdminRoute = location.pathname.replace(/\/$/, "") === "/admin";
if (S.isAdminRoute) {
  $("login-screen").querySelector("h1").textContent = "دخول لوحة الإدارة 🛡️";
  $("login-screen").querySelector("p").textContent = "سجّل دخول بحساب إدارة الموقع للمتابعة";
}


auth.onAuthStateChanged(async (user) => {
  // نستخدم هذا العلم لتعليق التوجيه التلقائي مؤقتاً أثناء تدفّق "رقم + كلمة سر"
  // (نسجّل الدخول برمز التحقق أولاً، ثم نربط كلمة السر، ثم نوجّه يدوياً)
  if (S.suppressAuthRouting) { hideSplashSoon(); return; }
  try {
    await routeAfterAuth(user);
  } finally {
    // نخفي شاشة البداية بعد ما التوجيه يخلص فعلياً — لا قبل، ولا بمؤقّت أعمى.
    // قبل هذا الإصلاح: كانت تختفي بعد ١.١ث ثابتة بغض النظر عن حالة التوجيه،
    // فلو التحقق بخطوتين احتاج وقت أطول (طبيعي، يحتاج فتح تطبيق ثاني)، تختفي
    // الشاشة قبل ما التوجيه يخلص وتطلع حالة فاضية بالمنتصف.
    hideSplashSoon();
  }
});

async function routeAfterAuth(user) {
  // قفل دفاعي: لو صار استدعاء ثاني للدالة أثناء ما الأول لسه شغّال
  // (مثلاً Firebase يطلق onAuthStateChanged مرتين قريبتين من بعض بعد
  // signInWithCustomToken ثم linkWithCredential)، ننتظر الأول يخلص
  // بدل ما نتسابق معه — التسابق كان يسبب حالة عالقة تحتاج إعادة تحميل
  // يدوية (خصوصاً واضح مع التحقق بخطوتين لأنه يطوّل مدة التوجيه).
  if (S.routingInProgress) {
    await S.routingInProgress.catch(() => {});
  }
  let resolveRouting;
  S.routingInProgress = new Promise((r) => { resolveRouting = r; });
  try {
    await routeAfterAuthImpl(user);
  } finally {
    resolveRouting();
    S.routingInProgress = null;
  }
}
async function routeAfterAuthImpl(user) {
  if (!user) {
    showOnly("login-screen");
    return;
  }
  S.uid = user.uid;
  S.isAdmin = user.email === ADMIN_EMAIL;
  try {
    // مستخدمو الهاتف موثّقون أصلاً عبر SMS (لا بريد لديهم) — نتعرّف عليهم عبر providerData
    const isPhoneUser = (user.phoneNumber) ||
      (user.providerData || []).some((p) => p.providerId === "phone") ||
      (user.uid && user.uid.startsWith("phone_"));

    // شرط تأكيد البريد إلزامي لمستخدمي البريد فقط (نستثني الإدارة ومستخدمي الهاتف)
    if (!user.emailVerified && !S.isAdmin && !isPhoneUser) {
      $("verify-email-target").textContent = user.email || "";
      showOnly("verify-email-screen");
      return;
    }

    if (S.isAdminRoute && !S.isAdmin) { showOnly("admin-denied-screen"); return; }
    await loadSiteConfig(); // وضع الصيانة + ألوان الموقع — يشتغل قبل أي شي ثاني
    if (S.maintenanceOn && !S.isAdmin) { showMaintenanceScreen(); return; }

    const ref = db.collection("users").doc(user.uid);
    const snap = await ref.get();

    if (!snap.exists) {
      // أول تسجيل دخول — شاشة إعداد الملف الشخصي
      $("setup-name").value = user.displayName || "";
      $("setup-avatar").src = user.photoURL || defaultAvatar(user.displayName);
      S._googlePhoto = user.photoURL || "";
      showOnly("setup-screen");
    } else {
      S.me = snap.data();
      if (S.me.banned && !S.isAdmin) { showBannedScreen(); return; }
      if (S.me.suspendedUntil && !S.isAdmin) {
        const until = S.me.suspendedUntil.toDate ? S.me.suspendedUntil.toDate() : new Date(S.me.suspendedUntil);
        if (until > new Date()) { showSuspendedScreen(until); return; }
      }
      // التحقق بخطوتين — يُطلب مرة وحدة لكل جلسة متصفح (sessionStorage، تُمسح
      // بإغلاق التبويب) حتى ما يُطلب برمز جديد بكل تحديث صفحة عادي، بس يُطلب
      // فعلياً بكل دخول حقيقي جديد
      if (S.me.totpEnabled && sessionStorage.getItem("totpVerified") !== user.uid) {
        const ok = await requireTotpLogin();
        if (!ok) return; // المستخدم اختار تسجيل الخروج بدل إدخال الرمز
        sessionStorage.setItem("totpVerified", user.uid);
      }
      enterApp();
      if (S.isAdmin) await registerAdminAccount();
      if (S.isAdminRoute && S.isAdmin) openScreen("admin-panel-screen");
    }
  } catch (e) {
    // حماية شاملة: أي خطأ غير متوقع بأي خطوة أعلاه (حتى loadSiteConfig
    // اللي كانت خارج أي حماية سابقاً) — بدل ما تضل الصفحة فاضية بصمت
    // تام (كل الشاشات hidden وماكو أي مؤشر)، نرجع لشاشة دخول آمنة
    // ونعرض رسالة واضحة تخلّي المستخدم يعرف شصار ويقدر يعيد المحاولة.
    console.error("routeAfterAuth:", e);
    toast("تعذّر الاتصال — تحقق من نتك وحاول تاني: " + (e.code || e.message || ""));
    showOnly("login-screen");
  }
}

// نسجّل UID حساب الإدارة بإعدادات الموقع (يُستخدم لإرسال رسالة الترحيب لكل حساب جديد)
// ونضمن شارة التوثيق دائماً مفعّلة على حساب الإدارة نفسه
async function registerAdminAccount() {
  try {
    await db.collection("siteConfig").doc("main").set({ adminUid: S.uid }, { merge: true });
    if (!S.me.verified) {
      await db.collection("users").doc(S.uid).update({ verified: true });
      S.me.verified = true;
    }
  } catch (e) { console.warn("registerAdminAccount:", e); }
}
$("admin-denied-logout").addEventListener("click", () => logout());
$("admin-denied-goapp").addEventListener("click", () => { location.href = "/"; });

// محادثة ترحيب تلقائية مع حساب الدعم الموثّق — تُثبّت أعلى قائمة محادثات أي حساب جديد
async function createWelcomeSupportChat() {
  const cfgSnap = await db.collection("siteConfig").doc("main").get();
  const cfg = cfgSnap.exists ? cfgSnap.data() : {};
  const adminUid = cfg.adminUid;
  if (!adminUid || adminUid === S.uid) return; // ما نسوّيها لحساب الإدارة نفسه
  const welcomeText = cfg.welcomeMessage || "مرحباً فيك بأوروك 👋 إذا عندك أي استفسار أو مشكلة، تواصل معنا هنا مباشرة وبنرد عليك بأقرب وقت.";
  const chatId = chatIdOf(S.uid, adminUid);
  const FV = firebase.firestore.FieldValue;
  await db.collection("chats").doc(chatId).set({
    members: [S.uid, adminUid],
    lastMessage: { text: welcomeText, senderId: adminUid },
    lastTime: FV.serverTimestamp(),
    unread: { [S.uid]: 1 },
  }, { merge: true });
  await db.collection("chats").doc(chatId).collection("messages").add({
    text: welcomeText, senderId: adminUid, type: "text",
    time: FV.serverTimestamp(), status: "sent",
  });
  await db.collection("users").doc(S.uid).update({ pinned: FV.arrayUnion(chatId) });
}

/* إعدادات الموقع العامة — وضع الصيانة وألوان التطبيق (يقرأها أي أحد، حتى قبل تسجيل الدخول الكامل) */
async function loadSiteConfig() {
  try {
    const snap = await db.collection("siteConfig").doc("main").get();
    const cfg = snap.exists ? snap.data() : {};
    S.adminUid = cfg.adminUid || null; // نستخدمه لعرض "الدعم متاح 24 ساعة" وتوجيه تذاكر الدعم
    S.maintenanceOn = !!cfg.maintenanceMode;
    S.maintenanceMsg = cfg.maintenanceMessage || "نعمل على تحسين التطبيق، نرجع بأسرع وقت 🛠️";
    if (cfg.theme && cfg.theme.accent) {
      document.documentElement.style.setProperty("--accent", cfg.theme.accent);
      document.documentElement.style.setProperty("--accent-b", cfg.theme.accent);
    }
    if (cfg.theme && cfg.theme.accent2) {
      document.documentElement.style.setProperty("--accent-2", cfg.theme.accent2);
    }
  } catch (e) { console.warn("siteConfig:", e); }

  // قائمة الحظر الصامت — نقرأها ونخزنها بـ Set لفحص سريع عند عرض الرسائل/المنشورات
  try {
    const sb = await db.collection("siteConfig").doc("shadowBanned").get();
    S.shadowSet = new Set(sb.exists && Array.isArray(sb.data().list) ? sb.data().list : []);
  } catch (e) { S.shadowSet = new Set(); }
}
function showMaintenanceScreen() {
  ["login-screen", "setup-screen", "main-screen"].forEach((s) => $(s).classList.add("hidden"));
  $("maintenance-message-text").textContent = S.maintenanceMsg;
  $("maintenance-screen").classList.remove("hidden");
}
function showBannedScreen() {
  ["login-screen", "setup-screen", "main-screen"].forEach((s) => $(s).classList.add("hidden"));
  $("maintenance-message-text").textContent = "تم حظر حسابك من استخدام التطبيق. إذا تعتقد إنه بالغلط تواصل مع الدعم.";
  qs("#maintenance-screen .cinfo-name").textContent = "🚫 الحساب محظور";
  $("maintenance-screen").classList.remove("hidden");
}
function showSuspendedScreen(until) {
  ["login-screen", "setup-screen", "main-screen"].forEach((s) => $(s).classList.add("hidden"));
  const d = until.toLocaleDateString("ar");
  $("maintenance-message-text").textContent = `حسابك موقوف مؤقتًا حتى ${d}. راجع الدعم إذا عندك استفسار.`;
  qs("#maintenance-screen .cinfo-name").textContent = "⏱ الحساب موقوف مؤقتًا";
  $("maintenance-screen").classList.remove("hidden");
}

function showOnly(id) {
  ["login-screen", "verify-email-screen", "setup-screen", "main-screen", "admin-denied-screen"].forEach((s) => {
    const el = $(s);
    const active = s === id;
    el.classList.toggle("hidden", !active);
    el.classList.remove("screen-enter");
    // ملاحظة: لا نطبّق الأنيميشن على main-screen إطلاقاً.
    // على الديسكتوب هو الشريط الجانبي، وأي transform عليه ينشئ containing block
    // يكسر عناصر position:fixed بداخله ويعطّل انزلاق .screen.slide
    if (active && s !== "main-screen") { void el.offsetWidth; el.classList.add("screen-enter"); }
  });
  // أي شاشة دخول/إعداد/تحقق ملء الشاشة تنظّف خلفية الديسكتوب (تخفي هيكل المحادثة)
  const authScreens = ["login-screen", "verify-email-screen", "setup-screen", "admin-denied-screen"];
  document.body.classList.toggle("auth-screen", authScreens.includes(id));
}
function hideSplashSoon() {
  // شاشة البداية اتحذفت بالكامل من الهيكل — هذي الدالة أبقيناها (فارغة
  // وآمنة) بدل ما نحذفها من كل مكان تُستدعى فيه، تفادياً لخطأ
  // "Cannot read properties of null" لو نسينا مكان استدعاء واحد.
}

/* حفظ الملف الشخصي أول مرة */
let setupAvatarFile = null;
$("setup-avatar-btn").addEventListener("click", () => $("setup-avatar-input").click());
$("setup-avatar-input").addEventListener("change", (e) => {
  const f = e.target.files[0]; if (!f) return;
  setupAvatarFile = f;
  $("setup-avatar").src = URL.createObjectURL(f);
});
$("setup-save").addEventListener("click", async () => {
  const name = $("setup-name").value.trim();
  if (!name) return toast("اكتب اسمك أولاً");
  const username = $("setup-username").value.trim().toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(username)) return toast("المعرف إجباري: 3-20 حرف إنجليزي صغير وأرقام و _");
  $("setup-save").disabled = true;
  try {
    // حجز المعرف (فريد)
    const unameRef = db.collection("usernames").doc(username);
    const taken = await unameRef.get();
    if (taken.exists) { $("setup-save").disabled = false; return toast("هذا المعرف محجوز، جرّب غيره"); }
    await unameRef.set({ uid: S.uid });
    let photo = S._googlePhoto || "";
    if (setupAvatarFile) {
      const blob = await compressToFit(setupAvatarFile, 384, .7);
      photo = await uploadTo(`avatars/${S.uid}_${Date.now()}.jpg`, blob);
    }
    // رقم حساب فريد من 7 خانات (يظهر للمستخدم كمعرّف رقمي مميز)
    const accountNumber = String(Math.floor(1000000 + Math.random() * 9000000));
    const data = {
      uid: S.uid, name, nameLower: name.toLowerCase(), username,
      accountNumber,
      photo, about: $("setup-about").value.trim() || "متاح",
      email: (auth.currentUser && auth.currentUser.email) || "",
      phone: (auth.currentUser && auth.currentUser.phoneNumber) || "",
      lastSeen: firebase.firestore.FieldValue.serverTimestamp(),
      online: true, blocked: [], muted: [], fcmToken: "",
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    };
    await db.collection("users").doc(S.uid).set(data);
    S.me = data;
    // نعرض رقم الحساب للمستخدم الجديد قبل الدخول
    showAccountNumber(accountNumber, username, function () {
      enterApp();
      createWelcomeSupportChat().catch((e) => console.warn("welcome chat:", e));
    });
  } catch (e) { toast("حدث خطأ: " + (e.code || e.message)); console.error(e); }
  $("setup-save").disabled = false;
});

// بطاقة ترحيب تعرض رقم الحساب الجديد
function showAccountNumber(number, username, done) {
  const ov = $("account-created-overlay");
  if (!ov) { done(); return; }
  $("ac-number").textContent = number;
  $("ac-username").textContent = "@" + username;
  ov.classList.remove("hidden");
  $("ac-continue").onclick = function () { ov.classList.add("hidden"); done(); };
  $("ac-copy").onclick = function () {
    navigator.clipboard && navigator.clipboard.writeText(number);
    toast("تم نسخ رقم الحساب ✓");
  };
}

/* ===================== دخول التطبيق ===================== */
function enterApp() {
  showOnly("main-screen");
  $("my-status-avatar").src = avatarOf(S.me);
  startPresence();
  registerSession();
  listenChats();
  listenStatuses();
  initPush();
  initPrefsUI();
  if (!S.me.username) {
    toast("⚠️ المعرف صار إجبارياً — اختر معرفك الخاص");
    setTimeout(openProfile, 700);
  }
  listenMyChannels();
  loadDiscoverChannels();
  listenIncomingCalls();
  loadCallLog();
  handleIncomingJoinLink();
  $("admin-menu-row").classList.toggle("hidden", !S.isAdmin);
  $("settings-admin-row").classList.toggle("hidden", !S.isAdmin);
  if (S.isAdmin) listenAdminCounts();
  refreshVerifyRowState();
  maybeShowPopup(); // إشعار منبثق من الإدارة (siteConfig/popup)
  restoreLastChat();
  // لو توكن FCM من تطبيق أندرويد الأصلي وصل قبل ما نتأكد من تسجيل الدخول، نزامنه الآن
  if (window._pendingNativeFcmToken) {
    window.onNativeFcmToken(window._pendingNativeFcmToken);
    window._pendingNativeFcmToken = null;
  }
}

// يستعيد آخر محادثة كانت مفتوحة تلقائياً — لو المستخدم أغلق التطبيق فجأة
// (أو النظام قتله بالخلفية) ورجع فتحه، يرجع لنفس مكانه بدل قائمة فارغة
async function restoreLastChat() {
  try {
    const peerId = localStorage.getItem("uruk-last-chat");
    if (!peerId || peerId === S.uid) return;
    const peer = await getUser(peerId);
    if (peer) openChat(peerId, peer);
  } catch (e) { console.warn("restore last chat:", e); }
}

/* ============================================================
   رابط الدعوة — الدخول عبر رابط مباشر مثل تليكرام
   ============================================================ */
async function handleIncomingJoinLink() {
  const code = new URLSearchParams(location.search).get("join");
  if (!code) return;
  // ننظف الرابط فوراً حتى ما يتكرر التنفيذ عند أي تحديث للصفحة
  history.replaceState({}, "", location.pathname);
  try {
    const inv = await db.collection("invites").doc(code).get();
    if (!inv.exists) return toast("رابط الدعوة غير صالح أو منتهي");
    if (inv.data().expiresAt && inv.data().expiresAt < Date.now()) return toast("انتهت صلاحية هذا الرابط المؤقت ⏱️");
    const channelId = inv.data().channelId;
    const chDoc = await db.collection("channels").doc(channelId).get();
    if (!chDoc.exists) return toast("هذا المجتمع لم يعد موجوداً");
    const c = { id: chDoc.id, ...chDoc.data() };
    const isGroup = c.type === "group";

    if ((c.banned || []).includes(S.uid)) return toast("تم حظرك من هذا المجتمع، ما تكدر تنضم بيه");
    if ((c.members || []).includes(S.uid)) { toast("أنت أصلاً عضو"); return openChannel(channelId); }
    if ((c.pending || []).includes(S.uid)) return toast("طلب انضمامك بعده قيد المراجعة من الأدمن");

    if (c.joinApproval) {
      await db.collection("channels").doc(channelId).update({
        pending: firebase.firestore.FieldValue.arrayUnion(S.uid),
      });
      toast(`تم إرسال طلب الانضمام لـ${c.name} — بانتظار موافقة الأدمن ⏳`);
    } else {
      await db.collection("channels").doc(channelId).update({
        members: firebase.firestore.FieldValue.arrayUnion(S.uid),
      });
      if (isGroup) postSystemMessage(channelId, `انضم ${S.me.name} إلى الكروب`);
      toast(`انضممت إلى ${c.name} ${isGroup ? "👥" : "📢"}`);
      openChannel(channelId);
    }
  } catch (e) {
    console.error("join link:", e);
    toast("تعذّر تنفيذ رابط الدعوة");
  }
}

/* ===================== حالة الاتصال (متصل / آخر ظهور) ===================== */
function setPresence(online) {
  if (!S.uid) return;
  db.collection("users").doc(S.uid).update({
    online, lastSeen: firebase.firestore.FieldValue.serverTimestamp(),
  }).catch(() => {});
}
function startPresence() {
  setPresence(true);
  document.addEventListener("visibilitychange", () => setPresence(!document.hidden));
  window.addEventListener("pagehide", () => setPresence(false));
  // نبض دوري حتى يبقى "متصل" دقيقاً
  setInterval(() => { if (!document.hidden) setPresence(true); }, 60000);
}

/* ============================================================
   نظام الجلسات (الأجهزة المرتبطة) — نسخة ذكية
   الجلسات تُخزَّن كمصفوفة داخل مستند المستخدم نفسه (users/{uid}.sessions)
   بدل مجموعة فرعية — حتى تعمل مع القواعد المنشورة أصلاً بدون نشر جديد.
   ============================================================ */
// معرّف ثابت لهذا الجهاز (يُخزّن محلياً؛ يميّز المتصفح/الجهاز)
function getDeviceId() {
  try {
    let id = localStorage.getItem("uruk_device_id");
    if (!id) { id = "d_" + Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem("uruk_device_id", id); }
    return id;
  } catch (e) { return "d_session_" + Date.now(); }
}
// كشف نوع الجهاز والمتصفح من user-agent (تقريبي، بدون مكتبات)
function detectDevice() {
  const ua = navigator.userAgent;
  let os = "غير معروف", browser = "متصفح", type = "كمبيوتر";
  if (/Windows/i.test(ua)) os = "Windows";
  else if (/Android/i.test(ua)) { os = "Android"; type = "هاتف"; }
  else if (/iPhone|iPad|iPod/i.test(ua)) { os = /iPad/i.test(ua) ? "iPad" : "iPhone"; type = /iPad/i.test(ua) ? "لوحي" : "هاتف"; }
  else if (/Mac OS X/i.test(ua)) os = "macOS";
  else if (/Linux/i.test(ua)) os = "Linux";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
  else if (/Brave/i.test(ua)) browser = "Brave";
  else if (/Chrome\//i.test(ua)) browser = "Chrome";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";
  else if (/Safari\//i.test(ua)) browser = "Safari";
  return { os, browser, type };
}
// تسجيل/تحديث جلسة هذا الجهاز عند الدخول (داخل مستند المستخدم)
async function registerSession() {
  try {
    const dev = detectDevice();
    const id = getDeviceId();
    S.deviceId = id;
    const ref = db.collection("users").doc(S.uid);
    // نقرأ الجلسات الحالية، نحدّث جلستنا أو نضيفها (حد أقصى 10 جلسات)
    const snap = await ref.get();
    let sessions = (snap.exists && Array.isArray(snap.data().sessions)) ? snap.data().sessions : [];
    // تنبيه أمني: هل هذا جهاز جديد ما دخل قبل بحسابك؟
    // نقارن بصمة الجهاز (نظام+متصفح+نوع) مع كل الأجهزة المسجّلة سابقاً.
    // شرط `sessions.length` مهم: أول جلسة بالحساب مو "جهاز جديد" — هي التسجيل نفسه.
    const fingerprint = `${dev.os}|${dev.browser}|${dev.type}`;
    const knownDevice = sessions.some((s) => s && `${s.os}|${s.browser}|${s.type}` === fingerprint);
    const isNewDevice = sessions.length > 0 && !knownDevice;
    sessions = sessions.filter((s) => s && s.deviceId !== id).slice(-9);
    sessions.push({
      deviceId: id, os: dev.os, browser: dev.browser, type: dev.type,
      lastActive: Date.now(), createdAt: Date.now(),
    });
    await ref.update({ sessions });
    S.me.sessions = sessions; // نحدّث النسخة المحلية فوراً (بدون انتظار مزامنة)
    S.sessionRegistered = true;
    logSecurityEvent(isNewDevice ? "login_new_device" : "login");
    if (isNewDevice) showNewDeviceAlert(dev);
    // تنبيه الأدمن بدخول جديد (يشتغل إذا القواعد منشورة، وإلا يتجاهل بصمت)
    db.collection("login_events").add({
      uid: S.uid, name: (S.me && S.me.name) || "", username: (S.me && S.me.username) || "",
      os: dev.os, browser: dev.browser, type: dev.type, newDevice: isNewDevice,
      at: firebase.firestore.FieldValue.serverTimestamp(),
    }).catch(() => {});
    watchOwnSession(id);
  } catch (e) { console.warn("registerSession:", e); }
}

/* تنبيه دخول من جهاز جديد — بانر ثابت أعلى الشاشة، ما يختفي تلقائياً
   (تنبيه أمني مهم، لازم المستخدم يقرأه ويتصرّف). يوصّل لشاشة الجلسات
   حتى يقدر ينهي الجلسة فوراً لو مو هو اللي دخل. */
function showNewDeviceAlert(dev) {
  const old = document.getElementById("new-device-alert");
  if (old) old.remove();
  const el = document.createElement("div");
  el.id = "new-device-alert";
  el.className = "nd-alert";
  el.innerHTML = `
    <div class="nd-icon">🔐</div>
    <div class="nd-body">
      <div class="nd-title">تسجيل دخول من جهاز جديد</div>
      <div class="nd-sub">${escapeHtml(dev.os)} · ${escapeHtml(dev.browser)} — إذا مو أنت، أنهِ الجلسة فوراً</div>
    </div>
    <button type="button" class="nd-action">الجلسات</button>
    <button type="button" class="nd-close" aria-label="إغلاق">✕</button>`;
  document.body.appendChild(el);
  el.querySelector(".nd-action").addEventListener("click", () => { el.remove(); openSessions(); });
  el.querySelector(".nd-close").addEventListener("click", () => el.remove());
  vibrate(60);
}
// مراقبة: لو انحذفت جلستنا من مستندنا (أنهاها المستخدم من جهاز آخر) → خروج
function watchOwnSession(id) {
  if (S.unsubs.ownSession) S.unsubs.ownSession();
  S.unsubs.ownSession = db.collection("users").doc(S.uid).onSnapshot((snap) => {
    if (!snap.exists || !S.uid || !S.sessionRegistered) return;
    const arr = snap.data().sessions;
    if (Array.isArray(arr) && !arr.some((s) => s && s.deviceId === id)) {
      toast("تم إنهاء هذه الجلسة");
      setTimeout(() => logout(), 1200);
    }
  }, () => {});
}
/* ============================================================
   دوال مساعدة موحّدة — حالة فارغة + هيكل تحميل عظمي
   تُستخدم لتوحيد شكل أي قائمة لسه تستخدم نص "جارٍ التحميل..."
   الخام أو رسالة فراغ بسيطة، بدل تكرار HTML يدوياً بكل مكان.
   ملاحظة: لازم استدعاء injectIcons(list) بعد استخدام emptyStateHTML
   لأنها تُدرج ديناميكياً (مو موجودة بالصفحة أصلاً وقت DOMContentLoaded).
   ============================================================ */
function emptyStateHTML(icon, title, sub = "") {
  return `<div class="empty-state" style="padding:36px 22px">
    <div class="empty-illust" data-icon="${icon}"></div>
    <p>${escapeHtml(title)}</p>
    ${sub ? `<span>${escapeHtml(sub)}</span>` : ""}
  </div>`;
}
function skeletonRowsHTML(count = 3) {
  const w = ["w60 w90", "w40 w80", "w70 w60", "w80 w40"];
  let out = "";
  for (let i = 0; i < count; i++) {
    const [w1, w2] = w[i % w.length].split(" ");
    out += `<div class="sk-row"><div class="sk-av"></div><div class="sk-lines"><div class="sk-l ${w1}"></div><div class="sk-l ${w2}"></div></div></div>`;
  }
  return out;
}

// عرض الجلسات النشطة في الإعدادات
async function openSessions() {
  openScreen("sessions-screen");
  const list = $("sessions-list");
  list.innerHTML = skeletonRowsHTML(3);
  try {
    const snap = await db.collection("users").doc(S.uid).get();
    const sessions = (snap.exists && Array.isArray(snap.data().sessions)) ? snap.data().sessions : [];
    sessions.sort((a, b) => (b.lastActive || 0) - (a.lastActive || 0));
    if (!sessions.length) { list.innerHTML = emptyStateHTML("globe", "لا توجد جلسات مسجّلة بعد", "سجّل دخولاً من أي جهاز لتظهر هنا"); injectIcons(list); return; }
    const rows = sessions.map((s) => {
      const isCurrent = s.deviceId === S.deviceId;
      const icon = s.type === "هاتف" ? "user" : s.type === "لوحي" ? "doc" : "globe";
      return `<div class="session-row ${isCurrent ? "current" : ""}">
        <span class="session-icon" data-icon="${icon}"></span>
        <div class="session-info">
          <div class="session-name">${escapeHtml(s.os || "جهاز")} · ${escapeHtml(s.browser || "")}</div>
          <div class="session-sub">${isCurrent ? "هذا الجهاز · نشط الآن" : "جلسة نشطة"} · ${escapeHtml(s.type || "")}</div>
        </div>
        ${isCurrent ? '<span class="session-badge">الحالي</span>' : `<button class="session-end" data-end="${escapeHtml(s.deviceId)}">إنهاء</button>`}
      </div>`;
    }).join("");
    list.innerHTML = rows;
    injectIcons(list);
    qsa("[data-end]", list).forEach((btn) => btn.addEventListener("click", async () => {
      if (!(await customConfirm("إنهاء هذه الجلسة؟ سيُسجَّل خروج ذلك الجهاز.", { title: "إنهاء الجلسة" }))) return;
      btn.disabled = true; btn.textContent = "...";
      try {
        const cur = await db.collection("users").doc(S.uid).get();
        const arr = (cur.data().sessions || []).filter((s) => s.deviceId !== btn.dataset.end);
        await db.collection("users").doc(S.uid).update({ sessions: arr });
        openSessions();
        toast("تم إنهاء الجلسة");
      } catch (e) { toast("تعذّر الإنهاء"); btn.disabled = false; btn.textContent = "إنهاء"; }
    }));
  } catch (e) {
    console.error("sessions:", e);
    list.innerHTML = emptyStateHTML("block", "تعذّر تحميل الجلسات", "تأكد من الاتصال وحاول مرة أخرى");
    injectIcons(list);
  }
}
// إنهاء كل الجلسات عدا الحالي
async function endAllOtherSessions() {
  if (!(await customConfirm("إنهاء جميع الجلسات الأخرى؟", { title: "إنهاء الجلسات" }))) return;
  try {
    const cur = await db.collection("users").doc(S.uid).get();
    const mine = (cur.data().sessions || []).filter((s) => s.deviceId === S.deviceId);
    await db.collection("users").doc(S.uid).update({ sessions: mine });
    openSessions();
    toast("تم إنهاء الجلسات الأخرى");
  } catch (e) { toast("تعذّر الإنهاء"); }
}

/* ============================================================
   الحساب والأمان: تغيير كلمة المرور، التحقق بخطوتين، ربط الهاتف
   ============================================================ */
function isPhoneAccount() {
  const u = auth.currentUser;
  return !!(u && (u.phoneNumber || (u.uid && u.uid.startsWith("phone_")) ||
    (u.providerData || []).some((p) => p.providerId === "phone")));
}
function openAccountSecurity() {
  openScreen("account-security-screen");
  // كلمة المرور متاحة فقط لحسابات البريد
  const phoneAcc = isPhoneAccount();
  const passGroup = $("sec-password-group");
  if (passGroup) passGroup.style.display = phoneAcc ? "none" : "";
  // تحديث بيانات البريد والهاتف الفعلية (الأقسام الجديدة)
  refreshAccountInfo();
  // ملخّص حالة التحقق بخطوتين بصف الدخول
  const on = !!(S.me && S.me.twoFactor);
  $("twofa-row-sub").textContent = on ? "مُفعّل ✓" : "طبقة حماية إضافية عند الدخول";
}

/* ---- صفحة التحقق بخطوتين المستقلة ---- */
function openTwoFAScreen() {
  openScreen("twofa-screen");
  const on = !!(S.me && S.me.totpEnabled);
  $("twofa-status-title").textContent = on ? "التحقق بخطوتين مفعّل ✓" : "التحقق بخطوتين غير مفعّل";
  $("twofa-off-view").classList.toggle("hidden", on);
  $("twofa-on-view").classList.toggle("hidden", !on);
  if (on) {
    $("twofa-codes-remaining").textContent = "لأسباب أمنية، العدد الدقيق ما يبان هنا";
  }
  $("twofa-note").textContent = "";
}

/* ============================================================
   TOTP — التحقق بخطوتين عبر تطبيقات المصادقة (RFC 6238)
   ============================================================ */
async function startTotpSetup() {
  try {
    const idToken = await auth.currentUser.getIdToken();
    const r = await fetch(`${OTP_API_BASE}/api/totp`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "setup", idToken }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.detail || data.error || "تعذّر بدء الإعداد");
    openScreen("totp-setup-screen");
    $("totp-help-panel").classList.add("hidden");
    $("totp-help-btn").classList.remove("open");
    $("totp-secret-display").textContent = data.secret;
    $("totp-confirm-code").value = ""; $("totp-setup-msg").classList.add("hidden");
    const qrEl = $("totp-qr"); qrEl.innerHTML = "";
    if (window.qrcode) {
      try {
        const qr = qrcode(0, "M"); // 0 = يحدد الحجم المناسب تلقائياً حسب طول النص
        qr.addData(data.otpauthUrl);
        qr.make();
        qrEl.innerHTML = qr.createSvgTag({ cellSize: 5, margin: 2 });
      } catch (e) {
        console.warn("QR draw:", e);
        qrEl.innerHTML = '<p class="sec-note">تعذّر رسم الرمز — استخدم المفتاح اليدوي تحت</p>';
      }
    } else {
      qrEl.innerHTML = '<p class="sec-note">استخدم المفتاح اليدوي تحت لإضافة الحساب</p>';
    }
  } catch (e) { toast(e.message || "تعذّر بدء إعداد التحقق بخطوتين"); }
}

async function confirmTotpSetup() {
  const code = $("totp-confirm-code").value.trim();
  if (!/^\d{6}$/.test(code)) return showMsg("totp-setup-msg", "اكتب الرمز المكوّن من ٦ أرقام", false);
  const btn = $("totp-confirm-btn"); btn.disabled = true; btn.textContent = "جارٍ التأكيد...";
  try {
    const idToken = await auth.currentUser.getIdToken();
    const r = await fetch(`${OTP_API_BASE}/api/totp`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "confirm", idToken, code }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error === "invalid_code" ? "الرمز غير صحيح — جرّب رمزاً جديداً" : (data.detail || "تعذّر التأكيد"));
    S.me.totpEnabled = true; S.me.twoFactor = true;
    S.me.recoveryCodes = data.recoveryCodes.map(() => ({ used: false })); // نسخة محلية مؤقتة للعدّاد
    logSecurityEvent("totp_enabled");
    showRecoveryCodes(data.recoveryCodes, true);
  } catch (e) { showMsg("totp-setup-msg", e.message, false); }
  finally { btn.disabled = false; btn.textContent = "تأكيد وتفعيل"; }
}

function showRecoveryCodes(codes, isFirstTime) {
  openScreen("recovery-codes-screen");
  $("recovery-codes-desc").textContent = isFirstTime
    ? "احفظ هذي الرموز بمكان آمن — كل رمز يُستخدم مرة وحدة فقط لو فقدت وصولك لتطبيق المصادقة. هذي المرة الوحيدة اللي تظهر فيها كاملة."
    : "رموز الاسترداد المتبقية بحسابك.";
  $("recovery-codes-grid").innerHTML = codes.map((c) => `<div class="rc-item">${escapeHtml(c)}</div>`).join("");
  $("recovery-codes-done-btn").classList.toggle("hidden", !isFirstTime);
  $("recovery-codes-copy-btn").onclick = () => {
    (navigator.clipboard ? navigator.clipboard.writeText(codes.join("\n")) : Promise.reject())
      .then(() => toast("تم نسخ الرموز ✓")).catch(() => toast("تعذّر النسخ"));
  };
}

async function disable2FA(code) {
  try {
    const idToken = await auth.currentUser.getIdToken();
    const r = await fetch(`${OTP_API_BASE}/api/totp`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "disable", idToken, code }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error === "invalid_code" ? "الرمز غير صحيح" : (data.detail || "تعذّر التعطيل"));
    S.me.totpEnabled = false; S.me.twoFactor = false; S.me.recoveryCodes = [];
    logSecurityEvent("totp_disabled");
    toast("تم تعطيل التحقق بخطوتين");
    openTwoFAScreen();
  } catch (e) { toast(e.message); }
}

/* التحقق بخطوتين أثناء تسجيل الدخول — يُستدعى بعد نجاح المصادقة
   الأساسية (هاتف/بريد) لو كان TOTP مفعّلاً بحساب المستخدم */
async function requireTotpLogin() {
  return new Promise((resolve) => {
    openScreen("totp-login-screen");
    $("totp-login-code").value = ""; $("totp-login-msg").classList.add("hidden");
    const btn = $("totp-login-btn");
    const submit = async () => {
      const code = $("totp-login-code").value.trim();
      if (!code) return showMsg("totp-login-msg", "اكتب الرمز", false);
      btn.disabled = true; btn.textContent = "جارٍ التحقق...";
      try {
        const idToken = await auth.currentUser.getIdToken();
        const r = await fetch(`${OTP_API_BASE}/api/totp`, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "verify", idToken, code }),
        });
        const data = await r.json();
        if (!r.ok) throw new Error(data.error === "rate_limited" ? "محاولات كثيرة — انتظر شوي" : "الرمز غير صحيح");
        if (data.method === "recovery") toast(`استُخدم رمز استرداد — تبقّى ${data.remainingCodes} رمز`);
        resolve(true);
      } catch (e) { showMsg("totp-login-msg", e.message, false); }
      finally { btn.disabled = false; btn.textContent = "تأكيد"; }
    };
    btn.onclick = submit;
    $("totp-login-code").onkeydown = (e) => { if (e.key === "Enter") submit(); };
    $("totp-login-logout-btn").onclick = () => { resolve(false); logout(); };
  });
}

/* ============================================================
   نظام كلمة التحقق المستقلة (PIN) — منفصلة تماماً عن كلمة المرور
   تحمي الوصول لصفحة "الحساب والأمان". تُخزَّن كـ hash (SHA-256) فقط،
   أبداً كنص صريح. تدعم: إنشاء، تغيير، حذف، جهاز موثوق، وقفل مؤقت
   بعد محاولات فاشلة، مع سجل أمان لكل عملية.
   ============================================================ */
async function sha256Hex(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
function getSecurity() { return (S.me && S.me.security) || {}; }

// تسجيل حدث أمني (سجل الأمان) — يُخزَّن داخل مستند المستخدم، آخر 40 حدثاً فقط
async function logSecurityEvent(type, extra = {}) {
  try {
    const dev = detectDevice();
    const entry = { type, at: Date.now(), os: dev.os, browser: dev.browser, type_device: dev.type, ...extra };
    const ref = db.collection("users").doc(S.uid);
    const snap = await ref.get();
    let log = (snap.exists && Array.isArray(snap.data().securityLog)) ? snap.data().securityLog : [];
    log = [...log, entry].slice(-40);
    await ref.update({ securityLog: log });
    if (S.me) S.me.securityLog = log;
  } catch (e) { console.warn("logSecurityEvent:", e); }
}

// هل هذا الجهاز موثوق حالياً (ما يحتاج كلمة تحقق)؟
function isDeviceTrusted() {
  const sec = getSecurity();
  const list = Array.isArray(sec.trustedDevices) ? sec.trustedDevices : [];
  const id = getDeviceId();
  const rec = list.find((d) => d.deviceId === id);
  if (!rec) return false;
  if (rec.expiresAt === null) return true; // موثوق دائماً
  return rec.expiresAt > Date.now();
}
async function trustThisDevice(days) {
  try {
    const dev = detectDevice();
    const sec = getSecurity();
    let list = Array.isArray(sec.trustedDevices) ? sec.trustedDevices.filter((d) => d.deviceId !== getDeviceId()) : [];
    list.push({
      deviceId: getDeviceId(), os: dev.os, browser: dev.browser, type: dev.type,
      addedAt: Date.now(), expiresAt: days === null ? null : Date.now() + days * 86400000,
    });
    await db.collection("users").doc(S.uid).update({ "security.trustedDevices": list });
    if (S.me) { S.me.security = S.me.security || {}; S.me.security.trustedDevices = list; }
  } catch (e) { console.warn("trustThisDevice:", e); }
}

// نقطة الدخول: نُقرَّر أي شاشة نعرض (إنشاء / تحقق / مباشر)
function openAccountSecurityGate() {
  const sec = getSecurity();
  if (!sec.pinHash) return openPinCreateScreen(false);
  if (isDeviceTrusted()) return openAccountSecurity();
  openPinVerifyScreen();
}

/* ---- إنشاء / تغيير كلمة التحقق ---- */
function openPinCreateScreen(isChange) {
  $("pin-create-title").textContent = isChange ? "تغيير كلمة التحقق" : "إنشاء كلمة تحقق";
  $("pin-create-desc").textContent = isChange
    ? "أدخل كلمة تحقق جديدة من 4 إلى 6 أرقام."
    : "لحماية حسابك، يجب إنشاء كلمة تحقق أولاً — منفصلة عن كلمة المرور.";
  $("pin-create-new").value = ""; $("pin-create-confirm").value = "";
  $("pin-create-msg").classList.add("hidden");
  S._pinIsChange = !!isChange;
  openScreen("pin-create-screen");
  $("pin-create-new").focus();
}
$("pin-create-save").addEventListener("click", async () => {
  const p1 = $("pin-create-new").value.trim();
  const p2 = $("pin-create-confirm").value.trim();
  if (!/^\d{4,6}$/.test(p1)) return showMsg("pin-create-msg", "كلمة التحقق أرقام فقط (٤ إلى ٦ خانات)", false);
  if (p1 !== p2) return showMsg("pin-create-msg", "التأكيد غير مطابق", false);
  const btn = $("pin-create-save"); btn.disabled = true; btn.textContent = "جارٍ الحفظ...";
  try {
    const hash = await sha256Hex("uruk-pin:" + S.uid + ":" + p1);
    await db.collection("users").doc(S.uid).update({
      "security.pinHash": hash, "security.pinSetAt": Date.now(),
      "security.failedAttempts": 0, "security.lockUntil": null,
    });
    S.me.security = { ...(S.me.security || {}), pinHash: hash, failedAttempts: 0, lockUntil: null };
    logSecurityEvent(S._pinIsChange ? "pin_changed" : "pin_created");
    toast(S._pinIsChange ? "تم تغيير كلمة التحقق ✓" : "تم إنشاء كلمة التحقق ✓");
    history.back();
    setTimeout(() => openAccountSecurity(), 150);
  } catch (e) { showMsg("pin-create-msg", "تعذّر الحفظ: " + (e.code || e.message || ""), false); }
  finally { btn.disabled = false; btn.textContent = "حفظ"; }
});

/* ---- التحقق من كلمة التحقق (مع قفل بعد 5 محاولات) ---- */
let pinVerifyResolve = null;
function openPinVerifyScreen() {
  $("pin-verify-input").value = "";
  $("pin-verify-msg").classList.add("hidden");
  $("pin-verify-input").classList.remove("shake");
  updatePinLockUI();
  openScreen("pin-verify-screen");
  setTimeout(() => $("pin-verify-input").focus(), 200);
}
function updatePinLockUI() {
  const sec = getSecurity();
  const locked = sec.lockUntil && sec.lockUntil > Date.now();
  const btn = $("pin-verify-btn"), inp = $("pin-verify-input");
  if (locked) {
    const secsLeft = Math.ceil((sec.lockUntil - Date.now()) / 1000);
    btn.disabled = true; inp.disabled = true;
    showMsg("pin-verify-msg", `محاولات كثيرة — انتظر ${secsLeft} ثانية`, false);
    setTimeout(updatePinLockUI, 1000);
  } else {
    btn.disabled = false; inp.disabled = false;
  }
}
$("pin-verify-btn").addEventListener("click", async () => {
  const sec = getSecurity();
  if (sec.lockUntil && sec.lockUntil > Date.now()) return;
  const val = $("pin-verify-input").value.trim();
  if (!/^\d{4,6}$/.test(val)) return showMsg("pin-verify-msg", "أدخل كلمة التحقق", false);
  const btn = $("pin-verify-btn"); btn.disabled = true; btn.textContent = "جارٍ التحقق...";
  try {
    const hash = await sha256Hex("uruk-pin:" + S.uid + ":" + val);
    if (hash === sec.pinHash) {
      await db.collection("users").doc(S.uid).update({ "security.failedAttempts": 0, "security.lockUntil": null });
      S.me.security = { ...sec, failedAttempts: 0, lockUntil: null };
      logSecurityEvent("pin_verify_success");
      history.back();
      // نسأل عن الوثوق بالجهاز، ثم نفتح صفحة الأمان
      setTimeout(() => openTrustDevicePrompt(() => openAccountSecurity()), 150);
    } else {
      const attempts = (sec.failedAttempts || 0) + 1;
      const locked = attempts >= 5;
      const patch = { "security.failedAttempts": attempts };
      if (locked) patch["security.lockUntil"] = Date.now() + 60000;
      await db.collection("users").doc(S.uid).update(patch);
      S.me.security = { ...sec, failedAttempts: attempts, lockUntil: locked ? Date.now() + 60000 : null };
      logSecurityEvent("pin_verify_failed", { attempts });
      const inp = $("pin-verify-input");
      inp.classList.remove("shake"); void inp.offsetWidth; inp.classList.add("shake");
      showMsg("pin-verify-msg", locked ? "محاولات كثيرة — قفل مؤقت لدقيقة" : `كلمة تحقق خاطئة (محاولة ${attempts}/5)`, false);
      if (locked) updatePinLockUI();
    }
  } catch (e) { showMsg("pin-verify-msg", "تعذّر التحقق", false); }
  finally { btn.disabled = false; btn.textContent = "تحقق"; }
});
$("pin-verify-input").addEventListener("keydown", (e) => { if (e.key === "Enter") $("pin-verify-btn").click(); });

/* ---- نافذة "الوثوق بهذا الجهاز" بعد نجاح التحقق ---- */
function openTrustDevicePrompt(onDone) {
  openSheet("trust-device-sheet");
  const finish = (days) => { closeAllSheets(); if (days !== undefined) trustThisDevice(days); onDone(); };
  $("trust-30").onclick = () => finish(30);
  $("trust-90").onclick = () => finish(90);
  $("trust-forever").onclick = () => finish(null);
  $("trust-skip").onclick = () => finish(undefined);
}

/* ---- حذف كلمة التحقق (يتطلب تحقق ناجح مسبق، أي أننا أصلاً بصفحة الأمان) ---- */
async function removePin() {
  if (!(await customConfirm("حذف كلمة التحقق؟ سيصبح الوصول للحساب والأمان بلا حماية إضافية.", { title: "حذف كلمة التحقق", danger: true }))) return;
  try {
    await db.collection("users").doc(S.uid).update({
      "security.pinHash": null, "security.trustedDevices": [], "security.failedAttempts": 0, "security.lockUntil": null,
    });
    S.me.security = { pinHash: null, trustedDevices: [], failedAttempts: 0, lockUntil: null };
    logSecurityEvent("pin_removed");
    toast("تم حذف كلمة التحقق");
    history.back();
  } catch (e) { toast("تعذّر الحذف"); }
}

/* ---- صفحة سجل الأمان ---- */
const SECURITY_EVENT_LABELS = {
  pin_created: "إنشاء كلمة تحقق", pin_changed: "تغيير كلمة تحقق", pin_removed: "حذف كلمة تحقق",
  pin_verify_success: "تحقق ناجح", pin_verify_failed: "محاولة تحقق فاشلة",
  password_changed: "تغيير كلمة المرور", login: "تسجيل دخول", logout: "تسجيل خروج",
  login_new_device: "🔐 دخول من جهاز جديد",
  email_change_requested: "طلب تغيير البريد الإلكتروني", email_removed: "حذف البريد الإلكتروني",
  phone_changed: "تغيير رقم الهاتف", phone_linked: "ربط رقم هاتف",
  backup_phone_added: "إضافة رقم احتياطي", backup_phone_removed: "حذف الرقم الاحتياطي",
  totp_enabled: "🔐 تفعيل التحقق بخطوتين", totp_disabled: "تعطيل التحقق بخطوتين",
};
function openSecurityLogScreen() {
  openScreen("security-log-screen");
  const list = $("security-log-list");
  const log = (S.me && Array.isArray(S.me.securityLog)) ? [...S.me.securityLog].reverse() : [];
  if (!log.length) { list.innerHTML = emptyStateHTML("shield", "لا توجد أحداث مسجّلة بعد"); injectIcons(list); return; }
  list.innerHTML = log.map((e) => {
    const label = SECURITY_EVENT_LABELS[e.type] || e.type;
    const danger = e.type === "pin_verify_failed" || e.type === "pin_removed" || e.type === "login_new_device";
    const d = new Date(e.at);
    const time = d.toLocaleString("ar-IQ", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" });
    return `<div class="seclog-row ${danger ? "danger" : ""}">
      <div class="seclog-label">${escapeHtml(label)}</div>
      <div class="seclog-meta">${escapeHtml(e.os || "")} · ${escapeHtml(e.browser || "")} · ${time}</div>
    </div>`;
  }).join("");
}

/* ---- الأجهزة الموثوقة ---- */
function openTrustedDevicesScreen() {
  openScreen("trusted-devices-screen");
  const list = $("trusted-devices-list");
  const sec = getSecurity();
  const devices = Array.isArray(sec.trustedDevices) ? sec.trustedDevices : [];
  if (!devices.length) { list.innerHTML = emptyStateHTML("lock", "لا توجد أجهزة موثوقة"); injectIcons(list); return; }
  list.innerHTML = devices.map((d) => {
    const isCurrent = d.deviceId === getDeviceId();
    const exp = d.expiresAt === null ? "موثوق دائماً" : (d.expiresAt > Date.now() ? "حتى " + new Date(d.expiresAt).toLocaleDateString("ar-IQ") : "منتهي");
    return `<div class="session-row ${isCurrent ? "current" : ""}">
      <span class="session-icon" data-icon="${d.type === "هاتف" ? "user" : "globe"}"></span>
      <div class="session-info">
        <div class="session-name">${escapeHtml(d.os || "جهاز")} · ${escapeHtml(d.browser || "")}</div>
        <div class="session-sub">${exp}</div>
      </div>
      <button class="session-end" data-untrust="${escapeHtml(d.deviceId)}">إزالة</button>
    </div>`;
  }).join("");
  injectIcons(list);
  qsa("[data-untrust]", list).forEach((btn) => btn.addEventListener("click", async () => {
    const remaining = devices.filter((d) => d.deviceId !== btn.dataset.untrust);
    await db.collection("users").doc(S.uid).update({ "security.trustedDevices": remaining });
    S.me.security.trustedDevices = remaining;
    openTrustedDevicesScreen();
  }));
}
/* ============================================================
   إدارة الحساب — البريد الإلكتروني ورقم الهاتف
   نفس نمط changePassword: إعادة مصادقة إجبارية قبل أي تغيير حساس.
   رقم الهاتف يعيد استخدام خادم OTP الموجود (send-otp / verify-otp)
   بدون أي نقطة طرفية جديدة.
   ============================================================ */
/* ============================================================
   إدارة الحساب — البريد الإلكتروني وأرقام الهاتف
   ------------------------------------------------------------
   قاعدة أمنية جوهرية: لازم يبقى **وسيلة استرداد واحدة على الأقل**
   (بريد موثّق أو رقم موثّق). بدونها المستخدم يفقد حسابه للأبد لو نسي
   كلمة المرور. القاعدة مطبّقة بالواجهة هنا، ومقترح تطبيقها بقواعد
   Firestore كمان (دفاع مضاعف — الواجهة لحالها ممكن تُتجاوز).
   ============================================================ */

// عدّ وسائل الاسترداد الموثّقة المتاحة حالياً
function recoveryMethods() {
  const u = auth.currentUser || {};
  const list = [];
  if (u.email && u.emailVerified) list.push("email");
  if (S.me.phone && S.me.phoneVerified) list.push("phone");
  if (S.me.backupPhone && S.me.backupPhoneVerified) list.push("backupPhone");
  return list;
}
// هل يجوز حذف وسيلة معيّنة؟ (لا، إذا كانت الأخيرة)
function canRemoveRecovery(method) {
  const left = recoveryMethods().filter((m) => m !== method);
  return left.length > 0;
}
function statusBadge(state) {
  return state === "verified" ? '<span class="sec-badge ok">✅ موثّق</span>'
    : state === "pending" ? '<span class="sec-badge pending">⏳ بانتظار التحقق</span>'
    : '<span class="sec-badge none">❌ غير موثّق</span>';
}

/* ── مركز الحساب والأمان ── */
function refreshAccountInfo() {
  const u = auth.currentUser; if (!u) return;
  const emailSub = $("email-row-sub"), phoneSub = $("phone-row-sub");
  if (emailSub) emailSub.textContent = u.email
    ? u.email + (u.emailVerified ? " · موثّق" : " · بانتظار التحقق") : "غير مرتبط";
  if (phoneSub) {
    const cnt = (S.me.phone ? 1 : 0) + (S.me.backupPhone ? 1 : 0);
    phoneSub.textContent = S.me.phone
      ? S.me.phone + (cnt > 1 ? " + رقم احتياطي" : "") : "غير مرتبط";
  }
  const hasPass = (u.providerData || []).some((p) => p.providerId === "password");
  const pwSub = $("password-row-sub");
  if (pwSub) pwSub.textContent = hasPass ? "تغيير كلمة مرور حسابك" : "حسابك مسجّل بالهاتف — ماكو كلمة مرور";
  const warn = $("recovery-warning");
  if (warn) {
    const n = recoveryMethods().length;
    warn.textContent = n === 0
      ? "⚠️ ماكو أي وسيلة استرداد موثّقة — لو نسيت كلمة المرور راح تخسر حسابك. وثّق بريدك أو رقمك."
      : n === 1 ? "عندك وسيلة استرداد وحدة — يُنصح بإضافة وسيلة ثانية احتياطاً."
      : "✅ عندك أكثر من وسيلة استرداد — حسابك محمي.";
    warn.className = "sec-note" + (n === 0 ? " sec-note-danger" : "");
  }
}

/* ── شاشة البريد الإلكتروني ── */
function openEmailScreen() {
  openScreen("email-screen");
  const u = auth.currentUser; if (!u) return;
  const has = !!u.email, verified = has && u.emailVerified;
  $("em-current").textContent = u.email || "ماكو بريد مرتبط";
  $("em-status").textContent = has
    ? (verified ? "بريد تسجيل الدخول — موثّق" : "افتح رسالة التأكيد بصندوق وارد بريدك")
    : "أضف بريداً لاستعادة حسابك";
  $("em-badge").outerHTML = statusBadge(has ? (verified ? "verified" : "pending") : "none")
    .replace('class="sec-badge', 'id="em-badge" class="sec-badge');
  $("em-resend-row").classList.toggle("hidden", !has || verified);
  $("em-form-label").innerHTML = '<span class="section-dot ic-blue" data-icon="edit"></span>' + (has ? "تغيير البريد" : "إضافة بريد");
  $("em-save-btn").textContent = has ? "حفظ البريد" : "إضافة البريد";
  injectIcons($("em-form-label"));
  // كلمة المرور للتأكيد مطلوبة فقط لحسابات البريد
  const hasPass = (u.providerData || []).some((p) => p.providerId === "password");
  $("em-pass").classList.toggle("hidden", !hasPass);
  // زر الحذف — يُعطّل لو البريد آخر وسيلة استرداد
  const delRow = $("em-delete-row"), canDel = has && canRemoveRecovery("email");
  delRow.classList.toggle("hidden", !has);
  delRow.classList.toggle("disabled-row", !canDel);
  $("em-delete-sub").textContent = canDel
    ? "راح تخسر إمكانية الاسترداد بالبريد" : "🔒 ما يمكن حذفه — آخر وسيلة استرداد بحسابك";
  $("em-msg").classList.add("hidden");
  $("em-new").value = ""; $("em-pass").value = "";
}

async function saveEmail() {
  const newEmail = $("em-new").value.trim();
  const pass = $("em-pass").value;
  if (!newEmail) return showMsg("em-msg", "اكتب البريد الإلكتروني", false);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) return showMsg("em-msg", "صيغة البريد غير صحيحة", false);
  const u = auth.currentUser;
  if (newEmail.toLowerCase() === (u.email || "").toLowerCase())
    return showMsg("em-msg", "هذا نفس بريدك الحالي", false);
  const hasPass = (u.providerData || []).some((p) => p.providerId === "password");
  if (hasPass && !pass) return showMsg("em-msg", "اكتب كلمة المرور للتأكيد", false);
  const btn = $("em-save-btn"); btn.disabled = true; btn.textContent = "جارٍ الحفظ...";
  try {
    if (hasPass) {
      const cred = firebase.auth.EmailAuthProvider.credential(u.email, pass);
      await u.reauthenticateWithCredential(cred);
    }
    // verifyBeforeUpdateEmail: ما يغيّر البريد إلا بعد تأكيد المستخدم من
    // رسالة تُرسل للبريد الجديد — يمنع قفل الحساب بخطأ إملائي
    await u.verifyBeforeUpdateEmail(newEmail);
    showMsg("em-msg", "أرسلنا رسالة تأكيد للبريد الجديد — افتحها وأكّد ✓", true);
    logSecurityEvent("email_change_requested");
    $("em-new").value = ""; $("em-pass").value = "";
  } catch (e) {
    showMsg("em-msg", authErrorMsg(e), false);
  } finally { btn.disabled = false; btn.textContent = "حفظ البريد"; }
}

async function resendEmailVerification() {
  try {
    await auth.currentUser.sendEmailVerification();
    toast("أُرسلت رسالة التحقق ✓ — افتح بريدك");
  } catch (e) { toast(authErrorMsg(e)); }
}

async function deleteEmail() {
  if (!canRemoveRecovery("email"))
    return toast("ما يمكن حذف آخر وسيلة استرداد — أضف رقم هاتف موثّق أولاً");
  if (!(await customConfirm(
    "راح تخسر إمكانية استعادة حسابك بالبريد. متأكد؟",
    { title: "حذف البريد", danger: true, confirmText: "حذف" }))) return;
  // ملاحظة: Firebase ما يسمح بإزالة البريد من حساب مزوّده password،
  // فنكتفي بحسابات الهاتف (اللي البريد فيها مزوّد إضافي)
  try {
    await auth.currentUser.unlink("password");
    logSecurityEvent("email_removed");
    toast("تم حذف البريد من حسابك ✓");
    openEmailScreen(); refreshAccountInfo();
  } catch (e) {
    toast(e.code === "auth/no-such-provider"
      ? "ما يمكن حذف البريد لأنه وسيلة تسجيل دخولك الوحيدة" : authErrorMsg(e));
  }
}

/* ── شاشة رقم الهاتف ── */
let phTarget = "primary", phPending = null;
function openPhoneScreen() {
  openScreen("phone-screen");
  const pv = !!S.me.phoneVerified, bv = !!S.me.backupPhoneVerified;
  $("ph-primary").textContent = S.me.phone || "ماكو رقم أساسي";
  $("ph-primary-status").textContent = S.me.phone
    ? (pv ? "رقم تسجيل دخولك — موثّق" : "بانتظار التحقق") : "أضف رقماً لاستعادة حسابك";
  $("ph-primary-badge").outerHTML = statusBadge(S.me.phone ? (pv ? "verified" : "pending") : "none")
    .replace('class="sec-badge', 'id="ph-primary-badge" class="sec-badge');
  $("ph-backup").textContent = S.me.backupPhone || "ماكو رقم احتياطي";
  $("ph-backup-badge").outerHTML = statusBadge(S.me.backupPhone ? (bv ? "verified" : "pending") : "none")
    .replace('class="sec-badge', 'id="ph-backup-badge" class="sec-badge');
  const delRow = $("ph-backup-delete-row"), canDel = !!S.me.backupPhone && canRemoveRecovery("backupPhone");
  delRow.classList.toggle("hidden", !S.me.backupPhone);
  delRow.classList.toggle("disabled-row", !canDel);
  $("ph-backup-delete-sub").textContent = canDel
    ? "حذف الرقم الاحتياطي من حسابك" : "🔒 ما يمكن حذفه — آخر وسيلة استرداد بحسابك";
  $("ph-msg").classList.add("hidden");
  $("ph-otp-wrap").classList.add("hidden");
  $("ph-number").value = ""; $("ph-otp").value = ""; phPending = null;
}

async function sendPhoneOtp() {
  const phone = fullPhoneE164From("ph-country", "ph-number");
  if (!phone || phone.length < 8) return showMsg("ph-msg", "اكتب رقم هاتف صحيح", false);
  if (phone === S.me.phone && phTarget === "primary") return showMsg("ph-msg", "هذا نفس رقمك الأساسي", false);
  if (phone === S.me.backupPhone && phTarget === "backup") return showMsg("ph-msg", "هذا نفس رقمك الاحتياطي", false);
  if (phTarget === "backup" && phone === S.me.phone) return showMsg("ph-msg", "الرقم الاحتياطي لازم يختلف عن الأساسي", false);
  if (phTarget === "primary" && phone === S.me.backupPhone) return showMsg("ph-msg", "هذا رقمك الاحتياطي — اختر رقماً غيره", false);
  const btn = $("ph-send-otp-btn"); btn.disabled = true; btn.textContent = "جارٍ الإرسال...";
  try {
    const r = await fetch(`${OTP_API_BASE}/api/send-otp`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.message || data.error || "فشل الإرسال");
    phPending = phone;
    $("ph-otp-wrap").classList.remove("hidden");
    showMsg("ph-msg", "أرسلنا رمز التحقق — اكتبه تحت", true);
  } catch (e) { showMsg("ph-msg", e.message || "تعذّر إرسال الرمز", false); }
  finally { btn.disabled = false; btn.textContent = "إرسال رمز التحقق"; }
}

async function verifyPhoneOtp() {
  const code = $("ph-otp").value.trim();
  if (!code || !phPending) return showMsg("ph-msg", "اكتب رمز التحقق", false);
  const btn = $("ph-verify-btn"); btn.disabled = true; btn.textContent = "جارٍ التأكيد...";
  try {
    const r = await fetch(`${OTP_API_BASE}/api/verify-otp`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: phPending, code }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.message || data.error || "رمز غير صحيح");
    const upd = phTarget === "primary"
      ? { phone: phPending, phoneVerified: true }
      : { backupPhone: phPending, backupPhoneVerified: true };
    await db.collection("users").doc(S.uid).set(upd, { merge: true });
    Object.assign(S.me, upd);
    logSecurityEvent(phTarget === "primary" ? "phone_changed" : "backup_phone_added");
    toast(phTarget === "primary" ? "تم تحديث رقمك الأساسي ✓" : "تم إضافة الرقم الاحتياطي ✓");
    openPhoneScreen(); refreshAccountInfo();
  } catch (e) { showMsg("ph-msg", e.message || "رمز غير صحيح", false); }
  finally { btn.disabled = false; btn.textContent = "تأكيد الرقم"; }
}

async function deleteBackupPhone() {
  if (!canRemoveRecovery("backupPhone"))
    return toast("ما يمكن حذف آخر وسيلة استرداد بحسابك");
  if (!(await customConfirm("حذف الرقم الاحتياطي من حسابك؟",
    { title: "حذف الرقم الاحتياطي", danger: true, confirmText: "حذف" }))) return;
  try {
    await db.collection("users").doc(S.uid).set(
      { backupPhone: FV.delete(), backupPhoneVerified: FV.delete() }, { merge: true });
    delete S.me.backupPhone; delete S.me.backupPhoneVerified;
    logSecurityEvent("backup_phone_removed");
    toast("تم حذف الرقم الاحتياطي ✓");
    openPhoneScreen(); refreshAccountInfo();
  } catch (e) { toast("تعذّر الحذف: " + (e.code || e.message)); }
}

// رسائل أخطاء المصادقة بالعربي — موحّدة لكل شاشات الحساب
function authErrorMsg(e) {
  const m = {
    "auth/wrong-password": "كلمة المرور غير صحيحة",
    "auth/email-already-in-use": "هذا البريد مستخدم بحساب ثاني",
    "auth/invalid-email": "صيغة البريد غير صحيحة",
    "auth/requires-recent-login": "سجّل خروج ودخول من جديد ثم حاول",
    "auth/too-many-requests": "محاولات كثيرة — انتظر شوي وحاول",
    "auth/weak-password": "كلمة المرور ضعيفة",
  };
  return m[e.code] || ("تعذّرت العملية: " + (e.code || e.message));
}


async function changePassword() {
  const cur = $("sec-current-pass").value;
  const nw = $("sec-new-pass").value;
  const cf = $("sec-confirm-pass").value;
  if (!cur || !nw) return showMsg("sec-pass-msg", "املأ كل الحقول", false);
  if (nw.length < 6) return showMsg("sec-pass-msg", "كلمة المرور الجديدة قصيرة (٦ أحرف فأكثر)", false);
  if (nw !== cf) return showMsg("sec-pass-msg", "تأكيد كلمة المرور غير مطابق", false);
  const btn = $("sec-change-pass-btn"); btn.disabled = true; btn.textContent = "جارٍ التغيير...";
  try {
    const user = auth.currentUser;
    const cred = firebase.auth.EmailAuthProvider.credential(user.email, cur);
    await user.reauthenticateWithCredential(cred);
    await user.updatePassword(nw);
    showMsg("sec-pass-msg", "تم تغيير كلمة المرور ✓", true);
    logSecurityEvent("password_changed");
    ["sec-current-pass", "sec-new-pass", "sec-confirm-pass"].forEach((id) => $(id).value = "");
  } catch (e) {
    const msg = e.code === "auth/wrong-password" ? "كلمة المرور الحالية غير صحيحة"
      : e.code === "auth/weak-password" ? "كلمة المرور ضعيفة"
      : "تعذّر التغيير: " + (e.code || e.message);
    showMsg("sec-pass-msg", msg, false);
  } finally { btn.disabled = false; btn.textContent = "تغيير كلمة المرور"; }
}
// تبديل التحقق بخطوتين (يُخزّن بالملف)


/* ===================== قائمة المحادثات (Realtime) ===================== */
let chatsReady = false;
function listenChats() {
  if (S.unsubs.chats) S.unsubs.chats();
  chatsReady = false;
  // نستخدم where فقط ثم نرتب محلياً لتجنب فشل القائمة إذا لم يُنشأ
  // الفهرس المركب في مشروع Firebase بعد النشر.
  S.unsubs.chats = db.collection("chats")
    .where("members", "array-contains", S.uid)
    .onSnapshot(async (snap) => {
      $("chats-skeleton").classList.add("hidden");
      S.chats = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      // تنبيه صوتي/داخلي عند رسالة واردة — يشمل أول محادثة توصل من جهة جديدة (added)
      // وليس فقط تحديث محادثة قائمة (modified)، حتى ما تضيع أول رسالة من حساب ثاني
      if (chatsReady) {
        snap.docChanges().forEach((ch) => {
          if (ch.type === "added" || ch.type === "modified") {
            const c = ch.doc.data();
            if (c.lastMessage && c.lastMessage.senderId !== S.uid &&
                (!S.currentChat || S.currentChat.chatId !== ch.doc.id)) {
              if (!(S.me.muted || []).includes(ch.doc.id)) { playTone("recv"); notifyInApp(c); }
            }
          }
        });
      }
      chatsReady = true;
      updateUnreadIndicators();
      if (!S.unifiedActive) await renderChatList();
    }, (e) => {
      // بدل الفشل الصامت (مثلاً فهرس Firestore ناقص) — نبيّن السبب ونحاول تحديث الصفحة تلقائياً
      console.error("chats:", e);
      $("chats-skeleton").classList.add("hidden");
      toast("تعذّر تحميل المحادثات مباشرة: " + (e.code || e.message));
    });
}

async function renderChatList(filter = "") {
  const list = $("chat-list");
  const rows = [];
  // المثبتة أولاً ثم حسب آخر رسالة، والمؤرشفة مخفية إلا عند الطلب
  const pinned = S.me.pinned || [];
  const archived = S.me.archived || [];
  const archCount = S.chats.filter((c) => archived.includes(c.id)).length;
  const toMillis = (v) => {
    if (!v) return 0;
    if (typeof v.toMillis === "function") return v.toMillis();
    if (typeof v === "number") return v;
    if (v.seconds) return (v.seconds * 1000) + Math.floor((v.nanoseconds || 0) / 1000000);
    return 0;
  };
  const sorted = [...S.chats].sort((a, b) => {
    const pa = pinned.includes(a.id) ? 1 : 0, pb = pinned.includes(b.id) ? 1 : 0;
    if (pb !== pa) return pb - pa;
    return toMillis(b.lastTime) - toMillis(a.lastTime);
  });
  for (const c of sorted) {
    if (archived.includes(c.id) && !S.showArchived) continue;
    // محادثة محذوفة "من عندي" — تختفي إلا لو صار نشاط جديد بعد وقت الحذف
    // (الطرف الثاني راسل من جديد = تظهر تلقائياً، نفس نمط WhatsApp)
    const deletedAt = S.me.deletedChatsAt && S.me.deletedChatsAt[c.id];
    if (deletedAt) {
      const delMs = deletedAt.toMillis ? deletedAt.toMillis() : 0;
      const lastMs = c.lastTime && c.lastTime.toMillis ? c.lastTime.toMillis() : 0;
      if (lastMs <= delMs) continue; // ماكو نشاط جديد بعد الحذف — تبقى مخفية
    }
    // محادثة ذاتية (Saved Messages) — كل الأعضاء نفس حسابي، ماكو "طرف ثاني"
    const isSelfChat = Array.isArray(c.members) && c.members.every((m) => m === S.uid);
    const peerId = isSelfChat ? S.uid : (Array.isArray(c.members) ? c.members.find((m) => m !== S.uid) : null);
    let peer;
    try {
      peer = isSelfChat ? { ...S.me, uid: S.uid, name: "الرسائل المحفوظة" } : await getUser(peerId);
    } catch (err) {
      console.warn("chat peer load:", c.id, err);
      peer = { uid: peerId || "", name: "مستخدم", photo: "", online: false };
    }
    if (filter && !(peer.name || "").toLowerCase().includes(filter.toLowerCase())) continue;
    const unread = (c.unread && c.unread[S.uid]) || 0;
    const lm = c.lastMessage;
    const mine = lm && lm.senderId === S.uid;
    const muted = (S.me.muted || []).includes(c.id);
    let ticks = "";
    if (mine && lm.type !== "deleted") {
      const cls = lm.status === "read" ? "ticks read" : "ticks";
      ticks = `<span class="${cls}">${lm.status === "sent" ? "✓" : "✓✓"}</span>`;
    }
    rows.push(`
      <div class="chat-row" data-peer="${peerId}" data-chat="${c.id}">
        <img class="chat-avatar ${hasActiveStory(peerId) ? "has-story" : ""}" src="${avatarOf(peer)}" loading="lazy" alt="">
        <div class="chat-info">
          <div class="chat-top">
            <div class="chat-name">${escapeHtml(displayNameOf(peer))}${verifiedBadgeHtml(peer)}</div>
            <div class="chat-time ${unread ? "unread-time" : ""}">${fmtChatTime(c.lastTime)}</div>
          </div>
          <div class="chat-bottom">
            <div class="chat-last">${ticks}${escapeHtml(lastMsgLabel(lm))}</div>
            <div style="display:flex;gap:5px;align-items:center">
              ${archived.includes(c.id) ? '<span class="pin-icon">🗂️</span>' : ""}
              ${pinned.includes(c.id) ? '<span class="pin-icon">📌</span>' : ""}
              ${muted ? '<span class="muted-icon">🔇</span>' : ""}
              ${unread ? `<span class="unread-badge">${unread}</span>` : ""}
            </div>
          </div>
        </div>
      </div>`);
  }
  const skeleton = $("chats-skeleton").outerHTML;
  const archToggle = archCount
    ? `<div class="archive-toggle" id="archive-toggle">🗂️ الأرشيف (${archCount}) ${S.showArchived ? "▲" : "▼"}</div>` : "";
  list.innerHTML = skeleton + archToggle + rows.join("");
  const at = $("archive-toggle");
  if (at) at.addEventListener("click", () => { S.showArchived = !S.showArchived; renderChatList(filter); });
  $("chats-empty").classList.toggle("hidden", S.chats.length > 0);
  qsa(".chat-row", list).forEach((r) => {
    r.addEventListener("click", async () => {
      const peer = await getUser(r.dataset.peer);
      openChat(r.dataset.peer, peer);
    });
    attachRowGestures(r);
  });
  syncActiveChatRow(); // نحافظ على تمييز المحادثة المفتوحة بعد كل إعادة رسم
}

/* تمييز المحادثة المفتوحة حالياً بالقائمة الجانبية (مهم على الديسكتوب) */
function syncActiveChatRow() {
  const openId = S.currentChat && S.currentChat.chatId;
  qsa(".chat-row").forEach((r) => r.classList.toggle("active", !!openId && r.dataset.chat === openId));
}

/* ضغط مطول على صف محادثة → تثبيت/كتم */
function attachRowGestures(row) {
  let timer = null, moved = false;
  row.addEventListener("touchstart", () => {
    moved = false;
    timer = setTimeout(() => { if (!moved) { vibrate(30); showRowSheet(row.dataset.chat); } }, 500);
  }, { passive: true });
  row.addEventListener("touchmove", () => { moved = true; clearTimeout(timer); }, { passive: true });
  row.addEventListener("touchend", () => clearTimeout(timer));
  row.addEventListener("contextmenu", (e) => { e.preventDefault(); showRowSheet(row.dataset.chat); });
}
let rowSheetChatId = null;
function showRowSheet(chatId) {
  rowSheetChatId = chatId;
  const pinned = (S.me.pinned || []).includes(chatId);
  const muted = (S.me.muted || []).includes(chatId);
  const arch = (S.me.archived || []).includes(chatId);
  qs('[data-row-act="archive"]', $("chatrow-sheet")).textContent = arch ? "🗂️ إخراج من الأرشيف" : "🗂️ أرشفة المحادثة";
  qs('[data-row-act="pin"]', $("chatrow-sheet")).textContent = pinned ? "📌 إلغاء التثبيت" : "📌 تثبيت المحادثة";
  qs('[data-row-act="mute"]', $("chatrow-sheet")).textContent = muted ? "🔔 إلغاء الكتم" : "🔇 كتم المحادثة";
  openSheet("chatrow-sheet");
}
$("chatrow-sheet").addEventListener("click", async (e) => {
  const act = e.target.dataset.rowAct;
  if (!act || !rowSheetChatId) return;
  closeAllSheets();
  const FV = firebase.firestore.FieldValue;
  const meRef = db.collection("users").doc(S.uid);
  if (act === "pin") {
    const pinned = (S.me.pinned || []).includes(rowSheetChatId);
    await meRef.update({ pinned: pinned ? FV.arrayRemove(rowSheetChatId) : FV.arrayUnion(rowSheetChatId) });
    S.me.pinned = pinned ? (S.me.pinned || []).filter(x => x !== rowSheetChatId) : [...(S.me.pinned || []), rowSheetChatId];
    toast(pinned ? "أُلغي التثبيت" : "تم التثبيت 📌");
  }
  if (act === "mute") {
    const muted = (S.me.muted || []).includes(rowSheetChatId);
    await meRef.update({ muted: muted ? FV.arrayRemove(rowSheetChatId) : FV.arrayUnion(rowSheetChatId) });
    S.me.muted = muted ? (S.me.muted || []).filter(x => x !== rowSheetChatId) : [...(S.me.muted || []), rowSheetChatId];
    toast(muted ? "أُلغي الكتم 🔔" : "تم الكتم 🔇");
  }
  if (act === "archive") {
    const arch = (S.me.archived || []).includes(rowSheetChatId);
    await meRef.update({ archived: arch ? FV.arrayRemove(rowSheetChatId) : FV.arrayUnion(rowSheetChatId) });
    S.me.archived = arch ? (S.me.archived || []).filter(x => x !== rowSheetChatId) : [...(S.me.archived || []), rowSheetChatId];
    toast(arch ? "أُخرجت من الأرشيف" : "تمت الأرشفة 🗂️");
  }
  if (act === "delete") {
    if (!(await customConfirm("حذف هذي المحادثة من عندك؟ تختفي من قائمتك فقط (الطرف الثاني ما يتأثر) — لو راسلك من جديد ترجع تلقائياً.", { title: "حذف المحادثة", danger: true, confirmText: "حذف" }))) return;
    // حذف "من عندي بس" — نمط آمن قياسي، ما يمسح شي من عند الطرف الثاني.
    // نخزّن وقت الحذف؛ لو آخر رسالة بالمحادثة أحدث من هذا الوقت (يعني
    // راسل من جديد)، تظهر تلقائياً بقائمة المحادثات من جديد.
    await meRef.update({ [`deletedChatsAt.${rowSheetChatId}`]: FV.serverTimestamp() });
    S.me.deletedChatsAt = { ...(S.me.deletedChatsAt || {}), [rowSheetChatId]: { toMillis: () => Date.now() } };
    toast("تم حذف المحادثة 🗑️");
  }
  renderChatList();
});

/* ===================== البحث الموحّد (مستخدمين + قنوات + كروبات + محادثاتي) ===================== */
$("header-search-btn").addEventListener("click", () => {
  // نفتح تبويب المحادثات حتى تظهر النتائج بمكان واضح
  const chatsTab = qs('.tab[data-tab="chats"]');
  if (chatsTab && !chatsTab.classList.contains("active")) chatsTab.click();
  $("main-search-bar").classList.remove("hidden");
  $("main-search-input").focus();
});
$("main-search-close").addEventListener("click", () => {
  $("main-search-bar").classList.add("hidden");
  $("main-search-input").value = "";
  S.unifiedActive = false;
  renderChatList();
});

let unifiedTimer = null;
$("main-search-input").addEventListener("input", (e) => {
  const term = e.target.value.trim();
  clearTimeout(unifiedTimer);
  if (!term) { S.unifiedActive = false; renderChatList(); return; }
  S.unifiedActive = true;
  // استجابة فورية: نعرض حالة تحميل خفيفة ثم نبحث بعد توقف بسيط
  unifiedTimer = setTimeout(() => unifiedSearch(term), 220);
});

// بحث موحّد يجمع كل الأنواع بنفس القائمة
async function unifiedSearch(term) {
  const list = $("chat-list");
  const t = term.replace(/^@/, "").toLowerCase();
  list.innerHTML = `<div class="search-hint-row">جارٍ البحث عن «${escapeHtml(term)}» ...</div>`;

  // تشغيل كل الاستعلامات بالتوازي = أسرع استجابة
  const usersByName = db.collection("users").orderBy("nameLower").startAt(t).endAt(t + "\uf8ff").limit(15).get();
  const usersByUser = db.collection("users").orderBy("username").startAt(t).endAt(t + "\uf8ff").limit(15).get();
  const commByName  = db.collection("channels").orderBy("nameLower").startAt(t).endAt(t + "\uf8ff").limit(20).get();
  // المعرف الدقيق: يكشف حتى القنوات/الكروبات الخاصة (مثل رابط تليكرام)
  const exactUname  = db.collection("usernames").doc(t).get();

  let usersRes = [], commRes = [], seenU = new Set(), seenC = new Set();
  try {
    const [uN, uU, cN, ex] = await Promise.all([usersByName, usersByUser, commByName, exactUname]);
    [uN, uU].forEach((snap) => snap.forEach((d) => {
      const u = d.data();
      if (u.uid === S.uid || seenU.has(u.uid)) return;
      seenU.add(u.uid); S.usersCache[u.uid] = u; usersRes.push(u);
    }));
    cN.forEach((d) => {
      const c = { id: d.id, ...d.data() };
      if ((c.visibility || "public") !== "public") return; // الخاص ما يظهر بالاسم
      if (seenC.has(c.id)) return; seenC.add(c.id); commRes.push(c);
    });
    // نتيجة المعرف الدقيق
    if (ex.exists) {
      const data = ex.data();
      if (data.ref && !seenC.has(data.ref)) {
        const cd = await db.collection("channels").doc(data.ref).get();
        if (cd.exists) { seenC.add(cd.id); commRes.unshift({ id: cd.id, ...cd.data() }); }
      } else if (data.uid && data.uid !== S.uid && !seenU.has(data.uid)) {
        const ud = await db.collection("users").doc(data.uid).get();
        if (ud.exists) { seenU.add(data.uid); usersRes.unshift(ud.data()); }
      }
    }
  } catch (e) { console.warn("unified search:", e); }

  // إذا صار انتقال أو انمسح النص أثناء البحث لا نكتب فوق شي
  if (!S.unifiedActive) return;
  renderUnifiedResults(usersRes, commRes, term);
}

function renderUnifiedResults(users, comms, term) {
  const list = $("chat-list");
  if (!users.length && !comms.length) {
    list.innerHTML = `<div class="search-hint-row">لا نتائج لـ «${escapeHtml(term)}»<br><small>جرّب الاسم أو المعرف @username</small></div>`;
    return;
  }
  let html = "";
  if (users.length) {
    html += `<p class="section-label">مستخدمون</p>`;
    html += users.map((u) => `
      <div class="chat-row uni-row" data-kind="user" data-id="${u.uid}">
        <img class="chat-avatar" src="${avatarOf(u)}" loading="lazy" alt="">
        <div class="chat-info">
          <div class="chat-name">${escapeHtml(u.name)} ${u.username ? `<span class="username-tag">@${escapeHtml(u.username)}</span>` : ""}</div>
          <div class="chat-last">${escapeHtml(u.about || "")}</div>
        </div>
        <span class="uni-badge badge-user">مستخدم</span>
      </div>`).join("");
  }
  if (comms.length) {
    html += `<p class="section-label">قنوات وكروبات</p>`;
    html += comms.map((c) => {
      const isGroup = c.type === "group";
      const priv = (c.visibility || "public") === "private";
      const count = (c.members || []).length;
      return `
      <div class="chat-row uni-row" data-kind="comm" data-id="${c.id}">
        <div class="channel-avatar">${escapeHtml((c.name || "#")[0])}</div>
        <div class="chat-info">
          <div class="chat-name">${escapeHtml(c.name)} ${c.username ? `<span class="username-tag">@${escapeHtml(c.username)}</span>` : ""} ${priv ? '<span class="lock-tag">🔒</span>' : ""}</div>
          <div class="channel-meta">${count} ${isGroup ? "عضو" : "متابع"} · ${escapeHtml((c.desc || "").slice(0, 40))}</div>
        </div>
        <span class="uni-badge ${isGroup ? "badge-group" : "badge-channel"}">${isGroup ? "كروب" : "قناة"}</span>
      </div>`;
    }).join("");
  }
  list.innerHTML = html;
  qsa(".uni-row", list).forEach((r) => r.addEventListener("click", async () => {
    if (r.dataset.kind === "user") {
      const u = await getUser(r.dataset.id);
      closeUnifiedSearch();
      openChat(r.dataset.id, u);
    } else {
      closeUnifiedSearch();
      openChannel(r.dataset.id);
    }
  }));
}

function closeUnifiedSearch() {
  $("main-search-bar").classList.add("hidden");
  $("main-search-input").value = "";
  S.unifiedActive = false;
  renderChatList();
}

/* ===================== التبويبات ===================== */
qsa(".tab").forEach((t, i) => t.addEventListener("click", () => {
  qsa(".tab").forEach((x) => x.classList.remove("active"));
  t.classList.add("active");
  qs(".tab-indicator").style.transform = `translateX(${-i * 100}%)`;
  qsa(".tab-page").forEach((p) => p.classList.remove("active"));
  $("page-" + t.dataset.tab).classList.add("active");
  vibrate(8);
}));

/* ===================== القائمة الرئيسية ===================== */
$("header-menu-btn").addEventListener("click", (e) => {
  e.stopPropagation();
  $("main-dropdown").classList.toggle("hidden");
});
document.addEventListener("click", (e) => {
  if (!e.target.closest(".dropdown, #header-menu-btn, #chat-menu-btn")) {
    $("main-dropdown").classList.add("hidden");
    $("chat-dropdown").classList.add("hidden");
  }
});
$("main-dropdown").addEventListener("click", (e) => {
  const act = e.target.dataset.act;
  $("main-dropdown").classList.add("hidden");
  if (act === "profile") openProfile();
  if (act === "saved") openChat(S.uid, { ...S.me, uid: S.uid, name: "الرسائل المحفوظة" });
  if (act === "settings") openScreen("settings-screen");
  if (act === "admin") openScreen("admin-panel-screen");
  if (act === "logout") logout();
});
/* خروج سلس: نفصل كل المستمعين ونصفّر الحالة ثم ننتقل بانسيابية
   لشاشة الدخول — بدون location.reload() اللي يسبب وميض وإعادة تحميل كاملة */
function detachAllListeners() {
  Object.keys(S.unsubs || {}).forEach((k) => {
    try { if (typeof S.unsubs[k] === "function") S.unsubs[k](); } catch (e) {}
    S.unsubs[k] = null;
  });
}
async function logout() {
  const overlay = $("route-fade");
  overlay.classList.add("show");           // تعتيم لطيف قبل الانتقال
  if (S.uid) { try { await logSecurityEvent("logout"); } catch (e) {} }
  await new Promise((r) => setTimeout(r, 220));
  try { setPresence(false); } catch (e) {}
  detachAllListeners();
  sessionStorage.removeItem("totpVerified");
  try { await auth.signOut(); } catch (e) {}

  // تصفير الحالة داخل الذاكرة (بدون إعادة تحميل الصفحة)
  S.uid = null; S.me = null; S.currentChat = null;
  S.isAdmin = false; S.usersCache = {};
  closeAllSheets();
  qsa(".screen.slide.open").forEach((el) => el.classList.remove("open"));
  $("main-screen").classList.add("hidden");

  // onAuthStateChanged سيستدعي showOnly("login-screen") تلقائياً،
  // لكن نستدعيها هنا أيضاً لضمان الفورية قبل رفع التعتيم
  showOnly("login-screen");
  resetLoginForms();
  overlay.classList.remove("show");
}
function resetLoginForms() {
  ["signin-email", "signin-password", "signup-email", "signup-password", "phone-number", "phone-code",
   "phone-login-password", "signup-phone-number", "signup-phone-password", "signup-phone-confirm", "robot-checkbox", "sms-verify-toggle",
   "recover-new-pass", "recover-new-pass-confirm", "recover-phone-number"].forEach((id) => {
    const el = $(id); if (!el) return;
    if (el.type === "checkbox") el.checked = false; else el.value = "";
  });
  ["signin-msg", "signup-msg", "phone-msg", "phone-code-msg", "signup-phone-msg", "recover-msg"].forEach((id) => { const el = $(id); if (el) el.classList.add("hidden"); });
  // ارجع لشاشة الترحيب
  if (typeof showAuthPane === "function") showAuthPane("welcome");
  PhoneAuth.pendingPassword = null; PhoneAuth.pendingRecoveryEmail = null; PhoneAuth.authEmail = null; PhoneAuth.resetMode = false;
}

/* ===================== محادثة جديدة (بحث المستخدمين) ===================== */
$("fab").addEventListener("click", () => {
  const tab = qs(".tab.active").dataset.tab;
  if (tab === "channels") { openCreateScreen(); }
  else if (tab === "status") { openStatusCompose(); }
  else { openScreen("newchat-screen"); $("user-search-input").value = ""; loadUsers(""); }
});
$("header-cam-btn").addEventListener("click", () => toast("افتح محادثة لإرسال صورة 📷"));

async function loadUsers(term = "") {
  const list = $("users-list");
  list.innerHTML = "";
  // بدون بحث فعلي — ما نعرض أي حساب (خصوصية: لا يظهر مستخدمون عشوائياً بدون طلب)
  if (!term.trim()) {
    $("users-count").textContent = "";
    list.innerHTML = `<div class="search-hint-row">اكتب اسم الشخص أو معرّفه (@username) للبحث عنه</div>`;
    return;
  }
  let q;
  if (term.startsWith("@")) {
    // بحث بالمعرف
    const t = term.slice(1).toLowerCase();
    q = db.collection("users").orderBy("username").startAt(t).endAt(t + "\uf8ff").limit(30);
  } else {
    const t = term.toLowerCase();
    q = db.collection("users").orderBy("nameLower").startAt(t).endAt(t + "\uf8ff").limit(30);
  }
  const snap = await q.get();
  let count = 0;
  snap.forEach((d) => {
    const u = d.data();
    if (u.uid === S.uid) return;
    S.usersCache[u.uid] = u;
    count++;
    const row = document.createElement("div");
    row.className = "chat-row";
    row.innerHTML = `
      <img class="chat-avatar" src="${avatarOf(u)}" loading="lazy" alt="">
      <div class="chat-info">
        <div class="chat-name">${escapeHtml(u.name)} ${u.username ? `<span class="username-tag">@${escapeHtml(u.username)}</span>` : ""}</div>
        <div class="chat-last">${escapeHtml(u.about || "")}</div>
      </div>`;
    row.addEventListener("click", () => { history.back(); setTimeout(() => openChat(u.uid, u), 100); });
    list.appendChild(row);
  });
  $("users-count").textContent = count ? `${count} مستخدم` : "";
  if (!count) list.innerHTML = `<div class="search-hint-row">ماكو نتائج لـ «${escapeHtml(term)}»</div>`;
}
let userSearchTimer;
$("user-search-input").addEventListener("input", (e) => {
  clearTimeout(userSearchTimer);
  userSearchTimer = setTimeout(() => loadUsers(e.target.value.trim()), 350);
});

/* ============================================================
   شاشة المحادثة
   ============================================================ */

async function openChat(peerId, peer) {
  const chatId = chatIdOf(S.uid, peerId);
  S.currentChat = { chatId, peerId, peer };
  S.replyTo = null; S.oldestDoc = null; S.editingMsg = null;
  hideReplyBar();
  $("reply-bar").classList.remove("editing");
  syncActiveChatRow();
  // نحفظ آخر محادثة مفتوحة محلياً — تُستخدم لاستعادة نفس الشاشة تلقائياً
  // لو المستخدم أغلق التطبيق وفتحه من جديد (بدل الرجوع لقائمة المحادثات فارغة)
  try { localStorage.setItem("uruk-last-chat", peerId); } catch (e) {}
  // "عدم إزعاج ذكي" — نسجّل مين نتحدّث معه الحين بقاعدة البيانات؛ الخادم يتحقق
  // من هذا قبل إرسال أي إشعار (ما فايدة إشعار لمحادثة المستخدم شايفها أصلاً)
  db.collection("users").doc(S.uid).update({ activeChatWith: peerId }).catch(() => {});

  // أي محادثة تُفتح (من أي مسار: بحث، محادثة جديدة، قائمة) ترجع القائمة الجانبية
  // فوراً لعرض المحادثات الحقيقية بدل ما تعلق على نتيجة بحث قديمة
  if (S.unifiedActive) {
    S.unifiedActive = false;
    $("main-search-bar").classList.add("hidden");
    $("main-search-input").value = "";
    renderChatList();
  }

  $("chat-peer-name").innerHTML = `${escapeHtml(displayNameOf(peer))}${verifiedBadgeHtml(peer)}`;
  // حساب محذوف — نعطّل الكتابة كلياً (ماكو أحد راح يستلم الرسالة أصلاً)
  $("composer").classList.toggle("hidden", !!peer.deleted);
  $("composer-deleted-notice").classList.toggle("hidden", !peer.deleted);
  $("chat-peer-avatar").src = avatarOf(peer);
  $("chat-peer-status").textContent = (peerId === S.adminUid) ? "الدعم متوفر ٢٤ ساعة" : "";
  $("messages").innerHTML = "";
  $("typing-indicator").classList.add("hidden");
  $("emoji-panel").classList.add("hidden");
  openScreen("chat-screen");

  // متابعة حالة الطرف الآخر (متصل / آخر ظهور / يكتب) — حساب الدعم يظهر متاحاً دائماً
  if (S.unsubs.peer) S.unsubs.peer();
  S.unsubs.peer = db.collection("users").doc(peerId).onSnapshot((d) => {
    const u = d.data(); if (!u) return;
    S.usersCache[peerId] = u;
    S.currentChat.peer = u;
    if (peerId === S.adminUid) { $("chat-peer-status").textContent = "الدعم متوفر ٢٤ ساعة"; $("chat-peer-avatar").src = avatarOf(u); return; }
    const hideLS = u.privacy && u.privacy.hideLastSeen;
    $("chat-peer-status").textContent = u.online ? "متصل الآن" : (hideLS ? "" : fmtLastSeen(u.lastSeen));
    $("chat-peer-avatar").src = avatarOf(u);
  });

  // متابعة مؤشر الكتابة
  if (S.unsubs.typing) S.unsubs.typing();
  S.unsubs.typing = db.collection("chats").doc(chatId).onSnapshot((d) => {
    const c = d.data();
    const isTyping = c && c.typing && c.typing[peerId];
    $("typing-indicator").classList.toggle("hidden", !isTyping);
    if (isTyping) {
      $("chat-peer-status").textContent = "يكتب الآن...";
      scrollBottom();
    } else if (S.currentChat && S.currentChat.peer) {
      if (peerId === S.adminUid) { $("chat-peer-status").textContent = "الدعم متوفر ٢٤ ساعة"; return; }
      const u = S.currentChat.peer;
      const hideLS = u.privacy && u.privacy.hideLastSeen;
      $("chat-peer-status").textContent = u.online ? "متصل الآن" : (hideLS ? "" : fmtLastSeen(u.lastSeen));
    }
  });

  listenMessages(chatId);
  clearUnread(chatId);
}

function leaveChat() {
  if (S.unsubs.messages) S.unsubs.messages();
  if (S.unsubs.peer) S.unsubs.peer();
  if (S.unsubs.typing) S.unsubs.typing();
  setTyping(false);
  S.currentChat = null;
  db.collection("users").doc(S.uid).update({ activeChatWith: firebase.firestore.FieldValue.delete() }).catch(() => {});
}

function clearUnread(chatId) {
  db.collection("chats").doc(chatId).set({ unread: { [S.uid]: 0 } }, { merge: true }).catch(() => {});
}

/* ===================== الرسائل (Realtime + Pagination) ===================== */
const PAGE_SIZE = 30;

function listenMessages(chatId) {
  if (S.unsubs.messages) S.unsubs.messages();
  const ref = db.collection("chats").doc(chatId).collection("messages")
    .orderBy("time", "desc").limit(PAGE_SIZE);

  let first = true;
  S.unsubs.messages = ref.onSnapshot((snap) => {
    if (!S.currentChat || S.currentChat.chatId !== chatId) return;
    S.oldestDoc = snap.docs[snap.docs.length - 1] || null;
    $("load-more").classList.toggle("hidden", snap.docs.length < PAGE_SIZE);

    const msgs = snap.docs.map((d) => ({ id: d.id, ...d.data() })).reverse();
    renderMessages(msgs);
    if (first) { scrollBottom(false); first = false; } else scrollBottom();
    markIncoming(chatId, msgs);
  });
}

// تحميل رسائل أقدم عند السحب للأعلى
$("load-more").addEventListener("click", loadOlder);
$("messages-wrap").addEventListener("scroll", function () {
  if (this.scrollTop < 40 && !$("load-more").classList.contains("hidden")) loadOlder();
});
let loadingOlder = false;
async function loadOlder() {
  if (loadingOlder || !S.oldestDoc || !S.currentChat) return;
  loadingOlder = true;
  const wrap = $("messages-wrap"), prevH = wrap.scrollHeight;
  const snap = await db.collection("chats").doc(S.currentChat.chatId).collection("messages")
    .orderBy("time", "desc").startAfter(S.oldestDoc).limit(PAGE_SIZE).get();
  if (snap.empty) { $("load-more").classList.add("hidden"); loadingOlder = false; return; }
  S.oldestDoc = snap.docs[snap.docs.length - 1];
  const older = snap.docs.map((d) => ({ id: d.id, ...d.data() })).reverse();
  const frag = document.createDocumentFragment();
  let lastDay = null;
  older.forEach((m, i) => {
    if (m.time && dayKey(m.time) !== lastDay) { lastDay = dayKey(m.time); frag.appendChild(dateDivider(m.time)); }
    const prev = older[i - 1], next = older[i + 1];
    const isFirst = !prev || prev.senderId !== m.senderId || (prev.time && dayKey(prev.time) !== dayKey(m.time));
    const isLast = !next || next.senderId !== m.senderId;
    frag.appendChild(buildMsgEl(m, isFirst, isLast));
  });
  $("messages").prepend(frag);
  wrap.scrollTop = wrap.scrollHeight - prevH;
  if (snap.docs.length < PAGE_SIZE) $("load-more").classList.add("hidden");
  loadingOlder = false;
}

function dateDivider(ts) {
  const div = document.createElement("div");
  div.className = "date-divider";
  div.innerHTML = `<span>${fmtDay(ts)}</span>`;
  return div;
}

function renderMessages(msgs) {
  const box = $("messages");
  box.innerHTML = "";
  let lastDay = null;
  msgs.forEach((m, i) => {
    if (m.time && dayKey(m.time) !== lastDay) { lastDay = dayKey(m.time); box.appendChild(dateDivider(m.time)); }
    const prev = msgs[i - 1], next = msgs[i + 1];
    const isFirst = !prev || prev.senderId !== m.senderId || (prev.time && dayKey(prev.time) !== dayKey(m.time));
    const isLast = !next || next.senderId !== m.senderId;
    box.appendChild(buildMsgEl(m, isFirst, isLast));
  });
}

// بناء عنصر رسالة واحدة — isFirst: أول رسالة بسلسلة نفس المرسل (فاصل أعلى) · isLast: آخرها (زاوية الذيل المدببة)
function buildMsgEl(m, isFirst = true, isLast = true) {
  const mine = m.senderId === S.uid;
  const el = document.createElement("div");
  el.className = `msg ${mine ? "me" : "other"} ${isFirst ? "group-first" : ""} ${isLast ? "tail" : ""}`;
  el.dataset.id = m.id;

  // محذوفة لدي؟ لا تُعرض
  if ((m.deletedFor || []).includes(S.uid)) { el.style.display = "none"; return el; }

  // حظر صامت: رسائل المحظور صامتاً يشوفها هو فقط، وتُخفى عن أي طرف آخر
  if (!mine && S.shadowSet.has(m.senderId)) { el.style.display = "none"; return el; }

  let body = "";

  // الرد المقتبس
  if (m.replyTo && m.type !== "deleted") {
    body += `<div class="msg-reply"><b>${escapeHtml(m.replyTo.name)}</b><span>${escapeHtml(m.replyTo.preview)}</span></div>`;
  }

  if (m.type === "deleted") {
    body += `<span class="deleted-text">🚫 تم حذف هذه الرسالة</span>`;
    el.classList.add("deleted");
  } else if (m.type === "image") {
    // نعرض المصغّر فوراً (thumbUrl) ثم نحمّل الصورة الكاملة من Storage (mediaUrl)
    const thumb = m.thumbUrl || m.mediaUrl || "";
    body += `<img class="msg-img" src="${thumb}" data-full="${m.mediaUrl || ""}" loading="lazy" alt="">`;
    if (m.mediaCleaned) body += `<span class="msg-media-removed">🗑️ الأصل عالي الجودة انمسح بعد المشاهدة</span>`;
    if (m.text) body += `<div class="msg-caption msg-text">${linkifyHtml(escapeHtml(m.text))}</div>`;
  } else if (m.type === "video") {
    const thumb = m.thumbUrl || "";
    body += `
      <div class="msg-video-wrap" data-video-url="${m.mediaUrl || ""}">
        <img class="msg-video-thumb" src="${thumb}" loading="lazy" alt="">
        ${m.mediaCleaned
          ? `<span class="msg-media-removed msg-media-removed-video">🗑️ انمسح بعد المشاهدة</span>`
          : `<div class="msg-video-play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></div>`}
        ${m.duration && !m.mediaCleaned ? `<span class="msg-video-duration">${escapeHtml(m.duration)}</span>` : ""}
      </div>`;
    if (m.text) body += `<div class="msg-caption msg-text">${linkifyHtml(escapeHtml(m.text))}</div>`;
  } else if (m.type === "audio") {
    body += `
      <div class="msg-audio" data-src="${m.mediaUrl}">
        <button class="audio-play">▶</button>
        <div class="audio-bar"><div class="audio-fill"></div></div>
        <span class="audio-time">${m.duration || "0:00"}</span>
      </div>`;
  } else if (m.type === "file") {
    const fi = fileIconFor(m.fileName || "");
    const sizeLabel = m.fileSize ? fmtFileSize(m.fileSize) : "";
    const curChat = S.currentChat && S.chats.find((c) => c.id === S.currentChat.chatId);
    const noSaveFile = !!(curChat && curChat.noSave);
    body += `
      <div class="msg-file">
        <span class="file-icon" style="background:${fi.color}">${fi.icon}</span>
        <div class="file-meta">
          <div class="file-name">${escapeHtml(m.fileName || "ملف")}</div>
          <div class="file-sub">${sizeLabel ? sizeLabel + " · " : ""}${noSaveFile ? '<span class="nosave-label">🔒 محظور الحفظ</span>' : `<button type="button" class="file-download-btn" data-dl-url="${m.mediaUrl}" data-dl-name="${escapeHtml(m.fileName || "uruk-file")}">تنزيل</button>`}</div>
        </div>
      </div>`;
  } else {
    body += `<span class="msg-text">${linkifyHtml(escapeHtml(m.text))}</span>`;
  }

  // الوقت وعلامات القراءة داخل الفقاعة
  let ticks = "";
  if (mine && m.type !== "deleted") {
    const cls = m.status === "read" ? "ticks read" : "ticks";
    ticks = `<span class="${cls}">${m.status === "sent" ? "✓" : "✓✓"}</span>`;
  }
  const editedMark = m.edited && m.type !== "deleted" ? `<span class="edited-mark">معدّلة</span> ` : "";
  body += `<span class="msg-meta">${editedMark}${fmtTime(m.time)} ${ticks}</span>`;
  if (m.type !== "deleted") body += buildReactionsHtml(m.reactions, "msg-reactions");

  el.innerHTML = body;
  twemojiParse(el);
  attachMsgGestures(el, m);
  if (S.currentChat && m.type !== "deleted") {
    const msgRef = db.collection("chats").doc(S.currentChat.chatId).collection("messages").doc(m.id);
    wireReactionPills(el, msgRef, m.reactions);
  }
  const img = qs(".msg-img", el);
  if (img) {
    // ترقية المصغّر للصورة الكاملة داخل الفقاعة بمجرد تحميلها من Storage
    const full = img.dataset.full;
    if (full && full !== img.src) {
      const hi = new Image();
      hi.onload = () => { img.src = full; };
      hi.src = full;
    }
    img.addEventListener("click", async () => {
      $("media-viewer-img").src = img.src; // ما هو معروض حالياً يظهر فوراً
      $("media-viewer").classList.remove("hidden");
      const curChat = S.currentChat && S.chats.find((c) => c.id === S.currentChat.chatId);
      const noSaveMedia = !!(curChat && curChat.noSave);
      $("media-viewer-save").classList.toggle("hidden", noSaveMedia);
      $("media-viewer-save").dataset.url = full || img.src;
      $("media-viewer-save").dataset.name = `uruk-image-${m.id}.jpg`;
      if (full) { $("media-viewer-img").src = full; return; }
      // توافق خلفي مع الرسائل القديمة المخزّنة في media/{mediaRef}
      if (m.mediaRef) {
        try {
          const d = await db.collection("media").doc(m.mediaRef).get();
          if (d.exists) { $("media-viewer-img").src = d.data().data; $("media-viewer-save").dataset.url = d.data().data; }
        } catch (e) { }
      }
    });
  }
  const videoWrap = qs(".msg-video-wrap", el);
  if (videoWrap) {
    videoWrap.addEventListener("click", () => {
      const url = videoWrap.dataset.videoUrl;
      if (!url) { toast("الملف الأصلي انمسح بعد ما شافه الطرفين — بس المصغّرة تضل بالمحادثة"); return; }
      $("media-viewer-img").classList.add("hidden");
      const v = $("media-viewer-video");
      v.classList.remove("hidden");
      v.src = url;
      $("media-viewer").classList.remove("hidden");
      const curChat = S.currentChat && S.chats.find((c) => c.id === S.currentChat.chatId);
      const noSaveMedia = !!(curChat && curChat.noSave);
      $("media-viewer-save").classList.toggle("hidden", noSaveMedia);
      $("media-viewer-save").dataset.url = url;
      $("media-viewer-save").dataset.name = `uruk-video-${m.id}.mp4`;
    });
  }
  const audio = qs(".msg-audio", el);
  if (audio) setupAudioMsg(audio);
  return el;
}

$("media-viewer-close").addEventListener("click", () => $("media-viewer").classList.add("hidden"));
$("media-viewer-save").addEventListener("click", () => {
  const url = $("media-viewer-save").dataset.url;
  const name = $("media-viewer-save").dataset.name || "uruk-image.jpg";
  if (url) downloadFile(url, name);
});

/* تشغيل الرسائل الصوتية */
let currentAudio = null;
function setupAudioMsg(el) {
  const btn = qs(".audio-play", el), fill = qs(".audio-fill", el), time = qs(".audio-time", el);
  btn.addEventListener("click", () => {
    if (currentAudio && !currentAudio.paused && currentAudio._el === el) {
      currentAudio.pause(); btn.textContent = "▶"; return;
    }
    if (currentAudio) { currentAudio.pause(); if (currentAudio._btn) currentAudio._btn.textContent = "▶"; }
    const a = new Audio(el.dataset.src);
    currentAudio = a; a._el = el; a._btn = btn;
    btn.textContent = "⏸";
    a.play();
    a.ontimeupdate = () => {
      if (a.duration) {
        fill.style.width = (a.currentTime / a.duration * 100) + "%";
        const s = Math.floor(a.currentTime);
        time.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
      }
    };
    a.onended = () => { btn.textContent = "▶"; fill.style.width = "0%"; };
  });
}

/* تعليم الرسائل الواردة كواصلة/مقروءة */
function markIncoming(chatId, msgs) {
  const batch = db.batch();
  let dirty = false;
  // إذا مطفي "علامات القراءة" نعلّم الرسائل بأنها وصلت فقط بدون قراءة
  const receipts = !(S.me.privacy && S.me.privacy.readReceipts === false);
  const newStatus = receipts ? "read" : "delivered";
  msgs.forEach((m) => {
    if (m.senderId !== S.uid && m.status !== "read" && m.status !== newStatus && m.type !== "deleted") {
      batch.update(db.collection("chats").doc(chatId).collection("messages").doc(m.id), { status: newStatus });
      dirty = true;
      // كلا طرفي المحادثة الفردية شافوا الرسالة الحين — ننظّف الملف
      // الأصلي عالي الجودة من التخزين (الفقاعة والمصغّرة يضلوا كما هم)
      if (["image", "video"].includes(m.type) && m.mediaUrl && !m.mediaCleaned) cleanupSeenMedia(chatId, m.id);
    }
  });
  if (dirty) {
    batch.commit().catch(() => {});
    clearUnread(chatId);
    // تحديث حالة آخر رسالة في المحادثة (للعلامات الملونة بالقائمة)
    db.collection("chats").doc(chatId).update({ "lastMessage.status": newStatus }).catch(() => {});
  }
}
// تنظيف الملف الأصلي من Vercel Blob بعد ما يشوفه طرفا المحادثة كلاهم —
// طلب خفيف بالخلفية، فشله ما يوقف أي شي بالواجهة (يُعاد المحاولة لاحقاً
// تلقائياً بمجرد ما نفتح نفس المحادثة من جديد، لأن mediaCleaned يضل false)
async function cleanupSeenMedia(chatId, messageId) {
  try {
    const idToken = await auth.currentUser.getIdToken();
    await fetch(`${OTP_API_BASE}/api/blob-cleanup`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken, chatId, messageId }),
    });
  } catch (e) { console.warn("cleanup media:", e); }
}

function scrollBottom(smooth = true) {
  const w = $("messages-wrap");
  w.scrollTo({ top: w.scrollHeight, behavior: smooth ? "smooth" : "auto" });
}

/* ===================== إيماءات الرسالة (سحب للرد + ضغط مطول) ===================== */
function attachMsgGestures(el, m) {
  if (m.type === "deleted") return;
  let startX = 0, startY = 0, dx = 0, longTimer = null, moved = false;

  el.addEventListener("touchstart", (e) => {
    startX = e.touches[0].clientX; startY = e.touches[0].clientY; dx = 0; moved = false;
    longTimer = setTimeout(() => { if (!moved) { vibrate(30); showMsgSheet(m, el); } }, 480);
  }, { passive: true });

  el.addEventListener("touchmove", (e) => {
    dx = e.touches[0].clientX - startX;
    const dy = e.touches[0].clientY - startY;
    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) { moved = true; clearTimeout(longTimer); }
    // سحب لليسار (RTL) للرد
    if (dx < 0 && Math.abs(dy) < 30) {
      el.classList.add("swiping");
      el.style.transform = `translateX(${Math.max(dx, -70)}px)`;
    }
  }, { passive: true });

  el.addEventListener("touchend", () => {
    clearTimeout(longTimer);
    el.classList.remove("swiping");
    el.style.transform = "";
    if (dx < -55) { vibrate(15); setReply(m); }
  });

  // للحاسوب: كلك يمين = خيارات
  el.addEventListener("contextmenu", (e) => { e.preventDefault(); showMsgSheet(m, el); });
}

function showMsgSheet(m, el) {
  S.selectedMsg = m;
  qsa(".msg.selected").forEach((x) => x.classList.remove("selected"));
  el.classList.add("selected");
  $("msg-sheet").querySelector('[data-msg-act="delete-all"]').classList.toggle("hidden", m.senderId !== S.uid);
  // التعديل متاح فقط لرسائلك النصية غير المحذوفة
  const canEdit = m.senderId === S.uid && m.type === "text" && m.type !== "deleted";
  $("msg-act-edit").classList.toggle("hidden", !canEdit);
  // النسخ يُخفى لغير النصوص
  const copyBtn = $("msg-sheet").querySelector('[data-msg-act="copy"]');
  if (copyBtn) copyBtn.classList.toggle("hidden", m.type !== "text");
  // الحفظ يظهر فقط للوسائط (صورة/صوت/ملف)، ويُخفى لو المحادثة عليها منع حفظ
  const curChat = S.currentChat && S.chats.find((c) => c.id === S.currentChat.chatId);
  const noSave = !!(curChat && curChat.noSave);
  const hasMedia = ["image", "video", "audio", "file"].includes(m.type) && m.mediaUrl;
  $("msg-act-save").classList.toggle("hidden", !hasMedia || noSave);
  openSheet("msg-sheet");
}

$("messages").addEventListener("click", (e) => {
  const btn = e.target.closest(".file-download-btn");
  if (!btn) return;
  e.stopPropagation();
  downloadFile(btn.dataset.dlUrl, btn.dataset.dlName);
});

$("reaction-bar").addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-react]");
  const emoji = btn && btn.dataset.react;
  if (!emoji || !S.selectedMsg || !S.currentChat) return;
  const m = S.selectedMsg;
  closeAllSheets();
  qsa(".msg.selected").forEach((x) => x.classList.remove("selected"));
  const msgRef = db.collection("chats").doc(S.currentChat.chatId).collection("messages").doc(m.id);
  await toggleReaction(msgRef, m.reactions, emoji);
});

$("msg-sheet").addEventListener("click", async (e) => {
  const act = e.target.dataset.msgAct;
  if (!act || !S.selectedMsg) return;
  const m = S.selectedMsg;
  closeAllSheets();
  qsa(".msg.selected").forEach((x) => x.classList.remove("selected"));
  const msgRef = db.collection("chats").doc(S.currentChat.chatId).collection("messages").doc(m.id);

  if (act === "reply") setReply(m);
  if (act === "edit") startEditMessage(m);
  if (act === "copy") {
    try { await navigator.clipboard.writeText(m.text || m.mediaUrl || ""); toast("تم النسخ 📋"); }
    catch { toast("تعذر النسخ"); }
  }
  if (act === "forward") { S.forwardMsg = m; openForward(); }
  if (act === "save") {
    if (!m.mediaUrl) { toast("ماكو ملف بهذي الرسالة"); }
    else {
      const ext = m.type === "image" ? "jpg" : m.type === "video" ? "mp4" : m.type === "audio" ? "ogg" : (m.fileName || "").split(".").pop() || "bin";
      const name = m.type === "file" ? (m.fileName || `uruk-file.${ext}`) : `uruk-${m.type}-${m.id}.${ext}`;
      downloadFile(m.mediaUrl, name);
    }
  }
  if (act === "delete-me") {
    msgRef.update({ deletedFor: firebase.firestore.FieldValue.arrayUnion(S.uid) });
    toast("تم الحذف لديك");
  }
  if (act === "delete-all") {
    msgRef.update({ type: "deleted", text: "", mediaUrl: "", replyTo: null });
    db.collection("chats").doc(S.currentChat.chatId).update({ "lastMessage.type": "deleted", "lastMessage.text": "" }).catch(() => {});
    toast("تم الحذف لدى الجميع");
  }
});

/* ===================== الرد Reply ===================== */
function previewOf(m) {
  return m.type === "image" ? "📷 صورة" : m.type === "video" ? "🎥 فيديو" : m.type === "audio" ? "🎤 رسالة صوتية" : m.type === "file" ? "📄 ملف" : (m.text || "");
}
function setReply(m) {
  S.replyTo = {
    id: m.id,
    name: m.senderId === S.uid ? "أنت" : S.currentChat.peer.name,
    preview: previewOf(m).slice(0, 80),
  };
  $("reply-name").textContent = S.replyTo.name;
  $("reply-text").textContent = S.replyTo.preview;
  $("reply-bar").classList.remove("hidden");
  $("msg-input").focus();
}
function hideReplyBar() { S.replyTo = null; $("reply-bar").classList.add("hidden"); }
$("reply-cancel").addEventListener("click", () => { if (S.editingMsg) cancelEdit(); else hideReplyBar(); });

/* ===================== إعادة التوجيه ===================== */
async function openForward() {
  openScreen("forward-screen");
  const list = $("forward-list");
  list.innerHTML = "";
  if (!S.chats.length) { list.innerHTML = emptyStateHTML("chat", "ماكو محادثات لإعادة التوجيه إليها"); injectIcons(list); return; }
  for (const c of S.chats) {
    const peerId = c.members.find((x) => x !== S.uid);
    const peer = await getUser(peerId);
    const row = document.createElement("div");
    row.className = "chat-row";
    row.innerHTML = `<img class="chat-avatar" src="${avatarOf(peer)}" alt=""><div class="chat-info"><div class="chat-name">${escapeHtml(peer.name)}</div></div>`;
    row.addEventListener("click", async () => {
      const m = S.forwardMsg;
      await sendMessage({
        chatId: chatIdOf(S.uid, peerId), peerId,
        type: m.type, text: m.text || "", mediaUrl: m.mediaUrl || "",
        thumbUrl: m.thumbUrl || "", fileName: m.fileName || "", fileSize: m.fileSize || 0,
        duration: m.duration || "", mediaRef: m.mediaRef || "",
      });
      history.back();
      toast("تمت إعادة التوجيه ↪️");
    });
    list.appendChild(row);
  }
}

/* ===================== الإرسال ===================== */
async function sendMessage({ chatId, peerId, type, text = "", mediaUrl = "", thumbUrl = "", fileName = "", fileSize = 0, duration = "", mediaRef = "" }) {
  // التحقق من الحظر
  const peer = await getUser(peerId);
  if ((S.me.blocked || []).includes(peerId)) return toast("قمت بحظر هذا المستخدم — ألغِ الحظر أولاً");
  if ((peer.blocked || []).includes(S.uid)) return toast("لا يمكن إرسال الرسالة");

  const msg = {
    senderId: S.uid, type, text, mediaUrl, thumbUrl, fileName, fileSize, duration, mediaRef,
    replyTo: S.replyTo || null,
    time: firebase.firestore.FieldValue.serverTimestamp(),
    status: "sent", deletedFor: [],
  };
  const chatRef = db.collection("chats").doc(chatId);
  await chatRef.set({
    members: [S.uid, peerId],
    lastMessage: { senderId: S.uid, type, text: text || "", status: "sent" },
    lastTime: firebase.firestore.FieldValue.serverTimestamp(),
    unread: { [peerId]: firebase.firestore.FieldValue.increment(1), [S.uid]: 0 },
    typing: { [S.uid]: false },
  }, { merge: true });
  await chatRef.collection("messages").add(msg);
  playTone("send");
  hideReplyBar();
  // إشعار فوري "رسالة جديدة" عبر FCM — يوصل حتى لو الطرف الثاني مغلق التطبيق
  // تماماً (نفس آلية إشعار المكالمات بالضبط). فشل الإرسال هنا غير حرج أبداً؛
  // الاستماع اللحظي بالتطبيق يبقى المسار الأساسي لو الطرفين فاتحين التطبيق
  fetch(`${OTP_API_BASE}/api/send-message-push`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ toUid: peerId, fromUid: S.uid, fromName: S.me.name, fromPhoto: S.me.photo || "", chatId, preview: lastMsgLabel(msg) }),
  }).catch((e) => console.warn("message-push:", e));
}

/* زر الإرسال / المايك */
const msgInput = $("msg-input");
msgInput.addEventListener("input", () => {
  const has = msgInput.value.trim().length > 0;
  $("send-icon").classList.toggle("hidden", !has);
  $("mic-icon").classList.toggle("hidden", has);
  setTyping(true);
  clearTimeout(S.typingTimer);
  S.typingTimer = setTimeout(() => setTyping(false), 2200);
});
msgInput.addEventListener("keydown", (e) => { if (e.key === "Enter") trySendText(); });

$("send-btn").addEventListener("click", () => { if (msgInput.value.trim()) trySendText(); });

async function trySendText() {
  const text = msgInput.value.trim();
  if (!text || !S.currentChat) return;

  // وضع التعديل: نحدّث الرسالة بدل إرسال جديدة
  if (S.editingMsg) {
    const m = S.editingMsg;
    const msgRef = db.collection("chats").doc(S.currentChat.chatId).collection("messages").doc(m.id);
    msgInput.value = "";
    $("send-icon").classList.add("hidden"); $("mic-icon").classList.remove("hidden");
    cancelEdit();
    try {
      await msgRef.update({ text, edited: true });
      // لو كانت آخر رسالة، حدّث معاينة المحادثة
      db.collection("chats").doc(S.currentChat.chatId)
        .update({ "lastMessage.text": text }).catch(() => {});
      toast("تم تعديل الرسالة ✎");
    } catch (e) { toast("تعذّر التعديل: " + (e.code || e.message)); }
    return;
  }

  msgInput.value = "";
  $("send-icon").classList.add("hidden"); $("mic-icon").classList.remove("hidden");
  setTyping(false);
  await sendMessage({ chatId: S.currentChat.chatId, peerId: S.currentChat.peerId, type: "text", text });
}

/* ===================== تعديل رسالة ===================== */
function startEditMessage(m) {
  S.editingMsg = m;
  S.replyTo = null;
  const bar = $("reply-bar");
  $("reply-name").textContent = "تعديل الرسالة";
  $("reply-text").textContent = m.text || "";
  bar.classList.remove("hidden");
  bar.classList.add("editing");
  msgInput.value = m.text || "";
  msgInput.focus();
  $("send-icon").classList.remove("hidden"); $("mic-icon").classList.add("hidden");
}
function cancelEdit() {
  S.editingMsg = null;
  $("reply-bar").classList.remove("editing");
  $("reply-bar").classList.add("hidden");
}

/* مؤشر "يكتب الآن" */
function setTyping(v) {
  if (!S.currentChat) return;
  db.collection("chats").doc(S.currentChat.chatId)
    .set({ typing: { [S.uid]: v } }, { merge: true }).catch(() => {});
}

/* ===================== التسجيل الصوتي (ضغط مطول على المايك) ===================== */
const sendBtn = $("send-btn");
let pressTimer = null;

sendBtn.addEventListener("touchstart", (e) => {
  if (msgInput.value.trim()) return;
  pressTimer = setTimeout(startRecording, 250);
}, { passive: true });
sendBtn.addEventListener("touchend", () => { clearTimeout(pressTimer); if (S.recorder) stopRecording(false); });
sendBtn.addEventListener("touchmove", (e) => {
  // سحب بعيداً عن الزر = إلغاء
  const t = e.touches[0], r = sendBtn.getBoundingClientRect();
  if (t.clientX > r.right + 80 || t.clientY < r.top - 80) { if (S.recorder) stopRecording(true); }
}, { passive: true });
// دعم الماوس للحاسوب
sendBtn.addEventListener("mousedown", () => { if (!msgInput.value.trim()) pressTimer = setTimeout(startRecording, 250); });
sendBtn.addEventListener("mouseup", () => { clearTimeout(pressTimer); if (S.recorder) stopRecording(false); });

async function startRecording() {
  // نلتقط هوية المحادثة الحالية *الآن* (لحظة بدء التسجيل) في متغيّرات محلية ثابتة —
  // لا نقرأها من S.currentChat عند الانتهاء، لأن المستخدم قد يبدّل المحادثة أثناء
  // التسجيل أو الرفع (يستغرق ثواني)، فترسل الرسالة الصوتية لمحادثة غلط تماماً.
  // هذا هو سبب "الرسالة الصوتية توصل لشخص غلط" بالضبط.
  const recChatId = S.currentChat.chatId;
  const recPeerId = S.currentChat.peerId;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    vibrate(40);
    S.recChunks = []; S.recCancelled = false;
    S.recorder = new MediaRecorder(stream, { audioBitsPerSecond: 24000 });
    // إيقاف تلقائي بعد 5 دقائق (أمان عام — الرفع الآن عبر Storage بلا حد 650KB القديم)
    setTimeout(() => { if (S.recorder && S.recorder.state === "recording") stopRecording(false); }, 300000);
    S.recorder.ondataavailable = (e) => S.recChunks.push(e.data);
    S.recorder.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      $("record-bar").classList.add("hidden");
      sendBtn.classList.remove("recording");
      clearInterval(S.recTimer);
      const dur = Math.round((Date.now() - S.recStart) / 1000);
      if (S.recCancelled || dur < 1) { S.recorder = null; return; }
      const blob = new Blob(S.recChunks, { type: "audio/webm" });
      S.recorder = null;
      toast("جارٍ إرسال الرسالة الصوتية...");
      const url = await uploadTo(`voice/${recChatId}/${Date.now()}.webm`, blob);
      await sendMessage({
        chatId: recChatId, peerId: recPeerId,
        type: "audio", mediaUrl: url,
        duration: `${Math.floor(dur / 60)}:${String(dur % 60).padStart(2, "0")}`,
      });
    };
    S.recorder.start();
    S.recStart = Date.now();
    sendBtn.classList.add("recording");
    $("record-bar").classList.remove("hidden");
    $("rec-time").textContent = "0:00";
    S.recTimer = setInterval(() => {
      const s = Math.round((Date.now() - S.recStart) / 1000);
      $("rec-time").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    }, 500);
  } catch (e) {
    console.error("mic:", e);
    if (e.name === "NotAllowedError") toast("رفضت صلاحية المايكروفون — فعّلها من إعدادات المتصفح");
    else if (e.name === "NotFoundError") toast("لا يوجد مايكروفون على هذا الجهاز");
    else if (!window.isSecureContext) toast("التسجيل الصوتي يحتاج اتصالاً آمناً (HTTPS)");
    else toast("تعذّر فتح المايكروفون: " + (e.name || e.message || ""));
  }
}
function stopRecording(cancelled) {
  S.recCancelled = cancelled;
  if (cancelled) { vibrate(60); toast("تم إلغاء التسجيل"); }
  try { S.recorder.stop(); } catch (e) { }
}

/* ===================== المرفقات (صور وملفات) ===================== */
/* ===================== الإرفاق الموحّد: زر واحد، ملف واحد =====================
   زر الإرفاق يفتح نافذة النظام لكل الملفات (صور وملفات معاً).
   نختار ملف واحد فقط، ونوجّهه تلقائياً:
   - صورة  → معاينة الصورة قبل الإرسال
   - غير ذلك → معاينة الملف قبل الإرسال
   لا تعدد، لا خلط، لا أزرار زائدة. */
$("attach-btn").addEventListener("click", () => {
  if (!S.currentChat) return toast("افتح محادثة أولاً");
  $("attach-input").click();
});
$("attach-input").addEventListener("change", (e) => {
  const f = e.target.files && e.target.files[0];
  e.target.value = ""; // نفرّغ حتى يشتغل حتى لو اخترت نفس الملف مرة ثانية
  if (!f) return;
  if (f.type && f.type.startsWith("image/")) {
    // مسار الصورة — معاينة مفردة
    pendingMediaKind = "image";
    pendingImages = [{ file: f, url: URL.createObjectURL(f) }];
    activeImageIdx = 0;
    $("img-caption").value = "";
    renderImageStrip();
    $("img-preview-el").classList.remove("hidden");
    $("img-preview-video").classList.add("hidden");
    $("img-preview").classList.remove("hidden");
  } else if (f.type && f.type.startsWith("video/")) {
    // مسار الفيديو — نفس نافذة معاينة الصورة، بعنصر video بدل img
    if (f.size > MAX_VIDEO_BYTES) { toast("الفيديو كبير جداً (>60MB)"); return; }
    pendingMediaKind = "video";
    pendingImages = [{ file: f, url: URL.createObjectURL(f) }];
    activeImageIdx = 0;
    $("img-caption").value = "";
    $("img-strip").innerHTML = ""; $("img-preview-count").textContent = "";
    $("img-preview-video").src = pendingImages[0].url;
    $("img-preview-el").classList.add("hidden");
    $("img-preview-video").classList.remove("hidden");
    $("img-preview").classList.remove("hidden");
  } else {
    // مسار الملف — معاينة مفردة
    pendingFiles = [f];
    renderFilePreview();
    $("file-preview").classList.remove("hidden");
  }
});

/* ===================== معاينة الصورة أو الفيديو قبل الإرسال (مفردة) ===================== */
let pendingImages = []; // [{file, url}] — عنصر واحد فقط الآن
let pendingMediaKind = "image"; // "image" أو "video" — أيهما معروض حالياً بنافذة المعاينة
let activeImageIdx = 0;
function renderImageStrip() {
  const strip = $("img-strip");
  if (!strip) return;
  // مع الرفع المفرد لم نعد نحتاج شريط مصغّرات؛ نعرض الصورة مباشرة
  strip.innerHTML = "";
  $("img-preview-count").textContent = "";
  if (pendingImages[0]) $("img-preview-el").src = pendingImages[0].url;
}
$("img-preview-close").addEventListener("click", () => {
  $("img-preview").classList.add("hidden");
  $("img-preview-video").pause();
  $("img-preview-video").removeAttribute("src");
  pendingImages = []; activeImageIdx = 0; pendingMediaKind = "image";
});
const MAX_IMAGE_BYTES = 12 * 1024 * 1024; // حد أمان قبل الضغط (يطابق حد الخادم بـ blob-upload.js)
/* ============================================================
   فقاعة صورة فورية بنمط تليكرام — تظهر بالمحادثة فور اختيار الصورة
   (قبل ما يخلص الرفع الفعلي)، مع حلقة تقدّم دائرية فوقها بدل توست
   نصي منفصل. تُحذف تلقائياً بمجرد وصول الرسالة الحقيقية من Firestore
   (الاستماع اللحظي الموجود أصلاً يعرضها بمكانها بدون أي تغيير عليه).
   ============================================================ */
function createPendingImageBubble(thumbDataUrl, caption) {
  const box = $("messages");
  const el = document.createElement("div");
  el.className = "msg me group-first tail pending-upload";
  el.innerHTML = `
    <div class="msg-media-wrap">
      <img class="msg-img" src="${thumbDataUrl}" alt="">
      <div class="msg-upload-overlay">
        <svg class="msg-upload-ring" viewBox="0 0 44 44">
          <circle class="ring-track" cx="22" cy="22" r="18"></circle>
          <circle class="ring-fill" cx="22" cy="22" r="18"></circle>
        </svg>
        <span class="msg-upload-pct">0%</span>
      </div>
    </div>
    ${caption ? `<div class="msg-caption msg-text">${escapeHtml(caption)}</div>` : ""}
    <span class="msg-meta">${fmtTime(Date.now())}</span>`;
  box.appendChild(el);
  box.scrollTop = box.scrollHeight;

  const ring = qs(".ring-fill", el);
  const pctLabel = qs(".msg-upload-pct", el);
  const overlay = qs(".msg-upload-overlay", el);
  const CIRC = 113.1;

  return {
    el,
    setProgress(p) {
      const pct = Math.max(0, Math.min(1, p));
      ring.style.strokeDashoffset = String(CIRC * (1 - pct));
      pctLabel.textContent = `${Math.round(pct * 100)}%`;
    },
    markFailed(retryFn) {
      overlay.classList.add("failed");
      overlay.innerHTML = `
        <svg class="msg-upload-retry-icon" viewBox="0 0 24 24"><path d="M12 5V2L7 7l5 5V9a5 5 0 11-4.9 6H5.06A7 7 0 1012 5z"/></svg>
        <span class="msg-upload-retry-label">تعذّر الإرسال — اضغط لإعادة المحاولة</span>`;
      overlay.style.flexDirection = "column";
      overlay.onclick = () => {
        overlay.classList.remove("failed"); overlay.style.flexDirection = "";
        overlay.innerHTML = `
          <svg class="msg-upload-ring" viewBox="0 0 44 44">
            <circle class="ring-track" cx="22" cy="22" r="18"></circle>
            <circle class="ring-fill" cx="22" cy="22" r="18"></circle>
          </svg>
          <span class="msg-upload-pct">0%</span>`;
        overlay.onclick = null;
        retryFn();
      };
    },
    remove() { el.remove(); },
  };
}

$("img-send-btn").addEventListener("click", async () => {
  if (!pendingImages.length || !S.currentChat) return;
  const caption = $("img-caption").value.trim();
  const file = pendingImages[0].file;
  const kind = pendingMediaKind;
  pendingImages = []; activeImageIdx = 0; pendingMediaKind = "image";
  $("img-preview").classList.add("hidden");
  $("img-preview-video").pause();
  $("img-caption").value = "";

  if (kind === "video") { sendVideoMessage(file, caption); return; }

  if (file.size > MAX_IMAGE_BYTES) { toast("الصورة كبيرة جداً (>12MB)"); return; }
  const thumbBlob = await compressImage(file, 300, .5);
  const thumb = await blobToDataUrl(thumbBlob);
  const bubble = createPendingImageBubble(thumb, caption);

  const attempt = async () => {
    bubble.setProgress(0);
    try {
      const fullBlob = await compressToFit(file, 1400, .78);
      const url = await uploadTo(
        `images/${S.currentChat.chatId}/${Date.now()}.jpg`, fullBlob,
        (p) => bubble.setProgress(p)
      );
      await sendMessage({
        chatId: S.currentChat.chatId, peerId: S.currentChat.peerId,
        type: "image", mediaUrl: url, thumbUrl: thumb, text: caption,
      });
      bubble.remove(); // الرسالة الحقيقية الحين موجودة بفايرستور — الاستماع اللحظي راح يعرضها
    } catch (e) {
      console.error("send image:", e);
      toast(uploadErrorMessage(e));
      bubble.markFailed(attempt);
    }
  };
  attempt();
});

// رسالة خطأ رفع موحّدة (صور/فيديو/ملفات) — تشرح السبب الأغلب بدل كود خام
function uploadErrorMessage(e) {
  if (e.code === "upload/stalled" || e.code === "upload/too-long") {
    return "الرفع علّق بدون أي تقدّم رغم نت قوي — تحقق من إعداد Vercel Blob (BLOB_READ_WRITE_TOKEN) بمشروعك";
  }
  return "تعذّر الرفع — اضغط لإعادة المحاولة";
}

// أول إطار من الفيديو كصورة مصغّرة (نفس فكرة compressImage بس من عنصر video)
function videoThumbnail(file) {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "metadata"; video.muted = true; video.playsInline = true;
    video.src = URL.createObjectURL(file);
    video.addEventListener("loadeddata", () => {
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 480 / (video.videoWidth || 480));
      canvas.width = Math.round((video.videoWidth || 480) * scale);
      canvas.height = Math.round((video.videoHeight || 270) * scale);
      canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => { URL.revokeObjectURL(video.src); resolve({ blob, duration: video.duration || 0 }); }, "image/jpeg", .7);
    });
    video.addEventListener("error", () => { URL.revokeObjectURL(video.src); reject(new Error("video_thumb_failed")); });
  });
}

async function sendVideoMessage(file, caption) {
  if (!S.currentChat) return;
  if (file.size > MAX_VIDEO_BYTES) { toast("الفيديو كبير جداً (>60MB)"); return; }
  let thumb = "";
  try {
    const { blob: thumbBlob, duration } = await videoThumbnail(file);
    thumb = await blobToDataUrl(thumbBlob);
    var videoDuration = duration;
  } catch (e) {
    console.warn("video thumb:", e); // نكمل بدون مصغّرة لو فشلت (نادر)
  }
  const bubble = createPendingImageBubble(thumb || "", caption);
  const attempt = async () => {
    bubble.setProgress(0);
    try {
      const ext = (file.name && file.name.split(".").pop()) || "mp4";
      const url = await uploadTo(
        `videos/${S.currentChat.chatId}/${Date.now()}.${ext}`, file,
        (p) => bubble.setProgress(p)
      );
      await sendMessage({
        chatId: S.currentChat.chatId, peerId: S.currentChat.peerId,
        type: "video", mediaUrl: url, thumbUrl: thumb,
        duration: videoDuration ? fmtDuration(videoDuration) : "", text: caption,
      });
      bubble.remove();
    } catch (e) {
      console.error("send video:", e);
      toast(uploadErrorMessage(e));
      bubble.markFailed(attempt);
    }
  };
  attempt();
}
function fmtDuration(sec) {
  sec = Math.round(sec || 0);
  const m = Math.floor(sec / 60), s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/* ===================== معاينة ملفات متعددة قبل الإرسال (أي نوع: PDF, ZIP, Word...) ===================== */
const FILE_ICONS = {
  pdf: { icon: "PDF", color: "#E5484D" }, zip: { icon: "ZIP", color: "#F5A623" }, rar: { icon: "RAR", color: "#F5A623" },
  doc: { icon: "DOC", color: "#2E6BFF" }, docx: { icon: "DOC", color: "#2E6BFF" },
  xls: { icon: "XLS", color: "#22A65C" }, xlsx: { icon: "XLS", color: "#22A65C" },
  ppt: { icon: "PPT", color: "#E5734D" }, pptx: { icon: "PPT", color: "#E5734D" },
  mp3: { icon: "🎵", color: "#8E7CF2" }, wav: { icon: "🎵", color: "#8E7CF2" },
  mp4: { icon: "🎬", color: "#8E7CF2" }, mov: { icon: "🎬", color: "#8E7CF2" },
  txt: { icon: "TXT", color: "#8791A8" },
};
function fileIconFor(name) {
  const ext = (name.split(".").pop() || "").toLowerCase();
  return FILE_ICONS[ext] || { icon: "📎", color: "#2E6BFF" };
}
function fmtFileSize(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}
let pendingFiles = []; // ملف واحد فقط
function renderFilePreview() {
  const box = $("file-preview-list");
  box.innerHTML = "";
  const f = pendingFiles[0];
  if (!f) return;
  const meta = fileIconFor(f.name);
  box.innerHTML = `
    <div class="file-preview-row">
      <div class="file-preview-icon" style="background:${meta.color}">${meta.icon}</div>
      <div class="file-preview-info">
        <div class="file-preview-name">${escapeHtml(f.name)}</div>
        <div class="file-preview-size">${fmtFileSize(f.size)}</div>
      </div>
    </div>`;
  $("file-preview-count").textContent = "";
}
$("file-preview-close").addEventListener("click", () => { $("file-preview").classList.add("hidden"); pendingFiles = []; });
const MAX_FILE_BYTES = 20 * 1024 * 1024; // يطابق حد الخادم بـ blob-upload.js: files/{chatId}/{file}
const MAX_VIDEO_BYTES = 60 * 1024 * 1024; // فيديوهات المحادثة — بدون ضغط (معقّد بالمتصفح)، سقف حجم فقط
$("file-send-btn").addEventListener("click", async () => {
  if (!pendingFiles.length || !S.currentChat) return;
  const items = pendingFiles; pendingFiles = [];
  $("file-preview").classList.add("hidden");
  for (const f of items) {
    if (f.size > MAX_FILE_BYTES) { toast(`"${f.name}" أكبر من الحد المسموح (20MB)`); continue; }
    const t = toast(`جارٍ رفع "${f.name}"... 0%`, "", true);
    try {
      const url = await uploadTo(`files/${S.currentChat.chatId}/${Date.now()}_${f.name}`, f,
        (p) => updateToast(t, `جارٍ رفع "${f.name}"... ${Math.round(p * 100)}%`));
      await sendMessage({ chatId: S.currentChat.chatId, peerId: S.currentChat.peerId, type: "file", mediaUrl: url, fileName: f.name, fileSize: f.size });
      updateToast(t, `تم رفع "${f.name}" ✓`);
    } catch (err) {
      console.error("send file:", err);
      let msg = err.code === "upload/stalled" || err.code === "upload/too-long"
        ? "الرفع علّق بدون تقدّم — لو تكررت رغم نت قوي فالسبب الأغلب إعدادات CORS بـ Storage"
        : (err.code || err.message || "خطأ غير معروف");
      updateToast(t, `تعذّر رفع "${f.name}": ${msg}`);
    }
  }
});

/* ===================== الإيموجي — لوحة احترافية مصنّفة ===================== */
// نعرض الإيموجي بمكتبة Twemoji (رسومات مفتوحة المصدر CC-BY 4.0) بدل الاعتماد
// على خط النظام — هذا يضمن نفس الشكل الأنيق الموحّد بكل جهاز (أندرويد/ويندوز/آيفون)
// بدل اختلاف شكل الإيموجي حسب نظام تشغيل كل مستخدم. رسومات آبل الفعلية محمية
// بحقوق نشر ولا يمكن استخدامها بتطبيق خارجي، فـ Twemoji هو البديل الاحترافي
// المجاني المعتمد بتطبيقات كبيرة (Discord, Slack, WhatsApp Web).
function twemojiParse(el) {
  if (window.twemoji) { try { twemoji.parse(el, { folder: "svg", ext: ".svg" }); } catch (e) {} }
}
const EMOJI_CATEGORIES = [
  { id: "smileys", label: "وجوه", icon: "😀", items: ["😀","😁","😂","🤣","😃","😄","😅","😆","😉","😊","😋","😎","😍","🥰","😘","🥲","🙂","🤗","🤩","🤔","🤨","😐","😑","😶","🙄","😏","😣","😮","😯","😪","😫","🥱","😴","😌","😛","😜","😝","🤤","😒","🙃","🤑","😲","🙁","😖","😞","😟","😤","😢","😭","😦","😧","😨","😩","🤯","😬","😰","😱","🥵","🥶","😳","🤪","😵","😡","😠","🤬","😷","🤒","🤕","🤢","🤮","🤧","😇","🥳","🥸","🤠","🤡","👻","💀","👽","🤖","🙈","🙉","🙊"] },
  { id: "gestures", label: "أيادي", icon: "👍", items: ["👍","👎","👌","🤌","✌️","🤞","🤟","🤘","🤙","👈","👉","👆","👇","☝️","✋","🤚","🖐️","🖖","👋","🤝","🙏","💪","🦾","✍️","🙌","👏","🤲","👐","🫡","💅","🤳","🫶"] },
  { id: "hearts", label: "قلوب", icon: "❤️", items: ["❤️","🧡","💛","💚","💙","💜","🖤","🤍","🤎","💔","❣️","💕","💞","💓","💗","💖","💘","💝","💟","☮️","✝️","☪️","🕉️","☯️","💯","✅","❌","❓","❗","⚠️","♻️","🔞","💫","⭐","🌟","✨"] },
  { id: "animals", label: "حيوانات", icon: "🐶", items: ["🐶","🐱","🐭","🐹","🐰","🦊","🐻","🐼","🐨","🐯","🦁","🐮","🐷","🐸","🐵","🐔","🐧","🐦","🦆","🦅","🦉","🐺","🐗","🐴","🦄","🐝","🦋","🐌","🐞","🐢","🐍","🐙","🦑","🦀","🐬","🐳","🐋","🦈","🐊","🐆","🐘","🦒","🐫","🦌","🐕","🐈","🐓","🕊️","🐇","🦔","🌵","🌲","🌴","🌱","🌿","🍀","🍂","🍄","🌸","🌹","🌻","🌞","🌝","🌙","🌎","☀️","⛅","🌈","☔","❄️","⚡","🔥"] },
  { id: "food", label: "طعام", icon: "🍕", items: ["🍏","🍎","🍐","🍊","🍋","🍌","🍉","🍇","🍓","🫐","🍒","🍑","🥭","🍍","🥥","🥝","🍅","🥑","🥦","🥒","🌶️","🌽","🥕","🥔","🍞","🥐","🥨","🧀","🥚","🍳","🥞","🥓","🍗","🍖","🌭","🍔","🍟","🍕","🥪","🌮","🌯","🥙","🍝","🍜","🍲","🍛","🍣","🍱","🥟","🍤","🍙","🍚","🍦","🍧","🍨","🍩","🍪","🎂","🍰","🧁","🍫","🍬","🍭","🍿","🥜","🍯","☕","🍵","🧃","🥤","🍺","🍻","🥂","🍷","🍹"] },
  { id: "activities", label: "نشاطات", icon: "⚽", items: ["⚽","🏀","🏈","⚾","🎾","🏐","🏉","🎱","🏓","🏸","🏒","🏑","🥊","🥋","🎽","🛹","🎿","🏋️","🤸","🏄","🏊","🚴","🏆","🥇","🥈","🥉","🏅","🎖️","🎫","🎪","🎭","🎨","🎬","🎤","🎧","🎼","🎹","🥁","🎷","🎺","🎸","🎻","🎲","♟️","🎯","🎳","🎮","🎰","🧩"] },
  { id: "travel", label: "سفر", icon: "✈️", items: ["🚗","🚕","🚙","🚌","🏎️","🚓","🚑","🚒","🚚","🚲","🛵","🏍️","✈️","🛫","🛬","🚀","🚁","⛵","🚤","🚢","⚓","🚦","🗺️","🗽","🗼","🏰","🎡","🎢","⛲","🏖️","🏝️","🏜️","🌋","⛰️","🏔️","🏕️","⛺","🏠","🏡","🏢","🏬","🏥","🏦","🏨","🏫","⛪","🕌","🕋"] },
  { id: "objects", label: "أغراض", icon: "💡", items: ["💌","📱","💻","⌨️","🖥️","🖨️","📷","📸","📹","🎥","📞","☎️","📺","📻","🧭","⏰","⌛","📡","🔋","🔌","💡","🕯️","🧯","💸","💵","💰","💳","💎","🔧","🔨","⚙️","🧲","🔫","💣","🔪","🛡️","🚬","⚰️","🔮","💊","💉","🚪","🛏️","🛋️","🚽","🚿","🛁","🧴","🧹","🧻","🛒"] },
];
const RECENT_EMOJI_KEY = "sada-recent-emoji";
// متوافق خلفياً: شبكة ملصقات الحالة (buildStickerGrid) تستخدم هالقائمة المسطّحة
const EMOJIS = EMOJI_CATEGORIES.flatMap((c) => c.items);
function getRecentEmoji() { try { return JSON.parse(localStorage.getItem(RECENT_EMOJI_KEY) || "[]"); } catch { return []; } }
function pushRecentEmoji(emo) {
  let arr = getRecentEmoji().filter((x) => x !== emo);
  arr.unshift(emo);
  arr = arr.slice(0, 24);
  localStorage.setItem(RECENT_EMOJI_KEY, JSON.stringify(arr));
}
let activeEmojiTab = "smileys";
function renderEmojiGrid() {
  const gridEl = $("emoji-grid-scroll");
  if (!gridEl) return;
  let items;
  if (activeEmojiTab === "recent") items = getRecentEmoji();
  else items = (EMOJI_CATEGORIES.find((c) => c.id === activeEmojiTab) || EMOJI_CATEGORIES[0]).items;
  if (!items.length) {
    gridEl.innerHTML = `<div class="emoji-recent-empty">استخدم أي إيموجي وراح يظهر هنا للوصول السريع</div>`;
    return;
  }
  gridEl.innerHTML = items.map((e) => `<button type="button" data-emo="${e}">${e}</button>`).join("");
  twemojiParse(gridEl);
}
function buildEmojiPanel() {
  const p = $("emoji-panel");
  const recentTab = getRecentEmoji().length
    ? `<button type="button" class="emoji-tab" data-tab="recent" title="الأخيرة">🕐</button>` : "";
  p.innerHTML = `
    <div class="emoji-tabs" id="emoji-tabs">
      ${recentTab}
      ${EMOJI_CATEGORIES.map((c) => `<button type="button" class="emoji-tab" data-tab="${c.id}" title="${c.label}">${c.icon}</button>`).join("")}
    </div>
    <div class="emoji-grid-scroll" id="emoji-grid-scroll"></div>`;
  twemojiParse($("emoji-tabs"));
  activeEmojiTab = getRecentEmoji().length ? "recent" : "smileys";
  qsa(".emoji-tab", p).forEach((t) => t.classList.toggle("active", t.dataset.tab === activeEmojiTab));
  renderEmojiGrid();

  $("emoji-tabs").addEventListener("click", (e) => {
    const tab = e.target.closest(".emoji-tab"); if (!tab) return;
    activeEmojiTab = tab.dataset.tab;
    qsa(".emoji-tab", p).forEach((t) => t.classList.toggle("active", t === tab));
    renderEmojiGrid();
  });
  $("emoji-grid-scroll").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-emo]"); if (!btn) return;
    const emo = btn.dataset.emo;
    msgInput.value += emo;
    msgInput.dispatchEvent(new Event("input"));
    pushRecentEmoji(emo);
    if (activeEmojiTab === "recent") renderEmojiGrid();
  });
}
buildEmojiPanel();
twemojiParse($("reaction-bar"));
twemojiParse($("post-reaction-bar"));
$("emoji-btn").addEventListener("click", () => $("emoji-panel").classList.toggle("hidden"));
msgInput.addEventListener("focus", () => $("emoji-panel").classList.add("hidden"));

/* ===================== قائمة المحادثة (كتم/حظر/مسح) ===================== */
/* ===================== ملف شخصي لأي مستخدم ===================== */
$("chat-peer-avatar").addEventListener("click", () => { if (S.currentChat) openPeerProfile(S.currentChat.peerId); });
$("chat-peer-info-btn").addEventListener("click", () => { if (S.currentChat) openPeerProfile(S.currentChat.peerId); });

let ppTarget = null, ppGroupCtx = null;
async function openPeerProfile(uid, groupCtx = null) {
  ppTarget = uid; ppGroupCtx = groupCtx;
  // نفتح الشاشة فوراً (ضمن إيماءة النقر) لتفادي وميضها واختفائها، ثم نملؤها
  openScreen("peer-profile-screen");
  // حالة تحميل مبدئية
  $("pp-name").textContent = "جارٍ التحميل...";
  $("pp-sub").textContent = "";
  $("pp-about").classList.add("hidden");
  const u = await getUser(uid);
  // لو أغلق المستخدم الشاشة أثناء التحميل، لا نكمل
  if ($("peer-profile-screen").classList.contains("hidden")) return;
  $("pp-avatar").src = avatarOf(u);
  $("pp-name").innerHTML = `${escapeHtml(u.name)}${verifiedBadgeHtml(u)}`;
  $("pp-sub").textContent = u.username ? `@${u.username}` : (u.online ? "متصل الآن" : fmtLastSeen(u.lastSeen));
  $("pp-about").textContent = u.deleted ? "🚫 هذا الحساب محذوف — ماكو معلومات إضافية" : (u.about || "");
  $("pp-about").classList.toggle("hidden", !u.about && !u.deleted);
  refreshPpContactRow();

  // رقم الهاتف — سرّي بالكامل افتراضياً، يظهر فقط إذا فعّل صاحب الحساب خيار الإظهار من الإعدادات
  const ppPhoneSection = $("pp-phone-section");
  if (ppPhoneSection) {
    const canSeePhone = !!(u.phone && u.privacy && u.privacy.showPhone);
    ppPhoneSection.classList.toggle("hidden", !canSeePhone);
    if (canSeePhone) $("pp-phone-value").textContent = u.phone;
  }

  // إدارة العضو — تظهر فقط لو فتحنا الملف من قائمة أعضاء كروب/قناة ولدينا صلاحية
  $("pp-group-actions-section").classList.toggle("hidden", !groupCtx);
  if (groupCtx) {
    const box = $("pp-group-actions");
    box.innerHTML = "";
    const { channel, isThatAdmin, canAct } = groupCtx;
    if (canAct) {
      if (!isThatAdmin) box.appendChild(actionRow("ترقية لأدمن", () => { closeAllSheets(); openAdminPermsScreen(uid, true); }, false, "star"));
      if (isThatAdmin && channel.owner === S.uid) box.appendChild(actionRow("تعديل صلاحيات الأدمن", () => openAdminPermsScreen(uid, false), false, "gear"));
      box.appendChild(actionRow("إزالة من المجموعة", async () => {
        await db.collection("channels").doc(channel.id).update({
          members: firebase.firestore.FieldValue.arrayRemove(uid),
          admins: firebase.firestore.FieldValue.arrayRemove(uid),
        });
        toast("تمت الإزالة"); history.back();
      }, true, "door"));
      box.appendChild(actionRow("حظر (يمنع العودة)", async () => {
        const FV = firebase.firestore.FieldValue;
        await db.collection("channels").doc(channel.id).update({
          members: FV.arrayRemove(uid), admins: FV.arrayRemove(uid), banned: FV.arrayUnion(uid),
        });
        toast("تم الحظر"); history.back();
      }, true, "ban"));
    } else {
      box.innerHTML = `<div class="search-hint-row">ماكو صلاحيات إدارة على هذا العضو</div>`;
    }
  }

  // كتم/حظر — متاح فقط لو عندنا محادثة مباشرة مع هذا الشخص
  const hasChat = !groupCtx;
  $("pp-mute-row").classList.toggle("hidden", !hasChat);
  $("pp-block-row").classList.toggle("hidden", !hasChat);
  if (hasChat) {
    const chatId = chatIdOf(S.uid, uid);
    $("pp-mute-toggle").checked = (S.me.muted || []).includes(chatId);
    const blocked = (S.me.blocked || []).includes(uid);
    $("pp-block-label").textContent = blocked ? "إلغاء حظر المستخدم" : "حظر المستخدم";
  }

  // حساب محذوف — نعطّل إجراءات ما إلها معنى (مكالمة/فيديو لشخص مو موجود)
  // ونخلّي الرسالة تفتح المحادثة القديمة للمراجعة بس، بدون وهم إنه ممكن يرد
  $("pp-call-btn").classList.toggle("hidden", !!u.deleted);
  $("pp-video-btn").classList.toggle("hidden", !!u.deleted);
  const ppContactRow = $("pp-contact-row"); if (ppContactRow) ppContactRow.classList.toggle("hidden", !!u.deleted);
  ["pp-mute-row", "pp-report-row", "pp-block-row"].forEach((id) => {
    const el = $(id); if (el) el.classList.toggle("hidden", !!u.deleted);
  });

  const goDirect = (fn) => {
    // نغلق شاشة الملف الشخصي ثم نفتح المحادثة/المكالمة الخاصة
    if (location.hash || history.state) history.back();
    setTimeout(fn, 160);
  };
  $("pp-message-btn").onclick = () => goDirect(() => openChat(uid, u));
  $("pp-call-btn").onclick = () => goDirect(() => { S.currentChat = { chatId: chatIdOf(S.uid, uid), peerId: uid, peer: u }; startCall(false).catch((e) => { console.error(e); toast("تعذّر بدء المكالمة"); }); });
  $("pp-video-btn").onclick = () => goDirect(() => { S.currentChat = { chatId: chatIdOf(S.uid, uid), peerId: uid, peer: u }; startCall(true).catch((e) => { console.error(e); toast("تعذّر بدء المكالمة"); }); });
}
function actionRow(label, onClick, danger = false, icon = null) {
  const row = document.createElement("button");
  row.className = `setting-row ${danger ? "danger-row" : ""}`;
  const ic = icon ? `<span class="setting-icon ${danger ? "ic-red" : "ic-blue"}" data-icon="${icon}"></span>` : "";
  row.innerHTML = `${ic}<div><div class="setting-title">${label}</div></div>`;
  if (icon) injectIcons(row);
  row.addEventListener("click", onClick);
  return row;
}
$("pp-mute-toggle").addEventListener("change", async (e) => {
  if (!ppTarget) return;
  const chatId = chatIdOf(S.uid, ppTarget);
  const FV = firebase.firestore.FieldValue;
  await db.collection("users").doc(S.uid).update({ muted: e.target.checked ? FV.arrayUnion(chatId) : FV.arrayRemove(chatId) });
  S.me.muted = e.target.checked ? [...(S.me.muted || []), chatId] : (S.me.muted || []).filter((x) => x !== chatId);
  toast(e.target.checked ? "تم كتم المحادثة 🔇" : "تم إلغاء الكتم 🔔");
});
$("pp-block-row").addEventListener("click", async () => {
  if (!ppTarget) return;
  const blocked = (S.me.blocked || []).includes(ppTarget);
  const FV = firebase.firestore.FieldValue;
  await db.collection("users").doc(S.uid).update({ blocked: blocked ? FV.arrayRemove(ppTarget) : FV.arrayUnion(ppTarget) });
  S.me.blocked = blocked ? (S.me.blocked || []).filter((x) => x !== ppTarget) : [...(S.me.blocked || []), ppTarget];
  $("pp-block-label").textContent = blocked ? "حظر المستخدم" : "إلغاء حظر المستخدم";
  toast(blocked ? "تم إلغاء الحظر" : "تم حظر المستخدم 🚫");
  updateBlockedCount();
});

$("chat-menu-btn").addEventListener("click", (e) => {
  e.stopPropagation();
  const muted = (S.me.muted || []).includes(S.currentChat.chatId);
  const blocked = (S.me.blocked || []).includes(S.currentChat.peerId);
  const curChat = S.chats.find((c) => c.id === S.currentChat.chatId);
  const noSave = !!(curChat && curChat.noSave);
  qs('[data-act="mute"]', $("chat-dropdown")).textContent = muted ? "إلغاء كتم المحادثة" : "كتم المحادثة";
  qs('[data-act="block"]', $("chat-dropdown")).textContent = blocked ? "إلغاء حظر المستخدم" : "حظر المستخدم";
  qs('[data-act="nosave"]', $("chat-dropdown")).textContent = noSave ? "السماح بحفظ الوسائط" : "منع حفظ الوسائط";
  $("chat-dropdown").classList.toggle("hidden");
});
/* ============================================================
   بحث داخل المحادثة — يبحث بالرسائل المحمّلة حالياً (بدون استعلام
   Firestore جديد؛ Firestore أصلاً ضعيف بالبحث النصي الكامل). لو
   المستخدم يحتاج نتيجة أقدم، يقدر يحمّل رسائل أكثر (زر "تحميل رسائل
   أقدم" الموجود أصلاً) ويعيد البحث.
   ============================================================ */
let chatSearchMatches = [], chatSearchIndex = -1;
function openChatSearch() {
  $("chat-search-bar").classList.remove("hidden");
  $("chat-search-input").value = "";
  $("chat-search-count").textContent = "";
  setTimeout(() => $("chat-search-input").focus(), 100);
}
function closeChatSearch() {
  $("chat-search-bar").classList.add("hidden");
  qsa(".msg-text mark.search-hit").forEach((m) => { m.outerHTML = m.innerHTML; });
  chatSearchMatches = []; chatSearchIndex = -1;
}
function runChatSearch() {
  const term = $("chat-search-input").value.trim();
  qsa(".msg-text mark.search-hit").forEach((m) => { m.outerHTML = m.innerHTML; });
  chatSearchMatches = []; chatSearchIndex = -1;
  if (!term) { $("chat-search-count").textContent = ""; return; }
  const re = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
  qsa("#messages .msg-text").forEach((el) => {
    if (re.test(el.textContent)) {
      el.innerHTML = el.textContent.replace(re, (m) => `<mark class="search-hit">${escapeHtml(m)}</mark>`);
      chatSearchMatches.push(el);
    }
  });
  $("chat-search-count").textContent = chatSearchMatches.length ? `${chatSearchMatches.length} نتيجة` : "ماكو نتائج";
  if (chatSearchMatches.length) goToSearchMatch(0);
}
function goToSearchMatch(i) {
  qsa("mark.search-hit.active").forEach((m) => m.classList.remove("active"));
  chatSearchIndex = (i + chatSearchMatches.length) % chatSearchMatches.length;
  const el = chatSearchMatches[chatSearchIndex];
  const mark = el.querySelector("mark.search-hit");
  if (mark) mark.classList.add("active");
  el.scrollIntoView({ block: "center", behavior: "smooth" });
  $("chat-search-count").textContent = `${chatSearchIndex + 1} من ${chatSearchMatches.length}`;
}
$("chat-search-input").addEventListener("input", runChatSearch);
$("chat-search-next").addEventListener("click", () => { if (chatSearchMatches.length) goToSearchMatch(chatSearchIndex + 1); });
$("chat-search-prev").addEventListener("click", () => { if (chatSearchMatches.length) goToSearchMatch(chatSearchIndex - 1); });
$("chat-search-close").addEventListener("click", closeChatSearch);
$("chat-search-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter") goToSearchMatch(chatSearchIndex + (e.shiftKey ? -1 : 1));
  if (e.key === "Escape") closeChatSearch();
});

$("chat-dropdown").addEventListener("click", async (e) => {
  const act = e.target.dataset.act;
  $("chat-dropdown").classList.add("hidden");
  if (!S.currentChat) return;
  const meRef = db.collection("users").doc(S.uid);
  const FV = firebase.firestore.FieldValue;

  if (act === "search") { openChatSearch(); return; }
  if (act === "mute") {
    const muted = (S.me.muted || []).includes(S.currentChat.chatId);
    await meRef.update({ muted: muted ? FV.arrayRemove(S.currentChat.chatId) : FV.arrayUnion(S.currentChat.chatId) });
    S.me.muted = muted ? (S.me.muted || []).filter((x) => x !== S.currentChat.chatId) : [...(S.me.muted || []), S.currentChat.chatId];
    toast(muted ? "تم إلغاء الكتم 🔔" : "تم كتم المحادثة 🔇");
    renderChatList();
  }
  if (act === "block") {
    const blocked = (S.me.blocked || []).includes(S.currentChat.peerId);
    await meRef.update({ blocked: blocked ? FV.arrayRemove(S.currentChat.peerId) : FV.arrayUnion(S.currentChat.peerId) });
    S.me.blocked = blocked ? (S.me.blocked || []).filter((x) => x !== S.currentChat.peerId) : [...(S.me.blocked || []), S.currentChat.peerId];
    toast(blocked ? "تم إلغاء الحظر" : "تم حظر المستخدم 🚫");
    updateBlockedCount();
  }
  if (act === "nosave") {
    const curChat = S.chats.find((c) => c.id === S.currentChat.chatId);
    const noSave = !!(curChat && curChat.noSave);
    await db.collection("chats").doc(S.currentChat.chatId).update({ noSave: !noSave });
    if (curChat) curChat.noSave = !noSave;
    toast(noSave ? "تم السماح بحفظ الوسائط" : "تم منع حفظ الوسائط بهذي المحادثة 🔒");
  }
  if (act === "clear") {
    const snap = await db.collection("chats").doc(S.currentChat.chatId).collection("messages").get();
    const batch = db.batch();
    snap.forEach((d) => batch.update(d.ref, { deletedFor: FV.arrayUnion(S.uid) }));
    await batch.commit();
    toast("تم مسح المحادثة لديك");
  }
});

/* ============================================================
   الحالات Status
   ============================================================ */

function listenStatuses() {
  if (S.unsubs.status) S.unsubs.status();
  const cutoff = firebase.firestore.Timestamp.fromMillis(Date.now() - 24 * 3600 * 1000);
  S.unsubs.status = db.collectionGroup("items")
    .where("createdAt", ">", cutoff)
    .orderBy("createdAt", "desc")
    .onSnapshot(async (snap) => {
      S.statuses = {};
      snap.forEach((d) => {
        const it = { id: d.id, ...d.data(), owner: d.ref.parent.parent.id };
        (S.statuses[it.owner] = S.statuses[it.owner] || []).push(it);
      });
      renderStatusTab();
      // تحديث حلقة القصة حول الصور بقائمة المحادثات فوراً (تظهر/تختفي لحظياً)
      if (typeof renderChatList === "function" && $("chat-list")) renderChatList(S.chatSearchFilter || "");
      // تحديث حي لعدّاد المشاهدات إذا كنت فاتح حالتك الآن (بدون إعادة تحميل الموقع)
      if (!$("status-viewer").classList.contains("hidden") &&
          S.viewerQueue[S.viewerIndex] && S.viewerQueue[S.viewerIndex].owner === S.uid) {
        const cur = S.viewerQueue[S.viewerIndex];
        const fresh = (S.statuses[S.uid] || []).find((x) => x.id === cur.id);
        if (fresh) { cur.views = fresh.views; renderStatusViews(cur); }
      }
    }, (e) => {
      console.error("status:", e);
      $("status-skeleton").classList.add("hidden");
      if (e.code === "failed-precondition") {
        // الاستعلام يحتاج فهرس collection-group لم يُنشر بعد
        toast("الحالات تحتاج فهرس Firestore — انشر firestore.indexes.json");
      }
    });
  // إعادة تسجيل الاستماع دورياً بوقت قطع محدَّث — يضمن اختفاء الحلقة تلقائياً
  // بمجرد انتهاء ٢٤ ساعة، حتى بدون أي كتابة جديدة تحفّز الاستماع اللحظي
  clearInterval(S.statusRefreshTimer);
  S.statusRefreshTimer = setInterval(listenStatuses, 5 * 60 * 1000); // كل ٥ دقائق
}

// هل عند هذا المستخدم حالة نشطة الآن؟ (تُستخدم لعرض الحلقة الملوّنة حول صورته
// بأي مكان بالتطبيق — قائمة المحادثات، الملف الشخصي، وغيرها)
function hasActiveStory(uid) {
  return !!(S.statuses && S.statuses[uid] && S.statuses[uid].length > 0);
}

async function renderStatusTab() {
  const mine = S.statuses[S.uid] || [];
  $("my-status-sub").textContent = mine.length ? `${mine.length} حالة · اضغط للعرض` : "اضغط لإضافة حالة جديدة";
  qs("#my-status-row .status-avatar-wrap").classList.toggle("status-ring", mine.length > 0);

  const list = $("status-list");
  list.innerHTML = "";
  $("status-skeleton").classList.add("hidden");
  const others = Object.keys(S.statuses).filter((u) => u !== S.uid);
  $("status-empty").classList.toggle("hidden", others.length > 0);
  for (const uid of others) {
    const u = await getUser(uid);
    const items = S.statuses[uid];
    const seenAll = items.every((it) => (it.views || []).includes(S.uid));
    const row = document.createElement("div");
    row.className = "status-row";
    row.innerHTML = `
      <div class="status-avatar-wrap status-ring ${seenAll ? "seen" : ""}"><img src="${avatarOf(u)}" alt=""></div>
      <div class="chat-info"><div class="chat-name">${escapeHtml(u.name)}</div>
      <div class="chat-last">${fmtChatTime(items[0].createdAt)}</div></div>`;
    row.addEventListener("click", () => openStatusViewer(uid, u));
    list.appendChild(row);
  }
}

/* إنشاء حالة */
$("my-status-row").addEventListener("click", () => {
  const mine = S.statuses[S.uid] || [];
  if (mine.length) openStatusViewer(S.uid, S.me);
  else openStatusCompose();
});
/* ملصقات — إيموجي كبيرة قابلة للسحب فوق الحالة */
S.statusStickers = [];
function buildStickerGrid() {
  const grid = $("sticker-grid");
  if (grid.childElementCount) return; // نبنيها مرة وحدة بس
  grid.innerHTML = EMOJIS.map((e) => `<button type="button">${e}</button>`).join("");
  twemojiParse(grid);
  grid.addEventListener("click", (e) => {
    if (e.target.tagName !== "BUTTON") return;
    addStatusSticker(e.target.textContent, 50, 40);
    closeAllSheets();
  });
}
$("status-sticker-btn").addEventListener("click", () => { buildStickerGrid(); openSheet("sticker-sheet"); });

function addStatusSticker(emoji, xPct, yPct) {
  const canvas = $("status-canvas");
  const el = document.createElement("div");
  el.className = "status-sticker";
  el.style.left = xPct + "%"; el.style.top = yPct + "%";
  el.innerHTML = `<span class="sticker-emoji">${emoji}</span><span class="sticker-remove">✕</span>`;
  twemojiParse(el.querySelector(".sticker-emoji"));
  canvas.appendChild(el);
  const rec = { emoji, x: xPct, y: yPct, el };
  S.statusStickers.push(rec);

  let dragging = false, offX = 0, offY = 0;
  el.addEventListener("pointerdown", (e) => {
    if (e.target.classList.contains("sticker-remove")) return;
    dragging = true; el.classList.add("dragging"); el.setPointerCapture(e.pointerId);
    const r = el.getBoundingClientRect();
    offX = e.clientX - (r.left + r.width / 2); offY = e.clientY - (r.top + r.height / 2);
  });
  el.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const cr = canvas.getBoundingClientRect();
    let px = ((e.clientX - offX - cr.left) / cr.width) * 100;
    let py = ((e.clientY - offY - cr.top) / cr.height) * 100;
    px = Math.max(5, Math.min(95, px)); py = Math.max(5, Math.min(95, py));
    el.style.left = px + "%"; el.style.top = py + "%";
    rec.x = px; rec.y = py;
  });
  el.addEventListener("pointerup", () => { dragging = false; el.classList.remove("dragging"); });
  qs(".sticker-remove", el).addEventListener("click", () => {
    el.remove();
    S.statusStickers = S.statusStickers.filter((s) => s !== rec);
  });
}
function clearStatusStickers() {
  S.statusStickers.forEach((s) => s.el.remove());
  S.statusStickers = [];
}

function openStatusCompose() {
  S.statusImgFile = null;
  S.statusTextPos = { x: 50, y: 50 };
  S.statusFontSize = "md";
  clearStatusStickers();
  $("status-text").value = "";
  $("status-img-preview").classList.add("hidden");
  $("status-text-wrap").style.left = "50%";
  $("status-text-wrap").style.top = "50%";
  $("status-text-wrap").className = "status-text-wrap size-md";
  qsa("#status-size-toggle button").forEach((b) => b.classList.toggle("active", b.dataset.size === "md"));
  buildStatusSwatches();
  $("status-canvas").style.background = STATUS_COLORS[S.statusColor];
  $("status-compose").classList.remove("hidden");
  autoGrowStatusText();
  $("status-text").focus();
}
function buildStatusSwatches() {
  const box = $("status-bg-swatches");
  box.innerHTML = "";
  STATUS_COLORS.forEach((grad, i) => {
    const sw = document.createElement("i");
    sw.style.background = grad;
    sw.className = i === S.statusColor ? "active" : "";
    sw.addEventListener("click", () => {
      S.statusColor = i;
      $("status-canvas").style.background = grad;
      qsa("#status-bg-swatches i").forEach((x, xi) => x.classList.toggle("active", xi === i));
    });
    box.appendChild(sw);
  });
}
$("status-compose-close").addEventListener("click", () => {
  stopStatusCamera();
  clearStatusStickers();
  $("status-compose").classList.add("hidden");
});

/* حجم الخط */
qsa("#status-size-toggle button").forEach((b) => b.addEventListener("click", () => {
  S.statusFontSize = b.dataset.size;
  qsa("#status-size-toggle button").forEach((x) => x.classList.remove("active"));
  b.classList.add("active");
  $("status-text-wrap").className = `status-text-wrap size-${b.dataset.size}`;
}));

/* توسعة تلقائية لصندوق النص أثناء الكتابة */
function autoGrowStatusText() {
  const t = $("status-text");
  t.style.height = "auto";
  t.style.width = Math.min(320, Math.max(60, t.value.length * 14 + 40)) + "px";
}
$("status-text").addEventListener("input", autoGrowStatusText);

/* سحب صندوق النص لأي مكان على الخلفية */
(function setupStatusDrag() {
  const wrap = $("status-text-wrap"), handle = $("status-drag-handle"), canvas = $("status-canvas");
  let dragging = false, offX = 0, offY = 0;
  const start = (x, y) => {
    dragging = true; wrap.classList.add("dragging");
    const r = wrap.getBoundingClientRect();
    offX = x - (r.left + r.width / 2); offY = y - (r.top + r.height / 2);
  };
  const move = (x, y) => {
    if (!dragging) return;
    const cr = canvas.getBoundingClientRect();
    let px = ((x - offX - cr.left) / cr.width) * 100;
    let py = ((y - offY - cr.top) / cr.height) * 100;
    px = Math.max(8, Math.min(92, px)); py = Math.max(8, Math.min(92, py));
    wrap.style.left = px + "%"; wrap.style.top = py + "%";
    S.statusTextPos = { x: px, y: py };
  };
  const end = () => { dragging = false; wrap.classList.remove("dragging"); };
  handle.addEventListener("pointerdown", (e) => { start(e.clientX, e.clientY); handle.setPointerCapture(e.pointerId); });
  handle.addEventListener("pointermove", (e) => move(e.clientX, e.clientY));
  handle.addEventListener("pointerup", end);
})();

$("status-img-btn").addEventListener("click", () => $("status-img-input").click());
$("status-img-input").addEventListener("change", (e) => {
  const f = e.target.files[0]; e.target.value = "";
  if (!f) return;
  S.statusImgFile = f;
  $("status-img-preview").src = URL.createObjectURL(f);
  $("status-img-preview").classList.remove("hidden");
});

/* كاميرا مباشرة — التقاط صورة داخل التطبيق مباشرة (بدون خروج) */
let statusCameraStream = null;
$("status-camera-btn").addEventListener("click", async () => {
  try {
    statusCameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
    $("status-camera-video").srcObject = statusCameraStream;
    $("status-camera-view").classList.remove("hidden");
  } catch (e) { toast("تعذّر فتح الكاميرا — تأكد من السماح بالوصول 📷"); }
});
function stopStatusCamera() {
  if (statusCameraStream) { statusCameraStream.getTracks().forEach((t) => t.stop()); statusCameraStream = null; }
  $("status-camera-view").classList.add("hidden");
}
$("status-camera-close").addEventListener("click", stopStatusCamera);
$("status-camera-shutter").addEventListener("click", () => {
  const video = $("status-camera-video");
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth; canvas.height = video.videoHeight;
  canvas.getContext("2d").drawImage(video, 0, 0);
  canvas.toBlob((blob) => {
    S.statusImgFile = blob;
    $("status-img-preview").src = URL.createObjectURL(blob);
    $("status-img-preview").classList.remove("hidden");
    stopStatusCamera();
  }, "image/jpeg", .92);
});

$("status-send-btn").addEventListener("click", async () => {
  const text = $("status-text").value.trim();
  if (!text && !S.statusImgFile) return toast("اكتب شيئاً أو اختر صورة");
  stopStatusCamera();
  $("status-compose").classList.add("hidden");
  const t = toast("جارٍ نشر الحالة...", "", true);
  try {
    let mediaUrl = "";
    if (S.statusImgFile) {
      const blob = await compressToFit(S.statusImgFile, 1080, .72);
      mediaUrl = await uploadTo(`status/${S.uid}/${Date.now()}.jpg`, blob,
        (p) => updateToast(t, `جارٍ رفع الصورة... ${Math.round(p * 100)}%`, false));
    }
    await db.collection("status").doc(S.uid).collection("items").add({
      type: S.statusImgFile ? "image" : "text",
      content: text, mediaUrl,
      bg: STATUS_COLORS[S.statusColor],
      textPos: S.statusTextPos || { x: 50, y: 50 },
      fontSize: S.statusFontSize || "md",
      stickers: S.statusStickers.map((s) => ({ emoji: s.emoji, x: s.x, y: s.y })),
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      expiresAt: firebase.firestore.Timestamp.fromMillis(Date.now() + 24 * 3600 * 1000),
      views: [],
    });
    // تأكيد وجود مستند الأب (status/{uid}) حتى تظهر الحالة بالاستعلامات
    db.collection("status").doc(S.uid).set(
      { uid: S.uid, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true }
    ).catch(() => {});
    clearStatusStickers();
    S.statusImgFile = null;
    updateToast(t, "تم نشر الحالة ✨");
  } catch (e) {
    console.error("publish status:", e);
    updateToast(t, "تعذّر نشر الحالة: " + (e.code || e.message || "خطأ"));
  }
});

/* عارض الحالات */
function openStatusViewer(uid, user) {
  S.viewerQueue = S.statuses[uid] ? [...S.statuses[uid]].reverse() : [];
  if (!S.viewerQueue.length) return;
  S.viewerIndex = 0;
  $("status-viewer-name").textContent = uid === S.uid ? "حالتي" : user.name;
  $("status-viewer-avatar").src = avatarOf(user);
  $("status-viewer").classList.remove("hidden");
  showStatusItem();
}
function showStatusItem() {
  clearTimeout(S.viewerTimer);
  const items = S.viewerQueue, i = S.viewerIndex;
  if (i >= items.length) return closeStatusViewer();
  const it = items[i];
  // شريط التقدم
  $("status-progress").innerHTML = items.map((_, x) =>
    `<i class="${x < i ? "done" : x === i ? "active" : ""}"></i>`).join("");
  $("status-viewer-time").textContent = fmtChatTime(it.createdAt);
  const body = $("status-viewer-body");
  const pos = it.textPos || { x: 50, y: it.type === "image" ? 88 : 50 };
  const sizePx = { sm: 19, md: 26, lg: 36 }[it.fontSize || "md"];
  const textStyle = `left:${pos.x}%;top:${pos.y}%;font-size:${sizePx}px`;
  const stickersHtml = (it.stickers || []).map((s) =>
    `<div class="status-sticker" style="left:${s.x}%;top:${s.y}%;cursor:default">${escapeHtml(s.emoji)}</div>`).join("");
  if (it.type === "image") {
    body.style.background = "#000";
    body.innerHTML = `<img src="${it.mediaUrl}" alt="">${it.content ? `<div class="status-text-view status-caption" style="${textStyle}">${escapeHtml(it.content)}</div>` : ""}${stickersHtml}`;
  } else {
    body.style.background = it.bg || "linear-gradient(160deg, #1b2b34, #34495e)";
    body.innerHTML = `<div class="status-text-view" style="${textStyle}">${escapeHtml(it.content)}</div>${stickersHtml}`;
  }
  // تسجيل المشاهدة
  if (it.owner !== S.uid && !(it.views || []).includes(S.uid)) {
    db.collection("status").doc(it.owner).collection("items").doc(it.id)
      .update({ views: firebase.firestore.FieldValue.arrayUnion(S.uid) }).catch(() => {});
  }
  // مؤشر المشاهدات — يظهر فقط على حالاتك أنت (مثل تليكرام)
  renderStatusViews(it);
  resumeStatusTimer(5000);
}
/* عدّاد المشاهدين على حالتك — قابل للنقر لعرض القائمة */
function renderStatusViews(it) {
  const bar = $("status-views-bar");
  if (!bar) return;
  if (it.owner !== S.uid) { bar.classList.add("hidden"); return; }
  const views = (it.views || []).filter((u) => u !== S.uid);
  bar.classList.remove("hidden");
  bar.innerHTML = `
    <svg viewBox="0 0 24 24"><path d="M12 5C5 5 2 12 2 12s3 7 10 7 10-7 10-7-3-7-10-7zm0 11a4 4 0 110-8 4 4 0 010 8z"/></svg>
    <span>${views.length} مشاهدة</span>`;
  bar.onclick = views.length ? (e) => { e.stopPropagation(); openStatusViewsList(views); } : null;
  bar.classList.toggle("clickable", views.length > 0);
}
async function openStatusViewsList(viewerUids) {
  pauseStatusTimer();
  $("status-views-title").textContent = `من شاهد حالتك (${viewerUids.length})`;
  const list = $("status-views-list");
  list.innerHTML = '<p class="muted" style="text-align:center;padding:14px">جارٍ التحميل...</p>';
  openSheet("status-views-sheet");
  const rows = [];
  for (const uid of viewerUids) {
    const u = await getUser(uid);
    rows.push(`<div class="status-viewer-row">
      <img src="${avatarOf(u)}" alt="">
      <div class="chat-name">${escapeHtml(u.name || "مستخدم")}</div>
    </div>`);
  }
  list.innerHTML = rows.join("") || '<p class="muted" style="text-align:center;padding:14px">لا أحد بعد</p>';
}
// إيقاف/استئناف العداد — يبقى مقدار الوقت المتبقي عند الضغط المطوّل (مثل تليكرام)
let statusRemaining = 5000, statusStartedAt = 0;
function resumeStatusTimer(ms) {
  statusRemaining = ms; statusStartedAt = Date.now();
  qs(".status-progress i.active", $("status-progress"))?.classList.remove("paused");
  clearTimeout(S.viewerTimer);
  S.viewerTimer = setTimeout(() => { S.viewerIndex++; showStatusItem(); }, ms);
}
function pauseStatusTimer() {
  clearTimeout(S.viewerTimer);
  statusRemaining = Math.max(300, statusRemaining - (Date.now() - statusStartedAt));
  qs(".status-progress i.active", $("status-progress"))?.classList.add("paused");
}
function closeStatusViewer() {
  clearTimeout(S.viewerTimer);
  $("status-viewer").classList.add("hidden");
  $("status-views-sheet").classList.add("hidden");
  $("status-views-bar").classList.add("hidden");
}
$("status-viewer-close").addEventListener("click", closeStatusViewer);
$("status-viewer-body").addEventListener("click", (e) => {
  // ضغط يمين الشاشة = التالي، يسار = السابق (RTL)
  const half = window.innerWidth / 2;
  if (e.clientX < half) { S.viewerIndex++; } else { S.viewerIndex = Math.max(0, S.viewerIndex - 1); }
  showStatusItem();
});
// ضغط مطوّل يوقّف الحالة مؤقتاً (بدون تنقّل) — بنفس أسلوب تليكرام/الحالات
let statusHoldTimer = null, statusHeld = false;
$("status-viewer-body").addEventListener("pointerdown", () => {
  statusHeld = false;
  statusHoldTimer = setTimeout(() => { statusHeld = true; pauseStatusTimer(); }, 180);
});
$("status-viewer-body").addEventListener("pointerup", () => {
  clearTimeout(statusHoldTimer);
  if (statusHeld) { resumeStatusTimer(statusRemaining); statusHeld = false; }
});

/* ============================================================
   الملف الشخصي والإعدادات
   ============================================================ */

function openProfile() {
  $("profile-avatar").src = avatarOf(S.me);
  $("profile-name").value = S.me.name || "";
  $("profile-username").value = S.me.username || "";
  $("profile-about").value = S.me.about || "";
  updateProfileCounters();

  // شارة التوثيق — نفس الدالة المستخدمة بكل مكان ثاني بالتطبيق
  $("profile-verified-slot").innerHTML = S.me.verified ? verifiedBadgeHtml(S.me) : "";
  injectIcons($("profile-verified-slot"));

  // تاريخ انضمام حقيقي من createdAt الفعلي (لا يوجد تخمين)
  const joined = S.me.createdAt && S.me.createdAt.toDate ? S.me.createdAt.toDate() : null;
  $("profile-join-date").textContent = joined
    ? `عضو منذ ${joined.toLocaleDateString("ar-IQ", { year: "numeric", month: "long" })}`
    : "";

  // رقم الهاتف الحقيقي (يظهر لصاحب الحساب دايماً بغض النظر عن إعداد الخصوصية،
  // لأن إعداد "إظهار رقمي" يتحكم بظهوره للآخرين فقط، مو لصاحبه)
  $("profile-phone-display").textContent = S.me.phone || "—";
  profileAvatarFile = null; resetPhotoBtn(); refreshFieldDisplays();

  // مفاتيح الخصوصية — نفس S.me.privacy الحقيقية المستخدمة بشاشة الإعدادات
  const priv = S.me.privacy || {};
  $("profile-priv-phone").checked = !!priv.showPhone;
  $("profile-priv-lastseen").checked = priv.lastSeen !== false;
  $("profile-priv-receipts").checked = priv.readReceipts !== false;

  // إحصائية المحادثات من البيانات المحمّلة أصلاً بالذاكرة (بدون استعلام إضافي)
  $("stat-chats-num").textContent = S.chats.length;
  openScreen("profile-screen");
  // إحصائية القنوات/الكروبات — استعلام خفيف بعد فتح الشاشة حتى ما يؤخّرها.
  // محصّن بالكامل: أي فشل (شبكة/صلاحيات/فهرس ناقص) ما يكسر الشاشة
  try {
    db.collection("channels").where("members", "array-contains", S.uid).get()
      .then((snap) => { $("stat-channels-num").textContent = snap.size; })
      .catch(() => { $("stat-channels-num").textContent = "—"; });
  } catch (e) {
    console.warn("channels count:", e);
    $("stat-channels-num").textContent = "—";
  }
}
$("profile-priv-phone").addEventListener("change", (e) => savePrivacy({ showPhone: e.target.checked }));
$("profile-priv-lastseen").addEventListener("change", (e) => savePrivacy({ lastSeen: e.target.checked }));
$("profile-priv-receipts").addEventListener("change", (e) => savePrivacy({ readReceipts: e.target.checked }));
$("profile-goto-appearance").addEventListener("click", () => { openScreen("settings-screen"); });
$("profile-copy-username").addEventListener("click", () => {
  const val = $("profile-username").value.trim();
  const uname = val ? `@${val}` : S.uid;
  (navigator.clipboard ? navigator.clipboard.writeText(uname) : Promise.reject())
    .then(() => toast("تم نسخ المعرف ✓"))
    .catch(() => toast("تعذّر النسخ"));
});
/* ============================================================
   نافذة تعديل حقول الملف الشخصي (نمط تليكرام/إنستغرام)
   الحقول تُعرض كنص + زر قلم، والتعديل بنافذة منبثقة متكيفة.
   الحقول المخفية (profile-name/username/about) تبقى هي مصدر
   الحقيقة — يعني منطق الحفظ الموجود ما يحتاج أي تعديل.
   ============================================================ */
const FIELD_EDITORS = {
  "profile-name": { title: "الاسم", max: 30, hint: "الاسم اللي يشوفه الآخرون", placeholder: "اسمك" },
  "profile-username": { title: "المعرف", max: 20, hint: "حروف إنجليزية صغيرة وأرقام و _ فقط (٣-٢٠ حرف)", placeholder: "username", ltr: true },
  "profile-about": { title: "النبذة", max: 80, hint: "نبذة قصيرة تظهر بملفك", placeholder: "متاح" },
};
let feActiveField = null;

function refreshFieldDisplays() {
  Object.keys(FIELD_EDITORS).forEach((id) => {
    const input = $(id), disp = $(id + "-display");
    if (!input || !disp) return;
    const v = input.value.trim();
    const isUname = id === "profile-username";
    disp.textContent = v ? (isUname ? "@" + v : v) : "—";
    disp.style.direction = isUname ? "ltr" : "";
    disp.style.textAlign = isUname ? "right" : "";
  });
}

/* فحص توفّر المعرف — حي أثناء الكتابة.
   مُحسَّن للتكلفة: تأخير ٥٠٠ms + فحص الصياغة محلياً أولاً (ما نستعلم
   Firestore إلا لمعرّف صيغته صحيحة) + تجاهل المعرف الحالي للمستخدم نفسه. */
let unameCheckTimer = null, unameCheckSeq = 0;
function setUnameStatus(state, text) {
  const hint = $("fe-hint"); if (!hint) return;
  hint.className = "fe-hint" + (state ? " fe-hint-" + state : "");
  hint.textContent = text;
  const save = $("fe-save");
  if (save) save.disabled = (state === "taken" || state === "checking" || state === "bad");
}
function checkUsernameAvailability(raw) {
  clearTimeout(unameCheckTimer);
  const cfg = FIELD_EDITORS["profile-username"];
  const v = (raw || "").trim().toLowerCase();
  if (!v) return setUnameStatus("", cfg.hint);
  if (!/^[a-z0-9_]{3,20}$/.test(v)) return setUnameStatus("bad", "٣-٢٠ حرف إنجليزي صغير وأرقام و _ فقط");
  // معرّفك الحالي — متاح لك طبعاً، بدون أي استعلام
  if (v === (S.me.username || "").toLowerCase()) return setUnameStatus("ok", "هذا معرّفك الحالي ✓");
  setUnameStatus("checking", "جارٍ التحقق...");
  const seq = ++unameCheckSeq;
  unameCheckTimer = setTimeout(async () => {
    try {
      const doc = await db.collection("usernames").doc(v).get();
      if (seq !== unameCheckSeq) return; // نتيجة قديمة — المستخدم كمّل كتابة
      const takenByOther = doc.exists && doc.data().uid !== S.uid;
      setUnameStatus(takenByOther ? "taken" : "ok", takenByOther ? "محجوز — جرّب معرّفاً غيره ✗" : "متاح ✓");
    } catch (e) {
      if (seq !== unameCheckSeq) return;
      console.warn("uname check:", e);
      setUnameStatus("", "تعذّر التحقق — راح نتأكد عند الحفظ");
    }
  }, 500);
}

function openFieldEditor(fieldId) {
  const cfg = FIELD_EDITORS[fieldId]; if (!cfg) return;
  feActiveField = fieldId;
  $("fe-title").textContent = "تعديل " + cfg.title;
  $("fe-hint").textContent = cfg.hint;
  const inp = $("fe-input");
  inp.value = $(fieldId).value;
  inp.maxLength = cfg.max;
  inp.placeholder = cfg.placeholder;
  inp.dir = cfg.ltr ? "ltr" : "rtl";
  inp.style.textAlign = cfg.ltr ? "left" : "";
  updateFeCounter();
  if (fieldId === "profile-username") checkUsernameAvailability(inp.value);
  else { setUnameStatus("", cfg.hint); $("fe-save").disabled = false; }
  $("field-editor").classList.remove("hidden");
  setTimeout(() => { inp.focus(); inp.select(); }, 120);
}
function closeFieldEditor() {
  clearTimeout(unameCheckTimer); unameCheckSeq++; // نلغي أي فحص معلّق
  contactEditTarget = null;
  $("field-editor").classList.add("hidden");
  $("fe-save").disabled = false;
  feActiveField = null;
}
function updateFeCounter() {
  const cfg = FIELD_EDITORS[feActiveField]; if (!cfg) return;
  const len = $("fe-input").value.length;
  $("fe-counter").textContent = `${len}/${cfg.max}`;
}
function saveFieldEditor() {
  if (contactEditTarget) return saveContactName();
  if (!feActiveField) return;
  const val = $("fe-input").value.trim();
  if (feActiveField === "profile-name" && !val) return toast("الاسم مطلوب");
  if (feActiveField === "profile-username") {
    const u = val.toLowerCase();
    if (!/^[a-z0-9_]{3,20}$/.test(u)) return toast("المعرف: ٣-٢٠ حرف إنجليزي صغير وأرقام و _ فقط");
    $(feActiveField).value = u;
  } else {
    $(feActiveField).value = val;
  }
  refreshFieldDisplays();
  updateProfileCounters();
  $("profile-save").classList.add("pv2-save-pulse"); // تنبيه إن فيه تغيير غير محفوظ
  closeFieldEditor();
}

/* ============================================================
   جهة اتصال — اسم مخصص شخصي لأي شخص تتحدث معه، يبان عندك بس.
   يعيد استخدام نفس واجهة نافذة تعديل الحقول بصرياً (field-editor)،
   بس بمنطق حفظ مستقل (Firestore مباشرة على S.me.contacts، مو حقل
   ملف شخصي محلي متزامن مع profile-save).
   ============================================================ */
let contactEditTarget = null; // { uid, name }
function openContactEditor(peerUid, peerRealName) {
  contactEditTarget = { uid: peerUid, name: peerRealName };
  feActiveField = null; // نتأكد ما نتداخل مع منطق حقول الملف الشخصي
  $("fe-title").textContent = "اسم جهة الاتصال";
  $("fe-hint").textContent = `يبان بدل "${peerRealName}" بمحادثاتك وقائمتك بس — الشخص الثاني ما يشوفه.`;
  const inp = $("fe-input");
  inp.value = (S.me.contacts && S.me.contacts[peerUid]) || "";
  inp.maxLength = 30;
  inp.placeholder = peerRealName;
  inp.dir = "rtl"; inp.style.textAlign = "";
  $("fe-counter").textContent = `${inp.value.length}/30`;
  setUnameStatus("", $("fe-hint").textContent);
  $("fe-save").disabled = false;
  $("field-editor").classList.remove("hidden");
  setTimeout(() => { inp.focus(); inp.select(); }, 120);
}
async function saveContactName() {
  if (!contactEditTarget) return;
  const val = $("fe-input").value.trim();
  const { uid } = contactEditTarget;
  try {
    if (val) {
      await db.collection("users").doc(S.uid).set({ contacts: { [uid]: val } }, { merge: true });
      S.me.contacts = { ...(S.me.contacts || {}), [uid]: val };
    } else {
      // اسم فاضي = حذف التخصيص، رجوع للاسم الحقيقي
      await db.collection("users").doc(S.uid).update({ [`contacts.${uid}`]: firebase.firestore.FieldValue.delete() });
      if (S.me.contacts) delete S.me.contacts[uid];
    }
    toast(val ? "تم حفظ اسم جهة الاتصال ✓" : "تمت إزالة الاسم المخصص ✓");
    refreshPpContactRow();
    renderChatList();
    if (S.currentChat && S.currentChat.peerId === uid) {
      $("chat-peer-name").innerHTML = `${escapeHtml(displayNameOf({ uid, name: contactEditTarget.name }))}${verifiedBadgeHtml({})}`;
    }
  } catch (e) { toast("تعذّر الحفظ: " + (e.code || e.message)); }
  contactEditTarget = null;
  closeFieldEditor();
}
function refreshPpContactRow() {
  if (!ppTarget) return;
  const custom = S.me.contacts && S.me.contacts[ppTarget];
  $("pp-contact-sub").textContent = custom ? `الاسم الحالي: ${custom}` : "إضافة اسم مخصص يبان عندك بس";
}
$("pp-contact-row").addEventListener("click", async () => {
  const u = await getUser(ppTarget);
  openContactEditor(ppTarget, u.name);
});

qsa("[data-edit-field]").forEach((row) => {
  row.addEventListener("click", () => openFieldEditor(row.dataset.editField));
  row.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openFieldEditor(row.dataset.editField); }
  });
});
// حماية دفاعية: لو العناصر مو موجودة لأي سبب (ترتيب وسوم خطأ مثلاً)
// ما ننهار — نسجّل تحذير ونكمّل، بدل ما ينكسر بقية الملف كله
const feEl = $("field-editor"), feInput = $("fe-input");
if (feEl && feInput) {
  feInput.addEventListener("input", () => {
    updateFeCounter();
    if (feActiveField === "profile-username") checkUsernameAvailability(feInput.value);
  });
  feInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); saveFieldEditor(); } });
  $("fe-cancel").addEventListener("click", closeFieldEditor);
  $("fe-save").addEventListener("click", saveFieldEditor);
  feEl.addEventListener("click", (e) => { if (e.target === feEl) closeFieldEditor(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !feEl.classList.contains("hidden")) closeFieldEditor();
  });
} else {
  console.warn("field-editor غير موجود بالصفحة — تعديل الحقول معطّل");
}

function resetPhotoBtn() {
  const btn = $("profile-change-photo-btn");
  if (btn) { btn.textContent = "تغيير الصورة"; btn.classList.remove("pending"); }
  const save = $("profile-save");
  if (save) save.classList.remove("pv2-save-pulse");
}
function updateProfileCounters() {
  [["profile-name", "profile-name-counter"], ["profile-username", "profile-username-counter"], ["profile-about", "profile-about-counter"]]
    .forEach(([inputId, counterId]) => {
      const input = $(inputId), counter = $(counterId);
      if (input && counter) counter.textContent = `${input.value.length}/${input.maxLength}`;
    });
}

let profileAvatarFile = null;
$("profile-avatar-btn").addEventListener("click", () => $("profile-avatar-input").click());
$("profile-change-photo-btn").addEventListener("click", () => $("profile-avatar-input").click());
$("profile-avatar-input").addEventListener("change", (e) => {
  const f = e.target.files[0]; if (!f) return;
  profileAvatarFile = f;
  $("profile-avatar").src = URL.createObjectURL(f);
  // مؤشر واضح إن الصورة انتقت بس ما انحفظت بعد — يمنع الالتباس
  // ("ليش صورتي ما تغيّرت؟" لأن المستخدم ما ضغط حفظ)
  $("profile-change-photo-btn").textContent = "صورة جديدة — اضغط حفظ التغييرات";
  $("profile-change-photo-btn").classList.add("pending");
  $("profile-save").classList.add("pv2-save-pulse");
});
$("profile-save").addEventListener("click", async () => {
  const name = $("profile-name").value.trim();
  if (!name) return toast("الاسم مطلوب");
  const username = $("profile-username").value.trim().toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(username)) return toast("المعرف إجباري: 3-20 حرف إنجليزي صغير وأرقام و _");
  $("profile-save").disabled = true;
  try {
    // حجز المعرف الجديد وتحرير القديم (فريد لكل مستخدم)
    if (username !== (S.me.username || "")) {
      const unameRef = db.collection("usernames").doc(username);
      const taken = await unameRef.get();
      if (taken.exists && taken.data().uid !== S.uid) { $("profile-save").disabled = false; return toast("هذا المعرف محجوز، جرّب غيره"); }
      await unameRef.set({ uid: S.uid });
      if (S.me.username) db.collection("usernames").doc(S.me.username).delete().catch(() => {});
    }
    const upd = { name, nameLower: name.toLowerCase(), about: $("profile-about").value.trim(), username };
    if (profileAvatarFile) {
      const blob = await compressToFit(profileAvatarFile, 384, .7);
      upd.photo = await uploadTo(`avatars/${S.uid}_${Date.now()}.jpg`, blob);
      profileAvatarFile = null;
    }
    await db.collection("users").doc(S.uid).update(upd);
    Object.assign(S.me, upd);
    $("my-status-avatar").src = avatarOf(S.me);
    refreshSettingsProfileCard();
    resetPhotoBtn();
    toast("تم الحفظ ✓");
    history.back();
  } catch (e) { toast("حدث خطأ أثناء الحفظ: " + (e.code || e.message)); console.error(e); }
  $("profile-save").disabled = false;
});

/* الإعدادات */
$("logout-row").addEventListener("click", logout);
function updateBlockedCount() {
  $("blocked-count").textContent = `${(S.me.blocked || []).length} مستخدم محظور`;
}
$("unblock-all-btn").addEventListener("click", async () => {
  await db.collection("users").doc(S.uid).update({ blocked: [] });
  S.me.blocked = [];
  updateBlockedCount();
  toast("تم إلغاء حظر الجميع");
});

/* ============================================================
   الإشعارات
   ============================================================ */

// إشعار داخل التطبيق
function notifyInApp(chat) {
  getUser(chat.lastMessage.senderId).then((u) => {
    const body = PREFS.preview ? `: ${lastMsgLabel(chat.lastMessage).slice(0, 40)}` : " أرسل رسالة";
    toast(`💬 ${u.name}${body}`);
    vibrate([30, 40, 30]);
  });
}

// إشعارات Push عبر FCM
async function initPush() {
  updateBlockedCount();
  if (!("Notification" in window) || !firebase.messaging.isSupported() || !VAPID_KEY) return;
  if (Notification.permission === "granted") registerFcm();
}
$("notif-btn").addEventListener("click", async () => {
  if (!("Notification" in window)) return toast("المتصفح لا يدعم الإشعارات");
  const perm = await Notification.requestPermission();
  if (perm === "granted") { toast("تم تفعيل الإشعارات 🔔"); registerFcm(); }
  else toast("تم رفض إذن الإشعارات");
});
async function registerFcm() {
  try {
    if (!VAPID_KEY) return;
    const messaging = firebase.messaging();
    const reg = await navigator.serviceWorker.ready;
    const token = await messaging.getToken({ vapidKey: VAPID_KEY, serviceWorkerRegistration: reg });
    if (token) await db.collection("users").doc(S.uid).update({ fcmToken: token });
    messaging.onMessage((payload) => {
      const d = payload.data || {};
      if (d.type === "incoming_call") return; // نظام المكالمات اللحظي بالتطبيق يتكفّل فيها أصلاً
      toast(`💬 ${d.fromName || "رسالة جديدة"}: ${(d.preview || "").slice(0, 50)}`);
    });
  } catch (e) { console.warn("FCM:", e); }
}

// يستدعيها تطبيق أندرويد الأصلي: توكن FCM وصل عبر النظام الأصلي (مش متصفح الويب)
// نفس آلية registerFcm لكن بدون الحاجة لمفتاح VAPID (غير مطلوب للتطبيق الأصلي)
window.onNativeFcmToken = async (token) => {
  if (!token) return;
  if (!S.uid) { window._pendingNativeFcmToken = token; return; } // نحفظه، نزامنه بعد الدخول مباشرة
  try { await db.collection("users").doc(S.uid).update({ fcmToken: token }); }
  catch (e) { console.warn("native fcm token:", e); }
};

// يستدعيها تطبيق أندرويد بعد ما المستخدم يقبل/يرفض من شاشة "مكالمة واردة" الأصلية
// (تظهر حتى لو التطبيق مغلق) — ننفّذ نفس فعل الزر المطابق بالضبط
window.onNativeCallAction = async (action, callId) => {
  try {
    if (action === "decline") {
      await db.collection("calls").doc(callId).update({ status: "declined" }).catch(() => {});
      if (CALL.incoming && CALL.incoming.id === callId) dismissIncoming();
      return;
    }
    if (action === "answer") {
      // لو البانر الاعتيادي وصل أصلاً (onSnapshot أسرع أحياناً)، نستخدم نفس المسار العادي
      if (CALL.incoming && CALL.incoming.id === callId) { $("incoming-accept").click(); return; }
      // وإلا نجيب المكالمة مباشرة (التطبيق كان مغلقاً واستيقظ توّه من الإشعار)
      const snap = await db.collection("calls").doc(callId).get();
      const c = snap.data();
      if (!c || c.status !== "ringing") return; // انتهت أو أُلغيت قبل ما نوصل
      CALL.incoming = { id: callId, ...c };
      $("incoming-accept").click();
    }
  } catch (e) { console.warn("native call action:", e); }
};

// يستدعيها تطبيق أندرويد لما المستخدم يضغط إشعار "رسالة جديدة" — نفتح نفس
// المحادثة مباشرة، تماماً متل الضغط عليها من قائمة المحادثات بالضبط
window.onNativeOpenChat = async (chatId) => {
  try {
    const snap = await db.collection("chats").doc(chatId).get();
    const c = snap.data();
    if (!c || !c.members) return;
    const peerId = c.members.find((m) => m !== S.uid);
    if (!peerId) return;
    const peer = await getUser(peerId);
    openChat(peerId, peer);
  } catch (e) { console.warn("native open chat:", e); }
};

// يستدعيها تطبيق أندرويد لما يرجع الاتصال بعد انقطاع — Firestore يعيد المزامنة
// تلقائياً من نفسه (ميزة أصلية بالمكتبة)، هذا بس تأكيد بصري خفيف للمستخدم
window.onNativeNetworkOnline = () => {
  toast("تم الاتصال بالإنترنت ✓");
};

// يستدعيها تطبيق أندرويد لما المستخدم يرد بسرعة من الإشعار مباشرة (بدون فتح
// التطبيق) — نرسل الرسالة بنفس آلية الإرسال العادية بالضبط
window.onNativeQuickReply = async (toUid, text) => {
  try {
    const chatId = chatIdOf(S.uid, toUid);
    await sendMessage({ chatId, peerId: toUid, type: "text", text });
  } catch (e) { console.warn("native quick reply:", e); }
};

/* ============================================================
   تسجيل Service Worker (PWA)
   ============================================================ */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").then((reg) => {
      // فحص دوري تلقائي عن وجود تحديث جديد (كل ٥ دقايق) — مفيد لو التطبيق
      // مفتوح لفترة طويلة بدون إعادة تحميل يدوية
      setInterval(() => reg.update().catch(() => {}), 5 * 60 * 1000);
    }).catch(() => {});
  });
  // إعادة تحميل تلقائية مرة وحدة لما نسخة جديدة من الخدمة تاخذ السيطرة —
  // يمنع خلط ملفات قديمة وجديدة (JS قديم مع HTML/CSS جديد) بعد أي تحديث
  let swRefreshed = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (swRefreshed) return;
    swRefreshed = true;
    location.reload();
  });
}

/* ============================================================
   أوروك v2 — تفضيلات الإشعارات
   ============================================================ */
function initPrefsUI() {
  // بطاقة الملف الشخصي أعلى الإعدادات
  refreshSettingsProfileCard();
  $("settings-profile-row").addEventListener("click", openProfile);
  $("settings-admin-row").addEventListener("click", () => openScreen("admin-panel-screen"));
  // الخصوصية
  const priv = S.me.privacy || {};
  $("priv-lastseen").checked = !!priv.hideLastSeen;
  $("priv-receipts").checked = priv.readReceipts !== false;
  $("priv-lastseen").addEventListener("change", (e) => savePrivacy({ hideLastSeen: e.target.checked }));
  $("priv-receipts").addEventListener("change", (e) => savePrivacy({ readReceipts: e.target.checked }));
  // إظهار/إخفاء رقم الهاتف — افتراضياً مخفي بالكامل (سرّي) ولا يظهر لأحد إلا لو فعّله المستخدم بنفسه
  const privShowPhone = $("priv-showphone");
  if (privShowPhone) {
    privShowPhone.checked = !!priv.showPhone;
    privShowPhone.addEventListener("change", (e) => savePrivacy({ showPhone: e.target.checked }));
  }
  $("policies-row").addEventListener("click", () => openScreen("policies-screen"));
  $("account-security-row").addEventListener("click", () => openAccountSecurityGate());
  const pinChangeRow = $("pin-change-row"); if (pinChangeRow) pinChangeRow.addEventListener("click", () => openPinCreateScreen(true));
  const trustedRow = $("trusted-devices-row"); if (trustedRow) trustedRow.addEventListener("click", () => openTrustedDevicesScreen());
  const secLogRow = $("security-log-row"); if (secLogRow) secLogRow.addEventListener("click", () => openSecurityLogScreen());
  const pinRemoveRow = $("pin-remove-row"); if (pinRemoveRow) pinRemoveRow.addEventListener("click", () => removePin());
  const chgPass = $("sec-change-pass-btn"); if (chgPass) chgPass.addEventListener("click", () => changePassword());
  // تنقّل مركز الحساب والأمان
  const goEmail = $("go-email-screen"); if (goEmail) goEmail.addEventListener("click", () => openEmailScreen());
  const goPhone = $("go-phone-screen"); if (goPhone) goPhone.addEventListener("click", () => openPhoneScreen());
  const goPass = $("go-password-screen"); if (goPass) goPass.addEventListener("click", () => openScreen("password-screen"));
  // شاشة البريد
  const emSave = $("em-save-btn"); if (emSave) emSave.addEventListener("click", () => saveEmail());
  const emResend = $("em-resend-row"); if (emResend) emResend.addEventListener("click", () => resendEmailVerification());
  const emDel = $("em-delete-row"); if (emDel) emDel.addEventListener("click", () => deleteEmail());
  // شاشة الهاتف
  const phSend = $("ph-send-otp-btn"); if (phSend) phSend.addEventListener("click", () => sendPhoneOtp());
  const phVer = $("ph-verify-btn"); if (phVer) phVer.addEventListener("click", () => verifyPhoneOtp());
  const phDel = $("ph-backup-delete-row"); if (phDel) phDel.addEventListener("click", () => deleteBackupPhone());
  qsa("[data-ph-target]").forEach((b) => b.addEventListener("click", () => {
    phTarget = b.dataset.phTarget;
    qsa("[data-ph-target]").forEach((x) => x.classList.toggle("active", x === b));
    $("ph-form-label").innerHTML = '<span class="section-dot ic-teal" data-icon="edit"></span>' +
      (phTarget === "primary" ? "تغيير الرقم الأساسي" : "إضافة / تغيير الرقم الاحتياطي");
    injectIcons($("ph-form-label"));
    $("ph-otp-wrap").classList.add("hidden"); phPending = null; $("ph-msg").classList.add("hidden");
  }));
  const twofaRow = $("twofa-row"); if (twofaRow) twofaRow.addEventListener("click", () => openTwoFAScreen());
  const totpHelpBtn = $("totp-help-btn"); if (totpHelpBtn) totpHelpBtn.addEventListener("click", () => {
    $("totp-help-panel").classList.toggle("hidden");
    totpHelpBtn.classList.toggle("open");
  });
  const twofaEnableBtn = $("twofa-enable-btn"); if (twofaEnableBtn) twofaEnableBtn.addEventListener("click", () => startTotpSetup());
  const totpConfirmBtn = $("totp-confirm-btn"); if (totpConfirmBtn) totpConfirmBtn.addEventListener("click", () => confirmTotpSetup());
  $("totp-confirm-code").addEventListener("keydown", (e) => { if (e.key === "Enter") confirmTotpSetup(); });
  const viewCodesRow = $("twofa-view-codes-row"); if (viewCodesRow) viewCodesRow.addEventListener("click", () => {
    // لأسباب أمنية (إصلاح ثغرة قراءة السر)، ما عاد نخزّن رموز الاسترداد
    // بمستند قابل للقراءة من العميل — العدّ الدقيق ما عاد متاح هنا
    toast("لأسباب أمنية، الرموز الكاملة تظهر مرة وحدة بس عند التفعيل. لو خلصت رموزك، عطّل وفعّل من جديد لتوليد رموز جديدة.");
  });
  const disableRow = $("twofa-disable-row"); if (disableRow) disableRow.addEventListener("click", async () => {
    const code = prompt("اكتب رمز التطبيق الحالي (٦ أرقام) أو رمز استرداد لتأكيد التعطيل:");
    if (code) disable2FA(code.trim());
  });
  const recoveryDoneBtn = $("recovery-codes-done-btn"); if (recoveryDoneBtn) recoveryDoneBtn.addEventListener("click", () => openTwoFAScreen());
  // ربط شاشة الجلسات بشكل مضمون (تفويض على مستوى شاشة الإعدادات)
  $("sessions-row").addEventListener("click", () => openSessions());
  const endAllBtn = $("end-all-sessions"); if (endAllBtn) endAllBtn.addEventListener("click", () => endAllOtherSessions());
  $("delete-account-row").addEventListener("click", deleteAccount);
  $("pref-sound").checked = PREFS.sound;
  $("pref-vibrate").checked = PREFS.vibrate;
  $("pref-preview").checked = PREFS.preview;
  $("pref-sound").addEventListener("change", (e) => { PREFS.sound = e.target.checked; savePrefs(); });
  $("pref-vibrate").addEventListener("change", (e) => { PREFS.vibrate = e.target.checked; savePrefs(); });
  $("pref-preview").addEventListener("change", (e) => { PREFS.preview = e.target.checked; savePrefs(); });
  if (window.UrukRingtones) UrukRingtones.refresh();
}

// تحديث بطاقة الملف الشخصي أعلى الإعدادات (بعد أي تعديل بالحفظ)
function refreshSettingsProfileCard() {
  $("settings-profile-avatar").src = avatarOf(S.me);
  $("settings-profile-name").innerHTML = `${escapeHtml(S.me.name || "")}${verifiedBadgeHtml(S.me)}`;
  $("settings-profile-sub").textContent = S.me.username ? `@${S.me.username}` : "أضف معرّفك الخاص";
  // عدد الجلسات النشطة بصف الإعدادات (تلميح سريع بدون فتح الشاشة)
  const n = Array.isArray(S.me.sessions) ? S.me.sessions.length : 0;
  const sc = $("sessions-count");
  if (sc) sc.textContent = n > 0 ? `${n} ${n === 1 ? "جهاز نشط" : "أجهزة نشطة"}` : "إدارة الأجهزة المرتبطة بحسابك";
}

/* ============================================================
   أوروك v2 — نظام القنوات
   ============================================================ */
S.currentChannel = null;
S.unsubs.myChannels = null;
S.unsubs.channelPosts = null;
S.unsubs.channelDoc = null;

/* قنواتي (متابع أو مالك) — Realtime */
function listenMyChannels() {
  if (S.unsubs.myChannels) S.unsubs.myChannels();
  S.unsubs.myChannels = db.collection("channels")
    .where("members", "array-contains", S.uid)
    .onSnapshot((snap) => {
      const list = $("my-channels-list");
      list.innerHTML = "";
      $("my-channels-skeleton").classList.add("hidden");
      $("my-channels-empty").classList.toggle("hidden", !snap.empty);
      snap.forEach((d) => list.appendChild(channelRow({ id: d.id, ...d.data() })));
    }, (e) => { console.error("channels:", e); $("my-channels-skeleton").classList.add("hidden"); });
}

/* اكتشاف القنوات */
async function loadDiscoverChannels(term = "") {
  const list = $("discover-channels-list");
  list.innerHTML = "";
  $("discover-label").classList.toggle("hidden", !term.trim());
  // بدون بحث فعلي — ما نعرض أي قناة/كروب مقترح
  if (!term.trim()) return;
  const t = term.toLowerCase();
  const q = db.collection("channels").orderBy("nameLower").startAt(t).endAt(t + "\uf8ff").limit(20);
  const snap = await q.get();
  let shown = 0;
  snap.forEach((d) => {
    const c = { id: d.id, ...d.data() };
    if ((c.members || []).includes(S.uid)) return;      // موجودة بقنواتي
    if ((c.visibility || "public") !== "public") return; // الخاص ما ينعرض بالاكتشاف
    if (c.siteBanned && !S.isAdmin) return;               // قناة محظورة من الإدارة
    list.appendChild(channelRow(c)); shown++;
  });
  if (!shown) list.innerHTML = `<div class="search-hint-row">ماكو نتائج لـ «${escapeHtml(term)}»</div>`;
}
let chSearchTimer;
$("channel-search-input").addEventListener("input", (e) => {
  clearTimeout(chSearchTimer);
  chSearchTimer = setTimeout(() => loadDiscoverChannels(e.target.value.trim()), 350);
});

/* صف قناة بالقائمة */
function channelRow(c) {
  const row = document.createElement("div");
  row.className = "channel-row";
  const isOwner = c.owner === S.uid;
  const isGroup = c.type === "group";
  const priv = (c.visibility || "public") === "private";
  const count = (c.members || []).length;
  row.innerHTML = `
    <div class="channel-avatar ${isGroup ? "group-av" : ""}">${escapeHtml((c.name || "#")[0])}</div>
    <div class="chat-info">
      <div class="chat-name">${escapeHtml(c.name)}
        <span class="uni-badge ${isGroup ? "badge-group" : "badge-channel"}">${isGroup ? "كروب" : "قناة"}</span>
        ${priv ? '<span class="lock-tag">🔒</span>' : ""}
        ${isOwner ? '<span class="owner-badge">لي</span>' : ""}
      </div>
      <div class="channel-meta">${count} ${isGroup ? "عضو" : "متابع"} · ${escapeHtml((c.desc || "").slice(0, 40))}</div>
    </div>`;
  row.addEventListener("click", () => openChannel(c.id));
  return row;
}

/* حالة نموذج الإنشاء (قناة/كروب · عام/خاص) */
S.createType = "channel";
S.createVis = "public";

function openCreateScreen() {
  S.createType = "channel"; S.createVis = "public";
  $("channel-name").value = ""; $("channel-desc").value = ""; $("channel-username").value = "";
  $("create-approval-toggle").checked = false;
  qsa("#create-type-seg .seg-btn").forEach((b) => b.classList.toggle("active", b.dataset.type === "channel"));
  qsa("#create-vis-seg .seg-btn").forEach((b) => b.classList.toggle("active", b.dataset.vis === "public"));
  refreshCreateHints();
  openScreen("channel-create-screen");
}

// تحديث النصوص حسب النوع والخصوصية
function refreshCreateHints() {
  const isGroup = S.createType === "group";
  const isPriv = S.createVis === "private";
  $("create-title").textContent = isGroup ? "كروب جديد" : "قناة جديدة";
  $("create-type-hint").textContent = isGroup
    ? "الكروب يقدر كل الأعضاء ينشرون فيه ويتفاعلون"
    : "القناة تنشر فيها أنت فقط ويتابعها الآخرون";
  $("create-name-label").textContent = isGroup ? "اسم الكروب" : "اسم القناة";
  $("create-vis-hint").textContent = isPriv
    ? "الخاص ما يظهر بالبحث — يدخلونه عبر رابط دعوة أو المعرف"
    : "العام يظهر بالبحث والاكتشاف للجميع";
  // بالخاص المعرف يصير مهم (طريقة الدخول الوحيدة إضافة لرابط الدعوة)
  $("create-username-label").textContent = isPriv ? "المعرف (مطلوب للخاص)" : "المعرف (اختياري)";
  $("channel-username").placeholder = isPriv ? "username — مطلوب" : "username";
  // الموافقة على الأعضاء منطقية بس بالخاص (العام أي أحد يدخل مباشرة)
  $("create-approval-row").classList.toggle("hidden", !isPriv);
}

// أزرار النوع
qsa("#create-type-seg .seg-btn").forEach((b) => b.addEventListener("click", () => {
  qsa("#create-type-seg .seg-btn").forEach((x) => x.classList.remove("active"));
  b.classList.add("active"); S.createType = b.dataset.type; refreshCreateHints(); vibrate(8);
}));
// أزرار الخصوصية
qsa("#create-vis-seg .seg-btn").forEach((b) => b.addEventListener("click", () => {
  qsa("#create-vis-seg .seg-btn").forEach((x) => x.classList.remove("active"));
  b.classList.add("active"); S.createVis = b.dataset.vis; refreshCreateHints(); vibrate(8);
}));

// كود دعوة عشوائي قصير (8 محارف) — يُستخدم برابط دعوة مباشر مثل تليكرام
function genInviteCode() {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let s = "";
  for (let i = 0; i < 8; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}
function buildInviteLink(code) {
  return `${location.origin}${location.pathname}?join=${code}`;
}

/* إنشاء قناة أو كروب */
$("channel-create-save").addEventListener("click", async () => {
  const isGroup = S.createType === "group";
  const isPriv = S.createVis === "private";
  const name = $("channel-name").value.trim();
  if (name.length < 3) return toast(`اسم ${isGroup ? "الكروب" : "القناة"} 3 أحرف على الأقل`);

  let username = $("channel-username").value.trim().toLowerCase();
  if (username) {
    if (!/^[a-z0-9_]{3,24}$/.test(username))
      return toast("المعرف: 3-24 حرف إنجليزي صغير وأرقام و _");
  } else if (isPriv) {
    return toast("الخاص يحتاج معرف حتى يدخلون بيه الأعضاء");
  }

  $("channel-create-save").disabled = true;
  try {
    // حجز المعرف (فريد عبر نفس مساحة معرفات المستخدمين — مثل تليكرام)
    let unameRef = null;
    if (username) {
      unameRef = db.collection("usernames").doc(username);
      const taken = await unameRef.get();
      if (taken.exists) { $("channel-create-save").disabled = false; return toast("هذا المعرف محجوز، جرّب غيره"); }
    }
    const inviteCode = genInviteCode();
    const doc = await db.collection("channels").add({
      name, nameLower: name.toLowerCase(),
      username: username || "",
      type: isGroup ? "group" : "channel",
      visibility: isPriv ? "private" : "public",
      joinApproval: isPriv && $("create-approval-toggle").checked,
      desc: $("channel-desc").value.trim(),
      owner: S.uid, ownerName: S.me.name,
      admins: [],
      adminPerms: {},
      members: [S.uid],
      banned: [],
      pending: [],
      groupPermissions: isGroup ? { sendMessages: true, addMembers: true, pinMessages: false, changeInfo: false } : null,
      inviteCode,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
    // ربط المعرف بالقناة/الكروب (نخزن uid المالك حتى تمرّ قواعد الأمان)
    if (unameRef) await unameRef.set({ uid: S.uid, ref: doc.id, kind: isGroup ? "group" : "channel" });
    // رابط الدعوة القابل للمشاركة
    await db.collection("invites").doc(inviteCode).set({ channelId: doc.id, createdBy: S.uid });

    history.back();
    setTimeout(() => openChannel(doc.id), 150);
    toast(isGroup ? "تم إنشاء الكروب 👥" : "تم إنشاء القناة 📢");
  } catch (e) { toast("تعذر الإنشاء: " + (e.code || e.message)); console.error(e); }
  $("channel-create-save").disabled = false;
});

/* فتح قناة */
function openChannel(channelId) {
  // نفس الحماية: ما تعلق القائمة الجانبية على نتيجة بحث قديمة
  if (S.unifiedActive) {
    S.unifiedActive = false;
    $("main-search-bar").classList.add("hidden");
    $("main-search-input").value = "";
    renderChatList();
  }
  S.currentChannel = { id: channelId };
  $("channel-posts").innerHTML = "";
  openScreen("channel-screen");

  if (S.unsubs.channelDoc) S.unsubs.channelDoc();
  S.unsubs.channelDoc = db.collection("channels").doc(channelId).onSnapshot((d) => {
    if (!d.exists) return;
    const c = { id: d.id, ...d.data() };
    if (c.siteBanned && !S.isAdmin) {
      toast("هذا المجتمع محظور من إدارة الموقع");
      history.back();
      return;
    }
    S.currentChannel = c;
    const isGroup = c.type === "group";
    const isOwner = c.owner === S.uid;
    const member = (c.members || []).includes(S.uid);
    const priv = (c.visibility || "public") === "private";

    $("channel-view-name").textContent = c.name;
    $("channel-view-avatar").textContent = (c.name || "#")[0];
    $("channel-view-avatar").classList.toggle("group-av", isGroup);
    const kindLabel = isGroup ? "كروب" : "قناة";
    const privLabel = priv ? " · خاص 🔒" : "";
    $("channel-view-members").textContent =
      `${kindLabel} · ${(c.members || []).length} ${isGroup ? "عضو" : "متابع"}${privLabel}`;
    $("channel-view-desc").textContent = c.desc || "";
    $("channel-view-desc").classList.toggle("hidden", !c.desc);

    // بالكروب كل الأعضاء ينشرون · بالقناة المالك فقط
    const canPost = isGroup
      ? (member && (isAdminOf(c, S.uid) || !c.groupPermissions || c.groupPermissions.sendMessages !== false))
      : isOwner;
    $("channel-composer").classList.toggle("hidden", !canPost);
    $("post-input").placeholder = isGroup ? "اكتب رسالة للكروب..." : "اكتب منشوراً...";

    // زر الانضمام/المتابعة
    const showBtn = isGroup ? true : !isOwner;
    $("channel-follow-btn").classList.toggle("hidden", !showBtn || (isGroup && isOwner && member));
    if (isGroup) {
      $("channel-follow-btn").textContent = member ? "مغادرة" : "انضمام";
      $("channel-follow-btn").classList.toggle("following", member);
    } else {
      $("channel-follow-btn").textContent = member ? "متابَع ✓" : "متابعة";
      $("channel-follow-btn").classList.toggle("following", member);
    }
  });

  if (S.unsubs.channelPosts) S.unsubs.channelPosts();
  S.unsubs.channelPosts = db.collection("channels").doc(channelId).collection("posts")
    .orderBy("time", "desc").limit(50)
    .onSnapshot(async (snap) => {
      if (!S.currentChannel || S.currentChannel.id !== channelId) return;
      const isGroup = S.currentChannel.type === "group";
      const box = $("channel-posts");
      box.innerHTML = "";
      const posts = snap.docs.map((d) => ({ id: d.id, ...d.data() })).reverse();
      let lastDay = null, lastSender = null;
      for (let i = 0; i < posts.length; i++) {
        const p = posts[i];
        if (p.time && dayKey(p.time) !== lastDay) { lastDay = dayKey(p.time); lastSender = null; box.appendChild(dateDivider(p.time)); }

        // رسالة نظام (انضمام/مغادرة) — سطر رمادي بالوسط
        if (p.type === "system") {
          const sys = document.createElement("div");
          sys.className = "system-msg";
          sys.innerHTML = `<span>${escapeHtml(p.text)}</span>`;
          box.appendChild(sys);
          lastSender = null;
          continue;
        }

        const mine = p.senderId === S.uid;
        // حظر صامت: منشور المحظور صامتاً يظهر له وحده، ويُتخطّى عند أي مشاهد آخر
        if (!mine && S.shadowSet.has(p.senderId)) continue;
        const prev = posts[i - 1], next = posts[i + 1];
        const samePrev = prev && prev.type !== "system" && prev.senderId === p.senderId && prev.time && dayKey(prev.time) === dayKey(p.time);
        const sameNext = next && next.type !== "system" && next.senderId === p.senderId;
        const isFirst = !samePrev;
        const isLast = !sameNext;

        const wrap = document.createElement("div");
        wrap.className = `post ${isGroup && !mine ? "with-avatar" : ""} ${isFirst ? "group-first" : ""}`;

        // صورة المُرسِل جنب كل رسالة واردة بالكروب (مثل واتساب/ديسكورد — تظهر دائماً)
        if (isGroup && !mine) {
          const su = await getUser(p.senderId);
          const av = document.createElement("img");
          av.className = "post-avatar";
          av.src = avatarOf(su);
          av.addEventListener("click", () => openPeerProfileFromGroup(p.senderId));
          wrap.appendChild(av);
        }

        const el = document.createElement("div");
        el.className = `msg ${mine ? "me" : "other"} ${isFirst ? "group-first" : ""} ${isLast ? "tail" : ""}`;
        // اسم المُرسِل + معرّفه فوق أول رسالة بالتسلسل (بالكروب فقط)
        let head = "";
        if (isGroup && !mine && isFirst) {
          const su = p.senderName ? { name: p.senderName } : await getUser(p.senderId);
          const full = await getUser(p.senderId);
          const uname = full.username ? ` <span class="post-sender-uname">@${escapeHtml(full.username)}</span>` : "";
          head = `<div class="post-sender" data-uid="${p.senderId}">${escapeHtml(su.name)}${uname}</div>`;
        }
        el.innerHTML = `${head}<span class="msg-text">${escapeHtml(p.text)}</span><span class="msg-meta">${fmtTime(p.time)}</span>` + buildReactionsHtml(p.reactions, "post-reactions");
        lastSender = p.senderId;
        const postRef = db.collection("channels").doc(channelId).collection("posts").doc(p.id);
        wireReactionPills(el, postRef, p.reactions);
        attachPostGestures(el, p, channelId);
        // الضغط على اسم المُرسِل يفتح ملفه
        const senderEl = qs(".post-sender", el);
        if (senderEl) senderEl.addEventListener("click", () => openPeerProfileFromGroup(p.senderId));
        wrap.appendChild(el);
        box.appendChild(wrap);
      }
      $("channel-posts-wrap").scrollTop = $("channel-posts-wrap").scrollHeight;
    });
}

// فتح ملف عضو من داخل الكروب — مع سياق الإدارة إذا عندي صلاحية
function openPeerProfileFromGroup(uid) {
  const c = S.currentChannel;
  if (!c || uid === S.uid) { if (uid === S.uid) openProfile(); return; }
  const isThatAdmin = (c.admins || []).includes(uid);
  const iAmAdmin = isAdminOf(c, S.uid);
  const canAct = uid !== c.owner && (c.owner === S.uid || (iAmAdmin && !isThatAdmin));
  openPeerProfile(uid, { channel: c, isThatAdmin, canAct });
}

/* ضغط مطوّل على منشور → خيارات (تفاعل/حذف) */
function attachPostGestures(el, p, channelId) {
  let timer = null, moved = false;
  el.addEventListener("touchstart", () => {
    moved = false;
    timer = setTimeout(() => { if (!moved) { vibrate(30); showPostSheet(p, channelId); } }, 480);
  }, { passive: true });
  el.addEventListener("touchmove", () => { moved = true; clearTimeout(timer); }, { passive: true });
  el.addEventListener("touchend", () => clearTimeout(timer));
  el.addEventListener("contextmenu", (e) => { e.preventDefault(); showPostSheet(p, channelId); });
}
function showPostSheet(p, channelId) {
  S.selectedPost = { ...p, channelId };
  const c = S.currentChannel;
  const canDelete = p.senderId === S.uid || (c && c.owner === S.uid);
  $("post-sheet").querySelector('[data-post-act="delete"]').classList.toggle("hidden", !canDelete);
  openSheet("post-sheet");
}
$("post-reaction-bar").addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-react]");
  const emoji = btn && btn.dataset.react;
  if (!emoji || !S.selectedPost) return;
  const p = S.selectedPost;
  closeAllSheets();
  const postRef = db.collection("channels").doc(p.channelId).collection("posts").doc(p.id);
  await toggleReaction(postRef, p.reactions, emoji);
});
$("post-sheet").addEventListener("click", async (e) => {
  if (e.target.dataset.postAct !== "delete" || !S.selectedPost) return;
  const p = S.selectedPost;
  closeAllSheets();
  try {
    await db.collection("channels").doc(p.channelId).collection("posts").doc(p.id).delete();
    toast("تم حذف المنشور");
  } catch (err) { toast("تعذّر الحذف"); }
});

/* متابعة/انضمام · إلغاء/مغادرة */
$("channel-follow-btn").addEventListener("click", async () => {
  const c = S.currentChannel;
  if (!c || !c.owner) return;
  const isGroup = c.type === "group";
  const FV = firebase.firestore.FieldValue;
  const member = (c.members || []).includes(S.uid);
  if (isGroup && member && c.owner === S.uid)
    return toast("أنت مالك الكروب — لا يمكنك مغادرته");
  // رسالة المغادرة تُرسل قبل الإزالة (لأن قاعدة النشر تتطلب العضوية)
  if (isGroup && member) await postSystemMessage(c.id, `غادر ${S.me.name} الكروب`);
  await db.collection("channels").doc(c.id).update({
    members: member ? FV.arrayRemove(S.uid) : FV.arrayUnion(S.uid),
  });
  // رسالة الانضمام تُرسل بعد ما يصير عضو
  if (isGroup && !member) postSystemMessage(c.id, `انضم ${S.me.name} إلى الكروب`);
  if (isGroup) toast(member ? "غادرت الكروب" : "انضممت للكروب 👥");
  else toast(member ? "أُلغيت المتابعة" : "صرت متابعاً 📢");
});

// رسالة نظام داخل قناة/كروب (انضمام، مغادرة، إلخ) — تُعرض كسطر رمادي بالوسط
async function postSystemMessage(channelId, text) {
  try {
    await db.collection("channels").doc(channelId).collection("posts").add({
      type: "system", text, senderId: S.uid,
      time: firebase.firestore.FieldValue.serverTimestamp(),
    });
  } catch (e) { /* غير حرجة */ }
}

/* نشر منشور (قناة: المالك · كروب: أي عضو) */

async function sendPost() {
  const text = $("post-input").value.trim();
  const c = S.currentChannel;
  if (!text || !c) return;
  const isGroup = c.type === "group";
  const member = (c.members || []).includes(S.uid);
  const admin = isAdminOf(c, S.uid);
  if (isGroup && !member) return toast("انضم للكروب حتى تنشر");
  if (isGroup && !admin && c.groupPermissions && c.groupPermissions.sendMessages === false)
    return toast("الأدمن أوقف إرسال الرسائل للأعضاء العاديين 🔒");
  if (!isGroup && c.owner !== S.uid) return toast("النشر للمالك فقط بالقناة");
  $("post-input").value = "";
  await db.collection("channels").doc(c.id).collection("posts").add({
    text, senderId: S.uid, senderName: S.me.name,
    time: firebase.firestore.FieldValue.serverTimestamp(),
  });
  playTone("send");
}
$("post-send-btn").addEventListener("click", sendPost);
$("post-input").addEventListener("keydown", (e) => { if (e.key === "Enter") sendPost(); });

/* ============================================================
   معلومات القناة/الكروب — هيكلة تليكرام: أدمنية، أذونات، روابط دعوة
   ============================================================ */
$("channel-info-btn").addEventListener("click", () => openChannelInfo());

function isAdminOf(c, uid) { return c.owner === uid || (c.admins || []).includes(uid); }
function adminPermsOf(c, uid) {
  const p = (c.adminPerms && c.adminPerms[uid]) || {};
  return { changeInfo: !!p.changeInfo, deleteMessages: !!p.deleteMessages, banUsers: !!p.banUsers,
    inviteUsers: p.inviteUsers !== false, pinMessages: !!p.pinMessages, addAdmins: !!p.addAdmins, title: p.title || "" };
}

async function openChannelInfo() {
  const c = S.currentChannel;
  if (!c || !c.id) return;
  const isGroup = c.type === "group";
  const isOwner = c.owner === S.uid;
  const isAdmin = isAdminOf(c, S.uid);
  const priv = (c.visibility || "public") === "private";

  $("cinfo-title").textContent = isGroup ? "معلومات الكروب" : "معلومات القناة";
  $("cinfo-avatar").textContent = (c.name || "#")[0];
  $("cinfo-avatar").classList.toggle("group-av", isGroup);
  $("cinfo-name").textContent = c.name;
  $("cinfo-sub").textContent = `${isGroup ? "كروب" : "قناة"} · ${(c.members || []).length} ${isGroup ? "عضو" : "متابع"}${priv ? " · خاص 🔒" : ""}`;
  $("cinfo-desc").textContent = c.desc || "";
  $("cinfo-desc").classList.toggle("hidden", !c.desc);
  $("cinfo-members-label").textContent = isGroup ? "الأعضاء" : "المتابعون";

  // قائمة الإدارة (أدمنية / أذونات / روابط) — تظهر للأدمن فقط
  $("cinfo-admin-menu").classList.toggle("hidden", !isAdmin);
  $("cinfo-admins-count").textContent = `${(c.admins || []).length + 1} أدمن`; // +المالك
  $("cinfo-permissions-row").classList.toggle("hidden", !isGroup); // الأذونات تخص الكروبات فقط
  $("cinfo-invitelinks-row").classList.toggle("hidden", !c.inviteCode);

  // طلبات الانضمام المعلّقة — للأدمن فقط
  const pending = c.pending || [];
  $("cinfo-pending-block").classList.toggle("hidden", !isAdmin || !pending.length);
  $("cinfo-pending-count").textContent = pending.length;
  if (isAdmin && pending.length) {
    const list = $("cinfo-pending-list");
    list.innerHTML = "";
    for (const uid of pending) {
      const u = await getUser(uid);
      const row = document.createElement("div");
      row.className = "pending-row";
      row.innerHTML = `
        <img class="chat-avatar" src="${avatarOf(u)}" loading="lazy" alt="">
        <div class="chat-info"><div class="chat-name">${escapeHtml(u.name)}</div></div>
        <div class="pending-actions">
          <button class="pending-approve" data-approve="${uid}">✓</button>
          <button class="pending-decline" data-decline="${uid}">✕</button>
        </div>`;
      list.appendChild(row);
    }
  }

  // قائمة الأعضاء (عرض فقط هنا؛ إجراءات الأدمن صارت من شاشة "الأدمنية" وبالضغط على أي عضو من هالقائمة كمان)
  const list = $("cinfo-members-list");
  list.innerHTML = "";
  for (const uid of (c.members || [])) {
    const u = await getUser(uid);
    const isThatOwner = uid === c.owner;
    const isThatAdmin = (c.admins || []).includes(uid);
    const row = document.createElement("div");
    row.className = "member-row";
    row.innerHTML = `
      <img class="chat-avatar" src="${avatarOf(u)}" loading="lazy" alt="">
      <div class="chat-info"><div class="chat-name">${escapeHtml(u.name)}</div></div>
      ${isThatOwner ? '<span class="member-role-badge role-owner">مالك</span>' : isThatAdmin ? '<span class="member-role-badge role-admin">أدمن</span>' : ""}
    `;
    const canAct = uid !== S.uid && uid !== c.owner && (isOwner || (isAdmin && !isThatAdmin));
    row.addEventListener("click", () => openPeerProfile(uid, { channel: c, isThatAdmin, canAct }));
    list.appendChild(row);
  }

  $("cinfo-leave-label").textContent = isOwner ? "حذف المجتمع نهائياً" : (isGroup ? "مغادرة الكروب" : "إلغاء المتابعة");
  openScreen("channel-info-screen");
}

// موافقة/رفض طلب انضمام
$("cinfo-pending-list").addEventListener("click", async (e) => {
  const c = S.currentChannel;
  const approveUid = e.target.dataset.approve, declineUid = e.target.dataset.decline;
  if (!c || (!approveUid && !declineUid)) return;
  const FV = firebase.firestore.FieldValue;
  const uid = approveUid || declineUid;
  const upd = { pending: FV.arrayRemove(uid) };
  if (approveUid) upd.members = FV.arrayUnion(uid);
  await db.collection("channels").doc(c.id).update(upd);
  if (approveUid && c.type === "group") {
    const u = await getUser(approveUid);
    postSystemMessage(c.id, `انضم ${u.name} إلى الكروب`);
  }
  toast(approveUid ? "تمت الموافقة على العضو ✓" : "تم رفض الطلب");
  openChannelInfo();
});

/* ---------- شاشة الأدمنية: قائمة + إضافة ---------- */
$("cinfo-admins-row").addEventListener("click", () => openAdminsScreen());
async function openAdminsScreen() {
  const c = S.currentChannel;
  const list = $("admins-list");
  list.innerHTML = "";
  const ownerU = await getUser(c.owner);
  const ownerRow = document.createElement("div");
  ownerRow.className = "member-row";
  ownerRow.innerHTML = `<img class="chat-avatar" src="${avatarOf(ownerU)}" loading="lazy" alt=""><div class="chat-info"><div class="chat-name">${escapeHtml(ownerU.name)}</div><div class="channel-meta">كل الصلاحيات</div></div><span class="member-role-badge role-owner">مالك</span>`;
  list.appendChild(ownerRow);
  for (const uid of (c.admins || [])) {
    const u = await getUser(uid);
    const perms = adminPermsOf(c, uid);
    const row = document.createElement("div");
    row.className = "member-row";
    row.innerHTML = `<img class="chat-avatar" src="${avatarOf(u)}" loading="lazy" alt=""><div class="chat-info"><div class="chat-name">${escapeHtml(u.name)}</div><div class="channel-meta">${escapeHtml(perms.title || "أدمن")}</div></div><span class="member-role-badge role-admin">أدمن</span>`;
    if (c.owner === S.uid) row.addEventListener("click", () => openAdminPermsScreen(uid));
    list.appendChild(row);
  }
  const canAdd = c.owner === S.uid || adminPermsOf(c, S.uid).addAdmins;
  $("admins-add-row").classList.toggle("hidden", !canAdd);
  openScreen("admins-screen");
}
$("admins-add-row").addEventListener("click", () => openAdminPickScreen());

/* ---------- اختيار عضو ليصير أدمن ---------- */
async function openAdminPickScreen() {
  const c = S.currentChannel;
  const list = $("admin-pick-list");
  list.innerHTML = "";
  const candidates = (c.members || []).filter((uid) => uid !== c.owner && !(c.admins || []).includes(uid));
  if (!candidates.length) list.innerHTML = `<div class="search-hint-row">كل الأعضاء أدمنية أصلاً</div>`;
  for (const uid of candidates) {
    const u = await getUser(uid);
    const row = document.createElement("div");
    row.className = "chat-row";
    row.innerHTML = `<img class="chat-avatar" src="${avatarOf(u)}" loading="lazy" alt=""><div class="chat-info"><div class="chat-name">${escapeHtml(u.name)}</div></div>`;
    row.addEventListener("click", () => openAdminPermsScreen(uid, true));
    list.appendChild(row);
  }
  openScreen("admin-pick-screen");
}

/* ---------- صلاحيات أدمن دقيقة (تعيين جديد أو تعديل موجود) ---------- */
let permsTargetUid = null, permsIsNew = false;
async function openAdminPermsScreen(uid, isNew = false) {
  permsTargetUid = uid; permsIsNew = isNew;
  const c = S.currentChannel;
  const u = await getUser(uid);
  $("admin-perms-avatar").src = avatarOf(u);
  $("admin-perms-name").textContent = u.name;
  const perms = adminPermsOf(c, uid);
  $("perm-changeInfo").checked = perms.changeInfo;
  $("perm-deleteMessages").checked = perms.deleteMessages;
  $("perm-banUsers").checked = perms.banUsers;
  $("perm-inviteUsers").checked = perms.inviteUsers;
  $("perm-pinMessages").checked = perms.pinMessages;
  $("perm-addAdmins").checked = perms.addAdmins;
  $("admin-title-input").value = perms.title;
  $("admin-perms-remove").classList.toggle("hidden", isNew);
  openScreen("admin-perms-screen");
}
$("admin-perms-save").addEventListener("click", async () => {
  const c = S.currentChannel;
  if (!c || !permsTargetUid) return;
  const perms = {
    changeInfo: $("perm-changeInfo").checked,
    deleteMessages: $("perm-deleteMessages").checked,
    banUsers: $("perm-banUsers").checked,
    inviteUsers: $("perm-inviteUsers").checked,
    pinMessages: $("perm-pinMessages").checked,
    addAdmins: $("perm-addAdmins").checked,
    title: $("admin-title-input").value.trim().slice(0, 16),
  };
  try {
    const FV = firebase.firestore.FieldValue;
    const upd = { [`adminPerms.${permsTargetUid}`]: perms };
    if (permsIsNew) upd.admins = FV.arrayUnion(permsTargetUid);
    await db.collection("channels").doc(c.id).update(upd);
    toast(permsIsNew ? "تمت الترقية لأدمن ⭐" : "تم تحديث الصلاحيات");
    history.back(); history.back();
  } catch (e) { toast("تعذّر الحفظ: " + (e.code || e.message)); }
});
$("admin-perms-remove").addEventListener("click", async () => {
  const c = S.currentChannel;
  if (!c || !permsTargetUid) return;
  try {
    await db.collection("channels").doc(c.id).update({ admins: firebase.firestore.FieldValue.arrayRemove(permsTargetUid) });
    toast("تم تنزيله من أدمن");
    history.back(); history.back();
  } catch (e) { toast("تعذّر: " + (e.code || e.message)); }
});

/* ---------- أذونات الأعضاء الافتراضية (الكروب) ---------- */
$("cinfo-permissions-row").addEventListener("click", () => {
  const gp = S.currentChannel.groupPermissions || {};
  $("gperm-sendMessages").checked = gp.sendMessages !== false;
  $("gperm-addMembers").checked = gp.addMembers !== false;
  $("gperm-pinMessages").checked = !!gp.pinMessages;
  $("gperm-changeInfo").checked = !!gp.changeInfo;
  openScreen("group-perms-screen");
});
["gperm-sendMessages", "gperm-addMembers", "gperm-pinMessages", "gperm-changeInfo"].forEach((id) => {
  $(id).addEventListener("change", async () => {
    const c = S.currentChannel;
    if (!c) return;
    const key = id.replace("gperm-", "");
    try {
      await db.collection("channels").doc(c.id).update({ [`groupPermissions.${key}`]: $(id).checked });
      toast("تم التحديث ✓");
    } catch (e) { toast("تعذّر التحديث"); $(id).checked = !$(id).checked; }
  });
});

/* ---------- روابط الدعوة والمعرف ---------- */
$("cinfo-invitelinks-row").addEventListener("click", () => openInviteLinksScreen());
async function openInviteLinksScreen() {
  const c = S.currentChannel;
  if (!c || !c.inviteCode) return;
  const isOwner = c.owner === S.uid;

  $("il-username-block").classList.toggle("hidden", !isOwner);
  if (isOwner) $("il-username-input").value = c.username || "";

  const link = buildInviteLink(c.inviteCode);
  $("il-invite-link").textContent = link;
  $("il-invite-copy").onclick = async () => {
    try { await navigator.clipboard.writeText(link); toast("تم نسخ رابط الدعوة 🔗"); }
    catch { toast("تعذّر النسخ"); }
  };

  renderTempLinks(c);
  openScreen("invitelinks-screen");
}

$("il-username-save").addEventListener("click", async () => {
  const c = S.currentChannel;
  if (!c || c.owner !== S.uid) return;
  const newU = $("il-username-input").value.trim().toLowerCase();
  if (newU && !/^[a-z0-9_]{3,24}$/.test(newU)) return toast("المعرف: 3-24 حرف إنجليزي صغير وأرقام و _");
  $("il-username-save").disabled = true;
  try {
    if (newU) {
      const takenDoc = await db.collection("usernames").doc(newU).get();
      if (takenDoc.exists && takenDoc.data().ref !== c.id) { $("il-username-save").disabled = false; return toast("هذا المعرف محجوز، جرّب غيره"); }
      await db.collection("usernames").doc(newU).set({ uid: S.uid, ref: c.id, kind: c.type });
    }
    if (c.username && c.username !== newU) {
      await db.collection("usernames").doc(c.username).delete().catch(() => {});
    }
    await db.collection("channels").doc(c.id).update({ username: newU });
    S.currentChannel.username = newU;
    toast("تم تحديث المعرف ✓");
  } catch (e) { toast("تعذّر الحفظ: " + (e.code || e.message)); }
  $("il-username-save").disabled = false;
});

// روابط مؤقتة — تنشأ بصلاحية 24 ساعة وتظهر بقائمة قابلة للإلغاء
function renderTempLinks(c) {
  const box = $("il-temp-list");
  box.innerHTML = "";
  const temps = (c.tempLinks || []).filter((t) => t.expiresAt > Date.now());
  if (!temps.length) { box.innerHTML = `<div class="search-hint-row">ماكو روابط مؤقتة فعالة</div>`; return; }
  temps.forEach((t) => {
    const row = document.createElement("div");
    row.className = "invite-link-box";
    const hoursLeft = Math.max(1, Math.round((t.expiresAt - Date.now()) / 3600000));
    row.innerHTML = `
      <span class="invite-link-text" dir="ltr">${buildInviteLink(t.code)}</span>
      <button class="small-btn" data-copy="${t.code}">نسخ</button>
      <button class="small-btn" data-revoke="${t.code}" style="color:var(--danger);border-color:var(--danger)">إلغاء</button>`;
    box.appendChild(row);
    row.title = `ينتهي خلال ${hoursLeft} ساعة`;
  });
}
$("il-temp-create-row").addEventListener("click", async () => {
  const c = S.currentChannel;
  if (!c) return;
  const code = genInviteCode();
  const expiresAt = Date.now() + 24 * 3600000;
  try {
    await db.collection("invites").doc(code).set({ channelId: c.id, createdBy: S.uid, expiresAt });
    await db.collection("channels").doc(c.id).update({
      tempLinks: firebase.firestore.FieldValue.arrayUnion({ code, expiresAt }),
    });
    S.currentChannel.tempLinks = [...(S.currentChannel.tempLinks || []), { code, expiresAt }];
    renderTempLinks(S.currentChannel);
    toast("تم إنشاء رابط مؤقت ⏱️ (صالح 24 ساعة)");
  } catch (e) { toast("تعذّر الإنشاء: " + (e.code || e.message)); }
});
$("il-temp-list").addEventListener("click", async (e) => {
  const c = S.currentChannel;
  const copyCode = e.target.dataset.copy, revokeCode = e.target.dataset.revoke;
  if (copyCode) {
    try { await navigator.clipboard.writeText(buildInviteLink(copyCode)); toast("تم النسخ 📋"); } catch { toast("تعذّر النسخ"); }
  }
  if (revokeCode) {
    try {
      await db.collection("invites").doc(revokeCode).delete();
      const kept = (c.tempLinks || []).filter((t) => t.code !== revokeCode);
      await db.collection("channels").doc(c.id).update({ tempLinks: kept });
      S.currentChannel.tempLinks = kept;
      renderTempLinks(S.currentChannel);
      toast("تم إلغاء الرابط");
    } catch (err) { toast("تعذّر الإلغاء"); }
  }
});

/* ---------- خيارات عضو من قائمة الأعضاء (ترقية سريعة / تعديل / إزالة / حظر) ---------- */
let memberActionTarget = null;
function showMemberActionSheet(uid, isThatAdmin) {
  memberActionTarget = uid;
  $("member-action-sheet").querySelector('[data-member-act="promote"]').classList.toggle("hidden", isThatAdmin);
  $("member-action-sheet").querySelector('[data-member-act="edit-admin"]').classList.toggle("hidden", !isThatAdmin || S.currentChannel.owner !== S.uid);
  openSheet("member-action-sheet");
}
$("member-action-sheet").addEventListener("click", async (e) => {
  const act = e.target.dataset.memberAct;
  const c = S.currentChannel;
  if (!act || !memberActionTarget || !c) return;
  const uid = memberActionTarget;
  closeAllSheets();
  const FV = firebase.firestore.FieldValue;
  const ref = db.collection("channels").doc(c.id);
  try {
    if (act === "promote") { openAdminPermsScreen(uid, true); return; }
    if (act === "edit-admin") { openAdminPermsScreen(uid, false); return; }
    if (act === "remove") { await ref.update({ members: FV.arrayRemove(uid), admins: FV.arrayRemove(uid) }); toast("تمت الإزالة"); }
    if (act === "ban") { await ref.update({ members: FV.arrayRemove(uid), admins: FV.arrayRemove(uid), banned: FV.arrayUnion(uid) }); toast("تم الحظر ⛔"); }
    openChannelInfo();
  } catch (err) { toast("تعذّر تنفيذ الإجراء: " + (err.code || err.message)); }
});

// مغادرة الكروب/إلغاء المتابعة، أو حذف المجتمع نهائياً (المالك)
let cinfoDeleteConfirm = false;
$("cinfo-leave-row").addEventListener("click", async () => {
  const c = S.currentChannel;
  if (!c) return;
  const isOwner = c.owner === S.uid;
  if (isOwner) {
    if (!cinfoDeleteConfirm) {
      cinfoDeleteConfirm = true;
      toast("⚠️ اضغط مرة ثانية لتأكيد الحذف النهائي لهذا المجتمع");
      setTimeout(() => cinfoDeleteConfirm = false, 5000);
      return;
    }
    try {
      await db.collection("channels").doc(c.id).delete();
      toast("تم حذف المجتمع نهائياً");
      history.back(); history.back();
    } catch (e) { toast("تعذّر الحذف: " + (e.code || e.message)); }
  } else {
    await db.collection("channels").doc(c.id).update({
      members: firebase.firestore.FieldValue.arrayRemove(S.uid),
    });
    toast("تمت المغادرة");
    history.back(); history.back();
  }
});

/* ============================================================
   أوروك v2 — نظام المكالمات (WebRTC عبر Firestore)
   ============================================================ */
/* ---- إعداد سيرفر TURN (ضروري لتشغيل المكالمات على شبكات الموبايل المقيدة) ----
   بعد ما تنصّب coturn على سيرفرك (الأوامر بالشرح المرفق) عبّي القيم هنا: */
const TURN_SERVER = {
  urls: "",        // مثال: "turn:turn.baqdev.xyz:3478"
  username: "",    // مثال: "uruk"
  credential: "",  // كلمة السر اللي حددتها بإعداد coturn
};
const RTC_CONFIG = {
  iceServers: [
    { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] },
    ...(TURN_SERVER.urls ? [TURN_SERVER] : []),
  ],
};
const CALL = { pc: null, callId: null, localStream: null, timer: null, startTs: 0, unsubDoc: null, unsubCand: null, isVideo: false, incoming: null, ringInterval: null };

/* نغمة رنين مميزة — نغمتان صاعدتان (مثل جرس هاتف كلاسيكي أنيق) بدل صوت التنبيه العادي */
function playRingTone() {
  if (!PREFS.sound) return;
  try {
    if (window.UrukRingtones && typeof UrukRingtones.play === "function") {
      return UrukRingtones.play() || 1.6;
    }
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;
    [{ freq: 740, t: 0, dur: .17 }, { freq: 880, t: .19, dur: .26 }].forEach((n) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.connect(g); g.connect(audioCtx.destination);
      o.type = "sine";
      o.frequency.setValueAtTime(n.freq, now + n.t);
      g.gain.setValueAtTime(0, now + n.t);
      g.gain.linearRampToValueAtTime(.17, now + n.t + .02);
      g.gain.exponentialRampToValueAtTime(.001, now + n.t + n.dur);
      o.start(now + n.t); o.stop(now + n.t + n.dur + .03);
    });
  } catch (e) { }
  return 1.6;
}
function startRing() {
  stopRing();
  if (!PREFS.sound) return;
  const dur = playRingTone() || 1.6;
  const gap = Math.max(1400, Math.round(dur * 1000) + 420);
  CALL.ringInterval = setInterval(() => { playRingTone(); vibrate(60); }, gap);
}
function stopRing() {
  clearInterval(CALL.ringInterval);
  CALL.ringInterval = null;
  if (window.UrukRingtones && UrukRingtones.stop) UrukRingtones.stop();
}

/* بدء مكالمة (صادر) */
// رسالة خطأ مفصّلة حسب سبب فشل الوصول للكاميرا/المايك — مشتركة بين
// بدء مكالمة والرد على مكالمة واردة
function mediaErrorMsg(e, video) {
  console.warn("getUserMedia:", e.name, e.message);
  if (e.name === "NotAllowedError" || e.name === "PermissionDeniedError") {
    return video ? "رفضت صلاحية الكاميرا/المايك — فعّلها من إعدادات المتصفح ⚙️" : "رفضت صلاحية المايك — فعّلها من إعدادات المتصفح ⚙️";
  }
  if (e.name === "NotFoundError" || e.name === "DevicesNotFoundError") {
    return video ? "ماكو كاميرا أو مايك بهذا الجهاز 📷" : "ماكو مايك بهذا الجهاز 🎤";
  }
  if (e.name === "NotReadableError" || e.name === "TrackStartError") {
    return "الكاميرا/المايك مشغولة بتطبيق أو تبويب ثاني — سكّره وحاول مرة ثانية 🔄";
  }
  return video ? "تعذّر الوصول للكاميرا والمايك 📷" : "تعذّر الوصول للمايك 🎤";
}
async function startCall(video = false) {
  if (!S.currentChat) return;
  if (CALL.pc) return toast("توجد مكالمة جارية");
  try {
    CALL.localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video });
  } catch (e) { return toast(mediaErrorMsg(e, video)); }
  CALL.isVideo = video;
  const peer = S.currentChat.peer, peerId = S.currentChat.peerId;
  // نص الحالة يعتمد على وجود الطرف الثاني فعلياً: "يرن" لو متصل الحين
  // (شافه فوراً)، "جارٍ الاتصال" لو غير متصل (يحتاج إشعار FCM يوصله أول)
  showCallUI(peer, video, peer && peer.online ? "يرن..." : "جارٍ الاتصال...");

  try {
    CALL.pc = new RTCPeerConnection(RTC_CONFIG);
    CALL.localStream.getTracks().forEach((t) => CALL.pc.addTrack(t, CALL.localStream));
    hookRemote();

    const callRef = db.collection("calls").doc();
    CALL.callId = callRef.id;
    CALL.pc.onicecandidate = (e) => {
      if (e.candidate) callRef.collection("callerCandidates").add(e.candidate.toJSON()).catch(() => {});
    };
    const offer = await CALL.pc.createOffer();
    await CALL.pc.setLocalDescription(offer);
    await callRef.set({
      from: S.uid, to: peerId, members: [S.uid, peerId],
      fromName: S.me.name, type: video ? "video" : "audio",
      status: "ringing", offer: { type: offer.type, sdp: offer.sdp },
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
    startRing();
    // إشعار فوري "مكالمة واردة" عبر FCM — يوصل حتى لو الطرف الثاني مغلق التطبيق تماماً.
    // فشل الإرسال هنا غير حرج أبداً؛ الاستماع اللحظي (onSnapshot) بالأسفل هو المسار
    // الأساسي دايماً لو الطرفين فاتحين التطبيق وقت الاتصال
    fetch(`${OTP_API_BASE}/api/send-call-push`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toUid: peerId, fromUid: S.uid, fromName: S.me.name, callId: CALL.callId, isVideo: video }),
    }).catch((e) => console.warn("call-push:", e));

    CALL.unsubDoc = callRef.onSnapshot(async (d) => {
      const c = d.data(); if (!c) return;
      if (c.answer && !CALL.pc.currentRemoteDescription) {
        stopRing();
        await CALL.pc.setRemoteDescription(new RTCSessionDescription(c.answer));
        callConnected();
      }
      if (c.status === "declined") { toast("رفض المكالمة"); endCall(false); }
      if (c.status === "ended") endCall(false);
    }, (err) => { console.error("call doc:", err); });
    CALL.unsubCand = callRef.collection("calleeCandidates").onSnapshot((snap) => {
      snap.docChanges().forEach((ch) => {
        if (ch.type === "added") CALL.pc.addIceCandidate(new RTCIceCandidate(ch.doc.data())).catch(() => {});
      });
    }, (err) => { console.error("callee cands:", err); });
  } catch (e) {
    console.error("startCall:", e);
    toast("تعذّر بدء المكالمة: " + (e.code || e.message));
    endCall(false);
  }
}
$("voice-call-btn").addEventListener("click", () => {
  try { startCall(false).catch((e) => { console.error("startCall:", e); toast("تعذّر بدء المكالمة، جرّب تحديث الصفحة"); }); }
  catch (e) { console.error("voice-call click:", e); toast("تعذّر بدء المكالمة، جرّب تحديث الصفحة"); }
});
$("video-call-btn").addEventListener("click", () => {
  try { startCall(true).catch((e) => { console.error("startCall:", e); toast("تعذّر بدء المكالمة، جرّب تحديث الصفحة"); }); }
  catch (e) { console.error("video-call click:", e); toast("تعذّر بدء المكالمة، جرّب تحديث الصفحة"); }
});

/* الاستماع للمكالمات الواردة (مقوّى — استعلام بسيط + معالجة أخطاء) */
function listenIncomingCalls() {
  if (S.unsubs.incomingCalls) S.unsubs.incomingCalls();
  // مهم: نستعلم بـ members (array-contains) لأنها نفس الحقل اللي تتحقق منه
  // قاعدة الأمان (request.auth.uid in resource.data.members) بالضبط.
  // لو استعلمنا بحقل "to" بس، Firestore يرفض القائمة كاملة بصلاحيات حتى لو
  // كل نتيجة فعلياً صحيحة، لأنه ما يقدر يثبت تطابق الاستعلام مع القاعدة إلا
  // إذا نفس الحقل. نفلتر "من المتصل الفعلي" بجافاسكربت بعد الجلب.
  S.unsubs.incomingCalls = db.collection("calls")
    .where("members", "array-contains", S.uid)
    .onSnapshot((snap) => {
      snap.docChanges().forEach(async (ch) => {
        const c = { id: ch.doc.id, ...ch.doc.data() };
        if (c.to !== S.uid) return; // هذا أنا المتصل (الصادر) — مو المطلوب هنا
        // انسحبت/انتهت المكالمة → أخفِ البانر إذا كان لنفسها
        if (c.status !== "ringing") {
          if (CALL.incoming && CALL.incoming.id === c.id && !CALL.pc) dismissIncoming();
          return;
        }
        if (ch.type !== "added") return;
        if (c.createdAt && c.createdAt.toMillis() < Date.now() - 60000) return; // قديمة
        if (CALL.pc || CALL.incoming) { // مشغول بمكالمة ثانية
          db.collection("calls").doc(c.id).update({ status: "declined" }).catch(() => {});
          return;
        }
        CALL.incoming = c;
        const u = await getUser(c.from);
        $("incoming-avatar").src = avatarOf(u);
        $("incoming-name").textContent = u.name;
        $("incoming-type").textContent = c.type === "video" ? "مكالمة فيديو واردة 📹" : "مكالمة صوتية واردة 📞";
        $("incoming-banner").classList.remove("hidden");
        vibrate([80, 60, 80]);
        startRing();
      });
    }, (err) => {
      // بدل الفشل الصامت — نبيّن السبب حتى نعرف المشكلة (صلاحيات/شبكة)
      console.error("incoming calls listener:", err);
      toast("تعذّر استقبال المكالمات: " + (err.code || err.message));
    });
}
function dismissIncoming() {
  CALL.incoming = null;
  stopRing();
  $("incoming-banner").classList.add("hidden");
}
$("incoming-decline").addEventListener("click", () => {
  if (CALL.incoming) db.collection("calls").doc(CALL.incoming.id).update({ status: "declined" }).catch(() => {});
  dismissIncoming();
});
$("incoming-accept").addEventListener("click", async () => {
  const c = CALL.incoming;
  if (!c) return;
  dismissIncoming();
  const video = c.type === "video";
  try {
    CALL.localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video });
  } catch (e) { return toast(mediaErrorMsg(e, video)); }
  CALL.isVideo = video;
  CALL.callId = c.id;
  const u = await getUser(c.from);
  showCallUI(u, video, "جارٍ الربط...");

  const callRef = db.collection("calls").doc(c.id);
  CALL.pc = new RTCPeerConnection(RTC_CONFIG);
  CALL.localStream.getTracks().forEach((t) => CALL.pc.addTrack(t, CALL.localStream));
  hookRemote();
  CALL.pc.onicecandidate = (e) => {
    if (e.candidate) callRef.collection("calleeCandidates").add(e.candidate.toJSON());
  };
  await CALL.pc.setRemoteDescription(new RTCSessionDescription(c.offer));
  const answer = await CALL.pc.createAnswer();
  await CALL.pc.setLocalDescription(answer);
  await callRef.update({ answer: { type: answer.type, sdp: answer.sdp }, status: "accepted" });
  callConnected();

  CALL.unsubDoc = callRef.onSnapshot((d) => {
    const data = d.data();
    if (data && data.status === "ended") endCall(false);
  });
  CALL.unsubCand = callRef.collection("callerCandidates").onSnapshot((snap) => {
    snap.docChanges().forEach((ch) => {
      if (ch.type === "added") CALL.pc.addIceCandidate(new RTCIceCandidate(ch.doc.data())).catch(() => {});
    });
  });
});

/* واجهة المكالمة */
function showCallUI(peer, video, stateText) {
  $("call-avatar").src = avatarOf(peer);
  $("call-name").textContent = peer.name;
  $("call-state").textContent = stateText;
  $("call-state").classList.remove("live");
  $("call-overlay").classList.remove("hidden");
  $("call-cam-col").classList.toggle("hidden", !video);
  $("call-flip-col").classList.toggle("hidden", !video);
  $("remote-video").classList.toggle("hidden", !video);
  $("local-video").classList.toggle("hidden", !video);
  $("call-avatar-ring").classList.toggle("hidden", video);
  if (video) $("local-video").srcObject = CALL.localStream;
  $("call-mute-btn").classList.remove("active");
  $("call-speaker-btn").classList.remove("active");
  $("call-screenshare-btn").classList.remove("active");
  $("call-screenshare-col").classList.toggle("hidden", !video);
}
function hookRemote() {
  CALL.pc.ontrack = (e) => {
    const stream = e.streams[0];
    if (CALL.isVideo) $("remote-video").srcObject = stream;
    else $("remote-audio").srcObject = stream;
  };
  CALL.pc.onconnectionstatechange = () => {
    if (["disconnected", "failed", "closed"].includes(CALL.pc.connectionState)) endCall(false);
  };
}
function callConnected() {
  stopRing();
  CALL.startTs = Date.now();
  $("call-state").classList.add("live");
  clearInterval(CALL.timer);
  CALL.timer = setInterval(() => {
    const s = Math.floor((Date.now() - CALL.startTs) / 1000);
    $("call-state").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }, 1000);
  vibrate(40);
}
function endCall(notify = true) {
  stopRing();
  clearInterval(CALL.timer);
  if (CALL.unsubDoc) CALL.unsubDoc();
  if (CALL.unsubCand) CALL.unsubCand();
  if (notify && CALL.callId) db.collection("calls").doc(CALL.callId).update({ status: "ended" }).catch(() => {});
  if (CALL.pc) { try { CALL.pc.close(); } catch (e) { } }
  if (CALL.localStream) CALL.localStream.getTracks().forEach((t) => t.stop());
  if (screenShareStream) { screenShareStream.getTracks().forEach((t) => t.stop()); screenShareStream = null; }
  Object.assign(CALL, { pc: null, callId: null, localStream: null, startTs: 0, isVideo: false });
  $("call-overlay").classList.add("hidden");
  $("remote-video").srcObject = null; $("local-video").srcObject = null; $("remote-audio").srcObject = null;
  loadCallLog();
}
$("call-hangup-btn").addEventListener("click", () => endCall(true));
$("call-mute-btn").addEventListener("click", () => {
  if (!CALL.localStream) return;
  const track = CALL.localStream.getAudioTracks()[0];
  track.enabled = !track.enabled;
  $("call-mute-btn").classList.toggle("active", !track.enabled);
});
$("call-cam-btn").addEventListener("click", () => {
  if (!CALL.localStream) return;
  const track = CALL.localStream.getVideoTracks()[0];
  if (!track) return;
  track.enabled = !track.enabled;
  $("call-cam-btn").classList.toggle("active", !track.enabled);
});

/* تبديل الكاميرا الأمامية/الخلفية — يستبدل مسار الفيديو المرسل مباشرة
   بدون قطع المكالمة (نفس أسلوب مشاركة الشاشة بالضبط). محصّن للأجهزة
   اللي عندها كاميرا وحدة بس (كمبيوتر مثلاً) — يرجع للمسار القديم لو فشل. */
let currentFacingMode = "user";
$("call-flip-btn").addEventListener("click", async () => {
  if (!CALL.localStream || !CALL.pc) return;
  const oldTrack = CALL.localStream.getVideoTracks()[0];
  if (!oldTrack) return;
  const btn = $("call-flip-btn"); btn.disabled = true;
  const nextFacing = currentFacingMode === "user" ? "environment" : "user";
  try {
    const newStream = await navigator.mediaDevices.getUserMedia({
      audio: false, video: { facingMode: { exact: nextFacing } },
    });
    const newTrack = newStream.getVideoTracks()[0];
    const sender = CALL.pc.getSenders().find((s) => s.track && s.track.kind === "video");
    if (sender) await sender.replaceTrack(newTrack);
    oldTrack.stop();
    CALL.localStream.removeTrack(oldTrack);
    CALL.localStream.addTrack(newTrack);
    $("local-video").srcObject = CALL.localStream;
    currentFacingMode = nextFacing;
  } catch (e) {
    // جهاز بكاميرا وحدة بس (كمبيوتر غالباً) — ما نكسر شي، بس نبلّغ
    console.warn("camera flip:", e);
    toast("جهازك عنده كاميرا وحدة بس، ما تقدر تبدّل");
  } finally { btn.disabled = false; }
});
let speakerOn = false;
$("call-speaker-btn").addEventListener("click", async () => {
  speakerOn = !speakerOn;
  $("call-speaker-btn").classList.toggle("active", speakerOn);
  const audioEl = $("remote-audio"), videoEl = $("remote-video");
  try {
    if (typeof audioEl.setSinkId === "function") {
      // "default" عادة سماعة الأذن، وأي جهاز فيه "speaker" بالاسم يكون مكبر الصوت الخارجي
      const devices = await navigator.mediaDevices.enumerateDevices();
      const speakerDevice = devices.find((d) => d.kind === "audiooutput" && /speaker|external/i.test(d.label));
      const sinkId = speakerOn && speakerDevice ? speakerDevice.deviceId : "default";
      await audioEl.setSinkId(sinkId).catch(() => {});
      if (typeof videoEl.setSinkId === "function") await videoEl.setSinkId(sinkId).catch(() => {});
    }
  } catch (e) { /* المتصفح ما يدعم تبديل مخرج الصوت — الزر يبقى كمؤشر بصري بس */ }
});

/* مشاركة الشاشة — تستبدل مسار الفيديو المرسل مباشرة بدون قطع المكالمة */
let screenShareStream = null;
$("call-screenshare-btn").addEventListener("click", async () => {
  if (!CALL.pc || !CALL.localStream) return;
  if (screenShareStream) { stopScreenShare(); return; }
  try {
    screenShareStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
    const screenTrack = screenShareStream.getVideoTracks()[0];
    const sender = CALL.pc.getSenders().find((s) => s.track && s.track.kind === "video");
    if (sender) await sender.replaceTrack(screenTrack);
    $("local-video").srcObject = screenShareStream;
    $("call-screenshare-btn").classList.add("active");
    screenTrack.onended = () => stopScreenShare(); // المستخدم أوقفها من شريط المتصفح نفسه
    toast("جارٍ مشاركة الشاشة 🖥️");
  } catch (e) { screenShareStream = null; /* المستخدم ألغى الطلب */ }
});
function stopScreenShare() {
  if (!screenShareStream) return;
  screenShareStream.getTracks().forEach((t) => t.stop());
  screenShareStream = null;
  $("call-screenshare-btn").classList.remove("active");
  const camTrack = CALL.localStream && CALL.localStream.getVideoTracks()[0];
  const sender = CALL.pc && CALL.pc.getSenders().find((s) => s.track === null || (s.track && s.track.kind === "video"));
  if (sender && camTrack) sender.replaceTrack(camTrack).catch(() => {});
  if (CALL.localStream) $("local-video").srcObject = CALL.localStream;
  toast("تم إيقاف مشاركة الشاشة");
}

/* سجل المكالمات */
async function loadCallLog() {
  try {
    const snap = await db.collection("calls")
      .where("members", "array-contains", S.uid)
      .orderBy("createdAt", "desc").limit(30).get();
    const list = $("calls-list");
    list.innerHTML = "";
    $("calls-skeleton").classList.add("hidden");
    $("calls-empty").classList.toggle("hidden", !snap.empty);
    for (const d of snap.docs) {
      const c = d.data();
      const peerId = c.from === S.uid ? c.to : c.from;
      const peer = await getUser(peerId);
      const outgoing = c.from === S.uid;
      const missed = c.status === "ringing" || c.status === "declined";
      const row = document.createElement("div");
      row.className = "call-row";
      row.innerHTML = `
        <img class="chat-avatar" src="${avatarOf(peer)}" loading="lazy" alt="">
        <div class="chat-info">
          <div class="chat-name ${(!outgoing && missed) ? "call-status-missed" : ""}">${escapeHtml(peer.name)}</div>
          <div class="chat-last">
            <span class="${missed ? "call-status-missed" : "call-status-ok"}">${outgoing ? "↗" : "↙"}</span>
            ${c.type === "video" ? "📹" : "📞"} ${fmtChatTime(c.createdAt)}
          </div>
        </div>`;
      row.addEventListener("click", () => { openChat(peerId, peer); });
      list.appendChild(row);
    }
  } catch (e) { console.warn("calls log:", e); $("calls-skeleton").classList.add("hidden"); }
}


/* ============================================================
   الخصوصية وحذف الحساب
   ============================================================ */
async function savePrivacy(patch) {
  S.me.privacy = { ...(S.me.privacy || {}), ...patch };
  await db.collection("users").doc(S.uid).update({ privacy: S.me.privacy }).catch(() => {});
  toast("تم حفظ إعداد الخصوصية ✓");
}

let deleteConfirm = false;
async function deleteAccount() {
  if (!deleteConfirm) {
    deleteConfirm = true;
    toast("⚠️ اضغط مرة ثانية لتأكيد الحذف النهائي");
    setTimeout(() => deleteConfirm = false, 5000);
    return;
  }
  try {
    setPresence(false);
    if (S.me.username) await db.collection("usernames").doc(S.me.username).delete().catch(() => {});
    await db.collection("users").doc(S.uid).delete();
    try {
      await auth.currentUser.delete();
    } catch (e) {
      // "يحتاج تسجيل دخول حديث" (requires-recent-login) كان يخلّي حساب
      // Auth يبقى موجود تقنياً (حساب شبح) — الحين نستدعي نقطة الخادم
      // (Admin SDK ما عنده هذا الشرط) كخطة احتياط تضمن الحذف الفعلي دايماً
      const idToken = await auth.currentUser.getIdToken().catch(() => null);
      if (idToken) {
        await fetch(`${OTP_API_BASE}/api/admin`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "delete_own_account", idToken }),
        }).catch((err) => console.warn("delete_own_account fallback:", err));
      }
      await auth.signOut();
    }
    toast("تم حذف الحساب");
    setTimeout(() => location.reload(), 800);
  } catch (e) { toast("تعذر الحذف، سجّل دخول من جديد وحاول"); }
}

/* ============================================================
   لوحة الإدارة الكاملة — حساب واحد فقط (بريد قاعدة البيانات)
   ============================================================ */

// عدّادات شارات لوحة الإدارة (بلاغات مفتوحة + طلبات توثيق معلّقة)
function listenAdminCounts() {
  db.collection("reports").where("status", "==", "open").onSnapshot((snap) => {
    $("admin-reports-count").textContent = `${snap.size} بلاغ مفتوح`;
  }, (e) => console.warn("admin reports count:", e));
  db.collection("users").where("verificationRequest.status", "==", "pending").onSnapshot((snap) => {
    $("admin-verify-count").textContent = `${snap.size} طلب معلّق`;
  }, (e) => console.warn("admin verify count:", e));
  db.collection("users").where("totpEnabled", "==", true).onSnapshot((snap) => {
    $("admin-totp-count").textContent = `${snap.size} حساب`;
  }, (e) => console.warn("admin totp count:", e));
}

/* ---------- تنقّل لوحة الإدارة الرئيسية ---------- */
$("admin-row-users").addEventListener("click", () => { openScreen("admin-users-screen"); $("admin-users-list").innerHTML = `<div class="search-hint-row">اكتب اسم أو معرّف للبحث</div>`; });
$("admin-row-reports").addEventListener("click", () => { openScreen("admin-reports-screen"); loadAdminReports(); });
$("admin-row-inbox").addEventListener("click", () => {
  // نرجع لقائمة محادثات حساب الإدارة نفسه (نفس الحساب عضو بكل محادثة دعم) — رد مباشر بنفس واجهة المحادثات المعتادة
  ["admin-panel-screen", "admin-users-screen", "admin-reports-screen", "admin-verify-screen",
   "admin-channels-screen", "admin-broadcast-screen", "admin-site-screen", "settings-screen"]
    .forEach((id) => $(id).classList.add("hidden"));
  $("main-screen").classList.remove("hidden");
  const chatsTab = qs('.tab[data-tab="chats"]');
  if (chatsTab) chatsTab.click();
  toast("💬 محادثاتك تشمل كل رسائل الدعم الواردة — رد مباشرة من هنا");
});
$("admin-row-verify").addEventListener("click", () => { openScreen("admin-verify-screen"); loadAdminVerifyRequests(); });
$("admin-row-totp").addEventListener("click", () => { openScreen("admin-totp-screen"); loadAdminTotpAccounts(); });
async function loadAdminTotpAccounts() {
  const list = $("admin-totp-list");
  list.innerHTML = `<div class="search-hint-row">جارٍ التحميل...</div>`;
  try {
    const snap = await db.collection("users").where("totpEnabled", "==", true).limit(100).get();
    $("admin-totp-count").textContent = snap.size + " حساب";
    if (snap.empty) { list.innerHTML = `<div class="search-hint-row">ماكو حسابات مفعّل فيها التحقق بخطوتين</div>`; return; }
    list.innerHTML = "";
    snap.forEach((doc) => {
      const u = doc.data();
      const joined = u.createdAt && u.createdAt.toDate ? u.createdAt.toDate().toLocaleDateString("ar-IQ", { year: "numeric", month: "long", day: "numeric" }) : "غير معروف";
      const sessions = Array.isArray(u.sessions) ? u.sessions : [];
      const lastSession = sessions[sessions.length - 1];
      const deviceInfo = lastSession ? `${lastSession.os || "؟"} · ${lastSession.browser || "؟"} · ${lastSession.type || "؟"}` : "ماكو جلسات مسجّلة";
      const row = document.createElement("div");
      row.className = "member-row totp-admin-row";
      row.innerHTML = `
        <img class="chat-avatar" src="${avatarOf(u)}" loading="lazy" alt="">
        <div class="chat-info">
          <div class="chat-name">${escapeHtml(u.name)} ${verifiedBadgeHtml(u)}</div>
          <div class="channel-meta">${u.username ? "@" + escapeHtml(u.username) : "بدون معرّف"} · عضو منذ ${joined}</div>
          <div class="channel-meta">آخر جهاز دخل منه: ${escapeHtml(deviceInfo)}</div>
        </div>`;
      row.addEventListener("click", () => showAdminUserSheet(u));
      list.appendChild(row);
    });
  } catch (e) { list.innerHTML = `<div class="search-hint-row">تعذّر التحميل: ${e.code || e.message}</div>`; }
}
$("admin-row-channels").addEventListener("click", () => { openScreen("admin-channels-screen"); $("admin-channels-list").innerHTML = `<div class="search-hint-row">اكتب اسم قناة أو كروب للبحث</div>`; });
$("admin-row-broadcast").addEventListener("click", () => { openScreen("admin-broadcast-screen"); updateBroadcastTargetCount(); });
$("admin-row-site").addEventListener("click", () => openAdminSiteScreen());

/* ---------- إدارة المستخدمين ---------- */
let adminUserSearchTimer;
$("admin-user-search").addEventListener("input", (e) => {
  clearTimeout(adminUserSearchTimer);
  adminUserSearchTimer = setTimeout(() => loadAdminUsers(e.target.value.trim()), 300);
});
async function loadAdminUsers(term) {
  const list = $("admin-users-list");
  if (!term) { list.innerHTML = `<div class="search-hint-row">اكتب اسم أو معرّف للبحث</div>`; return; }
  list.innerHTML = `<div class="search-hint-row">جارٍ البحث...</div>`;
  const t = term.replace(/^@/, "").toLowerCase();
  try {
    const [byName, byUser] = await Promise.all([
      db.collection("users").orderBy("nameLower").startAt(t).endAt(t + "\uf8ff").limit(20).get(),
      db.collection("users").orderBy("username").startAt(t).endAt(t + "\uf8ff").limit(20).get(),
    ]);
    const seen = new Set(); const users = [];
    [byName, byUser].forEach((snap) => snap.forEach((d) => { if (!seen.has(d.id)) { seen.add(d.id); users.push(d.data()); } }));
    list.innerHTML = "";
    if (!users.length) { list.innerHTML = `<div class="search-hint-row">ماكو نتائج</div>`; return; }
    users.forEach((u) => {
      const row = document.createElement("div");
      row.className = "member-row";
      row.innerHTML = `
        <img class="chat-avatar" src="${avatarOf(u)}" loading="lazy" alt="">
        <div class="chat-info">
          <div class="chat-name">${escapeHtml(u.name)} ${verifiedBadgeHtml(u)} ${u.banned ? '<span class="member-role-badge" style="color:var(--danger);border-color:var(--danger)">محظور</span>' : ""}</div>
          <div class="channel-meta">${u.username ? "@" + escapeHtml(u.username) : "بدون معرّف"}</div>
        </div>`;
      row.addEventListener("click", () => showAdminUserSheet(u));
      list.appendChild(row);
    });
  } catch (e) { list.innerHTML = `<div class="search-hint-row">تعذّر البحث: ${e.code || e.message}</div>`; }
}
let adminUserTarget = null;
function showAdminUserSheet(u) {
  adminUserTarget = u;
  const sheet = $("admin-user-action-sheet");
  sheet.querySelector('[data-admin-act="verify"]').classList.toggle("hidden", !!u.verified);
  sheet.querySelector('[data-admin-act="unverify"]').classList.toggle("hidden", !u.verified);
  sheet.querySelector('[data-admin-act="remove-totp"]').classList.toggle("hidden", !u.totpEnabled);
  sheet.querySelector('[data-admin-act="ban"]').classList.toggle("hidden", !!u.banned);
  sheet.querySelector('[data-admin-act="unban"]').classList.toggle("hidden", !u.banned);
  openSheet("admin-user-action-sheet");
}
$("admin-user-action-sheet").addEventListener("click", async (e) => {
  const act = e.target.dataset.adminAct;
  if (!act || !adminUserTarget) return;
  const u = adminUserTarget;
  closeAllSheets();
  const refreshCurrentList = () => {
    if ($("admin-totp-screen").classList.contains("open")) loadAdminTotpAccounts();
    else loadAdminUsers($("admin-user-search").value.trim());
  };
  try {
    if (act === "verify") await db.collection("users").doc(u.uid).update({ verified: true });
    if (act === "unverify") await db.collection("users").doc(u.uid).update({ verified: false });
    if (act === "ban") await db.collection("users").doc(u.uid).update({ banned: true });
    if (act === "unban") await db.collection("users").doc(u.uid).update({ banned: false });
    if (act === "remove-totp") {
      if (!(await customConfirm(
        `إزالة التحقق بخطوتين عن حساب "${u.name}"؟ تأكّد أولاً من هويته فعلياً (عبر محادثة الدعم مثلاً) — هذا يزيل طبقة حماية حقيقية عن حسابه.`,
        { title: "إزالة التحقق بخطوتين", danger: true, confirmText: "إزالة" }))) return;
      try {
        const idToken = await auth.currentUser.getIdToken();
        const r = await fetch(`${OTP_API_BASE}/api/totp`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "admin_remove", idToken, targetUid: u.uid }),
        });
        if (!r.ok) throw new Error("فشل الطلب");
        toast(`تمت إزالة التحقق بخطوتين عن "${u.name}" ✓`);
      } catch (e) { toast("تعذّر الإزالة: " + e.message); }
      refreshCurrentList();
      return;
    }
    if (act === "delete") {
      if (!(await customConfirm(`حذف حساب "${u.name}" نهائياً (البيانات + حساب الدخول)؟ لا يمكن التراجع — لو رجع بنفس الرقم/البريد يصير حساب جديد كلياً.`, { title: "حذف حساب", danger: true, confirmText: "حذف" }))) return;
      if (u.username) await db.collection("usernames").doc(u.username).delete().catch(() => {});
      await db.collection("users").doc(u.uid).delete();
      try {
        const idToken = await auth.currentUser.getIdToken();
        const r = await fetch(`${OTP_API_BASE}/api/admin`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "delete_user_auth", idToken, targetUid: u.uid }),
        });
        toast(r.ok ? "تم حذف الحساب نهائياً (بيانات + دخول) ✓" : "تم حذف البيانات، بس تعذّر حذف حساب الدخول");
      } catch (e) { console.warn("delete_user_auth:", e); toast("تم حذف البيانات، بس تعذّر حذف حساب الدخول"); }
      refreshCurrentList();
      return;
    }
    toast("تم التنفيذ ✓");
    refreshCurrentList();
  } catch (err) { toast("تعذّر التنفيذ: " + (err.code || err.message)); }
});

// شارة التوثيق — تُستخدم بكل مكان يظهر فيه اسم مستخدم
function verifiedBadgeHtml(u) {
  if (!u || !u.verified) return "";
  return `<span class="verified-badge" title="حساب موثّق"><svg viewBox="0 0 24 24"><path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z"/></svg></span>`;
}

/* ---------- البلاغات ---------- */
async function loadAdminReports() {
  const box = $("admin-reports-list");
  box.innerHTML = `<div class="search-hint-row">جارٍ التحميل...</div>`;
  try {
    const snap = await db.collection("reports").orderBy("createdAt", "desc").limit(50).get();
    box.innerHTML = "";
    if (snap.empty) { box.innerHTML = `<div class="search-hint-row">ماكو بلاغات حالياً 🎉</div>`; return; }
    for (const doc of snap.docs) {
      const r = { id: doc.id, ...doc.data() };
      const reporter = await getUser(r.reporterUid);
      const row = document.createElement("div");
      row.className = "setting-row";
      row.style.alignItems = "flex-start";
      row.innerHTML = `
        <span class="setting-icon ${r.status === "open" ? "ic-red" : "ic-teal"}">🚩</span>
        <div>
          <div class="setting-title">${r.targetType === "user" ? "بلاغ عن مستخدم" : "بلاغ عن مجتمع"} — ${escapeHtml(r.reason)}</div>
          <div class="setting-sub">من: ${escapeHtml(reporter.name)} · الهدف: ${escapeHtml(r.targetName || r.targetId)}</div>
          <div class="setting-sub">${r.status === "open" ? "🔴 مفتوح" : "✅ تمت المعالجة"}</div>
        </div>`;
      if (r.status === "open") {
        const btnWrap = document.createElement("div");
        btnWrap.style.cssText = "display:flex;gap:8px;padding:0 20px 14px";
        btnWrap.innerHTML = `<button class="small-btn" data-resolve="${r.id}">وسم كمُعالج</button>`;
        box.appendChild(row); box.appendChild(btnWrap);
      } else { box.appendChild(row); }
    }
    qsa("[data-resolve]", box).forEach((btn) => btn.addEventListener("click", async () => {
      await db.collection("reports").doc(btn.dataset.resolve).update({ status: "resolved" });
      toast("تم وسم البلاغ كمُعالج ✓");
      loadAdminReports();
    }));
  } catch (e) { box.innerHTML = `<div class="search-hint-row">تعذّر التحميل: ${e.code || e.message}</div>`; }
}

/* ---------- طلبات التوثيق ---------- */
async function loadAdminVerifyRequests() {
  const box = $("admin-verify-list");
  box.innerHTML = `<div class="search-hint-row">جارٍ التحميل...</div>`;
  try {
    const snap = await db.collection("users").where("verificationRequest.status", "==", "pending").limit(30).get();
    box.innerHTML = "";
    if (snap.empty) { box.innerHTML = `<div class="search-hint-row">ماكو طلبات معلّقة</div>`; return; }
    snap.forEach((doc) => {
      const u = doc.data();
      const req = u.verificationRequest || {};
      const row = document.createElement("div");
      row.className = "pending-row";
      row.style.height = "auto";
      row.innerHTML = `
        <img class="chat-avatar" src="${req.photoData || avatarOf(u)}" style="width:60px;height:60px;border-radius:16px" alt="">
        <div class="chat-info">
          <div class="chat-name">${escapeHtml(u.name)}</div>
          <div class="channel-meta">الاسم المُرسَل: ${escapeHtml(req.fullName || "—")}</div>
        </div>
        <div class="pending-actions">
          <button class="pending-approve" data-approve="${u.uid}">✓</button>
          <button class="pending-decline" data-decline="${u.uid}">✕</button>
        </div>`;
      box.appendChild(row);
    });
    qsa("[data-approve]", box).forEach((btn) => btn.addEventListener("click", async () => {
      await db.collection("users").doc(btn.dataset.approve).update({
        verified: true, "verificationRequest.status": "approved",
      });
      toast("تمت الموافقة على التوثيق ✓");
      loadAdminVerifyRequests();
    }));
    qsa("[data-decline]", box).forEach((btn) => btn.addEventListener("click", async () => {
      await db.collection("users").doc(btn.dataset.decline).update({ "verificationRequest.status": "rejected" });
      toast("تم رفض الطلب");
      loadAdminVerifyRequests();
    }));
  } catch (e) { box.innerHTML = `<div class="search-hint-row">تعذّر التحميل: ${e.code || e.message}</div>`; }
}

/* ---------- إدارة القنوات (إدمن الموقع) ---------- */
let adminChSearchTimer;
$("admin-channel-search").addEventListener("input", (e) => {
  clearTimeout(adminChSearchTimer);
  adminChSearchTimer = setTimeout(() => loadAdminChannels(e.target.value.trim()), 300);
});
async function loadAdminChannels(term) {
  const list = $("admin-channels-list");
  if (!term) { list.innerHTML = `<div class="search-hint-row">اكتب اسم قناة أو كروب للبحث</div>`; return; }
  list.innerHTML = `<div class="search-hint-row">جارٍ البحث...</div>`;
  try {
    const t = term.toLowerCase();
    const snap = await db.collection("channels").orderBy("nameLower").startAt(t).endAt(t + "\uf8ff").limit(30).get();
    list.innerHTML = "";
    if (snap.empty) { list.innerHTML = `<div class="search-hint-row">ماكو نتائج</div>`; return; }
    snap.forEach((doc) => {
      const c = { id: doc.id, ...doc.data() };
      const row = channelRow(c);
      if (c.siteBanned) row.querySelector(".chat-name").insertAdjacentHTML("beforeend", ' <span class="member-role-badge" style="color:var(--danger);border-color:var(--danger)">محظورة</span>');
      row.onclick = () => showAdminChannelSheet(c);
      list.appendChild(row);
    });
  } catch (e) { list.innerHTML = `<div class="search-hint-row">تعذّر البحث: ${e.code || e.message}</div>`; }
}
let adminChannelTarget = null;
function showAdminChannelSheet(c) {
  adminChannelTarget = c;
  const sheet = $("admin-channel-action-sheet");
  sheet.querySelector('[data-admin-ch-act="ban"]').classList.toggle("hidden", !!c.siteBanned);
  sheet.querySelector('[data-admin-ch-act="unban"]').classList.toggle("hidden", !c.siteBanned);
  openSheet("admin-channel-action-sheet");
}
$("admin-channel-action-sheet").addEventListener("click", async (e) => {
  const act = e.target.dataset.adminChAct;
  if (!act || !adminChannelTarget) return;
  const c = adminChannelTarget;
  closeAllSheets();
  try {
    if (act === "ban") await db.collection("channels").doc(c.id).update({ siteBanned: true });
    if (act === "unban") await db.collection("channels").doc(c.id).update({ siteBanned: false });
    if (act === "delete") {
      if (!(await customConfirm(`حذف "${c.name}" نهائياً؟`, { title: "حذف القناة", danger: true, confirmText: "حذف" }))) return;
      await db.collection("channels").doc(c.id).delete();
    }
    toast("تم التنفيذ ✓");
    loadAdminChannels($("admin-channel-search").value.trim());
  } catch (err) { toast("تعذّر التنفيذ: " + (err.code || err.message)); }
});

/* ---------- إذاعة رسالة للجميع أو لمستخدم محدد (من حساب الدعم الموثّق) ---------- */
let broadcastMode = "all";
let broadcastSelectedUser = null;
qsa("#broadcast-target-seg .seg-btn").forEach((b) => b.addEventListener("click", () => {
  qsa("#broadcast-target-seg .seg-btn").forEach((x) => x.classList.remove("active"));
  b.classList.add("active");
  broadcastMode = b.dataset.target;
  $("broadcast-user-field").classList.toggle("hidden", broadcastMode !== "one");
  $("broadcast-send-btn").textContent = broadcastMode === "one" ? "إرسال للمستخدم" : "إرسال للجميع";
  if (broadcastMode === "all") updateBroadcastTargetCount();
  else $("broadcast-target-count").textContent = broadcastSelectedUser ? `سترسل لـ ${broadcastSelectedUser.name}` : "";
}));
let broadcastUserSearchTimer;
$("broadcast-user-search").addEventListener("input", (e) => {
  clearTimeout(broadcastUserSearchTimer);
  const term = e.target.value.trim();
  broadcastUserSearchTimer = setTimeout(async () => {
    const box = $("broadcast-user-results");
    if (!term) { box.innerHTML = ""; return; }
    const t = term.replace(/^@/, "").toLowerCase();
    try {
      const snap = await db.collection("users").orderBy("nameLower").startAt(t).endAt(t + "\uf8ff").limit(10).get();
      box.innerHTML = "";
      snap.forEach((doc) => {
        const u = doc.data();
        const row = document.createElement("div");
        row.className = "chat-row";
        row.innerHTML = `<img class="chat-avatar" src="${avatarOf(u)}" alt=""><div class="chat-info"><div class="chat-name">${escapeHtml(u.name)}</div></div>`;
        row.addEventListener("click", () => {
          broadcastSelectedUser = u;
          $("broadcast-selected-user").textContent = `✓ محدد: ${u.name}`;
          $("broadcast-target-count").textContent = `سترسل لـ ${u.name}`;
          box.innerHTML = ""; $("broadcast-user-search").value = "";
        });
        box.appendChild(row);
      });
    } catch (e) { }
  }, 300);
});
async function updateBroadcastTargetCount() {
  if (broadcastMode !== "all") return;
  try {
    const snap = await db.collection("users").get();
    $("broadcast-target-count").textContent = `سترسل لِـ ${snap.size} مستخدم`;
  } catch (e) { $("broadcast-target-count").textContent = ""; }
}
$("broadcast-send-btn").addEventListener("click", async () => {
  const text = $("broadcast-text").value.trim();
  if (!text) return toast("اكتب نص الرسالة");
  if (broadcastMode === "one" && !broadcastSelectedUser) return toast("اختر مستخدم أولاً");
  if (!(await customConfirm(broadcastMode === "one" ? `إرسال هذه الرسالة لـ ${broadcastSelectedUser.name}؟` : "إرسال هذه الرسالة لكل المستخدمين؟", { title: "إرسال البث" }))) return;
  $("broadcast-send-btn").disabled = true;
  toast("جارٍ الإرسال...");
  try {
    const targets = broadcastMode === "one" ? [broadcastSelectedUser.uid] : (await db.collection("users").get()).docs.map((d) => d.id);
    let sent = 0;
    for (const uid of targets) {
      if (uid === S.uid) continue;
      try {
        const chatId = chatIdOf(S.uid, uid);
        await db.collection("chats").doc(chatId).set({
          members: [S.uid, uid],
          lastMessage: { text, senderId: S.uid },
          lastTime: firebase.firestore.FieldValue.serverTimestamp(),
          unread: { [uid]: firebase.firestore.FieldValue.increment(1) },
        }, { merge: true });
        await db.collection("chats").doc(chatId).collection("messages").add({
          text, senderId: S.uid, type: "text",
          time: firebase.firestore.FieldValue.serverTimestamp(), status: "sent",
        });
        sent++;
      } catch (e) { console.warn("broadcast to", uid, e); }
    }
    toast(`تم الإرسال لـ ${sent} ${broadcastMode === "one" ? "مستخدم" : "مستخدمين"} ✓`);
    $("broadcast-text").value = "";
    if (broadcastMode === "one") { broadcastSelectedUser = null; $("broadcast-selected-user").textContent = ""; }
  } catch (e) { toast("تعذّر الإرسال: " + (e.code || e.message)); }
  $("broadcast-send-btn").disabled = false;
});

/* ---------- إعدادات الموقع (صيانة + ألوان) ---------- */
async function openAdminSiteScreen() {
  try {
    const snap = await db.collection("siteConfig").doc("main").get();
    const cfg = snap.exists ? snap.data() : {};
    $("maintenance-toggle").checked = !!cfg.maintenanceMode;
    $("maintenance-msg").value = cfg.maintenanceMessage || "";
    $("theme-accent").value = (cfg.theme && cfg.theme.accent) || "#2E6BFF";
    $("theme-accent2").value = (cfg.theme && cfg.theme.accent2) || "#1B4FD6";
    $("welcome-msg-input").value = cfg.welcomeMessage || "مرحباً فيك بأوروك 👋 إذا عندك أي استفسار أو مشكلة، تواصل معنا هنا مباشرة وبنرد عليك بأقرب وقت.";
  } catch (e) { }
  openScreen("admin-site-screen");
}
$("site-settings-save").addEventListener("click", async () => {
  try {
    await db.collection("siteConfig").doc("main").set({
      maintenanceMode: $("maintenance-toggle").checked,
      maintenanceMessage: $("maintenance-msg").value.trim() || "نعمل على تحسين التطبيق، نرجع بأسرع وقت 🛠️",
      theme: { accent: $("theme-accent").value, accent2: $("theme-accent2").value },
      welcomeMessage: $("welcome-msg-input").value.trim() || "مرحباً فيك بأوروك 👋",
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    document.documentElement.style.setProperty("--accent", $("theme-accent").value);
    document.documentElement.style.setProperty("--accent-b", $("theme-accent").value);
    document.documentElement.style.setProperty("--accent-2", $("theme-accent2").value);
    toast("تم حفظ إعدادات الموقع ✓ (تنعكس على الجميع فوراً)");
  } catch (e) { toast("تعذّر الحفظ: " + (e.code || e.message)); }
});
$("theme-reset-btn").addEventListener("click", () => {
  $("theme-accent").value = "#2E6BFF"; $("theme-accent2").value = "#1B4FD6";
});

/* ============================================================
   البلاغات وطلب التوثيق — من طرف المستخدم العادي
   ============================================================ */
let reportTarget = null; // {type:'user'|'channel', id, name}
$("pp-report-row").addEventListener("click", () => {
  if (!ppTarget) return;
  reportTarget = { type: "user", id: ppTarget, name: "" };
  openSheet("report-reason-sheet");
});
$("cinfo-report-row").addEventListener("click", () => {
  const c = S.currentChannel;
  if (!c) return;
  reportTarget = { type: "channel", id: c.id, name: c.name };
  openSheet("report-reason-sheet");
});
$("report-reason-sheet").addEventListener("click", async (e) => {
  const reason = e.target.dataset.reason;
  if (!reason || !reportTarget) return;
  closeAllSheets();
  try {
    let targetName = reportTarget.name;
    if (!targetName && reportTarget.type === "user") targetName = (await getUser(reportTarget.id)).name;
    await db.collection("reports").add({
      reporterUid: S.uid, targetType: reportTarget.type, targetId: reportTarget.id,
      targetName, reason, status: "open",
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
    toast("تم إرسال البلاغ، شكراً لمساعدتك 🙏");
  } catch (e) { toast("تعذّر إرسال البلاغ: " + (e.code || e.message)); }
  reportTarget = null;
});

/* طلب توثيق الحساب */
function refreshVerifyRowState() {
  if (!S.me) return;
  const req = S.me.verificationRequest;
  if (S.me.verified) {
    $("verify-account-title").textContent = "حسابك موثّق ✓";
    $("verify-account-sub").textContent = "شكراً لثقتك بنا";
  } else if (req && req.status === "pending") {
    $("verify-account-title").textContent = "طلب التوثيق قيد المراجعة";
    $("verify-account-sub").textContent = "بننتظر رد فريق الدعم";
  } else {
    $("verify-account-title").textContent = "طلب توثيق الحساب";
    $("verify-account-sub").textContent = "احصل على شارة ✓ زرقاء";
  }
}
$("verify-account-row").addEventListener("click", () => openRequestVerifyScreen());
let verifyPhotoFile = null;
function openRequestVerifyScreen() {
  const me = S.me || {};
  const req = me.verificationRequest;
  const pending = !!(req && req.status === "pending");
  const verified = !!me.verified;
  // نضمن دائماً ظهور جسم واحد على الأقل (الافتراضي: النموذج)
  if (verified) {
    $("verify-form-body").classList.add("hidden");
    $("verify-pending-body").classList.remove("hidden");
    $("verify-pending-body").querySelector("p").textContent = "حسابك موثّق فعلاً ✓";
  } else if (pending) {
    $("verify-form-body").classList.add("hidden");
    $("verify-pending-body").classList.remove("hidden");
    $("verify-pending-body").querySelector("p").textContent = "طلبك قيد المراجعة من فريق الدعم، بيوصلك إشعار بعد الموافقة.";
  } else {
    $("verify-form-body").classList.remove("hidden");
    $("verify-pending-body").classList.add("hidden");
  }
  $("verify-photo-preview").src = avatarOf(me);
  $("verify-fullname").value = "";
  openScreen("request-verify-screen");
}
$("verify-photo-btn").addEventListener("click", () => $("verify-photo-input").click());
$("verify-photo-input").addEventListener("change", (e) => {
  const f = e.target.files[0]; if (!f) return;
  verifyPhotoFile = f;
  $("verify-photo-preview").src = URL.createObjectURL(f);
});
$("verify-submit-btn").addEventListener("click", async () => {
  const fullname = $("verify-fullname").value.trim();
  if (!fullname) return toast("اكتب اسمك الكامل");
  if (!verifyPhotoFile) return toast("ارفع صورة واضحة");
  $("verify-submit-btn").disabled = true;
  toast("جارٍ إرسال الطلب...");
  try {
    const blob = await compressToFit(verifyPhotoFile, 500, .7);
    const photoData = await blobToDataUrl(blob);
    await db.collection("users").doc(S.uid).update({
      verificationRequest: { status: "pending", photoData, fullName: fullname, submittedAt: firebase.firestore.FieldValue.serverTimestamp() },
    });
    S.me.verificationRequest = { status: "pending" };
    toast("تم إرسال طلبك، بننتظر مراجعة فريق الدعم 🙏");
    refreshVerifyRowState();
    history.back();
  } catch (e) { toast("تعذّر الإرسال: " + (e.code || e.message)); }
  $("verify-submit-btn").disabled = false;
});

/* ============================================================
   الإشعار المنبثق من الإدارة (siteConfig/popup)
   يُعرض مرة واحدة لكل مستخدم أثناء فترة تفعيله. يديره الأدمن من admin.html
   ============================================================ */
async function maybeShowPopup() {
  try {
    const d = await db.collection("siteConfig").doc("popup").get();
    if (!d.exists) return;
    const p = d.data();
    if (!p.active) return;

    const now = Date.now();
    if (p.startAt && now < p.startAt) return;   // لم يبدأ بعد
    if (p.endAt && now > p.endAt) return;        // انتهى

    // نعرضه مرة واحدة فقط لكل إصدار (version) لكل جهاز
    const seenKey = "uruk-popup-seen";
    let seen = "";
    try { seen = localStorage.getItem(seenKey) || ""; } catch (_) {}
    if (p.version && String(p.version) === seen) return;

    renderPopup(p, () => { try { localStorage.setItem(seenKey, String(p.version || now)); } catch (_) {} });
  } catch (e) { console.warn("popup:", e); }
}

function renderPopup(p, onClose) {
  // حقن أنماط المنبثق مرة واحدة
  if (!document.getElementById("uruk-popup-style")) {
    const st = document.createElement("style");
    st.id = "uruk-popup-style";
    st.textContent = `
      .uruk-popup-overlay{position:fixed;inset:0;background:rgba(0,0,0,.55);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;animation:urukFade .2s ease}
      .uruk-popup-box{background:var(--bg-2,#17212b);color:var(--text,#e9eef3);border:1px solid rgba(255,255,255,.1);border-radius:20px;max-width:340px;width:100%;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.4);animation:urukPop .25s ease}
      .uruk-popup-box img{width:100%;display:block;max-height:200px;object-fit:cover}
      .uruk-popup-body{padding:20px;text-align:center}
      .uruk-popup-body h3{margin:0 0 8px;font-size:18px}
      .uruk-popup-body p{margin:0 0 16px;color:var(--text-2,#8fa4b8);font-size:14px;line-height:1.7}
      .uruk-popup-btns{display:flex;flex-direction:column;gap:9px}
      .uruk-popup-btns a,.uruk-popup-btns button{display:block;width:100%;padding:12px;border-radius:12px;border:0;font-size:14.5px;font-weight:600;cursor:pointer;font-family:inherit;text-decoration:none;text-align:center}
      .uruk-popup-primary{background:linear-gradient(135deg,var(--accent,#2E6BFF),var(--accent-2,#1B4FD6));color:#fff}
      .uruk-popup-ghost{background:transparent;color:var(--text-2,#8fa4b8);border:1px solid rgba(255,255,255,.12)!important}
      @keyframes urukFade{from{opacity:0}to{opacity:1}}
      @keyframes urukPop{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}`;
    document.head.appendChild(st);
  }

  const overlay = document.createElement("div");
  overlay.className = "uruk-popup-overlay";
  const safe = (s) => String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const hasBtn = p.btnLabel && p.btnUrl;
  overlay.innerHTML = `
    <div class="uruk-popup-box">
      ${p.image ? `<img src="${safe(p.image)}" alt="" onerror="this.style.display='none'">` : ""}
      <div class="uruk-popup-body">
        ${p.title ? `<h3>${safe(p.title)}</h3>` : ""}
        ${p.body ? `<p>${safe(p.body)}</p>` : ""}
        <div class="uruk-popup-btns">
          ${hasBtn ? `<a class="uruk-popup-primary" href="${safe(p.btnUrl)}" target="_blank" rel="noopener">${safe(p.btnLabel)}</a>` : ""}
          <button class="uruk-popup-ghost" id="uruk-popup-close">${hasBtn ? "إغلاق" : "حسناً"}</button>
        </div>
      </div>
    </div>`;

  const close = () => { overlay.remove(); if (onClose) onClose(); };
  overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
  document.body.appendChild(overlay);
  const btn = overlay.querySelector("#uruk-popup-close");
  if (btn) btn.addEventListener("click", close);
  const link = overlay.querySelector(".uruk-popup-primary");
  if (link) link.addEventListener("click", () => setTimeout(close, 100));
}
