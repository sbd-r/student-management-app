"use strict";
/* শিক্ষার্থী ব্যবস্থাপনা — অফলাইন-প্রথম। সব ডেটা এই ফোনেই (localStorage) থাকে। */
(function () {
  var KEY = "sms.v1", SESS = "sms.session";
  var MONTHS = ["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"];

  function todayISO() { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function bn(n) { return String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[+d]; }); }

  /* ---------- storage (every access guarded) ---------- */
  function emptyDb() { return { v: 1, pin: null, classes: ["ষষ্ঠ", "সপ্তম", "অষ্টম"], monthlyDefault: 500, students: [], attendance: {}, fees: {}, exams: [], notices: [] }; }
  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) return Object.assign(emptyDb(), JSON.parse(raw)); } catch (e) {}
    return emptyDb();
  }
  var db = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { toast("সংরক্ষণ করা যায়নি, জায়গা কম থাকতে পারে"); } }
  function getSession() { try { return JSON.parse(sessionStorage.getItem(SESS) || "null"); } catch (e) { return null; } }
  function setSession(s) { try { s ? sessionStorage.setItem(SESS, JSON.stringify(s)) : sessionStorage.removeItem(SESS); } catch (e) {} }

  var sess = getSession();
  var view = "list";       // admin tab
  var tab = "home";        // viewer tab
  var tId = null;

  /* ---------- helpers ---------- */
  var app = document.getElementById("app"), tabbar = document.getElementById("tabbar"), who = document.getElementById("who");
  var toastEl = document.getElementById("toast"), toastT = null;
  function toast(msg) { toastEl.textContent = msg; toastEl.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { toastEl.hidden = true; }, 2200); }
  function student(id) { return db.students.find(function (s) { return s.id === id; }); }
  function sortStudents(list) { return list.slice().sort(function (a, b) { return a.cls.localeCompare(b.cls) || (+a.roll - +b.roll); }); }

  function feeStatus(s) {
    var f = db.fees[s.id] || { monthly: db.monthlyDefault, payments: [] };
    var d = new Date(), start = new Date(s.admitted || todayISO());
    var months = (d.getFullYear() - start.getFullYear()) * 12 + (d.getMonth() - start.getMonth()) + 1;
    if (months < 1) months = 1;
    var due = months * f.monthly;
    var paid = f.payments.reduce(function (a, p) { return a + (+p.amount || 0); }, 0);
    return { monthly: f.monthly, paid: paid, due: Math.max(0, due - paid), payments: f.payments };
  }
  function attendancePct(studentId) {
    var p = 0, t = 0;
    Object.keys(db.attendance).forEach(function (k) {
      var st = db.attendance[k][studentId];
      if (!st) return; t++; if (st === "P" || st === "L") p++;
    });
    return t ? Math.round(p / t * 100) : null;
  }

  /* ---------- login ---------- */
  function renderLogin() {
    tabbar.hidden = true; who.textContent = "";
    var needPin = !db.pin;
    app.innerHTML =
      '<section class="card"><h2>স্বাগতম</h2>' +
      '<p class="muted">আপনার ভূমিকা বেছে নিন।</p>' +
      '<div class="btns"><button id="rA" class="full">শিক্ষক / অ্যাডমিন</button></div>' +
      '<div class="btns"><button id="rS" class="ghost full">শিক্ষার্থী (দেখতে)</button></div>' +
      '<div class="btns"><button id="rP" class="ghost full">অভিভাবক / পরিবার (দেখতে)</button></div></section>' +
      '<section class="card" id="pinBox" hidden></section>';
    document.getElementById("rA").onclick = function () { askPin(needPin); };
    document.getElementById("rS").onclick = function () { pickStudent("student"); };
    document.getElementById("rP").onclick = function () { pickStudent("parent"); };
  }
  function askPin(first) {
    var box = document.getElementById("pinBox"); box.hidden = false;
    box.innerHTML = '<h3>' + (first ? "প্রথমবার: একটি পিন দিন" : "অ্যাডমিন পিন দিন") + '</h3>' +
      '<label>পিন (৪ সংখ্যা)</label><input id="pin" type="password" inputmode="numeric" maxlength="6">' +
      (first ? '<label>পিন আবার লিখুন</label><input id="pin2" type="password" inputmode="numeric" maxlength="6">' : "") +
      '<button id="pinOk" class="full">প্রবেশ করুন</button>';
    document.getElementById("pinOk").onclick = function () {
      var p = document.getElementById("pin").value.trim();
      if (first) {
        var p2 = document.getElementById("pin2").value.trim();
        if (p.length < 4) return toast("পিন কমপক্ষে ৪ সংখ্যার হতে হবে");
        if (p !== p2) return toast("দুটি পিন মেলেনি");
        db.pin = p; save();
      } else if (p !== db.pin) return toast("পিন ভুল");
      sess = { role: "admin" }; setSession(sess); render();
    };
  }
  function pickStudent(role) {
    if (!db.students.length) { app.innerHTML = '<section class="card"><p>এখনো কোনো শিক্ষার্থী যোগ করা হয়নি। অ্যাডমিন প্রথমে শিক্ষার্থী যোগ করুন।</p><div class="btns"><button id="bk" class="ghost">ফিরে যান</button></div></section>'; document.getElementById("bk").onclick = renderLogin; return; }
    var opts = sortStudents(db.students).map(function (s) { return '<option value="' + s.id + '">' + esc(s.cls) + ' · রোল ' + esc(s.roll) + ' · ' + esc(s.name) + '</option>'; }).join("");
    app.innerHTML = '<section class="card"><h2>' + (role === "student" ? "শিক্ষার্থী" : "অভিভাবক") + ' হিসেবে দেখুন</h2><label>নাম বেছে নিন</label><select id="sPick">' + opts + '</select><div class="btns"><button id="sGo">দেখুন</button><button id="sBack" class="ghost">ফিরে যান</button></div></section>';
    document.getElementById("sGo").onclick = function () { sess = { role: role, id: document.getElementById("sPick").value }; setSession(sess); tab = "home"; render(); };
    document.getElementById("sBack").onclick = renderLogin;
  }

  /* ---------- admin ---------- */
  var ADMIN_TABS = [["list", "শিক্ষার্থী"], ["att", "হাজিরা"], ["fee", "ফি"], ["exam", "ফলাফল"], ["notice", "নোটিশ"], ["data", "ব্যাকআপ"]];
  function renderAdmin() {
    tabbar.hidden = false; who.textContent = "অ্যাডমিন";
    tabbar.innerHTML = ADMIN_TABS.map(function (t) { return '<button data-tab="' + t[0] + '" class="' + (view === t[0] ? "on" : "") + '">' + t[1] + "</button>"; }).join("");
    var fn = { list: aList, att: aAtt, fee: aFee, exam: aExam, notice: aNotice, data: aData }[view];
    fn();
  }
  function classOptions(sel, withAll) {
    return (withAll ? '<option value="">সব ক্লাস</option>' : "") + db.classes.map(function (c) { return '<option ' + (c === sel ? "selected" : "") + ' value="' + esc(c) + '">' + esc(c) + "</option>"; }).join("");
  }
  function aList() {
    var rows = sortStudents(db.students).map(function (s) {
      return '<tr><td>' + esc(s.roll) + '</td><td>' + esc(s.name) + '<div class="muted">' + esc(s.cls) + ' · ' + esc(s.phone || "") + '</div></td><td class="num"><button class="ghost" data-edit="' + s.id + '">সম্পাদনা</button></td></tr>';
    }).join("");
    var form = tId === "new" || student(tId) ? studentForm(student(tId)) : "";
    app.innerHTML = '<section class="card"><div class="btns" style="margin:0 0 8px"><button id="addS">+ নতুন শিক্ষার্থী</button></div>' +
      (rows ? '<table><tr><th>রোল</th><th>নাম ও ক্লাস</th><th></th></tr>' + rows + "</table>" : '<p class="muted">এখনো কোনো শিক্ষার্থী নেই।</p>') + "</section>" + form;
    document.getElementById("addS").onclick = function () { tId = "new"; renderAdmin(); };
    app.querySelectorAll("[data-edit]").forEach(function (b) { b.onclick = function () { tId = b.getAttribute("data-edit"); renderAdmin(); }; });
    var sv = document.getElementById("sSave");
    if (sv) sv.onclick = function () {
      var name = document.getElementById("sName").value.trim(), roll = document.getElementById("sRoll").value.trim();
      if (!name || !roll) return toast("নাম ও রোল দিন");
      var data = { name: name, roll: roll, cls: document.getElementById("sCls").value, phone: document.getElementById("sPhone").value.trim(), guardian: document.getElementById("sGuard").value.trim(), admitted: document.getElementById("sAdm").value || todayISO() };
      if (tId === "new") { db.students.push(Object.assign({ id: uid() }, data)); toast("শিক্ষার্থী যোগ হয়েছে"); }
      else { Object.assign(student(tId), data); toast("সংরক্ষিত হয়েছে"); }
      save(); tId = null; renderAdmin();
    };
    var del = document.getElementById("sDel");
    if (del) del.onclick = function () {
      if (!confirm("এই শিক্ষার্থীর সব তথ্য মুছে যাবে। নিশ্চিত?")) return;
      db.students = db.students.filter(function (s) { return s.id !== tId; });
      delete db.fees[tId];
      Object.keys(db.attendance).forEach(function (k) { delete db.attendance[k][tId]; });
      save(); tId = null; renderAdmin();
    };
    var cn = document.getElementById("sCancel");
    if (cn) cn.onclick = function () { tId = null; renderAdmin(); };
  }
  function studentForm(s) {
    s = s || {};
    return '<section class="card"><h3>' + (s.id ? "শিক্ষার্থীর তথ্য" : "নতুন শিক্ষার্থী") + '</h3>' +
      '<label>নাম</label><input id="sName" value="' + esc(s.name) + '">' +
      '<div class="row"><div><label>রোল</label><input id="sRoll" inputmode="numeric" value="' + esc(s.roll) + '"></div>' +
      '<div><label>ক্লাস</label><select id="sCls">' + classOptions(s.cls) + '</select></div></div>' +
      '<label>অভিভাবকের নাম</label><input id="sGuard" value="' + esc(s.guardian) + '">' +
      '<label>মোবাইল নম্বর</label><input id="sPhone" inputmode="tel" value="' + esc(s.phone) + '">' +
      '<label>ভর্তির তারিখ</label><input id="sAdm" type="date" value="' + esc(s.admitted || todayISO()) + '">' +
      '<div class="btns"><button id="sSave">সংরক্ষণ</button><button id="sCancel" class="ghost">বাতিল</button>' +
      (s.id ? '<button id="sDel" class="danger">মুছুন</button>' : "") + "</div></section>";
  }

  function aAtt() {
    var date = (tId && tId.date) || todayISO(), cls = (tId && tId.cls) || db.classes[0];
    var key = date + "|" + cls;
    var list = sortStudents(db.students.filter(function (s) { return s.cls === cls; }));
    var marks = db.attendance[key] || {};
    var rows = list.map(function (s) {
      var st = marks[s.id] || "";
      return '<tr><td>' + esc(s.roll) + '</td><td>' + esc(s.name) + '</td><td class="num"><div class="seg">' +
        ["P", "A", "L"].map(function (c) { return '<button data-mark="' + s.id + '" data-v="' + c + '" class="' + (st === c ? "on" : "") + '">' + { P: "উপস্থিত", A: "অনুপস্থিত", L: "দেরি" }[c] + "</button>"; }).join("") +
        "</div></td></tr>";
    }).join("");
    var counts = { P: 0, A: 0, L: 0 }; list.forEach(function (s) { if (marks[s.id]) counts[marks[s.id]]++; });
    app.innerHTML = '<section class="card"><div class="row"><div><label>তারিখ</label><input type="date" id="aD" value="' + date + '"></div>' +
      '<div><label>ক্লাস</label><select id="aC">' + classOptions(cls) + '</select></div></div></section>' +
      '<section class="card">' + (list.length ? '<table>' + rows + '</table><p class="muted">উপস্থিত ' + bn(counts.P) + ' · অনুপস্থিত ' + bn(counts.A) + ' · দেরি ' + bn(counts.L) + '</p>' : '<p class="muted">এই ক্লাসে কোনো শিক্ষার্থী নেই।</p>') + "</section>";
    document.getElementById("aD").onchange = function () { tId = { date: this.value, cls: cls }; renderAdmin(); };
    document.getElementById("aC").onchange = function () { tId = { date: date, cls: this.value }; renderAdmin(); };
    app.querySelectorAll("[data-mark]").forEach(function (b) {
      b.onclick = function () {
        db.attendance[key] = db.attendance[key] || {};
        db.attendance[key][b.getAttribute("data-mark")] = b.getAttribute("data-v");
        save(); renderAdmin();
      };
    });
  }

  function aFee() {
    var cls = (tId && tId.fcls) || "";
    var list = sortStudents(db.students.filter(function (s) { return !cls || s.cls === cls; }));
    var rows = list.map(function (s) {
      var f = feeStatus(s);
      return '<tr><td>' + esc(s.name) + '<div class="muted">' + esc(s.cls) + ' · রোল ' + esc(s.roll) + '</div></td><td class="num">' + bn(f.paid) + '</td><td class="num"><b style="color:' + (f.due ? "var(--bad)" : "var(--ok)") + '">' + bn(f.due) + '</b></td><td class="num"><button class="ghost" data-pay="' + s.id + '">জমা</button></td></tr>';
    }).join("");
    app.innerHTML = '<section class="card"><label>ক্লাস</label><select id="fC">' + classOptions(cls, true) + '</select>' +
      '<label>মাসিক ফি (ডিফল্ট, টাকা)</label><input id="fM" inputmode="numeric" value="' + db.monthlyDefault + '"><p class="hint">ডিফল্ট পরিবর্তনের পর নতুন শিক্ষার্থী ও অ-নির্দিষ্ট শিক্ষার্থীদের জন্য কার্যকর হবে।</p></section>' +
      '<section class="card">' + (rows ? '<table><tr><th>শিক্ষার্থী</th><th class="num">জমা</th><th class="num">বকেয়া</th><th></th></tr>' + rows + "</table>" : '<p class="muted">কোনো শিক্ষার্থী নেই।</p>') + "</section>" + payForm();
    document.getElementById("fC").onchange = function () { tId = { fcls: this.value }; renderAdmin(); };
    document.getElementById("fM").onchange = function () { var v = +this.value; if (v > 0) { db.monthlyDefault = v; save(); toast("ডিফল্ট ফি সংরক্ষিত"); renderAdmin(); } };
    app.querySelectorAll("[data-pay]").forEach(function (b) { b.onclick = function () { payingId = b.getAttribute("data-pay"); renderAdmin(); }; });
    var pcn = document.getElementById("payCancel");
    if (pcn) pcn.onclick = function () { payingId = null; renderAdmin(); };
    var pb = document.getElementById("payOk");
    if (pb) pb.onclick = function () {
      var amt = +document.getElementById("pAmt").value, note = document.getElementById("pNote").value.trim();
      if (!(amt > 0)) return toast("সঠিক টাকার পরিমাণ দিন");
      var f = db.fees[payingId] || { monthly: db.monthlyDefault, payments: [] };
      f.payments.push({ date: todayISO(), amount: amt, note: note }); db.fees[payingId] = f;
      payingId = null; save(); toast("জমা নেওয়া হয়েছে"); renderAdmin();
    };
  }
  var payingId = null;
  function payForm() {
    if (!payingId || !student(payingId)) return "";
    var s = student(payingId), f = feeStatus(s);
    return '<section class="card"><h3>' + esc(s.name) + ' — টাকা জমা</h3><p class="muted">বকেয়া: ' + bn(f.due) + ' টাকা</p>' +
      '<label>টাকা</label><input id="pAmt" inputmode="numeric" value="' + (f.due || f.monthly) + '"><label>নোট (ঐচ্ছিক)</label><input id="pNote" placeholder="যেমন: জানুয়ারি মাসের ফি">' +
      '<div class="btns"><button id="payOk">জমা নিন</button><button class="ghost" id="payCancel">বাতিল</button></div></section>';
  }

  function aExam() {
    var ex = (tId && tId.ex) ? db.exams.find(function (e) { return e.id === tId.ex; }) : null;
    var cls = (tId && tId.ecls) || db.classes[0];
    var head = '<section class="card"><h3>পরীক্ষা</h3><div class="seg">' +
      db.exams.map(function (e) { return '<button data-ex="' + e.id + '" class="' + (ex && ex.id === e.id ? "on" : "") + '">' + esc(e.name) + "</button>"; }).join("") +
      '<button id="newEx">+ নতুন পরীক্ষা</button></div></section>';
    var form = "";
    if (tId && tId.newEx) {
      form = '<section class="card"><h3>নতুন পরীক্ষা</h3><label>নাম</label><input id="xName" placeholder="যেমন: অর্ধ-বার্ষিক ২০২৭"><label>বিষয় (কমা দিয়ে)</label><input id="xSub" placeholder="বাংলা, ইংরেজি, গণিত, বিজ্ঞান"><label>পাস নম্বর (%)</label><input id="xPass" inputmode="numeric" value="33"><div class="btns"><button id="xSave">তৈরি করুন</button><button class="ghost" id="xCancel">বাতিল</button></div></section>';
    }
    var body = "";
    if (ex) {
      var list = sortStudents(db.students.filter(function (s) { return s.cls === ex.cls; }));
      var rows = list.map(function (s) {
        var mk = (ex.marks[s.id] || {});
        var cells = ex.subjects.map(function (sub) { return '<td><input inputmode="numeric" style="min-width:64px;width:72px" data-m="' + s.id + '|' + esc(sub) + '" value="' + (mk[sub] != null ? mk[sub] : "") + '"></td>'; }).join("");
        var r = result(ex, s);
        return '<tr><td>' + esc(s.name) + '</td>' + cells + '<td class="num">' + (r.total != null ? bn(r.total) : "-") + '</td><td class="num">' + (r.pass == null ? "" : '<span class="pill ' + (r.pass ? "p" : "a") + '">' + (r.pass ? "পাস" : "ফেল") + "</span>") + "</td></tr>";
      }).join("");
      body = '<section class="card"><div class="row"><div><label>পরীক্ষা: ' + esc(ex.name) + '</label></div><div><label>ক্লাস</label><select id="eC">' + classOptions(ex.cls) + '</select></div></div>' +
        (list.length ? '<div style="overflow:auto"><table><tr><th>নাম</th>' + ex.subjects.map(function (x) { return "<th>" + esc(x) + "</th>"; }).join("") + '<th class="num">মোট</th><th></th></tr>' + rows + "</table></div>" : '<p class="muted">এই ক্লাসে শিক্ষার্থী নেই।</p>') +
        '<div class="btns"><button id="exDel" class="danger">পরীক্ষা মুছুন</button></div></section>';
    }
    app.innerHTML = head + form + body;
    app.querySelectorAll("[data-ex]").forEach(function (b) { b.onclick = function () { tId = { ex: b.getAttribute("data-ex"), ecls: cls }; renderAdmin(); }; });
    document.getElementById("newEx").onclick = function () { tId = { newEx: true }; renderAdmin(); };
    var xs = document.getElementById("xSave");
    if (xs) xs.onclick = function () {
      var name = document.getElementById("xName").value.trim(), subs = document.getElementById("xSub").value.split(",").map(function (x) { return x.trim(); }).filter(Boolean);
      if (!name || !subs.length) return toast("নাম ও বিষয় দিন");
      var e = { id: uid(), name: name, cls: cls, subjects: subs, pass: +document.getElementById("xPass").value || 33, marks: {} };
      db.exams.push(e); save(); tId = { ex: e.id, ecls: cls }; renderAdmin();
    };
    var xc = document.getElementById("xCancel"); if (xc) xc.onclick = function () { tId = ex ? { ex: ex.id, ecls: cls } : null; renderAdmin(); };
    var ec = document.getElementById("eC"); if (ec) ec.onchange = function () { tId = { ex: ex.id, ecls: this.value }; renderAdmin(); };
    app.querySelectorAll("[data-m]").forEach(function (inp) {
      inp.onchange = function () {
        var parts = inp.getAttribute("data-m").split("|"), sid = parts[0], sub = parts[1];
        ex.marks[sid] = ex.marks[sid] || {};
        var v = inp.value.trim() === "" ? null : +inp.value;
        if (v != null && (isNaN(v) || v < 0)) return toast("সঠিক নম্বর দিন");
        ex.marks[sid][sub] = v; save(); renderAdmin();
      };
    });
    var xd = document.getElementById("exDel");
    if (xd) xd.onclick = function () { if (!confirm("এই পরীক্ষার সব নম্বর মুছে যাবে। নিশ্চিত?")) return; db.exams = db.exams.filter(function (e) { return e.id !== ex.id; }); save(); tId = null; renderAdmin(); };
  }
  function result(ex, s) {
    var mk = ex.marks[s.id]; if (!mk) return { total: null, pass: null };
    var total = 0, any = false, failed = false, max = 0;
    ex.subjects.forEach(function (sub) { var v = mk[sub]; if (v != null) { any = true; total += v; max += 100; } });
    if (!any) return { total: null, pass: null };
    ex.subjects.forEach(function (sub) { var v = mk[sub]; if (v != null && v < ex.pass) failed = true; });
    var complete = ex.subjects.every(function (sub) { return mk[sub] != null; });
    return { total: total, pass: complete ? !failed : null, pct: max ? Math.round(total / max * 100) : 0 };
  }

  function aNotice() {
    var list = db.notices.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
    app.innerHTML = '<section class="card"><h3>নতুন নোটিশ</h3><label>শিরোনাম</label><input id="nT"><label>বিবরণ</label><textarea id="nB"></textarea><div class="btns"><button id="nS">প্রকাশ করুন</button></div></section>' +
      list.map(function (n) { return '<section class="card"><b>' + esc(n.title) + '</b><div class="muted">' + esc(n.date) + '</div><p style="white-space:pre-wrap;margin:6px 0 0">' + esc(n.body) + '</p><div class="btns"><button class="danger" data-nd="' + n.id + '">মুছুন</button></div></section>'; }).join("");
    document.getElementById("nS").onclick = function () {
      var t = document.getElementById("nT").value.trim(), b = document.getElementById("nB").value.trim();
      if (!t) return toast("শিরোনাম দিন");
      db.notices.push({ id: uid(), date: todayISO(), title: t, body: b }); save(); toast("নোটিশ প্রকাশ হয়েছে"); renderAdmin();
    };
    app.querySelectorAll("[data-nd]").forEach(function (b) { b.onclick = function () { db.notices = db.notices.filter(function (n) { return n.id !== b.getAttribute("data-nd"); }); save(); renderAdmin(); }; });
  }

  function aData() {
    app.innerHTML = '<section class="card"><h3>ব্যাকআপ ও পুনরুদ্ধার</h3><p class="muted">সব ডেটা একটি টেক্সট কোডে নিন। ফোন বদলাতে বা নিরাপদে রাখতে এটি কপি করে সংরক্ষণ করুন।</p>' +
      '<div class="btns"><button id="exp">ডেটা কপি করুন</button></div>' +
      '<label>পুনরুদ্ধার: কপি করা কোড এখানে পেস্ট করুন</label><textarea id="imp" style="min-height:120px"></textarea>' +
      '<div class="btns"><button id="imOk" class="danger">পুনরুদ্ধার করুন (বর্তমান ডেটা বদলে যাবে)</button></div>' +
      '<hr style="border:0;border-top:1px solid var(--line);margin:14px 0"><div class="btns"><button id="pinChg" class="ghost">অ্যাডমিন পিন বদলান</button><button id="lo" class="ghost">লগআউট</button></div></section>';
    document.getElementById("exp").onclick = function () {
      var txt = JSON.stringify(db);
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { toast("কপি হয়েছে"); }, function () { var el = document.getElementById("imp"); if (el) el.value = txt; toast("কপি করা যায়নি, নিচের বক্স থেকে কপি করুন"); });
      else { var el2 = document.getElementById("imp"); if (el2) el2.value = txt; toast("নিচের বক্স থেকে কপি করুন"); }
    };
    document.getElementById("imOk").onclick = function () {
      var raw = document.getElementById("imp").value.trim();
      if (!raw) return toast("কোড পেস্ট করুন");
      try {
        var parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.students)) throw new Error("bad");
        if (!confirm("বর্তমান ডেটা বদলে যাবে। নিশ্চিত?")) return;
        db = Object.assign(emptyDb(), parsed); save(); toast("পুনরুদ্ধার হয়েছে"); renderAdmin();
      } catch (e) { toast("কোডটি সঠিক নয়"); }
    };
    document.getElementById("pinChg").onclick = function () {
      var p = prompt("নতুন পিন (৪ সংখ্যা)"); if (!p || p.length < 4) return toast("পিন কমপক্ষে ৪ সংখ্যার");
      db.pin = p; save(); toast("পিন বদলানো হয়েছে");
    };
    document.getElementById("lo").onclick = function () { sess = null; setSession(null); tab = "home"; render(); };
  }

  /* ---------- viewer (student / parent) ---------- */
  var V_TABS = [["home", "আমার তথ্য"], ["att", "হাজিরা"], ["fee", "ফি"], ["res", "ফলাফল"], ["not", "নোটিশ"]];
  function renderViewer() {
    var s = student(sess.id);
    if (!s) { sess = null; setSession(null); return renderLogin(); }
    tabbar.hidden = false; who.textContent = (sess.role === "parent" ? "অভিভাবক" : "শিক্ষার্থী") + " · " + s.name;
    tabbar.innerHTML = V_TABS.map(function (t) { return '<button data-tab="' + t[0] + '" class="' + (tab === t[0] ? "on" : "") + '">' + t[1] + "</button>"; }).join("");
    var f = feeStatus(s), pct = attendancePct(s.id);
    if (tab === "home") {
      app.innerHTML = '<section class="card"><h2>' + esc(s.name) + '</h2><p class="muted">' + esc(s.cls) + ' · রোল ' + esc(s.roll) + (s.guardian ? " · অভিভাবক: " + esc(s.guardian) : "") + '</p>' +
        '<div class="stats"><div><b>' + (pct == null ? "-" : bn(pct) + "%") + '</b>হাজিরা</div><div><b>' + bn(f.paid) + '</b>জমা (টাকা)</div><div><b style="color:' + (f.due ? "var(--bad)" : "var(--ok)") + '">' + bn(f.due) + '</b>বকেয়া (টাকা)</div></div></section>';
    } else if (tab === "att") {
      var rows = Object.keys(db.attendance).sort().reverse().map(function (k) {
        var st = db.attendance[k][s.id]; if (!st) return "";
        var d = k.split("|")[0];
        return '<tr><td>' + esc(d) + '</td><td class="num"><span class="pill ' + st.toLowerCase() + '">' + { P: "উপস্থিত", A: "অনুপস্থিত", L: "দেরি" }[st] + "</span></td></tr>";
      }).join("");
      app.innerHTML = '<section class="card"><h2>হাজিরা</h2>' + (rows ? '<table>' + rows + "</table>" : '<p class="muted">এখনো হাজিরা নেওয়া হয়নি।</p>') + "</section>";
    } else if (tab === "fee") {
      var prow = f.payments.slice().reverse().map(function (p) { return '<tr><td>' + esc(p.date) + '</td><td>' + esc(p.note) + '</td><td class="num">' + bn(p.amount) + "</td></tr>"; }).join("");
      app.innerHTML = '<section class="card"><h2>ফি</h2><p>মাসিক ফি: <b>' + bn(f.monthly) + '</b> টাকা</p><p>বকেয়া: <b style="color:' + (f.due ? "var(--bad)" : "var(--ok)") + '">' + bn(f.due) + '</b> টাকা</p>' +
        (prow ? '<table><tr><th>তারিখ</th><th>নোট</th><th class="num">টাকা</th></tr>' + prow + "</table>" : '<p class="muted">এখনো কোনো পেমেন্ট জমা হয়নি।</p>') + "</section>";
    } else if (tab === "res") {
      var cards = db.exams.filter(function (e) { return e.cls === s.cls; }).map(function (e) {
        var r = result(e, s);
        if (r.total == null) return '<section class="card"><b>' + esc(e.name) + '</b><p class="muted">ফলাফল এখনো প্রকাশ হয়নি।</p></section>';
        var rows = e.subjects.map(function (sub) { var v = (e.marks[s.id] || {})[sub]; return "<tr><td>" + esc(sub) + '</td><td class="num">' + (v == null ? "-" : bn(v)) + "</td></tr>"; }).join("");
        return '<section class="card"><div class="row" style="align-items:center"><b>' + esc(e.name) + '</b><span class="pill ' + (r.pass == null ? "l" : r.pass ? "p" : "a") + '">' + (r.pass == null ? "অসম্পূর্ণ" : r.pass ? "পাস" : "ফেল") + '</span></div><table>' + rows + '<tr><th>মোট</th><th class="num">' + bn(r.total) + " (" + bn(r.pct) + "%)</th></tr></table></section>";
      }).join("");
      app.innerHTML = "<h2>ফলাফল</h2>" + (cards || '<section class="card"><p class="muted">এই ক্লাসের কোনো পরীক্ষা নেই।</p></section>');
    } else if (tab === "not") {
      var nl = db.notices.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).map(function (n) { return '<section class="card"><b>' + esc(n.title) + '</b><div class="muted">' + esc(n.date) + '</div><p style="white-space:pre-wrap;margin:6px 0 0">' + esc(n.body) + "</p></section>"; }).join("");
      app.innerHTML = "<h2>নোটিশ</h2>" + (nl || '<section class="card"><p class="muted">কোনো নোটিশ নেই।</p></section>');
    }
    var lo = document.createElement("section");
    lo.className = "card"; lo.innerHTML = '<div class="btns"><button class="ghost" id="vOut">লগআউট</button></div>';
    app.appendChild(lo);
    document.getElementById("vOut").onclick = function () { sess = null; setSession(null); tab = "home"; render(); };
  }

  /* ---------- router ---------- */
  function render() {
    if (!sess) return renderLogin();
    if (sess.role === "admin") return renderAdmin();
    return renderViewer();
  }
  tabbar.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-tab]"); if (!b) return;
    if (sess && sess.role === "admin") { view = b.getAttribute("data-tab"); tId = null; payingId = null; }
    else tab = b.getAttribute("data-tab");
    render();
  });
  render();
})();
