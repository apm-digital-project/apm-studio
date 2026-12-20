/* BERKAS HASIL SALINAN dari frontend/js/logika-harga.js — jangan diedit langsung di sini. */
/* =====================================================================
 * APM Estimator — LOGIKA HARGA (murni, tanpa akses jaringan / Sheets)
 * Berkas ini dipakai di 3 tempat dengan isi yang SAMA persis:
 *   1. Browser (kalkulator real-time)
 *   2. Google Apps Script (Logika_Harga.gs) — server menghitung ulang
 *   3. Uji Node (test/)
 * Jangan menambah pemanggilan API di sini.
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) || {};

(function (CC) {
  'use strict';

  function bulat(n) { return Math.round(Number(n) || 0); }
  function angka(n, d) { var x = Number(n); return isFinite(x) ? x : (d || 0); }
  function rupiah(n) {
    var s = String(bulat(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (n < 0 ? '-Rp' : 'Rp') + s;
  }

  /* Jadwal termin sesuai rate card */
  function jadwalTermin(deal) {
    var pola;
    if (deal < 5000000) pola = [['Termin 1 — DP', 50], ['Termin 2 — Pelunasan', 50]];
    else if (deal <= 20000000) pola = [['Termin 1 — DP', 40], ['Termin 2 — Beta/UAT', 30], ['Termin 3 — Go-Live', 30]];
    else pola = [['Termin 1 — DP', 30], ['Termin 2 — Backend & UI', 30], ['Termin 3 — UAT', 25], ['Termin 4 — Go-Live', 15]];
    var sisa = deal, out = [];
    pola.forEach(function (p, i) {
      var amt = i === pola.length - 1 ? sisa : bulat(deal * p[1] / 100);   // termin terakhir = sisa (total tepat 100%)
      sisa -= amt;
      out.push({ ke: i + 1, label: p[0], pct: p[1], amount: amt });
    });
    return out;
  }

  /* ------------------------------------------------------------------
   * Mesin aturan dependensi & konflik (PRD 6.2)
   * codes: array kode modul aktif. Mengembalikan peringatan + aksi.
   * ------------------------------------------------------------------ */
  function aturan(codes, platform, tier) {
    var has = {}; (codes || []).forEach(function (c) { has[c] = 1; });
    var w = [], autoHapus = [];
    if (has.A01 && has.A02) w.push({ level: 'bahaya', kode: 'A01+A02',
      pesan: 'Pilih salah satu backend: GAS + Sheets untuk server Rp0 (skala ringan), atau Supabase untuk multi-user/skala menengah.',
      aksi: [{ label: 'Pakai GAS saja', hapus: ['A02'] }, { label: 'Pakai Supabase saja', hapus: ['A01'] }] });
    if (has.A01 && (has.C05 || has.E01 || has.E02)) w.push({ level: 'bahaya', kode: 'A01+RT',
      pesan: 'Fitur real-time & hardware native melebihi batas optimal Google Apps Script. Disarankan beralih ke Supabase / Mobile.',
      aksi: [{ label: 'Pindah ke Supabase', hapus: ['A01'], tambah: ['A02'] }] });
    if (has.A05 && has.A06) { autoHapus.push('A05'); w.push({ level: 'info', kode: 'A05+A06',
      pesan: 'Multi-Role (RBAC) sudah mencakup login dasar, jadi "Login 1 Role" dilepas otomatis agar tidak bayar dua kali.' }); }
    if (has.B05 && !has.D03) w.push({ level: 'peringatan', kode: 'B05-D03',
      pesan: 'Printer thermal Bluetooth paling stabil lewat Android APK (Capacitor) dibanding browser biasa.',
      aksi: [{ label: 'Tambah Build APK', tambah: ['D03'] }] });
    if (has.D04 || has.D05) w.push({ level: 'info', kode: 'STORE',
      pesan: 'Biaya akun developer dibayar langsung ke toko atas nama Anda: Google Play USD $25 sekali bayar / Apple USD $99 per tahun.' });
    if (platform === 'native' && Number(tier) <= 3) w.push({ level: 'info', kode: 'NATIVE-HEMAT',
      pesan: 'Ingin rilis Android & iOS sekaligus? PWA atau Flutter/RN bisa menghemat 30%–50% biaya & waktu.',
      aksi: [{ label: 'Ganti ke Hybrid/Flutter', platform: 'hybrid' }] });
    if (platform !== 'landing' && !has.A01 && !has.A02 && (codes || []).length) w.push({ level: 'info', kode: 'NO-BACKEND',
      pesan: 'Belum ada backend. Pilih A01 (GAS, server Rp0) atau A02 (Supabase) agar data bisa disimpan.' });
    return { peringatan: w, autoHapus: autoHapus };
  }

  /* ------------------------------------------------------------------
   * Hitung penawaran.
   * input : { platform, tier, model:'custom'|'template'|'saas', templateVarian:'beli'|'rebrand',
   *           modules:[{code,qty}], fullIp:bool, bufferPct:number, overrideDeal?:number, overrideDiskonPct?:number }
   * katalog: { kode: {name, price_default, days_default, is_qty_allowed, is_active} }
   * set    : pengaturan publik (early_bird_on, early_bird_pct, full_ip_pct, maint_pct, ppn_pct,
   *           template_price, rebrand_price, saas_setup, saas_monthly)
   * ------------------------------------------------------------------ */
  function hitung(input, katalog, set) {
    input = input || {}; set = set || {}; katalog = katalog || {};
    var model = input.model || 'custom';
    var codes = (input.modules || []).map(function (m) { return m.code; });
    var r = aturan(codes, input.platform, input.tier);
    var lines = [], subtotal = 0, totalDays = 0, seen = {};
    (input.modules || []).forEach(function (m) {
      if (!m || seen[m.code] || r.autoHapus.indexOf(m.code) > -1) return;
      var k = katalog[m.code]; if (!k || String(k.is_active) === 'false' || k.is_active === 0) return;
      seen[m.code] = 1;
      var qty = (k.is_qty_allowed === true || String(k.is_qty_allowed) === 'true' || k.is_qty_allowed === 1) ? Math.max(1, Math.min(50, bulat(m.qty || 1))) : 1;
      var price = bulat(k.price_default), days = angka(k.days_default);
      var amt = price * qty;
      lines.push({ code: m.code, name: k.name, qty: qty, price: price, days: days, amount: amt, badge: k.ad_badge_label || '' });
      subtotal += amt; totalDays += days * qty;
    });
    totalDays = Math.round(totalDays * 10) / 10;

    var bufferPct = angka(input.bufferPct), ipPct = input.fullIp ? angka(set.full_ip_pct, 40) : 0;
    var buffer = bulat(subtotal * bufferPct / 100), fullIp = bulat(subtotal * ipPct / 100);
    var normal = subtotal + buffer + fullIp, monthly = 0, catatanModel = '';

    if (model === 'template') {
      var tv = input.templateVarian === 'rebrand';
      normal = bulat(tv ? angka(set.rebrand_price, 1500000) : angka(set.template_price, 499000));
      buffer = 0; fullIp = 0;
      catatanModel = tv ? 'Rebrand template: logo, warna & nama usaha Anda. Lisensi 1 perangkat / 1 email / 1 cabang.'
                        : 'Beli putus template siap pakai. Lisensi 1 perangkat / 1 email / 1 cabang.';
    } else if (model === 'saas') {
      normal = bulat(angka(set.saas_setup, 1500000)); monthly = bulat(angka(set.saas_monthly, 299000));
      buffer = 0; fullIp = 0;
      catatanModel = 'Sewa bulanan (SaaS): biaya setup sekali + langganan ' + rupiah(monthly) + '/bulan. Hosting & pembaruan termasuk.';
    } else {
      catatanModel = input.fullIp ? 'Proyek custom dengan Full IP Transfer: kode sumber & hak cipta penuh diserahkan ke klien.'
                                  : 'Proyek custom berbasis modul. Kode tetap lisensi pakai untuk usaha klien.';
    }

    var diskonPct = (String(set.early_bird_on) === 'true' || set.early_bird_on === true || set.early_bird_on === 1) ? angka(set.early_bird_pct) : 0;
    if (input.overrideDiskonPct !== undefined && input.overrideDiskonPct !== null && input.overrideDiskonPct !== '') diskonPct = angka(input.overrideDiskonPct);
    var diskon = bulat(normal * diskonPct / 100);
    var setelah = normal - diskon;
    if (input.overrideDeal) { setelah = bulat(input.overrideDeal); diskon = normal - setelah; diskonPct = normal ? Math.round(diskon / normal * 10000) / 100 : 0; }
    var ppn = bulat(setelah * angka(set.ppn_pct) / 100);
    var deal = setelah + ppn;
    var weeks = model === 'custom' ? Math.max(1, Math.ceil(totalDays / 5)) : (model === 'template' ? 1 : 2);

    return {
      model: model, lines: lines, subtotal: subtotal, totalDays: totalDays, weeks: weeks,
      bufferPct: bufferPct, buffer: buffer, fullIpPct: ipPct, fullIp: fullIp,
      normal: normal, diskonPct: diskonPct, diskon: diskon, setelahDiskon: setelah,
      ppnPct: angka(set.ppn_pct), ppn: ppn, deal: deal, monthly: monthly,
      termin: model === 'custom' ? jadwalTermin(deal) : [{ ke: 1, label: 'Pembayaran penuh', pct: 100, amount: deal }],
      maintenance: bulat(deal * angka(set.maint_pct, 12) / 100),
      catatanModel: catatanModel, peringatan: r.peringatan, autoHapus: r.autoHapus
    };
  }

  /* Audit margin internal — HANYA dipanggil di sisi Owner / server */
  function margin(hasil, internal) {
    internal = internal || {};
    var target = angka(internal.daily_rate_target, 200000), minimum = angka(internal.daily_rate_min, 150000);
    var hari = hasil.totalDays || 0;
    var modal = bulat(hari * target);
    var eff = hari ? bulat(hasil.setelahDiskon / hari) : 0;
    var rasio = target ? eff / target : 0;
    return {
      modal: modal, surplus: hasil.setelahDiskon - modal, efektifPerHari: eff, target: target, minimum: minimum,
      level: !hari ? 'netral' : rasio >= 1 ? 'hijau' : rasio >= 0.85 ? 'kuning' : 'merah',
      diBawahMinimum: !!hari && eff < minimum
    };
  }

  CC.harga = { hitung: hitung, aturan: aturan, jadwalTermin: jadwalTermin, margin: margin, rupiah: rupiah, bulat: bulat };
})(CC);
