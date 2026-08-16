/* ============================================================
   أوروك v8 — Revamp Interaction Layer
   تحسينات UI غير مدمرة: بحث الإعدادات، اختصارات، responsive helpers.
   ============================================================ */
(function () {
  "use strict";

  function byId(id) { return document.getElementById(id); }
  function all(selector, root) { return Array.from((root || document).querySelectorAll(selector)); }

  function iconSvg(name) {
    var map = {
      search: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.8 4a6.8 6.8 0 1 0 4.22 12.13l4.42 4.42 1.42-1.42-4.42-4.42A6.8 6.8 0 0 0 10.8 4zm0 2a4.8 4.8 0 1 1 0 9.6 4.8 4.8 0 0 1 0-9.6z"/></svg>',
      lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 8h-1V6a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2zm-7-2a2 2 0 0 1 4 0v2h-4V6zm5 13H9v-5h6v5z"/></svg>',
      device: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 2v13h10V4H7zm3 15h4v1h-4v-1z"/></svg>',
      palette: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0 0 18h1.1a2 2 0 0 0 1.42-3.41 1 1 0 0 1 .71-1.71H17a4 4 0 0 0 4-4C21 6.95 17.1 3 12 3zm-4 8a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm4-3a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm4 3a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/></svg>'
    };
    return map[name] || "";
  }

  function addLoginSecurityNote() {
    var pane = byId("auth-welcome");
    if (!pane || pane.querySelector(".login-security-note")) return;
    var note = document.createElement("div");
    note.className = "login-security-note";
    note.textContent = "اتصال آمن ومصمم للهواتف والآيباد والكمبيوتر";
    pane.appendChild(note);
  }

  function buildSettingsTools() {
    var screen = byId("settings-screen");
    var list = screen && screen.querySelector(".settings-list");
    if (!screen || !list || list.querySelector(".settings-toolbar")) return;

    var toolbar = document.createElement("div");
    toolbar.className = "settings-toolbar";
    toolbar.innerHTML = '<div class="settings-search-wrap">' + iconSvg("search") + '<input id="settings-search" type="search" inputmode="search" placeholder="ابحث داخل الإعدادات…" autocomplete="off" aria-label="البحث داخل الإعدادات"></div><button id="settings-reset-search" type="button">مسح البحث</button>';
    var profile = list.querySelector(".settings-profile-row");
    if (profile) profile.insertAdjacentElement("afterend", toolbar); else list.prepend(toolbar);

    var quick = document.createElement("div");
    quick.className = "settings-quick-grid";
    quick.setAttribute("aria-label", "اختصارات الإعدادات");
    quick.innerHTML = '<button type="button" class="settings-quick-btn" data-settings-jump="account-security-screen">' + iconSvg("lock") + '<span>الأمان</span></button>' +
      '<button type="button" class="settings-quick-btn" data-settings-jump="sessions-screen">' + iconSvg("device") + '<span>الأجهزة</span></button>' +
      '<button type="button" class="settings-quick-btn" data-settings-jump="privacy">' + iconSvg("lock") + '<span>الخصوصية</span></button>' +
      '<button type="button" class="settings-quick-btn" data-settings-jump="appearance">' + iconSvg("palette") + '<span>المظهر</span></button>';
    toolbar.insertAdjacentElement("afterend", quick);

    var empty = document.createElement("div");
    empty.className = "settings-empty-search";
    empty.id = "settings-empty-search";
    empty.textContent = "لا توجد إعدادات مطابقة للبحث";
    list.appendChild(empty);

    var footer = document.createElement("div");
    footer.className = "settings-footer-note";
    footer.textContent = "يمكنك تغيير المظهر والخصوصية والإشعارات في أي وقت. تحفظ التفضيلات على جهازك وتتم مزامنة إعدادات الحساب عند الحاجة.";
    list.appendChild(footer);

    var search = byId("settings-search");
    var reset = byId("settings-reset-search");
    var labels = all(".section-label", list);
    var rows = all(".setting-row", list);
    rows.forEach(function (row) {
      row.dataset.settingsSearch = (row.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
    });

    function filterSettings(value) {
      var q = (value || "").trim().toLowerCase();
      var visible = 0;
      rows.forEach(function (row) {
        var match = !q || row.dataset.settingsSearch.indexOf(q) !== -1;
        row.classList.toggle("is-hidden-by-search", !match);
        if (match) visible += 1;
      });
      labels.forEach(function (label) {
        var next = label.nextElementSibling;
        var hasVisible = false;
        while (next && !next.classList.contains("section-label")) {
          if (next.classList.contains("setting-row") && !next.classList.contains("is-hidden-by-search")) hasVisible = true;
          next = next.nextElementSibling;
        }
        label.classList.toggle("is-hidden-by-search", !!q && !hasVisible);
      });
      var emptyState = byId("settings-empty-search");
      if (emptyState) emptyState.classList.toggle("show", !!q && visible === 0);
    }
    search.addEventListener("input", function () { filterSettings(search.value); });
    reset.addEventListener("click", function () { search.value = ""; filterSettings(""); search.focus(); });

    all("[data-settings-jump]", quick).forEach(function (button) {
      button.addEventListener("click", function () {
        var target = button.dataset.settingsJump;
        if (target === "privacy" || target === "appearance") {
          var wanted = target === "privacy" ? "الخصوصية" : "المظهر";
          var label = labels.find(function (item) { return (item.textContent || "").indexOf(wanted) !== -1; });
          if (label) { label.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
        }
        var el = byId(target);
        if (el && typeof openScreen === "function") openScreen(target);
      });
    });
  }

  function enhanceSettingsAccessibility() {
    var rows = all("#settings-screen .setting-row");
    rows.forEach(function (row) {
      var hasAction = row.id || row.getAttribute("role") === "button" || row.querySelector("select, input, button");
      if (hasAction && !row.hasAttribute("tabindex") && !row.querySelector("input, select, button")) row.tabIndex = 0;
    });
  }

  function boot() {
    addLoginSecurityNote();
    buildSettingsTools();
    enhanceSettingsAccessibility();
    var login = byId("login-screen");
    if (login) login.setAttribute("aria-label", "تسجيل الدخول إلى أوروك");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
