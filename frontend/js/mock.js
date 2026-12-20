/* =====================================================================
 * APM Estimator — ADAPTOR MEMORI (mode pratinjau lokal & uji Node)
 * Menjalankan logika-aksi.js yang SAMA dengan server, memakai memori
 * (+ localStorage di browser). Dipakai bila config.js GAS_API_URL kosong.
 * Keamanan di mode ini hanya simulasi — data tersimpan di browser Anda.
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};

(function (CC) {
  'use strict';
  function fnv(s) {   // hash cepat non-kriptografis (khusus mode lokal)
    var h1 = 0x811c9dc5, h2 = 0x01000193 ^ 0x5bd1e995; s = String(s);
    for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619); h2 = Math.imul(h2 ^ c, 2246822519); }
    return ((h1 >>> 0).toString(36) + (h2 >>> 0).toString(36));
  }
  function b64(s) { return (typeof btoa === 'function' ? btoa(unescape(encodeURIComponent(s))) : Buffer.from(s, 'utf8').toString('base64')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64(s) { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    return typeof atob === 'function' ? decodeURIComponent(escape(atob(s))) : Buffer.from(s, 'base64').toString('utf8'); }
  function uuid() { var d = Date.now() + Math.random() * 1e9; return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = (d + Math.random() * 16) % 16 | 0; d = Math.floor(d / 16); return (c === 'x' ? r : (r & 3 | 8)).toString(16); }); }

  CC.buatEnvMemori = function (opsi) {
    opsi = opsi || {};
    var st = opsi.store || { tabel: {}, props: {}, files: {} };
    var simpan = opsi.simpan || function () { };
    var nq = 0;
    function tab(t) { return st.tabel[t] = st.tabel[t] || []; }
    var env = {
      db: {
        all: function (t) { return tab(t).slice(); },
        get: function (t, id) { var r = tab(t); for (var i = 0; i < r.length; i++) if (r[i].id === id) return r[i]; return null; },
        insert: function (t, rows) { rows.forEach(function (r) { tab(t).push(JSON.parse(JSON.stringify(r))); }); simpan(st); },
        update: function (t, id, patch) { var r = env.db.get(t, id); if (!r) throw new Error('Baris ' + id + ' tidak ada di ' + t); Object.keys(patch).forEach(function (k) { r[k] = patch[k]; }); simpan(st); }
      },
      now: opsi.now || function () { return new Date(); },
      uuid: uuid,
      hmac: function (s, kunci) { if (!st.props[kunci]) st.props[kunci] = uuid(); return fnv(s + '|' + st.props[kunci]); },
      hashPass: function (p, salt) { var h = p; for (var i = 0; i < 50; i++) h = fnv(h + salt); return h; },
      b64url: b64, unb64url: unb64,
      prop: function (k) { return st.props[k] || ''; },
      setProp: function (k, v) { st.props[k] = String(v); simpan(st); },
      seq: function (k) { var n = Number(st.props[k] || 0) + 1; st.props[k] = String(n); simpan(st); return n; },
      lock: function (fn) { var cadangan = JSON.stringify(st); try { return fn(); } catch (e) { var lama = JSON.parse(cadangan); st.tabel = lama.tabel; st.props = lama.props; throw e; } },
      saveFile: function (dataUrl) { var id = 'F-' + uuid().slice(0, 8); st.files[id] = dataUrl; simpan(st); return id; },
      readFile: function (id) { return st.files[id] || ''; },
      ai: null,
      nq: function (n) { nq += n; }
    };
    env.store = st;
    return env;
  };

  /* Isi data awal (seed) + akun owner pratinjau */
  CC.seedMemori = function (env, owner) {
    var S = CC.seed, db = env.db;
    db.insert('SETTINGS', S.settings); db.insert('MODULES', S.modules); db.insert('TIERS', S.tiers);
    db.insert('PRESETS', S.presets); db.insert('TEMPLATES', S.templates);
    if (owner) {
      var salt = env.uuid();
      db.insert('USERS', [{ id: 'USR-OWNER', email: owner.email, nama: owner.nama || 'Owner', usaha: 'APM Digital', wa: '', role: 'owner', status: 'aktif', plan: 'owner',
        pass_hash: env.hashPass(owner.password, salt), salt: salt, is_demo: false, demo_expires: '', visual_mode: 'auto', gagal_login: 0, email_verified: true,
        created_at: env.now().toISOString(), last_seen: '' }]);
    }
  };

  /* Contoh data agar panel Owner di mode pratinjau tidak kosong (berlabel "Contoh") */
  CC.contohPratinjau = function (env) {
    CC.env = env; var P = function (a, p, t) { return CC.handle({ action: a, payload: p, token: t }); }, pres = CC.seed.presets;
    [['Sari (Contoh)', 'Bimbel Cerdas', '081211110001', 'sari.contoh@demo.local', 1, 'deal'], ['Andi (Contoh)', 'Kopi Senja', '081211110002', 'andi.contoh@demo.local', 0, 'dihubungi'], ['Rina (Contoh)', 'Klinik Sehat', '081211110003', 'rina.contoh@demo.local', 3, 'baru']].forEach(function (c) {
      var r = P('auth.register', { nama: c[0], usaha: c[1], wa: c[2], email: c[3], password: 'contoh123' }); if (!r.ok) return;
      var p = pres[c[4]], q = P('quote.create', { preset_slug: p.slug, input: { platform: p.platform_slug, tier: p.tier_level, model: p.commercial_model, modules: JSON.parse(p.default_modules) }, utm: c[4] ? 'ig-reels' : 'tiktok-ads' }, r.data.token);
      if (q.ok) { var row = env.db.all('QUOTES').filter(function (x) { return x.code === q.data.code; })[0]; env.db.update('QUOTES', row.id, { status: c[5], view_count: c[5] === 'baru' ? 0 : 3 }); }
    });
  };

  /* Pemasangan di browser: API.panggil diarahkan ke logika lokal */
  if (typeof window !== 'undefined') {
    var KUNCI = 'apm_pratinjau_v1';
    CC.pasangMock = function () {
      var store = null;
      try { store = JSON.parse(localStorage.getItem(KUNCI) || 'null'); } catch (e) { }
      var tunda = null;
      var env = CC.buatEnvMemori({ store: store || undefined, simpan: function (st) { clearTimeout(tunda); tunda = setTimeout(function () { try { localStorage.setItem(KUNCI, JSON.stringify(st)); } catch (e) { } }, 300); } });
      if (!store) { CC.seedMemori(env, { email: 'owner@demo.local', password: 'owner12345', nama: 'Owner Pratinjau' }); CC.contohPratinjau(env); try { localStorage.setItem(KUNCI, JSON.stringify(env.store)); } catch (e) { } }
      CC.env = env;
      CC.A['notif.kuras'] = { publik: true, fn: function () {   // simulasi pengiriman (mode lokal tidak mengirim WA/email sungguhan)
        var n = 0; env.db.all('ANTRIAN').forEach(function (r) { if (r.status === 'Antri') { env.db.update('ANTRIAN', r.id, { status: 'Terkirim', respon: 'simulasi pratinjau', dikirim: new Date().toISOString(), percobaan: 1 }); n++; } }); return { terkirim: n }; } };
      return function (req) {   // mensimulasikan doPost (termasuk batch & _sesudah)
        var t0 = Date.now(), res;
        if (req.action === 'batch') res = { ok: true, data: (req.payload.calls || []).slice(0, 10).map(function (c) { return CC.handle({ action: c.action, token: req.token, payload: c.payload || {} }); }) };
        else {
          var sesudah = req.payload && req.payload._sesudah; if (sesudah) delete req.payload._sesudah;
          res = CC.handle(req);
          if (res.ok && sesudah) { var tk = res.tokenBaru || (res.data && res.data.token) || req.token; res.sesudah = sesudah.map(function (c) { return CC.handle({ action: c[0], token: tk, payload: c[1] || {} }); }); }
        }
        res.ms = Date.now() - t0; res.v = 'pratinjau';
        return new Promise(function (ok) { setTimeout(function () { ok(JSON.parse(JSON.stringify(res))); }, 90 + Math.random() * 60); });
      };
    };
    CC.resetPratinjau = function () { try { localStorage.removeItem(KUNCI); } catch (e) { } };
  }
  if (typeof module !== 'undefined') module.exports = CC;
})(CC);
