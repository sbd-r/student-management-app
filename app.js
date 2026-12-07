"use strict";
/* শিক্ষার্থী ব্যবস্থাপনা — অফলাইন-প্রথম। সব ডেটা এই ফোনেই (localStorage) থাকে। */
(() => {
  const KEY = "sms.v1", SESS = "sms.session";
  const MONTHS = ["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"];
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const bn = n => String(n).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[+d]);
  const pad = n => (n < 10 ? "0" : "") + n;
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const code4 = () => String(1000 + Math.floor(Math.random() * 9000));
  const taka = n => "৳" + bn((+n || 0).toLocaleString("en-IN"));
  const fdate = iso => { const p = String(iso || "").split("-"); return p.length === 3 ? bn(+p[2]) + " " + MONTHS[+p[1] - 1] + " " + bn(p[0]) : ""; };

  /* ---------- icons ---------- */
  const IC = {
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.5 0 4 1.8 4 4.5"/>',
    check: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="m9 15 2 2 4-4"/>',
    wallet: '<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18"/><circle cx="16.5" cy="14.5" r="1.2"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
    camera: '<path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1C10.7 20 4 13.3 4 5a1 1 0 0 1 1-1z"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
    share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>',
    bell: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l1.5 2h-15z"/><path d="M10 21h4"/>',
    award: '<circle cx="12" cy="9" r="5.5"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
    logout: '<path d="M10 4H5v16h5"/><path d="m14 8 4 4-4 4M18 12H9"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    book: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v14"/>',
    save: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    shield: '<path d="M12 3 5 6v6c0 4.2 2.8 7.4 7 9 4.2-1.6 7-4.8 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
    user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"/>',
    family: '<circle cx="8" cy="8" r="2.8"/><circle cx="16.5" cy="9.5" r="2.2"/><path d="M3 19c0-3 2.3-5 5-5s5 2 5 5"/><path d="M14 19c0-2.4 1.4-4 3.5-4s3.5 1.6 3.5 4"/>'
  };
  const ic = (n, s) => `<svg class="ic" viewBox="0 0 24 24" width="${s || 22}" height="${s || 22}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;

  /* ---------- storage (every access guarded) ---------- */
  const blank = () => ({ v: 2, pin: null, inst: "আপনার প্রতিষ্ঠান", theme: "auto", classes: ["ষষ্ঠ", "সপ্তম", "অষ্টম"], monthlyDefault: 500, students: [], attendance: {}, fees: {}, exams: [], notices: [] });
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const d = Object.assign(blank(), JSON.parse(raw)); d.students.forEach(s => { if (!s.code) s.code = code4(); }); return d; }
    } catch (e) {}
    return blank();
  }
  let db = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { toast("সংরক্ষণ করা যায়নি, জায়গা কম থাকতে পারে"); } }
  const getSess = () => { try { return JSON.parse(sessionStorage.getItem(SESS) || "null"); } catch (e) { return null; } };
  const setSess = s => { try { s ? sessionStorage.setItem(SESS, JSON.stringify(s)) : sessionStorage.removeItem(SESS); } catch (e) {} };
  function applyTheme() { const r = document.documentElement; if (db.theme === "auto") r.removeAttribute("data-theme"); else r.setAttribute("data-theme", db.theme); }

  /* ---------- state ---------- */
  let sess = getSess();
  let view = "home";      // current tab
  let stack = [];         // sub screens: [{n:"profile", id}, ...]
  let tmp = {};           // screen-local state (filters, form drafts)
  const app = $("app"), tabbar = $("tabbar"), hdr = $("hdr"), toastEl = $("toast");
  let toastT = null;
  function toast(msg) { toastEl.textContent = msg; toastEl.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { toastEl.hidden = true; }, 2400); }

  /* ---------- data helpers ---------- */
  const S = id => db.students.find(s => s.id === id);
  const sorted = list => list.slice().sort((a, b) => a.cls.localeCompare(b.cls, "bn") || (+a.roll - +b.roll));
  function hue(name) { let h = 0; for (const c of String(name)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; }
  function avatar(s, size) {
    const px = size || 44;
    if (s.photo) return `<span class="av" style="width:${px}px;height:${px}px"><img alt="" src="${s.photo}"></span>`;
    return `<span class="av" style="width:${px}px;height:${px}px;font-size:${Math.round(px * .42)}px;background:hsl(${hue(s.name)} 45% 40%)">${esc([...String(s.name)][0] || "?")}</span>`;
  }
  function fee(s) {
    const monthly = +s.monthly || db.monthlyDefault, f = db.fees[s.id] || { payments: [] };
    const d = new Date(), st = new Date((s.admitted || today()) + "T00:00:00");
    let months = (d.getFullYear() - st.getFullYear()) * 12 + d.getMonth() - st.getMonth() + 1; if (months < 1) months = 1;
    const paid = f.payments.reduce((a, p) => a + (+p.amount || 0), 0);
    return { monthly, months, total: months * monthly, paid, due: Math.max(0, months * monthly - paid), payments: f.payments };
  }
  function attPct(id) {
    let p = 0, t = 0;
    Object.keys(db.attendance).forEach(k => { const v = db.attendance[k][id]; if (!v) return; t++; if (v !== "A") p++; });
    return t ? Math.round(p / t * 100) : null;
  }
  const gp = m => m >= 80 ? 5 : m >= 70 ? 4 : m >= 60 ? 3.5 : m >= 50 ? 3 : m >= 40 ? 2 : m >= 33 ? 1 : 0;
  const gl = m => m >= 80 ? "A+" : m >= 70 ? "A" : m >= 60 ? "A-" : m >= 50 ? "B" : m >= 40 ? "C" : m >= 33 ? "D" : "F";
  function res(ex, s) {
    const mk = ex.marks[s.id] || {}; let total = 0, n = 0, pts = 0, fail = false;
    ex.subjects.forEach(sub => { const v = mk[sub]; if (v != null) { n++; total += v; if (v < ex.pass) fail = true; else pts += gp(v); } });
    if (!n) return { total: null, pass: null, mk };
    const complete = n === ex.subjects.length;
    return { total, mk, complete, pass: complete ? !fail : null, gpa: complete ? (fail ? 0 : pts / ex.subjects.length) : null, pct: Math.round(total / (n * 100) * 100) };
  }
  function examRows(ex) {
    const rows = sorted(db.students.filter(s => s.cls === ex.cls)).map(s => ({ s, r: res(ex, s) }));
    rows.filter(x => x.r.pass != null).sort((a, b) => b.r.total - a.r.total).forEach((x, i) => { x.r.rank = i + 1; });
    return rows;
  }
  const fgpa = g => bn((Math.round(g * 100) / 100).toFixed(2));
  const waNum = p => { p = String(p || "").replace(/\D/g, ""); if (p.charAt(0) === "0") p = "88" + p; return p; };
  const waLink = (p, msg) => "https://wa.me/" + waNum(p) + "?text=" + encodeURIComponent(msg);

  /* ---------- photo (camera or gallery → small square JPEG) ---------- */
  function readPhoto(file, cb) {
    const fr = new FileReader();
    fr.onerror = () => cb(null);
    fr.onload = () => {
      const im = new Image();
      im.onerror = () => cb(null);
      im.onload = () => {
        const N = 240, c = document.createElement("canvas"); c.width = c.height = N;
        const m = Math.min(im.width, im.height), x = c.getContext("2d");
        x.drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, N, N);
        cb(c.toDataURL("image/jpeg", 0.72));
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  /* ---------- small UI pieces ---------- */
  const classChips = (cur, act, all) => `<div class="chips">${all ? `<button class="chip ${cur ? "" : "on"}" data-act="${act}" data-v="">সব</button>` : ""}${db.classes.map(c => `<button class="chip ${c === cur ? "on" : ""}" data-act="${act}" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div>`;
  const classOpts = sel => db.classes.map(c => `<option ${c === sel ? "selected" : ""} value="${esc(c)}">${esc(c)}</option>`).join("");
  const tile = (v, l, tone) => `<div class="tile ${tone || ""}"><b>${v}</b><span>${l}</span></div>`;
  const empty = (icon, t, d) => `<div class="empty">${ic(icon, 34)}<b>${t}</b>${d ? `<span>${d}</span>` : ""}</div>`;
  const pill = (t, tone) => `<span class="pill ${tone}">${t}</span>`;
  const rowBtn = (act, id, inner) => `<button class="row" data-act="${act}" data-id="${id}">${inner}${ic("chevron", 18)}</button>`;

  /* ---------- navigation ---------- */
  function openSub(o) { stack.push(o); try { history.pushState({ s: stack.length }, ""); } catch (e) {} render(true); }
  function closeSub() { if (stack.length) { try { history.back(); return; } catch (e) {} stack.pop(); } render(); }
  function replaceSub(o) { stack[stack.length - 1] = o; render(true); }
  window.addEventListener("popstate", () => { stack.pop(); tmp = {}; render(); });
  function switchTab(v) {
    const n = stack.length; stack = []; view = v; tmp = {};
    if (n) { try { history.go(-n); } catch (e) {} }
    render(true);
  }

  /* ---------- screens: login ---------- */
  function scrLogin() {
    const mode = tmp.login || "";
    const first = !db.pin;
    let form = "";
    if (mode === "admin") {
      form = `<div class="card"><h3>${first ? "প্রথমবার: একটি পিন ঠিক করুন" : "অ্যাডমিন পিন দিন"}</h3>
        <label>পিন (কমপক্ষে ৪ সংখ্যা)</label><input id="pin" type="password" inputmode="numeric" maxlength="8" autocomplete="off">
        ${first ? '<label>পিন আবার লিখুন</label><input id="pin2" type="password" inputmode="numeric" maxlength="8" autocomplete="off">' : ""}
        <button class="btn full" data-act="admin-in">প্রবেশ করুন</button></div>`;
    } else if (mode === "student" || mode === "parent") {
      form = `<div class="card"><h3>${mode === "student" ? "শিক্ষার্থী হিসেবে প্রবেশ" : "অভিভাবক হিসেবে প্রবেশ"}</h3>
        <p class="hint">শিক্ষক আপনাকে রোল ও ৪ সংখ্যার কোড দেবেন।</p>
        <label>ক্লাস</label><select id="vc">${classOpts("")}</select>
        <label>রোল</label><input id="vr" inputmode="numeric" autocomplete="off">
        <label>কোড</label><input id="vk" type="password" inputmode="numeric" maxlength="4" autocomplete="off">
        <button class="btn full" data-act="viewer-in">প্রবেশ করুন</button></div>`;
    }
    return { t: "", h: `<section class="hero"><span class="hero-ic">${ic("book", 34)}</span><h1>${esc(db.inst)}</h1><p>শিক্ষার্থী ব্যবস্থাপনা</p></section>
      <div class="roles">
        <button class="role ${mode === "admin" ? "on" : ""}" data-act="role" data-v="admin"><span>${ic("shield", 26)}</span><b>শিক্ষক / অ্যাডমিন</b><small>পিন দিয়ে</small></button>
        <button class="role ${mode === "student" ? "on" : ""}" data-act="role" data-v="student"><span>${ic("user", 26)}</span><b>শিক্ষার্থী</b><small>রোল ও কোড</small></button>
        <button class="role ${mode === "parent" ? "on" : ""}" data-act="role" data-v="parent"><span>${ic("family", 26)}</span><b>অভিভাবক</b><small>রোল ও কোড</small></button>
      </div>${form}` };
  }

  /* ---------- screens: admin ---------- */
  function scrHome() {
    const t = today(), sts = db.students;
    let pres = 0, marked = 0;
    Object.keys(db.attendance).forEach(k => { if (k.split("|")[0] !== t) return; Object.values(db.attendance[k]).forEach(v => { marked++; if (v !== "A") pres++; }); });
    const dues = sts.map(s => ({ s, f: fee(s) })), totalDue = dues.reduce((a, x) => a + x.f.due, 0);
    const mo = t.slice(0, 7); let collected = 0;
    Object.values(db.fees).forEach(f => f.payments.forEach(p => { if ((p.date || "").slice(0, 7) === mo) collected += +p.amount || 0; }));
    const top = dues.filter(x => x.f.due > 0).sort((a, b) => b.f.due - a.f.due).slice(0, 4);
    const nt = db.notices.slice().sort((a, b) => b.date.localeCompare(a.date))[0];
    const byClass = db.classes.map(c => `<span class="chip static">${esc(c)} · ${bn(sts.filter(s => s.cls === c).length)}</span>`).join("");
    return { t: db.inst, sub: fdate(t), h: `
      <div class="tiles">${tile(bn(sts.length), "মোট শিক্ষার্থী")}${tile(marked ? bn(Math.round(pres / marked * 100)) + "%" : "–", "আজকের হাজিরা", marked ? "" : "mute")}${tile(taka(collected), "এ মাসে জমা", "ok")}${tile(taka(totalDue), "মোট বকেয়া", totalDue ? "bad" : "ok")}</div>
      <div class="quick">
        <button data-act="q-add">${ic("plus")}<span>নতুন শিক্ষার্থী</span></button>
        <button data-act="q-att">${ic("check")}<span>হাজিরা নিন</span></button>
        <button data-act="q-fee">${ic("wallet")}<span>ফি জমা</span></button>
        <button data-act="q-exam">${ic("award")}<span>ফলাফল</span></button>
      </div>
      ${sts.length ? `<section class="card"><h3>ক্লাস অনুযায়ী</h3><div class="chips">${byClass}</div></section>` : `<section class="card">${empty("users", "এখনো কোনো শিক্ষার্থী নেই", "উপরের \"নতুন শিক্ষার্থী\" চেপে শুরু করুন।")}</section>`}
      ${top.length ? `<section class="card"><div class="card-h"><h3>বকেয়া বেশি</h3><button class="link" data-act="q-fee">সব দেখুন</button></div>${top.map(x => rowBtn("open-profile", x.s.id, `${avatar(x.s, 40)}<span class="rt"><b>${esc(x.s.name)}</b><small>${esc(x.s.cls)} · রোল ${bn(x.s.roll)}</small></span><span class="amt bad">${taka(x.f.due)}</span>`)).join("")}</section>` : ""}
      ${nt ? `<section class="card"><div class="card-h"><h3>সর্বশেষ নোটিশ</h3><button class="link" data-act="q-notice">সব দেখুন</button></div><b>${esc(nt.title)}</b><small class="muted"> · ${fdate(nt.date)}</small><p class="body">${esc(nt.body)}</p></section>` : ""}` };
  }

  function listHtml() {
    const q = (tmp.q || "").trim().toLowerCase(), c = tmp.cls || "";
    const list = sorted(db.students).filter(s => (!c || s.cls === c) && (!q || (s.name + " " + s.roll + " " + (s.phone || "")).toLowerCase().includes(q)));
    if (!list.length) return empty("users", db.students.length ? "কোনো ফল মেলেনি" : "এখনো কোনো শিক্ষার্থী নেই", db.students.length ? "" : "নিচের + বাটনে চেপে যোগ করুন।");
    return `<div class="list">${list.map(s => { const f = fee(s); return rowBtn("open-profile", s.id, `${avatar(s, 46)}<span class="rt"><b>${esc(s.name)}</b><small>${esc(s.cls)} · রোল ${bn(s.roll)}</small></span>${f.due ? `<span class="amt bad">${taka(f.due)}</span>` : pill("পরিশোধিত", "p")}`); }).join("")}</div>`;
  }
  function scrStudents() {
    return { t: "শিক্ষার্থী", sub: bn(db.students.length) + " জন", h: `
      <label class="search">${ic("search", 20)}<input id="q" type="search" placeholder="নাম, রোল বা মোবাইল দিয়ে খুঁজুন" value="${esc(tmp.q || "")}" autocomplete="off"></label>
      ${classChips(tmp.cls || "", "f-cls", true)}
      <div id="lst">${listHtml()}</div>
      <button class="fab" data-act="q-add" aria-label="নতুন শিক্ষার্থী">${ic("plus", 26)}</button>` };
  }

  function scrProfile(o) {
    const s = S(o.id); if (!s) return { t: "", h: empty("users", "শিক্ষার্থী পাওয়া যায়নি") };
    const f = fee(s), pct = attPct(s.id);
    const exs = db.exams.filter(e => e.cls === s.cls).map(e => ({ e, r: res(e, s) })).filter(x => x.r.total != null);
    const last = exs[exs.length - 1];
    const info = [["অভিভাবক", s.guardian], ["মোবাইল", s.phone ? bn(s.phone) : ""], ["ঠিকানা", s.address], ["রক্তের গ্রুপ", s.blood], ["ভর্তি", fdate(s.admitted)], ["লগইন কোড", s.code]].filter(x => x[1]);
    return { t: "শিক্ষার্থীর প্রোফাইল", back: true, h: `
      <section class="card prof">${avatar(s, 96)}<h2>${esc(s.name)}</h2><p class="muted">${esc(s.cls)} · রোল ${bn(s.roll)}</p>
        <div class="acts">
          ${s.phone ? `<a class="rb" href="tel:${esc(s.phone)}">${ic("phone", 20)}<span>কল</span></a><a class="rb" href="${waLink(s.phone, "")}" target="_blank" rel="noopener">${ic("chat", 20)}<span>হোয়াটসঅ্যাপ</span></a>` : ""}
          <button class="rb" data-act="edit-s" data-id="${s.id}">${ic("edit", 20)}<span>সম্পাদনা</span></button>
        </div></section>
      <div class="tiles three">${tile(pct == null ? "–" : bn(pct) + "%", "হাজিরা", pct == null ? "mute" : pct >= 75 ? "ok" : "bad")}${tile(taka(f.due), "বকেয়া", f.due ? "bad" : "ok")}${tile(last ? (last.r.gpa != null ? fgpa(last.r.gpa) : "–") : "–", "সর্বশেষ GPA", last ? "" : "mute")}</div>
      <section class="card"><h3>তথ্য</h3><dl class="info">${info.map(x => `<dt>${x[0]}</dt><dd>${esc(x[1])}</dd>`).join("")}</dl>
        <div class="btns"><button class="btn ghost" data-act="share-login" data-id="${s.id}">${ic("share", 18)} লগইন তথ্য পাঠান</button></div></section>
      <section class="card"><div class="card-h"><h3>ফি</h3><button class="btn sm" data-act="pay" data-id="${s.id}">${ic("plus", 16)} টাকা জমা</button></div>
        <p class="muted">মাসিক ${taka(f.monthly)} · মোট দেয় ${taka(f.total)} · জমা ${taka(f.paid)}</p>
        ${f.payments.length ? f.payments.slice().reverse().map((p, i) => { const idx = f.payments.length - 1 - i; return `<button class="row slim" data-act="receipt" data-id="${s.id}" data-i="${idx}"><span class="rt"><b>${taka(p.amount)}</b><small>${fdate(p.date)}${p.type ? " · " + esc(p.type) : ""}</small></span>${ic("chevron", 18)}</button>`; }).join("") : '<p class="hint">এখনো কোনো জমা নেই।</p>'}</section>
      ${exs.length ? `<section class="card"><h3>ফলাফল</h3>${exs.map(x => `<div class="kv"><span>${esc(x.e.name)}</span><span>${x.r.pass == null ? pill("অসম্পূর্ণ", "l") : pill(x.r.pass ? "GPA " + fgpa(x.r.gpa) : "ফেল", x.r.pass ? "p" : "a")}</span></div>`).join("")}</section>` : ""}
      <button class="btn danger full" data-act="del-s" data-id="${s.id}">${ic("trash", 18)} শিক্ষার্থী মুছুন</button>` };
  }

  function scrForm(o) {
    const s = o.id ? S(o.id) : null, d = tmp.form || (tmp.form = Object.assign({ photo: s ? s.photo : null }, s || {}));
    const photo = Object.assign({}, d, { name: d.name || "?" });
    return { t: s ? "তথ্য সম্পাদনা" : "নতুন শিক্ষার্থী", back: true, h: `
      <section class="card ph"><div id="phv">${avatar(photo, 96)}</div>
        <div class="btns c"><label class="btn ghost sm" for="phf">${ic("camera", 18)} ছবি দিন</label>${d.photo ? '<button class="btn ghost sm" data-act="ph-rm">ছবি সরান</button>' : ""}</div>
        <input id="phf" type="file" accept="image/*" hidden><p class="hint">ছবি ছোট করে ফোনেই রাখা হয়।</p></section>
      <section class="card">
        <label>নাম</label><input id="sName" value="${esc(d.name)}" autocomplete="off">
        <div class="row2"><div><label>রোল</label><input id="sRoll" inputmode="numeric" value="${esc(d.roll)}"></div><div><label>ক্লাস</label><select id="sCls">${classOpts(d.cls)}</select></div></div>
        <label>অভিভাবকের নাম</label><input id="sGuard" value="${esc(d.guardian)}">
        <label>মোবাইল নম্বর</label><input id="sPhone" inputmode="tel" value="${esc(d.phone)}">
        <label>ঠিকানা</label><input id="sAddr" value="${esc(d.address)}">
        <div class="row2"><div><label>রক্তের গ্রুপ</label><select id="sBlood"><option value="">—</option>${["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(b => `<option ${d.blood === b ? "selected" : ""}>${b}</option>`).join("")}</select></div>
        <div><label>ভর্তির তারিখ</label><input id="sAdm" type="date" value="${esc(d.admitted || today())}"></div></div>
        <label>মাসিক ফি (ফাঁকা থাকলে ডিফল্ট ${taka(db.monthlyDefault)})</label><input id="sFee" inputmode="numeric" value="${esc(d.monthly || "")}">
        <div class="btns"><button class="btn" data-act="save-s" data-id="${esc(o.id || "")}">সংরক্ষণ</button><button class="btn ghost" data-act="back">বাতিল</button></div></section>` };
  }

  function scrAtt() {
    const date = tmp.date || (tmp.date = today()), cls = tmp.cls || (tmp.cls = db.classes[0] || "");
    const key = date + "|" + cls, marks = db.attendance[key] || {};
    const list = sorted(db.students.filter(s => s.cls === cls));
    const c = { P: 0, A: 0, L: 0 }; list.forEach(s => { if (marks[s.id]) c[marks[s.id]]++; });
    const rows = list.map(s => `<div class="arow">${avatar(s, 38)}<span class="rt"><b>${esc(s.name)}</b><small>রোল ${bn(s.roll)}</small></span>
      <div class="seg3">${[["P", "উপস্থিত"], ["A", "অনুপস্থিত"], ["L", "দেরি"]].map(x => `<button class="${x[0].toLowerCase()} ${marks[s.id] === x[0] ? "on" : ""}" data-act="mark" data-id="${s.id}" data-v="${x[0]}">${x[1]}</button>`).join("")}</div></div>`).join("");
    return { t: "হাজিরা", sub: fdate(date), h: `
      <section class="card"><label>তারিখ</label><input type="date" id="aD" value="${date}">${classChips(cls, "a-cls")}</section>
      ${list.length ? `<div class="tiles three">${tile(bn(c.P), "উপস্থিত", "ok")}${tile(bn(c.A), "অনুপস্থিত", c.A ? "bad" : "")}${tile(bn(c.L), "দেরি")}</div>
      <button class="btn ghost full" data-act="all-p">${ic("check", 18)} সবাইকে উপস্থিত করুন</button><section class="card nopad">${rows}</section>` : `<section class="card">${empty("users", "এই ক্লাসে কেউ নেই")}</section>`}` };
  }

  function scrFee() {
    const cls = tmp.fcls || "";
    const list = sorted(db.students.filter(s => !cls || s.cls === cls)).map(s => ({ s, f: fee(s) }));
    const mo = today().slice(0, 7); let coll = 0, due = 0;
    list.forEach(x => { due += x.f.due; x.f.payments.forEach(p => { if ((p.date || "").slice(0, 7) === mo) coll += +p.amount || 0; }); });
    const rows = list.map(x => `<div class="frow">${avatar(x.s, 40)}<span class="rt"><b>${esc(x.s.name)}</b><small>${esc(x.s.cls)} · রোল ${bn(x.s.roll)}</small></span>
      <span class="amt ${x.f.due ? "bad" : "ok"}">${x.f.due ? taka(x.f.due) : "পরিশোধিত"}</span>
      <span class="fa">${x.f.due && x.s.phone ? `<a class="ib" aria-label="তাগাদা" href="${waLink(x.s.phone, `${x.s.name}-এর ${db.inst}-এ ফি বকেয়া ${taka(x.f.due).replace("৳", "")} টাকা। অনুগ্রহ করে পরিশোধ করুন। ধন্যবাদ।`)}" target="_blank" rel="noopener">${ic("bell", 18)}</a>` : ""}<button class="ib dark" aria-label="জমা" data-act="pay" data-id="${x.s.id}">${ic("plus", 18)}</button></span></div>`).join("");
    return { t: "ফি", sub: "জমা ও বকেয়া", h: `
      <div class="tiles">${tile(taka(coll), "এ মাসে জমা", "ok")}${tile(taka(due), "মোট বকেয়া", due ? "bad" : "ok")}</div>
      ${classChips(cls, "f-fcls", true)}
      ${list.length ? `<section class="card nopad">${rows}</section>` : `<section class="card">${empty("wallet", "কোনো শিক্ষার্থী নেই")}</section>`}` };
  }

  function scrPay(o) {
    const s = S(o.id); if (!s) return { t: "", h: "" }; const f = fee(s);
    return { t: "টাকা জমা", back: true, h: `<section class="card"><div class="who-row">${avatar(s, 48)}<span class="rt"><b>${esc(s.name)}</b><small>${esc(s.cls)} · রোল ${bn(s.roll)}</small></span></div>
      <div class="tiles two">${tile(taka(f.total), "মোট দেয়")}${tile(taka(f.due), "বকেয়া", f.due ? "bad" : "ok")}</div>
      <label>টাকার পরিমাণ</label><input id="pAmt" inputmode="numeric" value="${f.due || f.monthly}">
      <label>ধরন</label><select id="pType">${["মাসিক ফি", "ভর্তি ফি", "পরীক্ষার ফি", "অন্যান্য"].map(x => `<option>${x}</option>`).join("")}</select>
      <label>নোট (ঐচ্ছিক)</label><input id="pNote" placeholder="যেমন: জানুয়ারি ও ফেব্রুয়ারি">
      <button class="btn full" data-act="pay-ok" data-id="${s.id}">জমা নিন ও রসিদ দেখুন</button></section>` };
  }
  function receiptText(s, p) {
    const f = fee(s);
    return `${db.inst}\nফি রসিদ\n\nনাম: ${s.name}\nক্লাস: ${s.cls} · রোল: ${bn(s.roll)}\nতারিখ: ${fdate(p.date)}\nধরন: ${p.type || "ফি"}${p.note ? "\nনোট: " + p.note : ""}\nজমা: ${taka(p.amount)}\nবর্তমান বকেয়া: ${taka(f.due)}\n\nধন্যবাদ।`;
  }
  function scrReceipt(o) {
    const s = S(o.id), p = s && (db.fees[s.id] || { payments: [] }).payments[o.i]; if (!p) return { t: "রসিদ", back: true, h: empty("wallet", "রসিদ পাওয়া যায়নি") };
    return { t: "রসিদ", back: true, h: `<section class="card receipt"><span class="ok-ic">${ic("check", 30)}</span><h2>${taka(p.amount)}</h2><p class="muted">জমা হয়েছে</p>
      <dl class="info"><dt>নাম</dt><dd>${esc(s.name)}</dd><dt>ক্লাস</dt><dd>${esc(s.cls)} · রোল ${bn(s.roll)}</dd><dt>তারিখ</dt><dd>${fdate(p.date)}</dd><dt>ধরন</dt><dd>${esc(p.type || "ফি")}</dd>${p.note ? `<dt>নোট</dt><dd>${esc(p.note)}</dd>` : ""}<dt>বকেয়া</dt><dd>${taka(fee(s).due)}</dd></dl>
      <div class="btns c"><button class="btn" data-act="share-receipt" data-id="${s.id}" data-i="${o.i}">${ic("share", 18)} রসিদ পাঠান</button>${s.phone ? `<a class="btn ghost" href="${waLink(s.phone, receiptText(s, p))}" target="_blank" rel="noopener">${ic("chat", 18)} হোয়াটসঅ্যাপে</a>` : ""}</div></section>` };
  }

  function scrMore() {
    const item = (a, i, t, d) => `<button class="row big" data-act="${a}"><span class="mi">${ic(i, 22)}</span><span class="rt"><b>${t}</b><small>${d}</small></span>${ic("chevron", 18)}</button>`;
    return { t: "আরও", sub: "ফলাফল, নোটিশ ও সেটিংস", h: `<section class="card nopad">
      ${item("m-exam", "award", "পরীক্ষা ও ফলাফল", "নম্বর, GPA ও মেধাক্রম")}${item("m-notice", "bell", "নোটিশ", "সবার জন্য ঘোষণা")}${item("m-set", "settings", "সেটিংস", "প্রতিষ্ঠানের নাম, ক্লাস, থিম, পিন")}${item("m-back", "save", "ব্যাকআপ ও পুনরুদ্ধার", "ডেটা সুরক্ষিত রাখুন")}</section>
      <button class="btn ghost full" data-act="logout">${ic("logout", 18)} লগআউট</button>` };
  }

  function scrExams() {
    return { t: "পরীক্ষা ও ফলাফল", back: true, h: `<button class="btn full" data-act="ex-new">${ic("plus", 18)} নতুন পরীক্ষা</button>` +
      (db.exams.length ? `<section class="card nopad">${db.exams.slice().reverse().map(e => rowBtn("open-exam", e.id, `<span class="mi">${ic("award", 20)}</span><span class="rt"><b>${esc(e.name)}</b><small>${esc(e.cls)} · ${bn(e.subjects.length)}টি বিষয়</small></span>`)).join("")}</section>` : `<section class="card">${empty("award", "এখনো কোনো পরীক্ষা নেই")}</section>`) };
  }
  function scrExamNew() {
    return { t: "নতুন পরীক্ষা", back: true, h: `<section class="card"><label>পরীক্ষার নাম</label><input id="xName" placeholder="যেমন: অর্ধ-বার্ষিক">
      <label>ক্লাস</label><select id="xCls">${classOpts(db.classes[0])}</select>
      <label>বিষয় (কমা দিয়ে লিখুন)</label><input id="xSub" placeholder="বাংলা, ইংরেজি, গণিত, বিজ্ঞান">
      <label>পাস নম্বর (প্রতি বিষয়ে, ১০০-এর মধ্যে)</label><input id="xPass" inputmode="numeric" value="33">
      <button class="btn full" data-act="ex-save">তৈরি করুন</button></section>` };
  }
  function scrExam(o) {
    const ex = db.exams.find(e => e.id === o.id); if (!ex) return { t: "", h: "" };
    const rows = examRows(ex);
    return { t: ex.name, sub: ex.cls + " · প্রতি বিষয়ে ১০০", back: true, h: `
      ${rows.length ? `<section class="card nopad"><div class="tw"><table class="grid"><tr><th class="sticky">শিক্ষার্থী</th>${ex.subjects.map(x => `<th>${esc(x)}</th>`).join("")}<th>মোট</th><th>GPA</th><th>স্থান</th></tr>
      ${rows.map(x => `<tr><td class="sticky"><span class="nm">${avatar(x.s, 28)}<span>${esc(x.s.name)}<small>রোল ${bn(x.s.roll)}</small></span></span></td>${ex.subjects.map(sub => { const v = x.r.mk[sub]; return `<td><input class="mk ${v != null && v < ex.pass ? "f" : ""}" inputmode="numeric" data-chg="mark" data-ex="${ex.id}" data-s="${x.s.id}" data-sub="${esc(sub)}" value="${v != null ? v : ""}"></td>`; }).join("")}
      <td class="c">${x.r.total != null ? bn(x.r.total) : "–"}</td><td class="c">${x.r.gpa != null ? `<span class="pill ${x.r.pass ? "p" : "a"}">${x.r.pass ? fgpa(x.r.gpa) : "F"}</span>` : "–"}</td><td class="c">${x.r.rank ? bn(x.r.rank) : "–"}</td></tr>`).join("")}</table></div></section>
      <p class="hint">নম্বর লিখে অন্য ঘরে গেলেই সংরক্ষিত হয়। স্থান কেবল সব বিষয়ের নম্বর দেওয়া হলে আসে।</p>` : `<section class="card">${empty("users", "এই ক্লাসে কোনো শিক্ষার্থী নেই")}</section>`}
      <button class="btn danger full" data-act="ex-del" data-id="${ex.id}">${ic("trash", 18)} পরীক্ষা মুছুন</button>` };
  }

  function scrNotices() {
    const list = db.notices.slice().sort((a, b) => b.date.localeCompare(a.date));
    return { t: "নোটিশ", back: true, h: `<section class="card"><h3>নতুন নোটিশ</h3><label>শিরোনাম</label><input id="nT"><label>বিবরণ</label><textarea id="nB"></textarea><button class="btn full" data-act="n-save">প্রকাশ করুন</button></section>` +
      list.map(n => `<section class="card"><div class="card-h"><b>${esc(n.title)}</b><button class="ib" aria-label="মুছুন" data-act="n-del" data-id="${n.id}">${ic("trash", 18)}</button></div><small class="muted">${fdate(n.date)}</small><p class="body">${esc(n.body)}</p><button class="btn ghost sm" data-act="n-share" data-id="${n.id}">${ic("share", 16)} পাঠান</button></section>`).join("") };
  }

  function scrSettings() {
    return { t: "সেটিংস", back: true, h: `<section class="card"><h3>প্রতিষ্ঠান</h3>
      <label>প্রতিষ্ঠানের নাম</label><input id="iName" value="${esc(db.inst)}">
      <label>ক্লাসের তালিকা (কমা দিয়ে)</label><input id="iCls" value="${esc(db.classes.join(", "))}">
      <label>ডিফল্ট মাসিক ফি (টাকা)</label><input id="iFee" inputmode="numeric" value="${db.monthlyDefault}">
      <button class="btn full" data-act="set-save">সংরক্ষণ</button></section>
      <section class="card"><h3>থিম</h3><div class="chips">${[["auto", "ফোন অনুযায়ী"], ["light", "দিন"], ["dark", "রাত"]].map(x => `<button class="chip ${db.theme === x[0] ? "on" : ""}" data-act="theme" data-v="${x[0]}">${x[1]}</button>`).join("")}</div></section>
      <section class="card"><h3>অ্যাডমিন পিন বদলান</h3><label>নতুন পিন (কমপক্ষে ৪ সংখ্যা)</label><input id="npin" type="password" inputmode="numeric" maxlength="8"><button class="btn ghost full" data-act="pin-save">পিন বদলান</button></section>` };
  }
  function scrBackup() {
    return { t: "ব্যাকআপ", back: true, h: `<section class="card"><h3>ডেটা কপি করুন</h3><p class="muted">সব তথ্য (ছবিসহ) একটি কোডে কপি হবে। নিরাপদ জায়গায় (যেমন নিজের মেসেজে) রেখে দিন। এই কোডে সবার ব্যক্তিগত তথ্য থাকে, তাই অন্য কাউকে দেবেন না।</p><button class="btn full" data-act="b-copy">${ic("save", 18)} ডেটা কপি করুন</button></section>
      <section class="card"><h3>পুনরুদ্ধার</h3><p class="muted">আগের কপি করা কোড এখানে পেস্ট করুন। বর্তমান ডেটা বদলে যাবে।</p><textarea id="imp" style="min-height:110px"></textarea><button class="btn danger full" data-act="b-restore">পুনরুদ্ধার করুন</button></section>` };
  }

  /* ---------- screens: student / parent ---------- */
  function scrVHome() {
    const s = S(sess.id); const f = fee(s), pct = attPct(s.id);
    const nt = db.notices.slice().sort((a, b) => b.date.localeCompare(a.date))[0];
    return { t: s.name, sub: s.cls + " · রোল " + bn(s.roll), h: `<section class="card prof">${avatar(s, 96)}<h2>${esc(s.name)}</h2><p class="muted">${esc(s.cls)} · রোল ${bn(s.roll)}${s.guardian ? " · অভিভাবক: " + esc(s.guardian) : ""}</p></section>
      <div class="tiles three">${tile(pct == null ? "–" : bn(pct) + "%", "হাজিরা", pct == null ? "mute" : pct >= 75 ? "ok" : "bad")}${tile(taka(f.paid), "জমা", "ok")}${tile(taka(f.due), "বকেয়া", f.due ? "bad" : "ok")}</div>
      ${nt ? `<section class="card"><h3>সর্বশেষ নোটিশ</h3><b>${esc(nt.title)}</b><small class="muted"> · ${fdate(nt.date)}</small><p class="body">${esc(nt.body)}</p></section>` : ""}
      <button class="btn ghost full" data-act="logout">${ic("logout", 18)} লগআউট</button>` };
  }
  function scrVAtt() {
    const s = S(sess.id);
    const rows = Object.keys(db.attendance).sort().reverse().map(k => { const v = db.attendance[k][s.id]; if (!v) return ""; return `<div class="kv"><span>${fdate(k.split("|")[0])}</span>${pill({ P: "উপস্থিত", A: "অনুপস্থিত", L: "দেরি" }[v], v.toLowerCase())}</div>`; }).join("");
    return { t: "হাজিরা", sub: s.name, h: `<section class="card">${rows || empty("check", "এখনো হাজিরা নেওয়া হয়নি")}</section>` };
  }
  function scrVFee() {
    const s = S(sess.id), f = fee(s);
    return { t: "ফি", sub: s.name, h: `<div class="tiles three">${tile(taka(f.monthly), "মাসিক")}${tile(taka(f.paid), "জমা", "ok")}${tile(taka(f.due), "বকেয়া", f.due ? "bad" : "ok")}</div>
      <section class="card"><h3>জমার তালিকা</h3>${f.payments.length ? f.payments.slice().reverse().map(p => `<div class="kv"><span>${fdate(p.date)}${p.type ? " · " + esc(p.type) : ""}</span><b>${taka(p.amount)}</b></div>`).join("") : '<p class="hint">এখনো কোনো জমা নেই।</p>'}</section>` };
  }
  function scrVRes() {
    const s = S(sess.id);
    const cards = db.exams.filter(e => e.cls === s.cls).map(e => {
      const r = examRows(e).find(x => x.s.id === s.id).r;
      if (r.total == null) return `<section class="card"><b>${esc(e.name)}</b><p class="muted">ফলাফল এখনো প্রকাশ হয়নি।</p></section>`;
      return `<section class="card"><div class="card-h"><b>${esc(e.name)}</b>${r.pass == null ? pill("অসম্পূর্ণ", "l") : pill(r.pass ? "পাস" : "ফেল", r.pass ? "p" : "a")}</div>
        ${e.subjects.map(sub => { const v = r.mk[sub]; return `<div class="kv"><span>${esc(sub)}</span><span>${v == null ? "–" : bn(v) + " · " + (v < e.pass ? "F" : gl(v))}</span></div>`; }).join("")}
        <div class="kv tot"><span>মোট</span><b>${bn(r.total)}</b></div>${r.gpa != null ? `<div class="kv"><span>GPA</span><b>${r.pass ? fgpa(r.gpa) : "০.০০"}</b></div>` : ""}${r.rank ? `<div class="kv"><span>ক্লাসে স্থান</span><b>${bn(r.rank)}</b></div>` : ""}</section>`;
    }).join("");
    return { t: "ফলাফল", sub: s.name, h: cards || `<section class="card">${empty("award", "এই ক্লাসের কোনো পরীক্ষা নেই")}</section>` };
  }
  function scrVNot() {
    const l = db.notices.slice().sort((a, b) => b.date.localeCompare(a.date));
    return { t: "নোটিশ", sub: db.inst, h: l.length ? l.map(n => `<section class="card"><b>${esc(n.title)}</b><small class="muted"> · ${fdate(n.date)}</small><p class="body">${esc(n.body)}</p></section>`).join("") : `<section class="card">${empty("bell", "কোনো নোটিশ নেই")}</section>` };
  }

  /* ---------- router ---------- */
  const ADMIN_TABS = [["home", "হোম", "home", scrHome], ["students", "শিক্ষার্থী", "users", scrStudents], ["att", "হাজিরা", "check", scrAtt], ["fee", "ফি", "wallet", scrFee], ["more", "আরও", "grid", scrMore]];
  const V_TABS = [["home", "হোম", "home", scrVHome], ["att", "হাজিরা", "check", scrVAtt], ["fee", "ফি", "wallet", scrVFee], ["res", "ফলাফল", "award", scrVRes], ["not", "নোটিশ", "bell", scrVNot]];
  const SUBS = { profile: scrProfile, form: scrForm, pay: scrPay, receipt: scrReceipt, exams: scrExams, "exam-new": scrExamNew, exam: scrExam, notices: scrNotices, settings: scrSettings, backup: scrBackup };

  function render(toTop) {
    let scr, tabs = null;
    if (!sess) { scr = scrLogin(); tabbar.hidden = true; }
    else {
      tabs = sess.role === "admin" ? ADMIN_TABS : V_TABS;
      if (sess.role !== "admin" && !S(sess.id)) { sess = null; setSess(null); return render(); }
      const top = stack[stack.length - 1];
      if (top && sess.role === "admin") scr = SUBS[top.n](top);
      else { const tb = tabs.find(x => x[0] === view) || tabs[0]; scr = tb[3](); }
      tabbar.hidden = false;
      tabbar.innerHTML = tabs.map(x => `<button data-act="tab" data-v="${x[0]}" class="${view === x[0] ? "on" : ""}" aria-label="${x[1]}">${ic(x[2], 22)}<span>${x[1]}</span></button>`).join("");
    }
    const role = !sess ? "" : sess.role === "admin" ? "অ্যাডমিন" : sess.role === "parent" ? "অভিভাবক" : "শিক্ষার্থী";
    hdr.innerHTML = sess ? `<div class="hdr-in">${scr.back ? `<button class="hb" data-act="back" aria-label="পেছনে">${ic("back", 22)}</button>` : `<span class="logo">${ic("book", 22)}</span>`}<div class="ht"><b>${esc(scr.t || "")}</b>${scr.sub ? `<small>${esc(scr.sub)}</small>` : ""}</div><span class="rolepill">${role}</span></div>` : "";
    hdr.hidden = !sess;
    app.innerHTML = scr.h;
    if (toTop) window.scrollTo(0, 0);
    wire();
  }
  function wire() {
    const q = $("q"); if (q) q.oninput = () => { tmp.q = q.value; $("lst").innerHTML = listHtml(); };
    const phf = $("phf");
    if (phf) phf.onchange = () => {
      const f = phf.files && phf.files[0]; if (!f) return;
      captureForm(); readPhoto(f, data => { if (!data) return toast("ছবিটি পড়া যায়নি"); tmp.form.photo = data; render(); });
    };
  }

  /* ---------- actions ---------- */
  const en = x => String(x).replace(/[০-৯]/g, d => "০১২৩৪৫৬৭৮৯".indexOf(d));
  const NUMERIC = /^(sRoll|vr|vk|pin|pin2|npin|pAmt|sFee|iFee|xPass)$/;
  const val = id => { const e = $(id); if (!e) return ""; const v = e.value.trim(); return NUMERIC.test(id) ? en(v) : v; };
  function captureForm() {
    const d = tmp.form; if (!d || !$("sName")) return;
    d.name = val("sName"); d.roll = val("sRoll"); d.cls = val("sCls"); d.guardian = val("sGuard"); d.phone = val("sPhone");
    d.address = val("sAddr"); d.blood = val("sBlood"); d.admitted = val("sAdm"); d.monthly = val("sFee");
  }
  function doShare(text, title) {
    if (navigator.share) { navigator.share({ title: title || db.inst, text }).catch(() => {}); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => toast("কপি হয়েছে"), () => toast("কপি করা যায়নি"));
    else toast("শেয়ার করা যাচ্ছে না");
  }
  const acts = {
    role: el => { tmp.login = el.dataset.v; render(); },
    "admin-in": () => {
      const p = val("pin");
      if (!db.pin) {
        if (p.length < 4) return toast("পিন কমপক্ষে ৪ সংখ্যার হতে হবে");
        if (p !== val("pin2")) return toast("দুটি পিন মেলেনি");
        db.pin = p; save();
      } else if (p !== db.pin) return toast("পিন ভুল");
      sess = { role: "admin" }; setSess(sess); view = "home"; tmp = {}; render(true);
    },
    "viewer-in": () => {
      const cls = $("vc") && $("vc").value, roll = val("vr"), code = val("vk");
      const s = db.students.find(x => x.cls === cls && String(x.roll) === String(+roll || roll) && x.code === code);
      if (!s) return toast("ক্লাস, রোল বা কোড মেলেনি");
      sess = { role: tmp.login, id: s.id }; setSess(sess); view = "home"; tmp = {}; render(true);
    },
    logout: () => { sess = null; setSess(null); stack = []; tmp = {}; view = "home"; render(true); },
    tab: el => switchTab(el.dataset.v),
    back: () => closeSub(),
    "q-add": () => { if (!sess || sess.role !== "admin") return; tmp = {}; openSub({ n: "form" }); },
    "q-att": () => switchTab("att"),
    "q-fee": () => switchTab("fee"),
    "q-exam": () => { switchTab("more"); setTimeout(() => openSub({ n: "exams" }), 0); },
    "q-notice": () => { switchTab("more"); setTimeout(() => openSub({ n: "notices" }), 0); },
    "f-cls": el => { tmp.cls = el.dataset.v; render(); },
    "f-fcls": el => { tmp.fcls = el.dataset.v; render(); },
    "a-cls": el => { tmp.cls = el.dataset.v; render(); },
    "open-profile": el => openSub({ n: "profile", id: el.dataset.id }),
    "edit-s": el => { tmp.form = null; openSub({ n: "form", id: el.dataset.id }); },
    "ph-rm": () => { captureForm(); tmp.form.photo = null; render(); },
    "save-s": el => {
      const d = tmp.form || {};
      const name = val("sName"), roll = val("sRoll"), cls = val("sCls");
      if (!name || !roll) return toast("নাম ও রোল দিন");
      if (db.students.some(s => s.id !== el.dataset.id && s.cls === cls && String(s.roll) === roll)) return toast("এই ক্লাসে এই রোল আগে থেকেই আছে");
      const data = { name, roll, cls, guardian: val("sGuard"), phone: val("sPhone"), address: val("sAddr"), blood: val("sBlood"), admitted: val("sAdm") || today(), monthly: +val("sFee") || null, photo: d.photo || null };
      if (el.dataset.id) Object.assign(S(el.dataset.id), data); else db.students.push(Object.assign({ id: uid(), code: code4() }, data));
      save(); toast("সংরক্ষিত হয়েছে"); tmp = {}; closeSub();
    },
    "del-s": el => {
      if (!confirm("এই শিক্ষার্থীর সব তথ্য মুছে যাবে। নিশ্চিত?")) return;
      const id = el.dataset.id;
      db.students = db.students.filter(s => s.id !== id); delete db.fees[id];
      Object.keys(db.attendance).forEach(k => { delete db.attendance[k][id]; });
      db.exams.forEach(e => { delete e.marks[id]; });
      save(); const n = stack.length; stack = []; tmp = {}; try { history.go(-n); } catch (e) {} render();
    },
    "share-login": el => { const s = S(el.dataset.id); doShare(`${db.inst}\n${s.name} (ক্লাস ${s.cls}, রোল ${bn(s.roll)})\nঅ্যাপে প্রবেশের কোড: ${bn(s.code)}\nশিক্ষার্থী বা অভিভাবক হিসেবে ক্লাস, রোল ও এই কোড দিয়ে প্রবেশ করুন।`); },
    mark: el => { const key = tmp.date + "|" + tmp.cls; db.attendance[key] = db.attendance[key] || {}; const cur = db.attendance[key][el.dataset.id]; if (cur === el.dataset.v) delete db.attendance[key][el.dataset.id]; else db.attendance[key][el.dataset.id] = el.dataset.v; save(); render(); },
    "all-p": () => { const key = tmp.date + "|" + tmp.cls; db.attendance[key] = db.attendance[key] || {}; db.students.filter(s => s.cls === tmp.cls).forEach(s => { db.attendance[key][s.id] = "P"; }); save(); render(); },
    pay: el => openSub({ n: "pay", id: el.dataset.id }),
    "pay-ok": el => {
      const amt = +val("pAmt"); if (!(amt > 0)) return toast("সঠিক টাকার পরিমাণ দিন");
      const id = el.dataset.id, f = db.fees[id] || (db.fees[id] = { payments: [] });
      f.payments.push({ date: today(), amount: amt, type: val("pType"), note: val("pNote") }); save();
      toast("জমা নেওয়া হয়েছে"); replaceSub({ n: "receipt", id, i: f.payments.length - 1 });
    },
    receipt: el => openSub({ n: "receipt", id: el.dataset.id, i: +el.dataset.i }),
    "share-receipt": el => { const s = S(el.dataset.id); doShare(receiptText(s, db.fees[s.id].payments[+el.dataset.i]), "ফি রসিদ"); },
    "m-exam": () => openSub({ n: "exams" }), "m-notice": () => openSub({ n: "notices" }), "m-set": () => openSub({ n: "settings" }), "m-back": () => openSub({ n: "backup" }),
    "ex-new": () => openSub({ n: "exam-new" }),
    "ex-save": () => {
      const name = val("xName"), subs = val("xSub").split(",").map(x => x.trim()).filter(Boolean);
      if (!name || !subs.length) return toast("নাম ও বিষয় দিন");
      const e = { id: uid(), name, cls: val("xCls"), subjects: subs, pass: +val("xPass") || 33, marks: {} };
      db.exams.push(e); save(); replaceSub({ n: "exam", id: e.id });
    },
    "open-exam": el => openSub({ n: "exam", id: el.dataset.id }),
    "ex-del": el => { if (!confirm("এই পরীক্ষার সব নম্বর মুছে যাবে। নিশ্চিত?")) return; db.exams = db.exams.filter(e => e.id !== el.dataset.id); save(); closeSub(); },
    "n-save": () => { const t = val("nT"); if (!t) return toast("শিরোনাম দিন"); db.notices.push({ id: uid(), date: today(), title: t, body: val("nB") }); save(); toast("নোটিশ প্রকাশ হয়েছে"); render(); },
    "n-del": el => { if (!confirm("নোটিশটি মুছবেন?")) return; db.notices = db.notices.filter(n => n.id !== el.dataset.id); save(); render(); },
    "n-share": el => { const n = db.notices.find(x => x.id === el.dataset.id); doShare(`${db.inst}\n\n${n.title}\n${n.body}\n(${fdate(n.date)})`, n.title); },
    "set-save": () => {
      const cls = val("iCls").split(",").map(x => x.trim()).filter(Boolean), fee = +val("iFee");
      if (!val("iName") || !cls.length) return toast("নাম ও কমপক্ষে একটি ক্লাস দিন");
      db.inst = val("iName"); db.classes = cls; if (fee > 0) db.monthlyDefault = fee; save(); toast("সংরক্ষিত হয়েছে"); render();
    },
    theme: el => { db.theme = el.dataset.v; save(); applyTheme(); render(); },
    "pin-save": () => { const p = val("npin"); if (p.length < 4) return toast("পিন কমপক্ষে ৪ সংখ্যার"); db.pin = p; save(); toast("পিন বদলানো হয়েছে"); render(); },
    "b-copy": () => {
      const txt = JSON.stringify(db);
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(() => toast("কপি হয়েছে"), () => { const el = $("imp"); if (el) el.value = txt; toast("নিচের বক্স থেকে কপি করুন"); });
      else { const el = $("imp"); if (el) el.value = txt; toast("নিচের বক্স থেকে কপি করুন"); }
    },
    "b-restore": () => {
      const raw = val("imp"); if (!raw) return toast("কোড পেস্ট করুন");
      try {
        const p = JSON.parse(raw); if (!p || !Array.isArray(p.students)) throw new Error("bad");
        if (!confirm("বর্তমান ডেটা বদলে যাবে। নিশ্চিত?")) return;
        db = Object.assign(blank(), p); db.students.forEach(s => { if (!s.code) s.code = code4(); }); save(); applyTheme(); toast("পুনরুদ্ধার হয়েছে"); render();
      } catch (e) { toast("কোডটি সঠিক নয়"); }
    }
  };
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-act]"); if (!t || !acts[t.dataset.act]) return;
    acts[t.dataset.act](t, e);
  });
  document.addEventListener("change", e => {
    const t = e.target;
    if (t.id === "aD") { tmp.date = t.value || today(); render(); return; }
    if (t.dataset && t.dataset.chg === "mark") {
      const ex = db.exams.find(x => x.id === t.dataset.ex); if (!ex) return;
      const v = t.value.trim() === "" ? null : +en(t.value.trim());
      if (v != null && (isNaN(v) || v < 0 || v > 100)) { toast("০ থেকে ১০০-এর মধ্যে নম্বর দিন"); render(); return; }
      ex.marks[t.dataset.s] = ex.marks[t.dataset.s] || {}; ex.marks[t.dataset.s][t.dataset.sub] = v; save(); render();
    }
  });

  applyTheme();
  render(true);
})();
