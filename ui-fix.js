/* ═══════════════════════════════════════════════════════════
   ui-fix.js — استقرار الواجهة (منع وميض/اختفاء القوائم والشاشات)
   يُحمَّل بعد app.js و enhancements.js ولا يغيّر أي منطق أعمال.
   يعالج:
   1) النقرات المكرّرة (ghost click / touch + click) التي تُغلق
      القائمة المنسدلة فوراً بعد فتحها.
   2) إغلاق القائمة بواسطة نفس النقرة التي فتحتها.
   3) popstate الفوري الذي يُغلق شاشة الإعدادات بعد فتحها.
   ═══════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  var DUP_MS = 450;      // نافذة النقرة المكرّرة
  var NAV_GUARD_MS = 500; // نافذة حماية الشاشة المفتوحة حديثاً

  function byId(id) { return document.getElementById(id); }
  function isOpen(el) { return !!el && !el.classList.contains("hidden"); }

  /* ─── 1) منع النقرة المكرّرة على نفس العنصر ─── */
  var lastTarget = null, lastTime = 0;
  document.addEventListener(
    "click",
    function (e) {
      var now = e.timeStamp || Date.now();
      var t = e.target;
      if (lastTarget && (t === lastTarget || (t.closest && lastTarget.contains && lastTarget.contains(t))) && now - lastTime < DUP_MS) {
        e.stopImmediatePropagation();
        e.preventDefault();
        return;
      }
      lastTarget = t;
      lastTime = now;
    },
    true
  );

  /* ─── 2) تثبيت القوائم المنسدلة ─── */
  var MENUS = [
    { btn: "header-menu-btn", dd: "main-dropdown" },
    { btn: "chat-menu-btn", dd: "chat-dropdown" },
  ];

  function hardenMenu(pair) {
    var btn = byId(pair.btn), dd = byId(pair.dd);
    if (!btn || !dd) return;

    var wasOpen = false, openedAt = 0;

    // نقرأ الحالة قبل أن تعمل معالجات app.js
    btn.addEventListener("pointerdown", function () { wasOpen = isOpen(dd); }, true);
    btn.addEventListener("click", function () { wasOpen = isOpen(dd); }, true);

    // بعد انتهاء كل المعالجات نفرض الحالة الصحيحة (فتح/إغلاق مرة واحدة فقط)
    btn.addEventListener("click", function () {
      var shouldOpen = !wasOpen;
      openedAt = shouldOpen ? Date.now() : 0;
      var apply = function () {
        dd.classList.toggle("hidden", !shouldOpen);
      };
      apply();
      requestAnimationFrame(apply);
      setTimeout(apply, 80);
    });

    // نمنع أي إغلاق طائش خلال أول لحظات الفتح
    var mo = new MutationObserver(function () {
      if (!dd.classList.contains("hidden")) return;
      if (openedAt && Date.now() - openedAt < 220) dd.classList.remove("hidden");
    });
    mo.observe(dd, { attributes: true, attributeFilter: ["class"] });
  }

  /* ─── 3) حماية الشاشات من الإغلاق الفوري ─── */
  var lastPush = 0;
  var origPush = history.pushState;
  history.pushState = function () {
    lastPush = Date.now();
    return origPush.apply(history, arguments);
  };
  window.addEventListener(
    "popstate",
    function (e) {
      if (Date.now() - lastPush < NAV_GUARD_MS) {
        e.stopImmediatePropagation();
      }
    },
    true
  );

  function boot() {
    MENUS.forEach(hardenMenu);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else { boot(); }
})();
