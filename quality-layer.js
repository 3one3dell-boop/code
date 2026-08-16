/* ============================================================
   أوروك — Quality & Reliability Layer
   تحسينات آمنة للاتصال والقائمة دون لمس نموذج البيانات.
   ============================================================ */
(function () {
  "use strict";

  function id(name) { return document.getElementById(name); }
  function notify(text) {
    if (typeof window.toast === "function") window.toast(text);
  }

  function ensureRetryControl() {
    var empty = id("chats-empty");
    if (!empty || empty.querySelector(".chats-retry-btn")) return;
    var button = document.createElement("button");
    button.type = "button";
    button.className = "chats-retry-btn";
    button.textContent = "إعادة تحميل المحادثات";
    button.setAttribute("aria-label", "إعادة تحميل قائمة المحادثات");
    button.addEventListener("click", function () {
      if (button.disabled) return;
      button.disabled = true;
      button.textContent = "جارٍ التحديث…";
      try {
        if (typeof window.listenChats === "function") window.listenChats();
        notify("جارٍ تحديث قائمة المحادثات…");
      } finally {
        window.setTimeout(function () {
          button.disabled = false;
          button.textContent = "إعادة تحميل المحادثات";
        }, 1600);
      }
    });
    empty.appendChild(button);
  }

  function markNetworkState() {
    document.body.dataset.network = navigator.onLine ? "online" : "offline";
  }

  function refreshAfterReconnect() {
    markNetworkState();
    var main = id("main-screen");
    var appIsOpen = main && !main.classList.contains("hidden");
    if (!navigator.onLine || !appIsOpen) return;
    window.setTimeout(function () {
      if (typeof window.listenChats === "function") window.listenChats();
    }, 700);
  }

  function boot() {
    ensureRetryControl();
    markNetworkState();
    window.addEventListener("online", refreshAfterReconnect);
    window.addEventListener("offline", markNetworkState);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") refreshAfterReconnect();
    });
    var list = id("chat-list");
    if (list && window.MutationObserver) {
      var observer = new MutationObserver(function () {
        var hasRows = !!list.querySelector(".chat-row");
        list.dataset.hasRows = hasRows ? "true" : "false";
      });
      observer.observe(list, { childList: true, subtree: false });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
