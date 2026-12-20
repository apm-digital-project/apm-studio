/* =====================================================================
 * APM Estimator & Ad Mockup Studio — BACKEND REST API (Google Apps Script)
 * Pola: gas-pro-api (JSON murni) + gas-scale-turbo2 (cache 2 lapis, batch,
 * unit-of-work) + gas-rahasia-script-properties (semua rahasia di Script
 * Properties) + gas-notifikasi-wa-crm (antrean Fonnte/email)
 *
 * Berkas lain di proyek GAS yang sama:
 *   Logika_Harga.gs  — salinan frontend/js/logika-harga.js
 *   Seed.gs          — salinan frontend/js/seed.js
 *   Logika_Aksi.gs   — salinan frontend/js/logika-aksi.js
 *
 * Langkah pertama: jalankan setupAppEnvironment() sekali dari editor.
 * ===================================================================== */
var APP_VERSION = '1.0.0';
var APP_NAME = 'APM Estimator & Ad Mockup Studio';

/* ---------------- Pintu masuk REST ---------------- */
function doPost(e) {
  var t0 = Date.now(), req, res;
  try { req = JSON.parse(e.postData.contents); }
  catch (x) { return json_({ ok: false, error: { code: 'VALIDATION', message: 'Format permintaan tidak valid.' } }); }
  try {
    if (req.action === 'batch') {                                   // maks. 10 aksi BACA dalam 1 eksekusi
      var calls = (req.payload && req.payload.calls) || [];
      res = { ok: true, data: calls.slice(0, 10).map(function (c) {
        var a = aksi_(c.action);
        if (!a || a.tulis) return { ok: false, error: { code: 'VALIDATION', message: 'Batch hanya untuk aksi baca.' } };
        return jalankan_({ action: c.action, token: req.token, payload: c.payload || {} });
      }) };
    } else {
      var sesudah = req.payload && req.payload._sesudah;
      if (sesudah) delete req.payload._sesudah;
      res = jalankan_(req);
      if (res.ok && sesudah) res.sesudah = bacaSesudah_(sesudah, res, req.token);
    }
  } catch (err) {
    console.error('doPost ' + (req && req.action) + ': ' + err.stack);
    res = { ok: false, error: { code: err.code || 'SERVER', message: err.code ? err.message : 'Terjadi kesalahan server. Coba lagi.' } };
  }
  res.ms = Date.now() - t0; res.v = APP_VERSION;
  if (_NQ > 0) res.nq = _NQ;
  if (res.ms > 5000) console.warn('LAMBAT ' + (req && req.action) + ' ' + res.ms + ' ms');
  return json_(res);
}

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.w) return json_({ ok: true, data: hangatkan_(String(p.w)) });   // ping ringan dari frontend saat app dibuka
  return json_({ ok: true, data: { app: APP_NAME, versi: APP_VERSION, siap: !!prop_('SPREADSHEET_ID') } });
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function aksi_(nama) { pasangEnv_(); return CC.A[nama]; }
function galat_(code, message) { var e = new Error(message); e.code = code; return e; }

/* ---------------- Script Properties: baca sekali, tulis sekali (R2) ---------------- */
var PROPS = PropertiesService.getScriptProperties();
var _PROP = null, _PROP_UBAH = {};
function prop_(k, def) { if (!_PROP) _PROP = PROPS.getProperties(); var v = _PROP[k]; return v === undefined || v === null || v === '' ? (def === undefined ? '' : def) : v; }
function setProp_(k, v) { if (!_PROP) _PROP = PROPS.getProperties(); _PROP[k] = String(v); _PROP_UBAH[k] = String(v); }
function flushProp_() {
  var ubah = _PROP_UBAH; _PROP_UBAH = {};
  var hapus = Object.keys(ubah).filter(function (k) { return ubah[k] === ''; });
  hapus.forEach(function (k) { PROPS.deleteProperty(k); delete ubah[k]; });
  if (Object.keys(ubah).length) PROPS.setProperties(ubah);
}

/* ---------------- CacheX (nilai besar dipecah) & versi cache ---------------- */
var CacheX = {
  SZ: 90000,
  c: function () { return CacheService.getScriptCache(); },
  get: function (key) {
    try {
      var c = this.c(), head = c.get(key); if (head == null) return null;
      if (head.indexOf('__chunks:') !== 0) return JSON.parse(head);
      var n = +head.slice(9), keys = []; for (var i = 0; i < n; i++) keys.push(key + '#' + i);
      var parts = c.getAll(keys), s = '';
      for (var j = 0; j < n; j++) { if (parts[keys[j]] == null) return null; s += parts[keys[j]]; }
      return JSON.parse(s);
    } catch (e) { return null; }
  },
  put: function (key, val, ttl) {
    try {
      var s = JSON.stringify(val), c = this.c();
      if (s.length <= this.SZ) { c.put(key, s, ttl); return true; }
      var n = Math.ceil(s.length / this.SZ); if (n > 30) return false;
      var m = {}; for (var i = 0; i < n; i++) m[key + '#' + i] = s.substr(i * this.SZ, this.SZ);
      c.putAll(m, ttl); c.put(key, '__chunks:' + n, ttl); return true;
    } catch (e) { return false; }
  }
};
var _VERS = null;
function versi_(lingkup) {
  if (!_VERS) { var raw = CacheService.getScriptCache().get('vers'); _VERS = raw ? JSON.parse(raw) : {}; }
  if (!_VERS[lingkup]) { _VERS[lingkup] = Utilities.getUuid().slice(0, 8); CacheService.getScriptCache().put('vers', JSON.stringify(_VERS), 21600); }
  return _VERS[lingkup];
}
function naikkanVersi_(lingkup) {
  var c = CacheService.getScriptCache(), raw = c.get('vers'); _VERS = raw ? JSON.parse(raw) : {};
  lingkup.forEach(function (s) { _VERS[s] = Utilities.getUuid().slice(0, 8); });
  c.put('vers', JSON.stringify(_VERS), 21600);
}
/** Jalankan manual setelah Anda mengedit data langsung di Google Sheets. */
function bersihkanCache() { CacheService.getScriptCache().remove('vers'); _VERS = null; Logger.log('✅ Cache dibersihkan. Data terbaru dari Sheets akan dipakai.'); }

/* ---------------- Mesin DB: tabel di memori + unit-of-work + cache tabel (L1) ---------------- */
var _SS = null, _DB = {}, _PEND = {}, _NQ = 0;
function ss_() { if (!_SS) { var id = prop_('SPREADSHEET_ID'); if (!id) throw galat_('SETUP', 'Backend belum di-setup. Jalankan setupAppEnvironment() di editor Apps Script.'); _SS = SpreadsheetApp.openById(id); } return _SS; }
function sheet_(t) { var sh = ss_().getSheetByName(t); if (!sh) throw galat_('SETUP', 'Tab "' + t + '" tidak ada. Jalankan setupAppEnvironment() lagi.'); return sh; }
function keString_(v) {
  if (v instanceof Date) { var tz = Session.getScriptTimeZone(), jam = Utilities.formatDate(v, tz, 'HH:mm');
    return v.getFullYear() < 1901 ? jam : Utilities.formatDate(v, tz, jam === '00:00' ? 'yyyy-MM-dd' : "yyyy-MM-dd'T'HH:mm:ss"); }
  return v;
}
function muatTabel_(t) {
  if (_DB[t]) return _DB[t];
  var key = 't_' + t + '_' + versi_('tab_' + t), hit = CacheX.get(key);
  if (hit) { _DB[t] = { head: hit.head, rows: hit.rows, n0: hit.rows.length, idx: null }; return _DB[t]; }
  var sh = sheet_(t), last = sh.getLastRow(), lastCol = Math.max(1, sh.getLastColumn());
  var head = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(String);
  var vals = last > 1 ? sh.getRange(2, 1, last - 1, head.length).getValues() : [];
  var rows = vals.map(function (r) { var o = {}, kosong = true; head.forEach(function (h, j) { if (h) { o[h] = keString_(r[j]); if (o[h] !== '') kosong = false; } }); if (kosong) o.__kosong = true; return o; });
  _DB[t] = { head: head, rows: rows, n0: rows.length, idx: null };
  CacheX.put(key, { head: head, rows: rows }, 3600);
  return _DB[t];
}
function indeks_(t) { var d = muatTabel_(t); if (!d.idx || d.idxN !== d.rows.length) { d.idx = {}; d.rows.forEach(function (r, i) { if (r.id) d.idx[r.id] = i; }); d.idxN = d.rows.length; } return d.idx; }
function sel_(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'object') v = JSON.stringify(v);
  if (typeof v === 'string' && /^[=+\-@]/.test(v) && !/^-?\d/.test(v)) v = "'" + v;   // anti formula injection
  return v;
}
var DB = {
  all: function (t) { return muatTabel_(t).rows.filter(function (r) { return !r.__kosong; }); },
  get: function (t, id) { var i = indeks_(t)[id]; return i === undefined ? null : muatTabel_(t).rows[i]; },
  insert: function (t, rows) { var d = muatTabel_(t), p = _PEND[t] = _PEND[t] || { tambah: [], ubah: {} }; rows.forEach(function (r) { d.rows.push(r); p.tambah.push(r); }); },
  update: function (t, id, patch) {
    var d = muatTabel_(t), i = indeks_(t)[id]; if (i === undefined) throw new Error('Baris ' + id + ' tidak ada di ' + t + '.');
    Object.keys(patch).forEach(function (k) { d.rows[i][k] = patch[k]; });
    var p = _PEND[t] = _PEND[t] || { tambah: [], ubah: {} };
    if (i < d.n0) p.ubah[i] = 1;
  }
};
function flush_() {
  var ubahTab = [];
  Object.keys(_PEND).forEach(function (t) {
    var p = _PEND[t], d = _DB[t], sh = sheet_(t), head = d.head;
    var baris = function (r) { return head.map(function (c) { return c ? sel_(r[c]) : ''; }); };
    var idx = Object.keys(p.ubah).map(Number).sort(function (a, b) { return a - b; }), i = 0;
    while (i < idx.length) {
      var a = idx[i], b = a;
      while (i + 1 < idx.length && idx[i + 1] - b <= 1) { i++; b = idx[i]; }
      sh.getRange(a + 2, 1, b - a + 1, head.length).setValues(d.rows.slice(a, b + 1).map(baris));
      i++;
    }
    if (p.tambah.length) {
      var mulai = d.n0 + 2, perlu = mulai + p.tambah.length - 1, maks = sh.getMaxRows();
      if (perlu > maks) sh.insertRowsAfter(maks, perlu - maks + 500);
      sh.getRange(mulai, 1, p.tambah.length, head.length).setValues(p.tambah.map(baris));
      d.n0 = d.rows.length;
    }
    ubahTab.push(t);
  });
  if (ubahTab.length) {
    naikkanVersi_(ubahTab.map(function (t) { return 'tab_' + t; }).concat(['data']));
    ubahTab.forEach(function (t) { var d = _DB[t]; CacheX.put('t_' + t + '_' + versi_('tab_' + t), { head: d.head, rows: d.rows }, 3600); });   // write-through
  }
  _PEND = {};
  flushProp_();
}

/* ---------------- Lock pendek (hanya untuk tulis) ---------------- */
function kunci_(fn) {
  var l = LockService.getScriptLock();
  if (!l.tryLock(20000)) throw galat_('SERVER_BUSY', 'Server sedang sibuk. Mencoba ulang otomatis…');
  try { _DB = {}; _VERS = null; _PROP = null; var r = fn(); flush_(); return r; }
  catch (e) { _PEND = {}; _DB = {}; _PROP_UBAH = {}; throw e; }
  finally { l.releaseLock(); }
}
function kunciDanFlush_() { var l = LockService.getScriptLock(); if (!l.tryLock(15000)) { _PEND = {}; return; } try { flush_(); } finally { l.releaseLock(); } }

/* ---------------- Cache respons per pengguna (L2) ---------------- */
var CACHE_AKSI = { 'pub.boot': 1, 'auth.boot': 1, 'quote.mine': 1, 'saved.list': 1, 'notif.list': 1, 'billing.mine': 1, 'ad.mine': 1,
  'admin.dash': 1, 'admin.catalog': 1, 'admin.quotes': 1, 'admin.users': 1, 'admin.billing': 1, 'admin.settings': 1 };
function jalankan_(req) {
  pasangEnv_();
  var a = CC.A[req.action], p = req.payload || {}, kunci = null, sesi = {};
  if (a && !a.tulis && CACHE_AKSI[req.action] && !p._fresh) {
    var uid = 'publik';
    if (!a.publik) { var u = CC.verifikasiToken(req.token, sesi); if (!u) return CC.handle(req); uid = u.id; }
    kunci = 'r_' + versi_('data') + '_' + uid + '_' + req.action + '_' + hashPendek_(JSON.stringify(p));
    var hit = CacheX.get(kunci);
    if (hit) { hit.cached = true; if (sesi.tokenBaru) hit.tokenBaru = sesi.tokenBaru; return hit; }
  }
  delete p._fresh; delete p.__pra;                                       // __pra tidak boleh dikirim klien
  if (a && a.pra) { req.payload = p; p.__pra = a.pra(p); }                // kerja lambat (Drive) DI LUAR lock
  var res = CC.handle(req);
  if (kunci && res.ok) { var s = {}; Object.keys(res).forEach(function (k) { if (k !== 'tokenBaru') s[k] = res[k]; }); CacheX.put(kunci, s, 300); }
  if (Object.keys(_PEND).length || Object.keys(_PROP_UBAH).length) kunciDanFlush_();   // aksi baca yang mencatat (view count, kuota AI)
  return res;
}
function hashPendek_(s) { return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, s)).slice(0, 16); }
function bacaSesudah_(daftar, res, tokenAwal) {
  var token = res.tokenBaru || (res.data && res.data.token) || tokenAwal;
  return (daftar || []).slice(0, 6).map(function (c) {
    var a = aksi_(c[0]);
    if (!a || a.tulis) return { ok: false, error: { code: 'VALIDATION', message: '_sesudah hanya untuk aksi baca.' } };
    return jalankan_({ action: c[0], token: token, payload: c[1] || {} });
  });
}

/* ---------------- Kriptografi & rahasia (gas-rahasia-script-properties) ---------------- */
function acak_(n) {
  var huruf = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', s = '';
  while (s.length < n) Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Math.random()).forEach(function (b) { if (s.length < n) s += huruf[(b & 0xff) % huruf.length]; });
  return s;
}
function rahasia_(nama) { var s = prop_(nama); if (!s) { s = acak_(64); setProp_(nama, s); flushProp_(); } return s; }
function hmac_(s, nama) { return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s, rahasia_(nama || 'SESSION_SECRET'))).replace(/=+$/, ''); }
function hashPass_(pass, salt) {   // HMAC iteratif + salt per user + PEPPER di Script Properties
  var h = String(pass), pepper = rahasia_('PEPPER');
  for (var i = 0; i < 120; i++) h = Utilities.base64Encode(Utilities.computeHmacSha256Signature(h + salt, pepper));
  return h;
}
function b64url_(s) { return Utilities.base64EncodeWebSafe(s, Utilities.Charset.UTF_8).replace(/=+$/, ''); }
function unb64url_(s) { while (s.length % 4) s += '='; return Utilities.newBlob(Utilities.base64DecodeWebSafe(s)).getDataAsString('UTF-8'); }

/* ---------------- Adaptor CC.env untuk server ---------------- */
var _ENV_SIAP = false;
function pasangEnv_() {
  if (_ENV_SIAP) return; _ENV_SIAP = true;
  CC.env = {
    db: DB,
    now: function () { return new Date(); },
    uuid: function () { return Utilities.getUuid(); },
    hmac: hmac_, hashPass: hashPass_, b64url: b64url_, unb64url: unb64url_,
    prop: function (k) { return prop_(k); },
    setProp: function (k, v) { setProp_(k, v); },
    seq: function (k) { var n = Number(prop_(k, 0)) + 1; setProp_(k, n); return n; },   // aman: dipanggil di dalam kunci_
    lock: kunci_,
    saveFile: simpanBerkas_, readFile: bacaBerkas_,
    ai: panggilAI_,
    nq: function (n) { _NQ += n; setProp_('ANTRIAN_ADA', '1'); }
  };
  // Aksi khusus server
  CC.A['notif.kuras'] = { publik: true, fn: function () { return { terkirim: prosesAntrean_() }; } };
  CC.A['billing.submitProof'].pra = function (p) {    // simpan bukti ke Drive sebelum masuk lock
    if (!p.bukti || String(p.bukti).indexOf('data:image') !== 0 || String(p.bukti).length > 4500000) return null;
    return simpanBerkasLangsung_(p.bukti, 'bukti_' + Date.now());
  };
}
function simpanBerkas_(dataUrl, nama) { return simpanBerkasLangsung_(dataUrl, nama); }
function simpanBerkasLangsung_(dataUrl, nama) {
  var m = String(dataUrl).match(/^data:([^;]+);base64,(.+)$/); if (!m) throw galat_('VALIDATION', 'Format berkas tidak valid.');
  var folder = DriveApp.getFolderById(prop_('BUKTI_FOLDER_ID'));
  var f = folder.createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], nama + '.' + (m[1].split('/')[1] || 'jpg')));
  return f.getId();
}
function bacaBerkas_(id) { var b = DriveApp.getFileById(id).getBlob(); return 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes()); }

/* AI Copywriter via UrlFetch (kunci API di Script Properties, tidak pernah ke frontend) */
function panggilAI_(prompt) {
  try {
    var penyedia = 'gemini', model = 'gemini-2.0-flash';
    DB.all('SETTINGS').forEach(function (r) { if (r.key === 'ai_provider' && r.value) penyedia = r.value; if (r.key === 'ai_model' && r.value) model = r.value; });
    if (penyedia === 'openrouter' && prop_('OPENROUTER_API_KEY')) {
      var r1 = UrlFetchApp.fetch('https://openrouter.ai/api/v1/chat/completions', { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
        headers: { Authorization: 'Bearer ' + prop_('OPENROUTER_API_KEY') }, payload: JSON.stringify({ model: model, messages: [{ role: 'user', content: prompt }] }) });
      if (r1.getResponseCode() !== 200) return null;
      return JSON.parse(r1.getContentText()).choices[0].message.content;
    }
    var key = prop_('GEMINI_API_KEY'); if (!key) return null;
    var r2 = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: { 'x-goog-api-key': key },
      payload: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.9, responseMimeType: 'application/json' } }) });
    if (r2.getResponseCode() !== 200) { console.warn('AI ' + r2.getResponseCode()); return null; }
    return JSON.parse(r2.getContentText()).candidates[0].content.parts[0].text;
  } catch (e) { console.warn('AI gagal: ' + e.message); return null; }
}

/* ---------------- Antrean notifikasi (Fonnte WA + MailApp) ---------------- */
function prosesAntrean_() {
  if (prop_('ANTRIAN_ADA') !== '1') return 0;
  var c = CacheService.getScriptCache(); if (c.get('antrean_jalan')) return 0; c.put('antrean_jalan', '1', 90);   // cegah dua pemroses bersamaan
  try {
    pasangEnv_();
    var antri = DB.all('ANTRIAN').filter(function (r) { return r.status === 'Antri' && Number(r.percobaan || 0) < 3; }).slice(0, 30);
    if (!antri.length) { setProp_('ANTRIAN_ADA', ''); flushProp_(); return 0; }
    var token = prop_('FONNTE_TOKEN'), hasil = {};
    var wa = antri.filter(function (r) { return r.kanal === 'WA'; });
    if (wa.length && token) {
      var req = wa.map(function (r) { return { url: 'https://api.fonnte.com/send', method: 'post', muteHttpExceptions: true, headers: { Authorization: token },
        payload: { target: String(r.tujuan), message: r.pesan, countryCode: '62' } }; });
      try { UrlFetchApp.fetchAll(req).forEach(function (res, i) {
        var ok = false, t = res.getContentText(); try { ok = JSON.parse(t).status === true; } catch (e) { }
        hasil[wa[i].id] = { ok: ok, respon: t.slice(0, 200) };
      }); } catch (e) { wa.forEach(function (r) { hasil[r.id] = { ok: false, respon: e.message }; }); }
    } else wa.forEach(function (r) { hasil[r.id] = { ok: false, respon: 'Token Fonnte belum dipasang', batal: true }; });
    antri.filter(function (r) { return r.kanal === 'EMAIL'; }).forEach(function (r) {
      try { MailApp.sendEmail({ to: r.tujuan, subject: r.subjek, body: r.pesan, name: 'APM Digital' }); hasil[r.id] = { ok: true, respon: 'terkirim' }; }
      catch (e) { hasil[r.id] = { ok: false, respon: e.message }; }
    });
    var n = 0;
    kunci_(function () {
      Object.keys(hasil).forEach(function (id) {
        var r = DB.get('ANTRIAN', id), h = hasil[id]; if (!r) return;
        var coba = Number(r.percobaan || 0) + 1;
        DB.update('ANTRIAN', id, { status: h.ok ? 'Terkirim' : (h.batal || coba >= 3 ? 'Gagal' : 'Antri'), percobaan: coba, respon: h.respon, dikirim: h.ok ? new Date().toISOString() : '' });
        if (h.ok) n++;
      });
      if (!DB.all('ANTRIAN').some(function (r) { return r.status === 'Antri'; })) setProp_('ANTRIAN_ADA', '');
    });
    return n;
  } finally { c.remove('antrean_jalan'); }
}

/* ---------------- Hangatkan & pemicu ---------------- */
function hangatkan_(lingkup) {
  var c = CacheService.getScriptCache(), flag = 'warm_' + lingkup;
  if (c.get(flag)) return 'lewati'; c.put(flag, '1', lingkup === 'tick' ? 50 : 60);
  try { pasangEnv_(); ['SETTINGS', 'MODULES', 'PRESETS', 'TIERS', 'USERS', 'QUOTES'].forEach(function (t) { muatTabel_(t); }); return 'ok'; }
  catch (e) { return 'belum-setup'; }
}
/** Pemicu tiap 1 menit: kirim antrean notifikasi + hangatkan cache. */
function pemicuMenit() { try { prosesAntrean_(); } catch (e) { console.error('antrean: ' + e.message); } if (prop_('KEEP_WARM', 'on') !== 'off') hangatkan_('tick'); }
/** Pemicu harian (07.00): tandai tagihan terlambat, pengingat H-3/H-0, tutup demo kedaluwarsa. */
function pemicuHarian() {
  pasangEnv_();
  var n = kunci_(function () { return CC.tugasHarian(); });
  Logger.log('Tugas harian: ' + JSON.stringify(n));
  try { prosesAntrean_(); } catch (e) { }
}

/* =====================================================================
 * SETUP IDEMPOTEN + MIGRASI SKEMA (aman dijalankan berulang, R10)
 * ===================================================================== */
function setupAppEnvironment() {
  pasangEnv_();
  var log = [];
  // 1. Folder & spreadsheet (dibuat hanya bila belum ada)
  if (!prop_('SPREADSHEET_ID')) {
    var root = DriveApp.createFolder('📁 ' + APP_NAME), bukti = root.createFolder('📂 Bukti Transfer');
    var ss = SpreadsheetApp.create('🗃️ Database — ' + APP_NAME);
    DriveApp.getFileById(ss.getId()).moveTo(root);
    setProp_('SPREADSHEET_ID', ss.getId()); setProp_('ROOT_FOLDER_ID', root.getId()); setProp_('BUKTI_FOLDER_ID', bukti.getId()); flushProp_();
    log.push('Spreadsheet & folder dibuat: ' + ss.getUrl());
  } else log.push('Spreadsheet sudah ada (tidak dibuat ulang).');
  _SS = null;
  // 2. Tab & kolom (migrasi berbasis nama header: kolom baru ditambah di kanan, data lama tidak disentuh)
  migrasiSkema_(log);
  // 3. Rahasia internal dibangkitkan otomatis (tidak menimpa yang sudah ada)
  ['SESSION_SECRET', 'QR_SECRET', 'PEPPER'].forEach(function (k) { if (!prop_(k)) { setProp_(k, acak_(64)); log.push('Rahasia ' + k + ' dibuat.'); } });
  flushProp_();
  // 4. Data awal: hanya baris yang BELUM ada (berdasarkan id) yang ditambahkan
  bersihkanCache();
  kunci_(function () {
    var S = CC.seed, tambah = function (t, rows) { var ada = {}; DB.all(t).forEach(function (r) { ada[r.id] = 1; }); var baru = rows.filter(function (r) { return !ada[r.id]; }); if (baru.length) DB.insert(t, baru); return baru.length; };
    log.push('Seed SETTINGS +' + tambah('SETTINGS', S.settings) + ', MODULES +' + tambah('MODULES', S.modules) + ', TIERS +' + tambah('TIERS', S.tiers) +
      ', PRESETS +' + tambah('PRESETS', S.presets) + ', TEMPLATES +' + tambah('TEMPLATES', S.templates));
    // 5. Akun Owner pertama (sekali saja)
    if (!DB.all('USERS').some(function (u) { return u.role === 'owner'; })) {
      var email = Session.getEffectiveUser().getEmail() || 'owner@apm.local', sandi = acak_(14), salt = Utilities.getUuid();
      DB.insert('USERS', [{ id: 'USR-OWNER', email: email.toLowerCase(), nama: 'Owner', usaha: 'APM Digital', wa: '', role: 'owner', status: 'aktif', plan: 'owner',
        pass_hash: hashPass_(sandi, salt), salt: salt, is_demo: false, demo_expires: '', visual_mode: 'auto', gagal_login: 0, email_verified: true, created_at: new Date().toISOString(), last_seen: '' }]);
      log.push('🔐 AKUN OWNER (catat sekarang — hanya tampil sekali): email ' + email + ' | sandi ' + sandi);
    }
  });
  // 6. Pemicu waktu
  pasangPemicu_(log);
  bersihkanCache();
  log.forEach(function (l) { Logger.log(l); });
  Logger.log('✅ Setup selesai. Lanjut: Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).');
}
function migrasiSkema_(log) {
  var ss = ss_();
  Object.keys(CC.SKEMA).forEach(function (t) {
    var kol = CC.SKEMA[t], sh = ss.getSheetByName(t);
    if (!sh) {
      sh = ss.insertSheet(t); sh.getRange(1, 1, 1, kol.length).setValues([kol]);
      sh.getRange(1, 1, sh.getMaxRows(), kol.length).setNumberFormat('@');   // semua teks: angka 0 di depan & tanggal aman
      sh.setFrozenRows(1); sh.getRange(1, 1, 1, kol.length).setFontWeight('bold').setBackground('#2B1F6B').setFontColor('#FFFFFF');
      log.push('Tab ' + t + ' dibuat (' + kol.length + ' kolom).');
    } else {
      var head = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0].map(String);
      var kurang = kol.filter(function (k) { return head.indexOf(k) < 0; });
      if (kurang.length) {
        var mulai = head.filter(String).length + 1;
        sh.getRange(1, mulai, 1, kurang.length).setValues([kurang]).setFontWeight('bold').setBackground('#2B1F6B').setFontColor('#FFFFFF');
        sh.getRange(1, mulai, sh.getMaxRows(), kurang.length).setNumberFormat('@');
        log.push('Tab ' + t + ': kolom baru ' + kurang.join(', '));
      }
    }
  });
  var awal = ss.getSheetByName('Sheet1') || ss.getSheetByName('Lembar1');
  if (awal && ss.getSheets().length > 1 && awal.getLastRow() === 0) ss.deleteSheet(awal);
}
function pasangPemicu_(log) {
  var ada = ScriptApp.getProjectTriggers().map(function (t) { return t.getHandlerFunction(); });
  if (ada.indexOf('pemicuMenit') < 0) { ScriptApp.newTrigger('pemicuMenit').timeBased().everyMinutes(1).create(); log.push('Pemicu tiap 1 menit dipasang.'); }
  if (ada.indexOf('pemicuHarian') < 0) { ScriptApp.newTrigger('pemicuHarian').timeBased().everyDays(1).atHour(7).create(); log.push('Pemicu harian 07.00 dipasang.'); }
}

/* ---------------- Utilitas pemeliharaan (jalankan dari editor) ---------------- */
/** Membuat sandi baru untuk akun Owner (sandi tampil sekali di Log). */
function resetSandiOwner() {
  pasangEnv_();
  kunci_(function () {
    var o = DB.all('USERS').filter(function (u) { return u.role === 'owner'; })[0]; if (!o) throw new Error('Akun owner belum ada. Jalankan setupAppEnvironment().');
    var sandi = acak_(14), salt = Utilities.getUuid();
    DB.update('USERS', o.id, { pass_hash: hashPass_(sandi, salt), salt: salt, gagal_login: 0, kunci_sampai: '', kunci_sesi_sejak: Date.now(), status: 'aktif' });
    Logger.log('🔐 Sandi Owner baru: ' + o.email + ' | ' + sandi);
  });
}
/** Mengakhiri semua sesi login (semua token lama tidak berlaku). */
function rotasiSecretSesi() { setProp_('SESSION_SECRET', acak_(64)); flushProp_(); bersihkanCache(); Logger.log('✅ SESSION_SECRET dirotasi — semua pengguna perlu masuk ulang.'); }
/** Matikan pemanasan otomatis untuk menghemat kuota pemicu. */
function matikanKeepWarm() { setProp_('KEEP_WARM', 'off'); flushProp_(); Logger.log('KEEP_WARM = off'); }

/**
 * Migrasi/sinkronisasi dari spreadsheet versi lama (gas-migrasi-database).
 * Spreadsheet lama hanya DIBACA. Cocok berdasarkan nama kolom & id (idempoten).
 * Contoh: migrasiDariSpreadsheetLama('ID_LAMA', true)  → dry-run (hanya menghitung)
 *         migrasiDariSpreadsheetLama('ID_LAMA', false) → menulis
 */
function migrasiDariSpreadsheetLama(idAtauUrl, dryRun) {
  if (dryRun === undefined) dryRun = true;
  pasangEnv_();
  var m = String(idAtauUrl).match(/\/d\/([A-Za-z0-9_-]{20,})/), id = m ? m[1] : String(idAtauUrl).trim();
  if (id === prop_('SPREADSHEET_ID')) throw new Error('Itu spreadsheet aplikasi BARU. Masukkan ID spreadsheet LAMA.');
  var src = SpreadsheetApp.openById(id), ringkas = {};
  var LINDUNGI = { USERS: ['role', 'status', 'quota_quotes', 'quota_exports', 'quota_ai'], SETTINGS: ['value'] };   // keputusan di app baru tidak ditimpa
  kunci_(function () {
    Object.keys(CC.SKEMA).forEach(function (t) {
      var sh = src.getSheetByName(t); if (!sh || sh.getLastRow() < 2) return;
      var v = sh.getDataRange().getValues(), h = v[0].map(String), res = { tambah: 0, ubah: 0, lewati: 0 };
      v.slice(1).forEach(function (r) {
        var o = {}; h.forEach(function (k, i) { if (k && CC.SKEMA[t].indexOf(k) > -1) o[k] = keString_(r[i]); });
        if (!o.id) { res.lewati++; return; }
        var ada = DB.get(t, o.id);
        if (!ada) { if (!dryRun) DB.insert(t, [o]); res.tambah++; return; }
        var patch = {}; Object.keys(o).forEach(function (k) { if (k !== 'id' && (LINDUNGI[t] || []).indexOf(k) < 0 && o[k] !== '' && String(ada[k]) !== String(o[k])) patch[k] = o[k]; });
        if (Object.keys(patch).length) { if (!dryRun) DB.update(t, o.id, patch); res.ubah++; } else res.lewati++;
      });
      ringkas[t] = res;
    });
    if (dryRun) _PEND = {};
  });
  Logger.log((dryRun ? '🔎 DRY-RUN (belum menulis): ' : '✅ Migrasi selesai: ') + JSON.stringify(ringkas, null, 1));
  return ringkas;
}
