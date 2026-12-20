/* Uji logika murni dengan adaptor memori: node test/uji-logika.js */
const fs = require('fs'), vm = require('vm'), path = require('path');
const J = f => fs.readFileSync(path.join(__dirname, '../frontend/js', f), 'utf8');
const ctx = { console, Buffer, Date, Math, JSON }; vm.createContext(ctx);
['logika-harga.js', 'seed.js', 'logika-aksi.js', 'mock.js'].forEach(f => vm.runInContext(J(f), ctx, { filename: f }));
const CC = ctx.CC;
let gagal = 0; const cek = (label, kondisi, info) => { console.log((kondisi ? '✅' : '❌') + ' ' + label + (info !== undefined ? ' → ' + JSON.stringify(info) : '')); if (!kondisi) gagal++; };

const env = CC.buatEnvMemori(); CC.env = env; CC.seedMemori(env, { email: 'owner@uji.id', password: 'rahasia123' });
const P = (action, payload, token) => CC.handle({ action, payload, token });
const boot = P('pub.boot', {}).data;
cek('29 modul aktif', boot.modules.length === 29, boot.modules.length);
cek('24 tier (6×4)', boot.tiers.length === 24);
cek('8 preset', boot.presets.length === 8);
cek('pub.boot tidak memuat pengaturan internal', !('daily_rate_target' in boot.set));

const kat = {}; boot.modules.forEach(m => kat[m.code] = m);
function hit(slug) { const p = boot.presets.find(x => x.slug === slug); return CC.harga.hitung({ platform: p.platform_slug, tier: p.tier_level, model: p.commercial_model, modules: p.default_modules, bufferPct: p.extra_buffer_pct }, kat, boot.set); }
const k = hit('kasir-pos-pwa'), a = hit('absensi-qr-sekolah'), r = hit('kurir-lokal-3-sisi');
cek('Kasir normal Rp10.050.000', k.normal === 10050000, k.normal);
cek('Kasir deal Rp8.040.000', k.deal === 8040000, k.deal);
cek('Absensi normal Rp4.700.000', a.normal === 4700000, a.normal);
cek('Absensi deal Rp3.760.000', a.deal === 3760000, a.deal);
cek('Kurir subtotal Rp25.600.000', r.subtotal === 25600000, r.subtotal);
cek('Kurir buffer 15% Rp3.840.000', r.buffer === 3840000, r.buffer);
cek('Kurir normal Rp29.440.000', r.normal === 29440000, r.normal);
[k, a, r].forEach((h, i) => cek('Termin total = deal (#' + i + ')', h.termin.reduce((s, t) => s + t.amount, 0) === h.deal, h.termin.map(t => t.pct)));
cek('Termin kurir 4 tahap (>20jt)', r.termin.length === 4);
cek('Aturan A01+A02 konflik', CC.harga.aturan(['A01', 'A02']).peringatan.some(w => w.kode === 'A01+A02'));
cek('Aturan A05+A06 auto-lepas A05', CC.harga.hitung({ modules: [{ code: 'A05' }, { code: 'A06' }] }, kat, boot.set).lines.every(l => l.code !== 'A05'));

// Demo klien
const demo = P('auth.demo', { sebagai: 'klien' }); cek('Demo otomatis login', demo.ok && demo.data.me.role === 'demo', demo.error);
const tD = demo.data.token;
const q1 = P('quote.create', { preset_slug: 'kasir-pos-pwa', input: { platform: 'pwa', tier: 2, modules: boot.presets[0].default_modules }, client: { nama: 'Budi', usaha: 'Kopi Budi' } }, tD);
cek('Demo membuat penawaran', q1.ok && /^APM-\d{4}-0001$/.test(q1.data.code), q1.data || q1.error);
cek('Server menghitung ulang (deal 8.040.000)', q1.data.deal === 8040000);
const manip = P('quote.create', { preset_slug: 'kasir-pos-pwa', input: { modules: [{ code: 'A02' }], overrideDeal: 1, overrideDiskonPct: 99, bufferPct: -50 } }, tD);
cek('Manipulasi harga dari klien diabaikan', manip.ok && manip.data.deal === Math.round(1200000 * 0.8), manip.data && manip.data.deal);
P('quote.create', { input: { modules: [{ code: 'A03' }] } }, tD);
const q4 = P('quote.create', { input: { modules: [{ code: 'A03' }] } }, tD);
cek('Kuota demo 3 simulasi ditegakkan', !q4.ok && q4.error.code === 'QUOTA', q4.error);
const pub = P('quote.public', { code: q1.data.code });
cek('Proposal publik tanpa kolom internal', pub.ok && !('internal_cost' in pub.data) && !('eff_daily' in pub.data) && !('notes_internal' in pub.data));
const adminOlehDemo = P('admin.dash', {}, tD);
cek('Demo klien ditolak dari panel owner', !adminOlehDemo.ok && adminOlehDemo.error.code === 'FORBIDDEN');

// Daftar member + konversi demo
const reg = P('auth.register', { nama: 'Sari', usaha: 'Toko Sari', wa: '081234567890', email: 'sari@uji.id', password: 'sandiku123' });
cek('Register member', reg.ok && reg.data.me.role === 'member', reg.error);
const dup = P('auth.register', { nama: 'Sari', usaha: 'Toko Sari', wa: '081234567890', email: 'SARI@uji.id', password: 'sandiku123' });
cek('Email ganda ditolak', !dup.ok && dup.error.fields && dup.error.fields.email);
const conv = P('auth.convertDemo', { nama: 'Budi', usaha: 'Kopi Budi', wa: '085200001111', email: 'budi@uji.id', password: 'budi12345' }, tD);
cek('Konversi demo → member', conv.ok && conv.data.me.role === 'member', conv.error);
const tB = conv.data.token;
cek('Simulasi demo ikut terbawa', P('quote.mine', {}, tB).data.length === 3);
const salah = P('auth.login', { email: 'budi@uji.id', password: 'salah' });
cek('Login salah ditolak', !salah.ok);
for (let i = 0; i < 4; i++) P('auth.login', { email: 'budi@uji.id', password: 'salah' });
const kunci = P('auth.login', { email: 'budi@uji.id', password: 'budi12345' });
cek('5× salah → akun dikunci', !kunci.ok && kunci.error.code === 'LOCKED', kunci.error);

// Owner
const lo = P('auth.login', { email: 'owner@uji.id', password: 'rahasia123' }); cek('Owner login', lo.ok && lo.data.me.role === 'owner', lo.error);
const tO = lo.data.token;
const dash = P('admin.dash', {}, tO); cek('Dashboard owner', dash.ok, dash.error);
const quotesO = P('admin.quotes', {}, tO).data;
cek('Owner melihat data internal', quotesO[0] && 'internal_cost' in quotesO[0]);
const ov = P('quote.create', { input: { modules: [{ code: 'A02' }], overrideDeal: 500000 }, client: { nama: 'X', usaha: 'Y' } }, tO);
cek('Override owner tanpa alasan ditolak', !ov.ok && ov.error.code === 'ALASAN_WAJIB', ov.error);
const ov2 = P('quote.create', { input: { modules: [{ code: 'A02' }], overrideDeal: 500000 }, client: { nama: 'X', usaha: 'Y' }, override_reason: 'Klien lama', client_user_id: conv.data.me.id }, tO);
cek('Override owner dengan alasan diterima + audit', ov2.ok && P('admin.audit', {}, tO).data.some(x => x.action === 'buat_penawaran'), ov2.error);

// Demo owner
const dO = P('auth.demo', { sebagai: 'owner' }).data.token;
const setDO = P('admin.settings', {}, dO);
cek('Demo owner: internal disamarkan', setDO.ok && setDO.data.settings.find(s => s.key === 'daily_rate_target').value === '•••');
const tulisDO = P('admin.settings.save', { values: { early_bird_pct: '50' } }, dO);
cek('Demo owner tidak bisa mengubah', !tulisDO.ok && tulisDO.error.code === 'FORBIDDEN');
cek('Demo owner tidak melihat lead asli', P('admin.quotes', {}, dO).data.every(q => q.is_demo));

// Tagihan & pembayaran
P('admin.quote.update', { code: ov2.data.code, patch: { status: 'deal' } }, tO);
const iss = P('admin.billing.issue', { code: ov2.data.code, termin: [1, 2] }, tO); cek('Terbitkan tagihan termin', iss.ok, iss.error);
const bm = P('billing.mine', {}, tB).data; cek('Klien melihat tagihan', bm.tagihan.length === 2, bm.tagihan.length);
const ids = bm.tagihan.map(t => t.id), tot = bm.tagihan.reduce((s, t) => s + t.jumlah, 0);
const sub = P('billing.submitProof', { tagihan_ids: ids, jumlah: tot + 1000, bukti: 'data:image/png;base64,AAAA' }, tB); cek('1 bukti untuk 2 tagihan', sub.ok, sub.error);
const ver = P('admin.billing.verify', { grup: sub.data.grup, terima: true }, tO); cek('Verifikasi 1 klik → kwitansi', ver.ok && /^KW-\d{4}-000001$/.test(ver.data.no_kwitansi), ver.data || ver.error);
const kw = P('billing.receipt', { grup: sub.data.grup }, tB).data; cek('Kwitansi total termasuk kelebihan', kw.total === tot + 1000, kw.total);
const vv = P('kwitansi.verify', { kode: kw.no + '.' + kw.sig }); cek('QR kwitansi sah', vv.data.valid, vv.data);
const vp = P('kwitansi.verify', { kode: kw.no + '.palsu12345ab' }); cek('QR palsu ditolak', !vp.data.valid);
cek('Antrean notifikasi terisi (non-blocking)', env.db.all('ANTRIAN').length > 0, env.db.all('ANTRIAN').length);

// Tangguhkan akun
P('admin.user.update', { id: conv.data.me.id, patch: { status: 'ditangguhkan' } }, tO);
cek('Akun ditangguhkan langsung ditolak', P('auth.boot', {}, tB).error.code === 'AUTH_REQUIRED');
const ai = P('ai.copy', { preset_slug: 'kasir-pos-pwa', usaha: 'Kopi Budi' }, tO); cek('AI copy fallback template', ai.ok && ai.data.hooks.length === 3 && ai.data.sumber === 'template', ai.error);
console.log(gagal ? '\n❌ ' + gagal + ' uji gagal' : '\n✅ Semua uji logika lulus'); process.exit(gagal ? 1 : 0);
