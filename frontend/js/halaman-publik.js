/* =====================================================================
 * APM Studio — HALAMAN PUBLIK: sambutan, masuk, daftar, demo, lupa sandi,
 * landing proyek /p/[slug], proposal /q/[kode], verifikasi kwitansi
 * ===================================================================== */

/* ---------- Cetak dokumen (PDF lewat dialog cetak browser) ---------- */
var Cetak = {
  dokumen: function (html, judul) {
    var lama = $('#area-cetak'); if (lama) lama.remove();
    var d = document.createElement('div'); d.id = 'area-cetak'; d.innerHTML = html; document.body.appendChild(d);
    document.body.classList.add('mencetak'); var tLama = document.title; if (judul) document.title = judul;
    setTimeout(function () { window.print(); setTimeout(function () { document.body.classList.remove('mencetak'); document.title = tLama; d.remove(); }, 400); }, 120);
  },
  qrSvg: function (teks) { return muatSkrip('./js/qrcode.js').then(function () { var q = qrcode(0, 'M'); q.addData(teks); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }); },
  kwitansi: function (k) {
    var url = location.href.split('#')[0] + '#/kwitansi/' + k.no + '.' + k.sig;
    return this.qrSvg(url).then(function (svg) {
      var baris = k.items.map(function (i) { return '<tr><td>' + h(i.kode) + '</td><td>' + h(i.nama) + '</td><td class="kanan">' + rp(i.jumlah) + '</td></tr>'; }).join('');
      Cetak.dokumen('<div class="dok-cetak"><div class="dc-kepala"><div><h1>KWITANSI</h1><div>' + h(k.brand) + ' · ' + h(k.website || '') + '</div></div><div class="kanan"><b>' + h(k.no) + '</b><div>' + tglID(k.tanggal, true) + '</div></div></div>' +
        '<p>Telah diterima dari <b>' + h(k.nama) + '</b>' + (k.usaha ? ' (' + h(k.usaha) + ')' : '') + ' pembayaran dengan rincian:</p>' +
        '<table class="dc-tabel"><thead><tr><th>Kode</th><th>Keterangan</th><th class="kanan">Jumlah</th></tr></thead><tbody>' + baris + '</tbody><tfoot><tr><td colspan="2"><b>TOTAL</b></td><td class="kanan"><b>' + rp(k.total) + '</b></td></tr></tfoot></table>' +
        '<p>Metode: ' + h(k.metode || 'Transfer') + ' · Status: <b>LUNAS</b></p><div class="dc-qr"><div class="qr">' + svg + '</div><div>Pindai QR untuk memeriksa keaslian kwitansi ini.<br><small>' + h(url) + '</small></div></div>' +
        '<div class="dc-ttd"><div>Penerima,<br><br><br><b>' + h(k.brand) + '</b></div></div></div>', k.no);
    });
  }
};

/* ---------- SAMBUTAN ---------- */
Router.daftar('welcome', { publik: true, tamuSaja: true, judul: 'Selamat datang', kerangka: 'polos', render: function (ctx) {
  if (!Pub.data) Pub.siap().then(function () { if (Router.saatIni && Router.saatIni.id === 'welcome') Router.tampilkan({ diam: true }); }).catch(function () { });   // tampil seketika, lengkapi saat data tiba
  renderSambutan(ctx);
} });
function renderSambutan(ctx) {
  var d = Pub.data, s = (d && d.set) || {}, totalSim = d ? d.presets.reduce(function (a, p) { return a + (p.sim_count || 0); }, 0) : 1240;
  var judul = s.welcome_headline || 'Hitung Harga Aplikasimu. Lihat Iklannya Hidup.';
  var sudahIntro = sessionStorage.getItem('apm_intro');
  var hurufJudul = sudahIntro ? h(judul) : judul.split(' ').map(function (kata, i) { return '<span class="huruf" style="animation-delay:' + (i * 70) + 'ms">' + h(kata) + '</span>'; }).join(' ');
  sessionStorage.setItem('apm_intro', '1');
  var kasir = d && d.presets[0];
  var hargaKasir = kasir ? CC.harga.hitung({ platform: kasir.platform_slug, tier: kasir.tier_level, model: kasir.commercial_model, modules: kasir.default_modules, bufferPct: kasir.extra_buffer_pct }, Pub.katalog(), s).deal : 8040000;
  ctx.el.innerHTML = '<div class="sambut"><header class="sambut-atas"><span class="merek" style="padding:0"><span class="logo">' + ic('sparkles') + '</span><span><b>APM STUDIO</b><small>Estimator & Ad Mockup</small></span></span>' +
    '<span class="ml-auto"></span><button class="btn btn-garis btn-kecil" data-pasang hidden aria-label="Pasang aplikasi">' + ic('download') + '<span class="sembunyi-hp"> Pasang App</span></button>' +
    '<a href="#/login" class="btn btn-garis btn-kecil">Lewati<span class="sembunyi-hp"> intro</span> ' + ic('arrow-right', 'kecil') + '</a><button class="gelembung" data-suara aria-label="Efek suara">' + ic(Efek.suara ? 'volume-2' : 'volume-x') + '</button></header>' +
    '<main class="sambut-panggung"><section class="kaca-gelap panel listrik" style="padding:30px">' +
    '<span class="pil-live"><i></i>LIVE • Rate Card 2026 • ' + (d ? d.modules.length : 29) + ' Modul</span><h1>' + hurufJudul + '</h1>' +
    '<p class="tagline">' + h(s.welcome_tagline || 'Simulasikan biaya aplikasi dalam 3 menit, tonton iklan animasi 5 scene otomatis, unduh penawaran, lalu closing lewat WhatsApp.') + '</p>' +
    '<div class="gerbang"><a href="#/login" class="btn btn-utama">' + ic('log-in') + ' Masuk</a><a href="#/daftar" class="btn btn-garis">Daftar</a>' +
    '<div class="demo-kol"><button class="btn btn-ajaib" data-demo="klien">' + ic('sparkles') + ' Coba Demo</button><small class="redup">Tanpa daftar • Sesi ' + (s.demo_duration_hours || 24) + ' jam</small></div></div>' +
    (String(s.demo_owner_enabled) !== 'false' ? '<button class="btn btn-hantu btn-kecil" data-demo="owner" style="margin-top:8px">' + ic('layout-dashboard', 'kecil') + ' Lihat Demo Panel Owner</button>' : '') +
    '<div class="bukti"><div><b data-hitung="' + totalSim + '">0</b><span>Simulasi dibuat</span></div><div><b>6 Platform</b><span>Web, PWA, APK, Native</span></div><div><b>5 Scene</b><span>Iklan siap ekspor</span></div></div></section>' +
    '<section class="panggung-3d"><div class="lapisan perangkat-laptop kaca"><div class="layar"><img src="./assets/img/devices.webp" alt="Pratinjau aplikasi di laptop dan HP" fetchpriority="high"></div>' +
    '<div class="baris antara" style="margin-top:12px"><div><b class="tebal">' + h(kasir ? kasir.title : 'Kasir POS + Stok + PWA') + '</b><div class="redup kecil angka">Estimasi ' + rp(hargaKasir) + ' • Early Bird -' + (s.early_bird_pct || 20) + '%</div></div><span class="cip" style="background:var(--neon);color:#001d35">' + ic('play', 'kecil') + ' Live 5 Scene</span></div></div>' +
    '<div class="lapisan perangkat-hp kaca"><div class="layar"><canvas width="170" height="358" data-mini-iklan></canvas></div></div>' +
    '<div class="lapisan kartu-melayang kaca-gelap"><div class="kecil redup">Termin otomatis</div><b class="angka">40% · 30% · 30%</b></div></section></main>' +
    '<footer class="tengah redup kecil">Powered by APM Digital / Kingprofit Digital · v' + VERSI_APP + (MOCK ? ' · <span class="cip">Mode pratinjau lokal</span>' : '') + '</footer></div>';
  ctx.on('click', '[data-demo]', function (e, b) { mulaiDemo(b, b.dataset.demo); });
  ctx.on('click', '[data-suara]', function (e, b) { Efek.setSuara(!Efek.suara); b.innerHTML = ic(Efek.suara ? 'volume-2' : 'volume-x'); });
  ctx.on('click', '[data-pasang]', function () { PWA.pasang(); });
  ctx.nanti(function () {
    if (PWA.bisa()) $$('[data-pasang]').forEach(function (b) { b.hidden = false; });
    $$('[data-hitung]', ctx.el).forEach(function (b) { Efek.hitung(b, +b.dataset.hitung, function (n) { return n.toLocaleString('id-ID') + '+'; }); });
    var cv = $('[data-mini-iklan]', ctx.el);
    if (cv && window.Studio && kasir) Studio.putarMini(cv, kasir, { harga: hargaKasir, normal: hargaKasir / (1 - (Number(s.early_bird_pct) || 20) / 100) });
    var pg = $('.panggung-3d', ctx.el);
    if (pg) pg.addEventListener('pointermove', function (e) { if (document.documentElement.classList.contains('lite')) return; var r = pg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      $$('.lapisan', pg).forEach(function (l, i) { var k = (i + 1) * 8; l.style.transform = 'translate(' + (x * k) + 'px,' + (y * k) + 'px) rotateY(' + (x * 8) + 'deg) rotateX(' + (-y * 8) + 'deg)'; }); });
  });
}
function mulaiDemo(btn, sebagai) {
  Data.hapusSemua();
  UI.aksi(btn, T('auth.demo', { sebagai: sebagai }, { sesudah: Sesi.SESUDAH_MASUK, lengkap: true })).then(function (res) {   // 1 panggilan: demo + boot + data beranda
    Sesi.masuk(res.data, true, res.sesudah || []);
    toast(sebagai === 'owner' ? 'Demo Panel Owner aktif (lihat saja)' : 'Mode Demo aktif — selamat mencoba!', 'sukses');
  }).catch(function () { });
}

/* ---------- MASUK ---------- */
function kartuAuth(isi) {
  return '<div class="auth"><div class="kaca kartu-auth listrik"><a href="#/welcome" class="btn btn-hantu btn-kecil" style="margin:-8px 0 8px -10px">' + ic('arrow-left', 'kecil') + ' Kembali</a>' +
    '<div class="merek" style="padding:0 0 6px"><span class="logo">' + ic('sparkles') + '</span><span><b>APM STUDIO</b><small>Estimator & Ad Mockup</small></span></div>' + isi + '</div></div>';
}
Router.daftar('login', { publik: true, tamuSaja: true, judul: 'Masuk', kerangka: 'polos', render: function (ctx) {
  var s = (Pub.data && Pub.data.set) || {};
  ctx.el.innerHTML = kartuAuth('<h2>Masuk ke akun Anda</h2><p class="redup">Owner dan klien masuk dari sini.</p>' +
    '<form data-form="login" novalidate>' + UI.medan('email', 'Email', { tipe: 'email', ikon: 'mail', wajib: true, ph: 'nama@email.com', atr: ' autocomplete="username"' }) +
    UI.medan('password', 'Sandi', { tipe: 'password', wajib: true, atr: ' autocomplete="current-password"' }) +
    '<div class="baris antara" style="margin:-4px 0 16px"><label class="cek"><input type="checkbox" name="ingat" checked> Ingat saya</label><a href="#/lupa" class="kecil tebal" style="color:var(--teks-2)">Lupa sandi?</a></div>' +
    '<button class="btn btn-utama btn-blok">' + ic('log-in') + ' Masuk</button></form>' +
    '<div class="pemisah">atau masuk otomatis (demo)</div><div class="demo-otomatis">' +
    (String(s.demo_enabled) !== 'false' ? '<button class="btn btn-ajaib btn-kecil" data-demo="klien">' + ic('sparkles', 'kecil') + ' Demo Klien</button>' : '') +
    (String(s.demo_owner_enabled) !== 'false' ? '<button class="btn btn-garis btn-kecil" data-demo="owner">' + ic('layout-dashboard', 'kecil') + ' Demo Owner</button>' : '') + '</div>' +
    '<p class="tengah kecil" style="margin-top:18px">Belum punya akun? <a href="#/daftar" class="tebal" style="color:var(--neon)">Daftar gratis</a></p>' +
    (MOCK ? '<p class="tengah kecil redup">Pratinjau lokal — Owner: <b>owner@demo.local</b> / <b>owner12345</b></p>' : ''));
  ctx.on('click', '[data-demo]', function (e, b) { mulaiDemo(b, b.dataset.demo); });
  ctx.on('submit', '[data-form=login]', function (e, f) {
    e.preventDefault(); var v = UI.form(f), sal = {};
    if (!v.email) sal.email = 'Email wajib diisi.'; if (!v.password) sal.password = 'Sandi wajib diisi.';
    if (Object.keys(sal).length) return UI.isiGalat(f, sal);
    Data.hapusSemua();
    UI.aksi(f.querySelector('.btn-utama'), T('auth.login', { email: v.email, password: v.password }, { sesudah: Sesi.SESUDAH_MASUK, lengkap: true }), f).then(function (res) { Sesi.masuk(res.data, v.ingat, res.sesudah || []); toast('Selamat datang, ' + res.data.me.nama + '!', 'sukses'); }).catch(function () { });
  });
} });

/* ---------- DAFTAR ---------- */
function formDaftar(tombol) {
  return '<form data-form="daftar" novalidate>' + UI.medan('nama', 'Nama lengkap', { ikon: 'user', wajib: true, ph: 'Nama Anda' }) +
    UI.medan('usaha', 'Nama usaha / lembaga', { ikon: 'store', wajib: true, ph: 'Contoh: Kopi Senja' }) +
    UI.medan('wa', 'Nomor WhatsApp', { tipe: 'tel', ikon: 'message-circle', wajib: true, ph: '0812xxxxxxx', atr: ' inputmode="tel"' }) +
    UI.medan('email', 'Email', { tipe: 'email', ikon: 'mail', wajib: true, ph: 'nama@email.com', atr: ' autocomplete="email"' }) +
    UI.medan('password', 'Sandi (min. 8 karakter)', { tipe: 'password', wajib: true, atr: ' autocomplete="new-password" minlength="8"' }) +
    UI.medan('password2', 'Ulangi sandi', { tipe: 'password', wajib: true, atr: ' autocomplete="new-password"' }) +
    '<label class="cek" style="margin-bottom:16px"><input type="checkbox" name="setuju"> Saya setuju data saya dipakai untuk keperluan penawaran oleh APM Digital.</label>' +
    '<button class="btn btn-utama btn-blok">' + ic('sparkles') + ' ' + tombol + '</button></form>';
}
function validasiDaftarKlien(f) {
  var v = UI.form(f), sal = {};
  if (!v.nama || v.nama.trim().length < 2) sal.nama = 'Nama minimal 2 huruf.';
  if (!v.usaha) sal.usaha = 'Nama usaha wajib diisi.';
  if (!/^(\+?62|0)8\d{7,12}$/.test(String(v.wa).replace(/[\s-]/g, ''))) sal.wa = 'Contoh: 081234567890';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) sal.email = 'Format email tidak valid.';
  if (String(v.password).length < 8) sal.password = 'Minimal 8 karakter.';
  if (v.password !== v.password2) sal.password2 = 'Sandi tidak sama.';
  if (!v.setuju) { toast('Centang persetujuan terlebih dahulu', 'peringatan'); return null; }
  if (Object.keys(sal).length) { UI.isiGalat(f, sal); return null; }
  return v;
}
Router.daftar('daftar', { publik: true, tamuSaja: true, judul: 'Daftar', kerangka: 'polos', render: function (ctx) {
  ctx.el.innerHTML = kartuAuth('<h2>Buat akun klien</h2><p class="redup">Simpan simulasi, proposal, dan iklan Anda secara permanen.</p>' + formDaftar('Daftar & Masuk') +
    '<p class="tengah kecil" style="margin-top:16px">Sudah punya akun? <a href="#/login" class="tebal" style="color:var(--neon)">Masuk</a> · <a href="#" data-demo class="tebal" style="color:var(--mag)">Coba demo dulu</a></p>');
  ctx.on('click', '[data-demo]', function (e, b) { e.preventDefault(); mulaiDemo(b, 'klien'); });
  ctx.on('submit', '[data-form=daftar]', function (e, f) {
    e.preventDefault(); UI.bersihkanGalat(f); var v = validasiDaftarKlien(f); if (!v) return;
    UI.aksi(f.querySelector('.btn-utama'), T('auth.register', v), f).then(function (r) {
      if (r.perluVerifikasi) { ctx.el.querySelector('.kartu-auth').innerHTML = UI.kosong('Cek email Anda', 'Kami mengirim tautan verifikasi ke ' + v.email + '. Klik tautan itu untuk mengaktifkan akun.', '<a href="#/login" class="btn btn-utama">Ke halaman masuk</a>'); return; }
      Sesi.masuk(r); toast('Akun dibuat. Selamat datang!', 'sukses');
    }).catch(function () { });
  });
} });

/* ---------- KONVERSI DEMO → AKUN ---------- */
Router.daftar('daftar-permanen', { shell: true, peran: ['demo'], judul: 'Simpan permanen', render: function (ctx) {
  ctx.el.innerHTML = UI.atas('Simpan Permanen', 'Ubah sesi demo menjadi akun tetap — semua simulasi Anda ikut tersimpan.') +
    '<div class="kaca panel" style="max-width:560px">' + formDaftar('Simpan Akun Saya') + '</div>';
  ctx.on('submit', '[data-form=daftar]', function (e, f) {
    e.preventDefault(); UI.bersihkanGalat(f); var v = validasiDaftarKlien(f); if (!v) return;
    UI.aksi(f.querySelector('.btn-utama'), T('auth.convertDemo', v), f).then(function (r) { Sesi.masuk(r); toast('Akun tersimpan permanen!', 'sukses'); }).catch(function () { });
  });
} });

/* ---------- LUPA, RESET, VERIFIKASI ---------- */
Router.daftar('lupa', { publik: true, tamuSaja: true, judul: 'Lupa sandi', kerangka: 'polos', render: function (ctx) {
  ctx.el.innerHTML = kartuAuth('<h2>Lupa sandi?</h2><p class="redup">Masukkan email akun Anda. Kami kirim tautan untuk membuat sandi baru (berlaku 1 jam).</p><form novalidate>' +
    UI.medan('email', 'Email', { tipe: 'email', ikon: 'mail', wajib: true }) + '<button class="btn btn-utama btn-blok">' + ic('send') + ' Kirim tautan</button></form>' +
    (MOCK ? '<p class="redup kecil tengah" style="margin-top:12px">Mode pratinjau tidak mengirim email.</p>' : ''));
  ctx.on('submit', 'form', function (e, f) { e.preventDefault(); UI.aksi(f.querySelector('.btn'), T('auth.forgot', UI.form(f)), f).then(function (r) { toast(r.pesan, 'sukses'); f.reset(); }).catch(function () { }); });
} });
Router.daftar('reset', { publik: true, judul: 'Sandi baru', kerangka: 'polos', render: function (ctx) {
  ctx.el.innerHTML = kartuAuth('<h2>Buat sandi baru</h2><form novalidate>' + UI.medan('password', 'Sandi baru (min. 8)', { tipe: 'password', wajib: true }) + '<button class="btn btn-utama btn-blok">Simpan & Masuk</button></form>');
  ctx.on('submit', 'form', function (e, f) { e.preventDefault(); UI.aksi(f.querySelector('.btn'), T('auth.reset', { token: ctx.params[0], password: UI.form(f).password }), f).then(function (r) { Sesi.masuk(r); toast('Sandi diperbarui', 'sukses'); }).catch(function () { }); });
} });
Router.daftar('verifikasi', { publik: true, judul: 'Verifikasi email', kerangka: 'polos', render: function (ctx) {
  return T('auth.verify', { token: ctx.params[0] }).then(function (r) { Sesi.masuk(r); toast('Email terverifikasi. Selamat datang!', 'sukses'); }, function (er) {
    ctx.el.innerHTML = kartuAuth(UI.kosong('Verifikasi gagal', er.message, '<a href="#/login" class="btn btn-utama">Ke halaman masuk</a>'));
  });
} });

/* ---------- LANDING PROYEK /p/[slug] (tujuan iklan) ---------- */
Router.daftar('p', { publik: true, judul: function (r) { var p = Pub.preset(r.params[0]); return p ? p.title : 'Proyek'; }, kerangka: 'polos', muat: function () { return [['pub.boot', {}]]; }, render: function (ctx) {
  return Pub.siap().then(function (d) {
    var p = Pub.preset(ctx.params[0]); if (!p) throw new Error('Preset proyek tidak ditemukan.');
    var s = d.set, hasil = CC.harga.hitung({ platform: p.platform_slug, tier: p.tier_level, model: p.commercial_model, modules: p.default_modules, bufferPct: p.extra_buffer_pct }, Pub.katalog(), s);
    var waTeks = 'Halo ' + (s.brand_name || 'APM Digital') + ', saya tertarik dengan ' + p.title + ' (estimasi ' + rp(hasil.deal) + '). Boleh konsultasi?';
    var wa = s.admin_wa ? 'https://wa.me/' + s.admin_wa + '?text=' + encodeURIComponent(waTeks) : '';
    var keKalk = Sesi.me ? '#/kalkulator?preset=' + p.slug : '#/welcome';
    ctx.el.innerHTML = '<div style="max-width:1180px;margin:0 auto;padding:20px 18px 120px">' +
      '<header class="baris" style="margin-bottom:22px"><a class="merek" href="#/welcome" style="padding:0"><span class="logo">' + ic('sparkles') + '</span><span><b>APM STUDIO</b><small>' + h(s.brand_name || '') + '</small></span></a><span class="ml-auto"></span>' +
      '<button class="gelembung" data-bagikan aria-label="Bagikan">' + ic('share-2') + '</button></header>' +
      '<section class="grid2" style="align-items:center;gap:28px"><div class="stagger"><span class="cip" style="background:rgba(229,72,59,.3)">' + ic('alert-triangle', 'kecil') + ' ' + h(p.target_audience) + '</span>' +
      '<h1 style="font-size:clamp(28px,5vw,44px);line-height:1.1;margin:14px 0">' + h(p.headline_hook) + '</h1><p class="redup" style="font-size:16px">' + h(p.title) + ' — ' + h(p.app_goals.join(' • ')) + '</p>' +
      '<div class="baris bungkus" style="margin-top:18px"><button class="btn btn-ajaib" data-mulai>' + ic('calculator') + ' Hitung Harga & Sesuaikan Fitur</button>' + (wa ? '<a class="btn btn-wa" href="' + h(wa) + '" target="_blank" rel="noopener">' + ic('message-circle') + ' Chat WhatsApp</a>' : '') + '</div>' +
      '<div class="baris" style="margin-top:16px;gap:16px"><div><div class="redup kecil">Mulai dari</div><b style="font-family:var(--f-judul);font-size:26px" class="angka">' + rp(hasil.deal) + '</b>' + (hasil.diskon ? ' <s class="redup angka">' + rp(hasil.normal) + '</s>' : '') + '</div><div class="redup kecil">±' + hasil.weeks + ' minggu<br>' + h(PLATFORM[p.platform_slug] || '') + '</div></div></div>' +
      '<div class="baris" style="justify-content:center;gap:14px"><div class="bingkai-iklan" style="width:min(300px,70vw);aspect-ratio:9/16"><canvas data-iklan width="540" height="960"></canvas></div><div class="pemutar-v kaca-terang"><button class="gelembung" data-putar aria-label="Putar/jeda">' + ic('pause') + '</button><div class="jalur"><i data-progres></i></div><button class="gelembung" data-ulang aria-label="Ulang">' + ic('rotate-ccw') + '</button></div></div></section>' +
      '<div class="judul-seksi"><h2>Masalah yang sering terjadi</h2></div><div class="grid3 stagger">' + p.pain_points.map(function (x) { return '<div class="kaca kartu" style="border-color:rgba(229,72,59,.45)"><div class="gelembung" style="background:linear-gradient(145deg,#ffb4ab,#E5483B);margin-bottom:10px">' + ic('alert-triangle') + '</div><b>' + h(x) + '</b></div>'; }).join('') + '</div>' +
      '<div class="judul-seksi"><h2>Sebelum → Sesudah</h2></div><div class="kolom">' + p.before_after.map(function (b) { return '<div class="grid2"><div class="kaca kartu"><span class="lencana l-merah">Sebelum</span><p style="margin:8px 0 0">' + h(b.before) + '</p></div><div class="kaca kartu listrik"><span class="lencana l-hijau">Sesudah</span><p style="margin:8px 0 0"><b>' + h(b.after) + '</b></p></div></div>'; }).join('') + '</div>' +
      '<div class="judul-seksi"><h2>Cara pakainya</h2></div><div class="grid3 stagger">' + p.usage_steps.map(function (u) { return '<div class="kaca kartu"><div class="baris"><span class="gelembung" style="font-family:var(--f-judul);font-weight:700">' + u.step + '</span><b>' + h(u.title) + '</b></div><p class="redup" style="margin:10px 0 0">' + h(u.desc) + '</p></div>'; }).join('') + '</div>' +
      '<div class="judul-seksi"><h2>Rincian estimasi</h2></div><div class="kaca panel"><div class="tabel-wrap"><table class="tabel"><thead><tr><th>Modul</th><th class="kanan">Harga</th></tr></thead><tbody>' +
      (hasil.lines.length ? hasil.lines.map(function (l) { return '<tr><td>' + h(l.name) + (l.qty > 1 ? ' ×' + l.qty : '') + '</td><td class="kanan angka">' + rp(l.amount) + '</td></tr>'; }).join('') : '<tr><td>' + h(hasil.catatanModel) + '</td><td class="kanan angka">' + rp(hasil.normal) + '</td></tr>') +
      '</tbody></table></div><div class="baris antara" style="margin-top:14px"><span class="redup">Total investasi (setelah diskon)</span><b class="angka" style="font-size:22px;font-family:var(--f-judul)">' + rp(hasil.deal) + '</b></div>' +
      '<p class="redup kecil">Biaya pihak ketiga (domain, hosting, akun Play Store USD $25, Apple USD $99/tahun, kuota API) dibayar terpisah atas nama Anda.</p></div>' +
      '<div class="judul-seksi"><h2>Pertanyaan umum</h2></div><div class="kolom">' + [['Apa bedanya Web App, PWA, APK, dan Native?', 'Web App dibuka lewat browser. PWA = web yang bisa di-install di HP seperti aplikasi. APK = paket Android. Native = dibuat khusus Android/iOS, paling mahal. PWA/Flutter biasanya hemat 30–50%.'],
        ['Apakah ada biaya tersembunyi?', 'Tidak. Semua modul & termin terlihat di kalkulator. Biaya pihak ketiga (domain, hosting, akun toko aplikasi) dibayar langsung atas nama Anda.'],
        ['Bagaimana sistem pembayarannya?', 'Bertahap: DP di awal, lalu per tahap (Beta/UAT, Go-Live). Kwitansi resmi ber-QR diterbitkan setiap pembayaran.'],
        ['Berapa lama garansinya?', 'Garansi perbaikan bug ' + (s.garansi_hari || 30) + ' hari setelah Go-Live, plus 2× revisi minor per tahap.']].map(function (f) { return '<details class="kaca kartu"><summary class="tebal" style="cursor:pointer">' + h(f[0]) + '</summary><p class="redup" style="margin:10px 0 0">' + h(f[1]) + '</p></details>'; }).join('') + '</div></div>' +
      '<div class="kaki-lengket kaca" style="position:fixed;left:12px;right:12px;bottom:12px;z-index:30;margin:0;border-radius:22px"><b class="angka">' + rp(hasil.deal) + '</b><button class="btn btn-ajaib btn-kecil" data-mulai>' + ic('calculator', 'kecil') + ' Hitung</button>' + (wa ? '<a class="btn btn-wa btn-kecil" href="' + h(wa) + '" target="_blank" rel="noopener">' + ic('message-circle', 'kecil') + ' WhatsApp</a>' : '') + '</div>';
    ctx.on('click', '[data-mulai]', function (e, b) {
      if (Sesi.me) return Router.pergi(keKalk);
      try { sessionStorage.setItem('apm_kembali', '#/kalkulator?preset=' + p.slug); } catch (x) { }
      if (String(s.demo_enabled) !== 'false') mulaiDemo(b, 'klien'); else Router.pergi('#/daftar');
    });
    ctx.on('click', '[data-bagikan]', function () { bagikan(p.title, '#/p/' + p.slug, p.headline_hook); });
    ctx.nanti(function () {
      var cv = $('[data-iklan]', ctx.el); if (!cv || !window.Studio) return;
      var pl = Studio.pemutar(cv, { preset: p, hasil: hasil, rasio: '9:16', durasi: 20, tema: 'aurora', usaha: '', watermark: 'APM Digital' });
      pl.saatProgres = function (t) { var pr = $('[data-progres]', ctx.el); if (pr) pr.style.height = (t * 100) + '%'; };
      pl.main();
      ctx.on('click', '[data-putar]', function (e, b) { if (pl.jalan) { pl.jeda(); b.innerHTML = ic('play'); } else { pl.main(); b.innerHTML = ic('pause'); } });
      ctx.on('click', '[data-ulang]', function () { pl.ke(0); pl.main(); });
      window.addEventListener('hashchange', function lepas() { pl.hentikan(); window.removeEventListener('hashchange', lepas); });
    });
  });
} });

/* ---------- PROPOSAL /q/[kode] ---------- */
var KLAUSUL = ['Revisi minor maksimal 2× per tahap. Perubahan di luar modul yang disepakati dihitung sebagai adendum.', 'Pekerjaan dimulai setelah DP (Termin 1) diterima. Kode/akses diserahkan penuh setelah pelunasan.',
  'Garansi perbaikan bug {garansi} hari setelah Go-Live (tidak termasuk penambahan fitur).', 'Biaya pihak ketiga (domain, hosting, Supabase Pro, akun Google Play USD $25, Apple Developer USD $99/tahun, kuota API WA/Maps/AI) dibayar langsung atas nama klien.',
  'Penawaran berlaku {hari} hari sejak diterbitkan. Harga terkunci sesuai snapshot di dokumen ini.'];
function htmlProposal(q, s) {
  var r = q.result || {}, berlakuHari = Math.max(1, Math.round((new Date(q.expires_at) - new Date(q.created_at)) / 86400000));
  var baris = (r.lines || []).map(function (l) { return '<tr><td>' + h(l.code) + '</td><td>' + h(l.name) + '</td><td class="kanan">' + l.qty + '</td><td class="kanan angka">' + rp(l.price) + '</td><td class="kanan angka">' + rp(l.amount) + '</td></tr>'; }).join('');
  var tot = function (lbl, v, kls) { return v ? '<div class="baris antara" style="padding:4px 0"><span class="' + (kls || 'redup') + '">' + lbl + '</span><b class="angka">' + v + '</b></div>' : ''; };
  return '<article class="dok kaca"><div class="dok-kepala"><div><div class="baris"><span class="logo gelembung" style="width:38px;height:38px">' + ic('sparkles') + '</span><div><b style="font-family:var(--f-judul)">' + h(q.brand || s.brand_name || 'APM Digital') + '</b><div class="redup kecil">' + h(s.website_url || '') + '</div></div></div>' +
    '<h1 style="margin-top:14px">Proposal Penawaran</h1><div class="redup">' + h(q.project_title) + '</div></div><div style="text-align:right"><div class="angka tebal" style="font-size:18px">' + h(q.code) + '</div>' +
    '<div class="redup kecil">Terbit ' + tglID(q.created_at) + '</div><div class="redup kecil">Berlaku s/d ' + tglID(q.expires_at) + '</div><div style="margin-top:6px">' + lencanaQuote(q, true) + (q.is_demo ? ' <span class="lencana l-kuning">DEMO</span>' : '') + '</div></div></div>' +
    (q.expired && q.status !== 'deal' ? '<div class="peringatan-kotak bahaya">' + ic('clock') + '<div><b>Masa Berlaku Habis</b> — hubungi Admin untuk perpanjangan.</div></div>' : '') +
    '<div class="grid2"><div><div class="redup kecil">Kepada</div><b>' + h(q.client_name) + '</b><div>' + h(q.business_name) + '</div></div><div><div class="redup kecil">Platform & skema</div><b>' + h(PLATFORM[q.platform] || q.platform) + ' · ' + h(TIER[q.tier] || '') + '</b><div>' + h(MODEL[q.model] || q.model) + ' · ±' + (r.weeks || '-') + ' minggu (' + (r.totalDays || 0) + ' hari kerja)</div></div></div>' +
    '<div class="tabel-wrap" style="margin-top:18px"><table class="tabel"><thead><tr><th>Kode</th><th>Modul</th><th class="kanan">Qty</th><th class="kanan">Harga</th><th class="kanan">Jumlah</th></tr></thead><tbody>' +
    (baris || '<tr><td>-</td><td colspan="3">' + h(r.catatanModel || '') + '</td><td class="kanan angka">' + rp(r.normal) + '</td></tr>') + '</tbody></table></div>' +
    '<div class="grid2" style="margin-top:16px"><div><p class="redup kecil">' + h(r.catatanModel || '') + '</p>' + (r.monthly ? '<p><b>Langganan: ' + rp(r.monthly) + '/bulan</b></p>' : '') + '</div><div>' +
    tot('Subtotal modul', r.subtotal ? rp(r.subtotal) : '') + tot('Buffer integrasi ' + (r.bufferPct || 0) + '%', r.buffer ? rp(r.buffer) : '') + tot('Full IP Transfer ' + (r.fullIpPct || 0) + '%', r.fullIp ? rp(r.fullIp) : '') +
    tot('Total normal', rp(r.normal)) + tot('Diskon Early Bird ' + (r.diskonPct || 0) + '%', r.diskon ? '−' + rp(r.diskon) : '') + tot('PPN ' + (r.ppnPct || 0) + '%', r.ppn ? rp(r.ppn) : '') +
    '<div class="baris antara" style="padding-top:10px;margin-top:6px;border-top:1px solid rgba(255,255,255,.25)"><b>TOTAL INVESTASI</b><b class="angka" style="font-size:22px;font-family:var(--f-judul)">' + rp(r.deal) + '</b></div></div></div>' +
    '<h3 style="margin:20px 0 6px;font-size:16px">Jadwal pembayaran</h3><div class="termin">' + (r.termin || []).map(function (t) { return '<div class="t"><span class="no">' + t.ke + '</span><span>' + h(t.label) + ' <span class="redup">(' + t.pct + '%)</span></span><b class="angka">' + rp(t.amount) + '</b></div>'; }).join('') + '</div>' +
    (r.maintenance ? '<p class="redup kecil">Saran paket maintenance tahunan: ' + rp(r.maintenance) + ' (opsional).</p>' : '') +
    '<div class="kotak-pihak3" style="margin-top:12px"><b>' + ic('alert-triangle', 'kecil') + ' Biaya pihak ketiga (dibayar terpisah atas nama klien)</b><ul><li>Domain & hosting</li><li>Supabase Pro (jika dipakai)</li><li>Google Play Console USD $25 (sekali bayar)</li><li>Apple Developer Program USD $99/tahun</li><li>Kuota API berbayar (WhatsApp, Maps, AI)</li></ul></div>' +
    '<h3 style="margin:20px 0 6px;font-size:16px">Ketentuan</h3><ol class="klausul">' + KLAUSUL.map(function (k) { return '<li>' + h(k.replace('{garansi}', s.garansi_hari || q.garansi_hari || 30).replace('{hari}', berlakuHari)) + '</li>'; }).join('') + '</ol>' +
    '<div class="ttd"><div>Klien<br>' + h(q.client_name) + '</div><div>' + h(q.brand || s.brand_name || 'APM Digital') + '</div></div></article>';
}
Router.daftar('q', { publik: true, judul: function (r) { return 'Proposal ' + (r.params[0] || ''); }, kerangka: 'polos', render: function (ctx) {
  var kode = ctx.params[0];
  return Promise.all([T('quote.public', { code: kode }, { diam: ctx.diam }), Pub.siap()]).then(function (h2) {
    var q = h2[0], s = h2[1].set;
    ctx.el.innerHTML = '<div style="padding:18px 14px 30px"><div class="baris tidak-cetak" style="max-width:900px;margin:0 auto 14px"><a href="' + (Sesi.me ? '#/proposal' : '#/welcome') + '" class="btn btn-hantu btn-kecil">' + ic('arrow-left', 'kecil') + ' ' + (Sesi.me ? 'Proposal saya' : 'Beranda') + '</a>' +
      '<span class="ml-auto"></span><span class="redup kecil">' + ic('eye', 'kecil') + ' Dilihat ' + q.view_count + '×</span></div>' + htmlProposal(q, s) +
      '<div class="kaki-lengket kaca tidak-cetak" style="max-width:900px;margin:18px auto 0"><button class="btn btn-garis" data-pdf>' + ic('file-down') + ' Unduh PDF</button>' +
      '<button class="btn btn-garis" data-bagikan>' + ic('share-2') + ' Bagikan</button>' + (Sesi.me ? '<a class="btn btn-garis" href="#/studio?kode=' + h(q.code) + '">' + ic('clapperboard') + ' Lihat Iklan</a>' : '') +
      (!q.expired && ['baru', 'dihubungi', 'demo'].indexOf(q.status) > -1 ? '<button class="btn btn-wa" data-setuju>' + ic('check-circle-2') + ' Saya Setuju — Lanjut via WA</button>' : (q.status === 'disetujui' || q.status === 'deal' ? '<span class="lencana l-hijau">' + ic('check', 'kecil') + ' Disetujui ' + tglID(q.approved_at) + '</span>' : '')) + '</div></div>';
    ctx.on('click', '[data-pdf]', function () { window.print(); });
    ctx.on('click', '[data-bagikan]', function () { bagikan('Proposal ' + q.code, '#/q/' + q.code, q.project_title + ' — ' + rp(q.deal_total)); });
    ctx.on('click', '[data-setuju]', function (e, b) {
      UI.konfirmasi('Setujui estimasi ini?', 'Status proposal akan menjadi Disetujui dan Anda diarahkan ke WhatsApp untuk konfirmasi DP.', 'Ya, saya setuju').then(function (y) {
        if (!y) return; var w = window.open('', '_blank');
        UI.aksi(b, T('quote.approve', { code: q.code })).then(function (r) { if (s.admin_wa && w) w.location = r.waUrl; else if (w) w.close(); if (!s.admin_wa) toast('Disetujui. Owner akan menghubungi Anda.', 'sukses'); Router.tampilkan({ diam: true }); }).catch(function () { if (w) w.close(); });
      });
    });
  });
} });

/* ---------- VERIFIKASI KWITANSI (scan QR) ---------- */
Router.daftar('kwitansi', { publik: true, judul: 'Cek keaslian kwitansi', kerangka: 'polos', render: function (ctx) {
  return T('kwitansi.verify', { kode: ctx.params[0] || '' }).then(function (r) {
    ctx.el.innerHTML = kartuAuth(r.valid ? '<div class="kosong" style="padding:10px"><div class="orb" style="background:radial-gradient(circle,#34D399,rgba(5,150,105,.4) 60%,transparent 70%)">' + ic('shield-check', 'besar') + '</div><h3>Kwitansi SAH</h3>' +
      '<p>' + h(r.no) + '<br>Diterima dari <b>' + h(r.nama) + '</b><br>Jumlah <b class="angka">' + rp(r.jumlah) + '</b><br>' + tglID(r.tanggal, true) + '<br><span class="redup">' + h(r.brand) + '</span></p></div>'
      : '<div class="kosong" style="padding:10px"><div class="orb" style="background:radial-gradient(circle,#E5483B,rgba(185,28,28,.4) 60%,transparent 70%)">' + ic('x-circle', 'besar') + '</div><h3>Tidak valid</h3><p>' + h(r.pesan) + '</p></div>');
  });
} });
