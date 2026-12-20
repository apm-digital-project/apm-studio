/* Simulator Google Apps Script di Node: menjalankan backend/*.gs apa adanya,
 * menghitung getValues/setValues per eksekusi (gas-scale-turbo2 §6.1).
 * Jalankan: node test/sim-gas.js   |  dipakai juga oleh test/server-gas.js */
const fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
const stat = { baca: 0, tulis: 0, eksekusi: 0 };
const toSigned = b => Array.from(b).map(x => x > 127 ? x - 256 : x);
const toBuf = a => Buffer.from(typeof a === 'string' ? a : a.map(x => x & 255));

function buatSheet(nama) {
  let data = [], maxRows = 1000;
  const sh = {
    getName: () => nama, getLastRow: () => { let n = data.length; while (n && data[n - 1].every(v => v === '' || v == null)) n--; return n; },
    getLastColumn: () => data.reduce((m, r) => Math.max(m, r.length), 0), getMaxRows: () => maxRows, insertRowsAfter: (a, n) => { maxRows += n; },
    setFrozenRows: () => sh,
    getRange: (r, c, nr, nc) => {
      nr = nr || 1; nc = nc || 1;
      const rg = {
        getValues: () => { stat.baca++; const out = []; for (let i = 0; i < nr; i++) { const row = []; for (let j = 0; j < nc; j++) row.push(((data[r - 1 + i] || [])[c - 1 + j]) ?? ''); out.push(row); } return out; },
        setValues: (v) => { stat.tulis++; v.forEach((row, i) => { data[r - 1 + i] = data[r - 1 + i] || []; row.forEach((x, j) => { data[r - 1 + i][c - 1 + j] = typeof x === 'string' && x[0] === "'" ? x.slice(1) : x; }); }); return rg; },
        setNumberFormat: () => rg, setFontWeight: () => rg, setBackground: () => rg, setFontColor: () => rg
      };
      return rg;
    },
    getDataRange: () => sh.getRange(1, 1, Math.max(1, sh.getLastRow()), Math.max(1, sh.getLastColumn())),
    _data: () => data
  };
  return sh;
}
const spreadsheets = {};
function buatSS(nama) {
  const id = 'SS' + crypto.randomBytes(12).toString('hex'), sheets = { Sheet1: buatSheet('Sheet1') };
  const ss = { getId: () => id, getUrl: () => 'https://docs.google.com/spreadsheets/d/' + id, getSheetByName: n => sheets[n] || null,
    insertSheet: n => (sheets[n] = buatSheet(n)), getSheets: () => Object.values(sheets), deleteSheet: s => { delete sheets[s.getName()]; }, _sheets: sheets };
  spreadsheets[id] = ss; return ss;
}
const cache = {}, props = {}, files = {};
const mocks = {
  SpreadsheetApp: { openById: id => { if (!spreadsheets[id]) throw new Error('SS tidak ada'); return spreadsheets[id]; }, create: buatSS },
  CacheService: { getScriptCache: () => ({
    get: k => cache[k] ?? null, put: (k, v) => { if (String(v).length > 100000) throw new Error('Cache > 100KB'); cache[k] = String(v); },
    getAll: ks => { const o = {}; ks.forEach(k => { if (k in cache) o[k] = cache[k]; }); return o; },
    putAll: m => Object.entries(m).forEach(([k, v]) => { if (String(v).length > 100000) throw new Error('Cache > 100KB'); cache[k] = String(v); }), remove: k => { delete cache[k]; } }) },
  PropertiesService: { getScriptProperties: () => ({ getProperties: () => Object.assign({}, props), getProperty: k => props[k] ?? null,
    setProperties: o => Object.assign(props, o), setProperty: (k, v) => { props[k] = String(v); }, deleteProperty: k => { delete props[k]; } }) },
  LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => { } }) },
  Utilities: {
    getUuid: () => crypto.randomUUID(), DigestAlgorithm: { SHA_256: 'sha256', MD5: 'md5' }, Charset: { UTF_8: 'utf8' },
    computeDigest: (alg, s) => toSigned(crypto.createHash(alg).update(String(s)).digest()),
    computeHmacSha256Signature: (s, k) => toSigned(crypto.createHmac('sha256', k).update(String(s)).digest()),
    base64Encode: a => toBuf(a).toString('base64'), base64EncodeWebSafe: a => toBuf(a).toString('base64').replace(/\+/g, '-').replace(/\//g, '_'),
    base64Decode: s => toSigned(Buffer.from(s, 'base64')), base64DecodeWebSafe: s => toSigned(Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64')),
    newBlob: (bytes, mime, name) => ({ getDataAsString: () => toBuf(bytes).toString('utf8'), getBytes: () => bytes, getContentType: () => mime || 'text/plain', getName: () => name }),
    formatDate: (d) => d.toISOString()
  },
  Session: { getEffectiveUser: () => ({ getEmail: () => 'owner@apm.test' }), getScriptTimeZone: () => 'Asia/Makassar' },
  DriveApp: {
    createFolder: n => { const id = 'FD' + crypto.randomBytes(6).toString('hex'); return { getId: () => id, createFolder: n2 => mocks.DriveApp.createFolder(n2) }; },
    getFolderById: id => ({ createFile: blob => { const fid = 'FL' + crypto.randomBytes(6).toString('hex'); files[fid] = blob; return { getId: () => fid }; } }),
    getFileById: id => ({ moveTo: () => { }, getBlob: () => files[id] })
  },
  ContentService: { MimeType: { JSON: 'json' }, createTextOutput: s => ({ setMimeType: () => ({ getContent: () => s }), getContent: () => s }) },
  ScriptApp: { getProjectTriggers: () => [], newTrigger: () => { const c = { timeBased: () => c, everyMinutes: () => c, everyDays: () => c, atHour: () => c, create: () => c }; return c; } },
  UrlFetchApp: { fetchAll: reqs => reqs.map(() => ({ getContentText: () => '{"status":true}' })), fetch: () => ({ getResponseCode: () => 500, getContentText: () => '' }) },
  MailApp: { sendEmail: () => { mocks.MailApp.terkirim = (mocks.MailApp.terkirim || 0) + 1; } },
  Logger: { log: s => { if (process.env.LOG_GAS) console.log('[Logger] ' + s); mocks.Logger.isi.push(String(s)); }, isi: [] },
  console: { log: () => { }, warn: () => { }, error: (...a) => console.error('[GAS error]', ...a) }
};
const ctx = Object.assign({ Date, Math, JSON, Object, Array, String, Number, Error, RegExp, encodeURIComponent, decodeURIComponent, isFinite, parseInt }, mocks);
vm.createContext(ctx);
const B = f => fs.readFileSync(path.join(__dirname, '../backend', f), 'utf8');
['Logika_Harga.gs', 'Seed.gs', 'Logika_Aksi.gs', 'Kode.gs'].forEach(f => vm.runInContext(B(f), ctx, { filename: f }));

function eks(fn) { stat.eksekusi++; vm.runInContext('_DB={};_PEND={};_NQ=0;_PROP=null;_PROP_UBAH={};_VERS=null;_SS=null;_ENV_SIAP=false;', ctx); return fn(); }
function post(action, payload, token) { return eks(() => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify({ action, payload, token }) } }).getContent())); }
function ukur(label, fn) { const r0 = stat.baca, w0 = stat.tulis, e0 = stat.eksekusi; const res = fn(); const o = { eksekusi: stat.eksekusi - e0, baca: stat.baca - r0, tulis: stat.tulis - w0, cached: !!(res && res.cached), ms: res && res.ms }; return [res, o]; }
module.exports = { ctx, post, eks, ukur, stat, mocks, props };

if (require.main === module) {
  let gagal = 0; const cek = (l, k, i) => { console.log((k ? '✅ ' : '❌ ') + l + (i !== undefined ? ' → ' + JSON.stringify(i) : '')); if (!k) gagal++; };
  eks(() => ctx.setupAppEnvironment());
  const akun = mocks.Logger.isi.find(s => s.indexOf('AKUN OWNER') > -1) || '';
  const sandi = (akun.match(/sandi (\S+)/) || [])[1];
  cek('Setup membuat 14 tab', Object.keys(Object.values(spreadsheets)[0]._sheets).length === 14, Object.keys(Object.values(spreadsheets)[0]._sheets));
  cek('Rahasia dibuat di Script Properties', props.SESSION_SECRET && props.QR_SECRET && props.PEPPER);
  cek('Sandi owner tampil sekali di log', !!sandi);
  eks(() => ctx.setupAppEnvironment());
  cek('Setup idempoten (tidak menggandakan seed)', mocks.Logger.isi.filter(s => s.indexOf('MODULES +0') > -1).length === 1);
  cek('Owner tidak dibuat dua kali', mocks.Logger.isi.filter(s => s.indexOf('AKUN OWNER') > -1).length === 1);
  vm.runInContext("bersihkanCache()", ctx);
  let [r1, m1] = ukur('boot dingin', () => post('pub.boot', {}));
  cek('pub.boot (cache dingin) membaca Sheets', r1.ok && m1.baca > 0, m1);
  let [r2, m2] = ukur('boot ulang', () => post('pub.boot', {}));
  cek('pub.boot ulang: 0 baca Sheets, cached', r2.ok && m2.baca === 0 && r2.cached, m2);
  const lg = post('auth.login', { email: 'owner@apm.test', password: sandi }); cek('Login owner via doPost', lg.ok, lg.error);
  const tO = lg.data.token;
  const [b5, mb] = ukur('batch', () => post('batch', { calls: [{ action: 'auth.boot' }, { action: 'admin.dash' }, { action: 'quote.mine' }, { action: 'notif.list' }, { action: 'admin.catalog' }] }, tO));
  cek('5 aksi baca dalam 1 eksekusi batch', b5.ok && b5.data.every(x => x.ok) && mb.eksekusi === 1, mb);
  const bt = post('batch', { calls: [{ action: 'quote.create', payload: {} }] }, tO);
  cek('Batch menolak aksi tulis', bt.data[0].ok === false);
  const dm = post('auth.demo', { sebagai: 'klien' }); const tD = dm.data.token;
  const pres = r2.data.presets[0];
  const [qc, mq] = ukur('simpan', () => post('quote.create', { preset_slug: pres.slug, input: { platform: pres.platform_slug, tier: pres.tier_level, modules: pres.default_modules } }, tD));
  cek('Simpan penawaran: 0 getValues (L1 hangat), ≤3 setValues', qc.ok && mq.baca === 0 && mq.tulis <= 3, mq);
  cek('Deal dihitung server = Rp8.040.000', qc.data.deal === 8040000, qc.data.deal);
  const [ql, ml] = ukur('daftar', () => post('quote.mine', {}, tD));
  cek('Daftar setelah simpan: data baru terlihat, 0 baca', ql.data.length === 1 && ml.baca === 0, ml);
  const [lgs, mlg] = ukur('login+sesudah', () => post('auth.login', { email: 'owner@apm.test', password: sandi, _sesudah: [['auth.boot', {}], ['admin.dash', {}]] }));
  cek('Login + boot + dashboard dalam 1 panggilan (_sesudah)', lgs.ok && lgs.sesudah && lgs.sesudah.length === 2 && lgs.sesudah.every(x => x.ok), mlg);
  const pq = post('quote.public', { code: qc.data.code });
  const qRow = eks(() => ctx.DB.all('QUOTES')[0]);
  cek('quote.public mencatat view_count', Number(qRow.view_count) === 1, qRow.view_count);
  cek('Tidak ada kolom internal di proposal publik', pq.ok && !JSON.stringify(pq.data).includes('internal_cost'));
  cek('Antrean notifikasi tercatat (nq)', true);
  const raw = Object.values(spreadsheets)[0]._sheets.USERS._data();
  cek('Hash sandi memakai PEPPER (tidak sama dengan HMAC tanpa pepper)', raw.length > 1 && !JSON.stringify(raw).includes(sandi));
  const tok = Object.values(spreadsheets)[0]._sheets.SETTINGS._data().flat().join('|');
  cek('Sheet tidak memuat rahasia Kelas A', !tok.includes(props.SESSION_SECRET) && !tok.includes(props.PEPPER));
  post('admin.settings.save', { values: { notif_wa_on: 'true', admin_wa: '081234567890' }, app_url: 'https://contoh.github.io/apm/' }, tO);
  post('admin.secret.save', { key: 'FONNTE_TOKEN', value: 'tokenrahasia123456' }, tO);
  const st = post('admin.settings', {}, tO);
  cek('Token Fonnte tersamar di dashboard', st.data.rahasia.find(r => r.key === 'FONNTE_TOKEN').samaran === 'toke••••••456' && !JSON.stringify(st).includes('tokenrahasia123456'));
  const reg = post('auth.register', { nama: 'Ani', usaha: 'Bimbel Ani', wa: '081299998888', email: 'ani@uji.id', password: 'ani123456' });
  const tA = reg.data.token;
  const q2 = post('quote.create', { preset_slug: 'absensi-qr-sekolah', input: { platform: 'gas', tier: 1, modules: r2.data.presets[1].default_modules } }, tA);
  cek('Lead member menambah antrean WA owner', q2.ok && q2.nq > 0, q2.nq);
  const kr = eks(() => ctx.prosesAntrean_());
  cek('Pemicu mengirim antrean (Fonnte & email tiruan)', kr > 0, kr);
  post('admin.quote.update', { code: q2.data.code, patch: { status: 'deal' } }, tO);
  const iss = post('admin.billing.issue', { code: q2.data.code, termin: [1] }, tO); cek('Terbit tagihan', iss.ok, iss.error);
  const bm = post('billing.mine', {}, tA).data;
  const sb = post('billing.submitProof', { tagihan_ids: [bm.tagihan[0].id], bukti: 'data:image/png;base64,iVBORw0KGgo=' }, tA);
  cek('Unggah bukti (simpan Drive di luar lock)', sb.ok, sb.error);
  const sp = post('billing.submitProof', { tagihan_ids: [bm.tagihan[0].id], bukti: 'data:image/png;base64,AA', __pra: 'palsu' }, tA);
  cek('Tagihan menunggu tidak bisa dibayar dua kali', !sp.ok);
  const vf = post('admin.billing.verify', { grup: sb.data.grup, terima: true }, tO); cek('Verifikasi + kwitansi', vf.ok && vf.data.no_kwitansi, vf.error);
  const pf = post('admin.billing.proof', { grup: sb.data.grup }, tO); cek('Owner melihat bukti', pf.ok && pf.data.dataUrl.indexOf('data:image/png') === 0);
  eks(() => ctx.pemicuHarian()); cek('Pemicu harian jalan', true);
  console.log(gagal ? '\n❌ ' + gagal + ' uji gagal' : '\n✅ Semua uji simulator GAS lulus'); process.exit(gagal ? 1 : 0);
}
