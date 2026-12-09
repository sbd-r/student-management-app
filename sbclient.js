/* সার্ভার সংযোগ: লগইন, প্রতিষ্ঠান, আমন্ত্রণ ও তথ্য।
   শুধু publishable কী ব্যবহার হয়; নিরাপত্তা আসে supabase/schema.sql-এর RLS নিয়ম থেকে। */
(function () {
  const SB_URL = "https://uxzidpehcwwousolgnhl.supabase.co";
  const SB_KEY = "sb_publishable_9bIXLSAmlE4X7fx5OQotnA_LvwV__kH";
  let client = null;

  const available = () => !!(window.supabase && window.supabase.createClient);
  function cli() {
    if (!available()) throw new Error("সার্ভার লাইব্রেরি লোড হয়নি। ইন্টারনেট সংযোগ দেখুন।");
    if (!client) client = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
    return client;
  }
  // ইউজারনেম ও প্রতিষ্ঠান কোড থেকে ভেতরের ইমেইল বানানো হয়; ব্যবহারকারী এটি দেখবে না
  const emailOf = (user, code) => `${String(user).trim().toLowerCase()}@${String(code).trim().toLowerCase()}.sms`;
  function friendly(m) {
    m = String(m || "");
    if (/Invalid login/i.test(m)) return "ইউজারনেম, প্রতিষ্ঠান কোড বা পাসওয়ার্ড সঠিক নয়";
    if (/already registered|already been registered/i.test(m)) return "এই ইউজারনেম এই প্রতিষ্ঠানে আগে থেকেই আছে";
    if (/duplicate key|unique/i.test(m)) return "এই প্রতিষ্ঠান কোড আগে থেকেই আছে";
    if (/Failed to fetch|NetworkError|network/i.test(m)) return "ইন্টারনেট সংযোগ নেই";
    return m || "কিছু একটা ভুল হয়েছে";
  }
  const fail = e => { throw new Error(friendly(e && e.message)); };
  async function signIn(code, user, pass) {
    const r = await cli().auth.signInWithPassword({ email: emailOf(user, code), password: pass });
    if (r.error) fail(r.error);
  }
  async function membership(code) {
    const r = await cli().from("members")
      .select("institution_id, role, ref_id, institutions!inner(code, name)")
      .eq("institutions.code", String(code).trim().toLowerCase()).maybeSingle();
    if (r.error) fail(r.error);
    if (!r.data) { await cli().auth.signOut(); throw new Error("এই অ্যাকাউন্ট এই প্রতিষ্ঠানের সদস্য নয়"); }
    return { instId: r.data.institution_id, role: r.data.role, refId: r.data.ref_id, name: r.data.institutions.name, code: r.data.institutions.code };
  }

  window.SMS_DB = {
    available,

    // প্রতিষ্ঠান খোলা: যিনি খুলবেন তিনিই অ্যাডমিন
    async createInstitution(code, name, user, pass) {
      const su = await cli().auth.signUp({ email: emailOf(user, code), password: pass });
      if (su.error && !/already/i.test(su.error.message)) fail(su.error);
      if (!(su.data && su.data.session)) await signIn(code, user, pass);
      const r = await cli().rpc("create_institution", { p_code: code, p_name: name });
      if (r.error) fail(r.error);
      return membership(code);
    },

    // লগইন: প্রতিষ্ঠান কোড + ইউজারনেম + পাসওয়ার্ড
    async login(code, user, pass) {
      await signIn(code, user, pass);
      return membership(code);
    },

    // আমন্ত্রণ কোড দিয়ে শিক্ষক/শিক্ষার্থী/অভিভাবকের নতুন অ্যাকাউন্ট ও যোগদান
    async join(code, user, pass, invite) {
      const su = await cli().auth.signUp({ email: emailOf(user, code), password: pass });
      if (su.error && !/already/i.test(su.error.message)) fail(su.error);
      if (!(su.data && su.data.session)) await signIn(code, user, pass);
      const r = await cli().rpc("redeem_invite", { p_invite: invite, p_inst_code: code });
      if (r.error) fail(r.error);
      return membership(code);
    },

    // অ্যাডমিন আমন্ত্রণ কোড বানায়
    async makeInvite(instId, role, refId) {
      if (!(await window.SMS_DB.hasSession())) throw new Error("সার্ভারের সেশন নেই। ইউজারনেম ও পাসওয়ার্ড দিয়ে অনলাইনে আবার প্রবেশ করুন");
      const r = await cli().rpc("make_invite", { p_inst: instId, p_role: role, p_ref: refId || null });
      if (r.error) fail(r.error);
      return r.data;
    },

    // তথ্য পড়া ও লেখা (প্রতিটি রেকর্ড আলাদা সারি)
    async pull(instId) {
      const r = await cli().from("records").select("kind, id, cls, student_id, body").eq("institution_id", instId);
      if (r.error) fail(r.error);
      return r.data;
    },
    async push(instId, rows) {
      if (!rows.length) return;
      const now = new Date().toISOString();
      const r = await cli().from("records").upsert(rows.map(x => Object.assign({ institution_id: instId, updated_at: now }, x)), { onConflict: "institution_id,kind,id" });
      if (r.error) fail(r.error);
    },
    async remove(instId, kind, id) {
      const r = await cli().from("records").delete().eq("institution_id", instId).eq("kind", kind).eq("id", id);
      if (r.error) fail(r.error);
    },

    // অ্যাডমিন: ইমেইল + পাসওয়ার্ড, আর রিকভারি কোড সেই ইমেইলেই যায়
    async loginAdmin(code, email, pass) {
      const r = await cli().auth.signInWithPassword({ email: String(email).trim(), password: pass });
      if (r.error) fail(r.error);
      return membership(code);
    },
    async createAdminInstitution(code, name, email, pass) {
      const e = String(email).trim();
      const su = await cli().auth.signUp({ email: e, password: pass });
      if (su.error && !/already/i.test(su.error.message)) fail(su.error);
      if (!(su.data && su.data.session)) { const r = await cli().auth.signInWithPassword({ email: e, password: pass }); if (r.error) fail(r.error); }
      const x = await cli().rpc("create_institution", { p_code: code, p_name: name });
      if (x.error) fail(x.error);
      return membership(code);
    },
    async sendRecovery(email) {
      const r = await cli().auth.signInWithOtp({ email: String(email).trim(), options: { shouldCreateUser: false } });
      if (r.error) fail(r.error);
    },
    async resetWithCode(email, token, pass) {
      const v = await cli().auth.verifyOtp({ email: String(email).trim(), token: String(token).trim(), type: "email" });
      if (v.error) fail(v.error);
      const u = await cli().auth.updateUser({ password: pass });
      if (u.error) fail(u.error);
      await cli().auth.signOut();
    },
    async hasSession() { if (!available()) return false; const r = await cli().auth.getSession(); return !!(r.data && r.data.session); },
    async logout() { if (available()) await cli().auth.signOut(); }
  };
})();
