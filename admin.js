/* ============================================================
   أوروك — لوحة الإدارة | admin.js
   Vanilla JS + Firebase (compat) — بدون أي Framework وبدون Cloud Functions
   يعمل مباشرة على نفس قاعدة بيانات التطبيق (sada-chat-iq)
   المصادقة: حساب الإدارة الوحيد يُتحقق منه ببريده (نفس منطق Firestore Rules)
   ============================================================ */

/* ---------- بريد حساب الإدارة (لازم يطابق isSiteAdmin بالـ Rules) ---------- */
const ADMIN_EMAIL = "honor.padx9.313@gmail.com";

const FV = firebase.firestore.FieldValue;
const S = { uid: null, me: null, unsub: {} };

/* ============================================================
   أدوات مساعدة عامة
   ============================================================ */
const $  = (id) => document.getElementById(id);
const qs = (s, r = document) => r.querySelector(s);
const qsa = (s, r = document) => Array.from(r.querySelectorAll(s));

function escapeHtml(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function debounce(fn, ms = 300) {
  let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

/* صورة رمزية افتراضية (حرف أول بلون مشتق من الاسم) — نفس أسلوب التطبيق */
function defaultAvatar(name) {
  const ch = ((name || "؟").trim()[0]) || "؟";
  const palette = ["#2E6BFF", "#1B4FD6", "#8b5cf6", "#30a46c", "#f5a524", "#e5484d", "#0ea5e9"];
  let h = 0; for (const c of (name || "x")) h = (h * 31 + c.charCodeAt(0)) & 0xffff;
  const bg = palette[h % palette.length];
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'><rect width='96' height='96' rx='48' fill='${bg}'/><text x='50%' y='50%' dy='.35em' text-anchor='middle' font-size='44' fill='#fff' font-family='sans-serif'>${escapeHtml(ch)}</text></svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}
function avatarOf(u) { return (u && u.photo) ? u.photo : defaultAvatar(u && u.name); }

/* شارة التوثيق — نفس شكل التطبيق */
function verifiedBadge(u) {
  if (!u || !u.verified) return "";
  return `<svg class="vbadge" viewBox="0 0 24 24"><path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z"/></svg>`;
}

/* تنسيق التاريخ/آخر ظهور */
function tsToDate(ts) {
  if (!ts) return null;
  if (typeof ts.toDate === "function") return ts.toDate();
  if (ts.seconds) return new Date(ts.seconds * 1000);
  return new Date(ts);
}
function fmtDate(ts) {
  const d = tsToDate(ts); if (!d) return "—";
  return d.toLocaleDateString("ar", { year: "numeric", month: "short", day: "numeric" }) +
    " · " + d.toLocaleTimeString("ar", { hour: "2-digit", minute: "2-digit" });
}
function fmtLastSeen(ts) {
  const d = tsToDate(ts); if (!d) return "غير معروف";
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return "قبل لحظات";
  if (diff < 3600) return `قبل ${Math.floor(diff / 60)} دقيقة`;
  if (diff < 86400) return `قبل ${Math.floor(diff / 3600)} ساعة`;
  if (diff < 604800) return `قبل ${Math.floor(diff / 86400)} يوم`;
  return d.toLocaleDateString("ar");
}

/* ---------- Toast ---------- */
function toast(msg, type = "") {
  const el = document.createElement("div");
  el.className = "toast " + (type === "err" ? "err" : type === "ok" ? "ok" : "");
  el.textContent = msg;
  $("toast-root").appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; el.style.transition = ".3s"; setTimeout(() => el.remove(), 300); }, 3200);
}

/* ---------- Modal ---------- */
function openModal(html) {
  $("modal-card").innerHTML = html;
  $("modal-root").classList.remove("hidden");
}
function closeModal() { $("modal-root").classList.add("hidden"); $("modal-card").innerHTML = ""; }
$("modal-root").addEventListener("click", (e) => {
  if (e.target.classList.contains("modal-backdrop") || e.target.dataset.close === "1") closeModal();
});

/* تأكيد عبر Promise */
function confirmAction(title, msg, { danger = false, okText = "تأكيد" } = {}) {
  return new Promise((resolve) => {
    openModal(`
      <h3>${escapeHtml(title)}</h3>
      <p class="muted" style="line-height:1.7">${escapeHtml(msg)}</p>
      <div class="modal-actions">
        <button class="btn btn-ghost" data-close="1">إلغاء</button>
        <button class="btn ${danger ? "btn-danger" : "btn-primary"}" id="confirm-ok">${escapeHtml(okText)}</button>
      </div>`);
    $("confirm-ok").onclick = () => { closeModal(); resolve(true); };
    $("modal-root").addEventListener("click", function h(e) {
      if (e.target.dataset.close === "1" || e.target.classList.contains("modal-backdrop")) {
        $("modal-root").removeEventListener("click", h); resolve(false);
      }
    });
  });
}

function loadingHtml() { return `<div class="spinner"></div>`; }
function hintHtml(t) { return `<div class="hint">${escapeHtml(t)}</div>`; }
function errHtml(e) { return `<div class="hint">تعذّر التنفيذ: ${escapeHtml(e.code || e.message || e)}</div>`; }

/* عدّ الوثائق مع تراجع آمن إن لم تتوفر aggregation */
async function countQuery(query) {
  try { const c = await query.count().get(); return c.data().count; }
  catch (_) { const s = await query.get(); return s.size; }
}

/* جلب مستخدم مع تخزين مؤقت بسيط */
const userCache = {};
async function getUser(uid) {
  if (userCache[uid]) return userCache[uid];
  try { const d = await db.collection("users").doc(uid).get(); const u = d.exists ? d.data() : { name: "مستخدم محذوف" }; userCache[uid] = u; return u; }
  catch (_) { return { name: "مستخدم" }; }
}

/* ============================================================
   المصادقة وحماية المسار
   ============================================================ */
$("google-login-btn").addEventListener("click", async () => {
  $("login-status").className = "login-status";
  $("login-status").textContent = "جارٍ فتح نافذة Google ...";
  try {
    const provider = new firebase.auth.GoogleAuthProvider();
    await auth.signInWithPopup(provider);
  } catch (e) {
    $("login-status").className = "login-status err";
    $("login-status").textContent = "تعذّر تسجيل الدخول: " + (e.code || e.message);
  }
});
$("logout-btn").addEventListener("click", () => auth.signOut());
$("denied-logout-btn").addEventListener("click", () => auth.signOut());

auth.onAuthStateChanged(async (user) => {
  // لا مستخدم → شاشة الدخول
  if (!user) {
    showScreen("login");
    return;
  }
  // التحقق من صلاحية الإدارة (نفس منطق الـ Rules تماماً)
  if (user.email !== ADMIN_EMAIL) {
    showScreen("denied");
    return;
  }
  // حساب إدارة صحيح
  S.uid = user.uid;
  $("admin-name").textContent = user.displayName || "الإدارة";
  $("admin-email").textContent = user.email;
  $("admin-avatar").src = user.photoURL || defaultAvatar(user.displayName || "A");

  // نضمن تسجيل adminUid في siteConfig (يُستخدم برسائل الترحيب من طرف التطبيق)
  try { await db.collection("siteConfig").doc("main").set({ adminUid: S.uid }, { merge: true }); } catch (_) {}

  showScreen("shell");
  initTheme();
  navigate(location.hash.replace("#", "") || "dashboard");
  refreshSidebarBadges();
});

function showScreen(which) {
  $("login-screen").classList.toggle("hidden", which !== "login");
  $("denied-screen").classList.toggle("hidden", which !== "denied");
  $("app-shell").classList.toggle("hidden", which !== "shell");
}

/* ============================================================
   التنقل بين الأقسام
   ============================================================ */
const ROUTES = {
  dashboard: { title: "لوحة المعلومات", init: loadDashboard },
  users:     { title: "المستخدمون", init: initUsersView },
  reports:   { title: "البلاغات", init: loadReports },
  verify:    { title: "طلبات التوثيق", init: loadVerifyRequests },
  channels:  { title: "القنوات والكروبات", init: initChannelsView },
  broadcast: { title: "الإذاعة والرسائل", init: initBroadcastView },
  popups:    { title: "الإشعارات المنبثقة", init: loadPopup },
  support:   { title: "الدعم والمحادثات", init: loadSupport },
  "totp-support": { title: "دعم التحقق بخطوتين", init: loadTotpSupport },
  "totp-accounts": { title: "كل حسابات التحقق بخطوتين", init: loadTotpAccounts },
  "totp-ticket": { title: "الدعم", init: () => {} },
  words:     { title: "الكلمات المحظورة", init: loadBannedWords },
  settings:  { title: "إعدادات النظام", init: loadSettings },
};
function navigate(route) {
  if (!ROUTES[route]) route = "dashboard";
  qsa(".nav-item").forEach((n) => n.classList.toggle("active", n.dataset.route === route));
  qsa(".view").forEach((v) => v.classList.add("hidden"));
  $("view-" + route).classList.remove("hidden");
  $("page-title").textContent = ROUTES[route].title;
  location.hash = route;
  closeSidebar();
  try { ROUTES[route].init(); } catch (e) { console.error(e); }
}
qsa(".nav-item").forEach((n) => n.addEventListener("click", () => navigate(n.dataset.route)));
window.addEventListener("hashchange", () => {
  const r = location.hash.replace("#", "");
  if (r && !$("app-shell").classList.contains("hidden")) navigate(r);
});

/* الشريط الجانبي على الجوال */
function openSidebar() { $("sidebar").classList.add("open"); $("sidebar-backdrop").classList.remove("hidden"); }
function closeSidebar() { $("sidebar").classList.remove("open"); $("sidebar-backdrop").classList.add("hidden"); }
$("sidebar-open").addEventListener("click", openSidebar);
$("sidebar-close").addEventListener("click", closeSidebar);
$("sidebar-backdrop").addEventListener("click", closeSidebar);

/* ============================================================
   السمة (داكن/فاتح)
   ============================================================ */
function initTheme() {
  let t = "dark";
  try { t = localStorage.getItem("admin-theme") || "dark"; } catch (_) {}
  applyTheme(t);
}
function applyTheme(t) {
  document.body.className = t;
  $("theme-toggle").textContent = t === "dark" ? "🌙" : "☀️";
  try { localStorage.setItem("admin-theme", t); } catch (_) {}
}
$("theme-toggle").addEventListener("click", () => applyTheme(document.body.classList.contains("dark") ? "light" : "dark"));

/* ============================================================
   1) لوحة المعلومات
   ============================================================ */
async function loadDashboard() {
  // إحصائيات — كل عدّاد مستقل حتى لا يعطّل فشل أحدها البقية
  const set = (id, v) => { $(id).textContent = v; };
  set("st-users", "…"); set("st-verified", "…"); set("st-banned", "…");
  set("st-channels", "…"); set("st-groups", "…"); set("st-reports", "…");
  set("st-verifreq", "…"); set("st-online", "…");

  const U = db.collection("users");
  const C = db.collection("channels");
  countQuery(U).then((n) => set("st-users", n)).catch(() => set("st-users", "—"));
  countQuery(U.where("verified", "==", true)).then((n) => set("st-verified", n)).catch(() => set("st-verified", "—"));
  countQuery(U.where("banned", "==", true)).then((n) => set("st-banned", n)).catch(() => set("st-banned", "—"));
  countQuery(U.where("online", "==", true)).then((n) => set("st-online", n)).catch(() => set("st-online", "—"));
  countQuery(C.where("type", "==", "channel")).then((n) => set("st-channels", n)).catch(() => set("st-channels", "—"));
  countQuery(C.where("type", "==", "group")).then((n) => set("st-groups", n)).catch(() => set("st-groups", "—"));
  countQuery(db.collection("reports").where("status", "==", "open")).then((n) => set("st-reports", n)).catch(() => set("st-reports", "—"));
  countQuery(U.where("verificationRequest.status", "==", "pending")).then((n) => set("st-verifreq", n)).catch(() => set("st-verifreq", "—"));

  loadGrowthChart();
  loadRecentUsers();
}
$("chart-reload").addEventListener("click", loadGrowthChart);

async function loadRecentUsers() {
  const box = $("recent-users");
  box.innerHTML = loadingHtml();
  try {
    const snap = await db.collection("users").orderBy("createdAt", "desc").limit(8).get();
    box.innerHTML = "";
    if (snap.empty) { box.innerHTML = hintHtml("لا يوجد مستخدمون بعد."); return; }
    snap.forEach((d) => {
      const u = d.data();
      const row = document.createElement("div");
      row.className = "row";
      row.innerHTML = `
        <img class="avatar" src="${avatarOf(u)}" loading="lazy" alt="">
        <div class="row-main">
          <div class="row-title">${escapeHtml(u.name || "—")} ${verifiedBadge(u)}</div>
          <div class="row-sub">${u.username ? "@" + escapeHtml(u.username) : "بدون معرّف"} · انضم ${fmtDate(u.createdAt)}</div>
        </div>`;
      row.onclick = () => openUserModal(u);
      box.appendChild(row);
    });
  } catch (e) { box.innerHTML = errHtml(e); }
}

/* رسم نمو المستخدمين آخر 30 يوم — Canvas خالص بدون مكتبات */
async function loadGrowthChart() {
  const canvas = $("growth-chart");
  const empty = $("chart-empty");
  empty.classList.add("hidden");
  try {
    const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 29); cutoff.setHours(0, 0, 0, 0);
    const snap = await db.collection("users")
      .where("createdAt", ">=", firebase.firestore.Timestamp.fromDate(cutoff))
      .orderBy("createdAt", "asc").get();

    // تجميع تراكمي حسب اليوم
    const days = [];
    for (let i = 0; i < 30; i++) { const d = new Date(cutoff); d.setDate(d.getDate() + i); days.push({ d, count: 0 }); }
    snap.forEach((doc) => {
      const dt = tsToDate(doc.data().createdAt); if (!dt) return;
      const idx = Math.floor((dt - cutoff) / 86400000);
      if (idx >= 0 && idx < 30) days[idx].count++;
    });
    // تراكمي
    let acc = 0; const points = days.map((x) => { acc += x.count; return { label: x.d, count: acc }; });
    if (snap.empty) { empty.classList.remove("hidden"); const ctx = canvas.getContext("2d"); ctx.clearRect(0, 0, canvas.width, canvas.height); return; }
    drawLineChart(canvas, points);
  } catch (e) {
    empty.classList.remove("hidden");
    empty.textContent = "تعذّر تحميل الرسم: " + (e.code || e.message);
  }
}
function drawLineChart(canvas, points) {
  const css = getComputedStyle(document.body);
  const accent = css.getPropertyValue("--accent").trim() || "#2E6BFF";
  const text2 = css.getPropertyValue("--text-2").trim() || "#8fa4b8";
  const line = css.getPropertyValue("--line").trim() || "rgba(255,255,255,.08)";
  const dpr = window.devicePixelRatio || 1;
  const W = canvas.clientWidth, H = canvas.clientHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  const ctx = canvas.getContext("2d"); ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, W, H);
  const pad = { t: 16, r: 12, b: 24, l: 40 };
  const cw = W - pad.l - pad.r, ch = H - pad.t - pad.b;
  const max = Math.max(...points.map((p) => p.count), 1);
  const stepX = cw / (points.length - 1 || 1);
  const y = (v) => pad.t + ch - (v / max) * ch;
  const x = (i) => pad.l + i * stepX;

  // شبكة أفقية
  ctx.strokeStyle = line; ctx.fillStyle = text2; ctx.font = "11px sans-serif"; ctx.textAlign = "left";
  const gl = 4;
  for (let i = 0; i <= gl; i++) {
    const val = Math.round((max / gl) * i);
    const yy = y(val);
    ctx.beginPath(); ctx.moveTo(pad.l, yy); ctx.lineTo(W - pad.r, yy); ctx.stroke();
    ctx.fillText(val, 6, yy + 3);
  }
  // تعبئة متدرجة
  const grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + ch);
  grad.addColorStop(0, accent + "55"); grad.addColorStop(1, accent + "00");
  ctx.beginPath(); ctx.moveTo(x(0), y(points[0].count));
  points.forEach((p, i) => ctx.lineTo(x(i), y(p.count)));
  ctx.lineTo(x(points.length - 1), pad.t + ch); ctx.lineTo(x(0), pad.t + ch); ctx.closePath();
  ctx.fillStyle = grad; ctx.fill();
  // الخط
  ctx.beginPath(); ctx.moveTo(x(0), y(points[0].count));
  points.forEach((p, i) => ctx.lineTo(x(i), y(p.count)));
  ctx.strokeStyle = accent; ctx.lineWidth = 2.4; ctx.lineJoin = "round"; ctx.stroke();
  // آخر نقطة
  const last = points.length - 1;
  ctx.beginPath(); ctx.arc(x(last), y(points[last].count), 4, 0, Math.PI * 2);
  ctx.fillStyle = accent; ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
  // تسميات محور س (بداية/منتصف/نهاية)
  ctx.fillStyle = text2; ctx.textAlign = "center";
  [0, Math.floor(last / 2), last].forEach((i) => {
    const d = points[i].label;
    ctx.fillText(d.toLocaleDateString("ar", { day: "numeric", month: "short" }), x(i), H - 6);
  });
}

/* ============================================================
   2) المستخدمون
   ============================================================ */
let usersFilter = "all";
let usersInit = false;
function initUsersView() {
  if (usersInit) return; usersInit = true;
  $("user-search").addEventListener("input", debounce((e) => searchUsers(e.target.value.trim()), 300));
  qsa("#user-filter .seg-btn").forEach((b) => b.addEventListener("click", () => {
    qsa("#user-filter .seg-btn").forEach((x) => x.classList.remove("active"));
    b.classList.add("active"); usersFilter = b.dataset.f;
    searchUsers($("user-search").value.trim());
  }));
  $("users-list").innerHTML = hintHtml("اكتب اسمًا أو معرّفًا للبحث، أو اترك الحقل فارغًا لعرض الأحدث.");
  searchUsers("");
}
async function searchUsers(term) {
  const list = $("users-list");
  list.innerHTML = loadingHtml();
  try {
    let users = [];
    if (!term) {
      const snap = await db.collection("users").orderBy("createdAt", "desc").limit(30).get();
      users = snap.docs.map((d) => d.data());
    } else {
      const t = term.replace(/^@/, "").toLowerCase();
      const [byName, byUser] = await Promise.all([
        db.collection("users").orderBy("nameLower").startAt(t).endAt(t + "\uf8ff").limit(25).get(),
        db.collection("users").orderBy("username").startAt(t).endAt(t + "\uf8ff").limit(25).get(),
      ]);
      const seen = new Set();
      [byName, byUser].forEach((snap) => snap.forEach((d) => { if (!seen.has(d.id)) { seen.add(d.id); users.push(d.data()); } }));
    }
    // تصفية حسب الحالة
    if (usersFilter === "verified") users = users.filter((u) => u.verified);
    if (usersFilter === "banned") users = users.filter((u) => u.banned);

    list.innerHTML = "";
    if (!users.length) { list.innerHTML = hintHtml("لا توجد نتائج."); return; }
    users.forEach((u) => list.appendChild(userRow(u)));
  } catch (e) { list.innerHTML = errHtml(e); }
}
function userRow(u) {
  const row = document.createElement("div");
  row.className = "row";
  const tags = [];
  if (u.banned) tags.push(`<span class="tag tag-banned">محظور</span>`);
  if (u.shadowBanned) tags.push(`<span class="tag tag-shadow">صامت</span>`);
  row.innerHTML = `
    <img class="avatar" src="${avatarOf(u)}" loading="lazy" alt="">
    <div class="row-main">
      <div class="row-title">${escapeHtml(u.name || "—")} ${verifiedBadge(u)} ${tags.join(" ")}</div>
      <div class="row-sub">${u.username ? "@" + escapeHtml(u.username) : "بدون معرّف"} · آخر ظهور ${fmtLastSeen(u.lastSeen)}</div>
    </div>
    <div class="row-aside"><span class="small-btn">إدارة</span></div>`;
  row.onclick = () => openUserModal(u);
  return row;
}
function openUserModal(u) {
  const online = u.online ? "🟢 متصل الآن" : "⚪ " + fmtLastSeen(u.lastSeen);
  const suspendedUntil = u.suspendedUntil && u.suspendedUntil.toDate && u.suspendedUntil.toDate() > new Date() ? u.suspendedUntil.toDate() : null;
  openModal(`
    <div class="modal-head">
      <img src="${avatarOf(u)}" alt="">
      <div>
        <h3 style="margin:0">${escapeHtml(u.name || "—")} ${verifiedBadge(u)}</h3>
        <div class="muted">${u.username ? "@" + escapeHtml(u.username) : "بدون معرّف"}</div>
      </div>
    </div>
    <div class="modal-detail">
      <div class="detail-row"><span>الحالة</span><b>${online}</b></div>
      <div class="detail-row"><span>البريد الإلكتروني</span><b style="direction:ltr">${escapeHtml(u.email || "—")}</b></div>
      <div class="detail-row"><span>النبذة</span><b>${escapeHtml(u.about || "—")}</b></div>
      <div class="detail-row"><span>تاريخ الانضمام</span><b>${fmtDate(u.createdAt)}</b></div>
      <div class="detail-row"><span>المعرّف الداخلي</span><b style="font-size:11px;direction:ltr">${escapeHtml(u.uid || "—")}</b></div>
      <div class="detail-row"><span>الحظر</span><b>${u.banned ? "محظور ⛔" : "نشط"}</b></div>
      <div class="detail-row"><span>الحظر الصامت</span><b>${u.shadowBanned ? "مفعّل 🔇" : "لا"}</b></div>
      <div class="detail-row"><span>الإيقاف المؤقت</span><b>${suspendedUntil ? "حتى " + fmtDate({ toDate: () => suspendedUntil }) : "لا يوجد"}</b></div>
    </div>
    <div class="action-list">
      <button class="btn btn-ghost" data-uact="edit">✎ تعديل بيانات الحساب</button>
      ${u.username ? `<button class="btn btn-ghost" data-uact="reclaim-username">🏷 سحب المعرّف @${escapeHtml(u.username)} وإتاحته للجميع</button>` : ""}
      <button class="btn btn-ghost" data-uact="${u.verified ? "unverify" : "verify"}">${u.verified ? "✖ إلغاء التوثيق" : "✔ توثيق الحساب"}</button>
      <button class="btn btn-ghost" data-uact="suspend">⏱ إيقاف مؤقت (مدة محددة)</button>
      ${suspendedUntil ? `<button class="btn btn-ghost" data-uact="unsuspend">↩︎ إلغاء الإيقاف المؤقت</button>` : ""}
      <button class="btn btn-ghost" data-uact="${u.banned ? "unban" : "ban"}">${u.banned ? "↩︎ إلغاء الحظر" : "⛔ حظر الحساب"}</button>
      <button class="btn btn-ghost" data-uact="${u.shadowBanned ? "unshadow" : "shadow"}">${u.shadowBanned ? "🔊 إلغاء الحظر الصامت" : "🔇 حظر صامت"}</button>
      ${u.email ? `<button class="btn btn-ghost" data-uact="resetpw">🔑 إرسال رابط إعادة تعيين كلمة المرور</button>` : ""}
      <button class="btn btn-ghost" data-uact="message">✉ إرسال رسالة خاصة</button>
      <button class="btn btn-danger" data-uact="delete">🗑 حذف الحساب نهائيًا</button>
    </div>
    <div class="modal-actions"><button class="btn btn-ghost" data-close="1">إغلاق</button></div>`);

  qsa("[data-uact]").forEach((b) => b.addEventListener("click", () => userAction(b.dataset.uact, u)));
}
function openEditUserModal(u) {
  openModal(`
    <div class="modal-head"><h3 style="margin:0">تعديل بيانات "${escapeHtml(u.name || "")}"</h3></div>
    <div class="edit-form">
      <label>الاسم<input id="edit-u-name" value="${escapeHtml(u.name || "")}"></label>
      <label>المعرّف (بدون @)<input id="edit-u-username" dir="ltr" value="${escapeHtml(u.username || "")}"></label>
      <label>النبذة<input id="edit-u-about" value="${escapeHtml(u.about || "")}"></label>
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" data-close="1">إلغاء</button>
      <button class="btn btn-primary" id="edit-u-save">حفظ</button>
    </div>`);
  $("edit-u-save").addEventListener("click", async () => {
    const name = $("edit-u-name").value.trim();
    const username = $("edit-u-username").value.trim().toLowerCase();
    const about = $("edit-u-about").value.trim();
    if (!name) return toast("الاسم مطلوب", "err");
    if (!/^[a-z0-9_]{3,20}$/.test(username)) return toast("المعرف: 3-20 حرف إنجليزي صغير وأرقام و _", "err");
    try {
      if (username !== (u.username || "")) {
        const unameRef = db.collection("usernames").doc(username);
        const taken = await unameRef.get();
        if (taken.exists && taken.data().uid !== u.uid) return toast("هذا المعرف محجوز", "err");
        await unameRef.set({ uid: u.uid });
        if (u.username) db.collection("usernames").doc(u.username).delete().catch(() => {});
      }
      await db.collection("users").doc(u.uid).update({ name, nameLower: name.toLowerCase(), username, about });
      toast("تم تحديث بيانات الحساب ✓", "ok");
      closeModal(); delete userCache[u.uid]; searchUsers($("user-search").value.trim());
    } catch (e) { toast("تعذّر الحفظ: " + (e.code || e.message), "err"); }
  });
}
function openSuspendModal(u) {
  openModal(`
    <div class="modal-head"><h3 style="margin:0">إيقاف "${escapeHtml(u.name || "")}" مؤقتًا</h3></div>
    <div class="edit-form">
      <label>المدة<select id="suspend-days">
        <option value="1">يوم واحد</option>
        <option value="3">3 أيام</option>
        <option value="7" selected>أسبوع</option>
        <option value="30">شهر</option>
      </select></label>
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" data-close="1">إلغاء</button>
      <button class="btn btn-danger" id="suspend-confirm">تأكيد الإيقاف</button>
    </div>`);
  $("suspend-confirm").addEventListener("click", async () => {
    const days = +$("suspend-days").value;
    const until = new Date(Date.now() + days * 86400000);
    try {
      await db.collection("users").doc(u.uid).update({ suspendedUntil: firebase.firestore.Timestamp.fromDate(until) });
      toast(`تم إيقاف الحساب حتى ${until.toLocaleDateString("ar")} ⏱`, "ok");
      closeModal(); delete userCache[u.uid]; searchUsers($("user-search").value.trim());
    } catch (e) { toast("تعذّر الإيقاف: " + (e.code || e.message), "err"); }
  });
}
async function userAction(act, u) {
  const ref = db.collection("users").doc(u.uid);
  try {
    if (act === "edit") { closeModal(); return openEditUserModal(u); }
    if (act === "suspend") { closeModal(); return openSuspendModal(u); }
    if (act === "unsuspend") { await ref.update({ suspendedUntil: FV.delete() }); toast("تم إلغاء الإيقاف المؤقت ✓", "ok"); }
    if (act === "resetpw") {
      if (!u.email) return toast("لا يوجد بريد إلكتروني مسجّل لهذا الحساب", "err");
      if (!await confirmAction("إعادة تعيين كلمة المرور", `سيُرسل رابط إعادة تعيين كلمة المرور إلى ${u.email}. متابعة؟`, { okText: "إرسال" })) return;
      await auth.sendPasswordResetEmail(u.email);
      toast("تم إرسال رابط إعادة التعيين ✓", "ok");
    }
    if (act === "verify")   { await ref.update({ verified: true });  toast("تم توثيق الحساب ✓", "ok"); }
    if (act === "unverify") { await ref.update({ verified: false }); toast("تم إلغاء التوثيق", "ok"); }
    if (act === "ban") {
      if (!await confirmAction("حظر الحساب", `سيتم منع "${u.name}" من استخدام التطبيق. متابعة؟`, { danger: true, okText: "حظر" })) return;
      await ref.update({ banned: true }); toast("تم حظر الحساب ⛔", "ok");
    }
    if (act === "unban")   { await ref.update({ banned: false }); toast("تم إلغاء الحظر ✓", "ok"); }
    if (act === "shadow") {
      await ref.update({ shadowBanned: true });
      // نضيف uid لقائمة siteConfig/shadowBanned التي يقرأها التطبيق لإخفاء رسائله عن الآخرين
      await db.collection("siteConfig").doc("shadowBanned").set({ list: FV.arrayUnion(u.uid) }, { merge: true });
      toast("تم تفعيل الحظر الصامت 🔇", "ok");
    }
    if (act === "unshadow") {
      await ref.update({ shadowBanned: false });
      await db.collection("siteConfig").doc("shadowBanned").set({ list: FV.arrayRemove(u.uid) }, { merge: true });
      toast("تم إلغاء الحظر الصامت", "ok");
    }
    if (act === "reclaim-username") {
      const oldName = u.username;
      if (!oldName) return;
      if (!await confirmAction("سحب المعرّف", `سيصبح المعرّف @${oldName} متاحاً لأي مستخدم آخر فوراً، ويُحذف من حساب "${u.name}". متابعة؟`, { danger: true, okText: "سحب المعرّف" })) return;
      await db.collection("usernames").doc(oldName).delete();
      await ref.update({ username: FV.delete() });
      await db.collection("admin_logs").add({
        action: "reclaim_username", targetUid: u.uid, targetName: u.name, username: oldName,
        adminUid: auth.currentUser.uid, adminEmail: auth.currentUser.email,
        at: FV.serverTimestamp(),
      }).catch(() => {});
      toast(`تم سحب @${oldName} — صار متاحاً للجميع ✓`, "ok");
      u.username = null; delete userCache[u.uid];
      closeModal(); searchUsers($("user-search").value.trim()); return;
    }
    if (act === "message") { closeModal(); return openMessageModal(u); }
    if (act === "delete") {
      if (!await confirmAction("حذف الحساب", `حذف "${u.name}" نهائيًا (البيانات + حساب الدخول)؟ لا يمكن التراجع — لو رجع بنفس الرقم/البريد يصير حساب جديد كلياً.`, { danger: true, okText: "حذف نهائي" })) return;
      if (u.username) await db.collection("usernames").doc(u.username).delete().catch(() => {});
      await ref.delete();
      // حذف حساب Firebase Auth فعلياً (مو بس مستند فايرستور) — يضمن
      // إن رجوع نفس الرقم/البريد يصير حساب جديد كلياً، لا "حساب شبح"
      try {
        const idToken = await auth.currentUser.getIdToken();
        const r = await fetch(`${OTP_API_BASE}/api/admin`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "delete_user_auth", idToken, targetUid: u.uid }),
        });
        if (!r.ok) { const d = await r.json().catch(() => ({})); console.warn("delete_user_auth:", d); toast("تم حذف البيانات، بس تعذّر حذف حساب الدخول (راجع السجل)", "err"); }
        else toast("تم حذف الحساب نهائياً (بيانات + دخول) ✓", "ok");
      } catch (e) { console.warn("delete_user_auth:", e); toast("تم حذف البيانات، بس تعذّر حذف حساب الدخول", "err"); }
      closeModal(); delete userCache[u.uid]; searchUsers($("user-search").value.trim()); return;
    }
    // تحديث محلي بسيط
    if (["verify", "unverify", "ban", "unban", "shadow", "unshadow", "unsuspend"].includes(act)) {
      const map = { verify: ["verified", true], unverify: ["verified", false], ban: ["banned", true], unban: ["banned", false], shadow: ["shadowBanned", true], unshadow: ["shadowBanned", false] };
      u[map[act][0]] = map[act][1];
      delete userCache[u.uid];
      openUserModal(u);
      searchUsers($("user-search").value.trim());
      refreshSidebarBadges();
    }
  } catch (e) { toast("تعذّر التنفيذ: " + (e.code || e.message), "err"); }
}

/* ============================================================
   إرسال رسالة خاصة من حساب الدعم (عبر محادثة chats)
   ============================================================ */
function chatIdOf(a, b) { return [a, b].sort().join("_"); }
function openMessageModal(u) {
  openModal(`
    <h3>رسالة خاصة إلى ${escapeHtml(u.name)}</h3>
    <p class="muted" style="margin-bottom:12px">تُرسل من حساب الدعم مباشرةً إلى محادثة المستخدم.</p>
    <textarea id="pm-text" class="input" rows="4" placeholder="اكتب رسالتك ..."></textarea>
    <div class="modal-actions">
      <button class="btn btn-ghost" data-close="1">إلغاء</button>
      <button class="btn btn-primary" id="pm-send">إرسال</button>
    </div>`);
  $("pm-send").onclick = async () => {
    const text = $("pm-text").value.trim();
    if (!text) return toast("اكتب نص الرسالة", "err");
    $("pm-send").disabled = true;
    const ok = await sendSupportMessage(u.uid, text);
    if (ok) { toast("تم الإرسال ✓", "ok"); closeModal(); }
    else $("pm-send").disabled = false;
  };
}
async function sendSupportMessage(uid, text) {
  if (uid === S.uid) { toast("لا يمكن الإرسال لنفسك", "err"); return false; }
  try {
    const chatId = chatIdOf(S.uid, uid);
    await db.collection("chats").doc(chatId).set({
      members: [S.uid, uid],
      lastMessage: { text, senderId: S.uid },
      lastTime: FV.serverTimestamp(),
      unread: { [uid]: FV.increment(1) },
    }, { merge: true });
    await db.collection("chats").doc(chatId).collection("messages").add({
      text, senderId: S.uid, type: "text", time: FV.serverTimestamp(), status: "sent",
    });
    return true;
  } catch (e) { toast("تعذّر الإرسال: " + (e.code || e.message), "err"); return false; }
}

/* ============================================================
   3) البلاغات
   ============================================================ */
let reportsFilter = "open";
let reportsInit = false;
function loadReports() {
  if (!reportsInit) {
    reportsInit = true;
    qsa("#report-filter .seg-btn").forEach((b) => b.addEventListener("click", () => {
      qsa("#report-filter .seg-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active"); reportsFilter = b.dataset.f; fetchReports();
    }));
    $("reports-reload").addEventListener("click", fetchReports);
  }
  fetchReports();
}
async function fetchReports() {
  const box = $("reports-list");
  box.innerHTML = loadingHtml();
  try {
    // نتفادى الفهرس المركّب (where + orderBy على حقلين مختلفين) — نفس
    // الحل المطبّق بـloadSupport(): نجيب بدون orderBy ونرتّب محلياً
    let q = reportsFilter === "all"
      ? db.collection("reports").limit(80)
      : db.collection("reports").where("status", "==", reportsFilter).limit(80);
    const snap = await q.get();
    box.innerHTML = "";
    if (snap.empty) { box.innerHTML = hintHtml("لا توجد بلاغات هنا 🎉"); return; }
    const docs = snap.docs.slice().sort((a, b) =>
      (tsToDate(b.data().createdAt)?.getTime() || 0) - (tsToDate(a.data().createdAt)?.getTime() || 0)).slice(0, 60);
    for (const doc of docs) {
      const r = { id: doc.id, ...doc.data() };
      const reporter = await getUser(r.reporterUid);
      const row = document.createElement("div");
      row.className = "row";
      row.innerHTML = `
        <div class="stat-ic ${r.status === "open" ? "ic-red" : "ic-green"}" style="width:44px;height:44px;font-size:20px">🚩</div>
        <div class="row-main">
          <div class="row-title">${r.targetType === "user" ? "بلاغ عن مستخدم" : "بلاغ عن مجتمع"} — ${escapeHtml(r.reason || "—")}
            <span class="tag ${r.status === "open" ? "tag-open" : "tag-resolved"}">${r.status === "open" ? "مفتوح" : "معالَج"}</span>
          </div>
          <div class="row-sub">من: ${escapeHtml(reporter.name)} · الهدف: ${escapeHtml(r.targetName || r.targetId)} · ${fmtDate(r.createdAt)}</div>
        </div>`;
      row.onclick = () => openReportModal(r);
      box.appendChild(row);
    }
  } catch (e) { box.innerHTML = errHtml(e); }
}
function openReportModal(r) {
  openModal(`
    <h3>تفاصيل البلاغ</h3>
    <div class="modal-detail">
      <div class="detail-row"><span>النوع</span><b>${r.targetType === "user" ? "مستخدم" : "قناة/كروب"}</b></div>
      <div class="detail-row"><span>السبب</span><b>${escapeHtml(r.reason || "—")}</b></div>
      <div class="detail-row"><span>الهدف</span><b>${escapeHtml(r.targetName || r.targetId)}</b></div>
      <div class="detail-row"><span>التاريخ</span><b>${fmtDate(r.createdAt)}</b></div>
      <div class="detail-row"><span>الحالة</span><b>${r.status === "open" ? "مفتوح 🔴" : "معالَج ✅"}</b></div>
    </div>
    <div class="action-list">
      ${r.status === "open" ? `<button class="btn btn-success" data-ract="resolve">✅ وسم كمُعالَج</button>` : ""}
      ${r.status === "open" ? `<button class="btn btn-ghost" data-ract="reject">✖ رفض البلاغ</button>` : ""}
      ${r.targetType === "user" ? `<button class="btn btn-danger" data-ract="banuser">⛔ حظر المستخدم المبلَّغ عنه</button>` : ""}
      ${r.targetType === "channel" ? `<button class="btn btn-danger" data-ract="banchannel">⛔ حظر القناة/الكروب</button>` : ""}
    </div>
    <div class="modal-actions"><button class="btn btn-ghost" data-close="1">إغلاق</button></div>`);
  qsa("[data-ract]").forEach((b) => b.addEventListener("click", () => reportAction(b.dataset.ract, r)));
}
async function reportAction(act, r) {
  try {
    if (act === "resolve") { await db.collection("reports").doc(r.id).update({ status: "resolved" }); toast("تم وسم البلاغ كمُعالَج ✓", "ok"); }
    if (act === "reject")  { await db.collection("reports").doc(r.id).update({ status: "resolved", rejected: true }); toast("تم رفض البلاغ", "ok"); }
    if (act === "banuser") {
      if (!await confirmAction("حظر المستخدم", "حظر المستخدم المبلَّغ عنه؟", { danger: true, okText: "حظر" })) return;
      await db.collection("users").doc(r.targetId).update({ banned: true });
      await db.collection("reports").doc(r.id).update({ status: "resolved" });
      toast("تم حظر المستخدم ووسم البلاغ ✓", "ok");
    }
    if (act === "banchannel") {
      if (!await confirmAction("حظر المجتمع", "إخفاء القناة/الكروب من البحث؟", { danger: true, okText: "حظر" })) return;
      await db.collection("channels").doc(r.targetId).update({ siteBanned: true });
      await db.collection("reports").doc(r.id).update({ status: "resolved" });
      toast("تم حظر المجتمع ووسم البلاغ ✓", "ok");
    }
    closeModal(); fetchReports(); refreshSidebarBadges();
  } catch (e) { toast("تعذّر التنفيذ: " + (e.code || e.message), "err"); }
}

/* ============================================================
   4) طلبات التوثيق
   ============================================================ */
$("verify-reload").addEventListener("click", loadVerifyRequests);
async function loadVerifyRequests() {
  const box = $("verify-list");
  box.innerHTML = loadingHtml();
  try {
    const snap = await db.collection("users").where("verificationRequest.status", "==", "pending").limit(40).get();
    box.innerHTML = "";
    if (snap.empty) { box.innerHTML = hintHtml("لا توجد طلبات توثيق معلّقة."); return; }
    snap.forEach((doc) => {
      const u = doc.data(); const req = u.verificationRequest || {};
      const card = document.createElement("div");
      card.className = "vcard glass";
      card.innerHTML = `
        <div class="vcard-head">
          <img class="avatar sq" src="${avatarOf(u)}" alt="">
          <div class="row-main">
            <div class="row-title">${escapeHtml(u.name || "—")}</div>
            <div class="row-sub">${u.username ? "@" + escapeHtml(u.username) : ""}</div>
          </div>
        </div>
        <div class="muted">الاسم الكامل المُرسَل: <b style="color:var(--text)">${escapeHtml(req.fullName || "—")}</b></div>
        ${req.photoData ? `<img class="doc" src="${req.photoData}" alt="الوثيقة">` : `<div class="muted" style="padding:10px 0">لا توجد صورة وثيقة مرفقة</div>`}
        <div class="muted" style="margin-bottom:10px">أُرسل: ${fmtDate(req.submittedAt)}</div>
        <div class="vcard-actions">
          <button class="btn btn-success btn-block" data-vapprove="${u.uid}">✔ موافقة</button>
          <button class="btn btn-ghost btn-block" data-vreject="${u.uid}">✖ رفض</button>
        </div>`;
      qs("[data-vapprove]", card).onclick = () => approveVerify(u.uid, true);
      qs("[data-vreject]", card).onclick = () => approveVerify(u.uid, false);
      qs(".doc", card)?.addEventListener("click", (e) => openImageModal(e.target.src));
      box.appendChild(card);
    });
  } catch (e) { box.innerHTML = errHtml(e); }
}
async function approveVerify(uid, approve) {
  try {
    if (approve) {
      await db.collection("users").doc(uid).update({ verified: true, "verificationRequest.status": "approved" });
      toast("تمت الموافقة على التوثيق ✓", "ok");
    } else {
      if (!await confirmAction("رفض الطلب", "رفض طلب التوثيق؟", { okText: "رفض" })) return;
      await db.collection("users").doc(uid).update({ "verificationRequest.status": "rejected" });
      toast("تم رفض الطلب", "ok");
    }
    loadVerifyRequests(); refreshSidebarBadges();
  } catch (e) { toast("تعذّر التنفيذ: " + (e.code || e.message), "err"); }
}
function openImageModal(src) {
  openModal(`<img src="${src}" style="width:100%;border-radius:12px" alt=""><div class="modal-actions"><button class="btn btn-ghost" data-close="1">إغلاق</button></div>`);
}

/* ============================================================
   5) القنوات والكروبات
   ============================================================ */
let channelsFilter = "all";
let channelsInit = false;
function initChannelsView() {
  if (!channelsInit) {
    channelsInit = true;
    $("channel-search").addEventListener("input", debounce((e) => searchChannels(e.target.value.trim()), 300));
    qsa("#channel-filter .seg-btn").forEach((b) => b.addEventListener("click", () => {
      qsa("#channel-filter .seg-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active"); channelsFilter = b.dataset.f; searchChannels($("channel-search").value.trim());
    }));
  }
  searchChannels("");
}
async function searchChannels(term) {
  const list = $("channels-list");
  list.innerHTML = loadingHtml();
  try {
    let items = [];
    if (!term) {
      const snap = await db.collection("channels").orderBy("createdAt", "desc").limit(30).get();
      items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    } else {
      const t = term.toLowerCase();
      const snap = await db.collection("channels").orderBy("nameLower").startAt(t).endAt(t + "\uf8ff").limit(30).get();
      items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    }
    if (channelsFilter !== "all") items = items.filter((c) => (c.type || "channel") === channelsFilter);
    list.innerHTML = "";
    if (!items.length) { list.innerHTML = hintHtml("لا توجد نتائج."); return; }
    items.forEach((c) => list.appendChild(channelRow(c)));
  } catch (e) { list.innerHTML = errHtml(e); }
}
function channelRow(c) {
  const isGroup = c.type === "group";
  const priv = (c.visibility || "public") === "private";
  const row = document.createElement("div");
  row.className = "row";
  row.innerHTML = `
    <img class="avatar sq" src="${c.photo || defaultAvatar(c.name)}" loading="lazy" alt="">
    <div class="row-main">
      <div class="row-title">${escapeHtml(c.name || "—")}
        <span class="tag ${isGroup ? "tag-group" : "tag-channel"}">${isGroup ? "كروب" : "قناة"}</span>
        ${priv ? '<span class="tag tag-muted">🔒 خاص</span>' : ""}
        ${c.siteBanned ? '<span class="tag tag-banned">محظورة</span>' : ""}
      </div>
      <div class="row-sub">${(c.members || []).length} عضو · ${c.username ? "@" + escapeHtml(c.username) : "بدون معرّف"}</div>
    </div>
    <div class="row-aside"><span class="small-btn">إدارة</span></div>`;
  row.onclick = () => openChannelModal(c);
  return row;
}
async function openChannelModal(c) {
  const isGroup = c.type === "group";
  const owner = await getUser(c.owner);
  openModal(`
    <div class="modal-head">
      <img src="${c.photo || defaultAvatar(c.name)}" style="border-radius:14px" alt="">
      <div><h3 style="margin:0">${escapeHtml(c.name || "—")}</h3>
        <div class="muted">${isGroup ? "كروب" : "قناة"} ${c.username ? "· @" + escapeHtml(c.username) : ""}</div></div>
    </div>
    <div class="modal-detail">
      <div class="detail-row"><span>المالك</span><b>${escapeHtml(owner.name)}</b></div>
      <div class="detail-row"><span>عدد الأعضاء</span><b>${(c.members || []).length}</b></div>
      <div class="detail-row"><span>عدد الأدمنية</span><b>${(c.admins || []).length + 1}</b></div>
      <div class="detail-row"><span>الخصوصية</span><b>${(c.visibility || "public") === "private" ? "خاص 🔒" : "عام"}</b></div>
      <div class="detail-row"><span>الوصف</span><b>${escapeHtml(c.desc || "—")}</b></div>
      <div class="detail-row"><span>أُنشئت</span><b>${fmtDate(c.createdAt)}</b></div>
      <div class="detail-row"><span>الحالة</span><b>${c.siteBanned ? "محظورة من الإدارة ⛔" : "ظاهرة"}</b></div>
    </div>
    <div class="action-list">
      <button class="btn btn-ghost" data-cact="${c.siteBanned ? "unban" : "ban"}">${c.siteBanned ? "↩︎ إظهار وإلغاء الحظر" : "⛔ حظر (إخفاء من البحث)"}</button>
      <button class="btn btn-ghost" data-cact="privacy">🔁 تبديل الخصوصية (${(c.visibility || "public") === "private" ? "جعلها عامة" : "جعلها خاصة"})</button>
      <button class="btn btn-danger" data-cact="delete">🗑 حذف نهائي</button>
    </div>
    <div class="modal-actions"><button class="btn btn-ghost" data-close="1">إغلاق</button></div>`);
  qsa("[data-cact]").forEach((b) => b.addEventListener("click", () => channelAction(b.dataset.cact, c)));
}
async function channelAction(act, c) {
  const ref = db.collection("channels").doc(c.id);
  try {
    if (act === "ban")   { await ref.update({ siteBanned: true });  toast("تم حظر المجتمع ⛔", "ok"); c.siteBanned = true; }
    if (act === "unban") { await ref.update({ siteBanned: false }); toast("تم إلغاء الحظر ✓", "ok"); c.siteBanned = false; }
    if (act === "privacy") {
      const next = (c.visibility || "public") === "private" ? "public" : "private";
      await ref.update({ visibility: next }); c.visibility = next; toast("تم تغيير الخصوصية ✓", "ok");
    }
    if (act === "delete") {
      if (!await confirmAction("حذف المجتمع", `حذف "${c.name}" نهائيًا؟ يشمل ذلك جميع بياناته.`, { danger: true, okText: "حذف نهائي" })) return;
      if (c.username) await db.collection("usernames").doc(c.username).delete().catch(() => {});
      await ref.delete(); toast("تم الحذف نهائيًا", "ok");
      closeModal(); searchChannels($("channel-search").value.trim()); return;
    }
    openChannelModal(c); searchChannels($("channel-search").value.trim());
  } catch (e) { toast("تعذّر التنفيذ: " + (e.code || e.message), "err"); }
}

/* ============================================================
   6) الإذاعة والرسائل
   ============================================================ */
let broadcastMode = "all";
let broadcastUser = null;
let broadcastInit = false;
function initBroadcastView() {
  if (!broadcastInit) {
    broadcastInit = true;
    qsa("#broadcast-target .seg-btn").forEach((b) => b.addEventListener("click", () => {
      qsa("#broadcast-target .seg-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active"); broadcastMode = b.dataset.t;
      $("broadcast-one-field").classList.toggle("hidden", broadcastMode !== "one");
      updateBroadcastCount();
    }));
    $("broadcast-user-search").addEventListener("input", debounce(searchBroadcastUser, 300));
    $("broadcast-send").addEventListener("click", sendBroadcast);
  }
  updateBroadcastCount();
  loadBroadcastLog();
}
async function updateBroadcastCount() {
  if (broadcastMode === "one") {
    $("broadcast-count").textContent = broadcastUser ? `سترسل إلى: ${broadcastUser.name}` : "اختر مستخدمًا";
    return;
  }
  $("broadcast-count").textContent = "جارٍ حساب العدد ...";
  try { const n = await countQuery(db.collection("users")); $("broadcast-count").textContent = `سترسل إلى ${n} مستخدم`; }
  catch (_) { $("broadcast-count").textContent = ""; }
}
async function searchBroadcastUser(e) {
  const term = e.target.value.trim();
  const box = $("broadcast-user-results");
  if (!term) { box.innerHTML = ""; return; }
  const t = term.replace(/^@/, "").toLowerCase();
  try {
    const snap = await db.collection("users").orderBy("nameLower").startAt(t).endAt(t + "\uf8ff").limit(10).get();
    box.innerHTML = "";
    snap.forEach((d) => {
      const u = d.data();
      const row = document.createElement("div");
      row.className = "row";
      row.innerHTML = `<img class="avatar" src="${avatarOf(u)}" alt=""><div class="row-main"><div class="row-title">${escapeHtml(u.name)}</div><div class="row-sub">${u.username ? "@" + escapeHtml(u.username) : ""}</div></div>`;
      row.onclick = () => {
        broadcastUser = u;
        $("broadcast-selected").textContent = `✓ تم اختيار: ${u.name}`;
        box.innerHTML = ""; $("broadcast-user-search").value = "";
        updateBroadcastCount();
      };
      box.appendChild(row);
    });
  } catch (_) {}
}
async function sendBroadcast() {
  const text = $("broadcast-text").value.trim();
  if (!text) return toast("اكتب نص الرسالة", "err");
  if (broadcastMode === "one" && !broadcastUser) return toast("اختر مستخدمًا أولًا", "err");
  const label = broadcastMode === "one" ? `المستخدم ${broadcastUser.name}` : "كل المستخدمين";
  if (!await confirmAction("تأكيد الإرسال", `إرسال هذه الرسالة إلى ${label}؟`, { okText: "إرسال" })) return;

  $("broadcast-send").disabled = true;
  toast("جارٍ الإرسال ...");
  try {
    let targets;
    if (broadcastMode === "one") targets = [broadcastUser.uid];
    else targets = (await db.collection("users").get()).docs.map((d) => d.id);

    let sent = 0;
    for (const uid of targets) {
      if (uid === S.uid) continue;
      if (await sendSupportMessage(uid, text)) sent++;
    }
    // حفظ سجل الإذاعة داخل siteConfig (مسموح للإدارة بالـ Rules)
    await db.collection("siteConfig").doc("broadcastLog").set({
      items: FV.arrayUnion({ text, mode: broadcastMode, count: sent, at: Date.now() }),
    }, { merge: true }).catch(() => {});

    toast(`تم الإرسال إلى ${sent} مستخدم ✓`, "ok");
    $("broadcast-text").value = "";
    broadcastUser = null; $("broadcast-selected").textContent = "";
    loadBroadcastLog();
  } catch (e) { toast("تعذّر الإرسال: " + (e.code || e.message), "err"); }
  $("broadcast-send").disabled = false;
}
async function loadBroadcastLog() {
  const box = $("broadcast-log");
  box.innerHTML = loadingHtml();
  try {
    const d = await db.collection("siteConfig").doc("broadcastLog").get();
    const items = (d.exists ? (d.data().items || []) : []).slice().reverse().slice(0, 20);
    box.innerHTML = "";
    if (!items.length) { box.innerHTML = hintHtml("لا يوجد سجل بعد."); return; }
    items.forEach((it) => {
      const row = document.createElement("div");
      row.className = "row";
      row.style.cursor = "default";
      row.innerHTML = `
        <div class="stat-ic ic-blue" style="width:42px;height:42px;font-size:18px">📨</div>
        <div class="row-main">
          <div class="row-title">${escapeHtml(it.text.slice(0, 70))}${it.text.length > 70 ? "…" : ""}</div>
          <div class="row-sub">${it.mode === "one" ? "رسالة فردية" : "إذاعة عامة"} · ${it.count} مستلم · ${fmtDate(it.at)}</div>
        </div>`;
      box.appendChild(row);
    });
  } catch (e) { box.innerHTML = errHtml(e); }
}

/* ============================================================
   7) الإشعارات المنبثقة (تُخزَّن في siteConfig/popup)
   ملاحظة: لعرضها للمستخدمين، يقرأ التطبيق siteConfig/popup ويعرض
   الإشعار إن كان active=true وضمن نطاق التاريخ (كود بسيط بالتطبيق).
   ============================================================ */
let popupInit = false;
function loadPopup() {
  if (!popupInit) {
    popupInit = true;
    $("popup-save").addEventListener("click", savePopup);
    $("popup-preview-live").addEventListener("click", previewPopupLive);
    ["popup-title", "popup-body", "popup-image", "popup-btn-label", "popup-btn-url"].forEach((id) =>
      $(id).addEventListener("input", renderPopupPreview));
    $("popup-active").addEventListener("change", renderPopupPreview);
  }
  db.collection("siteConfig").doc("popup").get().then((d) => {
    const p = d.exists ? d.data() : {};
    $("popup-active").checked = !!p.active;
    $("popup-title").value = p.title || "";
    $("popup-body").value = p.body || "";
    $("popup-image").value = p.image || "";
    $("popup-btn-label").value = p.btnLabel || "";
    $("popup-btn-url").value = p.btnUrl || "";
    if (p.startAt) $("popup-start").value = toLocalInput(p.startAt);
    if (p.endAt) $("popup-end").value = toLocalInput(p.endAt);
    renderPopupPreview();
  }).catch(() => renderPopupPreview());
}
function toLocalInput(ms) {
  const d = new Date(ms); d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}
function renderPopupPreview() {
  const title = $("popup-title").value.trim();
  const body = $("popup-body").value.trim();
  const image = $("popup-image").value.trim();
  const btn = $("popup-btn-label").value.trim();
  if (!title && !body) { $("popup-preview").innerHTML = `<div class="muted">أدخل بيانات الإشعار لعرض المعاينة.</div>`; return; }
  $("popup-preview").innerHTML = `
    <div class="pp-box">
      ${image ? `<img src="${escapeHtml(image)}" alt="" onerror="this.style.display='none'">` : ""}
      <div class="pp-body">
        <h4>${escapeHtml(title || "العنوان")}</h4>
        <p>${escapeHtml(body || "نص الإشعار")}</p>
        ${btn ? `<button class="btn btn-primary btn-block">${escapeHtml(btn)}</button>` : ""}
      </div>
    </div>`;
}
/* معاينة حية: تعرض الإشعار للأدمن تمامًا كما سيظهر للمستخدم داخل التطبيق —
   مبنية من قيم النموذج الحالية مباشرةً، بدون حفظ ولا انتظار. */
function previewPopupLive() {
  const p = {
    title: $("popup-title").value.trim(),
    body: $("popup-body").value.trim(),
    image: $("popup-image").value.trim(),
    btnLabel: $("popup-btn-label").value.trim(),
    btnUrl: $("popup-btn-url").value.trim(),
  };
  if (!p.title && !p.body && !p.image) return toast("أدخل بيانات الإشعار أولًا", "err");

  // أنماط مطابقة لما يعرضه التطبيق (app.js → renderPopup)
  if (!document.getElementById("live-popup-style")) {
    const st = document.createElement("style");
    st.id = "live-popup-style";
    st.textContent = `
      .live-popup-overlay{position:fixed;inset:0;background:rgba(0,0,0,.6);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;animation:lpFade .2s ease}
      .live-popup-box{background:var(--surface-solid);color:var(--text);border:1px solid var(--line);border-radius:20px;max-width:340px;width:100%;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.45);animation:lpPop .25s ease;position:relative}
      .live-popup-box img{width:100%;display:block;max-height:200px;object-fit:cover}
      .live-popup-body{padding:20px;text-align:center}
      .live-popup-body h3{margin:0 0 8px;font-size:18px}
      .live-popup-body p{margin:0 0 16px;color:var(--text-2);font-size:14px;line-height:1.7}
      .live-popup-btns{display:flex;flex-direction:column;gap:9px}
      .live-popup-btns a,.live-popup-btns button{display:block;width:100%;padding:12px;border-radius:12px;border:0;font-size:14.5px;font-weight:600;cursor:pointer;font-family:inherit;text-decoration:none;text-align:center}
      .live-popup-primary{background:linear-gradient(135deg,var(--accent),var(--accent-2));color:#fff}
      .live-popup-ghost{background:transparent;color:var(--text-2);border:1px solid var(--line)!important}
      .live-popup-tag{position:absolute;top:10px;inset-inline-start:10px;background:var(--warning);color:#1a1205;font-size:10.5px;font-weight:800;padding:3px 9px;border-radius:20px}
      @keyframes lpFade{from{opacity:0}to{opacity:1}}
      @keyframes lpPop{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}`;
    document.head.appendChild(st);
  }

  const overlay = document.createElement("div");
  overlay.className = "live-popup-overlay";
  const hasBtn = p.btnLabel && p.btnUrl;
  overlay.innerHTML = `
    <div class="live-popup-box">
      <span class="live-popup-tag">معاينة</span>
      ${p.image ? `<img src="${escapeHtml(p.image)}" alt="" onerror="this.style.display='none'">` : ""}
      <div class="live-popup-body">
        ${p.title ? `<h3>${escapeHtml(p.title)}</h3>` : ""}
        ${p.body ? `<p>${escapeHtml(p.body)}</p>` : ""}
        <div class="live-popup-btns">
          ${hasBtn ? `<a class="live-popup-primary" href="${escapeHtml(p.btnUrl)}" target="_blank" rel="noopener">${escapeHtml(p.btnLabel)}</a>` : ""}
          <button class="live-popup-ghost" id="live-popup-close">${hasBtn ? "إغلاق" : "حسناً"}</button>
        </div>
      </div>
    </div>`;
  const close = () => overlay.remove();
  overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
  document.body.appendChild(overlay);
  overlay.querySelector("#live-popup-close").addEventListener("click", close);
}

async function savePopup() {
  const data = {
    active: $("popup-active").checked,
    title: $("popup-title").value.trim(),
    body: $("popup-body").value.trim(),
    image: $("popup-image").value.trim(),
    btnLabel: $("popup-btn-label").value.trim(),
    btnUrl: $("popup-btn-url").value.trim(),
    startAt: $("popup-start").value ? new Date($("popup-start").value).getTime() : null,
    endAt: $("popup-end").value ? new Date($("popup-end").value).getTime() : null,
    version: Date.now(), // لتمييز الإشعار الجديد على طرف التطبيق
    updatedAt: FV.serverTimestamp(),
  };
  if (data.active && !data.title && !data.body) return toast("أدخل عنوانًا أو نصًا", "err");
  try {
    await db.collection("siteConfig").doc("popup").set(data, { merge: true });
    toast("تم حفظ الإشعار المنبثق ✓", "ok");
  } catch (e) { toast("تعذّر الحفظ: " + (e.code || e.message), "err"); }
}

/* ============================================================
   8) الدعم والمحادثات (chats التي حساب الإدارة طرف فيها)
   ============================================================ */
async function loadSupport() {
  const box = $("support-list");
  box.innerHTML = loadingHtml();
  try {
    // array-contains فقط (بدون orderBy) لتفادي الحاجة لفهرس مركّب، ثم نرتّب محليًا
    const snap = await db.collection("chats").where("members", "array-contains", S.uid).limit(60).get();
    let chats = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    chats.sort((a, b) => (tsToDate(b.lastTime)?.getTime() || 0) - (tsToDate(a.lastTime)?.getTime() || 0));
    box.innerHTML = "";
    if (!chats.length) { box.innerHTML = hintHtml("لا توجد محادثات دعم بعد."); return; }
    for (const c of chats) {
      const peerId = (c.members || []).find((m) => m !== S.uid);
      if (!peerId) continue;
      const peer = await getUser(peerId);
      const unread = (c.unread && c.unread[S.uid]) || 0;
      const row = document.createElement("div");
      row.className = "row";
      row.innerHTML = `
        <img class="avatar" src="${avatarOf(peer)}" loading="lazy" alt="">
        <div class="row-main">
          <div class="row-title">${escapeHtml(peer.name)} ${verifiedBadge(peer)} ${unread ? `<span class="tag tag-open">${unread} جديدة</span>` : ""}</div>
          <div class="row-sub">${escapeHtml((c.lastMessage && c.lastMessage.text) || "—")} · ${fmtLastSeen(c.lastTime)}</div>
        </div>`;
      row.onclick = () => openSupportChat(peerId, peer, c.id);
      box.appendChild(row);
    }
  } catch (e) { box.innerHTML = errHtml(e); }
}
async function openSupportChat(peerId, peer, chatId) {
  openModal(`
    <div class="modal-head"><img src="${avatarOf(peer)}" alt=""><div><h3 style="margin:0">${escapeHtml(peer.name)}</h3><div class="muted">${peer.username ? "@" + escapeHtml(peer.username) : ""}</div></div></div>
    <div id="sc-msgs" style="max-height:44vh;overflow-y:auto;display:flex;flex-direction:column;gap:8px;margin-bottom:12px">${loadingHtml()}</div>
    <div class="row-inline">
      <input id="sc-input" class="input" placeholder="اكتب ردًا ...">
      <button id="sc-send" class="btn btn-primary">إرسال</button>
    </div>
    <div class="modal-actions"><button class="btn btn-ghost" data-close="1">إغلاق</button></div>`);
  // تحميل آخر الرسائل
  try {
    const msnap = await db.collection("chats").doc(chatId).collection("messages").orderBy("time", "desc").limit(25).get();
    const msgs = msnap.docs.map((d) => d.data()).reverse();
    const wrap = $("sc-msgs"); wrap.innerHTML = "";
    if (!msgs.length) wrap.innerHTML = `<div class="muted">لا رسائل.</div>`;
    msgs.forEach((m) => {
      const mine = m.senderId === S.uid;
      const b = document.createElement("div");
      b.style.cssText = `align-self:${mine ? "flex-start" : "flex-end"};max-width:78%;padding:9px 13px;border-radius:14px;font-size:14px;background:${mine ? "var(--accent)" : "var(--surface-solid)"};color:${mine ? "#fff" : "var(--text)"};border:1px solid var(--line)`;
      b.textContent = m.text || (m.type === "image" ? "📷 صورة" : m.type === "audio" ? "🎤 صوت" : "📄 ملف");
      wrap.appendChild(b);
    });
    wrap.scrollTop = wrap.scrollHeight;
  } catch (e) { $("sc-msgs").innerHTML = errHtml(e); }
  $("sc-send").onclick = async () => {
    const t = $("sc-input").value.trim(); if (!t) return;
    $("sc-send").disabled = true;
    if (await sendSupportMessage(peerId, t)) { $("sc-input").value = ""; closeModal(); toast("تم إرسال الرد ✓", "ok"); }
    else $("sc-send").disabled = false;
  };
}
$("support-reload").addEventListener("click", loadSupport);

// إزالة إدارية آمنة — تستدعي الخادم (يحذف السرّ فعلياً من المجموعة
// المحمية totpSecrets) بدل كتابة مباشرة على حقول ما عادت موجودة
// بمستند users بعد إصلاح ثغرة قراءة السرّ.
async function adminRemoveTotp(targetUid, targetName) {
  const idToken = await auth.currentUser.getIdToken();
  const r = await fetch(`${OTP_API_BASE}/api/totp`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "admin_remove", idToken, targetUid }),
  });
  if (!r.ok) throw new Error("فشل الطلب بالخادم");
  toast(`تمت إزالة التحقق بخطوتين عن "${targetName}" ✓`, "ok");
}

/* ============================================================
   دعم التحقق بخطوتين — قسم مخصص لفرز طلبات فقدان الوصول لتطبيق
   المصادقة عن الدعم العام. يعتمد على العلامة الدائمة
   totpSupportRequested (تُضاف تلقائياً من زر "فقدت وصولي..." بالتطبيق)
   ============================================================ */
async function loadTotpSupport() {
  const box = $("totp-support-list");
  box.innerHTML = loadingHtml();
  try {
    // قاعدة Firestore تتطلب إن الإدمن يكون ضمن members بالاستعلام نفسه
    // (مو بس بالمستندات المرجعة) — نفس شرط loadSupport بالضبط. نجيب
    // محادثات الإدمن (يحقق شرط الصلاحية) ونفلتر التحقق بخطوتين محلياً.
    const snap = await db.collection("chats").where("members", "array-contains", S.uid).limit(200).get();
    let chats = snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((c) => c.totpSupportRequested === true);
    chats.sort((a, b) => (tsToDate(b.lastTime)?.getTime() || 0) - (tsToDate(a.lastTime)?.getTime() || 0));
    box.innerHTML = "";
    if (!chats.length) { box.innerHTML = hintHtml("ماكو طلبات دعم للتحقق بخطوتين حالياً."); return; }
    console.log("[totp-support] عدد الطلبات الموجودة:", chats.length, chats);
    let renderedCount = 0;
    for (const c of chats) {
      try {
        const peerId = (c.members || []).find((m) => m !== S.uid);
        if (!peerId) {
          console.warn("[totp-support] محادثة اختبار (نفس الحساب بالطرفين):", c);
          const row = document.createElement("div");
          row.className = "row";
          row.innerHTML = `<div class="row-main"><div class="row-title">⚠️ محادثة اختبار</div>
            <div class="row-sub">هذي التذكرة اترسلت وأنت مسجّل دخول بحساب الإدمن نفسه — جرّبها من حساب مستخدم عادي ثاني لتجربة حقيقية.</div></div>`;
          box.appendChild(row);
          renderedCount++;
          continue;
        }
      const peer = await getUser(peerId);
      const joined = tsToDate(peer.createdAt);
      const joinedStr = joined ? joined.toLocaleDateString("ar-IQ", { year: "numeric", month: "long", day: "numeric" }) : "غير معروف";
      const sessions = Array.isArray(peer.sessions) ? peer.sessions : [];
      const lastSession = sessions[sessions.length - 1];
      const deviceInfo = lastSession ? `${lastSession.os || "؟"} · ${lastSession.browser || "؟"} · ${lastSession.type || "؟"}` : "ماكو جلسات مسجّلة";
      const stillEnabled = !!peer.totpEnabled;
      const row = document.createElement("div");
      row.className = "row";
      row.innerHTML = `
        <img class="avatar" src="${avatarOf(peer)}" loading="lazy" alt="">
        <div class="row-main">
          <div class="row-title">${escapeHtml(peer.name)} ${verifiedBadge(peer)}
            <span class="tag ${stillEnabled ? "tag-open" : "tag-resolved"}">${stillEnabled ? "التحقق لسه مفعّل" : "تمت الإزالة مسبقاً"}</span>
          </div>
          <div class="row-sub">${peer.username ? "@" + escapeHtml(peer.username) : "بدون معرّف"} · عضو منذ ${joinedStr}</div>
          <div class="row-sub">آخر جهاز: ${escapeHtml(deviceInfo)}</div>
          <div class="row-sub">${escapeHtml((c.lastMessage && c.lastMessage.text) || "—")} · ${fmtLastSeen(c.lastTime)}</div>
        </div>
        <div class="row-aside">
          <button class="btn btn-ghost" data-act="chat">المحادثة</button>
          ${stillEnabled ? `<button class="btn btn-danger" data-act="remove">إزالة التحقق</button>` : ""}
        </div>`;
      row.querySelector('[data-act="chat"]').onclick = () => { location.hash = "totp-ticket"; navigate("totp-ticket"); openTotpTicketDetail(c, peer); };
      const removeBtn = row.querySelector('[data-act="remove"]');
      if (removeBtn) removeBtn.onclick = async () => {
        if (!confirm(`متأكد تحقّقت من هوية "${peer.name}" فعلياً (بالمحادثة)؟ إزالة التحقق بخطوتين تشيل طبقة حماية حقيقية عن حسابه.`)) return;
        try {
          await adminRemoveTotp(peerId, peer.name);
          loadTotpSupport();
        } catch (e) { toast("تعذّر التنفيذ: " + (e.code || e.message), "err"); }
      };
      box.appendChild(row);
      renderedCount++;
      } catch (itemErr) {
        console.error("[totp-support] فشل عرض عنصر:", c, itemErr);
      }
    }
    if (!renderedCount) {
      box.innerHTML = hintHtml(`القائمة فيها ${chats.length} طلب بس صار خطأ بعرضهم — افتح الكونسول (F12) وشوف رسائل [totp-support] للتفاصيل.`);
    }
  } catch (e) { box.innerHTML = errHtml(e); }
}
$("totp-support-reload").addEventListener("click", loadTotpSupport);

/* ============================================================
   كل حسابات التحقق بخطوتين — نظرة شاملة (مو بس اللي راسلوا الدعم).
   استعلام مباشر على users (صلاحية القراءة عامة signedIn()، ماكو قيد
   members هنا لأنها مو محادثة) — يعرض سجل أجهزة أوسع لكل حساب.
   ============================================================ */
async function loadTotpAccounts() {
  const box = $("totp-accounts-list");
  box.innerHTML = loadingHtml();
  try {
    const snap = await db.collection("users").where("totpEnabled", "==", true).limit(200).get();
    const users = snap.docs.map((d) => d.data());
    box.innerHTML = "";
    if (!users.length) { box.innerHTML = hintHtml("ماكو حسابات مفعّل فيها التحقق بخطوتين حالياً."); return; }
    for (const u of users) {
      const joined = tsToDate(u.createdAt);
      const joinedStr = joined ? joined.toLocaleDateString("ar-IQ", { year: "numeric", month: "long", day: "numeric" }) : "غير معروف";
      const sessions = Array.isArray(u.sessions) ? u.sessions.slice(-5).reverse() : [];
      const sessionsHtml = sessions.length
        ? sessions.map((s) => `<span class="tag" style="margin-inline-end:5px">${escapeHtml(`${s.os || "؟"} · ${s.browser || "؟"} · ${s.type || "؟"}`)}</span>`).join("")
        : `<span class="muted">ماكو جلسات مسجّلة</span>`;
      const row = document.createElement("div");
      row.className = "row";
      row.style.flexWrap = "wrap";
      row.innerHTML = `
        <img class="avatar" src="${avatarOf(u)}" loading="lazy" alt="">
        <div class="row-main">
          <div class="row-title">${escapeHtml(u.name)} ${verifiedBadge(u)}</div>
          <div class="row-sub">${u.username ? "@" + escapeHtml(u.username) : "بدون معرّف"} · ${escapeHtml(u.phone || "بدون رقم")} · عضو منذ ${joinedStr}</div>
          <div style="margin-top:6px">${sessionsHtml}</div>
        </div>
        <div class="row-aside">
          <button class="btn btn-danger" data-act="remove">إزالة التحقق</button>
        </div>`;
      row.querySelector('[data-act="remove"]').onclick = async () => {
        if (!confirm(`متأكد تحقّقت من هوية "${u.name}" فعلياً؟ إزالة التحقق بخطوتين تشيل طبقة حماية حقيقية عن حسابه.`)) return;
        try {
          await adminRemoveTotp(u.uid, u.name);
          loadTotpAccounts();
        } catch (e) { toast("تعذّر التنفيذ: " + (e.code || e.message), "err"); }
      };
      box.appendChild(row);
    }
  } catch (e) { box.innerHTML = errHtml(e); }
}
$("totp-accounts-reload").addEventListener("click", loadTotpAccounts);

/* ============================================================
   صفحة "الدعم" — تفاصيل طلب استرداد واحد بكل السياق اللازم لاتخاذ
   قرار: بيانات صاحب الطلب، سجل أجهزته، إجابات نموذج التحقق من الهوية
   اللي عبّاها، والمحادثة الكاملة. موافقة = إزالة فعلية + رسالة تأكيد.
   رفض = رسالة توضيحية، الحماية تبقى مفعّلة.
   ============================================================ */
async function openTotpTicketDetail(chat, peer) {
  const box = $("totp-ticket-detail");
  box.innerHTML = loadingHtml();
  const joined = tsToDate(peer.createdAt);
  const joinedStr = joined ? joined.toLocaleDateString("ar-IQ", { year: "numeric", month: "long", day: "numeric" }) : "غير معروف";
  const sessions = Array.isArray(peer.sessions) ? peer.sessions.slice(-8).reverse() : [];
  const sessionsHtml = sessions.length
    ? sessions.map((s) => `<span class="tag" style="margin-inline-end:5px;margin-bottom:5px;display:inline-block">${escapeHtml(`${s.os || "؟"} · ${s.browser || "؟"} · ${s.type || "؟"}`)}</span>`).join("")
    : `<span class="muted">ماكو جلسات مسجّلة</span>`;
  const a = chat.totpRequestAnswers || null;
  const status = chat.totpRequestStatus || "pending";
  const statusLabel = status === "approved" ? "✅ تمت الموافقة" : status === "rejected" ? "❌ مرفوض" : "⏳ بانتظار القرار";
  const stillEnabled = !!peer.totpEnabled;

  box.innerHTML = `
    <div class="panel glass" style="margin-bottom:14px">
      <div class="panel-head" style="align-items:flex-start">
        <div style="display:flex;gap:12px;align-items:center">
          <img class="avatar" style="width:52px;height:52px" src="${avatarOf(peer)}" alt="">
          <div>
            <h3 style="margin:0">${escapeHtml(peer.name)} ${verifiedBadge(peer)}</h3>
            <div class="muted">${peer.username ? "@" + escapeHtml(peer.username) : "بدون معرّف"} · عضو منذ ${joinedStr}</div>
          </div>
        </div>
        <span class="tag ${status === "approved" ? "tag-resolved" : status === "rejected" ? "tag-open" : ""}">${statusLabel}</span>
      </div>
      <div class="form-body">
        <div class="detail-row"><span>رقم الهاتف</span><b dir="ltr">${escapeHtml(peer.phone || "—")}</b></div>
        <div class="detail-row"><span>حالة التحقق بخطوتين الآن</span><b>${stillEnabled ? "لسه مفعّل" : "متعطّل بالفعل"}</b></div>
        <div class="detail-row"><span>سجل الأجهزة (آخر ٨ جلسات)</span></div>
        <div style="padding:4px 0 8px">${sessionsHtml}</div>
      </div>
    </div>

    ${a ? `
    <div class="panel glass" style="margin-bottom:14px">
      <div class="panel-head"><h3>إجابات نموذج التحقق من الهوية</h3></div>
      <div class="form-body">
        <div class="detail-row"><span>الاسم اللي كتبه</span><b>${escapeHtml(a.name || "—")}</b></div>
        <div class="detail-row"><span>المعرّف اللي كتبه</span><b dir="ltr">@${escapeHtml(a.username || "—")}</b></div>
        <div class="detail-row"><span>الهاتف اللي كتبه</span><b dir="ltr">${escapeHtml(a.phone || "—")}</b></div>
        <div class="detail-row"><span>تاريخ الانضمام (تقديره)</span><b>${escapeHtml(a.approxJoinDate || "—")}</b></div>
        <div class="detail-row"><span>الجهاز المعتاد</span><b>${escapeHtml(a.device || "—")}</b></div>
        ${a.details ? `<div class="detail-row" style="flex-direction:column;align-items:flex-start;gap:6px"><span>تفاصيل إضافية</span><div>${escapeHtml(a.details)}</div></div>` : ""}
        <p class="muted" style="margin-top:8px;font-size:12px">💡 قارن هذي الإجابات ببيانات الحساب الفعلية أعلاه — تطابق الاسم/المعرف/الهاتف مؤشر قوي على صحة الهوية.</p>
      </div>
    </div>` : ""}

    <div class="panel glass" style="margin-bottom:14px">
      <div class="panel-head"><h3>المحادثة</h3></div>
      <div id="tt-msgs" style="padding:14px;max-height:40vh;overflow-y:auto;display:flex;flex-direction:column;gap:8px">${loadingHtml()}</div>
      <div class="row-inline" style="padding:0 14px 14px">
        <input id="tt-input" class="input" placeholder="اكتب رداً...">
        <button id="tt-send" class="btn btn-primary">إرسال</button>
      </div>
    </div>

    <div class="panel glass">
      <div class="form-body" style="display:flex;gap:10px;flex-wrap:wrap">
        ${stillEnabled ? `<button id="tt-approve" class="btn btn-primary" style="flex:1">✅ موافقة — إزالة التحقق بخطوتين</button>` : `<div class="muted">التحقق بخطوتين متعطّل بالفعل بهذا الحساب.</div>`}
        <button id="tt-reject" class="btn btn-ghost" style="flex:1">❌ رفض الطلب</button>
      </div>
    </div>`;

  try {
    const msnap = await db.collection("chats").doc(chat.id).collection("messages").orderBy("time", "desc").limit(30).get();
    const msgs = msnap.docs.map((d) => d.data()).reverse();
    const wrap = $("tt-msgs"); wrap.innerHTML = "";
    if (!msgs.length) wrap.innerHTML = `<div class="muted">لا رسائل.</div>`;
    msgs.forEach((m) => {
      const mine = m.senderId === S.uid;
      const b = document.createElement("div");
      b.style.cssText = `align-self:${mine ? "flex-start" : "flex-end"};max-width:82%;padding:9px 13px;border-radius:14px;font-size:13.5px;white-space:pre-wrap;background:${mine ? "var(--accent)" : "var(--surface-solid)"};color:${mine ? "#fff" : "var(--text)"};border:1px solid var(--line)`;
      b.textContent = m.text || (m.type === "image" ? "📷 صورة" : m.type === "audio" ? "🎤 صوت" : "📄 ملف");
      wrap.appendChild(b);
    });
    wrap.scrollTop = wrap.scrollHeight;
  } catch (e) { $("tt-msgs").innerHTML = errHtml(e); }

  $("tt-send").onclick = async () => {
    const t = $("tt-input").value.trim(); if (!t) return;
    $("tt-send").disabled = true;
    if (await sendSupportMessage(peer.uid, t)) { $("tt-input").value = ""; openTotpTicketDetail(chat, peer); }
    $("tt-send").disabled = false;
  };
  const approveBtn = $("tt-approve");
  if (approveBtn) approveBtn.onclick = async () => {
    if (!confirm(`متأكد راجعت المعلومات وتطابقت الهوية؟ راح تُزال حماية التحقق بخطوتين عن حساب "${peer.name}" فعلياً.`)) return;
    try {
      await adminRemoveTotp(peer.uid, peer.name);
      await db.collection("chats").doc(chat.id).update({ totpRequestStatus: "approved" });
      await sendSupportMessage(peer.uid, "✅ تمّت الموافقة على طلبك — تم إزالة التحقق بخطوتين عن حسابك. تقدر تدخل حسابك عادي الحين، وننصحك تفعّله من جديد لاحقاً لحماية أفضل.");
      toast("تمت الموافقة والإزالة ✓", "ok");
      navigate("totp-support");
    } catch (e) { toast("تعذّر التنفيذ: " + (e.code || e.message), "err"); }
  };
  $("tt-reject").onclick = async () => {
    if (!confirm("رفض الطلب؟ الحماية تبقى مفعّلة، وبيوصل المستخدم رسالة توضيحية.")) return;
    try {
      await db.collection("chats").doc(chat.id).update({ totpRequestStatus: "rejected" });
      await sendSupportMessage(peer.uid, "❌ ما قدرنا نتأكد من هويتك بالمعلومات المرسلة. تواصل معنا مرة ثانية بمعلومات إضافية تثبت ملكيتك للحساب.");
      toast("تم رفض الطلب", "ok");
      navigate("totp-support");
    } catch (e) { toast("تعذّر التنفيذ: " + (e.code || e.message), "err"); }
  };
}

/* ============================================================
   9) الكلمات المحظورة (siteConfig/bannedWords)
   ============================================================ */
let bannedWords = [];
let wordsInit = false;
function loadBannedWords() {
  if (!wordsInit) {
    wordsInit = true;
    $("word-add").addEventListener("click", addWord);
    $("word-input").addEventListener("keydown", (e) => { if (e.key === "Enter") addWord(); });
  }
  db.collection("siteConfig").doc("bannedWords").get().then((d) => {
    bannedWords = (d.exists && Array.isArray(d.data().list)) ? d.data().list : [];
    renderWords();
  }).catch(() => { bannedWords = []; renderWords(); });
}
function renderWords() {
  const box = $("words-chips");
  if (!bannedWords.length) { box.innerHTML = `<div class="muted">لا توجد كلمات محظورة بعد.</div>`; return; }
  box.innerHTML = "";
  bannedWords.forEach((w, i) => {
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.innerHTML = `${escapeHtml(w)} <button title="حذف">✕</button>`;
    chip.querySelector("button").onclick = () => removeWord(i);
    box.appendChild(chip);
  });
}
async function addWord() {
  const w = $("word-input").value.trim().toLowerCase();
  if (!w) return;
  if (bannedWords.includes(w)) { toast("الكلمة موجودة أصلًا", "err"); return; }
  bannedWords.push(w);
  $("word-input").value = "";
  renderWords();
  await saveWords();
}
async function removeWord(i) {
  bannedWords.splice(i, 1);
  renderWords();
  await saveWords();
}
async function saveWords() {
  try { await db.collection("siteConfig").doc("bannedWords").set({ list: bannedWords, updatedAt: FV.serverTimestamp() }); toast("تم الحفظ ✓", "ok"); }
  catch (e) { toast("تعذّر الحفظ: " + (e.code || e.message), "err"); }
}

/* ============================================================
   10) إعدادات النظام (siteConfig/main)
   ============================================================ */
let settingsInit = false;
function loadSettings() {
  if (!settingsInit) {
    settingsInit = true;
    $("settings-save").addEventListener("click", saveSettings);
    $("theme-reset").addEventListener("click", () => { $("theme-accent").value = "#2E6BFF"; $("theme-accent2").value = "#1B4FD6"; });
  }
  db.collection("siteConfig").doc("main").get().then((d) => {
    const cfg = d.exists ? d.data() : {};
    $("maintenance-toggle").checked = !!cfg.maintenanceMode;
    $("maintenance-msg").value = cfg.maintenanceMessage || "";
    $("theme-accent").value = (cfg.theme && cfg.theme.accent) || "#2E6BFF";
    $("theme-accent2").value = (cfg.theme && cfg.theme.accent2) || "#1B4FD6";
    $("welcome-msg").value = cfg.welcomeMessage || "مرحباً فيك بأوروك 👋 إذا عندك أي استفسار أو مشكلة، تواصل معنا هنا مباشرة وبنرد عليك بأقرب وقت.";
  }).catch(() => {});
}
async function saveSettings() {
  const accent = $("theme-accent").value, accent2 = $("theme-accent2").value;
  try {
    await db.collection("siteConfig").doc("main").set({
      maintenanceMode: $("maintenance-toggle").checked,
      maintenanceMessage: $("maintenance-msg").value.trim() || "نعمل على تحسين التطبيق، نرجع بأسرع وقت 🛠️",
      theme: { accent, accent2 },
      welcomeMessage: $("welcome-msg").value.trim() || "مرحباً فيك بأوروك 👋",
      updatedAt: FV.serverTimestamp(),
    }, { merge: true });
    // نعكس اللون على اللوحة نفسها فورًا
    document.documentElement.style.setProperty("--accent", accent);
    document.documentElement.style.setProperty("--accent-2", accent2);
    toast("تم حفظ الإعدادات ✓ (تنعكس على الجميع فورًا)", "ok");
  } catch (e) { toast("تعذّر الحفظ: " + (e.code || e.message), "err"); }
}

/* ============================================================
   شارات الشريط الجانبي (بلاغات + طلبات توثيق)
   ============================================================ */
async function refreshSidebarBadges() {
  try {
    const r = await countQuery(db.collection("reports").where("status", "==", "open"));
    const b = $("badge-reports"); b.textContent = r; b.classList.toggle("hidden", !r);
  } catch (_) {}
  try {
    const v = await countQuery(db.collection("users").where("verificationRequest.status", "==", "pending"));
    const b = $("badge-verify"); b.textContent = v; b.classList.toggle("hidden", !v);
  } catch (_) {}
  try {
    const s = await db.collection("chats").where("members", "array-contains", S.uid).limit(200).get();
    const t = s.docs.filter((d) => d.data().totpSupportRequested === true).length;
    const b = $("badge-totp-support"); b.textContent = t; b.classList.toggle("hidden", !t);
  } catch (_) {}
}
