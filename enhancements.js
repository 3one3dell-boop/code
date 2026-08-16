/* ╔══════════════════════════════════════════════════════════╗
   ║  أوروك — طبقة الإضافات (enhancements.js) — v7.13          ║
   ║  تعمل فوق app.js بدون تعديل منطقه:                       ║
   ║   1) مجلدات المحادثات (الكل/غير المقروء/المثبتة/المكتومة) ║
   ║   2) مسودّات محفوظة لكل محادثة                            ║
   ║   3) رسائل مؤقتة تختفي تلقائياً (لدي)                     ║
   ║   4) رسائل مجدولة                                        ║
   ║   5) خلفية مخصّصة لكل محادثة                              ║
   ║   6) زر النزول لآخر الرسائل + عدّاد                        ║
   ╚══════════════════════════════════════════════════════════╝ */
(function () {
  "use strict";

  var LS = {
    get: function (k, d) {
      try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); }
      catch (e) { return d; }
    },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} },
  };

  function el(id) { return document.getElementById(id); }
  function notify(t) { if (typeof toast === "function") toast(t); }
  function currentChatId() {
    return (typeof S !== "undefined" && S.currentChat && S.currentChat.chatId) || null;
  }
  function currentPeerId() {
    return (typeof S !== "undefined" && S.currentChat && S.currentChat.peerId) || null;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ═════════ نافذة عامة قابلة لإعادة الاستخدام ═════════ */
  var modal, modalCard;
  function ensureModal() {
    if (modal) return;
    modal = document.createElement("div");
    modal.className = "ux-modal hidden";
    modal.innerHTML = '<div class="ux-modal-card"></div>';
    modalCard = modal.querySelector(".ux-modal-card");
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    document.body.appendChild(modal);
  }
  function openModal(html) {
    ensureModal();
    modalCard.innerHTML = '<div class="ux-modal-grip"></div>' + html;
    modal.classList.remove("hidden");
    if (typeof twemojiParse === "function") { try { twemojiParse(modalCard); } catch (e) {} }
    return modalCard;
  }
  function closeModal() { if (modal) modal.classList.add("hidden"); }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });

  /* ═══════════════ 1) مجلدات المحادثات ═══════════════ */
  var FOLDERS = [
    { id: "all", label: "الكل" },
    { id: "unread", label: "غير المقروء" },
    { id: "pinned", label: "المثبتة" },
    { id: "muted", label: "المكتومة" },
  ];
  var activeFolder = LS.get("uruk.folder", "all");
  var foldersBar;

  function buildFoldersBar() {
    var page = el("page-chats");
    if (!page || foldersBar) return;
    foldersBar = document.createElement("nav");
    foldersBar.className = "ux-folders";
    foldersBar.setAttribute("aria-label", "مجلدات المحادثات");
    foldersBar.innerHTML = FOLDERS.map(function (f) {
      return '<button class="ux-folder' + (f.id === activeFolder ? " active" : "") +
        '" data-folder="' + f.id + '">' + f.label +
        '<span class="ux-count" data-count="' + f.id + '"></span></button>';
    }).join("");
    page.insertBefore(foldersBar, page.firstChild);
    foldersBar.addEventListener("click", function (e) {
      var b = e.target.closest(".ux-folder");
      if (!b) return;
      activeFolder = b.dataset.folder;
      LS.set("uruk.folder", activeFolder);
      Array.prototype.forEach.call(foldersBar.querySelectorAll(".ux-folder"), function (x) {
        x.classList.toggle("active", x.dataset.folder === activeFolder);
      });
      applyFolder();
    });
  }

  function rowMatches(row, folder) {
    if (folder === "all") return true;
    if (folder === "unread") return !!row.querySelector(".unread-badge");
    if (folder === "pinned") return !!row.querySelector(".pin-icon");
    if (folder === "muted") return !!row.querySelector(".muted-icon");
    return true;
  }

  function applyFolder() {
    var list = el("chat-list");
    if (!list) return;
    var rows = list.querySelectorAll(".chat-row");
    var counts = { all: 0, unread: 0, pinned: 0, muted: 0 };
    var visible = 0;
    Array.prototype.forEach.call(rows, function (r) {
      FOLDERS.forEach(function (f) { if (rowMatches(r, f.id)) counts[f.id]++; });
      var show = rowMatches(r, activeFolder);
      r.style.display = show ? "" : "none";
      if (show) visible++;
    });
    if (foldersBar) {
      FOLDERS.forEach(function (f) {
        var c = foldersBar.querySelector('[data-count="' + f.id + '"]');
        if (c) c.textContent = f.id === "all" || !counts[f.id] ? "" : counts[f.id];
      });
    }
    var empty = el("ux-folder-empty");
    if (!empty) {
      empty = document.createElement("div");
      empty.id = "ux-folder-empty";
      empty.className = "ux-folder-empty";
      list.appendChild(empty);
    }
    var isEmpty = rows.length > 0 && visible === 0;
    empty.textContent = isEmpty ? "ماكو محادثات بهذا المجلد" : "";
    empty.style.display = isEmpty ? "" : "none";
    markDrafts();
  }

  /* ═══════════════ 2) المسودّات ═══════════════ */
  function draftKey(chatId) { return "uruk.draft." + chatId; }

  function markDrafts() {
    var list = el("chat-list");
    if (!list) return;
    Array.prototype.forEach.call(list.querySelectorAll(".chat-row"), function (r) {
      var d = LS.get(draftKey(r.dataset.chat), "");
      var last = r.querySelector(".chat-last");
      if (!last || last.querySelector(".ux-draft-dot")) return;
      if (d && String(d).trim()) {
        var dot = document.createElement("span");
        dot.className = "ux-draft-dot";
        dot.textContent = "مسودّة:";
        last.insertBefore(dot, last.firstChild);
      }
    });
  }

  function wireDrafts() {
    var input = el("msg-input");
    if (!input) return;
    input.addEventListener("input", function () {
      var id = currentChatId();
      if (!id || (typeof S !== "undefined" && S.editingMsg)) return;
      var v = input.value;
      if (v.trim()) LS.set(draftKey(id), v); else LS.del(draftKey(id));
    });
    var sendBtn = el("send-btn");
    if (sendBtn) sendBtn.addEventListener("click", function () {
      var id = currentChatId(); if (id) LS.del(draftKey(id));
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { var id = currentChatId(); if (id) LS.del(draftKey(id)); }
    });
  }

  function restoreDraft(chatId) {
    var input = el("msg-input");
    if (!input || !chatId) return;
    var d = LS.get(draftKey(chatId), "");
    if (d && !input.value) {
      input.value = d;
      var s = el("send-icon"), m = el("mic-icon");
      if (s) s.classList.remove("hidden");
      if (m) m.classList.add("hidden");
    }
  }

  /* ═══════════════ 3) الرسائل المؤقتة ═══════════════ */
  var TTLS = [
    { v: 0, name: "معطّل", sub: "الرسائل تبقى للأبد" },
    { v: 3600e3, name: "ساعة واحدة", sub: "تُخفى بعد ٦٠ دقيقة" },
    { v: 86400e3, name: "٢٤ ساعة", sub: "الأكثر استخداماً" },
    { v: 604800e3, name: "٧ أيام", sub: "أسبوع كامل" },
    { v: 2592000e3, name: "٣٠ يوم", sub: "شهر" },
  ];
  function ttlKey(id) { return "uruk.ttl." + id; }
  function ttlOf(id) { return Number(LS.get(ttlKey(id), 0)) || 0; }

  function openTtlModal() {
    var id = currentChatId();
    if (!id) return notify("افتح محادثة أولاً");
    var cur = ttlOf(id);
    var card = openModal(
      '<h3 class="ux-modal-title">🕒 الرسائل المؤقتة</h3>' +
      '<p class="ux-modal-sub">تُحذف رسائل هذي المحادثة تلقائياً من جهازك بعد المدة المختارة — الرد والوسائط كلها تنطبق عليها المدة.</p>' +
      TTLS.map(function (t) {
        return '<button class="ux-opt' + (t.v === cur ? " active" : "") + '" data-ttl="' + t.v + '">' +
          '<span class="ux-opt-em">' + (t.v ? "⏳" : "∞") + '</span>' +
          '<span class="ux-opt-body"><span class="ux-opt-name">' + t.name + '</span>' +
          '<span class="ux-opt-sub">' + t.sub + '</span></span>' +
          (t.v === cur ? '<span class="ux-opt-check">✓</span>' : "") + "</button>";
      }).join("") +
      '<button class="ux-btn ghost" data-ux-close>إغلاق</button>'
    );
    card.addEventListener("click", function (e) {
      var b = e.target.closest("[data-ttl]");
      if (b) {
        var v = Number(b.dataset.ttl);
        if (v) LS.set(ttlKey(id), v); else LS.del(ttlKey(id));
        closeModal();
        syncTtlChip();
        sweepExpired();
        notify(v ? "تم تشغيل الرسائل المؤقتة ⏳" : "تم تعطيل الرسائل المؤقتة");
      }
      if (e.target.closest("[data-ux-close]")) closeModal();
    });
  }

  function syncTtlChip() {
    var host = el("chat-peer-status");
    if (!host) return;
    var chip = el("ux-ttl-chip");
    if (!chip) {
      chip = document.createElement("span");
      chip.id = "ux-ttl-chip";
      chip.className = "ux-ttl-chip hidden";
      host.parentNode.appendChild(chip);
    }
    var id = currentChatId();
    var v = id ? ttlOf(id) : 0;
    var t = TTLS.filter(function (x) { return x.v === v; })[0];
    chip.textContent = v ? "⏳ " + (t ? t.name : "") : "";
    chip.classList.toggle("hidden", !v);
  }

  var sweeping = false;
  function sweepExpired() {
    if (sweeping || typeof db === "undefined" || typeof S === "undefined" || !S.uid) return;
    var id = currentChatId();
    if (!id) return;
    var ttl = ttlOf(id);
    if (!ttl) return;
    sweeping = true;
    var cutoff = new Date(Date.now() - ttl);
    db.collection("chats").doc(id).collection("messages")
      .where("time", "<", cutoff).limit(40).get()
      .then(function (snap) {
        var ops = [];
        snap.forEach(function (d) {
          var data = d.data() || {};
          if ((data.deletedFor || []).indexOf(S.uid) === -1) {
            ops.push(d.ref.update({
              deletedFor: firebase.firestore.FieldValue.arrayUnion(S.uid),
            }).catch(function () {}));
          }
        });
        return Promise.all(ops);
      })
      .catch(function () {})
      .then(function () { sweeping = false; });
  }

  /* ═══════════════ 4) الرسائل المجدولة ═══════════════ */
  function schedList() { return LS.get("uruk.scheduled", []) || []; }
  function schedSave(a) { LS.set("uruk.scheduled", a); }
  function fmtAt(ts) {
    try {
      return new Date(ts).toLocaleString("ar", {
        day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit",
      });
    } catch (e) { return ""; }
  }

  function openSchedModal() {
    var chatId = currentChatId(), peerId = currentPeerId();
    if (!chatId) return notify("افتح محادثة أولاً");
    var input = el("msg-input");
    var pending = schedList().filter(function (s) { return s.chatId === chatId; });
    var min = new Date(Date.now() + 60e3).toISOString().slice(0, 16);
    var card = openModal(
      '<h3 class="ux-modal-title">⏰ رسالة مجدولة</h3>' +
      '<p class="ux-modal-sub">تُرسل تلقائياً بالوقت المحدّد ما دام التطبيق مفتوح — أو بأول مرة تفتحه بعد الموعد.</p>' +
      '<input class="ux-field" id="ux-sched-text" type="text" placeholder="نص الرسالة" value="' +
        esc(input && input.value ? input.value : "") + '">' +
      '<input class="ux-field" id="ux-sched-at" type="datetime-local" min="' + min + '" value="' + min + '">' +
      '<button class="ux-btn" id="ux-sched-add">جدولة الإرسال</button>' +
      (pending.length
        ? '<p class="ux-modal-sub" style="margin-top:16px">بالانتظار (' + pending.length + ')</p>' +
          pending.map(function (s) {
            return '<div class="ux-sched-row"><span class="ux-sched-text">' + esc(s.text) +
              '</span><span class="ux-sched-at">' + fmtAt(s.at) +
              '</span><button class="ux-sched-del" data-sched-del="' + s.id + '">✕</button></div>';
          }).join("")
        : "") +
      '<button class="ux-btn ghost" data-ux-close>إغلاق</button>'
    );
    card.addEventListener("click", function (e) {
      if (e.target.closest("[data-ux-close]")) return closeModal();
      var del = e.target.closest("[data-sched-del]");
      if (del) {
        schedSave(schedList().filter(function (s) { return s.id !== del.dataset.schedDel; }));
        del.closest(".ux-sched-row").remove();
        notify("تم إلغاء الجدولة");
        return;
      }
      if (e.target.closest("#ux-sched-add")) {
        var t = (el("ux-sched-text").value || "").trim();
        var at = new Date(el("ux-sched-at").value).getTime();
        if (!t) return notify("اكتب نص الرسالة");
        if (!at || at < Date.now()) return notify("اختر وقت بالمستقبل");
        var arr = schedList();
        arr.push({ id: "s" + Date.now(), chatId: chatId, peerId: peerId, text: t, at: at });
        schedSave(arr);
        closeModal();
        notify("تم جدولة الرسالة ⏰ " + fmtAt(at));
      }
    });
  }

  function runScheduler() {
    if (typeof sendMessage !== "function" || typeof S === "undefined" || !S.uid) return;
    var arr = schedList();
    if (!arr.length) return;
    var now = Date.now(), due = [], rest = [];
    arr.forEach(function (s) { (s.at <= now ? due : rest).push(s); });
    if (!due.length) return;
    schedSave(rest);
    due.forEach(function (s) {
      Promise.resolve(sendMessage({
        chatId: s.chatId, peerId: s.peerId, type: "text", text: s.text,
      })).then(function () { notify("انرسلت الرسالة المجدولة ✔"); })
        .catch(function () {
          var a = schedList(); a.push(s); schedSave(a);
        });
    });
  }

  /* ═══════════════ 5) خلفية المحادثة ═══════════════ */
  var WALLPAPERS = [
    { id: "none", css: "" },
    { id: "night", css: "linear-gradient(160deg,#0f1620,#17212b 55%,#101a24)" },
    { id: "ivory", css: "linear-gradient(160deg,#f6f1e7,#efe7d8)" },
    { id: "ocean", css: "linear-gradient(160deg,#0c2340,#1a4a6e 60%,#2d8a9e)" },
    { id: "dusk", css: "linear-gradient(160deg,#221a2e,#3a2a4d 60%,#5b3f6b)" },
    { id: "sand", css: "linear-gradient(160deg,#2a2118,#4a3826 60%,#6b4f33)" },
    { id: "mint", css: "linear-gradient(160deg,#0d1b2a,#1b4332 60%,#256b52)" },
    { id: "dots", css: "radial-gradient(rgba(255,255,255,.07) 1px, transparent 1px) 0 0/16px 16px, linear-gradient(160deg,#141d27,#1b2531)" },
  ];
  function wpKey(id) { return "uruk.wp." + id; }
  function wpById(id) { return WALLPAPERS.filter(function (w) { return w.id === id; })[0]; }

  function applyWallpaper() {
    var wrap = el("messages-wrap");
    var id = currentChatId();
    if (!wrap) return;
    var w = id ? wpById(LS.get(wpKey(id), "none")) : null;
    if (w && w.css) {
      wrap.style.setProperty("--ux-wp-image", w.css);
      wrap.classList.add("ux-has-wp");
    } else {
      wrap.classList.remove("ux-has-wp");
      wrap.style.removeProperty("--ux-wp-image");
    }
  }

  function openWpModal() {
    var id = currentChatId();
    if (!id) return notify("افتح محادثة أولاً");
    var cur = LS.get(wpKey(id), "none");
    var card = openModal(
      '<h3 class="ux-modal-title">🖼️ خلفية هذي المحادثة</h3>' +
      '<p class="ux-modal-sub">خلفية خاصة بهذي المحادثة فقط، محفوظة على جهازك.</p>' +
      '<div class="ux-wp-grid">' +
      WALLPAPERS.map(function (w) {
        return '<button class="ux-wp' + (w.id === cur ? " active" : "") + '" data-wp="' + w.id +
          '" style="background:' + (w.css || "var(--bg-secondary,#1b2531)") + '"></button>';
      }).join("") +
      '</div><button class="ux-btn ghost" data-ux-close>إغلاق</button>'
    );
    card.addEventListener("click", function (e) {
      if (e.target.closest("[data-ux-close]")) return closeModal();
      var b = e.target.closest("[data-wp]");
      if (!b) return;
      LS.set(wpKey(id), b.dataset.wp);
      applyWallpaper();
      closeModal();
      notify("تم تغيير خلفية المحادثة 🖼️");
    });
  }

  /* ═══════════════ 6) زر النزول لآخر الرسائل ═══════════════ */
  var jumpBtn, newCount = 0;
  function buildJump() {
    var wrap = el("messages-wrap");
    if (!wrap || jumpBtn) return;
    if (getComputedStyle(wrap).position === "static") wrap.style.position = "relative";
    jumpBtn = document.createElement("button");
    jumpBtn.className = "ux-jump";
    jumpBtn.setAttribute("aria-label", "النزول لآخر الرسائل");
    jumpBtn.innerHTML =
      '<span class="ux-jump-badge hidden"></span>' +
      '<svg viewBox="0 0 24 24"><path d="M12 16l-6-6 1.4-1.4L12 13.2l4.6-4.6L18 10z"/></svg>';
    wrap.appendChild(jumpBtn);
    jumpBtn.addEventListener("click", function () {
      wrap.scrollTo({ top: wrap.scrollHeight, behavior: "smooth" });
      newCount = 0; syncJump();
    });
    wrap.addEventListener("scroll", function () {
      if (nearBottom()) { newCount = 0; }
      syncJump();
    }, { passive: true });
  }
  function nearBottom() {
    var wrap = el("messages-wrap");
    if (!wrap) return true;
    return wrap.scrollHeight - wrap.scrollTop - wrap.clientHeight < 140;
  }
  function syncJump() {
    if (!jumpBtn) return;
    jumpBtn.classList.toggle("show", !nearBottom());
    var badge = jumpBtn.querySelector(".ux-jump-badge");
    badge.textContent = newCount > 99 ? "99+" : newCount;
    badge.classList.toggle("hidden", newCount <= 0);
  }

  /* ═══════════════ ربط القائمة المنسدلة للمحادثة ═══════════════ */
  function injectChatMenuItems() {
    var dd = el("chat-dropdown");
    if (!dd || dd.querySelector("[data-ux-act]")) return;
    var items = [
      { act: "ttl", label: "🕒 رسائل مؤقتة" },
      { act: "sched", label: "⏰ رسالة مجدولة" },
      { act: "wp", label: "🖼️ خلفية المحادثة" },
    ];
    items.forEach(function (it) {
      var b = document.createElement("button");
      b.dataset.uxAct = it.act;
      b.textContent = it.label;
      dd.appendChild(b);
    });
    dd.addEventListener("click", function (e) {
      var b = e.target.closest("[data-ux-act]");
      if (!b) return;
      e.stopPropagation();
      dd.classList.add("hidden");
      if (b.dataset.uxAct === "ttl") openTtlModal();
      if (b.dataset.uxAct === "sched") openSchedModal();
      if (b.dataset.uxAct === "wp") openWpModal();
    }, true);
  }

  /* ═══════════════ المراقبة والتشغيل ═══════════════ */
  var lastChatId = null;
  function onChatChanged(id) {
    lastChatId = id;
    if (!id) return;
    restoreDraft(id);
    applyWallpaper();
    syncTtlChip();
    sweepExpired();
    newCount = 0;
    syncJump();
  }

  function boot() {
    buildFoldersBar();
    wireDrafts();
    injectChatMenuItems();
    buildJump();

    var list = el("chat-list");
    if (list) {
      new MutationObserver(function () { applyFolder(); })
        .observe(list, { childList: true });
      applyFolder();
    }

    var msgs = el("messages");
    if (msgs) {
      new MutationObserver(function (muts) {
        if (!nearBottom()) {
          muts.forEach(function (m) {
            Array.prototype.forEach.call(m.addedNodes, function (n) {
              if (n.classList && n.classList.contains("msg") && !n.classList.contains("me")) newCount++;
            });
          });
        }
        syncJump();
      }).observe(msgs, { childList: true });
    }

    setInterval(function () {
      var id = currentChatId();
      if (id !== lastChatId) onChatChanged(id);
    }, 400);
    setInterval(runScheduler, 15e3);
    setInterval(sweepExpired, 60e3);
    setTimeout(runScheduler, 4000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else { boot(); }
})();
