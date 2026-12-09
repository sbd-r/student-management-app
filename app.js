"use strict";
/* শিক্ষার্থী ব্যবস্থাপনা — অফলাইন-প্রথম। সব ডেটা এই ফোনেই (localStorage) থাকে। */
(() => {
  const KEY = "sms.v1", SESS = "sms.session";
  const MONTHS = ["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"];
  const DAYS = ["শনিবার","রবিবার","সোমবার","মঙ্গলবার","বুধবার","বৃহস্পতিবার","শুক্রবার"];
  const DEF_CLASSES = ["প্লে","নার্সারি","কেজি","প্রথম","দ্বিতীয়","তৃতীয়","চতুর্থ","পঞ্চম","ষষ্ঠ","সপ্তম","অষ্টম","নবম","দশম","একাদশ","দ্বাদশ","ডিগ্রি ১ম বর্ষ","ডিগ্রি ২য় বর্ষ","ডিগ্রি ৩য় বর্ষ","অনার্স ১ম বর্ষ","অনার্স ২য় বর্ষ","অনার্স ৩য় বর্ষ","অনার্স ৪র্থ বর্ষ"];
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const bn = n => String(n).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[+d]);
  const en = x => String(x).replace(/[০-৯]/g, d => "০১২৩৪৫৬৭৮৯".indexOf(d));
  const pad = n => (n < 10 ? "0" : "") + n;
  const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const today = () => iso(new Date());
  const isoAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const code4 = () => String(1000 + Math.floor(Math.random() * 9000));
  const taka = n => "৳" + bn((+n || 0).toLocaleString("en-IN"));
  const fdate = s => { const p = String(s || "").split("-"); return p.length === 3 ? bn(+p[2]) + " " + MONTHS[+p[1] - 1] + " " + bn(p[0]) : ""; };
  const nowYm = () => today().slice(0, 7);
  const mLabel = m => MONTHS[+m.split("-")[1] - 1] + " " + bn(m.split("-")[0]);
  const mShort = m => MONTHS[+m.split("-")[1] - 1];
  const nextYm = m => { let y = +m.slice(0, 4), mo = +m.slice(5, 7) + 1; if (mo > 12) { mo = 1; y++; } return y + "-" + pad(mo); };
  const okYm = m => /^\d{4}-(0[1-9]|1[0-2])$/.test(m || "");
  const tfmt = t => (t || "").replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[+d]);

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
    family: '<circle cx="8" cy="8" r="2.8"/><circle cx="16.5" cy="9.5" r="2.2"/><path d="M3 19c0-3 2.3-5 5-5s5 2 5 5"/><path d="M14 19c0-2.4 1.4-4 3.5-4s3.5 1.6 3.5 4"/>',
    qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h3v3h-3zM19 14v1M14 19h1M17 19h3v1"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    mega: '<path d="M4 10v4h3l7 4V6L7 10z"/><path d="M17 9c1.3.8 2 2 2 3s-.7 2.2-2 3"/>',
    id: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.5-1.7 1.7-2.5 3-2.5s2.5.8 3 2.5M14 10h4M14 13h3"/>',
    task: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4v3h6V4M9 12h6M9 16h4"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    contacts: '<rect x="4" y="3.5" width="15" height="17" rx="2.5"/><circle cx="11.5" cy="10" r="2.4"/><path d="M7.5 16c.6-1.8 2-2.6 4-2.6s3.4.8 4 2.6M21 8v3M21 13v3"/>'
  };
  const ic = (n, s) => `<svg class="ic" viewBox="0 0 24 24" width="${s || 22}" height="${s || 22}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;

  /* ---------- storage (every access guarded) ---------- */
  const OLD_DEFAULT = "ষষ্ঠ,সপ্তম,অষ্টম";
  const blank = () => ({ v: 3, pin: null, inst: "আপনার প্রতিষ্ঠান", logo: null, theme: "auto", classes: DEF_CLASSES.slice(), monthlyDefault: 500, dueDayDefault: 10, students: [], attendance: {}, fees: {}, exams: [], notices: [], special: [], teachers: [], staff: [], routine: {}, board: {}, sent: {}, tatt: {}, tpay: [] });
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = Object.assign(blank(), JSON.parse(raw));
        if ((d.classes || []).join(",") === OLD_DEFAULT) d.classes = DEF_CLASSES.slice();
        let sn = 0, tn = 0;
        d.students.forEach(s => { if (!s.code) s.code = code4(); const m = /(\d+)$/.exec(s.sid || ""); if (m) sn = Math.max(sn, +m[1]); });
        d.students.forEach(s => { if (!s.sid) s.sid = "S-" + String(++sn).padStart(3, "0"); });
        d.teachers.forEach(t => { if (!t.code) t.code = code4(); const m = /(\d+)$/.exec(t.tid || ""); if (m) tn = Math.max(tn, +m[1]); });
        d.teachers.forEach(t => { if (!t.tid) t.tid = "T-" + String(++tn).padStart(3, "0"); });
        return d;
      }
    } catch (e) {}
    return blank();
  }
  let db = load();
  let syncTimer = 0, syncBusy = false, syncOn = false, syncInst = null, last = new Map();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { toast("সংরক্ষণ করা যায়নি, জায়গা কম থাকতে পারে"); } syncTouch(); }

  /* ---------- server sync: every record is its own row; only changed rows are sent ---------- */
  const SYNC = "sms.sync", RK = (k, id) => k + "\u0001" + id;
  const hashOf = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + "." + str.length; };
  function toRows() {
    const m = new Map(), put = (kind, id, body, cls, sid) => m.set(RK(kind, id), { kind, id: String(id), cls: cls || null, student_id: sid || null, body });
    db.students.forEach(s => put("students", s.id, s, s.cls, s.id));
    db.teachers.forEach(t => put("teachers", t.id, t));
    db.staff.forEach(t => put("staff", t.id, t));
    db.notices.forEach(n => put("notice", n.id, n, n.cls));
    db.special.forEach(n => put("special", n.id, n, n.cls));
    db.exams.forEach(ex => { const meta = Object.assign({}, ex); delete meta.marks; put("exam", ex.id, meta, ex.cls); Object.keys(ex.marks || {}).forEach(sid => put("exam_mark", ex.id + "|" + sid, ex.marks[sid], ex.cls, sid)); });
    Object.keys(db.fees).forEach(sid => put("fees", sid, db.fees[sid], null, sid));
    db.tpay.forEach(x => put("fees", "tpay|" + x.id, x));
    Object.keys(db.attendance).forEach(k => Object.keys(db.attendance[k]).forEach(sid => put("attendance", k + "|" + sid, { v: db.attendance[k][sid] }, k.split("|")[1], sid)));
    Object.keys(db.tatt).forEach(d => Object.keys(db.tatt[d]).forEach(tid => put("tatt", d + "|" + tid, { v: db.tatt[d][tid] })));
    Object.keys(db.routine).forEach(c => Object.keys(db.routine[c]).forEach(d => put("routine", c + "|" + d, db.routine[c][d], c)));
    Object.keys(db.board).forEach(k => put("board", k, db.board[k], k.split("|")[1]));
    Object.keys(db.sent).forEach(k => put("sent", k, db.sent[k]));
    put("settings", "main", { classes: db.classes, inst: db.inst, logo: db.logo, accent: db.accent, theme: db.theme, monthlyDefault: db.monthlyDefault, dueDayDefault: db.dueDayDefault });
    return m;
  }
  function applyRows(list) {
    const ex = {}, mk = {}, out = { students: [], teachers: [], staff: [], notices: [], special: [], fees: {}, tpay: [], attendance: {}, tatt: {}, routine: {}, board: {}, sent: {} };
    let settings = null;
    list.forEach(r => {
      const b = r.body;
      if (r.kind === "students") out.students.push(b);
      else if (r.kind === "teachers") out.teachers.push(b);
      else if (r.kind === "staff") out.staff.push(b);
      else if (r.kind === "notice") out.notices.push(b);
      else if (r.kind === "special") out.special.push(b);
      else if (r.kind === "exam") ex[r.id] = b;
      else if (r.kind === "exam_mark") { const i = r.id.indexOf("|"), e = r.id.slice(0, i), sid = r.id.slice(i + 1); (mk[e] = mk[e] || {})[sid] = b; }
      else if (r.kind === "fees") { if (r.id.indexOf("tpay|") === 0) out.tpay.push(b); else out.fees[r.id] = b; }
      else if (r.kind === "attendance") { const i = r.id.lastIndexOf("|"), k = r.id.slice(0, i), sid = r.id.slice(i + 1); (out.attendance[k] = out.attendance[k] || {})[sid] = b.v; }
      else if (r.kind === "tatt") { const i = r.id.lastIndexOf("|"), d = r.id.slice(0, i), tid = r.id.slice(i + 1); (out.tatt[d] = out.tatt[d] || {})[tid] = b.v; }
      else if (r.kind === "routine") { const i = r.id.lastIndexOf("|"), c = r.id.slice(0, i), d = r.id.slice(i + 1); (out.routine[c] = out.routine[c] || {})[d] = b; }
      else if (r.kind === "board") out.board[r.id] = b;
      else if (r.kind === "sent") out.sent[r.id] = b;
      else if (r.kind === "settings") settings = b;
    });
    out.exams = Object.keys(ex).map(id => Object.assign({}, ex[id], { marks: mk[id] || {} }));
    Object.assign(db, out);
    if (settings) Object.assign(db, settings);
  }
  function loadSync() { try { const o = JSON.parse(localStorage.getItem(SYNC) || "null"); return o && o.inst ? o : null; } catch (e) { return null; } }
  function saveSync() { try { localStorage.setItem(SYNC, JSON.stringify({ inst: syncInst, rows: [...last] })); } catch (e) {} }
  function pendingRows() {
    const cur = toRows(), up = [], del = [];
    cur.forEach((row, k) => { const h = hashOf(JSON.stringify(row)); if (last.get(k) !== h) up.push({ k, row, h }); });
    last.forEach((h, k) => { if (!cur.has(k)) del.push(k); });
    return { up, del };
  }
  async function pushPending() {
    const { up, del } = pendingRows();
    try {
      for (let i = 0; i < up.length; i += 300) { const part = up.slice(i, i + 300); await SMS_DB.push(syncInst, part.map(x => x.row)); part.forEach(x => last.set(x.k, x.h)); }
      for (const k of del) { const [kind, id] = k.split("\u0001"); await SMS_DB.remove(syncInst, kind, id); last.delete(k); }
      saveSync(); return true;
    } catch (e) { saveSync(); return false; }
  }
  function syncTouch() { if (!syncOn) return; clearTimeout(syncTimer); syncTimer = setTimeout(syncNow, 1200); }
  async function syncNow() { if (!syncOn || syncBusy || !navigator.onLine) return; syncBusy = true; try { await pushPending(); } finally { syncBusy = false; } }
  // সার্ভার থেকে তথ্য আনে। লেখার অধিকার শুধু অ্যাডমিন ও শিক্ষকের; শিক্ষার্থী/অভিভাবক শুধু পড়ে।
  async function syncStart() {
    if (!sess || !sess.inst || !window.SMS_DB) return false;
    if (!(await SMS_DB.hasSession())) return false;
    const writer = sess.role === "admin" || sess.role === "teacher";
    const st = loadSync(), same = !!st && st.inst === sess.inst;
    syncInst = sess.inst;
    last = same ? new Map(st.rows) : new Map();
    syncOn = writer;
    if (writer && same && !(await pushPending())) return false;
    let list;
    try { list = await SMS_DB.pull(sess.inst); } catch (e) { return false; }
    if (!list.length && sess.role === "admin") { last = new Map(); const ok = await pushPending(); save(); return ok; } // নতুন প্রতিষ্ঠান: এই ফোনের তথ্যই প্রথম কপি
    applyRows(list);
    last = new Map(); toRows().forEach((row, k) => last.set(k, hashOf(JSON.stringify(row))));
    saveSync(); save(); return true;
  }
  async function enter(m, user) {
    if (m.role === "admin") setAdm({ inst: m.instId, code: m.code, user: String(user).trim() });
    sess = { role: m.role, id: m.refId, inst: m.instId, code: m.code }; setSess(sess);
    view = m.role === "teacher" ? "att" : "home"; tmp = {};
    await syncStart();
    render(true);
  }
  async function shareText(text) {
    const P = window.Capacitor && window.Capacitor.Plugins;
    try {
      if (P && P.Share) return await P.Share.share({ text, title: db.inst });
      if (navigator.share) return await navigator.share({ text, title: db.inst });
    } catch (e) { return; }
    try { await navigator.clipboard.writeText(text); toast("বার্তাটি কপি করা হয়েছে"); } catch (e) { toast("শেয়ার করা যায়নি"); }
  }
  const invCard = () => `<section class="card upd"><h3>${esc(tmp.invite.label)}</h3><p class="hint">প্রতিষ্ঠান কোড: <b>${esc(sess.code)}</b></p><div class="inv-code">${esc(tmp.invite.code)}</div><p class="hint">এই কোড একবারই ব্যবহার করা যাবে। অ্যাপে "আমন্ত্রণ কোড দিয়ে প্রথমবার যোগ দিন" বেছে প্রতিষ্ঠান কোড, ইউজারনেম, পাসওয়ার্ড ও এই কোড দিতে হবে।</p><div class="btns"><button class="btn sm" data-act="inv-share">শেয়ার করুন</button><button class="btn ghost sm" data-act="inv-close">বন্ধ</button></div></section>`;
  const getSess = () => { try { return JSON.parse(sessionStorage.getItem(SESS) || "null"); } catch (e) { return null; } };
  const ADM = "sms.adm";
  const getAdm = () => { try { return JSON.parse(localStorage.getItem(ADM) || "null"); } catch (e) { return null; } };
  const setAdm = v => { try { v ? localStorage.setItem(ADM, JSON.stringify(v)) : localStorage.removeItem(ADM); } catch (e) {} };
  const setSess = s => { try { s ? sessionStorage.setItem(SESS, JSON.stringify(s)) : sessionStorage.removeItem(SESS); } catch (e) {} };
  function applyTheme() {
    const r = document.documentElement;
    if (db.theme === "auto") r.removeAttribute("data-theme"); else r.setAttribute("data-theme", db.theme);
    if (db.accent) { r.style.setProperty("--brand", db.accent); r.style.setProperty("--brand2", mixHex(db.accent, "#ffffff", .18)); }
    else { r.style.removeProperty("--brand"); r.style.removeProperty("--brand2"); }
  }
  function mixHex(a, b, t) {
    const p = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
    const A = p(a), B = p(b);
    return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
  }
  /* the school monogram: logo if uploaded, otherwise initials on the accent colour */
  function initials(name) { const w = String(name || "").trim().split(/\s+/).filter(Boolean); return (w.length > 1 ? w.slice(0, 2).map(x => [...x][0]).join("") : [...(w[0] || "স")].slice(0, 2).join("")); }
  function monoHtml(px, cls) {
    const size = px || 40;
    if (db.logo) return `<span class="mono img ${cls || ""}" style="width:${size}px;height:${size}px"><img alt="" src="${db.logo}"></span>`;
    return `<span class="mono ${cls || ""}" style="width:${size}px;height:${size}px;font-size:${Math.round(size * .42)}px">${esc(initials(db.inst))}</span>`;
  }
  /* pick the most common saturated colour in the logo as the school's accent */
  function accentFromLogo(src, done) {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement("canvas"); c.width = c.height = 48; const x = c.getContext("2d");
      x.drawImage(im, 0, 0, 48, 48); let d; try { d = x.getImageData(0, 0, 48, 48).data; } catch (e) { return done(null); }
      const bins = {};
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 200) continue;
        const r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 510, sat = mx === mn ? 0 : (mx - mn) / (255 - Math.abs(mx + mn - 255));
        if (sat < .25 || l < .15 || l > .75) continue;
        const k = [r, g, b].map(v => Math.round(v / 32) * 32).join(",");
        bins[k] = (bins[k] || 0) + 1;
      }
      const best = Object.keys(bins).sort((a, b) => bins[b] - bins[a])[0];
      done(best ? "#" + best.split(",").map(v => Math.min(255, +v).toString(16).padStart(2, "0")).join("") : null);
    };
    im.onerror = () => done(null);
    im.src = src;
  }

  /* ---------- state ---------- */
  let sess = getSess();
  let view = "home";      // current tab
  let stack = [];         // sub screens: [{n:"profile", id}, ...]
  let tmp = {};           // screen-local state (filters, form drafts)
  const app = $("app"), tabbar = $("tabbar"), hdr = $("hdr"), toastEl = $("toast");
  let toastT = null;
  function toast(msg) { toastEl.textContent = msg; toastEl.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { toastEl.hidden = true; }, 2400); }
  const acts = {};

  /* ---------- data helpers ---------- */
  const S = id => db.students.find(s => s.id === id);
  const cIdx = c => { const i = db.classes.indexOf(c); return i < 0 ? 999 : i; };
  const sorted = list => list.slice().sort((a, b) => cIdx(a.cls) - cIdx(b.cls) || (+a.roll - +b.roll));
  const firstCls = () => (db.classes.find(c => db.students.some(s => s.cls === c)) || db.classes[0] || "");
  function hue(name) { let h = 0; for (const c of String(name)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; }
  function avatar(s, size) {
    const px = size || 44;
    if (s.photo) return `<span class="av" style="width:${px}px;height:${px}px"><img alt="" src="${s.photo}"></span>`;
    return `<span class="av" style="width:${px}px;height:${px}px;font-size:${Math.round(px * .42)}px;background:hsl(${hue(s.name)} 45% 40%)">${esc([...String(s.name)][0] || "?")}</span>`;
  }

  /* month-wise fee ledger: every student has a start month, a monthly fee and a due day */
  function fee(s) {
    const monthly = +s.monthly || db.monthlyDefault;
    const dueDay = Math.min(28, Math.max(1, +s.dueDay || +db.dueDayDefault || 10));
    const f = db.fees[s.id] || { payments: [] };
    const cur = nowYm();
    let start = okYm(s.feeStart) ? s.feeStart : (s.admitted || today()).slice(0, 7);
    let last = cur < start ? start : cur;
    f.payments.forEach(p => (p.months || []).forEach(m => { if (okYm(m) && m > last) last = m; }));
    const months = [], idx = {};
    for (let m = start, n = 0; m <= last && n < 240; m = nextYm(m), n++) { const x = { m, paid: 0 }; months.push(x); idx[m] = x; }
    const legacy = [];
    f.payments.forEach(p => {
      if (p.other) return;
      const ms = (p.months || []).filter(m => idx[m]).sort();
      if (!ms.length) { legacy.push(p); return; }
      let rem = +p.amount || 0;
      ms.forEach(m => { const take = Math.min(rem, Math.max(0, monthly - idx[m].paid)); idx[m].paid += take; rem -= take; });
      if (rem > 0) idx[ms[ms.length - 1]].paid += rem;
    });
    legacy.forEach(p => {
      let rem = +p.amount || 0;
      for (const x of months) { if (rem <= 0) break; const need = monthly - x.paid; if (need > 0) { const t = Math.min(rem, need); x.paid += t; rem -= t; } }
      if (rem > 0 && months.length) months[months.length - 1].paid += rem;
    });
    const now = new Date();
    months.forEach(x => {
      const y = +x.m.slice(0, 4), mo = +x.m.slice(5, 7);
      x.rem = Math.max(0, monthly - x.paid);
      x.over = now > new Date(y, mo - 1, dueDay, 23, 59, 59);
      x.state = x.rem === 0 ? "paid" : x.over ? "over" : "soon";
    });
    const overdue = months.filter(x => x.state === "over");
    return {
      monthly, dueDay, start, months, overdue,
      due: overdue.reduce((a, x) => a + x.rem, 0),
      paid: f.payments.reduce((a, p) => a + (+p.amount || 0), 0),
      total: monthly * months.filter(x => x.m <= cur).length,
      payments: f.payments
    };
  }
  const nextNum = (list, key, pre) => { let n = 0; list.forEach(x => { const m = /(\d+)$/.exec(x[key] || ""); if (m) n = Math.max(n, +m[1]); }); return pre + String(n + 1).padStart(3, "0"); };
  const nextTid = () => nextNum(db.teachers, "tid", "T-");
  const nextSid = () => nextNum(db.students, "sid", "S-");
  const cardYear = () => bn(new Date().getFullYear() + 1);
  // teacher attendance (db.tatt[date][teacherId] = "P" | "A") and salary payments (db.tpay)
  const tPct = (id, ym) => { let p = 0, t = 0; Object.keys(db.tatt).forEach(d => { if (ym && d.slice(0, 7) !== ym) return; const v = db.tatt[d][id]; if (!v) return; t++; if (v === "P") p++; }); return t ? Math.round(p / t * 100) : null; };
  const tPaid = (id, ym) => db.tpay.some(x => x.tp === id && x.month === ym);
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
  const waLink = (p, msg) => "https://wa.me/" + waNum(p) + (msg ? "?text=" + encodeURIComponent(msg) : "");

  /* ---------- messages the admin sends by hand (WhatsApp / Messenger / any app) ---------- */
  const STW = { P: "উপস্থিত ছিল", A: "অনুপস্থিত ছিল", L: "দেরিতে উপস্থিত হয়েছে" };
  const msgAtt = (s, date, st) => `${db.inst}\nপ্রিয় অভিভাবক, আপনার সন্তান ${s.name} (${s.cls}, রোল ${bn(s.roll)}) ${fdate(date)} তারিখে ${STW[st]}।`;
  function msgDue(s, f) {
    return `${db.inst}\nপ্রিয় অভিভাবক, আপনার সন্তান ${s.name} (${s.cls}, রোল ${bn(s.roll)})-এর বেতন বকেয়া আছে:\n` +
      f.overdue.map(x => `• ${mLabel(x.m)}: ${taka(x.rem)}`).join("\n") + `\nমোট বকেয়া: ${taka(f.due)}\nঅনুগ্রহ করে দ্রুত পরিশোধ করুন। ধন্যবাদ।`;
  }
  function msgRes(ex, s, r) {
    return `${db.inst}\n${s.name} (${s.cls}, রোল ${bn(s.roll)}) — ${ex.name} ফলাফল:\n` +
      ex.subjects.map(sub => { const v = r.mk[sub]; return `${sub}: ${v == null ? "–" : bn(v) + " (" + (v < ex.pass ? "F" : gl(v)) + ")"}`; }).join("\n") +
      `\nমোট: ${bn(r.total)} | ${r.pass ? "GPA " + fgpa(r.gpa) : "ফেল"}${r.rank ? " | ক্লাসে স্থান: " + bn(r.rank) : ""}`;
  }
  const msgSp = n => `${db.inst}\n[বিশেষ বিজ্ঞপ্তি] ${n.title}\n${n.body || ""}\n(${fdate(n.date)})`;
  function receiptText(s, p) {
    const f = fee(s);
    return `${db.inst}\nফি রসিদ\n\nনাম: ${s.name}\nক্লাস: ${s.cls} · রোল: ${bn(s.roll)}\nতারিখ: ${fdate(p.date)}\nধরন: ${p.type || "ফি"}${p.months && p.months.length ? "\nমাস: " + p.months.map(mLabel).join(", ") : ""}${p.note ? "\nনোট: " + p.note : ""}\nজমা: ${taka(p.amount)}\nবর্তমান বকেয়া: ${taka(f.due)}\n\nধন্যবাদ।`;
  }
  /* the inbox: everything worth telling a guardian, built from the data; sent ones are remembered */
  function inbox() {
    const out = [], now = Date.now(), cut = isoAgo(10);
    Object.keys(db.attendance).forEach(k => {
      const date = k.split("|")[0]; if (date < cut) return;
      Object.keys(db.attendance[k]).forEach(sid => {
        const s = S(sid), st = db.attendance[k][sid]; if (!s) return;
        out.push({ key: `att|${date}|${sid}|${st}`, cat: "att", st, s, sig: "", text: msgAtt(s, date, st), label: fdate(date) + " · " + { P: "উপস্থিত", A: "অনুপস্থিত", L: "দেরি" }[st] });
      });
    });
    db.students.forEach(s => {
      const f = fee(s); if (!f.overdue.length) return;
      out.push({ key: "due|" + s.id, cat: "due", s, sig: f.overdue.map(x => x.m).join(",") + "|" + f.due, text: msgDue(s, f), label: f.overdue.map(x => mShort(x.m)).join(", ") + " · " + taka(f.due) });
    });
    db.exams.forEach(e => examRows(e).forEach(x => {
      if (x.r.complete) out.push({ key: `res|${e.id}|${x.s.id}`, cat: "res", s: x.s, sig: x.r.total + "|" + x.r.gpa, text: msgRes(e, x.s, x.r), label: e.name });
    }));
    db.special.forEach(n => db.students.filter(s => !n.cls || s.cls === n.cls).forEach(s => {
      out.push({ key: `sp|${n.id}|${s.id}`, cat: "sp", s, sig: "", text: msgSp(n), label: n.title });
    }));
    out.forEach(m => {
      const r = db.sent[m.key];
      m.at = r ? r.t : 0;
      m.sent = !!r && r.sig === m.sig && (m.cat !== "due" || now - r.t < 3 * 864e5);   // a due reminder comes back after 3 days
    });
    const order = { due: 0, att: 1, res: 2, sp: 3 };
    out.sort((a, b) => order[a.cat] - order[b.cat] || cIdx(a.s.cls) - cIdx(b.s.cls) || (+a.s.roll - +b.s.roll));
    return out;
  }
  const pendingCount = () => inbox().filter(m => !m.sent && !(m.cat === "att" && m.st === "P")).length;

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

  /* ---------- tiny offline QR code maker (byte mode, level L, versions 1-9) ---------- */
  function qrMatrix(text) {
    var bytes = unescape(encodeURIComponent(text)).split("").map(function (c) { return c.charCodeAt(0); });
    /* version: [data codewords per block, ec per block, blocks] */
    var VER = [null, [19, 7, 1], [34, 10, 1], [55, 15, 1], [80, 20, 1], [108, 26, 1], [68, 18, 2], [78, 20, 2], [97, 24, 2], [116, 30, 2]];
    var ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46]];
    var v = 0, i, j;
    for (i = 1; i <= 9; i++) { if (bytes.length + 2 <= VER[i][0] * VER[i][2]) { v = i; break; } }
    if (!v) return null;
    var cfg = VER[v], dpb = cfg[0], epb = cfg[1], nb = cfg[2], total = dpb * nb;
    /* bit stream */
    var bits = [];
    function put(val, n) { for (var k = n - 1; k >= 0; k--) bits.push((val >> k) & 1); }
    put(4, 4); put(bytes.length, 8);
    bytes.forEach(function (b) { put(b, 8); });
    put(0, Math.min(4, total * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    var data = [];
    for (i = 0; i < bits.length; i += 8) { var x = 0; for (j = 0; j < 8; j++) x = (x << 1) | bits[i + j]; data.push(x); }
    for (var pad = 0; data.length < total; pad++) data.push(pad % 2 ? 17 : 236);
    /* Reed-Solomon */
    var EXP = [], LOG = [], g = 1;
    for (i = 0; i < 255; i++) { EXP[i] = g; LOG[g] = i; g <<= 1; if (g & 256) g ^= 285; }
    function mul(a, b) { return a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0; }
    var gen = [1];
    for (i = 0; i < epb; i++) {
      var ng = new Array(gen.length + 1).fill(0);
      for (j = 0; j < gen.length; j++) { ng[j] ^= gen[j]; ng[j + 1] ^= mul(gen[j], EXP[i]); }
      gen = ng;
    }
    var blocks = [], ecs = [];
    for (i = 0; i < nb; i++) {
      var d = data.slice(i * dpb, (i + 1) * dpb), r = new Array(epb).fill(0);
      d.forEach(function (b) {
        var f = b ^ r[0]; r.shift(); r.push(0);
        for (var k = 0; k < epb; k++) r[k] ^= mul(gen[k + 1], f);
      });
      blocks.push(d); ecs.push(r);
    }
    var all = [];
    for (i = 0; i < dpb; i++) blocks.forEach(function (b) { all.push(b[i]); });
    for (i = 0; i < epb; i++) ecs.forEach(function (b) { all.push(b[i]); });
    var stream = [];
    all.forEach(function (b) { for (var k = 7; k >= 0; k--) stream.push((b >> k) & 1); });
    /* matrix */
    var n = 17 + 4 * v, M = [], F = [];
    for (i = 0; i < n; i++) { M.push(new Array(n).fill(0)); F.push(new Array(n).fill(false)); }
    function set(r, c, val) { M[r][c] = val ? 1 : 0; F[r][c] = true; }
    function finder(r0, c0) {
      for (var r = -1; r <= 7; r++) for (var c = -1; c <= 7; c++) {
        var rr = r0 + r, cc = c0 + c;
        if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
        var on = (r >= 0 && r <= 6 && (c === 0 || c === 6)) || (c >= 0 && c <= 6 && (r === 0 || r === 6)) || (r >= 2 && r <= 4 && c >= 2 && c <= 4);
        set(rr, cc, on);
      }
    }
    finder(0, 0); finder(0, n - 7); finder(n - 7, 0);
    for (i = 8; i < n - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    var al = ALIGN[v];
    al.forEach(function (ar) { al.forEach(function (ac) {
      if (F[ar][ac]) return;
      for (var r = -2; r <= 2; r++) for (var c = -2; c <= 2; c++) set(ar + r, ac + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
    }); });
    set(n - 8, 8, 1);
    for (i = 0; i < 9; i++) { if (!F[8][i]) set(8, i, 0); if (!F[i][8]) set(i, 8, 0); }
    for (i = 0; i < 8; i++) { if (!F[8][n - 1 - i]) set(8, n - 1 - i, 0); if (!F[n - 1 - i][8]) set(n - 1 - i, 8, 0); }
    if (v >= 7) {
      var rem = v;
      for (i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >> 11) * 0x1F25);
      var vi = (v << 12) | rem;
      for (i = 0; i < 18; i++) { var bit = (vi >> i) & 1, a = Math.floor(i / 3), b = n - 11 + (i % 3); set(a, b, bit); set(b, a, bit); }
    }
    /* place data */
    var idx = 0, up = true;
    var places = [];
    for (var col = n - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (var k = 0; k < n; k++) {
        var row = up ? n - 1 - k : k;
        for (var cc2 = 0; cc2 < 2; cc2++) { var c2 = col - cc2; if (!F[row][c2]) places.push([row, c2]); }
      }
      up = !up;
    }
    var masks = [
      function (r, c) { return (r + c) % 2 === 0; }, function (r) { return r % 2 === 0; }, function (r, c) { return c % 3 === 0; },
      function (r, c) { return (r + c) % 3 === 0; }, function (r, c) { return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0; },
      function (r, c) { return (r * c) % 2 + (r * c) % 3 === 0; }, function (r, c) { return ((r * c) % 2 + (r * c) % 3) % 2 === 0; },
      function (r, c) { return ((r + c) % 2 + (r * c) % 3) % 2 === 0; }
    ];
    function build(mk) {
      var Q = M.map(function (row) { return row.slice(); });
      places.forEach(function (p, t) { var bit = t < stream.length ? stream[t] : 0; Q[p[0]][p[1]] = bit ^ (masks[mk](p[0], p[1]) ? 1 : 0); });
      /* format info: level L = 01 */
      var fd = (1 << 3) | mk, fr = fd;
      for (var z = 0; z < 10; z++) fr = (fr << 1) ^ ((fr >> 9) * 0x537);
      var fmt = ((fd << 10) | fr) ^ 0x5412;
      function fb(i) { return (fmt >> i) & 1; }
      for (z = 0; z < 6; z++) Q[z][8] = fb(z);
      Q[7][8] = fb(6); Q[8][8] = fb(7); Q[8][7] = fb(8);
      for (z = 9; z < 15; z++) Q[8][14 - z] = fb(z);
      for (z = 0; z < 8; z++) Q[8][n - 1 - z] = fb(z);
      for (z = 8; z < 15; z++) Q[n - 15 + z][8] = fb(z);
      return Q;
    }
    function penalty(Q) {
      var p = 0, r, c, run, dark = 0;
      for (r = 0; r < n; r++) { run = 1; for (c = 1; c < n; c++) { if (Q[r][c] === Q[r][c - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
      for (c = 0; c < n; c++) { run = 1; for (r = 1; r < n; r++) { if (Q[r][c] === Q[r - 1][c]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
      for (r = 0; r < n - 1; r++) for (c = 0; c < n - 1; c++) { var s = Q[r][c]; if (s === Q[r][c + 1] && s === Q[r + 1][c] && s === Q[r + 1][c + 1]) p += 3; }
      for (r = 0; r < n; r++) for (c = 0; c < n; c++) dark += Q[r][c];
      p += Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10;
      return p;
    }
    var best = null, bp = 1e9;
    for (var mk = 0; mk < 8; mk++) { var Q = build(mk), pp = penalty(Q); if (pp < bp) { bp = pp; best = Q; } }
    return best;
  }
  function qrSvg(text, px) {
    var Q = qrMatrix(text);
    if (!Q) return "";
    var n = Q.length, q = 3, d = "";
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (Q[r][c]) d += "M" + (c + q) + " " + (r + q) + "h1v1h-1z";
    var s = n + q * 2;
    return '<svg width="' + px + '" height="' + px + '" viewBox="0 0 ' + s + " " + s + '" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="' + s + '" height="' + s + '" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
  }


  /* ---------- small UI pieces ---------- */
  const classChips = (cur, act, all, only) => {
    const list = only ? db.classes.filter(c => db.students.some(s => s.cls === c)) : db.classes;
    return `<div class="chips scroll">${all ? `<button class="chip ${cur ? "" : "on"}" data-act="${act}" data-v="">সব</button>` : ""}${list.map(c => `<button class="chip ${c === cur ? "on" : ""}" data-act="${act}" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div>`;
  };
  const classOpts = (sel, all) => (all ? `<option value="">সব ক্লাস</option>` : "") + db.classes.map(c => `<option ${c === sel ? "selected" : ""} value="${esc(c)}">${esc(c)}</option>`).join("");
  const tile = (v, l, tone) => `<div class="tile ${tone || ""}"><b>${v}</b><span>${l}</span></div>`;
  const empty = (icon, t, d) => `<div class="empty">${ic(icon, 34)}<b>${t}</b>${d ? `<span>${d}</span>` : ""}</div>`;
  const pill = (t, tone) => `<span class="pill ${tone}">${t}</span>`;
  const rowBtn = (act, id, inner) => `<button class="row" data-act="${act}" data-id="${id}">${inner}${ic("chevron", 18)}</button>`;
  const monthChips = (f, sel, act, id) => `<div class="mchips">${f.months.slice(-12).map(x => `<button class="mc ${x.state}${sel && sel.includes(x.m) ? " sel" : ""}" data-act="${act}" data-id="${id}" data-m="${x.m}" ${x.state === "paid" && act === "pay" ? 'data-nopay="1"' : ""}><b>${mShort(x.m)}</b><small>${bn(x.m.slice(2, 4))}</small></button>`).join("")}</div>
    <p class="legend"><i class="d paid"></i>পরিশোধিত <i class="d over"></i>বকেয়া <i class="d soon"></i>আসন্ন</p>`;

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
    if (mode === "admin" && tmp.rec) {
      form = `<div class="card"><h3>পাসওয়ার্ড পুনরুদ্ধার</h3>
        <label>অ্যাডমিন ইমেইল</label><input id="rEmail" type="email" autocomplete="email" autocapitalize="none" value="${esc(tmp.recEmail || "")}">
        ${tmp.recSent ? `<p class="hint">ইমেইলে পাঠানো ৬ সংখ্যার কোড নিচে দিন।</p>
        <label>কোড</label><input id="rCode" inputmode="numeric" maxlength="8" autocomplete="one-time-code">
        <label>নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)</label><input id="rPass" type="password" autocomplete="new-password">
        <button class="btn full" data-act="rec-reset">পাসওয়ার্ড বদলান</button>
        <button class="btn ghost full" style="margin-top:10px" data-act="rec-send">কোড আবার পাঠান</button>` : `<button class="btn full" data-act="rec-send">কোড পাঠান</button>`}
        <button class="btn ghost full" style="margin-top:10px" data-act="rec-back">ফিরে যান</button></div>`;
    } else if (mode === "admin") {
      const open = tmp.openInst, adm = getAdm();
      if (!open && adm && db.pin && !navigator.onLine) form = `<div class="card"><h3>অ্যাডমিন প্রবেশ (অফলাইন)</h3><p class="hint">${esc(adm.code)} · ${esc(adm.user)}</p>
        <label>PIN</label><input id="pin" type="password" inputmode="numeric" maxlength="8" autocomplete="off">
        <button class="btn full" data-act="pin-open">প্রবেশ করুন</button>
        <button class="btn ghost full" style="margin-top:10px" data-act="adm-reset">অন্য অ্যাকাউন্টে লগইন করুন</button></div>`;
      else if (!window.SMS_DB || !SMS_DB.available()) form = `<div class="card"><h3>সার্ভার সংযোগ নেই</h3><p class="hint">অ্যাডমিন প্রবেশের জন্য ইন্টারনেট লাগবে। সংযোগ আসলে আবার চেষ্টা করুন।</p></div>`;
      else form = `<div class="card"><h3>${open ? "নতুন প্রতিষ্ঠান খুলুন" : "অ্যাডমিন প্রবেশ"}</h3>
        ${open ? '<label>প্রতিষ্ঠানের নাম</label><input id="iname" autocomplete="off">' : ""}
        <label>প্রতিষ্ঠান কোড</label><input id="icode" autocomplete="off" autocapitalize="none" placeholder="যেমন: sms-school">
        <label>অ্যাডমিন ইমেইল</label><input id="iemail" type="email" autocomplete="email" autocapitalize="none">
        <label>পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)</label><input id="ipass" type="password" autocomplete="off">
        <button class="btn full" data-act="${open ? "inst-open" : "admin-in"}">${open ? "প্রতিষ্ঠান খুলুন" : "প্রবেশ করুন"}</button>
        ${open ? "" : '<button class="btn ghost full" style="margin-top:10px" data-act="adm-forgot">পাসওয়ার্ড ভুলে গেছি</button>'}
        <button class="btn ghost full" style="margin-top:10px" data-act="inst-toggle">${open ? "আগে থেকে প্রতিষ্ঠান আছে? প্রবেশ করুন" : "নতুন প্রতিষ্ঠান খুলতে চাই"}</button></div>`;
    } else if (mode === "teacher" || mode === "student" || mode === "parent") {
      form = `<div class="card"><h3>${mode === "teacher" ? "শিক্ষক হিসেবে প্রবেশ" : mode === "student" ? "শিক্ষার্থী হিসেবে প্রবেশ" : "অভিভাবক হিসেবে প্রবেশ"}</h3>
        <label>প্রতিষ্ঠান কোড</label><input id="icode" autocomplete="off" autocapitalize="none">
        <label>ইউজারনেম</label><input id="iuser" autocomplete="off" autocapitalize="none">
        <label>পাসওয়ার্ড</label><input id="ipass" type="password" autocomplete="off">
        ${tmp.join ? '<label>আমন্ত্রণ কোড</label><input id="iinv" autocomplete="off" autocapitalize="characters"><button class="btn full" data-act="srv-join">যোগ দিন</button>' : '<button class="btn full" data-act="srv-in">প্রবেশ করুন</button>'}
        <button class="btn ghost full" style="margin-top:10px" data-act="srv-toggle">${tmp.join ? "আগে থেকেই অ্যাকাউন্ট আছে? প্রবেশ করুন" : "আমন্ত্রণ কোড দিয়ে প্রথমবার যোগ দিন"}</button></div>`;
    }
    return { t: "", h: `<section class="hero">${db.logo ? monoHtml(68, "hero-ic") : `<span class="hero-ic img"><img alt="শিক্ষাসেতু" src="assets/logo.png"></span>`}<h1>${esc(db.inst)}</h1><p>শিক্ষাসেতু · শিক্ষার্থী ব্যবস্থাপনা</p></section>
      <div class="roles four">
        <button class="role ${mode === "admin" ? "on" : ""}" data-act="role" data-v="admin"><span>${ic("shield", 26)}</span><b>শিক্ষক / অ্যাডমিন</b><small>পিন দিয়ে</small></button>
        <button class="role ${mode === "student" ? "on" : ""}" data-act="role" data-v="student"><span>${ic("user", 26)}</span><b>শিক্ষার্থী</b><small>রোল ও কোড</small></button>
        <button class="role ${mode === "parent" ? "on" : ""}" data-act="role" data-v="parent"><span>${ic("family", 26)}</span><b>অভিভাবক</b><small>রোল ও কোড</small></button>
        <button class="role ${mode === "teacher" ? "on" : ""}" data-act="role" data-v="teacher"><span>${ic("contacts", 26)}</span><b>শিক্ষক</b><small>নাম ও কোড</small></button>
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
    const nt = db.special.slice().sort((a, b) => b.date.localeCompare(a.date))[0];
    const pc = pendingCount();
    const byClass = db.classes.filter(c => sts.some(s => s.cls === c)).map(c => `<span class="chip static">${esc(c)} · ${bn(sts.filter(s => s.cls === c).length)}</span>`).join("");
    return { t: "হোম", h: `
      ${pc ? `<button class="banner" data-act="inbox">${ic("bell", 24)}<span class="rt"><b>${bn(pc)}টি বার্তা পাঠানো বাকি</b><small>বকেয়া, হাজিরা, ফলাফল ও বিজ্ঞপ্তি</small></span>${ic("chevron", 18)}</button>` : ""}
      <div class="tiles">${tile(bn(sts.length), "মোট শিক্ষার্থী")}${tile(marked ? bn(Math.round(pres / marked * 100)) + "%" : "–", "আজকের হাজিরা", marked ? "" : "mute")}${tile(taka(collected), "এ মাসে জমা", "ok")}${tile(taka(totalDue), "মোট বকেয়া", totalDue ? "bad" : "ok")}</div>
      <div class="quick">
        <button data-act="q-add">${ic("plus")}<span>নতুন শিক্ষার্থী</span></button>
        <button data-act="q-att">${ic("check")}<span>হাজিরা নিন</span></button>
        <button data-act="q-scan">${ic("qr")}<span>QR স্ক্যান</span></button>
        <button data-act="q-fee">${ic("wallet")}<span>ফি জমা</span></button>
      </div>
      ${sts.length ? `<section class="card"><h3>ক্লাস অনুযায়ী</h3><div class="chips">${byClass}</div></section>` : `<section class="card">${empty("users", "এখনো কোনো শিক্ষার্থী নেই", "উপরের \"নতুন শিক্ষার্থী\" চেপে শুরু করুন।")}</section>`}
      ${top.length ? `<section class="card"><div class="card-h"><h3>বকেয়া বেশি</h3><button class="link" data-act="q-fee">সব দেখুন</button></div>${top.map(x => rowBtn("open-profile", x.s.id, `${avatar(x.s, 40)}<span class="rt"><b>${esc(x.s.name)}</b><small>${esc(x.s.cls)} · ${x.f.overdue.map(o => mShort(o.m)).join(", ")}</small></span><span class="amt bad">${taka(x.f.due)}</span>`)).join("")}</section>` : ""}
      ${nt ? `<section class="card warn"><div class="card-h"><h3>${ic("mega", 18)} সর্বশেষ বিশেষ বিজ্ঞপ্তি</h3><button class="link" data-act="m-special">সব দেখুন</button></div><b>${esc(nt.title)}</b><small class="muted"> · ${fdate(nt.date)}</small><p class="body">${esc(nt.body)}</p></section>` : ""}` };
  }

  function listHtml() {
    const q = (tmp.q || "").trim().toLowerCase(), c = tmp.cls || "";
    const list = sorted(db.students).filter(s => (!c || s.cls === c) && (!q || (s.name + " " + s.roll + " " + (s.phone || "")).toLowerCase().includes(q)));
    if (!list.length) return empty("users", db.students.length ? "কোনো ফল মেলেনি" : "এখনো কোনো শিক্ষার্থী নেই", db.students.length ? "" : "নিচের + বাটনে চেপে যোগ করুন।");
    return `<div class="list">${list.map(s => { const f = fee(s); return rowBtn("open-profile", s.id, `${avatar(s, 46)}<span class="rt"><b>${esc(s.name)}</b><small>${esc(s.cls)} · রোল ${bn(s.roll)}</small></span>${f.due ? `<span class="amt bad">${taka(f.due)}</span>` : pill("ঠিক আছে", "p")}`); }).join("")}</div>`;
  }
  function scrStudents() {
    return { t: "শিক্ষার্থী", h: `
      <label class="search">${ic("search", 20)}<input id="q" type="search" placeholder="নাম, রোল বা মোবাইল দিয়ে খুঁজুন" value="${esc(tmp.q || "")}" autocomplete="off"></label>
      ${classChips(tmp.cls || "", "f-cls", true, true)}
      <div id="lst">${listHtml()}</div>
      <button class="fab" data-act="q-add" aria-label="নতুন শিক্ষার্থী">${ic("plus", 26)}</button>` };
  }

  function scrProfile(o) {
    const s = S(o.id); if (!s) return { t: "", h: empty("users", "শিক্ষার্থী পাওয়া যায়নি") };
    const f = fee(s), pct = attPct(s.id);
    const exs = db.exams.filter(e => e.cls === s.cls).map(e => ({ e, r: res(e, s) })).filter(x => x.r.total != null);
    const last = exs[exs.length - 1];
    const info = [["অভিভাবক", s.guardian], ["মোবাইল", s.phone ? bn(s.phone) : ""], ["ঠিকানা", s.address], ["রক্তের গ্রুপ", s.blood], ["ভর্তি", fdate(s.admitted)], ["বেতন বকেয়ার তারিখ", "প্রতি মাসের " + bn(f.dueDay) + " তারিখ"], ["লগইন কোড", s.code]].filter(x => x[1]);
    return { t: "শিক্ষার্থীর প্রোফাইল", back: true, h: `
      <section class="card prof">${avatar(s, 96)}<h2>${esc(s.name)}</h2><p class="muted">${esc(s.cls)} · রোল ${bn(s.roll)}</p>
        <div class="acts">
          ${s.phone ? `<a class="rb" href="tel:${esc(s.phone)}">${ic("phone", 20)}<span>কল</span></a><a class="rb" href="${waLink(s.phone, "")}" target="_blank" rel="noopener">${ic("chat", 20)}<span>হোয়াটসঅ্যাপ</span></a>` : ""}
          ${sess.role === "admin" ? `<button class="rb" data-act="inv-make" data-r="student" data-id="${s.id}">${ic("share", 20)}<span>শিক্ষার্থীর লগইন</span></button><button class="rb" data-act="inv-make" data-r="parent" data-id="${s.id}">${ic("share", 20)}<span>অভিভাবকের লগইন</span></button>` : ""}
          <button class="rb" data-act="edit-s" data-id="${s.id}">${ic("edit", 20)}<span>সম্পাদনা</span></button>
          <button class="rb" data-act="idcard" data-id="${s.id}">${ic("id", 20)}<span>আইডি কার্ড</span></button>
        </div></section>
      <div class="tiles three">${tile(pct == null ? "–" : bn(pct) + "%", "হাজিরা", pct == null ? "mute" : pct >= 75 ? "ok" : "bad")}${tile(taka(f.due), "বকেয়া", f.due ? "bad" : "ok")}${tile(last ? (last.r.gpa != null ? fgpa(last.r.gpa) : "–") : "–", "সর্বশেষ GPA", last ? "" : "mute")}</div>
      <section class="card"><div class="card-h"><h3>বেতন</h3><button class="btn sm" data-act="pay" data-id="${s.id}">${ic("plus", 16)} টাকা জমা</button></div>
        <p class="muted">মাসিক ${taka(f.monthly)} · প্রতি মাসের ${bn(f.dueDay)} তারিখের পর বকেয়া ধরা হয়</p>
        ${monthChips(f, null, "pay", s.id)}
        ${f.payments.length ? '<h3 style="margin-top:14px">জমার তালিকা</h3>' + f.payments.slice().reverse().map((p, i) => { const idx = f.payments.length - 1 - i; return `<button class="row slim" data-act="receipt" data-id="${s.id}" data-i="${idx}"><span class="rt"><b>${taka(p.amount)}</b><small>${fdate(p.date)}${p.months && p.months.length ? " · " + p.months.map(mShort).join(", ") : p.type ? " · " + esc(p.type) : ""}</small></span>${ic("chevron", 18)}</button>`; }).join("") : '<p class="hint">এখনো কোনো জমা নেই।</p>'}</section>
      <section class="card"><h3>তথ্য</h3><dl class="info">${info.map(x => `<dt>${x[0]}</dt><dd>${esc(x[1])}</dd>`).join("")}</dl>
        <div class="btns"><button class="btn ghost" data-act="share-login" data-id="${s.id}">${ic("share", 18)} লগইন তথ্য পাঠান</button></div></section>
      ${exs.length ? `<section class="card"><h3>ফলাফল</h3>${exs.map(x => `<div class="kv"><span>${esc(x.e.name)}</span><span class="fa2">${x.r.pass == null ? pill("অসম্পূর্ণ", "l") : pill(x.r.pass ? "GPA " + fgpa(x.r.gpa) : "ফেল", x.r.pass ? "p" : "a")}<button class="ib" aria-label="পিডিএফ" data-act="pdf-result" data-ex="${x.e.id}" data-id="${s.id}">${ic("save", 16)}</button></span></div>`).join("")}</section>` : ""}
      <button class="btn danger full" data-act="del-s" data-id="${s.id}">${ic("trash", 18)} শিক্ষার্থী মুছুন</button>` };
  }

  function scrForm(o) {
    const s = o.id ? S(o.id) : null, d = tmp.form || (tmp.form = Object.assign({ photo: s ? s.photo : null }, s || {}));
    if (!s && !d.cls) d.cls = tmp.cls || firstCls();
    const photo = Object.assign({}, d, { name: d.name || "?" });
    return { t: s ? "তথ্য সম্পাদনা" : "নতুন শিক্ষার্থী", back: true, h: `
      <section class="card ph"><div id="phv">${avatar(photo, 96)}</div>
        <div class="btns c"><label class="btn ghost sm" for="phf">${ic("camera", 18)} ছবি দিন</label>${d.photo ? '<button class="btn ghost sm" data-act="ph-rm">ছবি সরান</button>' : ""}</div>
        <input id="phf" type="file" accept="image/*" hidden><p class="hint">ছবি ছোট করে ফোনেই রাখা হয়।</p></section>
      <section class="card">
        <label>নাম</label><input id="sName" value="${esc(d.name)}" autocomplete="off">
        <div class="row2"><div><label>রোল</label><input id="sRoll" inputmode="numeric" value="${esc(d.roll)}"></div><div><label>ক্লাস</label><select id="sCls">${classOpts(d.cls)}</select></div></div>
        <label>অভিভাবকের নাম</label><input id="sGuard" value="${esc(d.guardian)}">
        <label>অভিভাবকের মোবাইল (হোয়াটসঅ্যাপ)</label><input id="sPhone" inputmode="tel" value="${esc(d.phone)}">
        <label>ঠিকানা</label><input id="sAddr" value="${esc(d.address)}">
        <div class="row2"><div><label>রক্তের গ্রুপ</label><select id="sBlood"><option value="">—</option>${["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(b => `<option ${d.blood === b ? "selected" : ""}>${b}</option>`).join("")}</select></div>
        <div><label>ভর্তির তারিখ</label><input id="sAdm" type="date" value="${esc(d.admitted || today())}"></div></div>
      </section>
      <section class="card"><h3>বেতনের হিসাব</h3>
        <label>মাসিক বেতন (ফাঁকা থাকলে ডিফল্ট ${taka(db.monthlyDefault)})</label><input id="sFee" inputmode="numeric" value="${esc(d.monthly || "")}">
        <div class="row2"><div><label>প্রতি মাসের কত তারিখে বকেয়া</label><input id="sDue" inputmode="numeric" placeholder="ডিফল্ট ${bn(db.dueDayDefault)}" value="${esc(d.dueDay || "")}"></div>
        <div><label>কোন মাস থেকে বেতন ধরা হবে</label><input id="sStart" type="month" value="${esc(d.feeStart || (d.admitted || today()).slice(0, 7))}"></div></div>
        <p class="hint">আগের মাসের বেতন বাকি থাকলে শুরুর মাস আগের করে দিন। ১ থেকে ২৮ তারিখ দিতে পারবেন।</p></section>
      <div class="btns"><button class="btn" data-act="save-s" data-id="${esc(o.id || "")}">সংরক্ষণ</button><button class="btn ghost" data-act="back">বাতিল</button></div>` };
  }

  function scrAtt() {
    const date = tmp.date || (tmp.date = today()), cls = tmp.cls || (tmp.cls = firstCls());
    const key = date + "|" + cls, marks = db.attendance[key] || {};
    const list = sorted(db.students.filter(s => s.cls === cls));
    const c = { P: 0, A: 0, L: 0 }; list.forEach(s => { if (marks[s.id]) c[marks[s.id]]++; });
    const rows = list.map(s => `<div class="arow">${avatar(s, 38)}<span class="rt"><b>${esc(s.name)}</b><small>রোল ${bn(s.roll)}</small></span>
      <div class="seg3">${[["P", "উপস্থিত"], ["A", "অনুপস্থিত"], ["L", "দেরি"]].map(x => `<button class="${x[0].toLowerCase()} ${marks[s.id] === x[0] ? "on" : ""}" data-act="mark" data-id="${s.id}" data-v="${x[0]}">${x[1]}</button>`).join("")}</div></div>`).join("");
    return { t: "হাজিরা", h: `
      <section class="card"><label>তারিখ</label><input type="date" id="aD" value="${date}">${classChips(cls, "a-cls")}</section>
      <button class="btn full ghost" style="margin:0 0 14px" data-act="q-scan">${ic("qr", 18)} QR কার্ড স্ক্যান করে হাজিরা নিন</button>
      ${list.length ? `<div class="tiles three">${tile(bn(c.P), "উপস্থিত", "ok")}${tile(bn(c.A), "অনুপস্থিত", c.A ? "bad" : "")}${tile(bn(c.L), "দেরি")}</div>
      <button class="btn ghost full" style="margin:0 0 14px" data-act="all-p">${ic("check", 18)} সবাইকে উপস্থিত করুন</button><section class="card nopad">${rows}</section>` : `<section class="card">${empty("users", "এই ক্লাসে কেউ নেই")}</section>`}` };
  }

  function scrFee() {
    const cls = tmp.fcls || "";
    const list = sorted(db.students.filter(s => !cls || s.cls === cls)).map(s => ({ s, f: fee(s) }));
    const mo = today().slice(0, 7); let coll = 0, due = 0;
    list.forEach(x => { due += x.f.due; x.f.payments.forEach(p => { if ((p.date || "").slice(0, 7) === mo) coll += +p.amount || 0; }); });
    const rows = list.map(x => `<div class="frow">${avatar(x.s, 40)}<span class="rt"><b>${esc(x.s.name)}</b><small>${esc(x.s.cls)} · রোল ${bn(x.s.roll)}${x.f.overdue.length ? " · " + x.f.overdue.map(o => mShort(o.m)).join(", ") : ""}</small></span>
      <span class="amt ${x.f.due ? "bad" : "ok"}">${x.f.due ? taka(x.f.due) : "ঠিক আছে"}</span>
      <span class="fa"><button class="ib dark" aria-label="জমা" data-act="pay" data-id="${x.s.id}">${ic("plus", 18)}</button></span></div>`).join("");
    return { t: "বেতন ও ফি", h: `
      <div class="tiles">${tile(taka(coll), "এ মাসে জমা", "ok")}${tile(taka(due), "মোট বকেয়া", due ? "bad" : "ok")}</div>
      ${classChips(cls, "f-fcls", true, true)}
      ${list.length ? `<section class="card nopad">${rows}</section>` : `<section class="card">${empty("wallet", "কোনো শিক্ষার্থী নেই")}</section>`}` };
  }

  function scrPay(o) {
    const s = S(o.id); if (!s) return { t: "", h: "" }; const f = fee(s);
    const unpaid = f.months.filter(x => x.rem > 0);
    let fut = [], m = f.months.length ? f.months[f.months.length - 1].m : nowYm();
    for (let i = 0; i < 3; i++) { m = nextYm(m); fut.push({ m, rem: f.monthly, state: "soon" }); }
    const cands = unpaid.slice(-18).concat(fut);
    if (!tmp.pm) tmp.pm = o.m && cands.some(x => x.m === o.m) ? [o.m] : f.overdue.length ? f.overdue.map(x => x.m) : (cands[0] ? [cands[0].m] : []);
    const remOf = x => cands.find(c => c.m === x).rem;
    const sum = tmp.pm.reduce((a, x) => a + remOf(x), 0);
    const amt = tmp.pamtUser ? tmp.pamt : sum;
    const other = tmp.ptype && tmp.ptype !== "মাসিক বেতন";
    return { t: "টাকা জমা", back: true, h: `<section class="card"><div class="who-row">${avatar(s, 48)}<span class="rt"><b>${esc(s.name)}</b><small>${esc(s.cls)} · রোল ${bn(s.roll)}</small></span></div>
      <div class="tiles two">${tile(taka(f.monthly), "মাসিক বেতন")}${tile(taka(f.due), "বকেয়া", f.due ? "bad" : "ok")}</div>
      <label>ধরন</label><select id="pType" data-chg="ptype">${["মাসিক বেতন", "ভর্তি ফি", "পরীক্ষার ফি", "অন্যান্য"].map(x => `<option ${tmp.ptype === x ? "selected" : ""}>${x}</option>`).join("")}</select>
      ${other ? "" : `<label>কোন মাসের বেতন দিচ্ছেন? (একাধিক বাছতে পারেন)</label>
      <div class="mchips">${cands.map(x => `<button class="mc ${x.state}${tmp.pm.includes(x.m) ? " sel" : ""}" data-act="pm" data-m="${x.m}"><b>${mShort(x.m)}</b><small>${bn(x.m.slice(2, 4))}</small></button>`).join("")}</div>
      <p class="legend"><i class="d over"></i>বকেয়া <i class="d soon"></i>আসন্ন &nbsp;·&nbsp; ঘরে ছুঁলে বাছাই হবে</p>`}
      <label>টাকার পরিমাণ</label><input id="pAmt" inputmode="numeric" data-chg="pamt" value="${amt || ""}">
      <label>নোট (ঐচ্ছিক)</label><input id="pNote" placeholder="যেমন: বই বাবদ" value="${esc(tmp.pnote || "")}">
      <button class="btn full" data-act="pay-ok" data-id="${s.id}">জমা নিন ও রসিদ দেখুন</button></section>` };
  }
  function scrReceipt(o) {
    const s = S(o.id), p = s && (db.fees[s.id] || { payments: [] }).payments[o.i]; if (!p) return { t: "রসিদ", back: true, h: empty("wallet", "রসিদ পাওয়া যায়নি") };
    return { t: "রসিদ", back: true, h: `<section class="card receipt"><span class="ok-ic">${ic("check", 30)}</span><h2>${taka(p.amount)}</h2><p class="muted">জমা হয়েছে</p>
      <dl class="info"><dt>নাম</dt><dd>${esc(s.name)}</dd><dt>ক্লাস</dt><dd>${esc(s.cls)} · রোল ${bn(s.roll)}</dd><dt>তারিখ</dt><dd>${fdate(p.date)}</dd><dt>ধরন</dt><dd>${esc(p.type || "ফি")}</dd>${p.months && p.months.length ? `<dt>মাস</dt><dd>${p.months.map(mLabel).join(", ")}</dd>` : ""}${p.note ? `<dt>নোট</dt><dd>${esc(p.note)}</dd>` : ""}<dt>বকেয়া</dt><dd>${taka(fee(s).due)}</dd></dl>
      <div class="btns c"><button class="btn" data-act="pdf-receipt" data-id="${s.id}" data-i="${o.i}">${ic("save", 18)} PDF পাঠান</button><button class="btn ghost" data-act="jpg-receipt" data-id="${s.id}" data-i="${o.i}">JPG পাঠান</button><button class="btn ghost" data-act="share-receipt" data-id="${s.id}" data-i="${o.i}">${ic("share", 18)} লেখা</button>${s.phone ? `<a class="btn ghost" href="${waLink(s.phone, receiptText(s, p))}" target="_blank" rel="noopener">${ic("chat", 18)} হোয়াটসঅ্যাপে</a>` : ""}</div></section>` };
  }

  function scrMore() {
    const item = (a, i, t, d) => `<button class="row big" data-act="${a}"><span class="mi">${ic(i, 22)}</span><span class="rt"><b>${t}</b><small>${d}</small></span>${ic("chevron", 18)}</button>`;
    return { t: "আরও", h: `<section class="card nopad">
      ${item("m-special", "mega", "বিশেষ বিজ্ঞপ্তি", "জরুরি ঘোষণা, ছুটি, অনুষ্ঠান")}${item("m-notice", "bell", "সাধারণ নোটিশ", "সবার জন্য ঘোষণা")}${item("m-exam", "award", "পরীক্ষা ও ফলাফল", "নম্বর, GPA ও মেধাক্রম")}
      ${item("m-routine", "clock", "ক্লাস রুটিন", "প্রতিটি ক্লাসের সাপ্তাহিক রুটিন")}${item("m-board", "task", "আজকের ক্লাস ও পড়া", "প্রতিদিনের পড়া ও বাড়ির কাজ")}
      ${item("m-contacts", "contacts", "শিক্ষক ও দায়িত্বপ্রাপ্ত", "নাম ও মোবাইল নম্বর")}${item("m-tsal", "wallet", "শিক্ষক বেতন ও হাজিরা", "বেতন পরিশোধ ও শিক্ষকের হাজিরা")}${item("m-appshare", "share", "অ্যাপ আপডেট শেয়ার", "ডাউনলোড লিংক সবাইকে পাঠান")}${item("m-cards", "id", "আইডি কার্ড (QR)", "শিক্ষার্থী ও শিক্ষক কার্ড")}
      ${item("m-ledger", "wallet", "হিসাব ও প্রতিবেদন", "মাসিক হিসাব, জমার ধরন, পিডিএফ")}${item("m-set", "settings", "সেটিংস", "প্রতিষ্ঠানের নাম, রং, ক্লাস, পিন")}${item("m-back", "save", "ব্যাকআপ ও পুনরুদ্ধার", "ডেটা সুরক্ষিত রাখুন")}</section>
      <button class="btn ghost full" data-act="logout">${ic("logout", 18)} লগআউট</button>` };
  }

  function scrExams() {
    return { t: "পরীক্ষা ও ফলাফল", back: true, h: `<button class="btn full" style="margin-top:0" data-act="ex-new">${ic("plus", 18)} নতুন পরীক্ষা</button>` +
      (db.exams.length ? `<section class="card nopad" style="margin-top:14px">${db.exams.slice().reverse().map(e => rowBtn("open-exam", e.id, `<span class="mi">${ic("award", 20)}</span><span class="rt"><b>${esc(e.name)}</b><small>${esc(e.cls)} · ${bn(e.subjects.length)}টি বিষয়</small></span>`)).join("")}</section>` : `<section class="card" style="margin-top:14px">${empty("award", "এখনো কোনো পরীক্ষা নেই")}</section>`) };
  }
  function scrExamNew() {
    return { t: "নতুন পরীক্ষা", back: true, h: `<section class="card"><label>পরীক্ষার নাম</label><input id="xName" placeholder="যেমন: অর্ধ-বার্ষিক">
      <label>ক্লাস</label><select id="xCls">${classOpts(firstCls())}</select>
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
      <p class="hint">নম্বর লিখে অন্য ঘরে গেলেই সংরক্ষিত হয়।</p>${remarkBlock(ex, rows)}` : `<section class="card">${empty("users", "এই ক্লাসে কোনো শিক্ষার্থী নেই")}</section>`}
      <button class="btn danger full" data-act="ex-del" data-id="${ex.id}">${ic("trash", 18)} পরীক্ষা মুছুন</button>` };
  }

  function noticeList(list, kind) {
    return list.map(n => `<section class="card ${kind === "sp" ? "warn" : ""}"><div class="card-h"><b>${esc(n.title)}</b><button class="ib" aria-label="মুছুন" data-act="n-del" data-kind="${kind}" data-id="${n.id}">${ic("trash", 18)}</button></div><small class="muted">${fdate(n.date)}${n.cls ? " · " + esc(n.cls) : kind === "sp" ? " · সব ক্লাস" : ""}</small><p class="body">${esc(n.body)}</p><button class="btn ghost sm" data-act="n-share" data-kind="${kind}" data-id="${n.id}">${ic("share", 16)} গ্রুপে পাঠান</button></section>`).join("");
  }
  function scrNotices() {
    const list = db.notices.slice().sort((a, b) => b.date.localeCompare(a.date));
    return { t: "সাধারণ নোটিশ", back: true, h: `<section class="card"><h3>নতুন নোটিশ</h3><label>শিরোনাম</label><input id="nT"><label>বিবরণ</label><textarea id="nB"></textarea><button class="btn full" data-act="n-save" data-kind="n">প্রকাশ করুন</button></section>` + noticeList(list, "n") };
  }
  function scrSpecial() {
    const list = db.special.slice().sort((a, b) => b.date.localeCompare(a.date));
    return { t: "বিশেষ বিজ্ঞপ্তি", back: true, h: `<section class="card warn"><h3>${ic("mega", 18)} নতুন বিশেষ বিজ্ঞপ্তি</h3><label>শিরোনাম</label><input id="nT" placeholder="যেমন: আগামীকাল ছুটি"><label>বিবরণ</label><textarea id="nB"></textarea>
      <label>কাদের জন্য</label><select id="nC">${classOpts("", true)}</select>
      <p class="hint">প্রকাশ করলে এটি শিক্ষার্থী-অভিভাবকের অ্যাপে সবার উপরে দেখাবে, আর বার্তা কেন্দ্রে প্রতিটি অভিভাবকের জন্য বার্তা তৈরি হবে।</p>
      <button class="btn full" data-act="n-save" data-kind="sp">প্রকাশ করুন</button></section>` + noticeList(list, "sp") };
  }

  function scrSettings() {
    return { t: "সেটিংস", back: true, h: `<section class="card"><h3>প্রতিষ্ঠান</h3>
      <div class="ph" style="margin-bottom:6px">${monoHtml(64, "hero-ic sm")}<div class="btns c"><label class="btn ghost sm" for="lgf">${ic("camera", 18)} লোগো দিন</label>${db.logo ? '<button class="btn ghost sm" data-act="lg-rm">সরান</button>' : ""}</div><input id="lgf" type="file" accept="image/*" hidden></div>
      <label>প্রতিষ্ঠানের নাম (সবসময় উপরে দেখাবে)</label><input id="iName" value="${esc(db.inst)}">
      <label>মূল রং (লোগো দিলে স্বয়ংক্রিয় বাছা হয়)</label><div class="row2"><input type="color" id="accIn" value="${db.accent || "#0d5c5e"}" style="padding:4px;height:50px"><button class="btn ghost" data-act="accent-reset">ডিফল্ট রং</button></div>
      <label>ডিফল্ট মাসিক বেতন (টাকা)</label><input id="iFee" inputmode="numeric" value="${db.monthlyDefault}">
      <label>ডিফল্ট বকেয়ার তারিখ (১–২৮)</label><input id="iDue" inputmode="numeric" value="${db.dueDayDefault}">
      <p class="hint">প্রতিটি শিক্ষার্থীর জন্য আলাদা তারিখ তার প্রোফাইল থেকে দেওয়া যায়।</p>
      <label>ক্লাসের তালিকা (কমা দিয়ে)</label><textarea id="iCls">${esc(db.classes.join(", "))}</textarea>
      <div class="btns"><button class="btn" data-act="set-save">সংরক্ষণ</button><button class="btn ghost" data-act="cls-reset">প্লে থেকে অনার্স তালিকা</button></div></section>
      <section class="card"><h3>থিম</h3><div class="chips">${[["auto", "ফোন অনুযায়ী"], ["light", "দিন"], ["dark", "রাত"]].map(x => `<button class="chip ${db.theme === x[0] ? "on" : ""}" data-act="theme" data-v="${x[0]}">${x[1]}</button>`).join("")}</div></section>
      <section class="card"><h3>অফলাইন PIN</h3><p class="hint">ইন্টারনেট ছাড়া অ্যাডমিন প্যানেল খুলতে এই PIN লাগবে।</p><label>নতুন PIN (কমপক্ষে ৪ সংখ্যা)</label><input id="npin" type="password" inputmode="numeric" maxlength="8"><button class="btn ghost full" data-act="pin-save">পিন বদলান</button></section>` };
  }
  function scrBackup() {
    return { t: "ব্যাকআপ", back: true, h: `<section class="card"><h3>ডেটা কপি করুন</h3><p class="muted">সব তথ্য (ছবিসহ) একটি কোডে কপি হবে। নিরাপদ জায়গায় (যেমন নিজের মেসেজে) রেখে দিন। এই কোডে সবার ব্যক্তিগত তথ্য থাকে, তাই অন্য কাউকে দেবেন না।</p><button class="btn full" data-act="b-copy">${ic("save", 18)} ডেটা কপি করুন</button></section>
      <section class="card"><h3>পুনরুদ্ধার</h3><p class="muted">আগের কপি করা কোড এখানে পেস্ট করুন। বর্তমান ডেটা বদলে যাবে।</p><textarea id="imp" style="min-height:110px"></textarea><button class="btn danger full" data-act="b-restore">পুনরুদ্ধার করুন</button></section>` };
  }

  /* ---------- inbox: messages the admin sends by hand ---------- */
  const CATS = [["all", "সব"], ["due", "বকেয়া"], ["att", "হাজিরা"], ["res", "ফলাফল"], ["sp", "বিজ্ঞপ্তি"]];
  function scrInbox() {
    const all = inbox(), cat = tmp.icat || "all", show = tmp.ishow || "pending", ast = tmp.ist || "AL", lim = tmp.ilim || 60;
    const attOk = m => m.cat !== "att" || ast === "all" || (ast === "AL" ? m.st !== "P" : m.st === "P");
    const inCat = (m, c) => c === "all" || m.cat === c;
    const cnt = c => all.filter(m => !m.sent && inCat(m, c) && attOk(m)).length;
    let list = all.filter(m => inCat(m, cat) && attOk(m) && (show === "pending" ? !m.sent : m.sent));
    if (show === "sent") list.sort((a, b) => b.at - a.at);
    const shown = list.slice(0, lim);
    const rows = shown.map(m => {
      const wa = m.s.phone ? `<a class="ib wa" aria-label="হোয়াটসঅ্যাপ" href="${waLink(m.s.phone, m.text)}" target="_blank" rel="noopener" data-act="m-sent" data-key="${esc(m.key)}">${ic("chat", 18)}</a>` : `<span class="ib off" title="নম্বর নেই">${ic("chat", 18)}</span>`;
      return `<div class="mrow ${m.sent ? "done" : ""}"><div class="mtop">${avatar(m.s, 38)}<span class="rt"><b>${esc(m.s.name)}</b><small>${esc(m.s.cls)} · রোল ${bn(m.s.roll)} · ${esc(m.label)}</small></span>
        <span class="fa">${wa}<button class="ib" aria-label="মেসেঞ্জার বা অন্য অ্যাপে" data-act="m-share" data-key="${esc(m.key)}">${ic("share", 18)}</button>${m.sent ? `<button class="ib" aria-label="আবার বাকি করুন" data-act="m-undo" data-key="${esc(m.key)}">${ic("back", 18)}</button>` : ""}</span></div>
        <p class="mtext">${esc(m.text)}</p>${!m.s.phone ? '<p class="hint">এই অভিভাবকের মোবাইল নম্বর দেওয়া নেই। শেয়ার বাটনে চেপে অন্য অ্যাপে পাঠাতে পারেন।</p>' : ""}</div>`;
    }).join("");
    return { t: "বার্তা কেন্দ্র", sub: bn(cnt("all")) + "টি বাকি", back: true, h: `
      <p class="hint" style="margin:0 0 10px">এখানে জমা বার্তাগুলো আপনি নিজে ছুঁয়ে পাঠাবেন। হোয়াটসঅ্যাপ বাটনে সরাসরি অভিভাবকের নম্বরে খুলবে, শেয়ার বাটনে মেসেঞ্জারসহ যেকোনো অ্যাপ বাছতে পারবেন।</p>
      <div class="chips scroll">${CATS.map(c => `<button class="chip ${cat === c[0] ? "on" : ""}" data-act="i-cat" data-v="${c[0]}">${c[1]}${cnt(c[0]) ? " · " + bn(cnt(c[0])) : ""}</button>`).join("")}</div>
      ${cat === "att" ? `<div class="chips scroll">${[["AL", "অনুপস্থিত ও দেরি"], ["P", "উপস্থিত"], ["all", "সব"]].map(c => `<button class="chip sm ${ast === c[0] ? "on" : ""}" data-act="i-st" data-v="${c[0]}">${c[1]}</button>`).join("")}</div>` : ""}
      <div class="seg2"><button class="${show === "pending" ? "on" : ""}" data-act="i-show" data-v="pending">বাকি</button><button class="${show === "sent" ? "on" : ""}" data-act="i-show" data-v="sent">পাঠানো হয়েছে</button></div>
      ${rows ? `<section class="card nopad">${rows}</section>` : `<section class="card">${empty("bell", show === "pending" ? "কোনো বার্তা বাকি নেই" : "এখনো কিছু পাঠানো হয়নি")}</section>`}
      ${list.length > lim ? `<button class="btn ghost full" data-act="i-more">আরও দেখান (${bn(list.length - lim)}টি)</button>` : ""}` };
  }

  /* ---------- teachers and responsible people ---------- */
  function contactRow(c, kind, admin) {
    const sub = [kind === "teachers" ? c.subject : c.role, c.tid && bn(c.tid)].filter(Boolean).join(" · ");
    return `<div class="crow">${avatar({ name: c.name }, 40)}<span class="rt"><b>${esc(c.name)}</b><small>${esc(sub || "")}${c.phone ? " · " + bn(c.phone) : ""}</small></span>
      <span class="fa">${c.phone ? `<a class="ib" aria-label="কল" href="tel:${esc(c.phone)}">${ic("phone", 18)}</a><a class="ib wa" aria-label="হোয়াটসঅ্যাপ" href="${waLink(c.phone, "")}" target="_blank" rel="noopener">${ic("chat", 18)}</a>` : ""}${admin ? `<button class="ib" aria-label="সম্পাদনা" data-act="c-edit" data-k="${kind}" data-id="${c.id}">${ic("edit", 18)}</button>` : ""}</span></div>`;
  }
  function scrContacts() {
    const admin = sess.role === "admin", cf = tmp.cf;
    const form = admin && cf ? (() => { const cur = cf.id ? db[cf.k].find(x => x.id === cf.id) || {} : {}; const t = cf.k === "teachers";
      return `<section class="card"><h3>${cf.id ? "সম্পাদনা" : t ? "নতুন শিক্ষক" : "নতুন দায়িত্বপ্রাপ্ত"}</h3><label>নাম</label><input id="cName" value="${esc(cur.name)}"><label>মোবাইল নম্বর</label><input id="cPhone" inputmode="tel" value="${esc(cur.phone)}">
      <label>${t ? "বিষয়" : "দায়িত্ব / পদবি"}</label><input id="cRole" value="${esc(t ? cur.subject : cur.role)}" placeholder="${t ? "যেমন: গণিত" : "যেমন: প্রধান শিক্ষক, অফিস সহকারী"}">
      ${t ? `<div class="row2"><div><label>মাসিক বেতন (৳)</label><input id="cSal" inputmode="numeric" value="${esc(cur.salary || "")}"></div><div><label>যোগদানের তারিখ</label><input id="cJoin" type="date" value="${esc(cur.joined || "")}"></div></div>
      <div class="row2"><div><label>রক্তের গ্রুপ</label><input id="cBlood" value="${esc(cur.blood || "")}" placeholder="যেমন: B+"></div><div><label>ঠিকানা</label><input id="cAddr" value="${esc(cur.address || "")}"></div></div>
      ${cur.tid ? `<p class="hint">শিক্ষক আইডি: <b>${bn(cur.tid)}</b></p><button class="btn ghost full" data-act="inv-make" data-r="teacher" data-id="${cur.id}">${ic("share", 18)} শিক্ষকের লগইন আমন্ত্রণ</button>` : ""}` : ""}
      <div class="btns"><button class="btn" data-act="c-save">সংরক্ষণ</button><button class="btn ghost" data-act="c-cancel">বাতিল</button>${cf.id ? '<button class="btn danger" data-act="c-del">মুছুন</button>' : ""}</div></section>`; })() : "";
    const block = (k, title, ico) => `<section class="card nopad"><div class="card-h pad"><h3>${ic(ico, 18)} ${title}</h3>${admin ? `<button class="btn sm" data-act="c-add" data-k="${k}">${ic("plus", 16)} যোগ</button>` : ""}</div>${db[k].length ? db[k].map(c => contactRow(c, k, admin)).join("") : `<p class="hint pad">এখনো কেউ যোগ করা হয়নি।</p>`}</section>`;
    return { t: "শিক্ষক ও দায়িত্বপ্রাপ্ত", back: true, h: form + block("staff", "দায়িত্বপ্রাপ্ত ব্যক্তি", "shield") + block("teachers", "শিক্ষক", "users") };
  }

  /* ---------- class routine ---------- */
  const DAYS_S = ["শনি", "রবি", "সোম", "মঙ্গল", "বুধ", "বৃহ", "শুক্র"];
  const todayDay = () => (new Date().getDay() + 1) % 7;
  function scrRoutine() {
    const admin = sess.role === "admin";
    const cls = admin ? (tmp.rcls || (tmp.rcls = firstCls())) : S(sess.id).cls;
    const day = tmp.rday != null ? tmp.rday : (tmp.rday = todayDay());
    const list = ((db.routine[cls] || {})[day] || []).slice().sort((a, b) => (a.from || "").localeCompare(b.from || ""));
    const rows = list.map(p => `<div class="prow"><span class="pt">${p.from ? tfmt(p.from) : ""}${p.to ? "<br>" + tfmt(p.to) : ""}</span><span class="rt"><b>${esc(p.subject)}</b><small>${esc(p.teacher || "")}</small></span>${admin ? `<button class="ib" aria-label="মুছুন" data-act="rt-del" data-id="${p.id}">${ic("trash", 18)}</button>` : ""}</div>`).join("");
    return { t: "ক্লাস রুটিন", sub: cls, back: true, h: `
      ${admin ? classChips(cls, "rt-cls") : ""}
      <button class="btn ghost full" style="margin:0 0 12px" data-act="pdf-routine" data-id="${cls}">${ic("save", 18)} রুটিন PDF পাঠান</button>
      <div class="chips scroll days">${DAYS_S.map((d, i) => `<button class="chip ${i === day ? "on" : ""}" data-act="rt-day" data-v="${i}">${d}</button>`).join("")}</div>
      <section class="card nopad"><div class="card-h pad"><h3>${DAYS[day]}</h3></div>${rows || `<div class="empty">${ic("clock", 30)}<b>এই দিনের রুটিন নেই</b></div>`}</section>
      ${admin ? `<section class="card"><h3>পিরিয়ড যোগ করুন</h3><div class="row2"><div><label>শুরু</label><input id="rFrom" type="time"></div><div><label>শেষ</label><input id="rTo" type="time"></div></div>
        <label>বিষয়</label><input id="rSub" placeholder="যেমন: গণিত"><label>শিক্ষক</label><input id="rTea" list="tl" placeholder="নাম লিখুন বা বাছুন"><datalist id="tl">${db.teachers.map(t => `<option value="${esc(t.name)}">`).join("")}</datalist>
        <button class="btn full" data-act="rt-add">যোগ করুন</button></section>` : ""}` };
  }

  /* ---------- daily board: what was taught and the homework ---------- */
  function boardText(cls, date) {
    const l = db.board[date + "|" + cls] || [];
    return `${db.inst}\n${cls} — ${fdate(date)} তারিখের ক্লাস ও পড়া\n\n` + l.map(e => `📘 ${e.subject}${e.done ? "\nআজ যা হয়েছে: " + e.done : ""}${e.hw ? "\nবাড়ির কাজ: " + e.hw : ""}`).join("\n\n");
  }
  function scrBoard() {
    const admin = sess.role === "admin";
    if (!admin) {
      const cls = S(sess.id).cls, keys = Object.keys(db.board).filter(k => k.split("|")[1] === cls && (db.board[k] || []).length).sort().reverse().slice(0, 10);
      return { t: "ক্লাস ও পড়া", sub: cls, back: true, h: keys.length ? keys.map(k => `<section class="card"><h3>${fdate(k.split("|")[0])}</h3>${db.board[k].map(e => `<div class="bent"><b>${esc(e.subject)}</b>${e.done ? `<p><span class="tag">ক্লাসে</span> ${esc(e.done)}</p>` : ""}${e.hw ? `<p><span class="tag hw">বাড়ির কাজ</span> ${esc(e.hw)}</p>` : ""}</div>`).join("")}</section>`).join("") : `<section class="card">${empty("task", "এখনো কিছু দেওয়া হয়নি")}</section>` };
    }
    const cls = tmp.bcls || (tmp.bcls = firstCls()), date = tmp.bdate || (tmp.bdate = today());
    const list = db.board[date + "|" + cls] || [];
    return { t: "আজকের ক্লাস ও পড়া", sub: cls, back: true, h: `
      ${classChips(cls, "b-cls")}
      <section class="card"><label>তারিখ</label><input type="date" id="bD" value="${date}"></section>
      <section class="card nopad"><div class="card-h pad"><h3>${fdate(date)}</h3>${list.length ? `<button class="btn ghost sm" data-act="b-share">${ic("share", 16)} গ্রুপে পাঠান</button>` : ""}</div>
      ${list.length ? list.map(e => `<div class="bent pad"><div class="card-h"><b>${esc(e.subject)}</b><button class="ib" aria-label="মুছুন" data-act="b-del" data-id="${e.id}">${ic("trash", 18)}</button></div>${e.done ? `<p><span class="tag">ক্লাসে</span> ${esc(e.done)}</p>` : ""}${e.hw ? `<p><span class="tag hw">বাড়ির কাজ</span> ${esc(e.hw)}</p>` : ""}</div>`).join("") : `<div class="empty">${ic("task", 30)}<b>এই দিনের কিছু যোগ হয়নি</b></div>`}</section>
      <section class="card"><h3>নতুন যোগ করুন</h3><label>বিষয়</label><input id="bSub" placeholder="যেমন: বাংলা"><label>আজ ক্লাসে যা পড়ানো হয়েছে</label><textarea id="bDone" style="min-height:70px"></textarea><label>বাড়ির কাজ</label><textarea id="bHw" style="min-height:70px"></textarea>
      <button class="btn full" data-act="b-add">যোগ করুন</button></section>` };
  }

  /* ---------- ID cards with QR, and the scanner ---------- */
  const qrOf = s => "SMS|" + s.id;
  const qrTeacher = t => "SMST|" + t.id;
  // printed fields, shared by the on-screen card and the saved image
  const cardFields = (p, k) => k === "t"
    ? [["আইডি", p.tid], ["বিষয়", p.subject], ["রক্তের গ্রুপ", p.blood], ["মোবাইল", p.phone && bn(p.phone)], ["যোগদান", p.joined && fdate(p.joined)], ["ঠিকানা", p.address]]
    : [["আইডি", p.sid], ["রক্তের গ্রুপ", p.blood], ["অভিভাবক", p.guardian], ["অভিভাবকের মোবাইল", p.phone && bn(p.phone)], ["ভর্তি", p.admitted && fdate(p.admitted)], ["ঠিকানা", p.address]];
  const cardSub = (p, k) => k === "t" ? "শিক্ষক" + (p.subject ? " · " + p.subject : "") : p.cls + " · রোল " + bn(p.roll);
  function cardHtml(p, big, k) {
    const f = cardFields(p, k), q = k === "t" ? qrTeacher(p) : qrOf(p);
    return `<div class="idc ${big ? "big" : ""}"><div class="idc-h">${db.logo ? `<img alt="" src="${db.logo}">` : ""}<span class="idc-hi"><b>${esc(db.inst)}</b><small>${k === "t" ? "শিক্ষক পরিচয়পত্র" : "শিক্ষার্থী পরিচয়পত্র"} · ${cardYear()} পর্যন্ত বৈধ</small></span></div>
      <div class="idc-b">${avatar(p, big ? 88 : 60)}<div class="idc-t"><b>${esc(p.name)}</b><small>${esc(cardSub(p, k))}</small></div><div class="idc-q">${qrSvg(q, big ? 110 : 84)}</div></div>
      <dl class="idc-f">${f.map(([a, v]) => `<div><dt>${a}</dt><dd>${v ? esc(v) : "–"}</dd></div>`).join("")}</dl>
      <div class="idc-s"><span>প্রতিষ্ঠান প্রধান</span></div></div>`;
  }
  function scrCards() {
    const kind = tmp.ckind || "s";
    const kinds = `<div class="chips" style="margin:0 0 10px"><button class="chip ${kind === "s" ? "on" : ""}" data-act="cd-kind" data-v="s">শিক্ষার্থী</button><button class="chip ${kind === "t" ? "on" : ""}" data-act="cd-kind" data-v="t">শিক্ষক</button></div>`;
    if (kind === "t") return { t: "আইডি কার্ড", sub: "শিক্ষক", back: true, h: kinds + (db.teachers.length ? `<p class="hint" style="margin:0 0 10px">কার্ডে ছুঁলে বড় করে দেখা ও ছবি আকারে পাঠানো যাবে।</p><div class="cards">${db.teachers.map(t => `<button class="cardbtn" data-act="idcard" data-k="t" data-id="${t.id}">${cardHtml(t, false, "t")}</button>`).join("")}</div>` : `<section class="card">${empty("id", "এখনো কোনো শিক্ষক নেই", "আরও > শিক্ষক ও দায়িত্বপ্রাপ্ত থেকে যোগ করুন।")}</section>`) };
    const cls = tmp.ccls || (tmp.ccls = firstCls()), list = sorted(db.students.filter(s => s.cls === cls));
    return { t: "আইডি কার্ড", sub: cls, back: true, h: kinds + classChips(cls, "cd-cls", false, true) + (list.length ? `<p class="hint" style="margin:0 0 10px">কার্ডে ছুঁলে বড় করে দেখা ও ছবি আকারে পাঠানো যাবে।</p><div class="cards">${list.map(s => `<button class="cardbtn" data-act="idcard" data-id="${s.id}">${cardHtml(s, false)}</button>`).join("")}</div>` : `<section class="card">${empty("id", "এই ক্লাসে কেউ নেই")}</section>`) };
  }
  function scrIdCard(o) {
    const p = o.k === "t" ? db.teachers.find(x => x.id === o.id) : S(o.id); if (!p) return { t: "", h: "" };
    return { t: "আইডি কার্ড", sub: p.name, back: true, h: `${cardHtml(p, true, o.k)}
      <div class="btns c"><button class="btn" data-act="card-img" data-k="${o.k || "s"}" data-id="${p.id}">${ic("share", 18)} ছবি আকারে পাঠান</button></div>
      ${tmp.cardImg ? `<section class="card" style="margin-top:14px;text-align:center"><img class="cardimg" alt="আইডি কার্ড" src="${tmp.cardImg}"><p class="hint">সরাসরি পাঠানো না গেলে এই ছবির স্ক্রিনশট নিন।</p></section>` : ""}` };
  }
  function cardCanvas(p, k) {
    return new Promise(done => {
      const W = 640, H = 600, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
      x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
      const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, "#0d5c5e"); g.addColorStop(1, "#12806f"); x.fillStyle = g; x.fillRect(0, 0, W, 96);
      x.fillStyle = "#fff"; let fs = 32; x.font = "bold " + fs + "px sans-serif";
      while (x.measureText(db.inst).width > W - 48 && fs > 16) { fs -= 2; x.font = "bold " + fs + "px sans-serif"; }
      x.fillText(db.inst, 24, 46);
      x.font = "22px sans-serif"; x.fillStyle = "#d7f3ee"; x.fillText((k === "t" ? "শিক্ষক পরিচয়পত্র" : "শিক্ষার্থী পরিচয়পত্র") + " · " + cardYear() + " পর্যন্ত বৈধ", 24, 80);
      const finish = () => {
        x.fillStyle = "#10201f"; x.font = "bold 34px sans-serif"; x.fillText(p.name, 190, 176, 250);
        x.fillStyle = "#4b5f5c"; x.font = "24px sans-serif"; x.fillText(cardSub(p, k), 190, 214, 250);
        const Q = qrMatrix(k === "t" ? qrTeacher(p) : qrOf(p));
        if (Q) { const n = Q.length, cell = Math.floor(170 / (n + 4)), sz = cell * (n + 4), ox = W - sz - 28, oy = 116; x.fillStyle = "#fff"; x.fillRect(ox, oy, sz, sz); x.fillStyle = "#000"; for (let r = 0; r < n; r++) for (let col = 0; col < n; col++) if (Q[r][col]) x.fillRect(ox + (col + 2) * cell, oy + (r + 2) * cell, cell, cell); }
        cardFields(p, k).forEach(([a, v], i) => { const cx = i % 2 ? 340 : 28, cy = 340 + Math.floor(i / 2) * 66; x.fillStyle = "#4b5f5c"; x.font = "17px sans-serif"; x.fillText(a, cx, cy); x.fillStyle = "#10201f"; x.font = "bold 22px sans-serif"; x.fillText(v ? String(v) : "–", cx, cy + 28, 280); });
        x.strokeStyle = "#c9d6d3"; x.beginPath(); x.moveTo(24, H - 70); x.lineTo(W - 24, H - 70); x.stroke();
        x.fillStyle = "#4b5f5c"; x.font = "18px sans-serif"; x.fillText("প্রতিষ্ঠান প্রধান", W - 220, H - 30);
        done(c);
      };
      x.save(); x.beginPath(); x.arc(100, 215, 64, 0, Math.PI * 2); x.closePath(); x.clip();
      if (p.photo) { const im = new Image(); im.onload = () => { x.drawImage(im, 36, 151, 128, 128); x.restore(); finish(); }; im.onerror = () => { x.restore(); finish(); }; im.src = p.photo; }
      else { x.fillStyle = "hsl(" + hue(p.name) + " 45% 40%)"; x.fillRect(36, 151, 128, 128); x.fillStyle = "#fff"; x.font = "bold 56px sans-serif"; x.textAlign = "center"; x.fillText([...String(p.name)][0] || "?", 100, 236); x.textAlign = "left"; x.restore(); finish(); }
    });
  }

  let cam = null, lastScan = { id: "", t: 0 };
  function loadScript(src) { return new Promise((ok, no) => { const el = document.createElement("script"); el.src = src; el.onload = ok; el.onerror = no; document.head.appendChild(el); }); }
  function stopScan() { if (cam) { cam.stop = true; clearTimeout(cam.timer); try { cam.stream.getTracks().forEach(t => t.stop()); } catch (e) {} cam = null; } }
  const scanLine = (s, st, ok) => `<div class="scrow ${ok ? "" : "bad"}">${s ? avatar(s, 36) : ""}<span class="rt"><b>${s ? esc(s.name) : "অচেনা কার্ড"}</b><small>${s ? esc(s.cls) + " · রোল " + bn(s.roll) : "এই ফোনের ডেটায় নেই"}</small></span>${s ? pill({ P: "উপস্থিত", L: "দেরি" }[st], st.toLowerCase()) : ""}</div>`;
  // a teacher scans into the class and date picked on the attendance screen; a student from another class is refused
  const scanCtx = () => sess && sess.role === "teacher" ? { date: tmp.tdate || today(), cls: tmp.tcls || firstCls() } : { date: today(), cls: null };
  function markToday(s, st) { const c = scanCtx(); if (c.cls && s.cls !== c.cls) return false; const key = c.date + "|" + s.cls; db.attendance[key] = db.attendance[key] || {}; db.attendance[key][s.id] = st; save(); return true; }
  function scanHit(s, st, ok) {
    const l = $("scl"), box = $("scst"); if (!l || !box) return;
    tmp.scanned = tmp.scanned || [];
    tmp.scanned.unshift({ id: s && s.id, st, ok });
    box.innerHTML = scanLine(s, st, ok);
    l.innerHTML = tmp.scanned.slice(0, 40).map(x => scanLine(x.id ? S(x.id) : null, x.st, x.ok)).join("");
    try { navigator.vibrate && navigator.vibrate(ok ? 60 : [60, 60, 60]); } catch (e) {}
  }
  function onScan(txt) {
    if (String(txt).slice(0, 4) !== "SMS|") return;
    const id = txt.slice(4), now = Date.now();
    if (lastScan.id === id && now - lastScan.t < 4000) return; lastScan = { id, t: now };
    const s = S(id), st = tmp.late ? "L" : "P";
    if (!s) return scanHit(null, st, false);
    scanHit(s, st, markToday(s, st));
  }
  async function startScan() {
    stopScan();
    const v = $("vid"), box = $("scst"); if (!v) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { box.textContent = "এই ফোনে ক্যামেরা চালু করা যায়নি। নিচে রোল দিয়ে হাজিরা নিন।"; return; }
    let stream; try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false }); }
    catch (e) { box.textContent = "ক্যামেরার অনুমতি পাওয়া যায়নি। ফোনের সেটিংস থেকে অনুমতি দিন, অথবা নিচে রোল দিয়ে হাজিরা নিন।"; return; }
    if (!$("vid")) { stream.getTracks().forEach(t => t.stop()); return; }
    v.srcObject = stream; try { await v.play(); } catch (e) {}
    let det = null; if ("BarcodeDetector" in window) { try { det = new BarcodeDetector({ formats: ["qr_code"] }); } catch (e) {} }
    if (!det && !window.jsQR) { try { await loadScript("jsQR.js"); } catch (e) { box.textContent = "স্ক্যানার লোড হয়নি। নিচে রোল দিয়ে হাজিরা নিন।"; } }
    cam = { stream, stop: false, timer: 0 };
    box.textContent = "কার্ডের QR ক্যামেরার সামনে ধরুন";
    const cv = document.createElement("canvas"), cx = cv.getContext("2d", { willReadFrequently: true });
    const tick = async () => {
      if (!cam || cam.stop || !$("vid")) return;
      if (v.readyState >= 2 && v.videoWidth) {
        const w = Math.min(480, v.videoWidth), h = Math.round(v.videoHeight * w / v.videoWidth); cv.width = w; cv.height = h; cx.drawImage(v, 0, 0, w, h);
        let txt = null;
        try {
          if (det) { const r = await det.detect(cv); if (r.length) txt = r[0].rawValue; }
          else if (window.jsQR) { const im = cx.getImageData(0, 0, w, h), r = window.jsQR(im.data, w, h, { inversionAttempts: "dontInvert" }); if (r) txt = r.data; }
        } catch (e) {}
        if (txt) onScan(txt);
      }
      if (cam) cam.timer = setTimeout(tick, 180);
    };
    tick();
  }
  function scrScan() {
    const sc = tmp.scanned || [];
    return { t: "QR স্ক্যান", sub: sess && sess.role === "teacher" ? fdate(tmp.tdate || today()) + " · " + (tmp.tcls || firstCls()) : "আজকের হাজিরা", back: true, after: startScan, h: `
      <section class="card scan"><div class="vwrap"><video id="vid" playsinline muted></video><div class="reticle"></div></div>
      <div class="chips" style="margin:12px 0 8px"><button class="chip ${tmp.late ? "" : "on"}" id="scP" data-act="sc-mode" data-v="P">উপস্থিত</button><button class="chip ${tmp.late ? "on" : ""}" id="scL" data-act="sc-mode" data-v="L">দেরি</button></div>
      <div id="scst" class="scst">ক্যামেরা চালু হচ্ছে…</div></section>
      <section class="card nopad"><div class="card-h pad"><h3>আজ স্ক্যান হয়েছে</h3></div><div id="scl">${sc.slice(0, 40).map(x => scanLine(x.id ? S(x.id) : null, x.st, x.ok)).join("")}</div></section>
      <section class="card"><h3>কার্ড না থাকলে</h3><div class="row2"><div><label>ক্লাস</label><select id="mCls">${classOpts(firstCls())}</select></div><div><label>রোল</label><input id="mRoll" inputmode="numeric"></div></div>
      <button class="btn ghost full" data-act="sc-manual">রোল দিয়ে হাজিরা দিন</button></section>` };
  }

  /* ---------- screens: student / parent ---------- */
  function viewerNotices() {
    const s = S(sess.id), cut = isoAgo(14);
    return db.special.filter(n => (!n.cls || n.cls === s.cls) && n.date >= cut).sort((a, b) => b.date.localeCompare(a.date));
  }
  function scrVHome() {
    const s = S(sess.id), f = fee(s), pct = attPct(s.id), sp = viewerNotices();
    const bd = db.board[today() + "|" + s.cls] || [];
    return { t: s.name, sub: s.cls + " · রোল " + bn(s.roll), h: `${sp.map(n => `<section class="card warn"><h3>${ic("mega", 18)} ${esc(n.title)}</h3><small class="muted">${fdate(n.date)}</small><p class="body">${esc(n.body)}</p></section>`).join("")}
      <section class="card prof">${avatar(s, 96)}<h2>${esc(s.name)}</h2><p class="muted">${esc(s.cls)} · রোল ${bn(s.roll)}${s.guardian ? " · অভিভাবক: " + esc(s.guardian) : ""}</p></section>
      <div class="tiles three">${tile(pct == null ? "–" : bn(pct) + "%", "হাজিরা", pct == null ? "mute" : pct >= 75 ? "ok" : "bad")}${tile(taka(f.paid), "জমা", "ok")}${tile(taka(f.due), "বকেয়া", f.due ? "bad" : "ok")}</div>
      ${f.overdue.length ? `<section class="card"><h3>বকেয়া মাস</h3><p>${f.overdue.map(x => mLabel(x.m)).join(", ")}</p></section>` : ""}
      ${bd.length ? `<section class="card"><div class="card-h"><h3>আজকের পড়া</h3><button class="link" data-act="m-board">সব দেখুন</button></div>${bd.map(e => `<div class="bent"><b>${esc(e.subject)}</b>${e.hw ? `<p><span class="tag hw">বাড়ির কাজ</span> ${esc(e.hw)}</p>` : ""}</div>`).join("")}</section>` : ""}` };
  }
  function scrVAtt() {
    const s = S(sess.id);
    const rows = Object.keys(db.attendance).sort().reverse().map(k => { const v = db.attendance[k][s.id]; if (!v) return ""; return `<div class="kv"><span>${fdate(k.split("|")[0])}</span>${pill({ P: "উপস্থিত", A: "অনুপস্থিত", L: "দেরি" }[v], v.toLowerCase())}</div>`; }).join("");
    return { t: "হাজিরা", sub: s.name, h: `<section class="card">${rows || empty("check", "এখনো হাজিরা নেওয়া হয়নি")}</section>` };
  }
  function scrVFee() {
    const s = S(sess.id), f = fee(s);
    return { t: "বেতন ও ফি", sub: s.name, h: `<div class="tiles three">${tile(taka(f.monthly), "মাসিক")}${tile(taka(f.paid), "জমা", "ok")}${tile(taka(f.due), "বকেয়া", f.due ? "bad" : "ok")}</div>
      <section class="card"><h3>মাস অনুযায়ী</h3>${monthChips(f, null, "noop", s.id)}<p class="hint">প্রতি মাসের ${bn(f.dueDay)} তারিখের পর অপরিশোধিত মাস বকেয়া ধরা হয়।</p></section>
      <section class="card"><h3>জমার তালিকা</h3>${f.payments.length ? f.payments.slice().reverse().map(p => `<div class="kv"><span>${fdate(p.date)}${p.months && p.months.length ? " · " + p.months.map(mShort).join(", ") : p.type ? " · " + esc(p.type) : ""}</span><b>${taka(p.amount)}</b></div>`).join("") : '<p class="hint">এখনো কোনো জমা নেই।</p>'}</section>` };
  }
  function scrVRes() {
    const s = S(sess.id);
    const cards = db.exams.filter(e => e.cls === s.cls).map(e => {
      const r = examRows(e).find(x => x.s.id === s.id).r;
      if (r.total == null) return `<section class="card"><b>${esc(e.name)}</b><p class="muted">ফলাফল এখনো প্রকাশ হয়নি।</p></section>`;
      return `<section class="card"><div class="card-h"><b>${esc(e.name)}</b>${r.pass == null ? pill("অসম্পূর্ণ", "l") : pill(r.pass ? "পাস" : "ফেল", r.pass ? "p" : "a")}</div>
        ${e.subjects.map(sub => { const v = r.mk[sub]; return `<div class="kv"><span>${esc(sub)}</span><span>${v == null ? "–" : bn(v) + " · " + (v < e.pass ? "F" : gl(v))}</span></div>`; }).join("")}
        <div class="kv tot"><span>মোট</span><b>${bn(r.total)}</b></div>${r.gpa != null ? `<div class="kv"><span>GPA</span><b>${r.pass ? fgpa(r.gpa) : "০.০০"}</b></div>` : ""}${r.rank ? `<div class="kv"><span>ক্লাসে স্থান</span><b>${bn(r.rank)}</b></div>` : ""}
        ${r.mk.remark ? `<p class="remark"><b>শিক্ষকের মন্তব্য:</b> ${esc(r.mk.remark)}</p>` : ""}<div class="btns"><button class="btn ghost sm" data-act="pdf-result" data-ex="${e.id}" data-id="${s.id}">${ic("save", 16)} PDF পাঠান</button></div></section>`;
    }).join("");
    return { t: "ফলাফল", sub: s.name, h: cards || `<section class="card">${empty("award", "এই ক্লাসের কোনো পরীক্ষা নেই")}</section>` };
  }
  function scrVMore() {
    const item = (a, i, t, d) => `<button class="row big" data-act="${a}"><span class="mi">${ic(i, 22)}</span><span class="rt"><b>${t}</b><small>${d}</small></span>${ic("chevron", 18)}</button>`;
    return { t: "আরও", h: `<section class="card nopad">${item("m-board", "task", "আজকের ক্লাস ও পড়া", "পড়া ও বাড়ির কাজ")}${item("m-routine", "clock", "ক্লাস রুটিন", "সাপ্তাহিক রুটিন")}${item("m-vnotices", "bell", "নোটিশ ও বিজ্ঞপ্তি", "প্রতিষ্ঠানের ঘোষণা")}${item("m-contacts", "contacts", "শিক্ষক ও যোগাযোগ", "নাম ও মোবাইল নম্বর")}</section>
      <button class="btn ghost full" data-act="logout">${ic("logout", 18)} লগআউট</button>` };
  }
  function scrVNotices() {
    const s = S(sess.id);
    const all = db.special.filter(n => !n.cls || n.cls === s.cls).map(n => Object.assign({ sp: 1 }, n)).concat(db.notices).sort((a, b) => b.date.localeCompare(a.date));
    return { t: "নোটিশ ও বিজ্ঞপ্তি", back: true, h: all.length ? all.map(n => `<section class="card ${n.sp ? "warn" : ""}"><b>${n.sp ? ic("mega", 16) + " " : ""}${esc(n.title)}</b><small class="muted"> · ${fdate(n.date)}</small><p class="body">${esc(n.body)}</p></section>`).join("") : `<section class="card">${empty("bell", "কোনো নোটিশ নেই")}</section>` };
  }

  /* ---------- results remarks, ledger, teacher ---------- */
  function remarkBlock(ex, rows) {
    return `<section class="card"><h3>শিক্ষকের মন্তব্য (প্রতি শিক্ষার্থী)</h3><p class="hint" style="margin:0 0 6px">লিখে বাইরে ক্লিক করলে সংরক্ষিত হয়। ফলাফলের পিডিএফে ও অভিভাবকের অ্যাপে দেখাবে।</p>
      ${rows.map(x => `<div class="rmk"><span class="nm">${avatar(x.s, 28)}<span>${esc(x.s.name)}<small>রোল ${bn(x.s.roll)}</small></span></span><textarea data-chg="remark" data-ex="${ex.id}" data-s="${x.s.id}" placeholder="যেমন: নিয়মিত পড়ে, বানান আরও যত্ন নিতে হবে">${esc(x.r.mk.remark || "")}</textarea></div>`).join("")}</section>`;
  }
  function scrLedger() {
    const month = tmp.lmon || nowYm(), cls = tmp.lcls || "";
    const list = sorted(db.students.filter(s => !cls || s.cls === cls)).map(s => ({ s, f: fee(s) }));
    let paid = 0, due = 0, types = {};
    list.forEach(x => { due += x.f.due; x.f.payments.forEach(p => { if ((p.date || "").slice(0, 7) === month) { paid += +p.amount || 0; const t = p.type || "ফি"; types[t] = (types[t] || 0) + (+p.amount || 0); } }); });
    const rows = list.map(x => { const got = x.f.payments.reduce((b, p) => b + ((p.date || "").slice(0, 7) === month ? +p.amount || 0 : 0), 0);
      return `<div class="kv"><span class="rt"><b>${esc(x.s.name)}</b><small>${esc(x.s.cls)} · রোল ${bn(x.s.roll)}</small></span><span class="num">${taka(got)}<br>${x.f.due ? `<span class="bad-t">বকেয়া ${taka(x.f.due)}</span>` : `<span class="ok-t">ঠিক আছে</span>`}</span></div>`; }).join("");
    return { t: "হিসাব", sub: mLabel(month), back: true, h: `
      <section class="card"><div class="row2"><div><label>মাস</label><input type="month" id="lM" value="${month}"></div><div><label>ক্লাস</label><select id="lC">${classOpts(cls, true)}</select></div></div></section>
      <div class="tiles">${tile(taka(paid), "এই মাসে জমা", "ok")}${tile(taka(due), "মোট বকেয়া", due ? "bad" : "ok")}</div>
      <section class="card"><h3>জমার ধরন অনুযায়ী</h3>${Object.keys(types).length ? Object.keys(types).map(t => `<div class="kv"><span>${esc(t)}</span><b>${taka(types[t])}</b></div>`).join("") : '<p class="hint">এই মাসে কোনো জমা নেই।</p>'}</section>
      <section class="card nopad"><div class="card-h pad"><h3>শিক্ষার্থী অনুযায়ী</h3></div>${rows || empty("wallet", "কোনো শিক্ষার্থী নেই")}</section>
      <button class="btn full" data-act="pdf-ledger">${ic("save", 18)} হিসাব পিডিএফ ডাউনলোড</button>` };
  }

  /* teacher: their own screens */
  const T_TABS = [["att", "হাজিরা", "check", () => scrTAtt()], ["res", "ফলাফল", "award", () => scrTRes()], ["more", "আরও", "grid", () => scrTMore()]];
  function scrTAtt() {
    const date = tmp.tdate || (tmp.tdate = today()), cls = tmp.tcls || (tmp.tcls = firstCls());
    const key = date + "|" + cls, marks = db.attendance[key] || {}, list = sorted(db.students.filter(s => s.cls === cls));
    const pres = list.filter(s => marks[s.id] === "P" || marks[s.id] === "L").length;
    const rows = list.map(s => { const st = marks[s.id] || "A"; return `<label class="tick ${st === "A" ? "" : "on"}"><input type="checkbox" data-chg="tick" data-id="${s.id}" ${st === "A" ? "" : "checked"}>${avatar(s, 40)}<span class="rt"><b>${esc(s.name)}</b><small>রোল ${bn(s.roll)}${st === "L" ? " · দেরি" : ""}</small></span><button class="late ${st === "L" ? "on" : ""}" data-act="t-late" data-id="${s.id}">দেরি</button></label>`; }).join("");
    const selfDone = !!(db.tatt[today()] || {})[sess.id];
    return { t: "হাজিরা", sub: fdate(date), h: `
      <section class="card selfck"><div class="card-h"><div><h3>আমার হাজিরা</h3><small class="muted">${selfDone ? "আজকের হাজিরা দেওয়া হয়েছে" : "আজকের হাজিরা এখনো দেওয়া হয়নি"}</small></div>${selfDone ? "" : '<button class="btn sm" data-act="t-self">হাজিরা দিন</button>'}</div></section>
      <section class="card"><div class="row2"><div><label>তারিখ</label><input type="date" id="tD" value="${date}"></div><div><label>ক্লাস</label><select id="tC">${classOpts(cls)}</select></div></div>
      <p class="hint">টিক দিলে উপস্থিত, টিক না দিলে অনুপস্থিত। দেরি হলে "দেরি" চাপুন।</p></section>
      <button class="btn ghost full" style="margin:0 0 12px" data-act="q-scan">${ic("qr", 18)} QR কার্ড স্ক্যান করে হাজিরা নিন</button>
      ${list.length ? `<div class="tiles three">${tile(bn(pres), "উপস্থিত", "ok")}${tile(bn(list.length - pres), "অনুপস্থিত", list.length - pres ? "bad" : "")}${tile(bn(list.filter(s => marks[s.id] === "L").length), "দেরি")}</div><section class="card nopad">${rows}</section>` : `<section class="card">${empty("users", "এই ক্লাসে কোনো শিক্ষার্থী নেই")}</section>`}` };
  }
  function scrTRes() {
    const ex = tmp.tex ? db.exams.find(e => e.id === tmp.tex) : null;
    const pick = db.exams.slice().reverse().map(e => `<button class="chip ${ex && ex.id === e.id ? "on" : ""}" data-act="t-ex" data-id="${e.id}">${esc(e.name)} · ${esc(e.cls)}</button>`).join("");
    if (!ex) return { t: "ফলাফল ও মন্তব্য", h: `<section class="card"><h3>পরীক্ষা বাছুন</h3>${pick ? `<div class="chips scroll">${pick}</div>` : empty("award", "এখনো কোনো পরীক্ষা নেই", "এডমিন পরীক্ষা তৈরি করলে এখানে আসবে।")}</section>` };
    const rows = examRows(ex);
    return { t: ex.name, sub: ex.cls, back: true, h: `
      ${rows.length ? `<section class="card nopad"><div class="tw"><table class="grid"><tr><th class="sticky">শিক্ষার্থী</th>${ex.subjects.map(x => `<th>${esc(x)}</th>`).join("")}<th>মোট</th></tr>
      ${rows.map(x => `<tr><td class="sticky"><span class="nm">${avatar(x.s, 28)}<span>${esc(x.s.name)}<small>রোল ${bn(x.s.roll)}</small></span></span></td>${ex.subjects.map(sub => { const v = x.r.mk[sub]; return `<td><input class="mk ${v != null && v < ex.pass ? "f" : ""}" inputmode="numeric" data-chg="mark" data-ex="${ex.id}" data-s="${x.s.id}" data-sub="${esc(sub)}" value="${v != null ? v : ""}"></td>`; }).join("")}<td class="c">${x.r.total != null ? bn(x.r.total) : "–"}</td></tr>`).join("")}</table></div></section>
      ${remarkBlock(ex, rows)}` : `<section class="card">${empty("users", "এই ক্লাসে কোনো শিক্ষার্থী নেই")}</section>`}` };
  }
  function scrTMore() {
    const t = db.teachers.find(x => x.id === sess.id) || { name: "শিক্ষক" };
    const m = nowYm(), pct = tPct(t.id, m), paid = tPaid(t.id, m);
    return { t: t.name, sub: "শিক্ষক", h: `<section class="card prof">${avatar({ name: t.name }, 80)}<h2>${esc(t.name)}</h2><p class="muted">${esc(t.subject || "")}${t.tid ? " · " + bn(t.tid) : ""}</p></section>
      <section class="card"><h3>এই মাসের হিসাব</h3><div class="tiles two">${tile(pct == null ? "–" : bn(pct) + "%", "হাজিরা", pct == null ? "mute" : pct >= 75 ? "ok" : "bad")}${tile(paid ? "পরিশোধিত" : "বাকি", "বেতন", paid ? "ok" : "mute")}</div></section>
      <button class="btn ghost full" data-act="logout">${ic("logout", 18)} লগআউট</button>` };
  }

  /* ---------- teacher salary and attendance (admin) ---------- */
  function scrTSal() {
    const m = tmp.tsm || (tmp.tsm = nowYm()), list = db.teachers.slice();
    const due = list.reduce((a, t) => a + (tPaid(t.id, m) ? 0 : (+t.salary || 0)), 0), paid = list.filter(t => tPaid(t.id, m)).length;
    const rows = list.map(t => { const p = tPaid(t.id, m), pct = tPct(t.id, m); return `<div class="srow"><span class="rt"><b>${esc(t.name)}</b><small>${esc(t.tid || "")} · ${t.salary ? taka(t.salary) : "বেতন নির্ধারিত নয়"} · হাজিরা ${pct == null ? "–" : bn(pct) + "%"}</small></span><button class="chip ${p ? "on" : ""}" data-act="t-pay" data-id="${t.id}">${p ? "পরিশোধিত" : "পরিশোধ"}</button></div>`; }).join("");
    return { t: "শিক্ষক বেতন ও হাজিরা", back: true, h: `
      <section class="card"><label>মাস</label><input type="month" id="tsM" value="${m}"></section>
      ${list.length ? `<div class="tiles three">${tile(bn(paid) + "/" + bn(list.length), "পরিশোধিত", "ok")}${tile(taka(due), "বাকি বেতন", due ? "bad" : "ok")}${tile(taka(list.reduce((a, t) => a + (+t.salary || 0), 0)), "মোট বেতন")}</div>
      <section class="card nopad">${rows}</section>` : `<section class="card">${empty("users", "আগে শিক্ষক যোগ করুন", "আরও > শিক্ষক ও দায়িত্বপ্রাপ্ত থেকে যোগ করুন।")}</section>`}
      <div class="btns c"><button class="btn ghost" data-act="m-tatt">${ic("check", 18)} শিক্ষকের হাজিরা</button></div>` };
  }
  function scrTeacherAtt() {
    const date = tmp.ttd || (tmp.ttd = today()), day = db.tatt[date] || {}, list = db.teachers.slice();
    const pres = list.filter(t => day[t.id] === "P").length;
    const rows = list.map(t => `<label class="tick ${day[t.id] === "P" ? "on" : ""}"><input type="checkbox" data-chg="ttick" data-id="${t.id}" ${day[t.id] === "P" ? "checked" : ""}>${avatar({ name: t.name }, 40)}<span class="rt"><b>${esc(t.name)}</b><small>${esc(t.tid || "")}${t.subject ? " · " + esc(t.subject) : ""}</small></span></label>`).join("");
    return { t: "শিক্ষকের হাজিরা", sub: fdate(date), back: true, h: `
      <section class="card"><label>তারিখ</label><input type="date" id="ttD" value="${date}"><p class="hint">টিক দিলে উপস্থিত, টিক না দিলে অনুপস্থিত।</p></section>
      ${list.length ? `<div class="tiles two">${tile(bn(pres), "উপস্থিত", "ok")}${tile(bn(list.length - pres), "অনুপস্থিত", list.length - pres ? "bad" : "")}</div><section class="card nopad">${rows}</section>` : `<section class="card">${empty("users", "এখনো কোনো শিক্ষক নেই")}</section>`}` };
  }

  /* ---------- router ---------- */
  const ADMIN_TABS = [["home", "হোম", "home", scrHome], ["students", "শিক্ষার্থী", "users", scrStudents], ["att", "হাজিরা", "check", scrAtt], ["fee", "বেতন", "wallet", scrFee], ["more", "আরও", "grid", scrMore]];
  const V_TABS = [["home", "হোম", "home", scrVHome], ["att", "হাজিরা", "check", scrVAtt], ["fee", "বেতন", "wallet", scrVFee], ["res", "ফলাফল", "award", scrVRes], ["more", "আরও", "grid", scrVMore]];
  const SUBS = { ledger: scrLedger, tsal: scrTSal, tatt: scrTeacherAtt, profile: scrProfile, form: scrForm, pay: scrPay, receipt: scrReceipt, exams: scrExams, "exam-new": scrExamNew, exam: scrExam, notices: scrNotices, special: scrSpecial, settings: scrSettings, backup: scrBackup,
    inbox: scrInbox, contacts: scrContacts, routine: scrRoutine, board: scrBoard, cards: scrCards, idcard: scrIdCard, scan: scrScan, vnotices: scrVNotices };

  /* ---------- app update check: the release says which build it is ---------- */
  const APP_BUILD = 0; // the build workflow replaces this with its run number
  const UPD_API = "https://api.github.com/repos/sbd-r/student-management-app/releases/latest";
  let updState = null;
  async function checkUpdate() {
    if (!APP_BUILD) return;
    try {
      const r = await fetch(UPD_API, { headers: { Accept: "application/vnd.github+json" } });
      if (!r.ok) return;
      const j = await r.json(), n = +((/build (\d+)/.exec(j.body || "") || [])[1]);
      const a = (j.assets || []).find(x => x.name === "student-release.apk");
      if (n > APP_BUILD && a) { updState = { n, url: a.browser_download_url, hide: false }; render(); }
    } catch (e) {}
  }
  const updBanner = () => `<section class="card upd"><h3>নতুন আপডেট এসেছে</h3><p class="hint">বিল্ড ${bn(updState.n)} ডাউনলোড করে ইনস্টল করুন। আপনার সব তথ্য থাকবে।</p><div class="btns"><button class="btn sm" data-act="upd-go">ডাউনলোড ও ইনস্টল</button><button class="btn ghost sm" data-act="upd-hide">পরে</button></div></section>`;

  function render(toTop) {
    const top = stack[stack.length - 1];
    if (cam && !(top && top.n === "scan")) stopScan();
    let scr;
    if (!sess) { scr = scrLogin(); tabbar.hidden = true; }
    else {
      const isT = sess.role === "teacher";
      if (sess.role === "teacher" ? !db.teachers.some(t => t.id === sess.id) : (sess.role !== "admin" && !S(sess.id))) { sess = null; setSess(null); return render(); }
      const tabs = sess.role === "admin" ? ADMIN_TABS : isT ? T_TABS : V_TABS;
      if (top) scr = SUBS[top.n](top);
      else scr = (tabs.find(x => x[0] === view) || tabs[0])[3]();
      tabbar.hidden = false;
      tabbar.innerHTML = tabs.map(x => `<button data-act="tab" data-v="${x[0]}" class="${view === x[0] ? "on" : ""}" aria-label="${x[1]}">${ic(x[2], 22)}<span>${x[1]}</span></button>`).join("");
    }
    if (sess) {
      const admin = sess.role === "admin", pc = admin ? pendingCount() : 0;
      const role = sess.role === "parent" ? "অভিভাবক" : sess.role === "teacher" ? "শিক্ষক" : sess.role === "admin" ? "অ্যাডমিন" : "শিক্ষার্থী";
      hdr.innerHTML = `<div class="hdr-in">${scr.back ? `<button class="hb" data-act="back" aria-label="পেছনে">${ic("back", 22)}</button>` : `${monoHtml(40, "logo")}`}
        <div class="ht"><b>${esc(db.inst)}</b><small>${esc(scr.t || "")}${scr.sub ? " · " + esc(scr.sub) : ""}</small></div>
        ${admin ? `<button class="hb bell" data-act="inbox" aria-label="বার্তা কেন্দ্র">${ic("bell", 22)}${pc ? `<i class="badge">${pc > 99 ? "৯৯+" : bn(pc)}</i>` : ""}</button>` : `<span class="rolepill">${role}</span>`}</div>`;
      hdr.hidden = false;
    } else hdr.hidden = true;
    app.innerHTML = (sess && tmp.invite ? invCard() : "") + (updState && !updState.hide ? updBanner() : "") + scr.h;
    if (toTop) window.scrollTo(0, 0);
    wire();
    if (scr.after) scr.after();
  }
  function wire() {
    const q = $("q"); if (q) q.oninput = () => { tmp.q = q.value; $("lst").innerHTML = listHtml(); };
    const phf = $("phf");
    if (phf) phf.onchange = () => {
      const f = phf.files && phf.files[0]; if (!f) return;
      captureForm(); readPhoto(f, data => { if (!data) return toast("ছবিটি পড়া যায়নি"); tmp.form.photo = data; render(); });
    };
    const lgf = $("lgf");
    if (lgf) lgf.onchange = () => { const f = lgf.files && lgf.files[0]; if (!f) return; readPhoto(f, data => { if (!data) return toast("ছবিটি পড়া যায়নি"); db.logo = data; accentFromLogo(data, col => { if (col) db.accent = col; save(); applyTheme(); toast("লোগো ও রং যুক্ত হয়েছে"); render(); }); }); };
  }

  /* ---------- actions ---------- */
  const normRoll = v => { const t = String(v == null ? "" : v).trim(); return /^\d+$/.test(t) ? String(parseInt(t, 10)) : t; };
  const val = id => { const e = $(id); if (!e) return ""; const v = e.value.trim(); return NUMERIC.test(id) ? en(v) : v; };
  const NUMERIC = /^(sRoll|vr|vk|pin|pin2|npin|pAmt|sFee|sDue|iFee|iDue|xPass|mRoll)$/;
  function captureForm() {
    const d = tmp.form; if (!d || !$("sName")) return;
    d.name = val("sName"); d.roll = val("sRoll"); d.cls = val("sCls"); d.guardian = val("sGuard"); d.phone = val("sPhone");
    d.address = val("sAddr"); d.blood = val("sBlood"); d.admitted = val("sAdm"); d.monthly = val("sFee"); d.dueDay = val("sDue"); d.feeStart = val("sStart");
  }
  /* ---------- files: PDF / JPG built on the phone, shared through the system sheet ---------- */
  const PW = 1240, PH = 1754;                       // A4 at 150 dpi
  const FONT = "'Noto Sans Bengali','Hind Siliguri','Segoe UI',sans-serif";
  const ACC = () => db.accent || "#0d5c5e";
  const imgCache = {};
  function loadImg(src) {
    if (!src) return Promise.resolve(null);
    if (imgCache[src]) return Promise.resolve(imgCache[src]);
    return new Promise(ok => { const im = new Image(); im.onload = () => { imgCache[src] = im; ok(im); }; im.onerror = () => ok(null); im.src = src; });
  }
  function newPage() { const c = document.createElement("canvas"); c.width = PW; c.height = PH; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, PW, PH); x.textBaseline = "top"; x.fillStyle = "#10201f"; return { c, x }; }
  function wrapText(x, text, maxW) {
    const words = String(text || "").split(/\s+/), lines = []; let line = "";
    words.forEach(w => { const t = line ? line + " " + w : w; if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
    if (line) lines.push(line); return lines;
  }
  async function drawHead(x, img, title, sub) {
    const g = x.createLinearGradient(0, 0, PW, 0); g.addColorStop(0, ACC()); g.addColorStop(1, mixHex(ACC(), "#ffffff", .22));
    x.fillStyle = g; x.fillRect(0, 0, PW, 220);
    const cx = 130, cy = 110, r = 72;
    x.save(); x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.closePath(); x.fillStyle = "#ffffff"; x.fill(); x.clip();
    if (img) x.drawImage(img, cx - r, cy - r, r * 2, r * 2);
    else { x.fillStyle = ACC(); x.fillRect(cx - r, cy - r, r * 2, r * 2); x.fillStyle = "#fff"; x.font = "bold 58px " + FONT; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(initials(db.inst), cx, cy); x.textAlign = "left"; x.textBaseline = "top"; }
    x.restore();
    x.fillStyle = "#fff"; x.font = "bold 50px " + FONT; x.fillText(db.inst, 240, 52, PW - 300);
    x.font = "34px " + FONT; x.fillText(title || "", 240, 124, PW - 300);
    if (sub) { x.font = "28px " + FONT; x.globalAlpha = .9; x.fillText(sub, 240, 172, PW - 300); x.globalAlpha = 1; }
    return 260;
  }
  function drawFoot(x, label) {
    x.fillStyle = "#5b706d"; x.font = "24px " + FONT; x.fillText("তৈরির তারিখ: " + fdate(today()) + (label ? "  ·  " + label : ""), 80, PH - 90);
  }
  function tableOf(x, y, cols, rows, opts) {
    opts = opts || {}; const W = cols.reduce((a, c) => a + c.w, 0), L = 80, rh = opts.rh || 58;
    x.fillStyle = ACC(); x.fillRect(L, y, W, rh); x.fillStyle = "#fff"; x.font = "bold 28px " + FONT;
    let cx = L; cols.forEach(c => { x.textAlign = c.al || "left"; const tx = c.al === "right" ? cx + c.w - 14 : c.al === "center" ? cx + c.w / 2 : cx + 14; x.fillText(c.h, tx, y + 14, c.w - 24); cx += c.w; });
    x.textAlign = "left"; y += rh;
    rows.forEach((row, i) => {
      if (row.total) { x.fillStyle = "#e8f0ee"; } else x.fillStyle = i % 2 ? "#f6f9f8" : "#ffffff";
      x.fillRect(L, y, W, rh); x.fillStyle = row.bad ? "#b53a30" : "#10201f"; x.font = (row.total || row.bold ? "bold " : "") + "28px " + FONT;
      cx = L; row.c.forEach((v, j) => { const c = cols[j]; x.textAlign = c.al || "left"; const tx = c.al === "right" ? cx + c.w - 14 : c.al === "center" ? cx + c.w / 2 : cx + 14; x.fillText(String(v == null ? "" : v), tx, y + 14, c.w - 24); cx += c.w; });
      x.textAlign = "left"; x.strokeStyle = "#dde4e1"; x.beginPath(); x.moveTo(L, y + rh); x.lineTo(L + W, y + rh); x.stroke(); y += rh;
    });
    return y;
  }
  function toJpgB64(c) { return c.toDataURL("image/jpeg", 0.9).split(",")[1]; }
  function b64ToU8(b64) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
  function u8ToB64(u8) { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }
  function pdfOf(canvases) {
    const enc = new TextEncoder(), chunks = [], offs = []; let len = 0;
    const put = x => { const b = typeof x === "string" ? enc.encode(x) : x; chunks.push(b); len += b.length; };
    const obj = (num, body) => { offs[num] = len; put(num + " 0 obj\n" + body + "\nendobj\n"); };
    const n = canvases.length;
    put("%PDF-1.4\n");
    obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
    obj(2, "<< /Type /Pages /Kids [" + canvases.map((_, i) => (3 + i * 3) + " 0 R").join(" ") + "] /Count " + n + " >>");
    canvases.forEach((c, i) => {
      const jpg = b64ToU8(toJpgB64(c)), P = 3 + i * 3, C = 4 + i * 3, I = 5 + i * 3, content = "q 595 0 0 842 0 0 cm /Im0 Do Q";
      obj(P, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 " + I + " 0 R >> >> /Contents " + C + " 0 R >>");
      obj(C, "<< /Length " + content.length + " >>\nstream\n" + content + "\nendstream");
      offs[I] = len; put(I + " 0 obj\n<< /Type /XObject /Subtype /Image /Width " + c.width + " /Height " + c.height + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpg.length + " >>\nstream\n"); put(jpg); put("\nendstream\nendobj\n");
    });
    const total = 2 + n * 3, xref = len, count = total + 1;
    let xr = "xref\n0 " + count + "\n0000000000 65535 f \n"; for (let i = 1; i <= total; i++) xr += String(offs[i]).padStart(10, "0") + " 00000 n \n";
    put(xr); put("trailer\n<< /Size " + count + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF");
    const out = new Uint8Array(len); let o = 0; chunks.forEach(c => { out.set(c, o); o += c.length; });
    return u8ToB64(out);
  }
  /* share a file: system share sheet (WhatsApp, Messenger, Drive…) in the app, download in a browser */
  async function shareFile(name, b64, mime, text, title) {
    const P = window.Capacitor && window.Capacitor.Plugins;
    if (P && P.Filesystem && P.Share) {
      try {
        const w = await P.Filesystem.writeFile({ path: name, data: b64, directory: "CACHE", recursive: true });
        await P.Share.share({ title: title || db.inst, text: text || "", files: [w.uri], dialogTitle: "পাঠান" });
        return;
      } catch (e) { if (/cancel/i.test(String(e && (e.message || e)))) return; }
    }
    try {
      const u = b64ToU8(b64), f = new File([u], name, { type: mime });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: title || db.inst, text: text || "" }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    const a = document.createElement("a"); a.href = "data:" + mime + ";base64," + b64; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    toast("ফাইল নামানো হয়েছে");
  }
  function doShare(text, title) {
    const P = window.Capacitor && window.Capacitor.Plugins;
    if (P && P.Share) { P.Share.share({ title: title || db.inst, text, dialogTitle: "পাঠান" }).catch(() => {}); return; }
    if (navigator.share) { navigator.share({ title: title || db.inst, text }).catch(() => {}); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => toast("কপি হয়েছে"), () => toast("কপি করা যায়নি"));
    else toast("শেয়ার করা যাচ্ছে না");
  }
  const safeName = s => String(s || "file").replace(/[^\wঀ-৿-]+/g, "_").slice(0, 60);

  /* ---------- documents ---------- */
  async function docReceipt(s, p) {
    const { c, x } = newPage(); const img = await loadImg(db.logo); let y = await drawHead(x, img, "ফি রসিদ", "রসিদ নম্বর: " + bn((p.date || "").replace(/-/g, "")) + "-" + s.code);
    x.font = "bold 40px " + FONT; x.fillStyle = "#10201f"; y += 40;
    const rows = [["নাম", s.name], ["ক্লাস ও রোল", s.cls + " · রোল " + bn(s.roll)], ["অভিভাবক", s.guardian || "—"], ["তারিখ", fdate(p.date)], ["ধরন", p.type || "ফি"], ["বেতনের মাস", p.months && p.months.length ? p.months.map(mLabel).join(", ") : "—"], ["নোট", p.note || "—"]];
    rows.forEach(r => { x.font = "32px " + FONT; x.fillStyle = "#5b706d"; x.fillText(r[0], 120, y); x.fillStyle = "#10201f"; x.font = "bold 34px " + FONT; x.fillText(r[1], 480, y, PW - 560); y += 66; });
    y += 30; x.fillStyle = "#e8f0ee"; x.fillRect(80, y, PW - 160, 170); x.fillStyle = "#10201f"; x.font = "34px " + FONT; x.fillText("জমা টাকা", 120, y + 30);
    x.font = "bold 74px " + FONT; x.textAlign = "right"; x.fillText(taka(p.amount), PW - 120, y + 70); x.textAlign = "left";
    x.font = "30px " + FONT; x.fillStyle = "#5b706d"; x.fillText("বর্তমান বকেয়া: " + taka(fee(s).due), 120, y + 120);
    y += 230; x.fillStyle = "#10201f"; x.font = "30px " + FONT; x.fillText("অভিভাবকের স্বাক্ষর", 120, PH - 260); x.fillText("কর্তৃপক্ষের স্বাক্ষর", PW - 420, PH - 260);
    x.strokeStyle = "#999"; x.beginPath(); x.moveTo(100, PH - 300); x.lineTo(460, PH - 300); x.moveTo(PW - 440, PH - 300); x.lineTo(PW - 80, PH - 300); x.stroke();
    drawFoot(x); return [c];
  }
  async function docResult(ex, s) {
    const { c, x } = newPage(); const img = await loadImg(db.logo); const r = res(ex, s), rows = examRows(ex);
    let y = await drawHead(x, img, "ফলাফল — " + ex.name, ex.cls + " · রোল " + bn(s.roll) + " · " + s.name);
    x.font = "bold 40px " + FONT; x.fillStyle = "#10201f"; y += 30;
    const tr = ex.subjects.map(sub => { const v = r.mk[sub]; return { c: [sub, v == null ? "—" : bn(v), v == null ? "—" : (v < ex.pass ? "F" : gl(v)), v == null ? "" : (v < ex.pass ? "ফেল" : "পাস")], bad: v != null && v < ex.pass }; });
    y = tableOf(x, y, [{ h: "বিষয়", w: 520 }, { h: "নম্বর", w: 240, al: "center" }, { h: "গ্রেড", w: 200, al: "center" }, { h: "ফলাফল", w: 200, al: "center" }], tr.concat([{ total: 1, c: ["মোট", r.total == null ? "—" : bn(r.total), r.gpa != null ? "GPA " + fgpa(r.gpa) : "", r.pass == null ? "" : r.pass ? "পাস" : "ফেল" ] }]));
    y += 50; x.font = "32px " + FONT; x.fillStyle = "#10201f";
    if (r.rank) x.fillText("ক্লাসে স্থান: " + bn(r.rank) + " / " + bn(rows.filter(z => z.r.pass != null).length), 80, y);
    y += 60; x.font = "bold 32px " + FONT; x.fillText("শিক্ষকের মন্তব্য", 80, y); y += 46; x.font = "30px " + FONT; x.fillStyle = "#333";
    const rm = wrapText(x, (r.mk.remark || "").trim() || "—", PW - 160); rm.slice(0, 5).forEach(l => { x.fillText(l, 80, y); y += 44; });
    x.fillStyle = "#10201f"; x.font = "30px " + FONT; x.fillText("শ্রেণি শিক্ষক", 120, PH - 260); x.fillText("প্রধান শিক্ষক", PW - 420, PH - 260);
    x.strokeStyle = "#999"; x.beginPath(); x.moveTo(100, PH - 300); x.lineTo(460, PH - 300); x.moveTo(PW - 440, PH - 300); x.lineTo(PW - 80, PH - 300); x.stroke();
    drawFoot(x); return [c];
  }
  async function docRoutine(cls) {
    const days = [0, 1, 2, 3, 4, 5, 6]; const pages = [];
    const img = await loadImg(db.logo);
    let { c, x } = newPage(); let y = await drawHead(x, img, "ক্লাস রুটিন", cls);
    for (const d of days) {
      const list = ((db.routine[cls] || {})[d] || []).slice().sort((a, b) => (a.from || "").localeCompare(b.from || ""));
      const need = 120 + Math.max(1, list.length) * 58;
      if (y + need > PH - 150) { pages.push(c); ({ c, x } = newPage()); y = await drawHead(x, img, "ক্লাস রুটিন", cls + " (চলমান)"); }
      x.font = "bold 36px " + FONT; x.fillStyle = ACC(); x.fillText(DAYS[d], 80, y); y += 56;
      const rows = list.length ? list.map(p => ({ c: [(p.from ? tfmt(p.from) : "") + (p.to ? " – " + tfmt(p.to) : ""), p.subject, p.teacher || ""] })) : [{ c: ["—", "এই দিনে রুটিন নেই", ""] }];
      y = tableOf(x, y, [{ h: "সময়", w: 340 }, { h: "বিষয়", w: 440 }, { h: "শিক্ষক", w: 380 }], rows, { rh: 52 }) + 40;
    }
    pages.push(c); return pages;
  }
  async function docLedger(month, cls) {
    const list = sorted(db.students.filter(s => !cls || s.cls === cls)).map(s => ({ s, f: fee(s) }));
    const img = await loadImg(db.logo), pages = [];
    const sumPaid = list.reduce((a, x) => a + x.f.payments.reduce((b, p) => { return b + (p.date && p.date.slice(0, 7) === month ? +p.amount || 0 : 0); }, 0), 0);
    const sumDue = list.reduce((a, x) => a + x.f.due, 0);
    const rowsAll = list.map(x => ({ c: [x.s.name, x.s.cls + " · " + bn(x.s.roll), taka(x.f.monthly), taka(x.f.payments.reduce((b, p) => b + (p.date && p.date.slice(0, 7) === month ? +p.amount || 0 : 0), 0)), taka(x.f.due), x.f.due ? "বকেয়া" : "ঠিক আছে"], bad: !!x.f.due }));
    const PER = 22; let first = true;
    for (let i = 0; i < Math.max(1, rowsAll.length); i += PER) {
      const { c, x } = newPage(); let y = await drawHead(x, img, "হিসাব — " + mLabel(month), (cls || "সব ক্লাস") + " · শিক্ষার্থী " + bn(list.length));
      y += 30;
      y = tableOf(x, y, [{ h: "শিক্ষার্থী", w: 330 }, { h: "ক্লাস ও রোল", w: 230 }, { h: "মাসিক", w: 160, al: "right" }, { h: "এ মাসে জমা", w: 200, al: "right" }, { h: "মোট বকেয়া", w: 220, al: "right" }], rowsAll.slice(i, i + PER).map(r => ({ c: r.c.slice(0, 5), bad: r.bad })), { rh: 56 });
      if (first) {
        first = false; y += 40; x.font = "bold 34px " + FONT; x.fillStyle = "#10201f"; x.fillText("সারসংক্ষেপ", 80, y); y += 52;
        x.font = "30px " + FONT; x.fillText("এ মাসে মোট জমা: " + taka(sumPaid), 80, y); y += 46; x.fillText("মোট বকেয়া: " + taka(sumDue), 80, y);
      }
      drawFoot(x, "পৃষ্ঠা " + bn(pages.length + 1)); pages.push(c);
    }
    return pages;
  }
  const mark = m => { db.sent[m.key] = { t: Date.now(), sig: m.sig }; save(); };
  const msgByKey = k => inbox().find(m => m.key === k);
  Object.assign(acts, {
    role: el => { tmp.login = el.dataset.v; render(); },
    "inst-toggle": () => { tmp.openInst = !tmp.openInst; render(); },
    "admin-in": async () => {
      const code = val("icode"), email = val("iemail"), pass = val("ipass");
      if (!code || !email || !pass) return toast("প্রতিষ্ঠান কোড, ইমেইল ও পাসওয়ার্ড দিন");
      try {
        const m = await SMS_DB.loginAdmin(code, email, pass);
        if (m.role !== "admin") { await SMS_DB.logout(); return toast("এই অ্যাকাউন্ট অ্যাডমিন নয়"); }
        await enter(m, email.trim());
        if (!db.pin) setTimeout(() => toast("অফলাইনে খোলার জন্য সেটিংসে একটি PIN ঠিক করুন"), 400);
      } catch (e) { toast(e.message); }
    },
    "pin-open": () => {
      const adm = getAdm(); if (!adm || !db.pin) return;
      if (val("pin") !== db.pin) return toast("PIN ভুল");
      sess = { role: "admin", inst: adm.inst, code: adm.code }; setSess(sess); view = "home"; tmp = {}; render(true);
      if (navigator.onLine) SMS_DB.hasSession().then(ok => { if (ok) syncStart().then(k => { if (k) render(); }); else toast("সার্ভারে যুক্ত হতে একবার ইউজারনেম ও পাসওয়ার্ড দিয়ে অনলাইনে প্রবেশ করুন"); });
    },
    "adm-reset": () => { setAdm(null); render(); },
    "adm-forgot": () => { tmp.rec = true; tmp.recSent = false; tmp.recEmail = val("iemail"); render(); },
    "rec-back": () => { tmp.rec = false; tmp.recSent = false; render(); },
    "rec-send": async () => {
      const email = val("rEmail").trim();
      if (!email) return toast("ইমেইল দিন");
      try { await SMS_DB.sendRecovery(email); tmp.recEmail = email; tmp.recSent = true; render(); toast("কোড পাঠানো হয়েছে, ইমেইল দেখুন"); }
      catch (e) { toast(e.message); }
    },
    "rec-reset": async () => {
      const email = val("rEmail").trim(), code = val("rCode").trim(), pass = val("rPass");
      if (!code || !pass) return toast("কোড ও নতুন পাসওয়ার্ড দিন");
      if (pass.length < 6) return toast("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে");
      try {
        await SMS_DB.resetWithCode(email, code, pass);
        tmp.rec = false; tmp.recSent = false; tmp.recEmail = email; render();
        toast("পাসওয়ার্ড বদলানো হয়েছে, এখন প্রবেশ করুন");
      } catch (e) { toast(e.message); }
    },
    "inst-open": async () => {
      const name = val("iname"), code = val("icode"), email = val("iemail"), pass = val("ipass");
      if (!name || !code || !email || !pass) return toast("নাম, কোড, ইমেইল ও পাসওয়ার্ড দিন");
      if (pass.length < 6) return toast("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে");
      if (!/^[a-z0-9-]{3,30}$/.test(code.trim().toLowerCase())) return toast("কোডে শুধু ইংরেজি অক্ষর, সংখ্যা ও - থাকবে");
      try {
        const m = await SMS_DB.createAdminInstitution(code, name, email, pass);
        db.inst = name; save();
        await enter(m, email.trim());
      } catch (e) { toast(e.message); }
    },
    "srv-in": async () => {
      const code = val("icode"), user = val("iuser"), pass = val("ipass");
      if (!code || !user || !pass) return toast("প্রতিষ্ঠান কোড, ইউজারনেম ও পাসওয়ার্ড দিন");
      try { const m = await SMS_DB.login(code, user, pass); await enter(m, user); } catch (e) { toast(e.message); }
    },
    "srv-join": async () => {
      const code = val("icode"), user = val("iuser"), pass = val("ipass"), inv = val("iinv");
      if (!code || !user || !pass || !inv) return toast("সব ঘর পূরণ করুন, আমন্ত্রণ কোডসহ");
      if (pass.length < 6) return toast("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে");
      try { const m = await SMS_DB.join(code, user, pass, inv.trim().toUpperCase()); tmp.join = false; await enter(m, user); } catch (e) { toast(e.message); }
    },
    "srv-toggle": () => { tmp.join = !tmp.join; render(); },
    "inv-make": async el => {
      const r = el.dataset.r, who = r === "teacher" ? "শিক্ষক" : r === "parent" ? "অভিভাবক" : "শিক্ষার্থী";
      try { const code = await SMS_DB.makeInvite(sess.inst, r, el.dataset.id); tmp.invite = { code, label: who + "-এর লগইন আমন্ত্রণ" }; render(true); } catch (e) { toast(e.message); }
    },
    "inv-share": () => shareText(`${db.inst}\nপ্রতিষ্ঠান কোড: ${sess.code}\nআমন্ত্রণ কোড: ${tmp.invite.code}\n\nশিক্ষাসেতু অ্যাপে "আমন্ত্রণ কোড দিয়ে প্রথমবার যোগ দিন" বেছে প্রতিষ্ঠান কোড, ইউজারনেম, পাসওয়ার্ড ও আমন্ত্রণ কোড দিন।`),
    "inv-close": () => { tmp.invite = null; render(); },
    logout: () => { stopScan(); syncOn = false; clearTimeout(syncTimer); SMS_DB && SMS_DB.logout(); sess = null; setSess(null); stack = []; tmp = {}; view = "home"; render(true); },
    tab: el => switchTab(el.dataset.v),
    back: () => closeSub(),
    "q-add": () => { if (!sess || sess.role !== "admin") return; const c = tmp.cls; tmp = { cls: c }; openSub({ n: "form" }); },
    "q-att": () => switchTab("att"),
    "q-fee": () => switchTab("fee"),
    "q-scan": () => openSub({ n: "scan" }),
    inbox: () => { const top = stack[stack.length - 1]; if (top && top.n === "inbox") return; tmp = {}; openSub({ n: "inbox" }); },
    "f-cls": el => { tmp.cls = el.dataset.v; render(); },
    "f-fcls": el => { tmp.fcls = el.dataset.v; render(); },
    "a-cls": el => { tmp.cls = el.dataset.v; render(); },
    "open-profile": el => openSub({ n: "profile", id: el.dataset.id }),
    "edit-s": el => { tmp.form = null; openSub({ n: "form", id: el.dataset.id }); },
    "ph-rm": () => { captureForm(); tmp.form.photo = null; render(); },
    "save-s": el => {
      captureForm(); const d = tmp.form || {};
      const name = d.name, roll = d.roll, cls = d.cls;
      if (!name || !roll) return toast("নাম ও রোল দিন");
      if (db.students.some(s => s.id !== el.dataset.id && s.cls === cls && String(s.roll) === String(roll))) return toast("এই ক্লাসে এই রোল আগে থেকেই আছে");
      const dd = +d.dueDay; if (d.dueDay && !(dd >= 1 && dd <= 28)) return toast("তারিখ ১ থেকে ২৮-এর মধ্যে দিন");
      const data = { name, roll, cls, guardian: d.guardian, phone: d.phone, address: d.address, blood: d.blood, admitted: d.admitted || today(), monthly: +d.monthly || null, dueDay: d.dueDay ? dd : null, feeStart: okYm(d.feeStart) ? d.feeStart : null, photo: d.photo || null };
      if (el.dataset.id) Object.assign(S(el.dataset.id), data); else db.students.push(Object.assign({ id: uid(), code: code4(), sid: nextSid() }, data));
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
    pay: el => { if (el.dataset.nopay) return; tmp = { cls: tmp.cls }; openSub({ n: "pay", id: el.dataset.id, m: el.dataset.m }); },
    pm: el => { const m = el.dataset.m, a = tmp.pm || []; tmp.pnote = val("pNote"); tmp.pm = a.includes(m) ? a.filter(x => x !== m) : a.concat(m); tmp.pamtUser = false; render(); },
    "pay-ok": el => {
      const type = tmp.ptype || "মাসিক বেতন", other = type !== "মাসিক বেতন", amt = +val("pAmt");
      if (!(amt > 0)) return toast("সঠিক টাকার পরিমাণ দিন");
      if (!other && !(tmp.pm && tmp.pm.length)) return toast("কোন মাসের বেতন তা বেছে নিন");
      const id = el.dataset.id, f = db.fees[id] || (db.fees[id] = { payments: [] });
      const p = { date: today(), amount: amt, type, note: val("pNote"), months: other ? [] : tmp.pm.slice().sort() }; if (other) p.other = true;
      f.payments.push(p); save(); toast("জমা নেওয়া হয়েছে"); tmp = {}; replaceSub({ n: "receipt", id, i: f.payments.length - 1 });
    },
    receipt: el => openSub({ n: "receipt", id: el.dataset.id, i: +el.dataset.i }),
    "share-receipt": el => { const s = S(el.dataset.id); doShare(receiptText(s, db.fees[s.id].payments[+el.dataset.i]), "ফি রসিদ"); },
    "m-exam": () => openSub({ n: "exams" }), "m-notice": () => openSub({ n: "notices" }), "m-special": () => openSub({ n: "special" }), "m-set": () => openSub({ n: "settings" }), "m-back": () => openSub({ n: "backup" }), "m-ledger": () => { tmp = {}; openSub({ n: "ledger" }); },
    "m-routine": () => { tmp = {}; openSub({ n: "routine" }); }, "m-board": () => { tmp = {}; openSub({ n: "board" }); }, "m-contacts": () => { tmp = {}; openSub({ n: "contacts" }); }, "m-cards": () => { tmp = {}; openSub({ n: "cards" }); }, "m-vnotices": () => openSub({ n: "vnotices" }),
    "ex-new": () => openSub({ n: "exam-new" }),
    "ex-save": () => {
      const name = val("xName"), subs = val("xSub").split(",").map(x => x.trim()).filter(Boolean);
      if (!name || !subs.length) return toast("নাম ও বিষয় দিন");
      const e = { id: uid(), name, cls: val("xCls"), subjects: subs, pass: +val("xPass") || 33, marks: {} };
      db.exams.push(e); save(); replaceSub({ n: "exam", id: e.id });
    },
    "open-exam": el => openSub({ n: "exam", id: el.dataset.id }),
    "ex-del": el => { if (!confirm("এই পরীক্ষার সব নম্বর মুছে যাবে। নিশ্চিত?")) return; db.exams = db.exams.filter(e => e.id !== el.dataset.id); save(); closeSub(); },
    "n-save": el => {
      const t = val("nT"); if (!t) return toast("শিরোনাম দিন");
      const n = { id: uid(), date: today(), title: t, body: val("nB") };
      if (el.dataset.kind === "sp") { n.cls = val("nC"); db.special.push(n); } else db.notices.push(n);
      save(); toast("প্রকাশ হয়েছে"); render();
    },
    "n-del": el => { if (!confirm("মুছবেন?")) return; const k = el.dataset.kind === "sp" ? "special" : "notices"; db[k] = db[k].filter(n => n.id !== el.dataset.id); save(); render(); },
    "n-share": el => { const k = el.dataset.kind === "sp" ? "special" : "notices", n = db[k].find(x => x.id === el.dataset.id); doShare(`${db.inst}\n\n${k === "special" ? "[বিশেষ বিজ্ঞপ্তি] " : ""}${n.title}\n${n.body}\n(${fdate(n.date)})`, n.title); },
    "set-save": () => {
      const cls = val("iCls").split(",").map(x => x.trim()).filter(Boolean), fe = +val("iFee"), dd = +val("iDue");
      if (!val("iName") || !cls.length) return toast("নাম ও কমপক্ষে একটি ক্লাস দিন");
      if (val("iDue") && !(dd >= 1 && dd <= 28)) return toast("তারিখ ১ থেকে ২৮-এর মধ্যে দিন");
      db.inst = val("iName"); db.classes = cls; if (fe > 0) db.monthlyDefault = fe; if (dd) db.dueDayDefault = dd; save(); toast("সংরক্ষিত হয়েছে"); render();
    },
    "cls-reset": () => { if (!confirm("ক্লাসের তালিকা প্লে থেকে অনার্স পর্যন্ত ডিফল্টে ফিরবে। নিশ্চিত?")) return; db.classes = DEF_CLASSES.slice(); save(); toast("ক্লাসের তালিকা বদলেছে"); render(); },
    "lg-rm": () => { db.logo = null; db.accent = null; save(); applyTheme(); render(); },
    "accent-reset": () => { db.accent = null; save(); applyTheme(); render(); },
    "accent-set": el => { db.accent = el.value; save(); applyTheme(); render(); },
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
    },
    /* inbox */
    "i-cat": el => { tmp.icat = el.dataset.v; tmp.ilim = 60; render(); },
    "i-st": el => { tmp.ist = el.dataset.v; tmp.ilim = 60; render(); },
    "i-show": el => { tmp.ishow = el.dataset.v; tmp.ilim = 60; render(); },
    "i-more": () => { tmp.ilim = (tmp.ilim || 60) + 60; render(); },
    "m-sent": el => { const m = msgByKey(el.dataset.key); if (m) { mark(m); setTimeout(render, 500); } },
    "m-share": el => { const m = msgByKey(el.dataset.key); if (!m) return; doShare(m.text, m.label); mark(m); setTimeout(render, 500); },
    "m-undo": el => { delete db.sent[el.dataset.key]; save(); render(); },
    /* contacts */
    "c-add": el => { tmp.cf = { k: el.dataset.k }; render(); window.scrollTo(0, 0); },
    "c-edit": el => { tmp.cf = { k: el.dataset.k, id: el.dataset.id }; render(); window.scrollTo(0, 0); },
    "c-cancel": () => { tmp.cf = null; render(); },
    "upd-go": async () => { const P = window.Capacitor && window.Capacitor.Plugins; try { if (P && P.Browser) await P.Browser.open({ url: updState.url }); else window.open(updState.url, "_blank"); } catch (e) { window.open(updState.url, "_blank"); } },
    "upd-hide": () => { updState.hide = true; render(); },
    "m-appshare": () => shareText(`${db.inst} · শিক্ষাসেতু অ্যাপের নতুন সংস্করণ\n\nডাউনলোড করুন:\nhttps://github.com/sbd-r/student-management-app/releases/download/latest/student-release.apk\n\nডাউনলোড করে আগের অ্যাপের উপরেই ইনস্টল করুন। আপনার তথ্য থাকবে।`),
    "m-tsal": () => { tmp = {}; openSub({ n: "tsal" }); },
    "m-tatt": () => { tmp = {}; openSub({ n: "tatt" }); },
    "t-pay": el => {
      const m = tmp.tsm || nowYm(), i = db.tpay.findIndex(x => x.tp === el.dataset.id && x.month === m), t = db.teachers.find(x => x.id === el.dataset.id);
      if (i >= 0) { if (!confirm("এই মাসের বেতন পরিশোধ বাতিল করবেন?")) return; db.tpay.splice(i, 1); }
      else db.tpay.push({ id: uid(), tp: el.dataset.id, month: m, amount: (t && +t.salary) || 0, date: today() });
      save(); render();
    },
    "t-self": () => { const d = today(); db.tatt[d] = db.tatt[d] || {}; db.tatt[d][sess.id] = "P"; save(); toast("হাজিরা দেওয়া হয়েছে"); render(); },
    "c-save": () => {
      const cf = tmp.cf, name = val("cName"); if (!name) return toast("নাম দিন");
      const d = { name, phone: val("cPhone") }; d[cf.k === "teachers" ? "subject" : "role"] = val("cRole");
      if (cf.k === "teachers") { const old = (cf.id && db.teachers.find(x => x.id === cf.id)) || {}; Object.assign(d, { code: old.code || code4(), tid: old.tid || nextTid(), salary: +val("cSal") || null, joined: val("cJoin") || null, blood: val("cBlood"), address: val("cAddr") }); }
      if (cf.id) Object.assign(db[cf.k].find(x => x.id === cf.id), d); else db[cf.k].push(Object.assign({ id: uid() }, d));
      save(); tmp.cf = null; toast("সংরক্ষিত হয়েছে"); render();
    },
    "c-del": () => { const cf = tmp.cf; if (!confirm("তালিকা থেকে মুছবেন?")) return; db[cf.k] = db[cf.k].filter(x => x.id !== cf.id); save(); tmp.cf = null; render(); },
    /* routine */
    "rt-cls": el => { tmp.rcls = el.dataset.v; render(); },
    "rt-day": el => { tmp.rday = +el.dataset.v; render(); },
    "rt-add": () => {
      const sub = val("rSub"); if (!sub) return toast("বিষয় লিখুন");
      const cls = tmp.rcls, day = tmp.rday; db.routine[cls] = db.routine[cls] || {}; db.routine[cls][day] = db.routine[cls][day] || [];
      db.routine[cls][day].push({ id: uid(), from: val("rFrom"), to: val("rTo"), subject: sub, teacher: val("rTea") }); save(); toast("যোগ হয়েছে"); render();
    },
    "rt-del": el => { const l = (db.routine[tmp.rcls] || {})[tmp.rday] || []; db.routine[tmp.rcls][tmp.rday] = l.filter(p => p.id !== el.dataset.id); save(); render(); },
    /* board */
    "b-cls": el => { tmp.bcls = el.dataset.v; render(); },
    "b-add": () => {
      const sub = val("bSub"); if (!sub) return toast("বিষয় লিখুন");
      const k = tmp.bdate + "|" + tmp.bcls; db.board[k] = db.board[k] || [];
      db.board[k].push({ id: uid(), subject: sub, done: val("bDone"), hw: val("bHw") }); save(); toast("যোগ হয়েছে"); render();
    },
    "b-del": el => { const k = tmp.bdate + "|" + tmp.bcls; db.board[k] = (db.board[k] || []).filter(e => e.id !== el.dataset.id); save(); render(); },
    "b-share": () => doShare(boardText(tmp.bcls, tmp.bdate), "ক্লাস ও পড়া"),
    /* id cards and scanner */
    "cd-cls": el => { tmp.ccls = el.dataset.v; render(); },
    idcard: el => openSub({ n: "idcard", id: el.dataset.id, k: el.dataset.k }),
    "cd-kind": el => { tmp.ckind = el.dataset.v; render(); },
    "card-img": async el => {
      const s = el.dataset.k === "t" ? db.teachers.find(x => x.id === el.dataset.id) : S(el.dataset.id); const c = await cardCanvas(s, el.dataset.k);
      c.toBlob(b => {
        const file = b ? new File([b], "id-card.png", { type: "image/png" }) : null;
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: s.name }).catch(() => {}); return; }
        tmp.cardImg = c.toDataURL("image/png"); render();
      }, "image/png");
    },
    "t-ex": el => { tmp.tex = el.dataset.id; render(true); },
    "t-late": el => { const key = (tmp.tdate || today()) + "|" + (tmp.tcls || firstCls()); db.attendance[key] = db.attendance[key] || {}; const c = db.attendance[key][el.dataset.id]; db.attendance[key][el.dataset.id] = c === "L" ? "P" : "L"; save(); render(); },
    "pdf-receipt": async el => { const s = S(el.dataset.id), p = db.fees[s.id].payments[+el.dataset.i]; toast("ফাইল তৈরি হচ্ছে…"); const pages = await docReceipt(s, p); await shareFile(safeName("রসিদ-" + s.name) + ".pdf", pdfOf(pages), "application/pdf", receiptText(s, p), "ফি রসিদ"); },
    "jpg-receipt": async el => { const s = S(el.dataset.id), p = db.fees[s.id].payments[+el.dataset.i]; toast("ছবি তৈরি হচ্ছে…"); const pages = await docReceipt(s, p); await shareFile(safeName("রসিদ-" + s.name) + ".jpg", toJpgB64(pages[0]), "image/jpeg", receiptText(s, p), "ফি রসিদ"); },
    "pdf-result": async el => { const ex = db.exams.find(e => e.id === el.dataset.ex), s = S(el.dataset.id); if (!ex || !s) return; toast("ফলাফল তৈরি হচ্ছে…"); const pages = await docResult(ex, s); await shareFile(safeName("ফলাফল-" + s.name + "-" + ex.name) + ".pdf", pdfOf(pages), "application/pdf", msgRes(ex, s, res(ex, s)), "ফলাফল"); },
    "pdf-routine": async el => { const cls = el.dataset.id; toast("রুটিন তৈরি হচ্ছে…"); const pages = await docRoutine(cls); await shareFile(safeName("রুটিন-" + cls) + ".pdf", pdfOf(pages), "application/pdf", db.inst + " · " + cls + " ক্লাস রুটিন", "ক্লাস রুটিন"); },
    "pdf-ledger": async () => { const m = tmp.lmon || nowYm(), c = tmp.lcls || ""; toast("হিসাব তৈরি হচ্ছে…"); const pages = await docLedger(m, c); await shareFile(safeName("হিসাব-" + m + (c ? "-" + c : "")) + ".pdf", pdfOf(pages), "application/pdf", db.inst + " · " + mLabel(m) + " হিসাব", "হিসাব"); },
    "sc-mode": el => { tmp.late = el.dataset.v === "L"; const p = $("scP"), l = $("scL"); if (p) p.classList.toggle("on", !tmp.late); if (l) l.classList.toggle("on", tmp.late); },
    "sc-manual": () => {
      const cls = $("mCls") && $("mCls").value, roll = val("mRoll"); if (!roll) return toast("রোল লিখুন");
      const s = db.students.find(x => x.cls === cls && String(x.roll) === String(+roll || roll));
      if (!s) return toast("এই ক্লাসে এই রোলের কেউ নেই");
      const st = tmp.late ? "L" : "P"; scanHit(s, st, markToday(s, st)); const r = $("mRoll"); if (r) r.value = "";
    }
  });
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-act]"); if (!t || !acts[t.dataset.act]) return;
    acts[t.dataset.act](t, e);
  });
  document.addEventListener("change", e => {
    const t = e.target;
    if (t.id === "aD") { tmp.date = t.value || today(); render(); return; }
    if (t.id === "bD") { tmp.bdate = t.value || today(); render(); return; }
    if (t.id === "accIn") { db.accent = t.value; save(); applyTheme(); render(); return; }
    if (t.id === "ttD") { tmp.ttd = t.value || today(); render(); return; }
    if (t.id === "tsM") { tmp.tsm = t.value || nowYm(); render(); return; }
    if (t.dataset && t.dataset.chg === "ttick") { const d = tmp.ttd || today(); db.tatt[d] = db.tatt[d] || {}; db.tatt[d][t.dataset.id] = t.checked ? "P" : "A"; save(); render(); return; }
    if (t.id === "tD") { tmp.tdate = t.value || today(); render(); return; }
    if (t.id === "tC") { tmp.tcls = t.value; render(); return; }
    if (t.id === "lM") { tmp.lmon = t.value || nowYm(); render(); return; }
    if (t.id === "lC") { tmp.lcls = t.value; render(); return; }
    if (t.dataset && t.dataset.chg === "tick") {
      const key = (tmp.tdate || today()) + "|" + (tmp.tcls || firstCls()); db.attendance[key] = db.attendance[key] || {};
      db.attendance[key][t.dataset.id] = t.checked ? "P" : "A"; save(); render(); return;
    }
    if (t.dataset && t.dataset.chg === "remark") {
      const ex = db.exams.find(x => x.id === t.dataset.ex); if (!ex) return;
      ex.marks[t.dataset.s] = ex.marks[t.dataset.s] || {}; ex.marks[t.dataset.s].remark = t.value.trim(); save(); toast("মন্তব্য সংরক্ষিত"); return;
    }
    const c = t.dataset && t.dataset.chg; if (!c) return;
    if (c === "ptype") { tmp.pnote = val("pNote"); tmp.ptype = t.value; tmp.pamtUser = false; render(); }
    else if (c === "pamt") { tmp.pamt = val("pAmt"); tmp.pamtUser = true; }
    else if (c === "mark") {
      const ex = db.exams.find(x => x.id === t.dataset.ex); if (!ex) return;
      const v = t.value.trim() === "" ? null : +en(t.value.trim());
      if (v != null && (isNaN(v) || v < 0 || v > 100)) { toast("০ থেকে ১০০-এর মধ্যে নম্বর দিন"); render(); return; }
      ex.marks[t.dataset.s] = ex.marks[t.dataset.s] || {}; ex.marks[t.dataset.s][t.dataset.sub] = v; save(); render();
    }
  });

  applyTheme();
  render(true);
  setTimeout(checkUpdate, 1500);
  setInterval(syncNow, 30000);
  window.addEventListener("online", syncNow);
})();
