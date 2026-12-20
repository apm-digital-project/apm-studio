/* BERKAS HASIL SALINAN dari frontend/js/seed.js — jangan diedit langsung di sini. */
/* =====================================================================
 * APM Estimator — DATA AWAL (seed)
 * Dipakai setup backend (Seed.gs) dan mode pratinjau lokal di browser.
 * CATATAN: harga modul di bawah adalah ANGKA AWAL yang sudah dicocokkan
 * dengan 3 simulasi acuan PRD (Kasir Rp8.040.000, Absensi Rp3.760.000,
 * Kurir Rp29.440.000). Ganti dengan Rate Card resmi lewat Admin → Katalog.
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};

(function (CC) {
  'use strict';
  var KAT = { A: 'A. Fondasi & UI/UX', B: 'B. Operasional Inti', C: 'C. Komunikasi & Bayar', D: 'D. AI & Packaging', E: 'E. Mobile Native', F: 'F. Slot Kustom' };
  // [kode, nama, deskripsi, harga, hari, qty?, stack, badge]
  var M = [
    ['A01', 'Backend GAS + Google Sheets', 'Server Rp0, data di Google Sheets milik Anda. Cocok skala ringan.', 600000, 3, 0, 'gas', 'Server Rp0'],
    ['A02', 'Backend Supabase (PostgreSQL)', 'Database cloud multi-user, aman dengan RLS, skala menengah.', 1200000, 5, 0, 'supabase,pwa,hybrid,native', 'Supabase'],
    ['A03', 'UI/UX Responsif Mobile-First', 'Tampilan rapi di HP, tablet, dan laptop.', 900000, 4, 0, '', 'Mobile-First'],
    ['A04', 'Landing Page / Company Profile', 'Halaman jualan / profil usaha yang siap iklan.', 750000, 3, 0, 'landing,gas,supabase,pwa', 'Landing Page'],
    ['A05', 'Login 1 Role', 'Satu jenis akun dengan email & password.', 400000, 1.5, 0, '', 'Login Aman'],
    ['A06', 'Multi-Role (RBAC)', 'Banyak peran: owner, admin, kasir, staf — hak akses berbeda.', 1000000, 4, 0, '', 'Multi-Role'],
    ['B01', 'CRUD Data Master', 'Tambah/ubah/hapus satu jenis data (produk, siswa, pelanggan). Bisa lebih dari 1.', 500000, 2, 1, '', ''],
    ['B02', 'Dashboard & Laporan', 'Ringkasan angka, grafik, dan laporan harian/bulanan.', 900000, 3.5, 0, '', 'Dashboard Live'],
    ['B03', 'Transaksi / Keranjang', 'Alur jual-beli: pilih item, keranjang, checkout.', 1100000, 4, 0, '', 'Checkout Cepat'],
    ['B04', 'Manajemen Stok', 'Stok otomatis berkurang & peringatan stok menipis.', 1000000, 4, 0, '', 'Stok Otomatis'],
    ['B05', 'Cetak Thermal Bluetooth', 'Cetak struk ke printer thermal 58/80 mm.', 700000, 2.5, 0, '', 'Printer Thermal'],
    ['B06', 'Cetak Struk Web / PDF', 'Struk dan nota rapi dari browser / PDF.', 650000, 2, 0, '', 'Struk PDF'],
    ['B07', 'Antrean & Booking Slot', 'Ambil nomor antrean & pesan jam layanan online.', 1200000, 4.5, 0, '', 'Booking Online'],
    ['B08', 'Absensi QR / GPS', 'Absen scan QR dengan kunci radius GPS & foto.', 900000, 4, 0, '', 'Absensi QR'],
    ['B09', 'Export Excel / PDF', 'Unduh laporan ke Excel atau PDF.', 400000, 1.5, 0, '', 'Export Excel'],
    ['C01', 'Notifikasi WhatsApp', 'Pesan otomatis ke WA pelanggan/orang tua (via gateway).', 400000, 1.5, 0, '', 'Notif WA'],
    ['C02', 'Notifikasi Email', 'Email otomatis untuk struk, tagihan, dan info.', 300000, 1, 0, '', 'Notif Email'],
    ['C03', 'Payment Gateway (QRIS / E-Wallet)', 'Terima pembayaran QRIS, VA, dan e-wallet.', 1500000, 5, 0, 'supabase,pwa,hybrid,native', 'QRIS / E-Wallet Ready'],
    ['C04', 'Peta & Lokasi (Maps)', 'Titik lokasi, jarak, dan ongkir otomatis.', 1200000, 4, 0, '', 'Peta & Ongkir'],
    ['C05', 'Live Tracking Real-time', 'Posisi driver/kurir bergerak langsung di peta.', 2500000, 8, 0, 'supabase,hybrid,native', 'Live Tracking'],
    ['D01', 'Integrasi AI (Gemini/Claude/OpenRouter)', 'Fitur AI: analisis, caption, diagnosis, chatbot.', 1500000, 5, 0, '', 'AI Inside'],
    ['D02', 'PWA (Bisa Di-install + Offline)', 'Dipasang di HP seperti aplikasi, tetap cepat saat sinyal lemah.', 900000, 3, 0, 'gas,supabase,pwa', 'PWA Installable'],
    ['D03', 'Build Android APK (Capacitor)', 'Paket APK Android siap dipasang.', 1500000, 4, 0, 'supabase,pwa,hybrid', 'Android APK'],
    ['D04', 'Submit Google Play Store', 'Bantuan rilis ke Play Store (akun atas nama klien).', 750000, 2, 0, 'pwa,hybrid,native', 'Play Store'],
    ['D05', 'Submit Apple App Store', 'Bantuan rilis ke App Store (akun atas nama klien).', 1500000, 3, 0, 'hybrid,native', 'App Store'],
    ['E01', 'Native Offline-First Sync', 'Tetap jalan tanpa internet, sinkron saat online.', 3500000, 10, 0, 'hybrid,native', 'Offline-First'],
    ['E02', 'Akses Hardware Native', 'Kamera lanjutan, NFC, Bluetooth, sensor.', 3000000, 9, 0, 'hybrid,native', 'Hardware Native'],
    ['E03', 'Push Notification Native', 'Notifikasi push langsung ke HP pengguna.', 1500000, 4, 0, 'hybrid,native', 'Push Notif'],
    ['F01', 'Slot Fitur / Layar Kustom', 'Satu paket layar atau fitur khusus sesuai kebutuhan. Bisa lebih dari 1.', 1700000, 5, 1, '', '']
  ];
  var modules = M.map(function (m, i) {
    return { id: m[0], code: m[0], category: m[0][0], category_label: KAT[m[0][0]], name: m[1], short_desc: m[2],
      days_default: m[4], price_min: Math.round(m[3] * 0.8), price_max: Math.round(m[3] * 1.5), price_default: m[3],
      is_qty_allowed: !!m[5], allowed_stacks: m[6], requires_codes: '', conflicts_codes: m[0] === 'A01' ? 'A02' : m[0] === 'A02' ? 'A01' : '',
      ad_badge_label: m[7], sort_order: i + 1, is_active: true };
  });

  var PLAT = [
    ['landing', 'Landing Page', ['Rp750rb – Rp1,5jt', 'Rp1,5jt – Rp3jt', 'Rp3jt – Rp6jt', 'Mulai Rp6jt'], 'Halaman jualan & funnel iklan, tanpa login.'],
    ['gas', 'Web App GAS + Sheets', ['Rp2jt – Rp4jt', 'Rp4jt – Rp8jt', 'Rp8jt – Rp15jt', 'Mulai Rp15jt'], 'Server Rp0, data di Google Sheets. Terbaik untuk skala ringan.'],
    ['supabase', 'Full-Stack Supabase', ['Rp4jt – Rp7jt', 'Rp7jt – Rp15jt', 'Rp15jt – Rp30jt', 'Mulai Rp30jt'], 'Multi-user, aman, siap tumbuh.'],
    ['pwa', 'PWA (Web Installable)', ['Rp3jt – Rp6jt', 'Rp6jt – Rp12jt', 'Rp12jt – Rp25jt', 'Mulai Rp25jt'], 'Satu aplikasi untuk browser + bisa di-install di HP. Hemat 30%–50% dibanding native.'],
    ['hybrid', 'Hybrid / Flutter / APK', ['Rp8jt – Rp15jt', 'Rp15jt – Rp30jt', 'Rp30jt – Rp60jt', 'Mulai Rp60jt'], 'Android & iOS dari satu kode.'],
    ['native', 'Mobile Native (Kotlin/Swift)', ['Rp15jt – Rp30jt', 'Rp30jt – Rp60jt', 'Rp60jt – Rp120jt', 'Mulai Rp120jt'], 'Performa & akses hardware maksimal, biaya tertinggi.']
  ];
  var TL = ['Starter', 'Growth', 'Pro', 'Custom/Enterprise'], DUR = ['1–3 minggu', '3–6 minggu', '6–12 minggu', 'Sesuai scope'];
  var tiers = [];
  PLAT.forEach(function (p) { TL.forEach(function (t, i) {
    tiers.push({ id: p[0] + '-' + (i + 1), platform_slug: p[0], platform_name: p[1], tier_level: i + 1, tier_label: t,
      price_range_lbl: p[2][i], duration_lbl: DUR[i], scope_summary: ['Fitur inti, 1 peran', 'Multi peran + laporan', 'Integrasi pihak ketiga', 'Skala besar & SLA'][i], edu_note: p[3] });
  }); });

  function pr(o) {
    o.id = o.slug; o.sim_count = o.sim_count || 0; o.is_active = true;
    ['default_modules', 'pain_points', 'before_after', 'app_goals', 'usage_steps'].forEach(function (k) { o[k] = JSON.stringify(o[k]); });
    return o;
  }
  function mods(s) { return s.split(' ').map(function (c) { var p = c.split('x'); return { code: p[0], qty: Number(p[1] || 1) }; }); }
  var presets = [
    pr({ slug: 'kasir-pos-pwa', title: 'Kasir POS + Stok + PWA & APK', category: 'UMKM & F&B', target_audience: 'Pemilik Kedai Kopi, Cafe & Toko Retail',
      platform_slug: 'pwa', tier_level: 2, commercial_model: 'custom', extra_buffer_pct: 0, default_modules: mods('A02 A03 A06 B01 B02 B03 B04 B06 B09 D02 D03'),
      headline_hook: 'Masih rekap nota manual & bingung stok habis tanpa ketahuan?',
      pain_points: ['Omzet harian sering selisih saat shift kasir berganti', 'Stok bahan baku habis mendadak di jam ramai', 'Laporan bulanan butuh berjam-jam di Excel'],
      before_after: [{ before: 'Tulis nota kertas & hitung manual', after: 'Checkout 3 detik & cetak struk otomatis' }, { before: 'Tebak sisa stok di gudang', after: 'Peringatan otomatis saat stok menipis' }],
      app_goals: ['Transaksi kasir cepat tanpa antre', 'Pantau omzet & stok dari HP owner', 'Bisa di browser & di-install sebagai APK'],
      usage_steps: [{ step: 1, title: 'Pilih Menu', desc: 'Kasir tap produk; diskon dihitung otomatis.' }, { step: 2, title: 'Cetak & Potong Stok', desc: 'Struk terbit, stok langsung terpotong.' }, { step: 3, title: 'Pantau Dashboard', desc: 'Owner cek grafik omzet & export Excel.' }],
      mockup_template: 'pos_cafe', accent_color: '#7B5CE0', cover: 'pos', sim_count: 412, is_featured: true, sort_order: 1 }),
    pr({ slug: 'absensi-qr-sekolah', title: 'Absensi QR/GPS & Data Siswa', category: 'Pendidikan', target_audience: 'Kepala Sekolah, Bimbel & Pesantren',
      platform_slug: 'gas', tier_level: 1, commercial_model: 'custom', extra_buffer_pct: 0, default_modules: mods('A01 A06 B01 B02 B08 B09 C01'),
      headline_hook: 'Buku absen hilang, rekap kehadiran telat dikirim ke orang tua?',
      pain_points: ['Rekap absensi manual makan waktu guru', 'Titip absen & data tidak akurat', 'Orang tua telat tahu anaknya tidak hadir'],
      before_after: [{ before: 'Buku absen kertas & rekap tiap akhir bulan', after: 'Scan QR 2 detik, rekap otomatis' }, { before: 'Info ke orang tua lewat telepon', after: 'WA otomatis ke orang tua saat absen' }],
      app_goals: ['Absen cepat dengan QR + kunci GPS', 'Rekap kehadiran real-time', 'Server Rp0 dengan Google Sheets'],
      usage_steps: [{ step: 1, title: 'Scan QR', desc: 'Siswa scan QR kelas di HP.' }, { step: 2, title: 'Kunci GPS & Selfie', desc: 'Lokasi & foto diverifikasi otomatis.' }, { step: 3, title: 'Kirim ke Orang Tua', desc: 'Rekap & WA otomatis terkirim.' }],
      mockup_template: 'absensi_qr', accent_color: '#3DA5FF', cover: 'qr', sim_count: 318, is_featured: true, sort_order: 2 }),
    pr({ slug: 'kurir-lokal-3-sisi', title: 'MVP Ojek / Kurir Lokal 3 Sisi', category: 'Operasional', target_audience: 'Pengusaha Kurir & Ojek Lokal',
      platform_slug: 'hybrid', tier_level: 3, commercial_model: 'custom', extra_buffer_pct: 15, default_modules: mods('A02 A06 C03 C04 C05 E01 E02 E03 F01x6'),
      headline_hook: 'Order masuk lewat chat, tenggelam, driver bingung rute?',
      pain_points: ['Order WA tenggelam di jam sibuk', 'Ongkir dihitung manual & sering salah', 'Sulit memantau posisi driver'],
      before_after: [{ before: 'Catat order di chat & kertas', after: 'Order masuk otomatis ke driver terdekat' }, { before: 'Ongkir kira-kira', after: 'Ongkir dihitung otomatis dari peta' }],
      app_goals: ['3 aplikasi: Pelanggan, Driver, Admin', 'Live tracking & ongkir otomatis', 'Komisi driver tercatat rapi'],
      usage_steps: [{ step: 1, title: 'Pesan', desc: 'Pelanggan pilih titik jemput & antar.' }, { step: 2, title: 'Driver Jalan', desc: 'Driver terima order, posisi tampil live.' }, { step: 3, title: 'Selesai & Komisi', desc: 'Pembayaran & komisi tercatat otomatis.' }],
      mockup_template: 'kurir', accent_color: '#D96AE6', cover: 'kurir', sim_count: 205, is_featured: true, sort_order: 3 }),
    pr({ slug: 'antrean-booking', title: 'Sistem Antrean Online & Booking Slot', category: 'Operasional', target_audience: 'Klinik, Barbershop & Usaha Layanan',
      platform_slug: 'supabase', tier_level: 2, commercial_model: 'custom', extra_buffer_pct: 0, default_modules: mods('A02 A03 A05 B01 B07 C01 D02'),
      headline_hook: 'Ruang tunggu penuh, pelanggan pulang karena antre terlalu lama?',
      pain_points: ['Pelanggan menunggu tanpa kepastian', 'Jadwal bentrok karena booking lewat chat', 'Tidak tahu jam paling ramai'],
      before_after: [{ before: 'Antre fisik berjam-jam', after: 'Ambil nomor dari rumah, datang tepat waktu' }, { before: 'Booking lewat chat', after: 'Slot jam terkunci otomatis' }],
      app_goals: ['Antrean & booking online', 'Notifikasi WA saat giliran dekat', 'Laporan jam ramai'],
      usage_steps: [{ step: 1, title: 'Pilih Jam', desc: 'Pelanggan pilih layanan & jam.' }, { step: 2, title: 'Dapat Tiket', desc: 'Nomor antrean terbit otomatis.' }, { step: 3, title: 'Dipanggil', desc: 'Monitor & WA memanggil giliran.' }],
      mockup_template: 'antrean', accent_color: '#8FA6F7', cover: 'booking', sim_count: 167, is_featured: false, sort_order: 4 }),
    pr({ slug: 'toko-online-wa', title: 'Toko Online / Katalog UMKM + WA Order', category: 'UMKM & F&B', target_audience: 'Penjual Fashion & Kuliner',
      platform_slug: 'pwa', tier_level: 2, commercial_model: 'custom', extra_buffer_pct: 0, default_modules: mods('A02 A03 B01 B03 C01 C03 D02'),
      headline_hook: 'Katalog cuma di story, pembeli capek tanya harga satu per satu?',
      pain_points: ['Tanya harga berulang-ulang di chat', 'Pesanan tercecer & salah varian', 'Tidak punya toko online sendiri'],
      before_after: [{ before: 'Kirim foto katalog satu per satu', after: 'Satu link katalog lengkap & rapi' }, { before: 'Rekap pesanan manual', after: 'Nota WA tersusun otomatis' }],
      app_goals: ['Katalog online milik sendiri', 'Checkout langsung ke WhatsApp', 'Siap bayar QRIS'],
      usage_steps: [{ step: 1, title: 'Lihat Katalog', desc: 'Pembeli scroll & pilih varian.' }, { step: 2, title: 'Checkout WA', desc: 'Nota tersusun otomatis.' }, { step: 3, title: 'Bayar & Kirim', desc: 'QRIS / transfer, pesanan diproses.' }],
      mockup_template: 'toko', accent_color: '#B9A2F2', cover: 'toko', sim_count: 254, is_featured: false, sort_order: 5 }),
    pr({ slug: 'landing-funnel-iklan', title: 'Landing Page Konversi & Funnel Iklan', category: 'Kreator', target_audience: 'Penjual Produk Digital & Jasa',
      platform_slug: 'landing', tier_level: 1, commercial_model: 'custom', extra_buffer_pct: 0, default_modules: mods('A04 A03 C01'),
      headline_hook: 'Iklan jalan terus, tapi yang beli sedikit?',
      pain_points: ['Halaman jualan lambat & tidak meyakinkan', 'Tidak tahu iklan mana yang menghasilkan', 'Form order ribet'],
      before_after: [{ before: 'Link ke profil medsos', after: 'Landing page khusus yang menjual' }, { before: 'Tebak hasil iklan', after: 'Pixel tracking per kampanye' }],
      app_goals: ['Halaman cepat & meyakinkan', 'Form order langsung ke WA', 'Tracking Pixel iklan'],
      usage_steps: [{ step: 1, title: 'Klik Iklan', desc: 'Calon pembeli masuk ke landing.' }, { step: 2, title: 'Baca & Yakin', desc: 'Masalah, solusi, testimoni.' }, { step: 3, title: 'Order WA', desc: 'Form langsung ke WhatsApp Anda.' }],
      mockup_template: 'ai_studio', accent_color: '#3DA5FF', cover: 'devices', sim_count: 141, is_featured: false, sort_order: 6 }),
    pr({ slug: 'kalkulator-hpp-kuliner', title: 'Kalkulator HPP & Ide Usaha Kuliner', category: 'UMKM & F&B', target_audience: 'Pemula Usaha Kuliner',
      platform_slug: 'pwa', tier_level: 1, commercial_model: 'template', extra_buffer_pct: 0, default_modules: [],
      headline_hook: 'Jualan laris tapi untungnya entah ke mana?',
      pain_points: ['Harga jual ditebak tanpa hitung HPP', 'Bahan naik, margin hilang diam-diam', 'Bingung menentukan porsi & harga'],
      before_after: [{ before: 'Harga jual kira-kira', after: 'HPP & harga jual dihitung otomatis' }, { before: 'Untung tidak jelas', after: 'Margin per menu terlihat jelas' }],
      app_goals: ['Hitung HPP per menu', 'Rekomendasi harga jual', 'Siap pakai hari ini (template)'],
      usage_steps: [{ step: 1, title: 'Isi Bahan', desc: 'Masukkan bahan & harga belanja.' }, { step: 2, title: 'Atur Porsi', desc: 'HPP per porsi dihitung otomatis.' }, { step: 3, title: 'Tentukan Harga', desc: 'Lihat margin & harga jual ideal.' }],
      mockup_template: 'pos_cafe', accent_color: '#D96AE6', cover: 'pos', sim_count: 98, is_featured: false, sort_order: 7 }),
    pr({ slug: 'ai-diagnosis-bisnis', title: 'AI Content / Diagnosis Bisnis Web App', category: 'Kreator', target_audience: 'Kreator, Kedai & Konsultan',
      platform_slug: 'supabase', tier_level: 2, commercial_model: 'custom', extra_buffer_pct: 0, default_modules: mods('A02 A03 A05 B02 D01'),
      headline_hook: 'Bikin konten & analisa usaha tiap hari bikin kehabisan ide?',
      pain_points: ['Kehabisan ide konten setiap hari', 'Tidak tahu masalah utama usaha', 'Konsultasi mahal & lama'],
      before_after: [{ before: 'Mikir caption berjam-jam', after: 'Caption & ide jadi dalam detik' }, { before: 'Analisa usaha manual', after: 'Diagnosis AI + saran langkah' }],
      app_goals: ['Generator konten AI', 'Diagnosis bisnis otomatis', 'Login & riwayat pengguna'],
      usage_steps: [{ step: 1, title: 'Isi Brief', desc: 'Masukkan kondisi usaha / produk.' }, { step: 2, title: 'AI Bekerja', desc: 'Analisis & konten dibuat otomatis.' }, { step: 3, title: 'Pakai Hasil', desc: 'Salin caption & ikuti saran.' }],
      mockup_template: 'ai_studio', accent_color: '#7B5CE0', cover: 'devices', sim_count: 176, is_featured: false, sort_order: 8 })
  ];

  // [key, value, scope, keterangan]
  var settings = [
    ['brand_name', 'APM Digital / Kingprofit Digital', 'public', 'Nama brand di UI, PDF & iklan'],
    ['website_url', 'apmdigital.netlify.app', 'public', 'Website utama'],
    ['admin_wa', '', 'public', 'Nomor WA tujuan closing (format 628xxx) — WAJIB diisi Owner'],
    ['admin_email', 'apmdigital69@gmail.com', 'public', 'Email admin'],
    ['early_bird_on', 'true', 'public', 'Diskon Early Bird aktif'],
    ['early_bird_pct', '20', 'public', 'Persen diskon Early Bird (15–25)'],
    ['full_ip_pct', '40', 'public', 'Tambahan Full IP Transfer (30–50%)'],
    ['maint_pct', '12', 'public', 'Saran maintenance tahunan (% nilai proyek)'],
    ['ppn_pct', '0', 'public', 'PPN %'],
    ['validity_days', '14', 'public', 'Masa berlaku penawaran (hari)'],
    ['garansi_hari', '30', 'public', 'Garansi bug (hari)'],
    ['template_price', '499000', 'public', 'Harga beli putus template'],
    ['rebrand_price', '1500000', 'public', 'Harga rebrand template'],
    ['saas_setup', '1500000', 'public', 'Biaya setup SaaS'],
    ['saas_monthly', '299000', 'public', 'Biaya langganan SaaS / bulan'],
    ['registration_open', 'true', 'public', 'Pendaftaran klien dibuka'],
    ['demo_enabled', 'true', 'public', 'Tombol Coba Demo aktif'],
    ['demo_owner_enabled', 'true', 'public', 'Demo Owner (lihat saja) aktif'],
    ['demo_duration_hours', '24', 'public', 'Masa berlaku sesi demo (jam)'],
    ['welcome_headline', 'Hitung Harga Aplikasimu. Lihat Iklannya Hidup.', 'public', 'Judul halaman sambutan'],
    ['welcome_tagline', 'Simulasikan biaya aplikasi dalam 3 menit, tonton iklan animasi 5 scene otomatis, unduh penawaran, lalu closing lewat WhatsApp.', 'public', 'Tagline halaman sambutan'],
    ['bank_info', 'Transfer ke rekening yang dikirim Owner via WhatsApp', 'public', 'Info rekening pembayaran tagihan'],
    ['jatuh_tempo_hari', '7', 'public', 'Jatuh tempo tagihan (hari setelah terbit)'],
    ['verify_email', 'false', 'internal', 'Wajib verifikasi email saat daftar (true/false)'],
    ['notif_wa_on', 'false', 'internal', 'Saklar utama notifikasi WA (butuh token Fonnte)'],
    ['notif_email_on', 'true', 'internal', 'Saklar utama notifikasi email'],
    ['active_stage', 'awal', 'internal', 'Tahap developer: awal | berkembang | studio'],
    ['daily_rate_target', '200000', 'internal', 'Tarif harian target'],
    ['daily_rate_min', '150000', 'internal', 'Tarif harian minimum'],
    ['default_buffer_pct', '20', 'internal', 'Buffer risiko bawaan (saran)'],
    ['default_margin_pct', '25', 'internal', 'Margin target'],
    ['ai_provider', 'gemini', 'internal', 'gemini | openrouter'],
    ['ai_model', 'gemini-2.0-flash', 'internal', 'Nama model AI'],
    ['demo_max_quotes', '3', 'internal', 'Batas simulasi tersimpan untuk demo'],
    ['demo_max_ai', '2', 'internal', 'Batas AI copy per sesi demo'],
    ['member_max_quotes', '20', 'internal', 'Batas simulasi aktif per member'],
    ['member_export_month', '10', 'internal', 'Batas ekspor iklan per bulan per member'],
    ['member_ai_day', '5', 'internal', 'Batas AI copy per hari per member']
  ].map(function (s) { return { id: s[0], key: s[0], value: s[1], scope: s[2], keterangan: s[3] }; });

  var templates = [
    ['followup', 'Follow-up penawaran', 'Halo {nama}, terima kasih sudah mencoba simulasi *{proyek}*. Estimasi Anda {harga} (kode {kode}). Ada yang ingin didiskusikan? Lihat detail: {link}'],
    ['penawaran', 'Kirim proposal', 'Halo {nama}, berikut proposal *{proyek}* untuk {usaha}: {link}\nTotal investasi {harga}, berlaku sampai {berlaku}.'],
    ['terima_kasih', 'Terima kasih deal', 'Terima kasih {nama}! Proyek *{proyek}* resmi dimulai. Tagihan termin pertama akan segera kami kirim.'],
    ['LEAD_BARU', 'Notif owner: lead baru', 'LEAD BARU {kode}\n{nama} ({usaha}) — {proyek}\nEstimasi {harga}\nWA: {wa}\n{link}'],
    ['QUOTE_DISETUJUI', 'Notif owner: proposal disetujui', 'PROPOSAL DISETUJUI {kode}\n{nama} ({usaha}) menyetujui {harga}. Segera kirim info DP.'],
    ['TAGIHAN_TERBIT', 'Notif klien: tagihan terbit', 'Halo {nama}, tagihan *{tagihan}* sebesar *{harga}* telah terbit. Jatuh tempo {jatuh_tempo}. Bayar & unggah bukti di: {link}'],
    ['PEMBAYARAN_MASUK', 'Notif owner: bukti bayar masuk', 'BUKTI BAYAR MASUK\n{nama} ({usaha}) mengunggah bukti {harga} untuk {tagihan}. Verifikasi di panel Owner.'],
    ['PEMBAYARAN_VERIFIKASI', 'Notif klien: status pembayaran', 'Halo {nama}, pembayaran {tagihan} sebesar {harga}: *{status}*. {catatan}'],
    ['PENGINGAT_TAGIHAN', 'Notif klien: pengingat jatuh tempo', 'Pengingat: tagihan *{tagihan}* sebesar *{harga}* jatuh tempo {jatuh_tempo}. Bayar di: {link}'],
    ['RESET_SANDI', 'Email: atur ulang sandi', 'Halo {nama}, klik tautan ini untuk membuat sandi baru (berlaku 1 jam): {link}\nAbaikan jika Anda tidak meminta.']
  ].map(function (t) { return { id: t[0], purpose: t[0], title: t[1], body: t[2], is_active: true }; });

  CC.seed = { modules: modules, tiers: tiers, presets: presets, settings: settings, templates: templates };
})(CC);
