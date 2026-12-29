"use strict";

var S = { q: "", cat: "all", open: null };
var $ = function (s) { return document.querySelector(s); };

function esc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function byId(id) {
  for (var i = 0; i < BOOKS.length; i++) if (BOOKS[i].id === id) return BOOKS[i];
  return null;
}
function catName(id) {
  for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i].name;
  return "";
}
function catIndex(id) {
  for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return i % 10 + 1;
  return 1;
}
function content(id) {
  return (window.CONTENT && window.CONTENT[id]) || null;
}
function A(id) {
  return (window.ASSETS && window.ASSETS[id]) || {};
}

/* ---- file download: in APK use the Android bridge, in browser a normal link ---- */
function download(path, name) {
  if (window.AndroidSave && window.AndroidSave.save) {
    try { window.AndroidSave.save(path, name); return; } catch (e) {}
  }
  var a = document.createElement("a");
  a.href = path;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function card(b) {
  var c = content(b.id);
  var ready = !!c;
  return '<div class="card" data-id="' + b.id + '">' +
    '<div class="cover c' + catIndex(b.c) + '">' +
      '<div class="ct">' + esc(b.t) + '</div>' +
      '<div class="ca">' + esc(b.a) + '</div>' +
    '</div>' +
    '<div class="card-body">' +
      '<div class="why">' + esc(b.w) + '</div>' +
      '<div class="badges">' +
        (ready ? '<span class="badge">ملخص</span>' : (A(b.id).book ? '<span class="badge">الكتاب PDF</span>' : '<span class="badge">قيد الإعداد</span>')) +
        (A(b.id).audio ? '<span class="badge">صوت</span>' : '') +
        (A(b.id).info ? '<span class="badge">إنفوجرافيك</span>' : '') +
        (A(b.id).pdf ? '<span class="badge">PDF</span>' : '') +
        (A(b.id).book ? '<span class="badge">الكتاب</span>' : '') +
      '</div>' +
    '</div>' +
  '</div>';
}

function renderHome() {
  document.body.classList.add("home");
  var html = '';
  html += '<div class="search-wrap"><input class="search" id="q" type="search" placeholder="ابحث باسم الكتاب أو المؤلف" value="' + esc(S.q) + '"></div>';
  html += '<div class="chips">';
  var all = [{ id: "all", name: "كل الأقسام" }].concat(CATS);
  for (var i = 0; i < all.length; i++) {
    html += '<button class="chip' + (S.cat === all[i].id ? ' on' : '') + '" data-cat="' + all[i].id + '">' + esc(all[i].name) + '</button>';
  }
  html += '</div>';

  var list = BOOKS.filter(function (b) {
    if (S.cat !== "all" && b.c !== S.cat) return false;
    if (S.q && (b.t + " " + b.a).indexOf(S.q) === -1) return false;
    return true;
  });
  html += '<div class="count">' + list.length + ' كتاب</div>';
  html += '<div class="grid">' + list.map(card).join('') + '</div>';
  $("#app").innerHTML = html;

  var q = $("#q");
  if (q) {
    q.addEventListener("input", function () { S.q = this.value.trim(); renderHome(); var n = $("#q"); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } });
  }
  var chips = document.querySelectorAll(".chip");
  for (var j = 0; j < chips.length; j++) {
    chips[j].addEventListener("click", function () { S.cat = this.getAttribute("data-cat"); renderHome(); });
  }
  var cards = document.querySelectorAll(".card");
  for (var k = 0; k < cards.length; k++) {
    cards[k].addEventListener("click", function () { openBook(this.getAttribute("data-id")); });
  }
  window.scrollTo(0, 0);
}

function sectionHTML(sec) {
  var h = '<h2>' + esc(sec.h) + '</h2>';
  if (sec.p) for (var i = 0; i < sec.p.length; i++) h += '<p>' + sec.p[i] + '</p>';
  if (sec.ul) {
    h += '<ul>';
    for (var j = 0; j < sec.ul.length; j++) h += '<li>' + sec.ul[j] + '</li>';
    h += '</ul>';
  }
  return '<div class="section">' + h + '</div>';
}

function openBook(id) {
  document.body.classList.remove("home");
  var b = byId(id);
  if (!b) return;
  if (location.hash !== "#book=" + id) {
    try { history.replaceState(null, "", "#book=" + id); } catch (e) {}
  }
  var c = content(id);
  var html = '';
  html += '<div class="book-head">';
  html += '<button class="back" id="back">← رجوع للمكتبة</button>';
  html += '<div class="book-title">' + esc(b.t) + '</div>';
  html += '<div class="book-author">' + esc(b.a) + '</div>';
  html += '<div class="book-meta">' + esc(catName(b.c)) + ' · ' + esc(b.w) + '</div>';
  html += '</div>';

  if (!c) {
    var A0 = A(b.id);
    html += '<div class="section"><h2>الكتاب</h2>';
    if (A0.book) {
      html += '<button class="btn" data-dl="' + A0.book + '|' + esc(b.id + '-book.pdf') + '">حمّل الكتاب كامل PDF</button>';
      html += '<div class="note">ده ملف الكتاب كامل. والملخص المكتوب والصوت والإنفوجرافيك بيتجهزوا وهيتضافوا هنا.</div>';
    } else {
      html += '<div class="note">' + esc(b.bookNote || 'الملخص والصوت والإنفوجرافيك لهذا الكتاب بيتجهزوا.') + '</div>';
    }
    html += '</div>';
    $("#app").innerHTML = html;
    $("#back").addEventListener("click", function () { try { history.replaceState(null, "", "#"); } catch (e) {} renderHome(); });
    var d0 = document.querySelectorAll("[data-dl]");
    for (var q0 = 0; q0 < d0.length; q0++) {
      d0[q0].addEventListener("click", function () {
        var pp = this.getAttribute("data-dl").split("|");
        download(pp[0], pp[1]);
      });
    }
    window.scrollTo(0, 0);
    return;
  }

  /* audio */
  if (!b.noAudio) {
  html += '<div class="section"><h2>الملخص الصوتي</h2>';
  if (A(b.id).audio) {
    html += '<audio id="bookaudio" controls preload="none" src="' + A(b.id).audio + '"></audio>';
    html += '<button class="btn gold" data-play="1">استمع للكتاب</button>';
    html += '<button class="btn" data-dl="' + A(b.id).audio + '|' + esc(b.id + '-audio.mp3') + '">حمّل الكتاب صوتيًا mp3</button>';
  } else {
    html += '<div class="note">التسجيل الصوتي بيتسجل بصوت دكتور جامعي بالعامية المصرية، وهيتضاف هنا أول ما يخلص.</div>';
  }
  html += '</div>';
  }

  /* written summary */
  for (var i = 0; i < c.sections.length; i++) html += sectionHTML(c.sections[i]);

  /* pdf + infographic */
  html += '<div class="section"><h2>الملخص PDF والإنفوجرافيك</h2>';
  if (A(b.id).pdf) {
    html += '<button class="btn gold" data-open="' + A(b.id).pdf + '">اقرأ الملخص PDF</button>';
    html += '<button class="btn" data-dl="' + A(b.id).pdf + '|' + esc(b.id + '-summary.pdf') + '">حمّل الملخص PDF</button>';
  } else {
    html += '<div class="note">ملف PDF للملخص بيتجهز.</div>';
  }
  if (A(b.id).info) {
    html += '<img class="infographic" src="' + A(b.id).info + '" alt="إنفوجرافيك ' + esc(b.t) + '">';
    html += '<button class="btn ghost" data-dl="' + A(b.id).info + '|' + esc(b.id + '-infographic.png') + '">حمّل الإنفوجرافيك صورة</button>';
  }
  html += '</div>';

  /* original book */
  html += '<div class="section"><h2>الكتاب الأصلي</h2>';
  if (A(b.id).book) {
    html += '<button class="btn gold" data-open="' + A(b.id).book + '">اقرأ الكتاب كامل</button>';
    html += '<button class="btn" data-dl="' + A(b.id).book + '|' + esc(b.id + '-book.pdf') + '">حمّل الكتاب كامل PDF</button>';
  } else if (A(b.id).bookUrl) {
    html += '<button class="btn gold" data-url-view="' + A(b.id).bookUrl + '">اقرأ الكتاب كامل</button>';
    html += '<button class="btn" data-url="' + A(b.id).bookUrl + '|' + esc(b.id + '-book.pdf') + '">حمّل الكتاب كامل PDF</button>';
    html += '<div class="note">الملف كبير، فبيتحمّل مرة واحدة من الموقع ويتحفظ في التنزيلات، وبعدها يفتح من غير نت.</div>';
  } else {
    html += '<div class="note">' + esc(b.bookNote || 'الكتاب الأصلي مش متاح إلكترونيًا بشكل قانوني، فاللي في التطبيق هو الملخص والصوت والإنفوجرافيك من إعداد أ. حسين أيمن محمد.') + '</div>';
  }
  html += '</div>';

  $("#app").innerHTML = html;
  $("#back").addEventListener("click", function () { try { history.replaceState(null, "", "#"); } catch (e) {} renderHome(); });
  var playBtn = document.querySelector("[data-play]");
  if (playBtn) playBtn.addEventListener("click", function () {
    var au = document.getElementById("bookaudio");
    if (!au) return;
    if (au.paused) { au.play(); this.textContent = "إيقاف الصوت"; }
    else { au.pause(); this.textContent = "استمع للكتاب"; }
  });
  var openers = document.querySelectorAll("[data-open]");
  for (var q = 0; q < openers.length; q++) {
    openers[q].addEventListener("click", function () {
      var p = this.getAttribute("data-open");
      if (window.AndroidSave && window.AndroidSave.open) {
        try { window.AndroidSave.open(p); return; } catch (e) {}
      }
      window.open(p, "_blank");
    });
  }
  var viewers = document.querySelectorAll("[data-url-view]");
  for (var v = 0; v < viewers.length; v++) {
    viewers[v].addEventListener("click", function () {
      window.open(this.getAttribute("data-url-view"), "_blank");
    });
  }
  var urls = document.querySelectorAll("[data-url]");
  for (var w = 0; w < urls.length; w++) {
    urls[w].addEventListener("click", function () {
      var u = this.getAttribute("data-url").split("|");
      if (window.AndroidSave && window.AndroidSave.saveUrl) {
        try { window.AndroidSave.saveUrl(u[0], u[1]); return; } catch (e) {}
      }
      download(u[0], u[1]);
    });
  }
  var dls = document.querySelectorAll("[data-dl]");
  for (var d = 0; d < dls.length; d++) {
    dls[d].addEventListener("click", function () {
      var p = this.getAttribute("data-dl").split("|");
      download(p[0], p[1]);
    });
  }
  window.scrollTo(0, 0);
}

function fromHash() {
  var h = location.hash || "";
  if (h.indexOf("#book=") === 0) {
    openBook(decodeURIComponent(h.slice(6)));
    return true;
  }
  return false;
}

document.addEventListener("DOMContentLoaded", function () {
  if (!fromHash()) renderHome();
  window.addEventListener("hashchange", function () { if (!fromHash()) renderHome(); });
  var fast = location.search.indexOf("nosplash") !== -1;
  setTimeout(function () {
    var sp = document.getElementById("splash");
    if (sp) sp.className = "hide";
  }, fast ? 0 : 2200);
  window.__back = function () {
    if ((location.hash || "").indexOf("#book=") === 0) {
      try { history.replaceState(null, "", "#"); } catch (e) {}
      renderHome();
      return true;
    }
    return false;
  };
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0 && !window.AndroidSave) {
    navigator.serviceWorker.register("sw.js").then(function (reg) {
      var ask = function () {
        if (navigator.serviceWorker.controller) {
          navigator.serviceWorker.controller.postMessage({ type: "prefetch" });
        } else if (reg && reg.active) {
          reg.active.postMessage({ type: "prefetch" });
        }
      };
      navigator.serviceWorker.ready.then(function () { setTimeout(ask, 1200); });
      window.addEventListener("online", ask);
      document.addEventListener("visibilitychange", function () { if (!document.hidden) ask(); });
    }).catch(function () {});
  }
});
