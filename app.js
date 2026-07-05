/* ============================================================
   صدى — منطق التطبيق الكامل
   ============================================================ */

"use strict";

/* ===================== الحالة العامة ===================== */
const S = {
  me: null,            // بيانات المستخدم الحالي من Firestore
  uid: null,
  chats: [],           // قائمة المحادثات
  usersCache: {},      // كاش بيانات المستخدمين {uid: userDoc}
  currentChat: null,   // {chatId, peer}
  unsubs: { chats: null, messages: null, peer: null, typing: null, status: null },
  replyTo: null,       // الرسالة الجاري الرد عليها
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

const STATUS_COLORS = ["#1b2b34", "#7c4dff", "#00897b", "#c2185b", "#5d4037", "#455a64", "#e65100"];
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
function avatarOf(u) { return (u && u.photo) ? u.photo : defaultAvatar(u && u.name); }

// تفضيلات الإشعارات (صوت/اهتزاز/معاينة)
const PREFS = JSON.parse(localStorage.getItem("uruk-prefs") || '{"sound":true,"vibrate":true,"preview":true}');
function savePrefs() { localStorage.setItem("uruk-prefs", JSON.stringify(PREFS)); }

// اهتزاز خفيف (حسب التفضيلات)
function vibrate(ms = 20) { if (PREFS.vibrate && navigator.vibrate) navigator.vibrate(ms); }

// Toast
let toastTimer;
function toast(msg) {
  const t = $("toast");
  t.textContent = msg; t.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add("hidden"), 2400);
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

// تحويل ملف إلى Data URL (base64) — نخزنه مباشرة بـ Firestore بدون Storage
// السبب: خطة Spark المجانية ما تدعم Storage بالمشاريع الجديدة
const MAX_MEDIA_BYTES = 650 * 1024; // حد أمان (وثيقة Firestore أقصاها 1MB)
function blobToDataUrl(blob) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = () => rej(new Error("read failed"));
    r.readAsDataURL(blob);
  });
}
async function uploadTo(path, blob) {
  if (blob.size > MAX_MEDIA_BYTES) throw new Error("size");
  return await blobToDataUrl(blob);
}
// ضغط تكراري حتى ينزل الحجم تحت الحد المسموح
async function compressToFit(file, startW = 900, startQ = .65) {
  let w = startW, q = startQ, blob = await compressImage(file, w, q);
  while (blob.size > MAX_MEDIA_BYTES && q > .25) {
    q -= .12; w = Math.max(480, w - 150);
    blob = await compressImage(file, w, q);
  }
  return blob;
}

// جلب بيانات مستخدم مع كاش
async function getUser(uid) {
  if (S.usersCache[uid]) return S.usersCache[uid];
  const doc = await db.collection("users").doc(uid).get();
  const u = doc.exists ? doc.data() : { name: "مستخدم", photo: "" };
  S.usersCache[uid] = u;
  return u;
}

function escapeHtml(s) {
  return (s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ===================== التنقل بين الشاشات ===================== */
function openScreen(id) {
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
function applyTheme() {
  const mode = localStorage.getItem("sada-theme") || "auto";
  const sysDark = matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = mode === "dark" || (mode === "auto" && sysDark);
  document.body.classList.toggle("dark", dark);
  $("theme-color-meta").content = dark ? "#0A0D14" : "#FFFFFF";
  $("dark-mode-select").value = mode;
}
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);
$("dark-mode-select").addEventListener("change", (e) => {
  localStorage.setItem("sada-theme", e.target.value); applyTheme();
});
function applyFontSize() {
  const fs = localStorage.getItem("sada-font") || "16";
  document.documentElement.style.setProperty("--msg-font", fs + "px");
  $("font-size-select").value = fs;
}
$("font-size-select").addEventListener("change", (e) => {
  localStorage.setItem("sada-font", e.target.value); applyFontSize();
});
applyTheme(); applyFontSize();

/* ===================== المصادقة ===================== */
$("google-login-btn").addEventListener("click", async () => {
  try {
    const provider = new firebase.auth.GoogleAuthProvider();
    await auth.signInWithPopup(provider);
  } catch (e) {
    // بعض متصفحات الموبايل تمنع popup — نستخدم redirect
    if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment") {
      auth.signInWithRedirect(new firebase.auth.GoogleAuthProvider());
    } else if (e.code !== "auth/popup-closed-by-user") {
      toast("فشل تسجيل الدخول: " + (e.message || ""));
    }
  }
});

auth.onAuthStateChanged(async (user) => {
  hideSplashSoon();
  if (!user) {
    showOnly("login-screen");
    return;
  }
  S.uid = user.uid;
  try {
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
      enterApp();
    }
  } catch (e) {
    toast("خطأ بالاتصال بقاعدة البيانات: " + (e.code || e.message));
    console.error(e);
  }
});

function showOnly(id) {
  ["login-screen", "setup-screen", "main-screen"].forEach((s) => $(s).classList.toggle("hidden", s !== id));
}
function hideSplashSoon() {
  setTimeout(() => $("splash").classList.add("fade"), 600);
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
      photo = await uploadTo(`avatars/${S.uid}.jpg`, blob);
    }
    const data = {
      uid: S.uid, name, nameLower: name.toLowerCase(), username,
      photo, about: $("setup-about").value.trim() || "متاح",
      lastSeen: firebase.firestore.FieldValue.serverTimestamp(),
      online: true, blocked: [], muted: [], fcmToken: "",
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    };
    await db.collection("users").doc(S.uid).set(data);
    S.me = data;
    enterApp();
  } catch (e) { toast("حدث خطأ، حاول مرة أخرى"); }
  $("setup-save").disabled = false;
});

/* ===================== دخول التطبيق ===================== */
function enterApp() {
  showOnly("main-screen");
  $("my-status-avatar").src = avatarOf(S.me);
  startPresence();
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

/* ===================== قائمة المحادثات (Realtime) ===================== */
function listenChats() {
  if (S.unsubs.chats) S.unsubs.chats();
  S.unsubs.chats = db.collection("chats")
    .where("members", "array-contains", S.uid)
    .orderBy("lastTime", "desc")
    .onSnapshot(async (snap) => {
      $("chats-skeleton").classList.add("hidden");
      S.chats = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      // صوت استلام عند رسالة جديدة واردة
      snap.docChanges().forEach((ch) => {
        if (ch.type === "modified") {
          const c = ch.doc.data();
          if (c.lastMessage && c.lastMessage.senderId !== S.uid &&
              (!S.currentChat || S.currentChat.chatId !== ch.doc.id)) {
            if (!(S.me.muted || []).includes(ch.doc.id)) { playTone("recv"); notifyInApp(c); }
          }
        }
      });
      await renderChatList();
    }, (e) => console.error("chats:", e));
}

async function renderChatList(filter = "") {
  const list = $("chat-list");
  const rows = [];
  // المثبتة أولاً ثم حسب آخر رسالة، والمؤرشفة مخفية إلا عند الطلب
  const pinned = S.me.pinned || [];
  const archived = S.me.archived || [];
  const archCount = S.chats.filter((c) => archived.includes(c.id)).length;
  const sorted = [...S.chats].sort((a, b) => {
    const pa = pinned.includes(a.id) ? 1 : 0, pb = pinned.includes(b.id) ? 1 : 0;
    return pb - pa;
  });
  for (const c of sorted) {
    if (archived.includes(c.id) && !S.showArchived) continue;
    const peerId = c.members.find((m) => m !== S.uid);
    const peer = await getUser(peerId);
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
        <img class="chat-avatar" src="${avatarOf(peer)}" loading="lazy" alt="">
        <div class="chat-info">
          <div class="chat-top">
            <div class="chat-name">${escapeHtml(peer.name)}</div>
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
  renderChatList();
});

/* بحث في المحادثات من الهيدر */
$("header-search-btn").addEventListener("click", () => {
  $("main-search-bar").classList.remove("hidden");
  $("main-search-input").focus();
});
$("main-search-close").addEventListener("click", () => {
  $("main-search-bar").classList.add("hidden");
  $("main-search-input").value = "";
  renderChatList();
});
$("main-search-input").addEventListener("input", (e) => renderChatList(e.target.value.trim()));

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
  if (act === "settings") openScreen("settings-screen");
  if (act === "logout") logout();
});
function logout() {
  setPresence(false);
  auth.signOut().then(() => location.reload());
}

/* ===================== محادثة جديدة (بحث المستخدمين) ===================== */
$("fab").addEventListener("click", () => {
  const tab = qs(".tab.active").dataset.tab;
  if (tab === "channels") { openScreen("channel-create-screen"); }
  else if (tab === "status") { openStatusCompose(); }
  else { openScreen("newchat-screen"); loadUsers(); }
});
$("header-cam-btn").addEventListener("click", () => toast("افتح محادثة لإرسال صورة 📷"));

async function loadUsers(term = "") {
  const list = $("users-list");
  list.innerHTML = "";
  let q = db.collection("users").orderBy("nameLower").limit(30);
  if (term.startsWith("@")) {
    // بحث بالمعرف
    const t = term.slice(1).toLowerCase();
    q = db.collection("users").orderBy("username").startAt(t).endAt(t + "\uf8ff").limit(30);
  } else if (term) {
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
  $("users-count").textContent = count ? `${count} مستخدم` : "لا نتائج";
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
  S.replyTo = null; S.oldestDoc = null;
  hideReplyBar();

  $("chat-peer-name").textContent = peer.name;
  $("chat-peer-avatar").src = avatarOf(peer);
  $("chat-peer-status").textContent = "";
  $("messages").innerHTML = "";
  $("typing-indicator").classList.add("hidden");
  $("emoji-panel").classList.add("hidden");
  openScreen("chat-screen");

  // متابعة حالة الطرف الآخر (متصل / آخر ظهور / يكتب)
  if (S.unsubs.peer) S.unsubs.peer();
  S.unsubs.peer = db.collection("users").doc(peerId).onSnapshot((d) => {
    const u = d.data(); if (!u) return;
    S.usersCache[peerId] = u;
    S.currentChat.peer = u;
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
  older.forEach((m) => {
    if (m.time && dayKey(m.time) !== lastDay) { lastDay = dayKey(m.time); frag.appendChild(dateDivider(m.time)); }
    frag.appendChild(buildMsgEl(m));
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
  let lastDay = null, lastSender = null;
  msgs.forEach((m) => {
    if (m.time && dayKey(m.time) !== lastDay) {
      lastDay = dayKey(m.time); lastSender = null;
      box.appendChild(dateDivider(m.time));
    }
    const el = buildMsgEl(m, m.senderId !== lastSender);
    lastSender = m.senderId;
    box.appendChild(el);
  });
}

// بناء عنصر رسالة واحدة
function buildMsgEl(m, tail = true) {
  const mine = m.senderId === S.uid;
  const el = document.createElement("div");
  el.className = `msg ${mine ? "me" : "other"} ${tail ? "tail" : ""}`;
  el.dataset.id = m.id;

  // محذوفة لدي؟ لا تُعرض
  if ((m.deletedFor || []).includes(S.uid)) { el.style.display = "none"; return el; }

  let body = "";

  // الرد المقتبس
  if (m.replyTo && m.type !== "deleted") {
    body += `<div class="msg-reply"><b>${escapeHtml(m.replyTo.name)}</b><span>${escapeHtml(m.replyTo.preview)}</span></div>`;
  }

  if (m.type === "deleted") {
    body += `<span class="deleted-text">🚫 تم حذف هذه الرسالة</span>`;
    el.classList.add("deleted");
  } else if (m.type === "image") {
    body += `<img class="msg-img" src="${m.mediaUrl}" loading="lazy" alt="">`;
    if (m.text) body += `<div class="msg-caption msg-text">${escapeHtml(m.text)}</div>`;
  } else if (m.type === "audio") {
    body += `
      <div class="msg-audio" data-src="${m.mediaUrl}">
        <button class="audio-play">▶</button>
        <div class="audio-bar"><div class="audio-fill"></div></div>
        <span class="audio-time">${m.duration || "0:00"}</span>
      </div>`;
  } else if (m.type === "file") {
    body += `
      <div class="msg-file">
        <span class="file-icon">📄</span>
        <div><div class="file-name">${escapeHtml(m.fileName || "ملف")}</div>
        <a href="${m.mediaUrl}" target="_blank" rel="noopener">تنزيل</a></div>
      </div>`;
  } else {
    body += `<span class="msg-text">${escapeHtml(m.text)}</span>`;
  }

  // الوقت وعلامات القراءة داخل الفقاعة
  let ticks = "";
  if (mine && m.type !== "deleted") {
    const cls = m.status === "read" ? "ticks read" : "ticks";
    ticks = `<span class="${cls}">${m.status === "sent" ? "✓" : "✓✓"}</span>`;
  }
  body += `<span class="msg-meta">${fmtTime(m.time)} ${ticks}</span>`;

  el.innerHTML = body;
  attachMsgGestures(el, m);
  const img = qs(".msg-img", el);
  if (img) img.addEventListener("click", async () => {
    $("media-viewer-img").src = m.mediaUrl; // المصغّر يظهر فوراً
    $("media-viewer").classList.remove("hidden");
    if (m.mediaRef) {
      try {
        const d = await db.collection("media").doc(m.mediaRef).get();
        if (d.exists) $("media-viewer-img").src = d.data().data;
      } catch (e) { }
    }
  });
  const audio = qs(".msg-audio", el);
  if (audio) setupAudioMsg(audio);
  return el;
}

$("media-viewer-close").addEventListener("click", () => $("media-viewer").classList.add("hidden"));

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
    }
  });
  if (dirty) {
    batch.commit().catch(() => {});
    clearUnread(chatId);
    // تحديث حالة آخر رسالة في المحادثة (للعلامات الملونة بالقائمة)
    db.collection("chats").doc(chatId).update({ "lastMessage.status": newStatus }).catch(() => {});
  }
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
  openSheet("msg-sheet");
}

$("msg-sheet").addEventListener("click", async (e) => {
  const act = e.target.dataset.msgAct;
  if (!act || !S.selectedMsg) return;
  const m = S.selectedMsg;
  closeAllSheets();
  qsa(".msg.selected").forEach((x) => x.classList.remove("selected"));
  const msgRef = db.collection("chats").doc(S.currentChat.chatId).collection("messages").doc(m.id);

  if (act === "reply") setReply(m);
  if (act === "copy") {
    try { await navigator.clipboard.writeText(m.text || m.mediaUrl || ""); toast("تم النسخ 📋"); }
    catch { toast("تعذر النسخ"); }
  }
  if (act === "forward") { S.forwardMsg = m; openForward(); }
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
  return m.type === "image" ? "📷 صورة" : m.type === "audio" ? "🎤 رسالة صوتية" : m.type === "file" ? "📄 ملف" : (m.text || "");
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
$("reply-cancel").addEventListener("click", hideReplyBar);

/* ===================== إعادة التوجيه ===================== */
async function openForward() {
  openScreen("forward-screen");
  const list = $("forward-list");
  list.innerHTML = "";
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
        fileName: m.fileName || "", duration: m.duration || "", mediaRef: m.mediaRef || "",
      });
      history.back();
      toast("تمت إعادة التوجيه ↪️");
    });
    list.appendChild(row);
  }
}

/* ===================== الإرسال ===================== */
async function sendMessage({ chatId, peerId, type, text = "", mediaUrl = "", fileName = "", duration = "", mediaRef = "" }) {
  // التحقق من الحظر
  const peer = await getUser(peerId);
  if ((S.me.blocked || []).includes(peerId)) return toast("قمت بحظر هذا المستخدم — ألغِ الحظر أولاً");
  if ((peer.blocked || []).includes(S.uid)) return toast("لا يمكن إرسال الرسالة");

  const msg = {
    senderId: S.uid, type, text, mediaUrl, fileName, duration, mediaRef,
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
  msgInput.value = "";
  $("send-icon").classList.add("hidden"); $("mic-icon").classList.remove("hidden");
  setTyping(false);
  await sendMessage({ chatId: S.currentChat.chatId, peerId: S.currentChat.peerId, type: "text", text });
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
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    vibrate(40);
    S.recChunks = []; S.recCancelled = false;
    S.recorder = new MediaRecorder(stream, { audioBitsPerSecond: 24000 });
    // إيقاف تلقائي بعد 90 ثانية (حد حجم Firestore)
    setTimeout(() => { if (S.recorder && S.recorder.state === "recording") stopRecording(false); }, 90000);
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
      const url = await uploadTo(`voice/${S.currentChat.chatId}/${Date.now()}.webm`, blob);
      await sendMessage({
        chatId: S.currentChat.chatId, peerId: S.currentChat.peerId,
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
  } catch (e) { toast("يجب السماح باستخدام المايكروفون 🎤"); }
}
function stopRecording(cancelled) {
  S.recCancelled = cancelled;
  if (cancelled) { vibrate(60); toast("تم إلغاء التسجيل"); }
  try { S.recorder.stop(); } catch (e) { }
}

/* ===================== المرفقات (صور وملفات) ===================== */
$("attach-btn").addEventListener("click", () => openSheet("attach-sheet"));
$("attach-sheet").addEventListener("click", (e) => {
  const a = e.target.dataset.attach;
  closeAllSheets();
  if (a === "image") $("image-input").click();
  if (a === "file") $("file-input").click();
});
$("cam-btn").addEventListener("click", () => $("image-input").click());

/* معاينة الصورة قبل الإرسال */
let pendingImage = null;
$("image-input").addEventListener("change", (e) => {
  const f = e.target.files[0]; e.target.value = "";
  if (!f) return;
  pendingImage = f;
  $("img-preview-el").src = URL.createObjectURL(f);
  $("img-caption").value = "";
  $("img-preview").classList.remove("hidden");
});
$("img-preview-close").addEventListener("click", () => { $("img-preview").classList.add("hidden"); pendingImage = null; });
$("img-send-btn").addEventListener("click", async () => {
  if (!pendingImage || !S.currentChat) return;
  const caption = $("img-caption").value.trim();
  $("img-preview").classList.add("hidden");
  toast("جارٍ إرسال الصورة...");
  // مصغّر خفيف (~15-30KB) يظهر بالمحادثة فوراً
  const thumbBlob = await compressImage(pendingImage, 300, .5);
  const thumb = await blobToDataUrl(thumbBlob);
  // الصورة الكاملة بوثيقة منفصلة — ما تتحمل إلا عند الضغط عليها
  const fullBlob = await compressToFit(pendingImage, 1000, .7);
  const full = await blobToDataUrl(fullBlob);
  const mediaDoc = await db.collection("media").add({
    chatId: S.currentChat.chatId, data: full,
    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
  });
  await sendMessage({
    chatId: S.currentChat.chatId, peerId: S.currentChat.peerId,
    type: "image", mediaUrl: thumb, mediaRef: mediaDoc.id, text: caption,
  });
  pendingImage = null;
});

/* إرسال ملف (PDF وغيره) */
$("file-input").addEventListener("change", async (e) => {
  const f = e.target.files[0]; e.target.value = "";
  if (!f || !S.currentChat) return;
  if (f.size > MAX_MEDIA_BYTES) return toast("الحد الأقصى لحجم الملف 600KB (بدون خطة مدفوعة)");
  toast("جارٍ رفع الملف...");
  let url;
  try { url = await uploadTo(`files/${S.currentChat.chatId}/${Date.now()}_${f.name}`, f); }
  catch { return toast("الملف أكبر من الحد المسموح"); }
  await sendMessage({ chatId: S.currentChat.chatId, peerId: S.currentChat.peerId, type: "file", mediaUrl: url, fileName: f.name });
});

/* ===================== الإيموجي ===================== */
const EMOJIS = "😀😁😂🤣😊😍🥰😘😜🤔🤗😎🥳😢😭😤😡🥺😴🤤👍👎👏🙏💪🤝✌️🤞❤️🧡💛💚💙💜🖤🤍💔❣️💕🔥⭐✨🎉🎊🎁🌹🌸☀️🌙⚡☕🍕🍔🍟🎂🍩⚽🏀🎮🎧📱💻✈️🚗🏠💡🔑💰📚✏️🎯👀🤳💃🕺👑🌍".match(/./gu).filter(c => c.trim());
function buildEmojiPanel() {
  const p = $("emoji-panel");
  // إيموجي مركّبة تحتاج معالجة خاصة
  const list = [...new Set(["😀","😁","😂","🤣","😊","😍","🥰","😘","😜","🤔","🤗","😎","🥳","😢","😭","😤","😡","🥺","😴","👍","👎","👏","🙏","💪","🤝","✌️","❤️","🧡","💛","💚","💙","💜","🖤","💔","💯","🔥","⭐","✨","🎉","🎊","🎁","🌹","🌸","☀️","🌙","⚡","☕","🍕","🍔","🎂","⚽","🏀","🎮","🎧","📱","💻","✈️","🚗","🏠","💡","🔑","💰","📚","🎯","👀","👑","🌍","🤲","😅","🙂","🙃","😉","😌","🤩","😏","😒","🙄","😬","🤐","😔","😪","🤒","🤕","🤧","🥶","🥵","😱","😨","😰","😥","🤯","😳","🤪","😝"])];
  p.innerHTML = list.map((e) => `<button type="button">${e}</button>`).join("");
  p.addEventListener("click", (e) => {
    if (e.target.tagName === "BUTTON") {
      msgInput.value += e.target.textContent;
      msgInput.dispatchEvent(new Event("input"));
    }
  });
}
buildEmojiPanel();
$("emoji-btn").addEventListener("click", () => $("emoji-panel").classList.toggle("hidden"));
msgInput.addEventListener("focus", () => $("emoji-panel").classList.add("hidden"));

/* ===================== قائمة المحادثة (كتم/حظر/مسح) ===================== */
$("chat-menu-btn").addEventListener("click", (e) => {
  e.stopPropagation();
  const muted = (S.me.muted || []).includes(S.currentChat.chatId);
  const blocked = (S.me.blocked || []).includes(S.currentChat.peerId);
  qs('[data-act="mute"]', $("chat-dropdown")).textContent = muted ? "إلغاء كتم المحادثة" : "كتم المحادثة";
  qs('[data-act="block"]', $("chat-dropdown")).textContent = blocked ? "إلغاء حظر المستخدم" : "حظر المستخدم";
  $("chat-dropdown").classList.toggle("hidden");
});
$("chat-dropdown").addEventListener("click", async (e) => {
  const act = e.target.dataset.act;
  $("chat-dropdown").classList.add("hidden");
  if (!S.currentChat) return;
  const meRef = db.collection("users").doc(S.uid);
  const FV = firebase.firestore.FieldValue;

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
    }, (e) => console.error("status:", e));
}

async function renderStatusTab() {
  const mine = S.statuses[S.uid] || [];
  $("my-status-sub").textContent = mine.length ? `${mine.length} حالة · اضغط للعرض` : "اضغط لإضافة حالة جديدة";
  qs("#my-status-row .status-avatar-wrap").classList.toggle("status-ring", mine.length > 0);

  const list = $("status-list");
  list.innerHTML = "";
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
function openStatusCompose() {
  S.statusImgFile = null;
  $("status-text").value = "";
  $("status-img-preview").classList.add("hidden");
  $("status-text").classList.remove("hidden");
  $("status-compose").style.background = STATUS_COLORS[S.statusColor];
  $("status-compose").classList.remove("hidden");
  $("status-text").focus();
}
$("status-compose-close").addEventListener("click", () => $("status-compose").classList.add("hidden"));
$("status-color-btn").addEventListener("click", () => {
  S.statusColor = (S.statusColor + 1) % STATUS_COLORS.length;
  $("status-compose").style.background = STATUS_COLORS[S.statusColor];
});
$("status-img-btn").addEventListener("click", () => $("status-img-input").click());
$("status-img-input").addEventListener("change", (e) => {
  const f = e.target.files[0]; e.target.value = "";
  if (!f) return;
  S.statusImgFile = f;
  $("status-img-preview").src = URL.createObjectURL(f);
  $("status-img-preview").classList.remove("hidden");
  $("status-text").classList.add("hidden");
});
$("status-send-btn").addEventListener("click", async () => {
  const text = $("status-text").value.trim();
  if (!text && !S.statusImgFile) return toast("اكتب شيئاً أو اختر صورة");
  $("status-compose").classList.add("hidden");
  toast("جارٍ نشر الحالة...");
  let mediaUrl = "";
  if (S.statusImgFile) {
    const blob = await compressToFit(S.statusImgFile, 900, .65);
    mediaUrl = await uploadTo(`status/${S.uid}/${Date.now()}.jpg`, blob);
  }
  await db.collection("status").doc(S.uid).collection("items").add({
    type: S.statusImgFile ? "image" : "text",
    content: text, mediaUrl,
    bg: STATUS_COLORS[S.statusColor],
    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    expiresAt: firebase.firestore.Timestamp.fromMillis(Date.now() + 24 * 3600 * 1000),
    views: [],
  });
  toast("تم نشر الحالة ✨");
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
  if (it.type === "image") {
    body.style.background = "#000";
    body.innerHTML = `<img src="${it.mediaUrl}" alt="">${it.content ? `<div class="status-text-view" style="position:absolute;bottom:80px;right:0;left:0;font-size:17px">${escapeHtml(it.content)}</div>` : ""}`;
  } else {
    body.style.background = it.bg || "#1b2b34";
    body.innerHTML = `<div class="status-text-view">${escapeHtml(it.content)}</div>`;
  }
  // تسجيل المشاهدة
  if (it.owner !== S.uid && !(it.views || []).includes(S.uid)) {
    db.collection("status").doc(it.owner).collection("items").doc(it.id)
      .update({ views: firebase.firestore.FieldValue.arrayUnion(S.uid) }).catch(() => {});
  }
  S.viewerTimer = setTimeout(() => { S.viewerIndex++; showStatusItem(); }, 5000);
}
function closeStatusViewer() {
  clearTimeout(S.viewerTimer);
  $("status-viewer").classList.add("hidden");
}
$("status-viewer-close").addEventListener("click", closeStatusViewer);
$("status-viewer-body").addEventListener("click", (e) => {
  // ضغط يمين الشاشة = التالي، يسار = السابق (RTL)
  const half = window.innerWidth / 2;
  if (e.clientX < half) { S.viewerIndex++; } else { S.viewerIndex = Math.max(0, S.viewerIndex - 1); }
  showStatusItem();
});

/* ============================================================
   الملف الشخصي والإعدادات
   ============================================================ */

function openProfile() {
  $("profile-avatar").src = avatarOf(S.me);
  $("profile-name").value = S.me.name || "";
  $("profile-username").value = S.me.username || "";
  $("profile-about").value = S.me.about || "";
  openScreen("profile-screen");
}
let profileAvatarFile = null;
$("profile-avatar-btn").addEventListener("click", () => $("profile-avatar-input").click());
$("profile-avatar-input").addEventListener("change", (e) => {
  const f = e.target.files[0]; if (!f) return;
  profileAvatarFile = f;
  $("profile-avatar").src = URL.createObjectURL(f);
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
      upd.photo = await uploadTo(`avatars/${S.uid}.jpg`, blob);
      profileAvatarFile = null;
    }
    await db.collection("users").doc(S.uid).update(upd);
    Object.assign(S.me, upd);
    $("my-status-avatar").src = avatarOf(S.me);
    toast("تم الحفظ ✓");
    history.back();
  } catch (e) { toast("حدث خطأ أثناء الحفظ"); }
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
      const n = payload.notification || {};
      toast(`💬 ${n.title || "رسالة جديدة"}: ${(n.body || "").slice(0, 50)}`);
    });
  } catch (e) { console.warn("FCM:", e); }
}

/* ============================================================
   تسجيل Service Worker (PWA)
   ============================================================ */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}

/* ============================================================
   أوروك v2 — تفضيلات الإشعارات
   ============================================================ */
function initPrefsUI() {
  // الخصوصية
  const priv = S.me.privacy || {};
  $("priv-lastseen").checked = !!priv.hideLastSeen;
  $("priv-receipts").checked = priv.readReceipts !== false;
  $("priv-lastseen").addEventListener("change", (e) => savePrivacy({ hideLastSeen: e.target.checked }));
  $("priv-receipts").addEventListener("change", (e) => savePrivacy({ readReceipts: e.target.checked }));
  $("policies-row").addEventListener("click", () => openScreen("policies-screen"));
  $("delete-account-row").addEventListener("click", deleteAccount);
  $("pref-sound").checked = PREFS.sound;
  $("pref-vibrate").checked = PREFS.vibrate;
  $("pref-preview").checked = PREFS.preview;
  $("pref-sound").addEventListener("change", (e) => { PREFS.sound = e.target.checked; savePrefs(); });
  $("pref-vibrate").addEventListener("change", (e) => { PREFS.vibrate = e.target.checked; savePrefs(); });
  $("pref-preview").addEventListener("change", (e) => { PREFS.preview = e.target.checked; savePrefs(); });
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
      $("my-channels-empty").classList.toggle("hidden", !snap.empty);
      snap.forEach((d) => list.appendChild(channelRow({ id: d.id, ...d.data() })));
    }, (e) => console.error("channels:", e));
}

/* اكتشاف القنوات */
async function loadDiscoverChannels(term = "") {
  const list = $("discover-channels-list");
  list.innerHTML = "";
  let q = db.collection("channels").orderBy("nameLower").limit(20);
  if (term) {
    const t = term.toLowerCase();
    q = db.collection("channels").orderBy("nameLower").startAt(t).endAt(t + "\uf8ff").limit(20);
  }
  const snap = await q.get();
  snap.forEach((d) => {
    const c = { id: d.id, ...d.data() };
    if ((c.members || []).includes(S.uid)) return; // موجودة بقنواتي
    list.appendChild(channelRow(c));
  });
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
  row.innerHTML = `
    <div class="channel-avatar">${escapeHtml((c.name || "#")[0])}</div>
    <div class="chat-info">
      <div class="chat-name">${escapeHtml(c.name)} ${isOwner ? '<span class="owner-badge">قناتي</span>' : ""}</div>
      <div class="channel-meta">${(c.members || []).length} متابع · ${escapeHtml((c.desc || "").slice(0, 40))}</div>
    </div>`;
  row.addEventListener("click", () => openChannel(c.id));
  return row;
}

/* إنشاء قناة */
$("channel-create-save").addEventListener("click", async () => {
  const name = $("channel-name").value.trim();
  if (name.length < 3) return toast("اسم القناة 3 أحرف على الأقل");
  $("channel-create-save").disabled = true;
  try {
    const doc = await db.collection("channels").add({
      name, nameLower: name.toLowerCase(),
      desc: $("channel-desc").value.trim(),
      owner: S.uid, ownerName: S.me.name,
      members: [S.uid],
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
    $("channel-name").value = ""; $("channel-desc").value = "";
    history.back();
    setTimeout(() => openChannel(doc.id), 150);
    toast("تم إنشاء القناة 🏛️");
  } catch (e) { toast("تعذر إنشاء القناة"); }
  $("channel-create-save").disabled = false;
});

/* فتح قناة */
function openChannel(channelId) {
  S.currentChannel = { id: channelId };
  $("channel-posts").innerHTML = "";
  openScreen("channel-screen");

  if (S.unsubs.channelDoc) S.unsubs.channelDoc();
  S.unsubs.channelDoc = db.collection("channels").doc(channelId).onSnapshot((d) => {
    if (!d.exists) return;
    const c = { id: d.id, ...d.data() };
    S.currentChannel = c;
    $("channel-view-name").textContent = c.name;
    $("channel-view-avatar").textContent = (c.name || "#")[0];
    $("channel-view-members").textContent = `${(c.members || []).length} متابع`;
    $("channel-view-desc").textContent = c.desc || "";
    $("channel-view-desc").classList.toggle("hidden", !c.desc);
    const isOwner = c.owner === S.uid;
    const following = (c.members || []).includes(S.uid);
    $("channel-composer").classList.toggle("hidden", !isOwner);
    $("channel-follow-btn").classList.toggle("hidden", isOwner);
    $("channel-follow-btn").textContent = following ? "متابَع ✓" : "متابعة";
    $("channel-follow-btn").classList.toggle("following", following);
  });

  if (S.unsubs.channelPosts) S.unsubs.channelPosts();
  S.unsubs.channelPosts = db.collection("channels").doc(channelId).collection("posts")
    .orderBy("time", "desc").limit(50)
    .onSnapshot((snap) => {
      const box = $("channel-posts");
      box.innerHTML = "";
      const posts = snap.docs.map((d) => ({ id: d.id, ...d.data() })).reverse();
      let lastDay = null;
      posts.forEach((p) => {
        if (p.time && dayKey(p.time) !== lastDay) { lastDay = dayKey(p.time); box.appendChild(dateDivider(p.time)); }
        const wrap = document.createElement("div");
        wrap.className = "post";
        const el = document.createElement("div");
        el.className = "msg other";
        el.innerHTML = `<span class="msg-text">${escapeHtml(p.text)}</span><span class="msg-meta">${fmtTime(p.time)}</span>`;
        wrap.appendChild(el);
        box.appendChild(wrap);
      });
      $("channel-posts-wrap").scrollTop = $("channel-posts-wrap").scrollHeight;
    });
}

/* متابعة / إلغاء متابعة */
$("channel-follow-btn").addEventListener("click", async () => {
  const c = S.currentChannel;
  if (!c || !c.owner) return;
  const FV = firebase.firestore.FieldValue;
  const following = (c.members || []).includes(S.uid);
  await db.collection("channels").doc(c.id).update({
    members: following ? FV.arrayRemove(S.uid) : FV.arrayUnion(S.uid),
  });
  toast(following ? "أُلغيت المتابعة" : "صرت متابعاً 🏛️");
});

/* نشر منشور (المالك فقط) */
async function sendPost() {
  const text = $("post-input").value.trim();
  if (!text || !S.currentChannel) return;
  $("post-input").value = "";
  await db.collection("channels").doc(S.currentChannel.id).collection("posts").add({
    text, senderId: S.uid,
    time: firebase.firestore.FieldValue.serverTimestamp(),
  });
  playTone("send");
}
$("post-send-btn").addEventListener("click", sendPost);
$("post-input").addEventListener("keydown", (e) => { if (e.key === "Enter") sendPost(); });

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

/* نغمة رنين بسيطة */
function startRing() {
  stopRing();
  if (!PREFS.sound) return;
  CALL.ringInterval = setInterval(() => { playTone("recv"); vibrate(60); }, 1500);
}
function stopRing() { clearInterval(CALL.ringInterval); CALL.ringInterval = null; }

/* بدء مكالمة (صادر) */
async function startCall(video = false) {
  if (!S.currentChat) return;
  if (CALL.pc) return toast("توجد مكالمة جارية");
  try {
    CALL.localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video });
  } catch { return toast(video ? "اسمح بالكاميرا والمايك 📷" : "اسمح باستخدام المايك 🎤"); }
  CALL.isVideo = video;
  const peer = S.currentChat.peer, peerId = S.currentChat.peerId;
  showCallUI(peer, video, "جارٍ الاتصال...");

  CALL.pc = new RTCPeerConnection(RTC_CONFIG);
  CALL.localStream.getTracks().forEach((t) => CALL.pc.addTrack(t, CALL.localStream));
  hookRemote();

  const callRef = db.collection("calls").doc();
  CALL.callId = callRef.id;
  CALL.pc.onicecandidate = (e) => {
    if (e.candidate) callRef.collection("callerCandidates").add(e.candidate.toJSON());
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

  CALL.unsubDoc = callRef.onSnapshot(async (d) => {
    const c = d.data(); if (!c) return;
    if (c.answer && !CALL.pc.currentRemoteDescription) {
      stopRing();
      await CALL.pc.setRemoteDescription(new RTCSessionDescription(c.answer));
      callConnected();
    }
    if (c.status === "declined") { toast("رفض المكالمة"); endCall(false); }
    if (c.status === "ended") endCall(false);
  });
  CALL.unsubCand = callRef.collection("calleeCandidates").onSnapshot((snap) => {
    snap.docChanges().forEach((ch) => {
      if (ch.type === "added") CALL.pc.addIceCandidate(new RTCIceCandidate(ch.doc.data())).catch(() => {});
    });
  });
}
$("voice-call-btn").addEventListener("click", () => startCall(false));
$("video-call-btn").addEventListener("click", () => startCall(true));

/* الاستماع للمكالمات الواردة */
function listenIncomingCalls() {
  const cutoff = firebase.firestore.Timestamp.fromMillis(Date.now() - 60000);
  db.collection("calls")
    .where("to", "==", S.uid).where("status", "==", "ringing")
    .onSnapshot((snap) => {
      snap.docChanges().forEach(async (ch) => {
        if (ch.type !== "added") return;
        const c = { id: ch.doc.id, ...ch.doc.data() };
        if (c.createdAt && c.createdAt.toMillis() < Date.now() - 60000) return; // قديمة
        if (CALL.pc || CALL.incoming) { // مشغول
          db.collection("calls").doc(c.id).update({ status: "declined" }).catch(() => {});
          return;
        }
        CALL.incoming = c;
        const u = await getUser(c.from);
        $("incoming-avatar").src = avatarOf(u);
        $("incoming-name").textContent = u.name;
        $("incoming-type").textContent = c.type === "video" ? "مكالمة فيديو واردة 📹" : "مكالمة صوتية واردة 📞";
        $("incoming-banner").classList.remove("hidden");
        startRing();
      });
      // إذا المتصل سحب المكالمة
      snap.docChanges().forEach((ch) => {
        if (ch.type === "removed" || (ch.type === "modified" && ch.doc.data().status !== "ringing")) {
          if (CALL.incoming && CALL.incoming.id === ch.doc.id && !CALL.pc) dismissIncoming();
        }
      });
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
  } catch { return toast("اسمح باستخدام المايك 🎤"); }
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
  $("call-cam-btn").classList.toggle("hidden", !video);
  $("remote-video").classList.toggle("hidden", !video);
  $("local-video").classList.toggle("hidden", !video);
  $("call-avatar").classList.toggle("hidden", video);
  if (video) $("local-video").srcObject = CALL.localStream;
  $("call-mute-btn").classList.remove("active");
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

/* سجل المكالمات */
async function loadCallLog() {
  try {
    const snap = await db.collection("calls")
      .where("members", "array-contains", S.uid)
      .orderBy("createdAt", "desc").limit(30).get();
    const list = $("calls-list");
    list.innerHTML = "";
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
  } catch (e) { console.warn("calls log:", e); }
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
    await auth.currentUser.delete().catch(async (e) => {
      // يحتاج تسجيل دخول حديث — نكتفي بالخروج
      await auth.signOut();
    });
    toast("تم حذف الحساب");
    setTimeout(() => location.reload(), 800);
  } catch (e) { toast("تعذر الحذف، سجّل دخول من جديد وحاول"); }
}
