/* أوروك — استوديو نغمات الرنين (v7.12)
   نغمات أصلية مولَّدة داخل المتصفح، تُستخدم لرنين المكالمات الواردة. */
(function (global) {
  var GROUPS = [
    { id: "classic", name: "كلاسيك أوروك" },
    { id: "maqam", name: "مقامات عربية" },
    { id: "pulse", name: "نبض حديث" },
    { id: "night", name: "هدوء ليلي" },
    { id: "alert", name: "تنبيهات دقيقة" },
    { id: "cinema", name: "سينمائي" }
  ];

  var TONES = [
    { id: "classic", title: "كلاسيك أوروك", group: "classic", mood: "أصلي", dur: 1.6, kind: "chime", notes: [[740, 0, 0.17], [880, 0.19, 0.26]] },
    { id: "gold-bell", title: "جرس ذهبي", group: "classic", mood: "دافئ", dur: 1.8, kind: "bell", notes: [[523, 0, 0.4], [659, 0.18, 0.45], [784, 0.38, 0.7]] },
    { id: "ivory", title: "عاج ناعم", group: "classic", mood: "صافي", dur: 1.5, kind: "bell", notes: [[659, 0, 0.5], [880, 0.16, 0.55]] },
    { id: "sonata", title: "خط سوناتا", group: "classic", mood: "راقي", dur: 2.2, kind: "piano", notes: [[392, 0, 0.28], [494, 0.26, 0.28], [587, 0.52, 0.32], [659, 0.82, 0.55]] },

    { id: "bayati", title: "بيات الفجر", group: "maqam", mood: "شرقي", dur: 2.4, kind: "oud", notes: [[294, 0, 0.32], [311, 0.3, 0.3], [349, 0.58, 0.32], [392, 0.9, 0.55]] },
    { id: "hijaz", title: "حجاز", group: "maqam", mood: "قوي", dur: 2.2, kind: "oud", notes: [[294, 0, 0.28], [311, 0.26, 0.28], [392, 0.52, 0.3], [440, 0.82, 0.5]] },
    { id: "nahawand", title: "نهوند الغروب", group: "maqam", mood: "حنون", dur: 2.5, kind: "oud", notes: [[349, 0, 0.34], [392, 0.32, 0.32], [415, 0.62, 0.34], [523, 0.98, 0.6]] },
    { id: "saba", title: "همس صبا", group: "maqam", mood: "شجي", dur: 2.4, kind: "pad", notes: [[294, 0, 0.4], [311, 0.36, 0.4], [330, 0.72, 0.45], [277, 1.16, 0.7]] },

    { id: "metro", title: "مترو بينغ", group: "pulse", mood: "مدني", dur: 1.1, kind: "digital", notes: [[880, 0, 0.12], [1175, 0.16, 0.14], [880, 0.34, 0.16]] },
    { id: "neon", title: "شبكة نيون", group: "pulse", mood: "إلكتروني", dur: 1.8, kind: "synth", notes: [[196, 0, 0.28], [247, 0.26, 0.28], [294, 0.52, 0.3], [392, 0.84, 0.45]] },
    { id: "chrono", title: "كرونو", group: "pulse", mood: "دقيق", dur: 1.4, kind: "digital", notes: [[880, 0, 0.1], [920, 0.28, 0.1], [980, 0.56, 0.1], [1100, 0.84, 0.16]] },
    { id: "signal", title: "صعود الإشارة", group: "pulse", mood: "حيوي", dur: 1.7, kind: "synth", notes: [[262, 0, 0.2], [330, 0.2, 0.2], [392, 0.4, 0.22], [523, 0.64, 0.4]] },

    { id: "moon", title: "زجاج القمر", group: "night", mood: "ليلي", dur: 2.6, kind: "pad", notes: [[175, 0, 1.2], [349, 0.4, 0.8], [440, 1.1, 1.0]] },
    { id: "linen", title: "نوتة كتان", group: "night", mood: "دافئ", dur: 2.2, kind: "pad", notes: [[262, 0, 0.55], [330, 0.5, 0.55], [392, 1.0, 0.8]] },
    { id: "paper", title: "جرس ورق", group: "night", mood: "خفيف", dur: 1.4, kind: "bell", notes: [[988, 0, 0.55], [1174, 0.14, 0.6]] },
    { id: "harbor", title: "ليل الميناء", group: "night", mood: "واسع", dur: 2.4, kind: "pad", notes: [[98, 0, 1.4], [196, 0.35, 0.9], [294, 1.1, 1.0]] },

    { id: "priority", title: "أولوية ١", group: "alert", mood: "عاجل", dur: 1.0, kind: "alert", notes: [[880, 0, 0.12], [880, 0.2, 0.12], [1174, 0.4, 0.2]] },
    { id: "triple", title: "ثلاث نقرات", group: "alert", mood: "واضح", dur: 0.9, kind: "alert", notes: [[1320, 0, 0.08], [1320, 0.16, 0.08], [1320, 0.32, 0.1]] },
    { id: "radar", title: "قفل رادار", group: "alert", mood: "حاد", dur: 1.6, kind: "synth", notes: [[440, 0, 0.35, 880], [660, 0.5, 0.35, 1320], [880, 1.0, 0.4, 1600]] },
    { id: "secure", title: "نغمة آمنة", group: "alert", mood: "رسمي", dur: 1.7, kind: "piano", notes: [[196, 0, 0.35], [247, 0.32, 0.35], [330, 0.68, 0.55]] },

    { id: "overture", title: "افتتاحية ٨", group: "cinema", mood: "ملحمي", dur: 2.4, kind: "cinema", notes: [[196, 0, 0.4], [262, 0.28, 0.35], [330, 0.56, 0.35], [392, 0.86, 0.7]] },
    { id: "noir", title: "خط نوار", group: "cinema", mood: "غامق", dur: 2.3, kind: "cinema", notes: [[110, 0, 0.8], [220, 0.3, 0.45], [233, 0.72, 0.45], [196, 1.16, 0.7]] },
    { id: "hero", title: "علامة البطل", group: "cinema", mood: "قوي", dur: 1.6, kind: "cinema", notes: [[262, 0, 0.22], [330, 0.2, 0.22], [392, 0.4, 0.22], [523, 0.62, 0.5]] },
    { id: "credits", title: "تلاشي العناوين", group: "cinema", mood: "هادئ", dur: 2.5, kind: "pad", notes: [[147, 0, 1.2], [294, 0.4, 0.7], [349, 0.95, 0.7], [440, 1.5, 0.8]] }
  ];

  var ctx = null;
  var live = [];
  var previewTimer = null;
  var ui = { query: "", group: "all", playing: null };

  function audio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = ctx || new AC();
    return ctx;
  }

  function stopLive() {
    live.forEach(function (n) {
      try { n.stop(); } catch (e) {}
      try { n.disconnect(); } catch (e) {}
    });
    live = [];
    if (previewTimer) { clearTimeout(previewTimer); previewTimer = null; }
  }

  function osc(type, freq, t0, slide) {
    var o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t0 + 0.28);
    live.push(o);
    return o;
  }

  function playToneObj(tone, opts) {
    opts = opts || {};
    var ac = audio();
    if (!ac) return 0;
    if (ac.state === "suspended") ac.resume();
    stopLive();
    var t0 = ac.currentTime + 0.02;
    var kind = tone.kind || "chime";
    var wave = kind === "synth" || kind === "alert" ? "square"
      : kind === "oud" || kind === "cinema" ? "sawtooth"
      : kind === "piano" ? "triangle"
      : "sine";
    var peak = kind === "alert" ? 0.13 : kind === "pad" ? 0.1 : 0.16;

    tone.notes.forEach(function (n) {
      var freq = n[0], off = n[1], dur = n[2], slide = n[3];
      var o = osc(wave, freq, t0 + off, slide);
      var g = ac.createGain();
      var f = ac.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = kind === "pad" ? 900 : kind === "oud" ? 1400 : 2600;
      o.connect(f); f.connect(g); g.connect(ac.destination);
      g.gain.setValueAtTime(0.0001, t0 + off);
      g.gain.exponentialRampToValueAtTime(peak, t0 + off + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + off + dur);
      o.start(t0 + off);
      o.stop(t0 + off + dur + 0.05);
      if (kind === "bell" || kind === "oud" || kind === "cinema") {
        var h = osc("sine", freq * 2.01, t0 + off);
        var hg = ac.createGain();
        h.connect(hg); hg.connect(ac.destination);
        hg.gain.setValueAtTime(0.0001, t0 + off);
        hg.gain.exponentialRampToValueAtTime(peak * 0.22, t0 + off + 0.012);
        hg.gain.exponentialRampToValueAtTime(0.0001, t0 + off + dur * 0.8);
        h.start(t0 + off);
        h.stop(t0 + off + dur + 0.04);
      }
    });
    return tone.dur || 1.6;
  }

  function byId(id) {
    return TONES.find(function (t) { return t.id === id; }) || TONES[0];
  }

  function selectedId() {
    try {
      if (global.PREFS && PREFS.ringtone) return PREFS.ringtone;
    } catch (e) {}
    return "classic";
  }

  function setSelected(id) {
    if (!byId(id)) return;
    try {
      if (global.PREFS) {
        PREFS.ringtone = id;
        if (typeof savePrefs === "function") savePrefs();
      }
    } catch (e) {}
    refreshCurrentLabel();
    renderList();
    if (typeof toast === "function") toast("تم تعيين نغمة الرنين");
  }

  function refreshCurrentLabel() {
    var el = document.getElementById("ringtone-current");
    if (el) el.textContent = byId(selectedId()).title;
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, "&" + "amp;")
      .replace(/</g, "&" + "lt;")
      .replace(/>/g, "&" + "gt;")
      .replace(/"/g, "&" + "quot;");
  }

  function filtered() {
    var q = (ui.query || "").trim().toLowerCase();
    return TONES.filter(function (t) {
      if (ui.group !== "all" && t.group !== ui.group) return false;
      if (!q) return true;
      return (t.title + " " + t.mood).toLowerCase().indexOf(q) !== -1;
    });
  }

  function renderChips() {
    var wrap = document.getElementById("ringtone-chips");
    if (!wrap) return;
    var items = [{ id: "all", name: "الكل" }].concat(GROUPS);
    wrap.innerHTML = items.map(function (g) {
      return '<button type="button" class="rt-chip' + (ui.group === g.id ? " on" : "") + '" data-rt-group="' + g.id + '">' + esc(g.name) + "</button>";
    }).join("");
  }

  function renderList() {
    var list = document.getElementById("ringtone-list");
    if (!list) return;
    var sel = selectedId();
    var rows = filtered();
    if (!rows.length) {
      list.innerHTML = '<div class="rt-empty">لا نتائج في هذا التصفية</div>';
      return;
    }
    var html = "";
    var last = "";
    rows.forEach(function (t) {
      var g = GROUPS.find(function (x) { return x.id === t.group; });
      if (t.group !== last) {
        html += '<p class="section-label rt-group">' + esc(g ? g.name : t.group) + "</p>";
        last = t.group;
      }
      html +=
        '<div class="rt-card' + (t.id === sel ? " selected" : "") + (ui.playing === t.id ? " playing" : "") + '" data-rt="' + t.id + '">' +
          '<div class="rt-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
          '<div class="rt-meta">' +
            '<div class="rt-title">' + esc(t.title) + (t.id === sel ? '<span class="rt-badge">مفعّلة</span>' : "") + "</div>" +
            '<div class="rt-sub">' + esc(t.mood) + " · " + t.dur.toFixed(1) + " ث</div>" +
          "</div>" +
          '<button type="button" class="rt-play" data-rt-play="' + t.id + '" aria-label="معاينة">' + (ui.playing === t.id ? "إيقاف" : "استماع") + "</button>" +
          '<button type="button" class="rt-use" data-rt-use="' + t.id + '">' + (t.id === sel ? "✓" : "تعيين") + "</button>" +
        "</div>";
    });
    list.innerHTML = html;
  }

  function preview(id) {
    var tone = byId(id);
    if (ui.playing === id) {
      stopLive();
      ui.playing = null;
      renderList();
      return;
    }
    var dur = playToneObj(tone);
    ui.playing = id;
    renderList();
    previewTimer = setTimeout(function () {
      ui.playing = null;
      renderList();
    }, Math.round(dur * 1000) + 80);
  }

  function bindScreen() {
    var search = document.getElementById("ringtone-search");
    if (search && !search._rtBound) {
      search._rtBound = true;
      search.addEventListener("input", function () {
        ui.query = search.value;
        renderList();
      });
    }
    var chips = document.getElementById("ringtone-chips");
    if (chips && !chips._rtBound) {
      chips._rtBound = true;
      chips.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-rt-group]");
        if (!btn) return;
        ui.group = btn.getAttribute("data-rt-group");
        renderChips();
        renderList();
      });
    }
    var list = document.getElementById("ringtone-list");
    if (list && !list._rtBound) {
      list._rtBound = true;
      list.addEventListener("click", function (e) {
        var play = e.target.closest("[data-rt-play]");
        var use = e.target.closest("[data-rt-use]");
        if (play) { preview(play.getAttribute("data-rt-play")); return; }
        if (use) setSelected(use.getAttribute("data-rt-use"));
      });
    }
  }

  function openStudio() {
    ui.playing = null;
    stopLive();
    renderChips();
    renderList();
    bindScreen();
    if (typeof openScreen === "function") openScreen("ringtone-screen");
  }

  function playForCall() {
    return playToneObj(byId(selectedId()));
  }

  global.UrukRingtones = {
    groups: GROUPS,
    tones: TONES,
    play: playForCall,
    preview: preview,
    stop: stopLive,
    selectedId: selectedId,
    label: function () { return byId(selectedId()).title; },
    duration: function () { return byId(selectedId()).dur; },
    open: openStudio,
    refresh: refreshCurrentLabel
  };

  document.addEventListener("DOMContentLoaded", function () {
    refreshCurrentLabel();
    var row = document.getElementById("ringtone-row");
    if (row) {
      row.addEventListener("click", openStudio);
      row.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openStudio(); }
      });
    }
  });
})(window);
