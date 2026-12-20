/* BERKAS HASIL SALINAN dari frontend/js/logika-aksi.js — jangan diedit langsung di sini. */
/* =====================================================================
 * APM Estimator — LOGIKA AKSI (murni). Registry CC.A[aksi].
 * Hanya memakai CC.env (adaptor). Isi berkas SAMA di:
 *   - Google Apps Script (Logika_Aksi.gs) → adaptor Sheets di Kode.gs
 *   - Mode pratinjau lokal browser (mock.js) → adaptor localStorage
 *   - Uji Node (test/)
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};

(function (CC) {
  'use strict';

  /* ---------------- Skema tabel (sumber kebenaran setup & migrasi) ---------------- */
  CC.SKEMA = {
    SETTINGS: ['id', 'key', 'value', 'scope', 'keterangan'],
    USERS: ['id', 'email', 'nama', 'usaha', 'wa', 'role', 'status', 'plan', 'pass_hash', 'salt', 'is_demo', 'demo_expires',
      'quota_quotes', 'quota_exports', 'quota_ai', 'ai_count', 'ai_date', 'exp_count', 'exp_month', 'visual_mode',
      'gagal_login', 'kunci_sampai', 'kunci_sesi_sejak', 'email_verified', 'created_at', 'last_seen'],
    MODULES: ['id', 'code', 'category', 'category_label', 'name', 'short_desc', 'days_default', 'price_min', 'price_max', 'price_default',
      'is_qty_allowed', 'allowed_stacks', 'requires_codes', 'conflicts_codes', 'ad_badge_label', 'sort_order', 'is_active'],
    TIERS: ['id', 'platform_slug', 'platform_name', 'tier_level', 'tier_label', 'price_range_lbl', 'duration_lbl', 'scope_summary', 'edu_note'],
    PRESETS: ['id', 'slug', 'title', 'category', 'target_audience', 'platform_slug', 'tier_level', 'commercial_model', 'default_modules',
      'extra_buffer_pct', 'headline_hook', 'pain_points', 'before_after', 'app_goals', 'usage_steps', 'mockup_template', 'accent_color',
      'cover', 'sim_count', 'is_featured', 'is_active', 'sort_order'],
    QUOTES: ['id', 'code', 'created_by', 'client_user_id', 'is_demo', 'preset_slug', 'project_title', 'client_name', 'business_name', 'client_wa',
      'client_email', 'platform', 'tier', 'model', 'input', 'result', 'normal_total', 'deal_total', 'total_days', 'internal_cost', 'eff_daily',
      'margin_level', 'override_reason', 'status', 'is_locked', 'notes_internal', 'utm', 'view_count', 'last_viewed', 'approved_at',
      'expires_at', 'created_at', 'ad_snapshot'],
    ADS: ['id', 'owner_id', 'preset_slug', 'quote_code', 'ratio', 'duration', 'theme', 'payload', 'created_at'],
    NOTIF: ['id', 'user_id', 'kind', 'title', 'body', 'link', 'is_read', 'created_at'],
    SAVED: ['id', 'user_id', 'item_type', 'item_ref', 'aktif', 'created_at'],
    TEMPLATES: ['id', 'purpose', 'title', 'body', 'is_active'],
    AUDIT: ['id', 'actor', 'action', 'target', 'detail', 'created_at'],
    ANTRIAN: ['id', 'kanal', 'tujuan', 'nama', 'subjek', 'pesan', 'event', 'ref', 'status', 'percobaan', 'respon', 'dibuat', 'dikirim'],
    TAGIHAN: ['id', 'quote_code', 'user_id', 'kode', 'nama', 'termin_ke', 'jumlah', 'status', 'terbit', 'jatuh_tempo', 'lunas_at',
      'grup', 'reminder', 'keterangan'],
    PEMBAYARAN: ['id', 'tagihan_id', 'user_id', 'jumlah', 'metode', 'no_ref', 'bukti_id', 'status', 'tanggal', 'verified_by', 'verified_at',
      'catatan', 'grup', 'no_kwitansi']
  };
  CC.KOLOM_TEKS = { USERS: ['wa'], QUOTES: ['client_wa'], SETTINGS: ['value'], ANTRIAN: ['tujuan'] };   // format @ agar 0 di depan aman

  var KLIEN = ['member', 'demo', 'owner', 'demo_owner'], OWNER_LIHAT = ['owner', 'demo_owner'], OWNER = ['owner'];

  /* ---------------- Utilitas ---------------- */
  function E() { return CC.env; }
  function db() { return CC.env.db; }
  function galat(code, message, fields) { var e = new Error(message); e.code = code; e.fields = fields; return e; }
  function num(v, d) { var n = Number(v); return isFinite(n) && v !== '' && v !== null ? n : (d || 0); }
  function bool(v) { return v === true || v === 1 || String(v).toLowerCase() === 'true' || String(v) === '1'; }
  function nowIso() { return E().now().toISOString(); }
  function tgl(d) { return new Date(d); }
  function json(v, d) { if (v && typeof v === 'object') return v; try { return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function teks(v, max) { v = String(v === undefined || v === null ? '' : v).trim(); return max ? v.slice(0, max) : v; }
  function emailValid(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || '')); }
  function hp08(v) { var s = String(v || '').replace(/[^\d]/g, ''); if (s.indexOf('62') === 0) s = '0' + s.slice(2); else if (s.indexOf('8') === 0) s = '0' + s; return s; }
  function hp62(v) { var s = hp08(v); return s ? '62' + s.slice(1) : ''; }
  function hpValid(v) { return /^08\d{7,12}$/.test(hp08(v)); }
  function pad(n, w) { var s = String(n); while (s.length < w) s = '0' + s; return s; }
  function tambahHari(d, n) { var x = new Date(d.getTime()); x.setTime(x.getTime() + n * 86400000); return x; }
  function samar(v) { v = String(v || ''); return !v ? '' : v.length <= 8 ? '••••••' : v.slice(0, 4) + '••••••' + v.slice(-3); }
  CC.util = { num: num, bool: bool, hp08: hp08, hp62: hp62, json: json, galat: galat, samar: samar };

  function settings() {
    var o = {}; db().all('SETTINGS').forEach(function (r) { o[r.key] = r.value; }); return o;
  }
  function settingsPublik() {
    var o = {}; db().all('SETTINGS').forEach(function (r) { if (r.scope === 'public') o[r.key] = r.value; }); return o;
  }
  function katalog() { var o = {}; db().all('MODULES').forEach(function (m) { o[m.code] = m; }); return o; }
  function presetParsed(p) {
    var o = {}; Object.keys(p).forEach(function (k) { o[k] = p[k]; });
    ['default_modules', 'pain_points', 'before_after', 'app_goals', 'usage_steps'].forEach(function (k) { o[k] = json(p[k], []); });
    o.is_featured = bool(p.is_featured); o.tier_level = num(p.tier_level, 1); o.extra_buffer_pct = num(p.extra_buffer_pct); o.sim_count = num(p.sim_count);
    return o;
  }
  function userPublik(u) {
    if (!u) return null;
    return { id: u.id, email: u.email, nama: u.nama, usaha: u.usaha, wa: hp08(u.wa) || '', role: u.role, status: u.status, plan: u.plan,
      is_demo: bool(u.is_demo), demo_expires: u.demo_expires || '', visual_mode: u.visual_mode || 'auto', created_at: u.created_at };
  }
  function audit(ctx, action, target, detail) {
    db().insert('AUDIT', [{ id: E().uuid(), actor: ctx.u ? (ctx.u.email || ctx.u.id) : 'sistem', action: action, target: target || '',
      detail: JSON.stringify(detail || {}).slice(0, 1500), created_at: nowIso() }]);
  }
  function notifApp(userId, kind, title, body, link) {
    if (!userId) return;
    db().insert('NOTIF', [{ id: E().uuid(), user_id: userId, kind: kind, title: title, body: body || '', link: link || '', is_read: false, created_at: nowIso() }]);
  }
  function notifOwnerApp(kind, title, body, link) {
    db().all('USERS').forEach(function (u) { if (u.role === 'owner' && u.status === 'aktif') notifApp(u.id, kind, title, body, link); });
  }
  function isi(t, v) { return String(t || '').replace(/\{(\w+)\}/g, function (m, k) { return v[k] !== undefined && v[k] !== null ? v[k] : ''; }); }
  function appUrl(hash) { var b = String(E().prop('APP_URL') || '').replace(/\/+$/, ''); return (b ? b + '/' : '') + '#/' + (hash || ''); }

  /* Antrean notifikasi (non-blocking): hanya menulis baris ANTRIAN; dikirim oleh pemicu / notif.kuras */
  function antre(event, penerima, vars) {
    var s = settings(), tpl = db().get('TEMPLATES', event);
    if (!tpl || !bool(tpl.is_active)) return 0;
    var v = Object.assign({ brand: s.brand_name || 'APM Digital' }, vars || {}), pesan = isi(tpl.body, v), n = 0, rows = [];
    if (bool(s.notif_wa_on) && penerima.hp && hpValid(penerima.hp)) rows.push({ kanal: 'WA', tujuan: hp62(penerima.hp) });
    if ((bool(s.notif_email_on) || event === 'RESET_SANDI') && emailValid(penerima.email)) rows.push({ kanal: 'EMAIL', tujuan: String(penerima.email).trim() });
    rows.forEach(function (r) {
      db().insert('ANTRIAN', [{ id: E().uuid(), kanal: r.kanal, tujuan: r.tujuan, nama: penerima.nama || '', subjek: tpl.title + ' — ' + (v.brand),
        pesan: pesan, event: event, ref: v.kode || v.ref || '', status: 'Antri', percobaan: 0, respon: '', dibuat: nowIso(), dikirim: '' }]);
      n++;
    });
    if (n && E().nq) E().nq(n);
    return n;
  }
  function antreOwner(event, vars) { var s = settings(); return antre(event, { nama: 'Owner', hp: s.admin_wa, email: s.admin_email }, vars); }
  CC.antre = antre;

  /* ---------------- Token sesi HMAC stateless ---------------- */
  var SESI_JAM = 72;
  function b64url(s) { return E().b64url(s); }
  function tandaTangan(p) { var body = b64url(JSON.stringify(p)); return body + '.' + E().hmac(body, 'SESSION_SECRET'); }
  function bacaToken(t) {
    var parts = String(t || '').split('.');
    if (parts.length !== 2 || E().hmac(parts[0], 'SESSION_SECRET') !== parts[1]) return null;
    var p = json(E().unb64url(parts[0]), null);
    if (!p || !p.x || p.x < E().now().getTime()) return null;
    return p;
  }
  function terbitkanToken(u) {
    var now = E().now().getTime(), x = now + SESI_JAM * 3600e3;
    if (bool(u.is_demo) && u.demo_expires) x = Math.min(x, tgl(u.demo_expires).getTime());
    return tandaTangan({ u: u.id, r: u.role, i: now, x: x });
  }
  CC.verifikasiToken = function (token, sesi) {
    var p = bacaToken(token); if (!p) return null;
    var u = db().get('USERS', p.u);
    if (!u || u.status !== 'aktif') return null;
    if (bool(u.is_demo) && u.demo_expires && tgl(u.demo_expires).getTime() < E().now().getTime()) return null;
    if (num(u.kunci_sesi_sejak) && p.i < num(u.kunci_sesi_sejak)) return null;
    var now = E().now().getTime();
    if (sesi && !bool(u.is_demo) && p.x - now < (SESI_JAM * 3600e3) / 2) sesi.tokenBaru = terbitkanToken(u);   // sliding session
    return u;
  };

  /* ---------------- Pintu masuk logika ---------------- */
  CC.A = {};
  function aksi(nama, def) { CC.A[nama] = def; }
  CC.handle = function (req) {
    var a = CC.A[req.action];
    try {
      if (!a) throw galat('VALIDATION', 'Aksi "' + req.action + '" tidak dikenal.');
      var sesi = {}, ctx = { u: null, sesi: sesi };
      if (!a.publik) {
        ctx.u = CC.verifikasiToken(req.token, sesi);
        if (!ctx.u) return { ok: false, error: { code: 'AUTH_REQUIRED', message: 'Sesi berakhir. Silakan masuk lagi.' } };
        if (a.roles && a.roles.indexOf(ctx.u.role) < 0) throw galat('FORBIDDEN', 'Anda tidak punya akses ke fitur ini.');
      } else if (req.token) { ctx.u = CC.verifikasiToken(req.token, sesi); }
      var p = req.payload || {};
      var data = a.tulis ? E().lock(function () { return a.fn(ctx, p); }) : a.fn(ctx, p);
      if (data && data.__galat) return { ok: false, error: data.__galat };   // galat yang perubahannya TETAP disimpan (mis. hitungan gagal login)
      var res = { ok: true, data: data };
      if (sesi.tokenBaru) res.tokenBaru = sesi.tokenBaru;
      return res;
    } catch (e) {
      return { ok: false, error: { code: e.code || 'SERVER', message: e.code ? e.message : 'Terjadi kesalahan server: ' + e.message, fields: e.fields || null } };
    }
  };
  function wajibTulisOwner(ctx) { if (ctx.u.role !== 'owner') throw galat('FORBIDDEN', 'Mode Demo Owner hanya bisa melihat. Perubahan tidak disimpan.'); }

  /* =====================================================================
   * PUBLIK
   * ===================================================================== */
  aksi('pub.boot', { publik: true, fn: function () {
    var mods = db().all('MODULES').filter(function (m) { return bool(m.is_active); }).map(function (m) {
      return { code: m.code, category: m.category, category_label: m.category_label, name: m.name, short_desc: m.short_desc,
        days_default: num(m.days_default), price_default: num(m.price_default), price_min: num(m.price_min), price_max: num(m.price_max),
        is_qty_allowed: bool(m.is_qty_allowed), allowed_stacks: m.allowed_stacks || '', ad_badge_label: m.ad_badge_label || '', sort_order: num(m.sort_order) };
    }).sort(function (a, b) { return a.sort_order - b.sort_order; });
    var pres = db().all('PRESETS').filter(function (p) { return bool(p.is_active); }).map(presetParsed).sort(function (a, b) { return num(a.sort_order) - num(b.sort_order); });
    return { set: settingsPublik(), modules: mods, tiers: db().all('TIERS'), presets: pres, waktu: nowIso() };
  } });

  /* Proposal publik /q/[kode]: tanpa kolom internal; mencatat jumlah dilihat */
  function quoteAman(q, untukOwner) {
    var o = { code: q.code, preset_slug: q.preset_slug, project_title: q.project_title, client_name: q.client_name, business_name: q.business_name,
      platform: q.platform, tier: num(q.tier), model: q.model, result: json(q.result, {}), normal_total: num(q.normal_total), deal_total: num(q.deal_total),
      total_days: num(q.total_days), status: q.status, is_locked: bool(q.is_locked), is_demo: bool(q.is_demo), view_count: num(q.view_count),
      last_viewed: q.last_viewed || '', approved_at: q.approved_at || '', expires_at: q.expires_at, created_at: q.created_at,
      expired: tgl(q.expires_at).getTime() < E().now().getTime(), ad_snapshot: json(q.ad_snapshot, null) };
    if (untukOwner) { o.internal_cost = num(q.internal_cost); o.eff_daily = num(q.eff_daily); o.margin_level = q.margin_level; o.override_reason = q.override_reason;
      o.notes_internal = q.notes_internal; o.client_wa = q.client_wa; o.client_email = q.client_email; o.client_user_id = q.client_user_id; o.utm = q.utm; o.input = json(q.input, {}); }
    return o;
  }
  function cariQuote(code) { var c = teks(code).toUpperCase(); var q = db().all('QUOTES').filter(function (x) { return x.code === c; })[0]; if (!q) throw galat('NOT_FOUND', 'Proposal ' + c + ' tidak ditemukan.'); return q; }
  aksi('quote.public', { publik: true, fn: function (ctx, p) {
    var q = cariQuote(p.code), s = settingsPublik(), isOwner = ctx.u && ctx.u.role === 'owner';
    if (!isOwner) db().update('QUOTES', q.id, { view_count: num(q.view_count) + 1, last_viewed: nowIso() });   // ditulis lewat kunciDanFlush_
    var o = quoteAman(q, false); o.brand = s.brand_name; o.admin_wa = s.admin_wa; o.garansi_hari = s.garansi_hari; o.bank_info = s.bank_info;
    return o;
  } });
  aksi('quote.approve', { publik: true, tulis: true, fn: function (ctx, p) {
    var q = cariQuote(p.code);
    if (tgl(q.expires_at).getTime() < E().now().getTime()) throw galat('EXPIRED', 'Masa berlaku penawaran habis. Hubungi Admin untuk perpanjangan.');
    if (q.status === 'batal') throw galat('VALIDATION', 'Penawaran ini sudah dibatalkan.');
    if (['disetujui', 'deal'].indexOf(q.status) < 0) db().update('QUOTES', q.id, { status: 'disetujui', approved_at: nowIso() });
    var harga = CC.harga.rupiah(num(q.deal_total));
    if (!bool(q.is_demo)) { antreOwner('QUOTE_DISETUJUI', { kode: q.code, nama: q.client_name, usaha: q.business_name, harga: harga });
      notifOwnerApp('disetujui', 'Proposal disetujui: ' + q.code, q.client_name + ' menyetujui ' + harga, '#/admin/penawaran?kode=' + q.code); }
    if (q.client_user_id) notifApp(q.client_user_id, 'disetujui', 'Anda menyetujui ' + q.code, 'Lanjutkan konfirmasi DP via WhatsApp.', '#/q/' + q.code);
    return { status: 'disetujui', waUrl: waLink(settingsPublik().admin_wa, 'Halo, saya ' + q.client_name + ' (' + q.business_name + ') SETUJU dengan estimasi ' + q.code + ' sebesar ' + harga + '. Mohon info pembayaran DP. ' + appUrl('q/' + q.code)) };
  } });
  function waLink(nomor, teksPesan) { var n = hp62(nomor); return 'https://wa.me/' + n + '?text=' + encodeURIComponent(teksPesan); }

  aksi('kwitansi.verify', { publik: true, fn: function (ctx, p) {
    var parts = teks(p.kode).split('.'), no = parts[0], sig = parts[1] || '';
    var ok = sig && E().hmac(no, 'QR_SECRET').slice(0, 12) === sig;
    if (!ok) return { valid: false, pesan: 'Tanda tangan kwitansi tidak cocok. Kwitansi ini TIDAK SAH.' };
    var rows = db().all('PEMBAYARAN').filter(function (r) { return r.no_kwitansi === no && r.status === 'Terverifikasi'; });
    if (!rows.length) return { valid: false, pesan: 'Nomor kwitansi tidak ditemukan.' };
    var u = db().get('USERS', rows[0].user_id) || {}, total = rows.reduce(function (a, r) { return a + num(r.jumlah); }, 0);
    var nama = String(u.nama || 'Klien').split(' ').map(function (w) { return w ? w[0] + '***' : ''; }).join(' ');
    return { valid: true, no: no, nama: nama, jumlah: total, tanggal: rows[0].verified_at, brand: settingsPublik().brand_name };
  } });

  /* =====================================================================
   * AUTENTIKASI
   * ===================================================================== */
  function cariEmail(email) { var e = teks(email).toLowerCase(); return db().all('USERS').filter(function (u) { return String(u.email).toLowerCase() === e && e; })[0]; }
  function hasilLogin(u) {
    db().update('USERS', u.id, { last_seen: nowIso() });
    return { token: terbitkanToken(u), me: userPublik(u) };
  }
  aksi('auth.login', { publik: true, tulis: true, fn: function (ctx, p) {
    var u = cariEmail(p.email), now = E().now().getTime();
    if (!u || bool(u.is_demo)) throw galat('AUTH_FAILED', 'Email atau sandi salah.');
    if (num(u.kunci_sampai) > now) throw galat('LOCKED', 'Terlalu banyak percobaan. Coba lagi dalam ' + Math.ceil((num(u.kunci_sampai) - now) / 60000) + ' menit.');
    if (E().hashPass(teks(p.password), u.salt) !== u.pass_hash) {
      var g = num(u.gagal_login) + 1;
      db().update('USERS', u.id, { gagal_login: g >= 5 ? 0 : g, kunci_sampai: g >= 5 ? now + 5 * 60000 : '' });
      return { __galat: { code: 'AUTH_FAILED', message: g >= 5 ? 'Sandi salah 5 kali. Akun dikunci 5 menit.' : 'Email atau sandi salah.' } };
    }
    if (u.status === 'menunggu_verifikasi') throw galat('UNVERIFIED', 'Email belum diverifikasi. Cek kotak masuk Anda.');
    if (u.status !== 'aktif') throw galat('SUSPENDED', 'Akun Anda ditangguhkan. Hubungi Owner.');
    if (num(u.gagal_login)) db().update('USERS', u.id, { gagal_login: 0, kunci_sampai: '' });
    return hasilLogin(u);
  } });

  function validasiDaftar(p, kecualiId) {
    var f = {};
    if (teks(p.nama).length < 2) f.nama = 'Nama minimal 2 huruf.';
    if (teks(p.usaha).length < 2) f.usaha = 'Nama usaha wajib diisi.';
    if (!hpValid(p.wa)) f.wa = 'Nomor WA tidak valid (contoh 0812xxxxxxx).';
    if (!emailValid(p.email)) f.email = 'Format email tidak valid.';
    else { var ada = cariEmail(p.email); if (ada && ada.id !== kecualiId) f.email = 'Email sudah terdaftar. Silakan masuk.'; }
    if (teks(p.password).length < 8) f.password = 'Sandi minimal 8 karakter.';
    if (Object.keys(f).length) throw galat('VALIDATION', 'Periksa kembali isian Anda.', f);
  }
  aksi('auth.register', { publik: true, tulis: true, fn: function (ctx, p) {
    var s = settings();
    if (!bool(s.registration_open)) throw galat('CLOSED', 'Pendaftaran sedang ditutup oleh Owner.');
    validasiDaftar(p);
    var salt = E().uuid(), verif = bool(s.verify_email);
    var u = { id: 'USR-' + E().uuid().slice(0, 8).toUpperCase(), email: teks(p.email).toLowerCase(), nama: teks(p.nama, 80), usaha: teks(p.usaha, 80),
      wa: hp08(p.wa), role: 'member', status: verif ? 'menunggu_verifikasi' : 'aktif', plan: 'member', pass_hash: E().hashPass(teks(p.password), salt), salt: salt,
      is_demo: false, demo_expires: '', visual_mode: 'auto', gagal_login: 0, email_verified: !verif, created_at: nowIso(), last_seen: '' };
    db().insert('USERS', [u]);
    notifApp(u.id, 'sistem', 'Selamat datang, ' + u.nama + '!', 'Mulai dari memilih preset proyek, lalu hitung estimasi Anda.', '#/app');
    notifOwnerApp('klien', 'Klien baru mendaftar', u.nama + ' — ' + u.usaha, '#/admin/klien');
    if (verif) {
      var tok = tandaTangan({ v: u.id, x: E().now().getTime() + 48 * 3600e3 });
      antre('RESET_SANDI', { nama: u.nama, email: u.email }, { nama: u.nama, link: appUrl('verifikasi/' + tok) });
      return { perluVerifikasi: true };
    }
    return hasilLogin(u);
  } });
  aksi('auth.verify', { publik: true, tulis: true, fn: function (ctx, p) {
    var t = bacaToken(p.token); if (!t || !t.v) throw galat('VALIDATION', 'Tautan verifikasi tidak valid atau kedaluwarsa.');
    var u = db().get('USERS', t.v); if (!u) throw galat('NOT_FOUND', 'Akun tidak ditemukan.');
    if (u.status === 'menunggu_verifikasi') db().update('USERS', u.id, { status: 'aktif', email_verified: true });
    return hasilLogin(db().get('USERS', u.id));
  } });

  aksi('auth.demo', { publik: true, tulis: true, fn: function (ctx, p) {
    var s = settings(), sebagai = p.sebagai === 'owner' ? 'demo_owner' : 'demo';
    if (sebagai === 'demo' && !bool(s.demo_enabled)) throw galat('CLOSED', 'Mode demo sedang dimatikan Owner.');
    if (sebagai === 'demo_owner' && !bool(s.demo_owner_enabled)) throw galat('CLOSED', 'Demo Owner sedang dimatikan.');
    var jamKey = 'DEMO_JAM_' + E().now().toISOString().slice(0, 13), jml = num(E().prop(jamKey)) + 1;
    if (jml > 120) throw galat('RATE_LIMIT', 'Terlalu banyak sesi demo dibuat. Coba lagi beberapa menit lagi.');
    E().setProp(jamKey, jml);
    var jam = num(s.demo_duration_hours, 24);
    var u = { id: 'DEMO-' + E().uuid().slice(0, 8).toUpperCase(), email: '', nama: sebagai === 'demo' ? 'Tamu Demo' : 'Owner Demo', usaha: 'Usaha Demo',
      wa: '', role: sebagai, status: 'aktif', plan: 'demo', pass_hash: '', salt: '', is_demo: true,
      demo_expires: tambahHari(E().now(), jam / 24).toISOString(), visual_mode: 'auto', gagal_login: 0, created_at: nowIso(), last_seen: nowIso() };
    db().insert('USERS', [u]);
    notifApp(u.id, 'sistem', 'Mode Demo aktif ' + jam + ' jam', sebagai === 'demo' ? 'Coba semua fitur. Daftar untuk menyimpan permanen.' : 'Anda melihat panel Owner dalam mode lihat saja.', '#/app');
    return { token: terbitkanToken(u), me: userPublik(u) };
  } });

  aksi('auth.boot', { roles: KLIEN, fn: function (ctx) {
    var u = ctx.u, s = settings(), notif = db().all('NOTIF').filter(function (n) { return n.user_id === u.id && !bool(n.is_read); }).length;
    var q = db().all('QUOTES').filter(function (x) { return x.client_user_id === u.id && x.status !== 'batal'; });
    var tg = db().all('TAGIHAN').filter(function (t) { return t.user_id === u.id && (t.status === 'Belum Bayar' || t.status === 'Terlambat'); });
    return { me: userPublik(u), notifBelum: notif, jmlProposal: q.length, tagihanBelum: tg.length, kuota: kuota(u, s), waktu: nowIso() };
  } });
  function kuota(u, s) {
    if (u.role === 'owner') return { quotes: 9999, quotesPakai: 0, ai: 9999, aiPakai: 0, ekspor: 9999, eksporPakai: 0, watermark: false };
    var demo = bool(u.is_demo), hari = nowIso().slice(0, 10), bulan = hari.slice(0, 7);
    var dipakai = db().all('QUOTES').filter(function (x) { return x.client_user_id === u.id && x.status !== 'batal'; }).length;
    return {
      quotes: num(u.quota_quotes) || num(demo ? s.demo_max_quotes : s.member_max_quotes, demo ? 3 : 20), quotesPakai: dipakai,
      ai: num(u.quota_ai) || num(demo ? s.demo_max_ai : s.member_ai_day, demo ? 2 : 5), aiPakai: demo ? num(u.ai_count) : (u.ai_date === hari ? num(u.ai_count) : 0),
      ekspor: num(u.quota_exports) || (demo ? 3 : num(s.member_export_month, 10)), eksporPakai: demo ? num(u.exp_count) : (u.exp_month === bulan ? num(u.exp_count) : 0),
      watermark: demo ? 'DEMO' : 'Powered by APM Digital'
    };
  }

  aksi('auth.convertDemo', { roles: ['demo'], tulis: true, fn: function (ctx, p) {
    validasiDaftar(p, ctx.u.id);
    var salt = E().uuid(), id = ctx.u.id;
    db().update('USERS', id, { email: teks(p.email).toLowerCase(), nama: teks(p.nama, 80), usaha: teks(p.usaha, 80), wa: hp08(p.wa), role: 'member', plan: 'member',
      pass_hash: E().hashPass(teks(p.password), salt), salt: salt, is_demo: false, demo_expires: '', email_verified: false });
    db().all('QUOTES').forEach(function (q) { if (q.client_user_id === id) db().update('QUOTES', q.id, { is_demo: false, client_name: teks(p.nama, 80), business_name: teks(p.usaha, 80), client_wa: hp08(p.wa), expires_at: tambahHari(E().now(), num(settings().validity_days, 14)).toISOString() }); });
    notifOwnerApp('klien', 'Demo berubah jadi member', teks(p.nama) + ' — ' + teks(p.usaha), '#/admin/klien');
    return hasilLogin(db().get('USERS', id));
  } });

  aksi('auth.forgot', { publik: true, fn: function (ctx, p) {
    var u = cariEmail(p.email);
    if (u && u.status === 'aktif' && !bool(u.is_demo)) {
      var tok = tandaTangan({ rs: u.id, h: String(u.pass_hash).slice(0, 12), x: E().now().getTime() + 3600e3 });
      antre('RESET_SANDI', { nama: u.nama, email: u.email }, { nama: u.nama, link: appUrl('reset/' + tok) });
    }
    return { pesan: 'Jika email terdaftar, tautan atur ulang sandi sudah dikirim (berlaku 1 jam).' };
  } });
  aksi('auth.reset', { publik: true, tulis: true, fn: function (ctx, p) {
    var t = bacaToken(p.token); if (!t || !t.rs) throw galat('VALIDATION', 'Tautan tidak valid atau sudah kedaluwarsa.');
    var u = db().get('USERS', t.rs); if (!u || String(u.pass_hash).slice(0, 12) !== t.h) throw galat('VALIDATION', 'Tautan sudah pernah dipakai.');
    if (teks(p.password).length < 8) throw galat('VALIDATION', 'Sandi minimal 8 karakter.', { password: 'Minimal 8 karakter.' });
    var salt = E().uuid();
    db().update('USERS', u.id, { pass_hash: E().hashPass(teks(p.password), salt), salt: salt, gagal_login: 0, kunci_sampai: '', kunci_sesi_sejak: E().now().getTime() });
    return hasilLogin(db().get('USERS', u.id));
  } });
  aksi('auth.changePassword', { roles: ['member', 'owner'], tulis: true, fn: function (ctx, p) {
    var u = ctx.u;
    if (E().hashPass(teks(p.lama), u.salt) !== u.pass_hash) throw galat('VALIDATION', 'Sandi lama salah.', { lama: 'Sandi lama salah.' });
    if (teks(p.baru).length < 8) throw galat('VALIDATION', 'Sandi baru minimal 8 karakter.', { baru: 'Minimal 8 karakter.' });
    var salt = E().uuid(); db().update('USERS', u.id, { pass_hash: E().hashPass(teks(p.baru), salt), salt: salt });
    return { pesan: 'Sandi berhasil diganti.' };
  } });
  aksi('profile.update', { roles: KLIEN, tulis: true, fn: function (ctx, p) {
    var patch = {};
    if (p.visual_mode && ['auto', 'full', 'lite'].indexOf(p.visual_mode) > -1) patch.visual_mode = p.visual_mode;
    if (!bool(ctx.u.is_demo)) {
      if (p.nama !== undefined) { if (teks(p.nama).length < 2) throw galat('VALIDATION', 'Nama minimal 2 huruf.', { nama: 'Minimal 2 huruf.' }); patch.nama = teks(p.nama, 80); }
      if (p.usaha !== undefined) patch.usaha = teks(p.usaha, 80);
      if (p.wa !== undefined) { if (p.wa && !hpValid(p.wa)) throw galat('VALIDATION', 'Nomor WA tidak valid.', { wa: 'Contoh 0812xxxxxxx' }); patch.wa = hp08(p.wa); }
    }
    db().update('USERS', ctx.u.id, patch);
    return { me: userPublik(db().get('USERS', ctx.u.id)) };
  } });
  aksi('profile.delete', { roles: ['member'], tulis: true, fn: function (ctx, p) {
    if (E().hashPass(teks(p.password), ctx.u.salt) !== ctx.u.pass_hash) throw galat('VALIDATION', 'Sandi salah.', { password: 'Sandi salah.' });
    db().update('USERS', ctx.u.id, { status: 'dihapus', email: 'dihapus+' + ctx.u.id, nama: 'Akun dihapus', wa: '', usaha: '', pass_hash: '' });
    return { pesan: 'Akun dihapus.' };
  } });

  /* =====================================================================
   * PENAWARAN (QUOTE)
   * ===================================================================== */
  aksi('quote.create', { roles: KLIEN, tulis: true, fn: function (ctx, p) {
    var u = ctx.u, s = settings(), isOwner = u.role === 'owner', demo = bool(u.is_demo);
    var input = p.input || {}, klien = p.client || {};
    var k = kuota(u, s);
    if (!isOwner && k.quotesPakai >= k.quotes) throw galat('QUOTA', 'Kuota simulasi tersimpan habis (' + k.quotes + '). ' + (demo ? 'Daftar akun untuk kuota lebih banyak.' : 'Hubungi Owner untuk menambah kuota.'));
    var preset = p.preset_slug ? db().get('PRESETS', p.preset_slug) : null;
    var bersih = { platform: teks(input.platform || (preset && preset.platform_slug) || 'pwa'), tier: Math.max(1, Math.min(4, num(input.tier, 1))),
      model: ['custom', 'template', 'saas'].indexOf(input.model) > -1 ? input.model : 'custom', templateVarian: input.templateVarian === 'rebrand' ? 'rebrand' : 'beli',
      modules: (input.modules || []).slice(0, 60).map(function (m) { return { code: teks(m.code, 5), qty: num(m.qty, 1) }; }), fullIp: !!input.fullIp,
      bufferPct: preset ? num(preset.extra_buffer_pct) : 0 };
    var alasan = '';
    if (isOwner) {   // override hanya untuk Owner (FR-E07)
      if (input.bufferPct !== undefined && input.bufferPct !== '') bersih.bufferPct = num(input.bufferPct);
      if (input.overrideDiskonPct !== undefined && input.overrideDiskonPct !== '' && input.overrideDiskonPct !== null) bersih.overrideDiskonPct = num(input.overrideDiskonPct);
      if (num(input.overrideDeal) > 0) bersih.overrideDeal = num(input.overrideDeal);
      alasan = teks(p.override_reason, 300);
    }
    var hasil = CC.harga.hitung(bersih, katalog(), s);
    if (bersih.model === 'custom' && !hasil.lines.length) throw galat('VALIDATION', 'Pilih minimal satu modul.');
    var mg = CC.harga.margin(hasil, s);
    var adaOverride = bersih.overrideDeal || (bersih.overrideDiskonPct !== undefined);
    if (isOwner && (adaOverride || mg.diBawahMinimum) && !alasan)
      throw galat('ALASAN_WAJIB', mg.diBawahMinimum ? 'Tarif efektif ' + CC.harga.rupiah(mg.efektifPerHari) + '/hari di bawah minimum ' + CC.harga.rupiah(mg.minimum) + '. Isi alasan override untuk melanjutkan.' : 'Isi alasan untuk override harga/diskon.', { override_reason: 'Wajib diisi.' });

    var tahun = E().now().getFullYear(), code = 'APM-' + tahun + '-' + pad(E().seq('SEQ_Q_' + tahun), 4);
    var nama = teks(klien.nama || (isOwner ? '' : u.nama), 80) || 'Calon Klien', usaha = teks(klien.usaha || (isOwner ? '' : u.usaha), 80) || '-';
    var wa = hp08(klien.wa || (isOwner ? '' : u.wa)), email = teks(klien.email || (isOwner ? '' : u.email), 120);
    var clientUserId = isOwner ? teks(p.client_user_id) : u.id;
    var berlaku = demo ? tambahHari(E().now(), num(s.demo_duration_hours, 24) / 24) : tambahHari(E().now(), num(s.validity_days, 14));
    var judul = teks(p.project_title, 120) || (preset ? preset.title : 'Proyek Custom');
    var row = { id: E().uuid(), code: code, created_by: u.id, client_user_id: clientUserId, is_demo: demo, preset_slug: preset ? preset.slug : '',
      project_title: judul, client_name: nama, business_name: usaha, client_wa: wa, client_email: email, platform: bersih.platform, tier: bersih.tier,
      model: bersih.model, input: JSON.stringify(bersih), result: JSON.stringify(hasil), normal_total: hasil.normal, deal_total: hasil.deal,
      total_days: hasil.totalDays, internal_cost: mg.modal, eff_daily: mg.efektifPerHari, margin_level: mg.level, override_reason: alasan,
      status: 'baru', is_locked: isOwner && !!p.kunci, notes_internal: '', utm: teks(p.utm, 120), view_count: 0, last_viewed: '', approved_at: '',
      expires_at: berlaku.toISOString(), created_at: nowIso(), ad_snapshot: p.ad_snapshot ? JSON.stringify(p.ad_snapshot).slice(0, 3000) : '' };
    db().insert('QUOTES', [row]);
    if (preset) db().update('PRESETS', preset.slug, { sim_count: num(preset.sim_count) + 1 });
    var harga = CC.harga.rupiah(hasil.deal), link = appUrl('q/' + code);
    if (!demo) {
      antreOwner('LEAD_BARU', { kode: code, nama: nama, usaha: usaha, proyek: judul, harga: harga, wa: wa || '-', link: link });
      if (!isOwner) notifOwnerApp('lead', 'Lead baru ' + code, nama + ' (' + usaha + ') — ' + harga, '#/admin/penawaran?kode=' + code);
    }
    if (clientUserId) notifApp(clientUserId, 'proposal', 'Proposal ' + code + ' tersimpan', judul + ' — ' + harga, '#/q/' + code);
    if (isOwner) audit(ctx, 'buat_penawaran', code, { deal: hasil.deal, override: alasan });
    var daftar = hasil.lines.slice(0, 8).map(function (l) { return '• ' + l.name + (l.qty > 1 ? ' ×' + l.qty : ''); }).join('\n');
    var pesan = 'Halo ' + (s.brand_name || 'APM Digital') + ', saya ' + nama + ' (' + usaha + ').\nSaya tertarik dengan *' + judul + '*\nKode: ' + code +
      (daftar ? '\n' + daftar : '') + '\nEstimasi: *' + harga + '* (±' + hasil.weeks + ' minggu)\nDetail: ' + link;
    return { code: code, deal: hasil.deal, weeks: hasil.weeks, link: link, waUrl: waLink(s.admin_wa, pesan), margin: isOwner ? mg : undefined };
  } });

  aksi('quote.mine', { roles: KLIEN, fn: function (ctx) {
    return db().all('QUOTES').filter(function (q) { return q.client_user_id === ctx.u.id || q.created_by === ctx.u.id && ctx.u.role !== 'owner'; })
      .map(function (q) { var o = quoteAman(q, false); o.input = json(q.input, {}); return o; })
      .sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; });
  } });

  /* ---------------- Tersimpan & notifikasi ---------------- */
  aksi('saved.list', { roles: KLIEN, fn: function (ctx) {
    return db().all('SAVED').filter(function (s) { return s.user_id === ctx.u.id && bool(s.aktif); }).map(function (s) { return { type: s.item_type, ref: s.item_ref, created_at: s.created_at }; });
  } });
  aksi('saved.toggle', { roles: KLIEN, tulis: true, fn: function (ctx, p) {
    var type = teks(p.type, 20), ref = teks(p.ref, 80);
    if (['preset', 'quote', 'ad'].indexOf(type) < 0 || !ref) throw galat('VALIDATION', 'Item tidak valid.');
    var ada = db().all('SAVED').filter(function (s) { return s.user_id === ctx.u.id && s.item_type === type && s.item_ref === ref; })[0];
    var aktif = ada ? !bool(ada.aktif) : true;
    if (ada) db().update('SAVED', ada.id, { aktif: aktif }); else db().insert('SAVED', [{ id: E().uuid(), user_id: ctx.u.id, item_type: type, item_ref: ref, aktif: true, created_at: nowIso() }]);
    return { aktif: aktif };
  } });
  aksi('notif.list', { roles: KLIEN, fn: function (ctx) {
    return db().all('NOTIF').filter(function (n) { return n.user_id === ctx.u.id; }).sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; }).slice(0, 60)
      .map(function (n) { return { id: n.id, kind: n.kind, title: n.title, body: n.body, link: n.link, is_read: bool(n.is_read), created_at: n.created_at }; });
  } });
  aksi('notif.read', { roles: KLIEN, tulis: true, fn: function (ctx, p) {
    db().all('NOTIF').forEach(function (n) { if (n.user_id === ctx.u.id && !bool(n.is_read) && (p.semua || n.id === p.id)) db().update('NOTIF', n.id, { is_read: true }); });
    return { ok: true };
  } });

  /* ---------------- Studio iklan ---------------- */
  aksi('ad.save', { roles: KLIEN, tulis: true, fn: function (ctx, p) {
    var row = { id: E().uuid(), owner_id: ctx.u.id, preset_slug: teks(p.preset_slug, 60), quote_code: teks(p.quote_code, 20), ratio: teks(p.ratio, 6),
      duration: num(p.duration, 20), theme: teks(p.theme, 20), payload: JSON.stringify(p.payload || {}).slice(0, 8000), created_at: nowIso() };
    db().insert('ADS', [row]); return { id: row.id };
  } });
  aksi('ad.mine', { roles: KLIEN, fn: function (ctx) {
    return db().all('ADS').filter(function (a) { return a.owner_id === ctx.u.id || (ctx.u.role === 'owner'); }).map(function (a) {
      return { id: a.id, preset_slug: a.preset_slug, quote_code: a.quote_code, ratio: a.ratio, duration: num(a.duration), theme: a.theme, payload: json(a.payload, {}), created_at: a.created_at };
    }).sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; }).slice(0, 100);
  } });
  aksi('ad.exportTick', { roles: KLIEN, tulis: true, fn: function (ctx) {
    var u = ctx.u, s = settings(), k = kuota(u, s);
    if (u.role === 'owner') return { boleh: true, watermark: false };
    if (k.eksporPakai >= k.ekspor) throw galat('QUOTA', 'Kuota ekspor iklan habis (' + k.ekspor + (bool(u.is_demo) ? ' untuk demo' : ' per bulan') + ').');
    var bulan = nowIso().slice(0, 7);
    db().update('USERS', u.id, { exp_count: k.eksporPakai + 1, exp_month: bulan });
    return { boleh: true, watermark: k.watermark, sisa: k.ekspor - k.eksporPakai - 1, maksDetik: bool(u.is_demo) ? 15 : 30 };
  } });

  /* AI Copywriter: dicoba ke penyedia AI (bila kunci terpasang), cadangan template offline */
  function copyTemplate(pr, usaha, gaya, badges) {
    var nama = usaha || pr.title, pain = pr.pain_points || [], goals = pr.app_goals || [];
    var santai = gaya === 'santai';
    var hooks = [
      (santai ? 'Capek ' : 'Masih ') + (pain[0] || 'kerja manual').toLowerCase() + '?',
      pr.headline_hook,
      'Bayangkan ' + (goals[0] || 'semua beres otomatis').toLowerCase() + ' — mulai minggu ini.'
    ];
    var cap = 'Problem: ' + (pain[0] || '') + '.\nAgitate: ' + (pain[1] || '') + ' — makin lama makin rugi.\nSolution: ' + nama + ' membantu ' + goals.join(', ').toLowerCase() +
      '.' + (badges.length ? '\nFitur: ' + badges.slice(0, 4).join(' • ') : '') + '\n👉 Hitung estimasi gratis & lihat demo-nya sekarang.';
    var vo = 'Scene 1: ' + hooks[0] + ' Scene 2: Sebelumnya, ' + ((pr.before_after[0] || {}).before || '').toLowerCase() + '. Sekarang, ' + ((pr.before_after[0] || {}).after || '').toLowerCase() +
      '. Scene 3: Kenalkan ' + nama + '. Scene 4: ' + (pr.usage_steps || []).map(function (s) { return s.title; }).join(', ') + '. Scene 5: Cek harganya, klik tombol WhatsApp sekarang.';
    return { hooks: hooks, caption: cap, vo: vo, angle: 'Target: ' + pr.target_audience + '. Sudut: hemat waktu & terlihat profesional.', sumber: 'template' };
  }
  aksi('ai.copy', { roles: KLIEN, fn: function (ctx, p) {   // bukan 'tulis' agar panggilan AI tidak di dalam lock; penghitung ditulis via kunciDanFlush_
    var u = ctx.u, s = settings(), k = kuota(u, s), pr = db().get('PRESETS', p.preset_slug);
    if (!pr) throw galat('VALIDATION', 'Pilih preset terlebih dahulu.');
    if (u.role !== 'owner' && k.aiPakai >= k.ai) throw galat('QUOTA', 'Kuota AI Copywriter habis (' + k.ai + (bool(u.is_demo) ? ' per sesi demo' : ' per hari') + ').');
    pr = presetParsed(pr);
    var badges = (p.badges || []).slice(0, 8).map(function (b) { return teks(b, 30); }), usaha = teks(p.usaha, 60), gaya = p.gaya === 'santai' ? 'santai' : p.gaya === 'daerah' ? 'daerah' : 'bisnis';
    var hasil = null;
    var prompt = 'Kamu copywriter iklan Meta/TikTok Indonesia. Buat iklan untuk aplikasi "' + (usaha || pr.title) + '" (' + pr.title + '). Target: ' + pr.target_audience +
      '. Masalah: ' + pr.pain_points.join('; ') + '. Tujuan: ' + pr.app_goals.join('; ') + '. Fitur: ' + badges.join(', ') + '. Gaya bahasa: ' + gaya +
      (gaya === 'daerah' ? ' (boleh sisipkan sapaan khas Makassar secukupnya)' : '') +
      '. Balas HANYA JSON: {"hooks":["3 hook maks 9 kata"],"caption":"caption PAS maks 600 karakter","vo":"script voice-over 20-30 detik per scene 1-5","angle":"1 kalimat sudut audiens"}';
    var teksAi = E().ai ? E().ai(prompt) : null;
    if (teksAi) { var m = String(teksAi).match(/\{[\s\S]*\}/); var j = m ? json(m[0], null) : null; if (j && j.hooks && j.caption) { hasil = j; hasil.sumber = 'ai'; } }
    if (!hasil) hasil = copyTemplate(pr, usaha, gaya, badges);
    var hari = nowIso().slice(0, 10);
    if (u.role !== 'owner') db().update('USERS', u.id, { ai_count: k.aiPakai + 1, ai_date: hari });
    hasil.sisa = u.role === 'owner' ? null : k.ai - k.aiPakai - 1;
    return hasil;
  } });

  /* =====================================================================
   * TAGIHAN & PEMBAYARAN (per termin penawaran yang deal)
   * ===================================================================== */
  function tagihanView(t) {
    var jt = t.jatuh_tempo ? tgl(t.jatuh_tempo) : null, status = t.status;
    if ((status === 'Belum Bayar') && jt && jt.getTime() < E().now().getTime()) status = 'Terlambat';
    return { id: t.id, quote_code: t.quote_code, user_id: t.user_id, kode: t.kode, nama: t.nama, termin_ke: num(t.termin_ke), jumlah: num(t.jumlah), status: status,
      terbit: t.terbit, jatuh_tempo: t.jatuh_tempo, lunas_at: t.lunas_at, grup: t.grup, keterangan: t.keterangan };
  }
  function bayarView(b) { return { id: b.id, tagihan_id: b.tagihan_id, jumlah: num(b.jumlah), metode: b.metode, no_ref: b.no_ref, status: b.status, tanggal: b.tanggal,
    verified_at: b.verified_at, catatan: b.catatan, grup: b.grup, no_kwitansi: b.no_kwitansi, ada_bukti: !!b.bukti_id }; }
  aksi('billing.mine', { roles: KLIEN, fn: function (ctx) {
    var t = db().all('TAGIHAN').filter(function (x) { return x.user_id === ctx.u.id && x.status !== 'Batal'; }).map(tagihanView);
    var ids = {}; t.forEach(function (x) { ids[x.id] = 1; });
    var b = db().all('PEMBAYARAN').filter(function (x) { return ids[x.tagihan_id]; }).map(bayarView);
    return { tagihan: t.sort(function (a, c) { return a.kode > c.kode ? 1 : -1; }), pembayaran: b, bank_info: settingsPublik().bank_info };
  } });
  aksi('billing.submitProof', { roles: ['member', 'owner'], tulis: true, fn: function (ctx, p) {
    var ids = (p.tagihan_ids || []).slice(0, 12); if (!ids.length) throw galat('VALIDATION', 'Pilih minimal satu tagihan.');
    var rows = ids.map(function (id) { var t = db().get('TAGIHAN', id); if (!t || t.user_id !== ctx.u.id) throw galat('FORBIDDEN', 'Tagihan bukan milik Anda.'); return t; });
    rows.forEach(function (t) { if (['Belum Bayar', 'Terlambat'].indexOf(tagihanView(t).status) < 0) throw galat('VALIDATION', 'Tagihan ' + t.kode + ' tidak bisa dibayar (status ' + t.status + ').'); });
    if (!p.bukti || String(p.bukti).indexOf('data:image') !== 0) throw galat('VALIDATION', 'Unggah foto bukti transfer.', { bukti: 'Wajib.' });
    if (String(p.bukti).length > 4500000) throw galat('VALIDATION', 'Ukuran bukti terlalu besar (maks ±3 MB).');
    var total = rows.reduce(function (a, t) { return a + num(t.jumlah); }, 0), bayar = num(p.jumlah, total);
    if (bayar < total) throw galat('VALIDATION', 'Jumlah transfer kurang dari total tagihan terpilih (' + CC.harga.rupiah(total) + ').', { jumlah: 'Minimal ' + CC.harga.rupiah(total) });
    var buktiId = p.__pra || E().saveFile(p.bukti, 'bukti_' + ctx.u.id + '_' + Date.now()), grup = '';
    rows.forEach(function (t, i) {
      var id = 'PBY-' + E().uuid().slice(0, 8).toUpperCase(); if (!i) grup = id;
      var jml = num(t.jumlah) + (i === rows.length - 1 ? bayar - total : 0);   // kelebihan dicatat di tagihan terakhir
      db().insert('PEMBAYARAN', [{ id: id, tagihan_id: t.id, user_id: ctx.u.id, jumlah: jml, metode: teks(p.metode, 30) || 'Transfer', no_ref: teks(p.no_ref, 60),
        bukti_id: buktiId, status: 'Menunggu', tanggal: nowIso(), verified_by: '', verified_at: '', catatan: '', grup: grup, no_kwitansi: '' }]);
      db().update('TAGIHAN', t.id, { status: 'Menunggu Verifikasi', grup: grup });
    });
    var nm = rows.map(function (t) { return t.nama; }).join(', ');
    antreOwner('PEMBAYARAN_MASUK', { nama: ctx.u.nama, usaha: ctx.u.usaha, harga: CC.harga.rupiah(bayar), tagihan: nm });
    notifOwnerApp('bayar', 'Bukti bayar masuk', ctx.u.nama + ' — ' + CC.harga.rupiah(bayar), '#/admin/tagihan');
    return { grup: grup, pesan: 'Bukti terkirim. Owner akan memverifikasi.' };
  } });
  function kwitansiPayload(grup) {
    var rows = db().all('PEMBAYARAN').filter(function (b) { return b.grup === grup && b.status === 'Terverifikasi'; });
    if (!rows.length) throw galat('NOT_FOUND', 'Kwitansi belum tersedia.');
    var no = rows[0].no_kwitansi, u = db().get('USERS', rows[0].user_id) || {}, s = settingsPublik();
    return { no: no, sig: E().hmac(no, 'QR_SECRET').slice(0, 12), tanggal: rows[0].verified_at, nama: u.nama, usaha: u.usaha, brand: s.brand_name, website: s.website_url,
      items: rows.map(function (b) { var t = db().get('TAGIHAN', b.tagihan_id) || {}; return { nama: t.nama, kode: t.kode, jumlah: num(b.jumlah) }; }),
      total: rows.reduce(function (a, b) { return a + num(b.jumlah); }, 0), metode: rows[0].metode, user_id: rows[0].user_id };
  }
  aksi('billing.receipt', { roles: KLIEN, fn: function (ctx, p) {
    var k = kwitansiPayload(teks(p.grup));
    if (k.user_id !== ctx.u.id && ctx.u.role !== 'owner') throw galat('FORBIDDEN', 'Kwitansi bukan milik Anda.');
    return k;
  } });

  /* =====================================================================
   * OWNER / ADMIN
   * ===================================================================== */
  function quotesAdmin(ctx) { var all = db().all('QUOTES'); return ctx.u.role === 'demo_owner' ? all.filter(function (q) { return bool(q.is_demo); }) : all.filter(function (q) { return !bool(q.is_demo) || q.created_by === ctx.u.id; }); }
  aksi('admin.dash', { roles: OWNER_LIHAT, fn: function (ctx) {
    var qs = quotesAdmin(ctx), now = E().now(), bulan = now.toISOString().slice(0, 7), users = db().all('USERS');
    var bulanIni = qs.filter(function (q) { return String(q.created_at).slice(0, 7) === bulan; });
    var deal = qs.filter(function (q) { return q.status === 'deal'; }), disetujui = qs.filter(function (q) { return q.status === 'disetujui' || q.status === 'deal'; });
    var pipeline = qs.filter(function (q) { return ['baru', 'dihubungi', 'demo', 'disetujui'].indexOf(q.status) > -1 && tgl(q.expires_at) > now; }).reduce(function (a, q) { return a + num(q.deal_total); }, 0);
    var perPreset = {}; qs.forEach(function (q) { if (q.preset_slug) perPreset[q.preset_slug] = (perPreset[q.preset_slug] || 0) + 1; });
    var pres = db().all('PRESETS').map(function (p) { return { slug: p.slug, title: p.title, n: perPreset[p.slug] || 0, sim: num(p.sim_count) }; }).sort(function (a, b) { return (b.n * 1000 + b.sim) - (a.n * 1000 + a.sim); }).slice(0, 5);
    var segera = qs.filter(function (q) { var d = (tgl(q.expires_at) - now) / 86400000; return d > 0 && d <= 3 && ['baru', 'dihubungi', 'demo'].indexOf(q.status) > -1; }).slice(0, 8).map(function (q) { return { code: q.code, client_name: q.client_name, expires_at: q.expires_at }; });
    var tagihanMenunggu = {}; db().all('PEMBAYARAN').forEach(function (b) { if (b.status === 'Menunggu') tagihanMenunggu[b.grup] = 1; });
    var demoAktif = users.filter(function (u) { return bool(u.is_demo) && tgl(u.demo_expires) > now; }).length;
    var klienBaru = users.filter(function (u) { return u.role === 'member' && String(u.created_at).slice(0, 7) === bulan; }).length;
    var marginTop = qs.filter(function (q) { return q.status !== 'batal'; }).sort(function (a, b) { return num(b.eff_daily) - num(a.eff_daily); }).slice(0, 3)
      .map(function (q) { return { code: q.code, title: q.project_title, eff: ctx.u.role === 'owner' ? num(q.eff_daily) : null, level: q.margin_level }; });
    var tren = []; for (var i = 5; i >= 0; i--) { var d = new Date(now.getFullYear(), now.getMonth() - i, 1), key = d.getFullYear() + '-' + pad(d.getMonth() + 1, 2);
      tren.push({ bulan: key, n: qs.filter(function (q) { return String(q.created_at).slice(0, 7) === key; }).length, deal: qs.filter(function (q) { return q.status === 'deal' && String(q.created_at).slice(0, 7) === key; }).reduce(function (a, q) { return a + num(q.deal_total); }, 0) }); }
    var utm = {}; qs.forEach(function (q) { var k2 = q.utm || 'langsung'; utm[k2] = (utm[k2] || 0) + 1; });
    var s = settings();
    var peringatan = [];
    if (!s.admin_wa) peringatan.push('Nomor WhatsApp Owner belum diisi (Pengaturan → Umum). Tombol closing WA belum berfungsi.');
    if (!E().prop('APP_URL')) peringatan.push('APP_URL belum diisi (Pengaturan → Umum). Link proposal di WA belum lengkap.');
    if (bool(s.notif_wa_on) && !E().prop('FONNTE_TOKEN')) peringatan.push('Notifikasi WA aktif, tetapi token Fonnte belum dipasang.');
    return { leadsBulanIni: bulanIni.length, totalLeads: qs.length, konversi: qs.length ? Math.round(deal.length / qs.length * 1000) / 10 : 0, pipeline: pipeline,
      dealTotal: deal.reduce(function (a, q) { return a + num(q.deal_total); }, 0), presetTop: pres, segeraKedaluwarsa: segera,
      menungguVerifikasi: Object.keys(tagihanMenunggu).length, demoAktif: demoAktif, klienBaru: klienBaru, marginTop: marginTop, tren: tren, utm: utm,
      funnel: { simulasi: qs.length, dilihat: qs.filter(function (q) { return num(q.view_count) > 0; }).length, disetujui: disetujui.length, deal: deal.length },
      terbaru: qs.sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; }).slice(0, 6).map(function (q) { return { code: q.code, client_name: q.client_name, business_name: q.business_name, project_title: q.project_title, deal_total: num(q.deal_total), status: q.status, created_at: q.created_at }; }),
      peringatan: ctx.u.role === 'owner' ? peringatan : [], demoOwner: ctx.u.role === 'demo_owner' };
  } });

  var RAHASIA_DASHBOARD = ['FONNTE_TOKEN', 'GEMINI_API_KEY', 'OPENROUTER_API_KEY'];
  aksi('admin.settings', { roles: OWNER_LIHAT, fn: function (ctx) {
    var demo = ctx.u.role === 'demo_owner';
    var rows = db().all('SETTINGS').map(function (r) { return { key: r.key, value: demo && r.scope === 'internal' ? '•••' : r.value, scope: r.scope, keterangan: r.keterangan }; });
    var rahasia = RAHASIA_DASHBOARD.map(function (k) { var v = E().prop(k); return { key: k, ada: !!v, samaran: demo ? (v ? '••••••' : '') : samar(v) }; });
    var tpl = db().all('TEMPLATES').map(function (t) { return { id: t.id, purpose: t.purpose, title: t.title, body: t.body, is_active: bool(t.is_active) }; });
    return { settings: rows, rahasia: rahasia, templates: tpl, app_url: E().prop('APP_URL') || '' };
  } });
  aksi('admin.settings.save', { roles: OWNER_LIHAT, tulis: true, fn: function (ctx, p) {
    wajibTulisOwner(ctx);
    var nilai = p.values || {}, ubah = [];
    db().all('SETTINGS').forEach(function (r) {
      if (nilai[r.key] === undefined) return;
      var v = teks(nilai[r.key], 800);
      if (r.key === 'admin_wa' && v) { if (!hpValid(v)) throw galat('VALIDATION', 'Nomor WA Owner tidak valid.', { admin_wa: 'Contoh 0812xxxxxxx' }); v = hp62(v); }
      if (String(r.value) !== v) { db().update('SETTINGS', r.id, { value: v }); ubah.push(r.key); }
    });
    if (p.app_url !== undefined) { var url = teks(p.app_url, 200); if (url && !/^https:\/\//.test(url)) throw galat('VALIDATION', 'APP_URL harus diawali https://', { app_url: 'https://...' }); E().setProp('APP_URL', url); ubah.push('APP_URL'); }
    if (ubah.length) audit(ctx, 'ubah_pengaturan', ubah.join(','), {});
    return { diubah: ubah };
  } });
  aksi('admin.secret.save', { roles: OWNER_LIHAT, tulis: true, fn: function (ctx, p) {
    wajibTulisOwner(ctx);
    var k = teks(p.key); if (RAHASIA_DASHBOARD.indexOf(k) < 0) throw galat('VALIDATION', 'Kunci tidak diizinkan.');
    var v = teks(p.value, 500); if (!v) return { berubah: false };
    if (v === '__HAPUS__') E().setProp(k, ''); else E().setProp(k, v);
    audit(ctx, 'ubah_rahasia', k, { aksi: v === '__HAPUS__' ? 'hapus' : 'ganti' });   // nilai TIDAK dicatat
    return { berubah: true, samaran: v === '__HAPUS__' ? '' : samar(v) };
  } });
  aksi('admin.template.save', { roles: OWNER_LIHAT, tulis: true, fn: function (ctx, p) {
    wajibTulisOwner(ctx);
    var t = db().get('TEMPLATES', teks(p.id)); if (!t) throw galat('NOT_FOUND', 'Template tidak ditemukan.');
    db().update('TEMPLATES', t.id, { title: teks(p.title || t.title, 80), body: teks(p.body, 1500), is_active: p.is_active === undefined ? t.is_active : !!p.is_active });
    audit(ctx, 'ubah_template', t.id, {}); return { ok: true };
  } });

  aksi('admin.catalog', { roles: OWNER_LIHAT, fn: function () {
    return { modules: db().all('MODULES').map(function (m) { var o = Object.assign({}, m); o.is_active = bool(m.is_active); o.is_qty_allowed = bool(m.is_qty_allowed); return o; })
      .sort(function (a, b) { return num(a.sort_order) - num(b.sort_order); }),
      tiers: db().all('TIERS'), presets: db().all('PRESETS').map(presetParsed).map(function (p) { p.is_active = bool(p.is_active); return p; }) };
  } });
  aksi('admin.module.save', { roles: OWNER_LIHAT, tulis: true, fn: function (ctx, p) {
    wajibTulisOwner(ctx);
    var r = p.row || {}, code = teks(r.code, 5).toUpperCase();
    if (!/^[A-F]\d{2}$/.test(code)) throw galat('VALIDATION', 'Kode modul format A01–F99.', { code: 'Contoh B10' });
    var harga = num(r.price_default), hari = num(r.days_default);
    if (harga <= 0 || hari <= 0) throw galat('VALIDATION', 'Harga & hari kerja harus lebih dari 0.');
    var KAT = { A: 'A. Fondasi & UI/UX', B: 'B. Operasional Inti', C: 'C. Komunikasi & Bayar', D: 'D. AI & Packaging', E: 'E. Mobile Native', F: 'F. Slot Kustom' };
    var patch = { code: code, category: code[0], category_label: KAT[code[0]], name: teks(r.name, 80), short_desc: teks(r.short_desc, 200), days_default: hari,
      price_min: num(r.price_min, harga), price_max: num(r.price_max, harga), price_default: harga, is_qty_allowed: !!r.is_qty_allowed,
      allowed_stacks: teks(r.allowed_stacks, 80), ad_badge_label: teks(r.ad_badge_label, 30), sort_order: num(r.sort_order, 99), is_active: r.is_active !== false };
    if (!patch.name) throw galat('VALIDATION', 'Nama modul wajib diisi.', { name: 'Wajib.' });
    var lama = db().get('MODULES', code);
    if (lama) db().update('MODULES', code, patch); else { patch.id = code; patch.requires_codes = ''; patch.conflicts_codes = ''; db().insert('MODULES', [patch]); }
    audit(ctx, lama ? 'ubah_modul' : 'tambah_modul', code, { harga: harga, hari: hari, aktif: patch.is_active });
    return { code: code };
  } });
  aksi('admin.tier.save', { roles: OWNER_LIHAT, tulis: true, fn: function (ctx, p) {
    wajibTulisOwner(ctx);
    var r = p.row || {}, t = db().get('TIERS', teks(r.id)); if (!t) throw galat('NOT_FOUND', 'Tier tidak ditemukan.');
    db().update('TIERS', t.id, { tier_label: teks(r.tier_label, 40) || t.tier_label, price_range_lbl: teks(r.price_range_lbl, 60), duration_lbl: teks(r.duration_lbl, 40),
      scope_summary: teks(r.scope_summary, 200), edu_note: teks(r.edu_note, 300) });
    audit(ctx, 'ubah_tier', t.id, {}); return { ok: true };
  } });
  aksi('admin.preset.save', { roles: OWNER_LIHAT, tulis: true, fn: function (ctx, p) {
    wajibTulisOwner(ctx);
    var r = p.row || {}, slug = teks(r.slug, 60).toLowerCase().replace(/[^a-z0-9-]/g, '-');
    if (!slug || !teks(r.title)) throw galat('VALIDATION', 'Slug & judul wajib diisi.');
    var arr = function (v) { return JSON.stringify(Array.isArray(v) ? v : json(v, [])); };
    var patch = { slug: slug, title: teks(r.title, 120), category: teks(r.category, 40), target_audience: teks(r.target_audience, 120), platform_slug: teks(r.platform_slug, 20),
      tier_level: num(r.tier_level, 1), commercial_model: teks(r.commercial_model, 10) || 'custom', default_modules: arr(r.default_modules), extra_buffer_pct: num(r.extra_buffer_pct),
      headline_hook: teks(r.headline_hook, 200), pain_points: arr(r.pain_points), before_after: arr(r.before_after), app_goals: arr(r.app_goals), usage_steps: arr(r.usage_steps),
      mockup_template: teks(r.mockup_template, 20) || 'pos_cafe', accent_color: teks(r.accent_color, 9) || '#7B5CE0', cover: teks(r.cover, 20) || 'devices',
      is_featured: !!r.is_featured, is_active: r.is_active !== false, sort_order: num(r.sort_order, 99) };
    var lama = db().get('PRESETS', slug);
    if (lama) db().update('PRESETS', slug, patch); else { patch.id = slug; patch.sim_count = 0; db().insert('PRESETS', [patch]); }
    audit(ctx, lama ? 'ubah_preset' : 'tambah_preset', slug, {}); return { slug: slug };
  } });

  aksi('admin.quotes', { roles: OWNER_LIHAT, fn: function (ctx) {
    var demo = ctx.u.role === 'demo_owner';
    return quotesAdmin(ctx).map(function (q) { var o = quoteAman(q, true); if (demo) { o.internal_cost = null; o.eff_daily = null; o.client_wa = ''; o.client_email = ''; } return o; })
      .sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; });
  } });
  aksi('admin.quote.update', { roles: OWNER_LIHAT, tulis: true, fn: function (ctx, p) {
    wajibTulisOwner(ctx);
    var q = cariQuote(p.code), patch = {}, x = p.patch || {};
    if (x.status && ['baru', 'dihubungi', 'demo', 'disetujui', 'deal', 'batal'].indexOf(x.status) > -1) patch.status = x.status;
    if (x.notes_internal !== undefined) patch.notes_internal = teks(x.notes_internal, 2000);
    if (x.is_locked !== undefined) patch.is_locked = !!x.is_locked;
    if (num(x.extend_days) > 0) patch.expires_at = tambahHari(tgl(q.expires_at) > E().now() ? tgl(q.expires_at) : E().now(), num(x.extend_days)).toISOString();
    db().update('QUOTES', q.id, patch);
    if (patch.status && q.client_user_id && patch.status !== q.status) notifApp(q.client_user_id, 'proposal', 'Status ' + q.code + ': ' + patch.status, q.project_title, '#/q/' + q.code);
    audit(ctx, 'ubah_penawaran', q.code, patch);
    return quoteAman(db().get('QUOTES', q.id), true);
  } });

  aksi('admin.users', { roles: OWNER_LIHAT, fn: function (ctx) {
    var demo = ctx.u.role === 'demo_owner', s = settings();
    return db().all('USERS').filter(function (u) { return u.status !== 'dihapus' && (!demo || bool(u.is_demo)); }).map(function (u) {
      var o = userPublik(u), k = kuota(u, s); o.kuota = k; o.last_seen = u.last_seen; if (demo) { o.email = ''; o.wa = ''; }
      o.jmlProposal = db().all('QUOTES').filter(function (q) { return q.client_user_id === u.id; }).length;
      o.kedaluwarsa = bool(u.is_demo) && tgl(u.demo_expires) < E().now();
      return o;
    }).sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; });
  } });
  aksi('admin.user.update', { roles: OWNER_LIHAT, tulis: true, fn: function (ctx, p) {
    wajibTulisOwner(ctx);
    var u = db().get('USERS', teks(p.id)); if (!u) throw galat('NOT_FOUND', 'Akun tidak ditemukan.');
    if (u.role === 'owner' && u.id === ctx.u.id && p.patch && p.patch.status && p.patch.status !== 'aktif') throw galat('VALIDATION', 'Tidak bisa menangguhkan akun Anda sendiri.');
    var x = p.patch || {}, patch = {};
    if (x.status && ['aktif', 'ditangguhkan'].indexOf(x.status) > -1) { patch.status = x.status; if (x.status === 'ditangguhkan') patch.kunci_sesi_sejak = E().now().getTime(); }
    ['quota_quotes', 'quota_exports', 'quota_ai'].forEach(function (k2) { if (x[k2] !== undefined) patch[k2] = x[k2] === '' ? '' : Math.max(0, num(x[k2])); });
    if (x.perpanjangDemoJam && bool(u.is_demo)) patch.demo_expires = tambahHari(E().now(), num(x.perpanjangDemoJam) / 24).toISOString();
    db().update('USERS', u.id, patch);
    audit(ctx, 'ubah_klien', u.id, patch);
    return userPublik(db().get('USERS', u.id));
  } });

  aksi('admin.billing', { roles: OWNER_LIHAT, fn: function (ctx) {
    var demo = ctx.u.role === 'demo_owner', users = {}, qsDemo = {};
    db().all('USERS').forEach(function (u) { users[u.id] = u; });
    db().all('QUOTES').forEach(function (q) { if (bool(q.is_demo)) qsDemo[q.code] = 1; });
    var t = db().all('TAGIHAN').filter(function (x) { return demo ? qsDemo[x.quote_code] : !qsDemo[x.quote_code]; }).map(function (x) { var o = tagihanView(x); var u = users[x.user_id] || {}; o.klien = u.nama || '-'; o.usaha = u.usaha || ''; return o; });
    var ids = {}; t.forEach(function (x) { ids[x.id] = 1; });
    var b = db().all('PEMBAYARAN').filter(function (x) { return ids[x.tagihan_id]; }).map(bayarView);
    var siap = quotesAdmin(ctx).filter(function (q) { return q.status === 'deal' || q.status === 'disetujui'; }).map(function (q) {
      var res = json(q.result, {}), sudah = {}; t.forEach(function (x) { if (x.quote_code === q.code) sudah[x.termin_ke] = x.status; });
      return { code: q.code, client_name: q.client_name, project_title: q.project_title, deal_total: num(q.deal_total), client_user_id: q.client_user_id, termin: (res.termin || []).map(function (tm) { tm.sudah = sudah[tm.ke] || ''; return tm; }) };
    });
    return { tagihan: t, pembayaran: b, siapTerbit: siap };
  } });
  aksi('admin.billing.issue', { roles: OWNER_LIHAT, tulis: true, fn: function (ctx, p) {
    wajibTulisOwner(ctx);
    var q = cariQuote(p.code), res = json(q.result, {}), s = settings(), dibuat = [];
    if (!q.client_user_id) throw galat('VALIDATION', 'Penawaran ini belum terhubung ke akun klien. Minta klien mendaftar, lalu buat ulang penawaran dari akunnya.');
    var u = db().get('USERS', q.client_user_id) || {};
    var sudah = {}; db().all('TAGIHAN').forEach(function (t) { if (t.quote_code === q.code && t.status !== 'Batal') sudah[num(t.termin_ke)] = 1; });
    (res.termin || []).forEach(function (tm) {
      if ((p.termin || []).indexOf(tm.ke) < 0 || sudah[tm.ke]) return;
      var row = { id: 'TGH-' + E().uuid().slice(0, 8).toUpperCase(), quote_code: q.code, user_id: q.client_user_id, kode: q.code + '-T' + tm.ke, nama: tm.label + ' · ' + q.project_title,
        termin_ke: tm.ke, jumlah: num(tm.amount), status: 'Belum Bayar', terbit: nowIso(), jatuh_tempo: tambahHari(E().now(), num(s.jatuh_tempo_hari, 7)).toISOString().slice(0, 10),
        lunas_at: '', grup: '', reminder: '', keterangan: teks(p.keterangan, 200) };
      db().insert('TAGIHAN', [row]); dibuat.push(row);
    });
    if (!dibuat.length) throw galat('VALIDATION', 'Tidak ada termin baru yang diterbitkan (mungkin sudah terbit).');
    var total = dibuat.reduce(function (a, t) { return a + num(t.jumlah); }, 0), nm = dibuat.map(function (t) { return t.nama; }).join(', ');
    antre('TAGIHAN_TERBIT', { nama: u.nama, hp: u.wa, email: u.email }, { nama: u.nama, tagihan: nm, harga: CC.harga.rupiah(total), jatuh_tempo: dibuat[0].jatuh_tempo, link: appUrl('tagihan'), kode: q.code });
    notifApp(u.id, 'tagihan', 'Tagihan terbit: ' + CC.harga.rupiah(total), nm, '#/tagihan');
    if (q.status !== 'deal') db().update('QUOTES', q.id, { status: 'deal' });
    audit(ctx, 'terbit_tagihan', q.code, { termin: p.termin, total: total });
    return { dibuat: dibuat.length, total: total };
  } });
  aksi('admin.billing.verify', { roles: OWNER_LIHAT, tulis: true, fn: function (ctx, p) {
    wajibTulisOwner(ctx);
    var grup = teks(p.grup), rows = db().all('PEMBAYARAN').filter(function (b) { return b.grup === grup && b.status === 'Menunggu'; });
    if (!rows.length) throw galat('NOT_FOUND', 'Tidak ada pembayaran menunggu di grup ini.');
    var terima = !!p.terima, no = '';
    if (terima) { var th = E().now().getFullYear(); no = 'KW-' + th + '-' + pad(E().seq('SEQ_KW_' + th), 6); }
    if (!terima && !teks(p.catatan)) throw galat('VALIDATION', 'Isi alasan penolakan.', { catatan: 'Wajib saat menolak.' });
    rows.forEach(function (b) {
      db().update('PEMBAYARAN', b.id, { status: terima ? 'Terverifikasi' : 'Ditolak', verified_by: ctx.u.email || ctx.u.id, verified_at: nowIso(), catatan: teks(p.catatan, 300), no_kwitansi: no });
      db().update('TAGIHAN', b.tagihan_id, terima ? { status: 'Lunas', lunas_at: nowIso() } : { status: 'Belum Bayar', grup: '' });
    });
    var u = db().get('USERS', rows[0].user_id) || {}, total = rows.reduce(function (a, b) { return a + num(b.jumlah); }, 0);
    var nm = rows.map(function (b) { return (db().get('TAGIHAN', b.tagihan_id) || {}).nama; }).join(', ');
    antre('PEMBAYARAN_VERIFIKASI', { nama: u.nama, hp: u.wa, email: u.email }, { nama: u.nama, tagihan: nm, harga: CC.harga.rupiah(total), status: terima ? 'DITERIMA ✅ — kwitansi ' + no : 'DITOLAK', catatan: teks(p.catatan), kode: no });
    notifApp(u.id, 'tagihan', terima ? 'Pembayaran diterima' : 'Pembayaran ditolak', terima ? 'Kwitansi ' + no + ' siap diunduh.' : teks(p.catatan), '#/tagihan');
    audit(ctx, terima ? 'verifikasi_bayar' : 'tolak_bayar', grup, { total: total, kwitansi: no });
    return { status: terima ? 'Terverifikasi' : 'Ditolak', no_kwitansi: no };
  } });
  aksi('admin.billing.cancel', { roles: OWNER_LIHAT, tulis: true, fn: function (ctx, p) {
    wajibTulisOwner(ctx);
    var t = db().get('TAGIHAN', teks(p.id)); if (!t) throw galat('NOT_FOUND', 'Tagihan tidak ditemukan.');
    if (['Belum Bayar', 'Terlambat'].indexOf(tagihanView(t).status) < 0) throw galat('VALIDATION', 'Hanya tagihan yang belum dibayar yang bisa dibatalkan.');
    db().update('TAGIHAN', t.id, { status: 'Batal' }); audit(ctx, 'batal_tagihan', t.kode, {}); return { ok: true };
  } });
  aksi('admin.billing.proof', { roles: OWNER, fn: function (ctx, p) {
    var b = db().all('PEMBAYARAN').filter(function (x) { return x.grup === teks(p.grup) && x.bukti_id; })[0];
    if (!b) throw galat('NOT_FOUND', 'Bukti tidak ditemukan.');
    return { dataUrl: E().readFile(b.bukti_id) };
  } });
  aksi('admin.receipt', { roles: OWNER_LIHAT, fn: function (ctx, p) { return kwitansiPayload(teks(p.grup)); } });

  aksi('admin.audit', { roles: OWNER, fn: function () {
    return db().all('AUDIT').sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; }).slice(0, 200);
  } });
  aksi('admin.antrean', { roles: OWNER, fn: function () {
    return db().all('ANTRIAN').sort(function (a, b) { return a.dibuat < b.dibuat ? 1 : -1; }).slice(0, 120).map(function (r) {
      return { id: r.id, kanal: r.kanal, tujuan: samar(r.tujuan), event: r.event, status: r.status, percobaan: num(r.percobaan), respon: String(r.respon || '').slice(0, 120), dibuat: r.dibuat, dikirim: r.dikirim };
    });
  } });

  /* =====================================================================
   * TUGAS HARIAN (dipanggil pemicu): tandai terlambat, pengingat H-3/H-0,
   * tutup sesi demo kedaluwarsa. Mengembalikan ringkasan.
   * ===================================================================== */
  CC.tugasHarian = function () {
    var now = E().now(), hariIni = now.toISOString().slice(0, 10), n = { pengingat: 0, terlambat: 0, demo: 0 };
    db().all('TAGIHAN').forEach(function (t) {
      if (t.status !== 'Belum Bayar' && t.status !== 'Terlambat' || !t.jatuh_tempo) return;
      var selisih = Math.round((tgl(t.jatuh_tempo + 'T00:00:00') - tgl(hariIni + 'T00:00:00')) / 86400000), kunci = selisih === 3 ? 'H3' : selisih === 0 ? 'H0' : '';
      if (selisih < 0 && t.status !== 'Terlambat') { db().update('TAGIHAN', t.id, { status: 'Terlambat' }); n.terlambat++; }
      if (kunci && String(t.reminder).indexOf(kunci) < 0) {
        var u = db().get('USERS', t.user_id) || {};
        antre('PENGINGAT_TAGIHAN', { nama: u.nama, hp: u.wa, email: u.email }, { nama: u.nama, tagihan: t.nama, harga: CC.harga.rupiah(num(t.jumlah)), jatuh_tempo: t.jatuh_tempo, link: appUrl('tagihan'), kode: t.kode });
        notifApp(u.id, 'tagihan', 'Pengingat jatuh tempo ' + (kunci === 'H0' ? 'hari ini' : '3 hari lagi'), t.nama, '#/tagihan');
        db().update('TAGIHAN', t.id, { reminder: (t.reminder ? t.reminder + ',' : '') + kunci }); n.pengingat++;
      }
    });
    db().all('USERS').forEach(function (u) {
      if (bool(u.is_demo) && u.status === 'aktif' && u.demo_expires && tgl(u.demo_expires) < now) {
        db().update('USERS', u.id, { status: 'kedaluwarsa' }); n.demo++;
        db().all('QUOTES').forEach(function (q) { if (q.client_user_id === u.id && q.status !== 'batal') db().update('QUOTES', q.id, { status: 'batal' }); });
      }
    });
    return n;
  };
})(CC);
